import { ApiError, fail, getClientIp, ok, readJsonBody, toApiError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  buildGenerateResponseSchema,
  GenerateRequestSchema,
} from "@/lib/schemas";
import { buildGenerateMessages } from "@/lib/prompts/generate.v3";
import { chatJson } from "@/lib/qwen";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request);

    const parsed = GenerateRequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(
        "invalid_request",
        parsed.error.issues[0]?.message ?? "请求字段不合法。",
      );
    }

    const limit = checkRateLimit(getClientIp(request));
    if (!limit.allowed) {
      throw new ApiError("rate_limited", undefined, {
        retryAfter: limit.retryAfter,
      });
    }

    const data = await chatJson({
      messages: buildGenerateMessages(parsed.data),
      schema: buildGenerateResponseSchema(parsed.data.variantTypes),
      temperature: 0.7,
      maxTokens: 2400,
    });

    return ok(data);
  } catch (error) {
    return fail(toApiError(error));
  }
}
