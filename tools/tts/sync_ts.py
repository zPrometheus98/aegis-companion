#!/usr/bin/env python3
"""Sync tools/tts/alert_lines.json and generated alert MP3s into src/alertQuotes.ts."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LINES_PATH = ROOT / "tools" / "tts" / "alert_lines.json"
VOICES_DIR = ROOT / "public" / "assets" / "voices"
OUT_TS = ROOT / "src" / "alertQuotes.ts"

ALERT_KINDS = [
    "cpu_critical",
    "watchdog_down",
    "watchdog_up",
    "ci_failed",
    "timer_done",
    "monitoring_alert",
]


def main() -> None:
    lines = json.loads(LINES_PATH.read_text(encoding="utf-8"))

    # Discover which mascots have a complete set of generated alert MP3s (en + ru for all kinds)
    ready_mascots: list[str] = []
    for mascot in lines:
        alerts_dir = VOICES_DIR / mascot / "alerts"
        if not alerts_dir.is_dir():
            continue
        all_present = all(
            (alerts_dir / f"{lang}_{kind}.mp3").is_file()
            for kind in ALERT_KINDS
            for lang in ("en", "ru")
        )
        if all_present:
            ready_mascots.append(mascot)

    ts_lines = [
        "// Auto-generated from tools/tts/alert_lines.json by tools/tts/sync_ts.py",
        'import type { MascotVariant } from "./types";',
        "",
        "export type AlertQuoteKind =",
        '  | "cpu_critical"',
        '  | "watchdog_down"',
        '  | "watchdog_up"',
        '  | "ci_failed"',
        '  | "timer_done"',
        '  | "monitoring_alert";',
        "",
        "export interface BilingualAlertLine {",
        "  en: string;",
        "  ru: string;",
        "}",
        "",
        "export const GENERATED_ALERT_AUDIO_MASCOTS = new Set<string>(",
        f"  {json.dumps(sorted(ready_mascots), indent=2)}",
        ");",
        "",
        "export const ALERT_QUOTES: Record<MascotVariant, Record<AlertQuoteKind, BilingualAlertLine>> = "
        + json.dumps(lines, ensure_ascii=False, indent=2)
        + ";",
        "",
    ]
    OUT_TS.write_text("\n".join(ts_lines), encoding="utf-8")
    print(f"Wrote {OUT_TS} ({len(lines)} mascots, {len(ready_mascots)} with full alert MP3s)")


if __name__ == "__main__":
    main()
