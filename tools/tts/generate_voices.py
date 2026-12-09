#!/usr/bin/env python3
"""
Batch zero-shot voice cloning & voice design generator for aegis-companion
using Qwen3-TTS (1.7B-Base + 1.7B-VoiceDesign) on AMD ROCm / CUDA / CPU.

Usage:
  tools/tts/.venv/bin/python tools/tts/generate_voices.py --mascots glados ordis owl
"""

import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

ROOT = Path(__file__).resolve().parents[2]
LINES_PATH = ROOT / "tools" / "tts" / "alert_lines.json"
PROFILES_PATH = ROOT / "tools" / "tts" / "voice_profiles.json"
VOICES_DIR = ROOT / "public" / "assets" / "voices"
CACHE_REF_DIR = ROOT / "tools" / "tts" / ".cache_ref"

LANG_MAP = {
    "en": "English",
    "ru": "Russian",
}


def ensure_wav_24k(src: Path, dst: Path, max_sec: float = 10.0) -> Path:
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(src),
        "-t",
        str(max_sec),
        "-ac",
        "1",
        "-ar",
        "24000",
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        str(dst),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return dst


def save_mp3(wav: np.ndarray, sr: int, out_mp3: Path) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = out_mp3.with_suffix(".tmp.wav")
    sf.write(str(tmp_wav), wav, sr)
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(tmp_wav),
        "-ac",
        "1",
        "-ar",
        "24000",
        "-b:a",
        "64k",
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        str(out_mp3),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    tmp_wav.unlink(missing_ok=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--mascots", nargs="+", default=["glados", "ordis", "owl"])
    parser.add_argument("--langs", nargs="+", default=["en", "ru"])
    parser.add_argument("--overwrite", action="store_true")
    parser.add_argument("--model-size", choices=["0.6B", "1.7B"], default="1.7B")
    args = parser.parse_args()

    from qwen_tts import Qwen3TTSModel

    lines = json.loads(LINES_PATH.read_text(encoding="utf-8"))
    profiles = json.loads(PROFILES_PATH.read_text(encoding="utf-8"))

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.bfloat16 if torch.cuda.is_available() else torch.float32
    print(f"[qwen3-tts] device={device}, dtype={dtype}, gpu={torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'cpu'}")

    # Step 1: Generate VoiceDesign reference WAVs for 'design' mascots if needed
    design_mascots = [
        m for m in args.mascots
        if profiles.get(m, {}).get("mode") == "design"
        and not (CACHE_REF_DIR / f"{m}_design.wav").is_file()
    ]
    if design_mascots:
        print(f"[qwen3-tts] Loading VoiceDesign model for: {design_mascots}")
        design_model = Qwen3TTSModel.from_pretrained(
            "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",
            device_map=device,
            dtype=dtype,
        )
        CACHE_REF_DIR.mkdir(parents=True, exist_ok=True)
        for m in design_mascots:
            prof = profiles[m]
            print(f"  -> Designing base voice for '{m}'...")
            wavs, sr = design_model.generate_voice_design(
                text=prof["design_text"],
                language="English",
                instruct=prof["instruct"],
            )
            ref_path = CACHE_REF_DIR / f"{m}_design.wav"
            sf.write(str(ref_path), wavs[0], sr)
            print(f"     Saved design ref: {ref_path}")
        del design_model
        if torch.cuda.is_available():
            torch.cuda.empty_cache()

    # Step 2: Load Base model for zero-shot cloning across EN + RU
    base_id = f"Qwen/Qwen3-TTS-12Hz-{args.model_size}-Base"
    print(f"[qwen3-tts] Loading Base clone model: {base_id}")
    clone_model = Qwen3TTSModel.from_pretrained(
        base_id,
        device_map=device,
        dtype=dtype,
    )

    for m in args.mascots:
        if m not in lines:
            print(f"[warn] Mascot '{m}' not found in alert_lines.json, skipping.")
            continue
        prof = profiles.get(m)
        if not prof:
            print(f"[warn] Mascot '{m}' has no profile in voice_profiles.json, skipping.")
            continue

        if prof["mode"] == "design":
            ref_wav = CACHE_REF_DIR / f"{m}_design.wav"
            ref_text = prof["design_text"]
            x_vec_only = False
        else:
            src_audio = ROOT / prof["ref_audio"]
            if not src_audio.is_file():
                print(f"[warn] Missing ref_audio {src_audio} for '{m}', skipping.")
                continue
            ref_wav = ensure_wav_24k(src_audio, CACHE_REF_DIR / f"{m}_ref.wav")
            ref_text = prof.get("ref_text", "").strip()
            x_vec_only = len(ref_text) == 0

        print(f"[qwen3-tts] Building voice prompt for '{m}' (x_vector_only={x_vec_only})...")
        prompt_items = clone_model.create_voice_clone_prompt(
            ref_audio=str(ref_wav),
            ref_text=ref_text if not x_vec_only else None,
            x_vector_only_mode=x_vec_only,
        )

        alerts_dir = VOICES_DIR / m / "alerts"
        for kind, texts in lines[m].items():
            for lang in args.langs:
                out_mp3 = alerts_dir / f"{lang}_{kind}.mp3"
                if out_mp3.is_file() and not args.overwrite:
                    continue
                text = texts[lang]
                print(f"  -> {m} [{lang}/{kind}]: {text}")
                wavs, sr = clone_model.generate_voice_clone(
                    text=text,
                    language=LANG_MAP[lang],
                    voice_clone_prompt=prompt_items,
                )
                save_mp3(wavs[0], sr, out_mp3)

    # Sync src/alertQuotes.ts
    subprocess.run([sys.executable, str(ROOT / "tools" / "tts" / "sync_ts.py")], check=True)
    print("[qwen3-tts] Done!")


if __name__ == "__main__":
    main()
