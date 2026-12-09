import { describe, expect, it } from "vitest";
import {
  esc,
  fmtBytesMb,
  fmtCountdown,
  fmtSpeed,
  fmtUptime,
  parseDurationSecs,
  renderSparkline,
} from "../utils";

describe("utils", () => {
  it("escapes HTML safely including null/undefined", () => {
    expect(esc(`<script>"a"&'b'</script>`)).toBe("&lt;script&gt;&quot;a&quot;&amp;'b'&lt;/script&gt;");
    expect(esc(null)).toBe("");
    expect(esc(undefined)).toBe("");
  });

  it("formats speed and uptime cleanly", () => {
    expect(fmtSpeed(512)).toBe("512.0 KB/s");
    expect(fmtSpeed(2048)).toBe("2.00 MB/s");
    expect(fmtSpeed(-5)).toBe("0.0 KB/s");
    expect(fmtUptime(3660)).toBe("1h 1m");
    expect(fmtUptime(90000)).toBe("1d 1h");
    expect(fmtBytesMb(1024 * 1024 * 2.5)).toBe(" (2.5 MB)");
    expect(fmtBytesMb(null)).toBe("");
  });

  it("parses focus timer durations and formats countdown", () => {
    expect(parseDurationSecs("25m")).toBe(1500);
    expect(parseDurationSecs("45s")).toBe(45);
    expect(parseDurationSecs("2h")).toBe(7200);
    expect(parseDurationSecs("10")).toBe(600);
    expect(parseDurationSecs("0m")).toBeNull();
    expect(parseDurationSecs("abc")).toBeNull();
    expect(fmtCountdown(65)).toBe("01:05");
    expect(fmtCountdown(3665)).toBe("1:01:05");
  });

  it("renders valid SVG sparkline", () => {
    expect(renderSparkline([10], 100)).toBe("");
    const svg = renderSparkline([0, 50, 100], 100);
    expect(svg).toContain("<svg");
    expect(svg).toContain("polyline");
  });
});
