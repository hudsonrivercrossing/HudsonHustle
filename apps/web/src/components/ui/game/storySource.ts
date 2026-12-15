/**
 * A map's story may end with where in the source it comes from, in brackets: a chapter, written
 * "(ch. 13–14)" in English and with full-width brackets around the chapter numbers in Chinese. That
 * note is a reference, not part of the story, so the panel sets it apart. Only a closing bracket that
 * names a chapter counts; any other bracket is the story's own words and stays where it is.
 */
export function splitStorySource(story: string): { text: string; source: string | null } {
  // 第 is the character that opens a chapter number in Chinese.
  const match = /^([\s\S]*?)\s*[（(]((?:第|ch\.|chapter)[^（）()]*)[）)]\s*$/iu.exec(story);
  if (!match || match[1].trim() === "") {
    return { text: story, source: null };
  }
  return { text: match[1], source: match[2] };
}
