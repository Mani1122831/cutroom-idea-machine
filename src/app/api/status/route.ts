import { NextResponse } from "next/server";

export const runtime = "nodejs";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export async function GET() {
  const configured = Boolean(
    process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY.trim().length > 10 &&
      !process.env.GEMINI_API_KEY.includes("your_gemini_api_key_here")
  );
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  return NextResponse.json({
    configured,
    model,
  });
}
