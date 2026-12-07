/**
 * 客户端与服务端共享的常量与类型。
 * 这里不引入 Zod，避免把校验库打包进浏览器。
 */

export const CHANNELS = [
  "Facebook",
  "Instagram",
  "TikTok",
  "Google Ads",
  "YouTube",
  "LinkedIn",
  "X (Twitter)",
  "Amazon Ads",
  "通用广告",
] as const;

export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_HINTS: Record<Channel, string> = {
  Facebook: "Meta 信息流，适合品牌与转化",
  Instagram: "视觉优先，偏生活方式与情绪",
  TikTok: "短视频节奏，口语化、强钩子",
  "Google Ads": "搜索意图明确，标题和描述要短",
  YouTube: "视频前贴片，开头几秒抓人",
  LinkedIn: "B2B 专业人群，重可信与价值",
  "X (Twitter)": "短帖与热点，语气直接",
  "Amazon Ads": "电商站内，重卖点与购买理由",
  "通用广告": "跨渠道通用，不绑定单一平台",
};

export const TONES = [
  "专业可信",
  "亲切自然",
  "年轻活泼",
  "高端简洁",
] as const;

export type Tone = (typeof TONES)[number];

export const DIMENSION_KEYS = [
  "culturalFit",
  "clarity",
  "creativity",
  "claimSafety",
  "conversion",
] as const;

export type DimensionKey = (typeof DIMENSION_KEYS)[number];

export const DIMENSION_LABELS: Record<DimensionKey, string> = {
  culturalFit: "文化语境适配",
  clarity: "美国受众理解度",
  creativity: "创意与记忆点",
  claimSafety: "事实与合规风险",
  conversion: "转化与行动引导",
};

export const VERDICTS = ["ready", "revise", "avoid"] as const;

export type Verdict = (typeof VERDICTS)[number];

export const VERDICT_LABELS: Record<Verdict, string> = {
  ready: "可直接使用",
  revise: "建议修改",
  avoid: "不建议投放",
};

export const VARIANT_IDS = ["emotional", "conversion", "concise"] as const;

export type VariantId = (typeof VARIANT_IDS)[number];

export const VARIANT_LABELS: Record<VariantId, string> = {
  emotional: "情感型",
  conversion: "转化型",
  concise: "简洁型",
};

export type EvaluateRequest = {
  adCopy: string;
  productName: string;
  productCategory: string;
  productFacts: string;
  channel: Channel;
  notes: string;
};

export type IssueSeverity = "high" | "medium" | "low";

export type EvaluateResponse = {
  overall: {
    score: number;
    verdict: Verdict;
    summary: string;
  };
  dimensions: Array<{
    key: DimensionKey;
    score: number;
    comment: string;
  }>;
  issues: Array<{
    severity: IssueSeverity;
    quote: string;
    type: string;
    problem: string;
    why: string;
    fix: string;
  }>;
  rewrites: Array<{
    style: VariantId;
    text: string;
    note: string;
  }>;
  needsHumanReview: boolean;
};

export type GenerateRequest = {
  productName: string;
  productCategory: string;
  productFacts: string;
  targetAudience: string;
  channel: Channel;
  tone: Tone;
  originalCopy: string;
  notes: string;
  variantTypes: VariantId[];
};

export type GenerateResponse = {
  variants: Array<{
    id: VariantId;
    title: string;
    body: string;
    translation: string;
    reason: string;
    riskNote: string;
  }>;
};

export type ApiErrorBody = {
  ok: false;
  error: {
    code: string;
    message: string;
  };
};
