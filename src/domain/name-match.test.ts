import { describe, expect, it } from "vitest";
import { MATCH, clearPick, lineWords, nameScore, nameTokens } from "./name-match";

describe("nameTokens", () => {
  it("drops titles, accents and punctuation", () => {
    expect(nameTokens("Dr. Adébáyọ̀ O'Neil")).toEqual(["adebayo", "o", "neil"]);
    expect(nameTokens("Engr Chief Tunde")).toEqual(["tunde"]);
  });
});

describe("nameScore", () => {
  it("ranks how well what was said fits a saved name", () => {
    expect(nameScore("ada obi", "Ada Obi")).toBe(MATCH.exact);
    expect(nameScore("Mrs Ada Obi", "Ada Obi")).toBe(MATCH.exact);
    expect(nameScore("Ada", "Ada Obi")).toBe(MATCH.allWords);
    expect(nameScore("Obi", "Ada Obi")).toBe(MATCH.allWords);
    expect(nameScore("Ada Smith", "Ada Obi")).toBe(MATCH.sharedWord);
    expect(nameScore("Tolu", "Toluwani Adeyemi")).toBe(MATCH.close);
    expect(nameScore("Chiomah", "Chioma Eze")).toBe(MATCH.close);
    expect(nameScore("Ada", "Adaku Eze")).toBe(MATCH.partial);
    expect(nameScore("Kemi", "Tunde Bakare")).toBe(MATCH.none);
  });
});

describe("clearPick", () => {
  it("picks one person only when nobody else fits as well", () => {
    expect(clearPick([{ id: "a", score: 90 }, { id: "b", score: 30 }])).toBe("a");
    expect(clearPick([{ id: "a", score: 90 }, { id: "b", score: 90 }])).toBeNull();
    expect(clearPick([{ id: "a", score: 100 }, { id: "b", score: 90 }])).toBe("a");
    expect(clearPick([{ id: "a", score: 75 }])).toBeNull();
    expect(clearPick([])).toBeNull();
  });
});

describe("lineWords", () => {
  it("keeps the words that could be names", () => {
    expect(lineWords("had coffee with tolu yesterday, will send the deck friday")).toEqual(["tolu"]);
  });
});
