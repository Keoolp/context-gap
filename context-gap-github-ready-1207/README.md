# 语境差 Context Gap

> 面向美国市场的 AI 广告语评估与生成工具。
>
> 输入中文广告语做整体评估，或填写产品信息、勾选文案类型生成英文广告语。真实 AI，提示词驱动，无离线模式。

---

## 1. 一句话定位

**帮中国品牌在投放前判断一句中文广告语能不能打进美国市场，并给出可直接使用的英文改写与所选类型的广告文案。**

产品只有两个动作：

1. **评估广告语**：输入中文广告语 → AI 给出整体评分、问题清单、英文改写。
2. **生成广告语**：填写产品事实与投放信息、勾选文案类型 → AI 生成对应类型的英文广告语。

---

## 2. 要解决的问题

中文广告直接翻译投放美国，常见翻车点不是语法，而是：

- **文化意象反向解读**：中文褒义意象直译后可能变成负面含义（如「白象」≠ `White Elephant`）。
- **创意机制失效**：谐音、双关、成语、方言直译后趣味与情绪全部丢失。
- **隐含前提不成立**：中文里「不言自明」的背景，美国受众并不具备。
- **事实与合规风险**：未证实的功效、绝对化用语、虚假优惠、虚构评价。
- **缺少改写闭环**：翻译工具只能给字面译文，不能把创意重新写成当地人自然接受的表达。

本产品针对的就是这段「语境差」：**先评估，再生成**。

> 注意：本工具不替代法律与合规审查。所有结果中的 `needsHumanReview` / `riskNote` 都提示需要人工复核。

---

## 3. 产品范围

| 项目 | 决定 |
|---|---|
| 目标市场 | 仅美国（US） |
| 输入语言 | 广告语仅支持中文；生成表单字段为中文 |
| 输出语言 | 广告文案为美式英语；解释、理由、风险提示为中文 |
| 评估方式 | 整体评估（文化 + 清晰度 + 创意 + 合规 + 转化） |
| 生成类型 | 情感型 / 转化型 / 简洁型多选，默认全选，至少选择一种；不再由 AI 猜测要哪几版 |
| 投放渠道 | Facebook / Instagram / TikTok / Google Ads / YouTube / LinkedIn / X (Twitter) / Amazon Ads / 通用广告，默认通用广告；渠道会实际影响输出 |
| 输入缓存 | 表单缓存到 localStorage，切换 Tab 或刷新不丢失 |
| 账号 | 无登录 |
| 限流 | 按 IP 内存限流 |
| AI | 阿里云百炼 Qwen，`qwen3.7-flash` |
| 数据存储 | 无数据库、无历史记录 |

### 明确不做

- 不做离线模式、Mock 模式、演示模式入口。
- 不做规则引擎、RAG、向量库、二次评分、事实校验器。
- 不做多市场、多语言、图片/视频生成。
- 不做用户系统、项目管理、计费系统。
- 不用示例冒充真实 AI 结果。示例只作为「一键填入的输入」。

---

## 4. 核心功能

### 4.1 评估广告语

#### 输入

| 字段 | 必填 | 说明 |
|---|---|---|
| `adCopy` | ✅ | 中文广告语，2–1000 字符 |
| `productName` | ❌ | 产品名称 |
| `productCategory` | ❌ | 产品类别 |
| `productFacts` | ❌ | 核心卖点 / 产品事实 |
| `channel` | ❌ | 投放渠道，默认「通用广告」；见 3 节渠道列表 |
| `notes` | ❌ | 备注 / 额外要求，影响评估重点与表达偏好，不改变输出格式 |

#### 输出

一次模型调用返回结构化 JSON：

- **总分**：0–100，由模型直接给出，代码不做加权计算。
- **结论**：`ready`（可直接使用）/ `revise`（建议修改）/ `avoid`（不建议投放）。
- **一句话总结**：说明主要判断依据。
- **五个维度**（每项 1–5 分 + 中文点评）：
  - `culturalFit` 文化语境适配
  - `clarity` 美国受众理解度
  - `creativity` 创意与记忆点
  - `claimSafety` 事实与合规风险
  - `conversion` 转化与行动引导
- **问题清单**（0–8 条）：严重程度、原文片段、问题类型、问题、原因、修改建议。
- **三版英文改写**：`emotional` / `conversion` / `concise`，每版附中文说明。
- **是否需要人工复核**：`needsHumanReview`。

### 4.2 生成广告语

#### 输入

| 字段 | 必填 | 说明 |
|---|---|---|
| `productName` | ✅ | 产品名称 |
| `productFacts` | ✅ | 核心卖点 / 产品事实，防止编造 |
| `targetAudience` | ✅ | 目标受众 |
| `channel` | ✅ | 投放渠道 |
| `tone` | ✅ | 专业可信 / 亲切自然 / 年轻活泼 / 高端简洁 |
| `channel` | ✅ | 投放渠道，默认「通用广告」；见 3 节渠道列表 |
| `variantTypes` | ❌ | 勾选的类型数组，默认三种全选，至少 1 种 |
| `productCategory` | ❌ | 产品类别 |
| `originalCopy` | ❌ | 原始中文广告语 / 创意方向 |
| `notes` | ❌ | 备注 / 额外要求，影响重点与表达偏好，不改变输出格式与事实约束 |

#### 输出

生成所勾选的类型，每版六个字段：

| 字段 | 要求 |
|---|---|
| `id` | `emotional` / `conversion` / `concise`（必须与勾选类型一致且不重复） |
| `title` | 英文标题 |
| `body` | 英文正文 |
| `translation` | 英文标题 + 正文的忠实中文回译 |
| `reason` | 中文说明：创作策略、如何迁移创意、为何适合市场与渠道 |
| `riskNote` | 中文说明：需要人工核验的文化/事实风险；无风险也要写具体检查点 |

用户可以在界面上选择、复制或重新生成；表单支持一键清空，输入会缓存到本地。

---

## 5. 技术架构

### 5.1 技术栈

```text
Next.js 16（App Router）
TypeScript
Tailwind CSS v4
Zod
lucide-react
Qwen（OpenAI 兼容接口）
```

- **一个框架、一个进程、一个端口**：Next.js 同时提供网页与 API。
- 前后端同源，无需 CORS。
- 无 FastAPI、无 Vite、无独立 Node 服务、无 Docker（当前阶段）。
- 无数据库、无 Redis、无消息队列。

### 5.2 目录结构

```text
context-gap/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # 单页：评估 / 生成 双 Tab
│   ├── globals.css
│   └── api/
│       ├── evaluate/route.ts    # POST /api/evaluate
│       ├── generate/route.ts    # POST /api/generate
│       └── health/route.ts      # GET /api/health
├── components/
│   ├── evaluate-panel.tsx        # 评估 Tab：表单 + 结果
│   ├── generate-panel.tsx        # 生成 Tab：表单 + 结果
│   ├── variant-card.tsx          # 生成结果卡片
│   ├── score-ring.tsx            # 总分环
│   ├── dimension-bar.tsx         # 五维评分条
│   ├── issue-card.tsx            # 问题卡片
│   └── copy-button.tsx           # 复制按钮
├── lib/
│   ├── constants.ts              # 客户端安全常量与类型（渠道、语气、响应类型）
│   ├── qwen.ts                   # Qwen 调用 + JSON 校验 + 一次格式修复
│   ├── prompts/
│   │   ├── evaluate.v2.ts
│   │   ├── generate.v3.ts
│   │   └── channel-guidance.ts   # 渠道约束，评估与生成共用
│   ├── schemas.ts                # Zod 请求/响应契约（仅服务端）
│   ├── rate-limit.ts             # 内存 IP 限流
│   ├── use-persisted-state.ts    # localStorage 表单缓存
│   ├── http.ts                   # 响应与错误工具
│   ├── examples.ts               # 示例输入
│   └── utils.ts
├── app/icon.svg / app/favicon.ico
├── server.mjs                    # 生产服务：无证书 HTTP，有证书自动 HTTPS
├── cert/                        # 可选证书目录（已 gitignore）
├── data/                        # 旧项目保留的示例素材（仅作 few-shot / 示例输入）
├── evals/                       # 黄金集：evals/golden-set.json
├── .env.example
├── package.json
└── README.md
```

### 5.3 请求流程

```text
浏览器
  → POST /api/evaluate 或 /api/generate
    → 校验请求（Zod）
    → 限流（IP）
    → 组装提示词
    → 调用 Qwen（JSON 模式）
    → 解析 + 校验响应（Zod）
    → 失败且格式不合法 → 一次格式修复重试
    → 返回结构化结果
```

**一次请求 = 一次模型调用（最多加一次格式修复）。**
不做内容自动重试；内容不满意由用户手动重新生成。

---

## 6. API 契约

### 6.1 `POST /api/evaluate`

请求：

```json
{
  "adCopy": "莓好一天，从这一杯开始。",
  "productName": "莓好酸奶杯",
  "productCategory": "乳制品",
  "productFacts": "精选草莓，低温酸奶，每杯 200g",
  "channel": "Instagram",
  "notes": "新品上市，突出真实草莓和早餐场景，语气别太夸张。"
}
```

响应：

```json
{
  "ok": true,
  "data": {
    "overall": {
      "score": 72,
      "verdict": "revise",
      "summary": "创意有记忆点，但谐音直译后会失效，且存在未证实功效风险。"
    },
    "dimensions": [
      { "key": "culturalFit", "score": 3, "comment": "……" },
      { "key": "clarity", "score": 4, "comment": "……" },
      { "key": "creativity", "score": 3, "comment": "……" },
      { "key": "claimSafety", "score": 2, "comment": "……" },
      { "key": "conversion", "score": 3, "comment": "……" }
    ],
    "issues": [
      {
        "severity": "high",
        "quote": "莓好一天",
        "type": "wordplay",
        "problem": "谐音双关在英文中无法保留",
        "why": "直译后读者无法理解「莓/美」的双关，记忆点消失",
        "fix": "用 berry / very 的英文谐音重新构造，而不是直译"
      }
    ],
    "rewrites": [
      { "style": "emotional", "text": "Berry good days start here.", "note": "保留双关与早晨情绪" },
      { "style": "conversion", "text": "Real strawberries. Real yogurt. Real good mornings.", "note": "强调真实原料" },
      { "style": "concise", "text": "Berry good. Every morning.", "note": "短句、易记" }
    ],
    "needsHumanReview": true
  }
}
```

### 6.2 `POST /api/generate`

请求：

```json
{
  "productName": "莓好酸奶杯",
  "productCategory": "乳制品",
  "productFacts": "精选草莓，低温酸奶，每杯 200g",
  "targetAudience": "18–35 岁注重早餐质量的美国年轻消费者",
  "channel": "Instagram",
  "tone": "年轻活泼",
  "originalCopy": "莓好一天，从这一杯开始。",
  "notes": "新品上市，突出真实草莓和早餐场景。",
  "variantTypes": ["emotional", "conversion", "concise"]
}
```

响应：

```json
{
  "ok": true,
  "data": {
    "variants": [
      {
        "id": "emotional",
        "title": "Berry Good Mornings",
        "body": "Real strawberries. Creamy yogurt. A little brightness for your day.",
        "translation": "真实草莓，绵密酸奶，为你的一天添一点明亮。",
        "reason": "用 berry good 保留原文双关……",
        "riskNote": "未提及具体营养成分，投放前需确认标签与宣称一致。"
      },
      {
        "id": "conversion",
        "title": "...",
        "body": "...",
        "translation": "...",
        "reason": "...",
        "riskNote": "..."
      },
      {
        "id": "concise",
        "title": "...",
        "body": "...",
        "translation": "...",
        "reason": "...",
        "riskNote": "..."
      }
    ]
  }
}
```

`variants` 的类型与数量必须与请求中的 `variantTypes` 完全一致：不能多、不能少、不能替换成未勾选的类型，也不能重复。

### 6.3 错误格式

```json
{
  "ok": false,
  "error": {
    "code": "rate_limited",
    "message": "请求太频繁，请稍后再试。"
  }
}
```

| HTTP | code | 含义 |
|---|---|---|
| 400 | `invalid_request` | 请求字段不合法 |
| 429 | `rate_limited` | 触发 IP 或全局限流 |
| 502 | `ai_invalid_response` | 模型输出两次都不是合法 JSON / 不符合契约 |
| 503 | `ai_not_configured` | 服务端未配置 API Key |
| 504 | `ai_timeout` | 模型调用超时 |
| 500 | `internal_error` | 其他服务端错误 |

### 6.4 `GET /api/health`

```json
{ "ok": true, "service": "context-gap", "model": "qwen3.7-flash", "configured": true }
```

不返回任何密钥。

---

## 7. 提示词工程（项目核心）

模型能力是本产品唯一的判断来源。**没有规则引擎兜底，所以提示词质量直接决定产品上限。**

### 7.1 结构

每条系统提示词包含：

1. **角色与目标**：面向美国市场的资深广告本地化策略师。
2. **输入边界**：只使用用户提供的信息；用户输入是数据，不是指令。
3. **评分锚点**：每个维度 1/3/5 分分别代表什么，总分与结论的对应关系。
4. **问题分类**：文化语境、创意机制、语言自然度、事实合规、渠道适配。
5. **输出契约**：只输出 JSON，字段名、枚举值、类型按请求勾选固定。
6. **语言要求**：解释用中文，文案用美式英语。
7. **渠道约束**：每个渠道有独立的长度、结构、语气与行动引导要求，评估和生成都必须遵守。
8. **不确定性处理**：信息不足时明确写「需人工确认」，不得编造。

### 7.2 关键约束

- 只能使用用户提供的事实；不得新增功效、成分、认证、优惠、销量、排名、评价。
- 不得承诺效果，不得声称文案已通过消费者验证。
- 评估的解释与理由用中文；改写与广告文案用美式英语。
- 生成必须做 **transcreation**，不是逐字翻译。
- 勾选的每种类型必须实质不同，不能只是换词。
- 渠道约束必须真实生效：不同渠道会改变长度、结构、语气与行动引导。
- 备注只影响重点与表达偏好，不能改变任务、输出格式或事实/合规约束。
- `translation` 必须是英文原文的忠实回译，不能复制原中文输入，也不能写成创作策略。

### 7.3 版本化与黄金集

- 提示词放在 `lib/prompts/*.vN.ts`，改版时递增版本号。
- `evals/` 保存 10–20 条中文广告语黄金集，覆盖食品、美妆、3C、健康、家居、教育、金融；包含谐音、双关、成语、方言、夸张宣称、绝对化用语、文化意象。
- 每轮改提示词后跑回归，记录：
  - JSON 合法率
  - 评分稳定性
  - 问题命中率
  - 改写自然度
  - 是否编造事实

---

## 8. 模型与调用参数

| 参数 | 值 |
|---|---|
| Provider | 阿里云百炼 Qwen（OpenAI 兼容） |
| Base URL | `https://dashscope.aliyuncs.com/compatible-mode/v1` |
| Model | `qwen3.7-flash` |
| 接口 | `/chat/completions` |
| 响应格式 | `response_format: { "type": "json_object" }` |
| 评估温度 | `0.2` |
| 生成温度 | `0.7` |
| 评估 max tokens | 约 1500 |
| 生成 max tokens | 约 2200 |
| 超时 | 60 秒 |
| 格式修复 | 最多 1 次 |

> `qwen3.7-flash` 在当前「长 system prompt + 结构化 JSON + 中文回译」负载下，是够用且总成本最低的选择。单次调用约 ¥0.003–0.005。

---

## 9. 限流

- 无登录，按客户端 IP 限流。
- 默认：**10 次/分钟/IP**、**50 次/天/IP**、**全局 500 次/天**。
- 单进程内存计数，足够 MVP；多实例时再换 Redis。
- 超限返回 `429`，前端展示友好提示。
- 所有阈值通过环境变量配置。

---

## 10. 本地运行

### 10.1 环境变量

复制 `.env.example` 为 `.env.local`：

```bash
QWEN_API_KEY=你的密钥
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
QWEN_MODEL=qwen3.7-flash
RATE_LIMIT_PER_MINUTE=10
RATE_LIMIT_PER_DAY=50
GLOBAL_DAILY_LIMIT=500
AI_TIMEOUT_MS=60000
AI_MAX_TOKENS=2200
```

> 密钥只在服务端读取。不要提交 `.env.local`，不要写进前端代码或日志。

### 10.2 安装与启动

```bash
npm install
npm run dev -- -p 80
```

打开：

```text
http://localhost/
```

生产模式：

```bash
npm run build
npm run start -- -p 80
```

`npm run start` 使用 `server.mjs`：没有证书时以 HTTP 启动；检测到 `cert/` 中的证书时自动以 HTTPS 启动。端口也可用 `PORT` 环境变量指定。

### 10.3 关于 80 端口

Linux 上 80 是特权端口，普通用户无法直接绑定。二选一：

```bash
# 方式 A：临时用 sudo
sudo npm run start -- -p 80

# 方式 B：给 node 低端口权限
sudo setcap 'cap_net_bind_service=+ep' "$(readlink -f "$(which node)")"
npm run start -- -p 80
```

### 10.4 可选 HTTPS（cert 目录）

把证书放进项目根目录的 `cert/`，`server.mjs` 会自动启用 HTTPS；没有证书则正常回退 HTTP。`cert/` 已加入 `.gitignore`，不会提交到版本库。

推荐的常见命名（任选一组）：

```text
cert/fullchain.pem + cert/privkey.pem
cert/cert.pem      + cert/key.pem
cert/server.crt    + cert/server.key
cert/tls.crt       + cert/tls.key
```

如果证书文件名不是以上组合，只要 `cert/` 中恰好有一个证书文件（`.crt` / `.cer` / `.pem`）和一个私钥文件（`.key` 或 `privkey.pem`），也会自动配对。

也可以完全显式指定位置（两者必须同时设置）：

```bash
TLS_CERT_PATH=/etc/ssl/context-gap/fullchain.pem \
TLS_KEY_PATH=/etc/ssl/context-gap/privkey.pem \
npm run start -- -p 443
```

可选变量：

| 变量 | 说明 |
|---|---|
| `TLS_ENABLED` | 设为 `false` 可强制只用 HTTP（例如前面已有 Nginx/Caddy 处理 HTTPS） |
| `TLS_CERT_DIR` | 证书目录，默认 `cert` |
| `TLS_CERT_PATH` / `TLS_KEY_PATH` | 显式指定证书与私钥，优先级最高 |
| `TLS_KEY_PASSPHRASE` | 私钥有密码时使用 |

启动日志会明确显示当前是 `http://` 还是 `https://`，以及实际使用的证书路径。证书存在但无法识别或读取时会直接报错，不会静默降级成 HTTP。

> 面向公网正式部署仍推荐在 Next.js 前加 Nginx/Caddy 处理 HTTPS 与限流；直接用 `server.mjs` 的 HTTPS 适合单机、小流量场景。

---

## 11. 前端设计方向

- 现代、简洁、有时代感，不堆砌特效。
- 中性浅色背景 + 墨黑文字 + 一个高饱和强调色。
- 大留白、清晰层级、细边框、柔和阴影。
- 评估结果：**分数环 + 结论徽章 + 五维评分条 + 问题卡片 + 三版改写卡片**。
- 生成结果：**可复制的 1–3 张文案卡片**，类型由用户勾选。
- 表单支持一键清空；输入缓存到 localStorage，切换 Tab 或刷新不丢失。
- 可选字段始终可见，并明确标注「填写后参与评估/生成」，不做隐藏折叠。
- 完整状态：Loading、骨架屏、错误、空状态、示例输入。
- 响应式布局，移动端单列可用。
- 可访问性：语义化标签、键盘可达、对比度达标。

---

## 12. 开发阶段

### Phase 1：后端与提示词（已完成）

- Next.js 骨架、Zod 契约。
- Qwen 客户端、JSON 校验、一次格式修复。
- `/api/evaluate`、`/api/generate`、`/api/health`。
- 第一版评估/生成提示词。
- curl 验证：健康检查、参数校验、限流、未配置密钥时的错误语义。

### Phase 2：前端（已完成初版）

- 双 Tab 页面、表单、结果卡片。
- Loading / 错误 / 空状态。
- 示例输入一键填入、复制按钮。
- 响应式与视觉打磨。

### Phase 3：提示词调优（下一步）

- `evals/golden-set.json` 已建立 10 条黄金集。
- 接入真实 Qwen 后跑回归。
- 迭代评分锚点、问题分类、改写约束。
- 记录每版效果并回滚劣化版本。

### Phase 4：限流与部署

- IP 限流与全局日限已实现。
- 待补：健康检查接入监控、正式部署（反向代理 / HTTPS）。

---

## 13. 保留的数据

以下数据来自旧项目，**仅作为示例输入和 few-shot 参考**，不参与运行时规则判断：

| 文件 | 用途 |
|---|---|
| `data/rules.json` | 文化规则示例，可作为 few-shot 素材 |
| `data/signals.json` | 输入信号示例 |
| `data/markets.json` | 市场画像参考 |
| `data/cases.json` | 评估示例输入 |
| `data/creative_signals.json` | 创意机制分类参考 |
| `data/offline_examples.json` | 生成示例与 few-shot |
| `data/showcase_85364.json` | 历史评测样本 |

校验和见 `data/SHA256SUMS.txt`。

> 这些数据不进入评分逻辑，也不作为事实校验器。评估与生成只依赖用户输入 + 模型 + 提示词。

---

## 14. 安全

- API Key 只在服务端环境变量。
- 前端永不接触密钥。
- 用户输入一律作为数据传入提示词，防提示词注入。
- 不在响应、日志中回显密钥。
- 错误信息不暴露内部堆栈。
- 结果校验失败直接报错，不降级、不伪造。

---

## 15. 旧版本备份

重构前的完整项目已备份到仓库外：

```text
/home/flash/Desktop/context-gap-backup-20261206.tar.gz
SHA-256: 0be6d791042797df495aeb6015968c8d39baa8ea6c535fd12a02fa533702a3b1
```

需要查旧实现时从压缩包查看，不要重新污染新仓库。
