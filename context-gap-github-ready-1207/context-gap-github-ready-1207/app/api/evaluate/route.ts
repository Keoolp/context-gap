import { ApiError, fail, getClientIp, ok, readJsonBody, toApiError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { EvaluateRequestSchema, EvaluateResponseSchema } from "@/lib/schemas";
import { buildEvaluateMessages } from "@/lib/prompts/evaluate.v2";
import { chatJson } from "@/lib/qwen";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await readJsonBody(request);

    const parsed = EvaluateRequestSchema.safeParse(body);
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
      messages: buildEvaluateMessages(parsed.data),
      schema: EvaluateResponseSchema,
      temperature: 0.2,
      maxTokens: 1600,
    });

    return ok(data);
  } catch (error) {
    return fail(toApiError(error));
  }
}
