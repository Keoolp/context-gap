import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "context-gap",
    model: process.env.QWEN_MODEL?.trim() || "qwen3.7-flash",
    configured: Boolean(process.env.QWEN_API_KEY?.trim()),
  });
}
