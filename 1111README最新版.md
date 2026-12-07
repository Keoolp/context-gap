# 语境差 Context Gap｜最新版源码说明（评委请从这里开始）

> **一句话**：`context-gap-github-ready-1207/` 文件夹装的就是本作品**完整、可运行的最终版源码**。评委只需看这个文件夹，不用看仓库里的其他东西。
>
> **本导览文件 `README最新版.md` 放在该文件夹外**（与该文件夹同级），请与文件夹一起查看；下文表格说明的都是文件夹内的文件。

---

## 一、先看这里：看什么、不看什么

| | 说明 |
|---|---|
| ✅ **只看** | `context-gap-github-ready-1207/` 文件夹里的全部内容。这是重构后的最终版，线上 `https://contextgap.site/` 跑的就是这套代码。 |
| ❌ **忽略** | 仓库根目录下残留的 `index.html`、`studio.html`、`create.html`。它们是**上一代旧版**（Python + 纯静态三页）的前端遗留文件，新版项目已经不再使用，也不在新版代码结构里。 |
| ❌ **忽略** | 仓库里其他旧版后端文件（`app.py`、`engine.py`、`ai_*.py`、`Dockerfile`、`requirements.txt`、`*.template.html`、`tests/`、`deploy/` 等），同样属于上一代。 |

**为什么会有旧文件？** 项目在开发过程中做过一次架构重写：从「3 个 HTML + Python 后端」换成了「Next.js 全栈」。旧文件没有及时清理，所以新旧混放在仓库里。**评委判断本项目，请以 `context-gap-github-ready-1207/` 文件夹为准。**

**在线体验（不用装任何东西即可试用）**：<https://contextgap.site/>

---

## 二、这个作品是什么（30 秒速览）

**帮中国品牌在投放前判断一句中文广告语能不能打进美国市场，并给出可直接使用的英文改写或英文广告文案。**

产品只有两个核心动作，都在真实 AI（阿里云百炼 Qwen）驱动下完成：

1. **评估广告语**：输入一条中文广告语 → AI 给出总分、结论、五维评分、问题清单和三版英文改写。
2. **生成广告语**：填写产品事实、目标受众、投放渠道等 → AI 按勾选类型生成 1–3 版英文广告语，附中文回译、创作理由和风险提示。

面向评委的材料也在该文件夹里：

- 产品说明计划书（文字版）：`语境差 Context Gap｜产品说明计划书.txt`
- 产品说明计划书（PPT 版）：另行提交的 `语境差ContextGap_产品说明计划书.pptx`
- 完整技术文档：`README.md`（15 节，面向想深入了解的评委）

---

## 三、文件夹里有哪些东西（逐项说明）

### 3.1 根目录 · 配置与文档

| 文件 | 是什么 / 做什么用 |
|---|---|
| `README.md` | 完整技术文档（15 节）：产品定位、功能、API 契约、提示词工程、限流、部署、安全。想深入了解的评委看这里。 |
| 本导览 `README最新版.md` | 放在本文件夹**外**、与文件夹同级。说明该文件夹是什么、每个文件做什么用。 |
| `语境差 Context Gap｜产品说明计划书.txt` | 产品说明计划书纯文字版，赛事必交材料。 |
| `package.json` | 项目依赖清单 + 运行脚本（`dev` / `build` / `start` / `typecheck`）。 |
| `package-lock.json` | 依赖版本锁定文件，保证任何人安装到的版本一致。 |
| `next.config.ts` | Next.js 框架配置（严格模式、Turbopack、开发源）。 |
| `tsconfig.json` | TypeScript 编译配置。 |
| `postcss.config.mjs` | Tailwind CSS 构建配置。 |
| `server.mjs` | 生产启动脚本：检测到证书自动启用 HTTPS，没有证书则用 HTTP。 |
| `.env.example` | 环境变量模板（**已脱敏**）。列出 Qwen 密钥、模型、限流、超时等配置项；复制为 `.env.local` 后填真实密钥。 |
| `.gitignore` | Git 忽略规则：排除 `node_modules`、`.next`、`.env.local`、`cert/`（证书）等，**保证密钥和依赖不会上传**。 |
| `SHA256SUMS.txt` | 该文件夹所有文件的 SHA-256 校验清单，用于核对文件完整性。 |
| `AGENTS.md` | Next.js 框架自动生成的开发规则文件（给 AI 编程助手用），与本作品功能无关，可忽略。 |

### 3.2 `app/` · 网页与接口

| 文件 | 是什么 / 做什么用 |
|---|---|
| `app/page.tsx` | **主页面**：评估 / 生成两个 Tab 的入口，用户实际看到和操作的界面。 |
| `app/layout.tsx` | 网页根布局：设置页面标题、语言、引入全局样式。 |
| `app/globals.css` | 全局样式文件（Tailwind 入口 + 自定义样式）。 |
| `app/icon.svg`、`app/favicon.ico` | 网站图标。 |
| `app/api/evaluate/route.ts` | **评估接口** `POST /api/evaluate`：接收中文广告语，返回评估结果。 |
| `app/api/generate/route.ts` | **生成接口** `POST /api/generate`：接收产品信息，返回英文广告语。 |
| `app/api/health/route.ts` | **健康检查接口** `GET /api/health`：返回服务状态与模型名，不返回任何密钥。 |

### 3.3 `components/` · 界面组件（拼出主页面的零件）

| 文件 | 是什么 / 做什么用 |
|---|---|
| `evaluate-panel.tsx` | 评估面板：评估表单 + 结果展示区。 |
| `generate-panel.tsx` | 生成面板：生成表单 + 结果展示区。 |
| `variant-card.tsx` | 生成结果卡片：展示英文标题 / 正文 / 中文回译 / 创作理由 / 风险提示。 |
| `score-ring.tsx` | 总分环形图（0–100 分可视化）。 |
| `dimension-bar.tsx` | 五维评分条（文化、清晰度、创意、合规、转化）。 |
| `issue-card.tsx` | 问题卡片：展示识别出的问题、原因与修改建议。 |
| `copy-button.tsx` | 一键复制按钮，方便复制生成的文案。 |

### 3.4 `lib/` · 核心逻辑（产品的"大脑"）

| 文件 | 是什么 / 做什么用 |
|---|---|
| `qwen.ts` | Qwen 模型调用、JSON 解析与契约校验、格式不合法时的一次修复重试。 |
| `schemas.ts` | Zod 数据契约：校验请求和模型输出是否符合约定格式（服务端）。 |
| `constants.ts` | 前后端共享常量与类型：投放渠道、品牌语气、文案类型等。 |
| `rate-limit.ts` | 按 IP 的内存限流（默认 10 次/分、50 次/天，全局 500 次/天）。 |
| `client-api.ts` | 前端调用后端 API 的封装与错误类型。 |
| `http.ts` | 服务端统一响应 / 错误格式。 |
| `examples.ts` | 示例输入：点击即可一键填入表单试用。 |
| `use-persisted-state.ts` | 把表单输入缓存到浏览器 localStorage，切换 Tab 或刷新不丢失。 |
| `utils.ts` | 通用小工具（样式类名合并）。 |
| `prompts/evaluate.v2.ts` | **评估提示词 v2**：驱动 AI 打分、找问题、写改写。 |
| `prompts/generate.v3.ts` | **生成提示词 v3**：驱动 AI 写英文广告语。 |
| `prompts/channel-guidance.ts` | 各投放渠道的约束（长度、结构、语气），评估与生成共用。 |

> 提示词（`lib/prompts/`）是本项目的技术核心：没有规则引擎兜底，模型判断质量直接由提示词决定，所以按版本编号管理。

### 3.5 `data/` · 示例数据（仅作参考，**不参与运行时判断**）

| 文件 | 是什么 / 做什么用 |
|---|---|
| `rules.json` | 文化规则示例素材。 |
| `signals.json` | 输入信号示例。 |
| `markets.json` | 市场画像参考。 |
| `cases.json` | 评估示例输入。 |
| `creative_signals.json` | 创意机制分类参考。 |
| `offline_examples.json` | 生成示例 / few-shot 素材。 |
| `showcase_85364.json` | 真实 Qwen 评测样本（历史六组评测结果逐字回填，未经改写）。 |
| `SHA256SUMS.txt` | `data/` 目录文件校验清单。 |

> 这些是从上一代项目保留的示例素材，**只用于展示和参考**，不进入评分逻辑，也不作为事实校验器。新版评估与生成只依赖「用户输入 + 模型 + 提示词」。

### 3.6 `evals/` · 测试集

| 文件 | 是什么 / 做什么用 |
|---|---|
| `golden-set.json` | 提示词回归黄金集：10 条中文广告语 + 人工标注的观察重点，用于比较不同提示词版本的效果。 |

---

## 四、评委最该看的 5 个文件（快速导航）

如果时间有限，按这个顺序看：

1. `语境差 Context Gap｜产品说明计划书.txt` —— 产品做了什么、为什么做、技术方案、知乎场景价值。
2. `app/page.tsx` —— 用户实际看到的界面长什么样。
3. `lib/prompts/evaluate.v2.ts` 和 `lib/prompts/generate.v3.ts` —— 产品核心：提示词怎么驱动 AI。
4. `app/api/evaluate/route.ts` 和 `app/api/generate/route.ts` —— 前后端怎么串起来。
5. `README.md` —— 想深挖时的完整技术文档（含 API 契约、部署、安全）。

---

## 五、技术栈与运行方式（一句话版）

- **技术栈**：Next.js 16（App Router）+ TypeScript + Tailwind CSS 4 + Zod + 阿里云百炼 Qwen（模型 `qwen3.7-flash`）。
- **架构**：单框架、单进程、单端口；网页和 API 同源，无需 CORS；无登录、无数据库、无历史记录。
- **本地运行**：`npm install` → 把 `.env.example` 复制为 `.env.local` 并填入 Qwen 密钥 → `npm run dev`。（评委无需自行运行，线上 Demo 已可用。）
- **安全**：密钥只在服务端读取、前端永不接触；`.env.local` 和证书目录已被 `.gitignore` 排除，不会进仓库；模型输出不合法就报错，不降级、不伪造。

---

*说明：本文件由 WorkBuddy 于 2026-12-07 整理，面向赛事评委快速理解项目。如需技术细节，请以 `README.md` 为准。*
