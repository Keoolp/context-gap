import { z } from "zod";
import {
  CHANNELS,
  DIMENSION_KEYS,
  TONES,
  VARIANT_IDS,
  VERDICTS,
  type VariantId,
} from "@/lib/constants";

export const EvaluateRequestSchema = z
  .object({
    adCopy: z
      .string()
      .trim()
      .min(2, "广告语至少 2 个字符")
      .max(1000, "广告语最多 1000 个字符"),
    productName: z.string().trim().max(120).optional().default(""),
    productCategory: z.string().trim().max(120).optional().default(""),
    productFacts: z.string().trim().max(1000).optional().default(""),
    channel: z.enum(CHANNELS).optional().default("通用广告"),
    notes: z.string().trim().max(600).optional().default(""),
  })
  .strict();

export const EvaluateResponseSchema = z
  .object({
    overall: z.object({
      score: z.number().int().min(0).max(100),
      verdict: z.enum(VERDICTS),
      summary: z.string().min(1).max(600),
    }),
    dimensions: z
      .array(
        z.object({
          key: z.enum(DIMENSION_KEYS),
          score: z.number().int().min(1).max(5),
          comment: z.string().min(1).max(400),
        }),
      )
      .length(5),
    issues: z
      .array(
        z.object({
          severity: z.enum(["high", "medium", "low"]),
          quote: z.string().min(1).max(200),
          type: z.string().min(1).max(60),
          problem: z.string().min(1).max(400),
          why: z.string().min(1).max(600),
          fix: z.string().min(1).max(600),
        }),
      )
      .max(8),
    rewrites: z
      .array(
        z.object({
          style: z.enum(VARIANT_IDS),
          text: z.string().min(1).max(800),
          note: z.string().min(1).max(400),
        }),
      )
      .length(3),
    needsHumanReview: z.boolean(),
  })
  .superRefine((value, ctx) => {
    const dimensionKeys = new Set(value.dimensions.map((item) => item.key));
    if (
      dimensionKeys.size !== DIMENSION_KEYS.length ||
      DIMENSION_KEYS.some((key) => !dimensionKeys.has(key))
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["dimensions"],
        message: "dimensions 必须覆盖五个维度且不重复。",
      });
    }

    const styles = new Set(value.rewrites.map((item) => item.style));
    if (
      styles.size !== VARIANT_IDS.length ||
      VARIANT_IDS.some((id) => !styles.has(id))
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rewrites"],
        message: "rewrites 必须覆盖三种风格且不重复。",
      });
    }
  });

export const GenerateRequestSchema = z
  .object({
    productName: z.string().trim().min(1, "请填写产品名称").max(120),
    productCategory: z.string().trim().max(120).optional().default(""),
    productFacts: z
      .string()
      .trim()
      .min(1, "请填写核心卖点或产品事实")
      .max(1200),
    targetAudience: z.string().trim().min(1, "请填写目标受众").max(200),
    channel: z.enum(CHANNELS),
    tone: z.enum(TONES),
    originalCopy: z.string().trim().max(1000).optional().default(""),
    notes: z.string().trim().max(600).optional().default(""),
    variantTypes: z
      .array(z.enum(VARIANT_IDS))
      .min(1, "请至少选择一种文案类型")
      .max(VARIANT_IDS.length)
      .optional()
      .default([...VARIANT_IDS]),
  })
  .superRefine((value, ctx) => {
    if (new Set(value.variantTypes).size !== value.variantTypes.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variantTypes"],
        message: "文案类型不能重复。",
      });
    }
  })
  .strict();

export const GenerateResponseSchema = z
  .object({
    variants: z
      .array(
        z.object({
          id: z.enum(VARIANT_IDS),
          title: z.string().min(1).max(160),
          body: z.string().min(1).max(1200),
          translation: z.string().min(1).max(800),
          reason: z.string().min(1).max(600),
          riskNote: z.string().min(1).max(600),
        }),
      )
      .min(1)
      .max(3),
  })
  .superRefine((value, ctx) => {
    const ids = new Set(value.variants.map((item) => item.id));
    if (ids.size !== value.variants.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variants"],
        message: "variants 中的类型不能重复。",
      });
    }
  });

/**
 * 响应必须与用户勾选的类型完全一致：
 * 不能少、不能多、不能换成未勾选的类型。
 * 这样错误输出会走通用的一次格式修复，而不是把不符合请求的结果返回给用户。
 */
export function buildGenerateResponseSchema(expectedTypes: readonly VariantId[]) {
  const expected = new Set<VariantId>(expectedTypes);
  return GenerateResponseSchema.superRefine((value, ctx) => {
    const actual = new Set(value.variants.map((item) => item.id));
    if (
      value.variants.length !== expected.size ||
      actual.size !== expected.size ||
      [...expected].some((id) => !actual.has(id))
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variants"],
        message: `variants 必须恰好包含用户勾选的类型：${expectedTypes.join(" / ")}。`,
      });
    }
  });
}
