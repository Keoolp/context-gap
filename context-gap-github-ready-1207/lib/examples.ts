import {
  CHANNELS,
  VARIANT_IDS,
  type Channel,
  type GenerateRequest,
} from "@/lib/constants";

export type EvaluateExample = {
  id: string;
  label: string;
  adCopy: string;
  productName: string;
  productCategory: string;
  productFacts: string;
  channel: Channel;
  notes: string;
};

export const EVALUATE_EXAMPLES: EvaluateExample[] = [
  {
    id: "berry-yogurt",
    label: "乳制品 · 谐音",
    adCopy: "莓好一天，从这一杯开始。精选草莓，酸甜清爽，陪你开启元气满满的一天。",
    productName: "莓好酸奶杯",
    productCategory: "乳制品",
    productFacts: "精选草莓，低温酸奶，每杯 200g",
    channel: "Instagram",
    notes: "这是新品上市，希望突出真实草莓和早餐场景，语气不要太夸张。",
  },
  {
    id: "white-elephant",
    label: "家居 · 文化意象",
    adCopy: "白象品质，纯净可靠，值得信赖。",
    productName: "白象家居",
    productCategory: "家居用品",
    productFacts: "纯棉面料，简约设计，可机洗",
    channel: "Facebook",
    notes: "这是品牌名，担心直译后在美国产生歧义。",
  },
  {
    id: "tea-gift",
    label: "茶叶礼盒 · 送礼",
    adCopy: "孝心好礼，送长辈倍有面子。精选好茶，滋养身心，健康伴年年。",
    productName: "臻选茶叶礼盒",
    productCategory: "食品饮料 / 茶叶礼盒",
    productFacts: "三种茶叶组合装、独立小包装、礼盒包装、附中文冲泡说明",
    channel: "Facebook",
    notes: "主要买给父母送礼的年轻人，避免直译孝道和面子。",
  },
];

export type GenerateExample = GenerateRequest & { label: string };

export const GENERATE_EXAMPLES: GenerateExample[] = [
  {
    label: "乳制品 · 年轻受众",
    productName: "莓好酸奶杯",
    productCategory: "乳制品",
    productFacts: "精选草莓，低温酸奶，每杯 200g，独立杯装，开盖即食",
    targetAudience: "18–35 岁注重早餐质量、喜欢真实食材的美国年轻消费者",
    channel: "Instagram",
    tone: "年轻活泼",
    originalCopy: "莓好一天，从这一杯开始。",
    notes: "这是新品上市，突出真实草莓和早餐场景，语气轻松但不要夸张。",
    variantTypes: [...VARIANT_IDS],
  },
  {
    label: "3C 配件 · 专业可信",
    productName: "磐石 65W 氮化镓充电器",
    productCategory: "3C 配件",
    productFacts: "65W 输出，双 USB-C 接口，折叠插脚，重量 98g，附 1.5m 线缆",
    targetAudience: "经常出差、需要同时给笔记本和手机充电的美国职场人士",
    channel: "Google Ads",
    tone: "专业可信",
    originalCopy: "一个充电器，搞定全部设备。",
    notes: "面向经常出差的人，强调一个充电器解决多设备，标题尽量短。",
    variantTypes: [...VARIANT_IDS],
  },
  {
    label: "家居 · 高端简洁",
    productName: "素野纯棉四件套",
    productCategory: "家居 / 床品",
    productFacts: "100% 纯棉，60 支纱，四种低饱和配色，可机洗",
    targetAudience: "重视睡眠环境与家居质感的美国中产家庭",
    channel: "Facebook",
    tone: "高端简洁",
    originalCopy: "把自然，铺进每个夜晚。",
    notes: "不要写成奢侈品广告，保持克制、安静、有质感。",
    variantTypes: [...VARIANT_IDS],
  },
];

export function toEvaluateRequest(example: EvaluateExample) {
  return {
    adCopy: example.adCopy,
    productName: example.productName,
    productCategory: example.productCategory,
    productFacts: example.productFacts,
    channel: example.channel,
    notes: example.notes,
  };
}

export function toGenerateRequest(example: GenerateExample): GenerateRequest {
  return {
    productName: example.productName,
    productCategory: example.productCategory,
    productFacts: example.productFacts,
    targetAudience: example.targetAudience,
    channel: example.channel,
    tone: example.tone,
    originalCopy: example.originalCopy,
    notes: example.notes,
    variantTypes: example.variantTypes,
  };
}
