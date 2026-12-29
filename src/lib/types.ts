import { z } from "zod";

export type ContentFormat = "song" | "short-film";

export type ToneOption =
  | "Cinematic"
  | "Emotional"
  | "Professional"
  | "Bold"
  | "Minimal";

export type LanguageOption = "English" | "Telugu" | "Hindi";

export const GenerateRequestSchema = z.object({
  format: z.enum(["song", "short-film"]),
  topic: z
    .string()
    .trim()
    .min(5, "Please describe your concept in at least 5 characters.")
    .max(800, "Please keep your concept under 800 characters."),
  genre: z.string().trim().min(2).max(60),
  tone: z.enum(["Cinematic", "Emotional", "Professional", "Bold", "Minimal"]),
  language: z.enum(["English", "Telugu", "Hindi"]),
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

export const GeneratedContentSchema = z.object({
  titles: z
    .array(z.string().trim().min(3).max(120))
    .length(5, "Expected exactly 5 YouTube titles."),
  description: z.string().trim().min(40).max(4000),
  hashtags: z
    .array(z.string().trim().min(2).max(50))
    .min(10, "Expected at least 10 hashtags.")
    .max(15, "Expected at most 15 hashtags."),
});

export type GeneratedContent = z.infer<typeof GeneratedContentSchema>;

export interface GenerationRecord {
  id: string;
  createdAt: string;
  request: GenerateRequest;
  result: GeneratedContent;
  source: "gemini" | "sample";
  model?: string;
  favorite: boolean;
}

export interface ApiErrorResponse {
  error: string;
  code:
    | "VALIDATION_ERROR"
    | "API_KEY_MISSING"
    | "INVALID_API_KEY"
    | "RATE_LIMITED"
    | "SERVICE_UNAVAILABLE"
    | "NETWORK_ERROR"
    | "INVALID_AI_OUTPUT"
    | "INTERNAL_ERROR";
  sampleAvailable?: boolean;
}

export interface InspirationExample {
  id: string;
  title: string;
  subtitle: string;
  format: ContentFormat;
  genre: string;
  tone: ToneOption;
  language: LanguageOption;
  topic: string;
  image: string;
  durationTag: string;
}
