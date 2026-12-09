import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { HD_MASCOT_ASSETS, MASCOT_VARIANTS } from "../catalog";
import { getRegisteredMascotIds, pickMascotQuote } from "../quotes";

describe("mascots & quotes integrity", () => {
  it("every catalog mascot has quotes in EN and RU and an HD PNG asset on disk", () => {
    const registered = new Set(getRegisteredMascotIds());
    for (const m of MASCOT_VARIANTS) {
      expect(registered.has(m.id)).toBe(true);
      const qEn = pickMascotQuote(m.id, "click", "nominal", "en");
      const qRu = pickMascotQuote(m.id, "click", "nominal", "ru");
      expect(qEn.text.length).toBeGreaterThan(0);
      expect(qRu.text.length).toBeGreaterThan(0);

      const assetRel = HD_MASCOT_ASSETS[m.id];
      expect(assetRel).toBeTruthy();
      const abs = path.resolve(process.cwd(), "public", assetRel.replace(/^\//, ""));
      expect(fs.existsSync(abs), `Missing mascot image: ${abs}`).toBe(true);
    }
  });

  it("all referenced voice MP3 assets in quotes.ts exist on disk", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/quotes.ts"), "utf8");
    const matches = [...src.matchAll(/audio(?:Ru)?:\s*"([^"]+)"/g)].map((m) => m[1]);
    expect(matches.length).toBeGreaterThan(40);
    for (const rel of new Set(matches)) {
      const abs = path.resolve(process.cwd(), "public", rel.replace(/^\//, ""));
      expect(fs.existsSync(abs), `Missing voice file: ${abs}`).toBe(true);
    }
  });
});
