import type { GeneratedContent, GenerateRequest } from "./types";

export function formatEverythingText(
  content: GeneratedContent,
  request?: GenerateRequest,
  source?: "gemini" | "sample"
): string {
  const lines: string[] = [
    "CUTROOM — Idea Machine",
    "========================================",
  ];

  if (request) {
    lines.push(
      `Format:   ${request.format === "song" ? "Song" : "Short Film"}`,
      `Genre:    ${request.genre}`,
      `Tone:     ${request.tone}`,
      `Language: ${request.language}`,
      `Concept:  ${request.topic}`,
      `Source:   ${source === "sample" ? "Sample Mode Preview" : "Google Gemini AI"}`,
      ""
    );
  }

  lines.push("YOUTUBE TITLES", "----------------------------------------");
  content.titles.forEach((title, i) => {
    lines.push(`${i + 1}. ${title}`);
  });

  lines.push(
    "",
    "YOUTUBE DESCRIPTION",
    "----------------------------------------",
    content.description,
    "",
    "HASHTAGS",
    "----------------------------------------",
    content.hashtags.join(" "),
    ""
  );

  return lines.join("\n");
}

export function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildFilename(request: GenerateRequest): string {
  const slug = request.topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return `cutroom-${slug || request.format}.txt`;
}
