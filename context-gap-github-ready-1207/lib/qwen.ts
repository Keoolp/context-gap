import type { ZodType } from "zod";
import { ApiError } from "@/lib/http";

export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

type QwenConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  timeoutMs: number;
};

function readConfig(): QwenConfig {
  const apiKey = process.env.QWEN_API_KEY?.trim();
  if (!apiKey) {
    throw new ApiError("ai_not_configured");
  }
  return {
    apiKey,
    baseUrl:
      process.env.QWEN_BASE_URL?.trim().replace(/\/$/, "") ||
      "https://dashscope.aliyuncs.com/compatible-mode/v1",
    model: process.env.QWEN_MODEL?.trim() || "qwen3.7-flash",
    timeoutMs: Number.parseInt(process.env.AI_TIMEOUT_MS ?? "", 10) || 60_000,
  };
}

type ChatCompletionResponse = {
  choices?: Array<{
    message?: { content?: string | null };
    finish_reason?: string | null;
  }>;
  error?: { message?: string; code?: string };
};

async function callQwen(
  config: QwenConfig,
  messages: ChatMessage[],
  options: { temperature: number; maxTokens: number },
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        response_format: { type: "json_object" },
        enable_thinking: false,
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      // 不把上游原始响应回显给前端，避免泄露内部信息。
      throw new ApiError("ai_upstream_error");
    }

    let payload: ChatCompletionResponse;
    try {
      payload = (await response.json()) as ChatCompletionResponse;
    } catch {
      throw new ApiError("ai_invalid_response");
    }

    const content = payload.choices?.[0]?.message?.content;
    if (typeof content !== "string" || content.trim().length === 0) {
      throw new ApiError("ai_invalid_response");
    }
    return content;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (
      error instanceof Error &&
      (error.name === "AbortError" || error.name === "TimeoutError")
    ) {
      throw new ApiError("ai_timeout");
    }
    throw new ApiError("ai_upstream_error");
  } finally {
    clearTimeout(timer);
  }
}

function extractJsonText(raw: string): string {
  let text = raw.trim();

  // 去掉 ```json ... ``` 包裹
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) text = fence[1].trim();

  // 如果前后有解释文字，截取第一个 { 到最后一个 }
  if (!text.startsWith("{")) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) {
      text = text.slice(start, end + 1);
    }
  }
  return text;
}

function formatIssues(error: unknown): string {
  // ZodError 的 message 是 JSON 字符串，转成更可读的摘要。
  if (
    error &&
    typeof error === "object" &&
    "issues" in error &&
    Array.isArray((error as { issues: unknown[] }).issues)
  ) {
    const issues = (error as { issues: Array<{ path?: unknown[]; message?: string }> })
      .issues;
    return issues
      .slice(0, 12)
      .map((issue) => {
        const path = Array.isArray(issue.path)
          ? issue.path.join(".")
          : String(issue.path ?? "");
        return `${path || "(root)"}: ${issue.message ?? "invalid"}`;
      })
      .join("; ");
  }
  return error instanceof Error ? error.message : "unknown validation error";
}

export type ChatJsonOptions<T> = {
  messages: ChatMessage[];
  schema: ZodType<T>;
  temperature: number;
  maxTokens?: number;
};

/**
 * 调用 Qwen 并解析为结构化 JSON。
 * 只允许一次「格式修复」重试：把上一次原始输出回传，要求模型仅修正为合法 JSON。
 * 不做内容重试，不降级、不伪造结果。
 */
export async function chatJson<T>({
  messages,
  schema,
  temperature,
  maxTokens,
}: ChatJsonOptions<T>): Promise<T> {
  const config = readConfig();
  const envMaxTokens = Number.parseInt(process.env.AI_MAX_TOKENS ?? "", 10);
  const limit = maxTokens ?? (Number.isFinite(envMaxTokens) ? envMaxTokens : 2200);

  const first = await callQwen(config, messages, {
    temperature,
    maxTokens: limit,
  });

  const firstResult = tryParse(first, schema);
  if (firstResult.ok) return firstResult.value;

  // 一次格式修复：只修 JSON，不改内容。
  const repairMessages: ChatMessage[] = [
    ...messages,
    { role: "assistant", content: first },
    {
      role: "user",
      content: [
        "你上一条输出无法被解析为符合约定的 JSON。",
        `校验错误：${formatIssues(firstResult.error)}`,
        "请严格按系统提示中的 JSON 契约重新输出。",
        "只输出一个合法 JSON 对象，不要输出 Markdown 代码块、解释或多余文字。",
        "不要添加或删除字段，不要修改已给出的内容含义。",
      ].join("\n"),
    },
  ];

  const second = await callQwen(config, repairMessages, {
    temperature: 0,
    maxTokens: limit,
  });

  const secondResult = tryParse(second, schema);
  if (secondResult.ok) return secondResult.value;

  throw new ApiError("ai_invalid_response");
}

type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: unknown };

function tryParse<T>(raw: string, schema: ZodType<T>): ParseResult<T> {
  let json: unknown;
  try {
    json = JSON.parse(extractJsonText(raw));
  } catch (error) {
    return { ok: false, error };
  }

  const parsed = schema.safeParse(json);
  if (parsed.success) {
    return { ok: true, value: parsed.data };
  }
  return { ok: false, error: parsed.error };
}
