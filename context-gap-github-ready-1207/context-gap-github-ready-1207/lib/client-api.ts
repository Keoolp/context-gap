export class ClientApiError extends Error {
  readonly code?: string;
  readonly status: number;

  constructor(message: string, options?: { code?: string; status?: number }) {
    super(message);
    this.name = "ClientApiError";
    this.code = options?.code;
    this.status = options?.status ?? 0;
  }
}

type ApiEnvelope<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

export async function postJson<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ClientApiError("无法连接服务器，请检查网络后重试。");
  }

  let payload: ApiEnvelope<T>;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ClientApiError("服务器返回了无法解析的内容，请稍后重试。", {
      status: response.status,
    });
  }

  if (!response.ok || !payload.ok) {
    const message =
      !payload.ok && payload.error?.message
        ? payload.error.message
        : "请求失败，请稍后重试。";
    const code = !payload.ok ? payload.error?.code : undefined;
    throw new ClientApiError(message, { code, status: response.status });
  }

  return payload.data;
}
