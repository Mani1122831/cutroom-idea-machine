import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import {
  type ApiErrorResponse,
  GeneratedContentSchema,
  GenerateRequestSchema,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

function normalizeHashtags(rawTags: string[]): string[] {
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const raw of rawTags) {
    const trimmed = raw.trim().replace(/^#+/, "").replace(/\s+/g, "");
    if (!trimmed) continue;
    const tag = `#${trimmed}`;
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      cleaned.push(tag);
    }
  }

  return cleaned.slice(0, 15);
}

function errorResponse(
  status: number,
  body: ApiErrorResponse
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(body, { status });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse(400, {
      error: "Invalid JSON request body.",
      code: "VALIDATION_ERROR",
    });
  }

  const parsedReq = GenerateRequestSchema.safeParse(body);
  if (!parsedReq.success) {
    const firstIssue = parsedReq.error.issues[0]?.message || "Invalid input.";
    return errorResponse(400, {
      error: firstIssue,
      code: "VALIDATION_ERROR",
    });
  }

  const input = parsedReq.data;
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey || apiKey.includes("your_gemini_api_key_here")) {
    return errorResponse(503, {
      error:
        "Gemini API key is not configured on this server. Add GEMINI_API_KEY to your environment variables, or switch to Sample Mode to preview the interface.",
      code: "API_KEY_MISSING",
      sampleAvailable: true,
    });
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const formatLabel = input.format === "song" ? "Song / Music Release" : "Short Film";

  const systemInstruction = [
    "You are the lead creative director and YouTube packaging strategist at CUTROOM, a boutique AI film and music studio.",
    "Generate sharp, authentic, YouTube-friendly packaging tailored to filmmakers, musicians, and discerning audiences.",
    "Avoid generic clickbait spam, excessive exclamation marks, or robotic AI clichés.",
    `Write all generated titles, description, and relevant hashtags naturally in ${input.language}.`,
    "For Telugu or Hindi, write authentic, natural phrasing in the native script while keeping hashtags clean and YouTube-discoverable (no spaces inside hashtags).",
    "Return strictly valid JSON matching the requested schema: exactly 5 distinct titles, 1 compelling multi-paragraph YouTube description (with a subtle hook, concept context, and audience CTA), and between 10 and 15 unique hashtags.",
  ].join(" ");

  const userPrompt = [
    `Format: ${formatLabel}`,
    `Genre: ${input.genre}`,
    `Tone: ${input.tone}`,
    `Language: ${input.language}`,
    `Concept: ${input.topic}`,
    "",
    "Generate:",
    "1. Five distinct, compelling, YouTube-friendly titles (under 90 characters each).",
    "2. One engaging YouTube description (2–4 concise paragraphs, well-spaced, including a hook and call-to-action).",
    "3. Between 12 and 15 relevant hashtags (each starting with #, no spaces).",
  ].join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });

    const callGemini = async () =>
      ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.85,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["titles", "description", "hashtags"],
            properties: {
              titles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 5 distinct YouTube-friendly titles.",
              },
              description: {
                type: Type.STRING,
                description: "A compelling, well-structured YouTube description.",
              },
              hashtags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "10 to 15 unique hashtags starting with #.",
              },
            },
          },
        },
      });

    let response;
    try {
      response = await callGemini();
    } catch (firstErr: unknown) {
      const msg = firstErr instanceof Error ? firstErr.message.toLowerCase() : String(firstErr).toLowerCase();
      const isTransient =
        msg.includes("503") ||
        msg.includes("unavailable") ||
        msg.includes("high demand") ||
        msg.includes("overloaded");
      if (!isTransient) throw firstErr;
      await new Promise((resolve) => setTimeout(resolve, 900));
      response = await callGemini();
    }

    const rawText = response.text?.trim();
    if (!rawText) {
      return errorResponse(502, {
        error: "Gemini returned an empty response. Please try again.",
        code: "INVALID_AI_OUTPUT",
        sampleAvailable: true,
      });
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawText);
    } catch {
      return errorResponse(502, {
        error: "Gemini returned malformed JSON. Please regenerate.",
        code: "INVALID_AI_OUTPUT",
        sampleAvailable: true,
      });
    }

    const candidate =
      rawJson && typeof rawJson === "object"
        ? {
            ...(rawJson as Record<string, unknown>),
            hashtags: Array.isArray((rawJson as Record<string, unknown>).hashtags)
              ? normalizeHashtags(
                  (rawJson as Record<string, unknown>).hashtags as string[]
                )
              : [],
          }
        : rawJson;

    const validated = GeneratedContentSchema.safeParse(candidate);
    if (!validated.success) {
      return errorResponse(502, {
        error:
          "The AI response did not match the expected structure. Please regenerate.",
        code: "INVALID_AI_OUTPUT",
        sampleAvailable: true,
      });
    }

    return NextResponse.json({
      result: validated.data,
      source: "gemini" as const,
      model,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const lower = message.toLowerCase();

    if (
      lower.includes("api_key_invalid") ||
      lower.includes("api key not valid") ||
      lower.includes("invalid api key") ||
      lower.includes("401") ||
      lower.includes("unauthenticated")
    ) {
      return errorResponse(401, {
        error:
          "The configured Gemini API key appears to be invalid. Please verify GEMINI_API_KEY in your environment.",
        code: "INVALID_API_KEY",
        sampleAvailable: true,
      });
    }

    if (
      lower.includes("503") ||
      lower.includes("unavailable") ||
      lower.includes("high demand") ||
      lower.includes("overloaded")
    ) {
      return errorResponse(503, {
        error:
          "Gemini is temporarily experiencing high demand. We retried automatically—please try again in a few seconds, or preview in Sample Mode.",
        code: "SERVICE_UNAVAILABLE",
        sampleAvailable: true,
      });
    }

    if (
      lower.includes("429") ||
      lower.includes("resource_exhausted") ||
      lower.includes("quota") ||
      lower.includes("rate limit")
    ) {
      return errorResponse(429, {
        error:
          "Gemini API rate limit reached. Please wait a moment and try again, or preview in Sample Mode.",
        code: "RATE_LIMITED",
        sampleAvailable: true,
      });
    }

    if (
      lower.includes("fetch failed") ||
      lower.includes("enotfound") ||
      lower.includes("etimedout") ||
      lower.includes("network")
    ) {
      return errorResponse(502, {
        error:
          "Could not reach the Gemini API due to a network error. Please try again shortly.",
        code: "NETWORK_ERROR",
        sampleAvailable: true,
      });
    }

    console.error("[CUTROOM /api/generate]", message);
    return errorResponse(500, {
      error: "Something went wrong while generating content. Please try again.",
      code: "INTERNAL_ERROR",
      sampleAvailable: true,
    });
  }
}
