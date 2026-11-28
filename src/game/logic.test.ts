import { describe, expect, it } from "vitest";
import { LEVELS, payloadFor } from "./content.ts";
import { parseGeneratedMcq, parseSpeakingReport } from "./claude.ts";
import {
  answersMatch,
  applyAttempt,
  blendBand,
  daysBetween,
  freshSave,
  isUnlocked,
  nextStreak,
  paraphrasePasses,
  questsForDate,
  rewardsFor,
  sanitizeSave,
  scoreSpeech,
  starsFor,
  upgradePasses,
  visibleStreak,
} from "./logic.ts";

describe("ielts quest rules", () => {
  it("gives four trails and one boss in every region", () => {
    for (const skill of ["speaking", "listening", "reading", "writing"] as const) {
      const levels = LEVELS.filter((level) => level.skill === skill);
      expect(levels.map((level) => level.order)).toEqual([1, 2, 3, 4]);
      expect(levels.filter((level) => level.boss)).toHaveLength(1);
      for (const level of levels) expect(payloadFor(level.id).kind).toBeTruthy();
    }
  });

  it("unlocks trails in order", () => {
    const speaking = LEVELS.filter((level) => level.skill === "speaking");
    expect(isUnlocked(speaking[0]!, {}, LEVELS)).toBe(true);
    expect(isUnlocked(speaking[1]!, {}, LEVELS)).toBe(false);
    expect(isUnlocked(speaking[1]!, { "spk-1": 1 }, LEVELS)).toBe(true);
    expect(isUnlocked(speaking[3]!, { "spk-1": 3, "spk-2": 1 }, LEVELS)).toBe(false);
  });

  it("keeps a forgiving star scale and combo coins", () => {
    expect(starsFor(10)).toBe(0);
    expect(starsFor(40)).toBe(1);
    expect(starsFor(70)).toBe(2);
    expect(starsFor(90)).toBe(3);
    const first = rewardsFor({ percent: 90, boss: false, maxCombo: 5, forgiving: false, firstClear: true });
    const replay = rewardsFor({ percent: 90, boss: false, maxCombo: 5, forgiving: false, firstClear: false });
    expect(first.coins).toBeGreaterThan(replay.coins);
    expect(first.stars).toBe(3);
  });

  it("uses a freeze for one missed day and breaks without one", () => {
    expect(daysBetween("2026-11-28", "2026-12-11")).toBe(13);
    expect(visibleStreak(4, "2026-11-27", 1, "2026-11-29")).toBe(4);
    expect(visibleStreak(4, "2026-11-27", 0, "2026-11-29")).toBe(0);
    expect(nextStreak(4, "2026-11-27", 1, "2026-11-29")).toMatchObject({ streak: 5, freezes: 0, saved: true });
    expect(nextStreak(4, "2026-11-27", 0, "2026-11-29")).toMatchObject({ streak: 1, broke: true });
  });

  it("matches spelling without being sloppy about different words", () => {
    expect(answersMatch("C-14", "c14")).toBe(true);
    expect(answersMatch("Farzana Karim", "farzana karim")).toBe(true);
    expect(answersMatch("WASA", "Dhaka WASA")).toBe(false);
  });

  it("rejects a copied paraphrase and accepts a real upgrade", () => {
    expect(upgradePasses("The water is bad and people get sick.", "The supply is unsafe because storage buckets are left open overnight.")).toBe(true);
    expect(upgradePasses("The water is bad and people get sick.", "The water is bad.")).toBe(false);
    expect(paraphrasePasses(
      "The city does not have enough safe water for every household.",
      "The city does not have enough safe water for every household today.",
      [["shortage", "not enough"], ["safe"], ["households"]],
      7,
    )).toBe(false);
    expect(paraphrasePasses(
      "The city does not have enough safe water for every household.",
      "Households face a shortage of safe drinking water.",
      [["shortage", "not enough"], ["safe"], ["households"]],
      7,
    )).toBe(true);
  });

  it("keeps speech bands inside the IELTS scale", () => {
    const thin = scoreSpeech("I live in Dhaka.");
    const full = scoreSpeech("I live in a flat in Mirpur. The road is noisy, although the market is close, which means I can walk there after work. Drainage is still poor when it rains, so the lane floods and people lose time.");
    expect(thin.band).toBeGreaterThanOrEqual(4);
    expect(full.band).toBeGreaterThan(thin.band);
    expect(full.band).toBeLessThanOrEqual(8);
    expect(blendBand(5, 7)).toBeGreaterThan(5);
    expect(blendBand(5, 7)).toBeLessThan(7);
  });

  it("deals three daily quests and accepts a clean save", () => {
    expect(questsForDate("2026-11-28")).toHaveLength(3);
    expect(new Set(questsForDate("2026-11-28").map((quest) => quest.id)).size).toBe(3);
    const save = freshSave("2026-11-28");
    const level = LEVELS[0]!;
    const next = applyAttempt(save, { levelId: level.id, percent: 90, maxCombo: 4, forgiving: false, summary: "done" }, level, "2026-11-28");
    expect(next.result.stars).toBe(3);
    expect(next.save.stars[level.id]).toBe(3);
    expect(sanitizeSave({ ...next.save, exportedAt: "x" })).not.toBeNull();
    expect(sanitizeSave({ version: 2 })).toBeNull();
  });

  it("validates Claude JSON before it can change a round", () => {
    expect(parseSpeakingReport({ band: 6.5, fluency: 6, lexical: 7, grammar: 6.5, strength: "Clear", fix: "Add an example", upgrade: "A longer answer.", bangla: "একটা উদাহরণ যোগ করো।", mistakes: [] })?.source).toBe("claude");
    expect(parseSpeakingReport({ band: "high" })).toBeNull();
    expect(parseGeneratedMcq({
      title: "Visit",
      lines: [{ speaker: "A", text: "Hello there friend." }, { speaker: "B", text: "The room is C-14." }],
      questions: [
        { prompt: "Where?", options: ["A", "C-14", "Home"], answer: 1, explain: "She says C-14.", explainBn: "সে C-14 বলে।" },
        { prompt: "Who?", options: ["A", "B", "C"], answer: 0, explain: "Speaker A starts.", explainBn: "A শুরু করে।" },
      ],
    })?.questions).toHaveLength(2);
    expect(parseGeneratedMcq({ title: "x" })).toBeNull();
  });
});
