import { NextResponse } from "next/server";

export type ErrorCode =
  | "invalid_request"
  | "rate_limited"
  | "ai_not_configured"
  | "ai_timeout"
  | "ai_invalid_response"
  | "ai_upstream_error"
  | "internal_error";

const DEFAULT_MESSAGES: Record<ErrorCode, string> = {
  invalid_request: "请求内容不合法，请检查后重试。",
  rate_limited: "请求太频繁，请稍后再试。",
  ai_not_configured: "服务端尚未配置 AI 密钥，暂时无法使用。",
  ai_timeout: "AI 响应超时，请稍后重试。",
  ai_invalid_response: "AI 返回的内容不符合要求，请重试。",
  ai_upstream_error: "AI 服务暂时不可用，请稍后重试。",
  internal_error: "服务出现异常，请稍后重试。",
};

const DEFAULT_STATUS: Record<ErrorCode, number> = {
  invalid_request: 400,
  rate_limited: 429,
  ai_not_configured: 503,
  ai_timeout: 504,
  ai_invalid_response: 502,
  ai_upstream_error: 502,
  internal_error: 500,
};

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly retryAfter?: number;

  constructor(
    code: ErrorCode,
    message?: string,
    options?: { status?: number; retryAfter?: number },
  ) {
    super(message ?? DEFAULT_MESSAGES[code]);
    this.name = "ApiError";
    this.code = code;
    this.status = options?.status ?? DEFAULT_STATUS[code];
    this.retryAfter = options?.retryAfter;
  }
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(error: ApiError) {
  const headers: Record<string, string> = {};
  if (error.retryAfter) {
    headers["Retry-After"] = String(error.retryAfter);
  }
  return NextResponse.json(
    {
      ok: false,
      error: { code: error.code, message: error.message },
    },
    { status: error.status, headers },
  );
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (error instanceof Error) {
    if (error.name === "AbortError" || error.name === "TimeoutError") {
      return new ApiError("ai_timeout", DEFAULT_MESSAGES.ai_timeout);
    }
  }

  return new ApiError("internal_error");
}

/**
 * 解析客户端 IP。生产部署在可信反向代理后时，由代理写入 X-Forwarded-For。
 * 本地开发回退到 "local"，保证限流仍然生效。
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError("invalid_request", "请求体必须是合法 JSON。");
  }
}
