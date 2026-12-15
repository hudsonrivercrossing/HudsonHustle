import { describe, expect, it } from "vitest";
import { splitStorySource } from "./storySource";

describe("a story's source note", () => {
  it("is taken off the end when it names a chapter, in either language", () => {
    expect(splitStorySource("鹰愁涧收了白龙马，然后是高老庄。（第 15–18 回）")).toEqual({ text: "鹰愁涧收了白龙马，然后是高老庄。", source: "第 15–18 回" });
    expect(splitStorySource("Out of Chang'an to the Mountain of Two Frontiers. (ch. 13–14)")).toEqual({
      text: "Out of Chang'an to the Mountain of Two Frontiers.",
      source: "ch. 13–14"
    });
    expect(splitStorySource("The capital of the Great Tang. (ch. 12–13, 100)").source).toBe("ch. 12–13, 100");
  });

  it("leaves any other bracket in the story", () => {
    expect(splitStorySource("近道（小说里没有）。")).toEqual({ text: "近道（小说里没有）。", source: null });
    expect(splitStorySource("A short cut (not in the novel)")).toEqual({ text: "A short cut (not in the novel)", source: null });
    expect(splitStorySource("《元和郡县图志》记兰州“东南至上都一千四百六十里”。")).toEqual({ text: "《元和郡县图志》记兰州“东南至上都一千四百六十里”。", source: null });
  });

  it("keeps a story that is nothing but the note", () => {
    expect(splitStorySource("（第 1 回）")).toEqual({ text: "（第 1 回）", source: null });
  });
});
