// The user story check. Every pull request says which promise in USER-STORIES.md it keeps.
// The line is "Story: " and then words from the story, enough of them to find it.
import { readFileSync } from "node:fs";
const body = process.env.BODY ?? "";
const stories = readFileSync(new URL("../USER-STORIES.md", import.meta.url), "utf8").split("\n").filter((l) => /^- As /.test(l));
const lines = [...body.matchAll(/^Story:\s*(.+)$/gim)].map((m) => m[1].trim());
const plain = (t) => t.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
if (!lines.length) { console.error('No "Story:" line in the pull request body. Name the user story this keeps, in its own words, or write the story first.'); process.exit(1); }
for (const line of lines) {
  const want = plain(line);
  if (want.split(" ").length < 4 || !stories.some((s) => plain(s).includes(want))) { console.error(`"${line}" is not in USER-STORIES.md. Quote at least four words in a row from the story.`); process.exit(1); }
}
console.log(`${lines.length} user ${lines.length === 1 ? "story" : "stories"} named and found.`);
