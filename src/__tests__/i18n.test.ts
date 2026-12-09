import { describe, expect, it } from "vitest";
import { getDictKeys, tr } from "../i18n";

describe("i18n parity", () => {
  it("has 100% key parity between EN and RU dictionaries", () => {
    const enKeys = getDictKeys("en");
    const ruKeys = getDictKeys("ru");
    expect(ruKeys).toEqual(enKeys);
  });

  it("returns non-empty strings for all EN keys", () => {
    for (const k of getDictKeys("en")) {
      expect(tr("en", k).length).toBeGreaterThan(0);
    }
  });

  it("falls back to key name when unknown", () => {
    expect(tr("ru", "nonexistent.key")).toBe("nonexistent.key");
  });
});
