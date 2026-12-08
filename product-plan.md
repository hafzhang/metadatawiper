# MetadataWiper 产品方案

> 依据：[product.md](./product.md)（元数据站页面方案，2026-12-08）
> 本文把 SEO 思路落成可执行的产品规格。

---

## 一、产品定义

**MetadataWiper**：一个完全在浏览器内运行的元数据清理工具。用户拖入文件 → 看到文件里藏了哪些字段（EXIF、GPS、设备型号、时间戳、AI 生成标记、C2PA 签名）→ 一键清除 → 下载「干净版」。

一句话定位：**"Show what your file is hiding, then erase it — without uploading."**

产品目标不是「比对手功能多」，而是把两件事做到位：

1. 首页第一屏就兑现「文件不上传」——对手最弱的一环，也是唯一无法被抄袭的信任点；
2. 清除前后**字段对照报告**——对手只给一个下载按钮，我们给证据。

---

## 二、差异化设计

三条差异化，全部可落地：

| 对手现状 | 我们的做法 | 为什么能赢 |
|---|---|---|
| 上传到服务器处理，「privacy」只是文案 | 全链路 `File API` 本地处理，零网络请求，页面内可开 DevTools Network 自证 | 可验证，敢在首页写 "Check the Network tab — nothing leaves this page" |
| 只给「已清理」结果 | 处理前列出全部字段（含 `Software: DALL·E 3`、`DigitalSourceType: trainedAlgorithmicMedia`、`GPS 31.23,121.47`），处理后显示「已移除 23 项」 | 用户第一次看见 GPS 精确坐标，转化率直接来自「惊吓」 |
| 只支持图片，或只支持几种格式 | 格式宽度换内页：图片 / PDF / 视频 / 音频 一套 UI | 每个格式一个内页一个词，自然覆盖第二批关键词 |

---

## 三、功能清单（按批次）

### MVP（Day 1–3，只做这些）

- 拖拽 / 点击 / 粘贴（Ctrl+V）导入，支持 JPEG、PNG、WebP
- 单文件 + 批量（队列并发 3，Web Worker 处理，UI 不卡）
- 元数据扫描报告：字段分组（相机、GPS、时间、软件/AI、C2PA、其他）
- 一键清除，**无损**（不改像素，只删数据段），下载单文件
- 批量打包 ZIP 下载、文件名模板（`{name}-clean.{ext}`）
- 无后端、无账号、无 Cookie 依赖

### P1（Day 4–7，配 4 个内页）

- PDF：清 Info 字典（Title / Author / Subject / Keywords / Creator / Producer / 日期）+ 删 Catalog 的 XMP Metadata 流
- 视频 MP4/MOV：`ffmpeg.wasm -map_metadata -1 -c copy`（流拷贝，不重编码，几秒完成）
- HEIC/HEIF：优先解析 ISOBMFF 剔除 Exif/XMP item，失败回退转 JPEG（页面上标注「已转码」）
- C2PA 清单检测 + 移除（边界见第六节）

### P2（第 2 周后）

- AVIF、MP3/M4A、DOCX/XLSX 的 docProps
- 「只清 GPS，保留拍摄参数」的字段勾选模式（差异化里的高阶需求，Free 也可给）
- 对比博客 2 篇（vs aimetadatacleaner、vs removeailabel）、术语页 2 篇（EXIF、C2PA）

---

## 四、页面结构与每页内容

| URL | H1 / Title 主词 | 首屏差异点 | 内链 |
|---|---|---|---|
| `/` | Remove Metadata from Image | 通用工具，格式最多 | → 全部内页 |
| `/metadata-remover/` | Metadata Remover | 强调「一次处理多种格式 / 批量」 | → PDF、视频 |
| `/ai-metadata-remover/` | AI Metadata Remover | 强调 C2PA / DigitalSourceType / 生成器字段 | → blog: 什么是 C2PA |
| `/remove-exif-data/` | Remove EXIF Data | 强调相机型号、镜头、光圈、GPS | → exif-remover |
| `/exif-remover/` | EXIF Remover | 强调「无损删除，不重压缩」 | → remove-exif-data |
| `/remove-metadata-from-pdf/` | Remove Metadata from PDF | 作者 / 公司名泄露（商务场景） | ← 首页 |
| `/remove-metadata-from-video/` | Remove Metadata from Video | 拍摄时间 / 设备 / GPS | ← 首页 |

每个页面固定 6 个模块（内页只换目标词和第一段，其余结构复用）：

1. 工具本体（拖拽区 + 一句 "processed in your browser and never uploaded"）
2. 清除字段清单（一条一行，可折叠）
3. 支持格式表
4. 该格式的元数据示例截图（真机截图，GPS 打码）
5. FAQ 4–6 条（`FAQPage` 结构化数据）
6. 指向 4 个兄弟页的锚文本

结构化数据：

- 每页 `SoftwareApplication`（`applicationCategory: UtilitiesApplication`、`offers` 写 0）
- FAQ 加 `FAQPage`
- canonical 自指

---

## 五、核心交互流程（首页）

```
空态 → 拖入 → 扫描中(Worker, 显示进度)
     → 结果卡：文件名 / 大小 / 发现 N 项 / 按组展开字段
     → [Remove all] 或 [选择要删的组]
     → 处理中 → 完成卡：已移除 N 项 · 大小 -3.2 KB
     → [Download] [Download all as ZIP] [再来一批]
```

状态机：`idle → queued → scanning → scanned → stripping → done | error`

每个文件独立状态，单个失败不清空整个队列。

---

## 六、技术方案

**架构：纯静态前端 + Web Worker，无后端。**

- Next.js 15 App Router + `output: 'export'` + Tailwind
- 部署 Vercel / Cloudflare Pages
- 重依赖（ffmpeg.wasm）只在视频页路由级懒加载
- 首页 bundle 控制在 ~120KB gzip 内

### 6.1 各格式处理方式

| 格式 | 处理方式 | 画质 | 实现 |
|---|---|---|---|
| JPEG | 解析 marker 段：丢弃 `APP1`(EXIF/XMP)、`APP13`(IPTC)、`APP11`(JUMBF/C2PA)、`COM`；保留 `APP0`、`APP2`(ICC) | **无损** | 手写 ~150 行 |
| PNG | 遍历 chunk：丢弃 `eXIf`、`tEXt`、`zTXt`、`iTXt`、`tIME`、`caBX`(C2PA)、SD 的 `parameters`/`workflow` | **无损** | 手写 + CRC32 |
| WebP | 遍历 RIFF chunk：丢 `EXIF`、`XMP `、C2PA chunk，回写 RIFF size | **无损** | 手写 |
| HEIC/AVIF | ISOBMFF box 树，删 `meta` 下的 Exif/XMP item；失败回退 `heic2any` 转 JPEG | 优先无损 | 手写 + heic2any |
| PDF | `pdf-lib`：清 Info 字典全部键 + 删除 Catalog 的 `Metadata` 引用 | 无损 | pdf-lib |
| MP4/MOV/MP3 | `ffmpeg.wasm`：`-map_metadata -1 -c copy` | 无损（不重编码） | @ffmpeg/ffmpeg |
| DOCX/XLSX | `fflate` 解 zip → 清 `docProps/core.xml`、`app.xml` → 重新打包 | 无损 | fflate |

### 6.2 C2PA / AI 标记的真实边界

必须在页面上说清楚，不含糊。

**检测位置**

- JPEG `APP11 JUMBF`
- PNG `caBX`
- WebP C2PA chunk
- MP4 `uuid` box
- XMP 里的 `Iptc4xmpExt:DigitalSourceType=trainedAlgorithmicMedia`
- 生成器字段（`Software`、PNG `tEXt:parameters` 里的 prompt）

**我们能做**

移除这些清单与标记，文件变成「无来源信息」的普通文件。

**我们不做也不能承诺**

「让文件通过 AI 检测器」。文案禁区见 product.md：只写 "removes metadata fields"，绝不写 "bypass AI detection"。

### 6.3 工程结构

```
app/(marketing)/page.tsx            # 首页
app/(tools)/[slug]/page.tsx         # 5 个内页，slug 驱动文案对象
components/{Dropzone,FileRow,MetadataReport,DownloadBar,Faq,JsonLd}.tsx
lib/strip/{jpeg,png,webp,isobmff,pdf,video}.ts
lib/strip/index.ts                  # detect(file) → strip(file, options) → {blob, report}
lib/report.ts                       # 统一字段 → 人类可读报告模型
workers/strip.worker.ts
```

关键接口只有一个，后续所有格式只是往里注册：

```ts
type RemovedField = { group: string; key: string; value: string };
type StripOptions = { groups?: string[] };
type StripResult = { blob: Blob; removed: RemovedField[]; lost: boolean };

type Stripper = {
  match: (f: File) => boolean;
  scan: (f: File) => Promise<RemovedField[]>;   // 只读，用于首屏「发现 N 项」
  strip: (f: File, opts: StripOptions) => Promise<StripResult>;
};
```

### 6.4 隐私一致性

不接 GA，用 Cloudflare Web Analytics 或 Plausible（无 Cookie、无跨站画像）。

否则「不上传」的承诺和埋点自相矛盾。

---

## 七、变现

纯本地处理意味着**任何前端付费墙都能被绕过**。所以 Pro 的价值不能放在「解锁清除」，只能放在三处：

1. **批量规模**：Free 单次 ≤5 个 / ≤25MB，Pro 无限
2. **服务端 API**：`POST /v1/strip` 返回清理后的文件，这个能真锁
3. **团队场景**：白标、审计报告 CSV

Free 层挂 AdSense 保底；Pro 用 Lemon Squeezy 收款（$9/月，上线后按对手价格页校准）。

---

## 八、里程碑与验收

| 阶段 | 交付 | 通过标准 |
|---|---|---|
| Day 1 | 骨架 + JPEG/PNG 扫描与无损清除 + 下载 | 本地跑通，DevTools Network 零请求 |
| Day 2–3 | 首页完整文案、sitemap / robots / OG、GSC 提交、仅首页请求编入索引 | `site:` 可查，Lighthouse 移动端 ≥90 |
| Day 4–5 | 4 个内页 + 互链 + FAQ 结构化数据 | 每页 H1 就是目标词，canonical 自指 |
| Day 6 | PDF + 视频 + WebP/HEIC | 各格式真实文件跑通，不损坏可打开 |
| Day 7 | PH / Show HN / AI 目录提交，自查清单 | 手机端能上传能下载 |

真正的成败点：**首页在 4 周内进 remove metadata from image 前 10**。

该词盘面是 DR 0–2 的站，进不去就说明页面或功能有问题，不要加新页。
