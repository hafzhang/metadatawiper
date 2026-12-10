为了给出可执行方案，我先查两样：哥飞社群对「工具站建站 + 新站收录」的具体做法，以及几个备选域名现在能不能注册。

方案要落到“做哪几页”，我先免费查看两个主要对手的页面结构，免得给你的页面清单与它们重复。

页面结构已经查清，方案可以定稿了：我把「做哪几页、每页打什么词」存成一张表，同时给你完整步骤。

**结论：这个站做“浏览器本地清除元数据”的工具站，一个核心词打首页、五个内页各打一个词，7 天内就能上线；关键在于把“文件不上传、处理在本地”做成首页第一句卖点，因为对手在这一环最薄弱。**

**依据（快照口径，2026-12-08）**
1. **词这一侧非常松**：remove metadata from image 难度 **0/100**，前八位全是内页，位置被 DR 0（marklynetwork.com）、DR 1（jpegconvert.com）、DR 2（pixel-tools.com，8 个月）这种站占着，没人用首页来打。
2. **需求规模够**：这个词和复数写法同组，规划师 **2026-10 单月 4,400**；更重要的兄弟词 metadata remover 10 月 **9,900/月**、ai metadata remover 10 月 **2,400**（一年前只有 20）、exif remover **1,600**、remove exif data 约 **1,300**、c2pa remover **320**。
3. **对手的弱点**：第 1 名 aimetadatacleaner.com 只有 DR 8、17 个月，体验分 20/100（停留 69 秒、跳出率 50%）；removeailabel.com DR 28、8 个月，体验分 40。两者的产品都不算好。
4. **对手的站点结构**（刚读的站点地图）：aimetadatacleaner.com 共 87 个网址，其中 **68 个是博客**，只有 4 个对比页、1 个术语页、每种格式一页（video / pdf / raw / word），另有开发者页和 MCP 页；removeailabel.com 共 **7,745 个网址**，做法是 24 种语言 × 每种约 245 页。**结论：别跟它拼语言数量，先做英文单语；把博客和对比页当主战场。**

**具体方案**

**第一步：注册域名（今天就定）**
`metadatawiper.com`、`aimetadatawiper.com`、`exifwiper.com`、`clearmymetadata.com` 我刚才查过，**现在都可注册**（注册局无记录，最终以注册商为准）。优先 **metadatawiper.com**：短、语义直白、不含任何第三方品牌。**不要用 aimetadatacleaner、removeailabel 这类对手品牌词做域名**，会被投诉。

**第二步：页面清单（一页一词，同组词做一页）**

| 页面 | 目标词 | 2026-10 月搜 | 难度 | 批次 |
|---|---|---:|---|---|
| `/`（首页） | remove metadata from image | 4,400（与复数同组） | 0/100 | 第一批 |
| `/metadata-remover/` | metadata remover | 9,900 | 待查 | 第一批 |
| `/ai-metadata-remover/` | ai metadata remover | 2,400 | 32.5/100 | 第一批 |
| `/remove-exif-data/` | remove exif data | 约 1,300 | 待查 | 第一批 |
| `/exif-remover/` | exif remover | 1,600 | 待查 | 第一批 |
| `/remove-metadata-from-pdf/` | remove metadata from pdf | 待查 | 待查 | 第二批 |
| `/remove-metadata-from-video/` | remove metadata from video | 待查 | 待查 | 第二批 |
| `/c2pa-remover/` | c2pa remover | 320 | 待查 | 第三批 |
| `/blog/` | vs 两个对手、什么是 EXIF / 什么是 C2PA | — | — | 第三批 |

**注意：单复数、photos / images 不要拆成两页**，谷歌把它们当同一组，拆了就是自己跟自己抢排名；同一页里自然覆盖即可。

**第三步：每页怎么写（照抄这个结构，别自己发挥）**
- **首页 Title**：`Remove Metadata from Image Free — EXIF, GPS & AI Tags, No Upload`。**H1 就是 Remove Metadata from Image**。
- 第一屏只放三件事：拖拽上传区、一句“Files are processed in your browser and never uploaded”、一个“Start”按钮。别在首屏放介绍长文。
- 工具下面依次是：① 清掉了哪些字段（EXIF、GPS、拍摄设备、时间戳、C2PA / AI 标记，一条一行）；② 支持格式表（JPG / PNG / HEIC / WebP / PDF / MP4）；③ FAQ 4~6 条（“会不会损坏画质”“清完还能恢复吗”“为什么 AI 生成图需要清 C2PA”）；④ 指向另外四个内页的锚文本链接。
- **内页写法是同一套模板换目标词**：Title / H1 直接就是那个词，正文第一段用一句话解释这个词和 remove metadata 的区别（例如 metadata remover 侧重“一次处理多种文件”，ai metadata remover 侧重“C2PA / AI 生成标记”）。**别用同一段文案复制五遍** —— 社群里的经验是内页长期“已发现未收录”，多半是内容质量 / 需求不对（2026-05-18 三群讨论，海海、苏谨深、哥飞都提了这一点）。
- **结构化数据**：每页 `SoftwareApplication`（工具类）+ FAQ 页加 `FAQPage`；图片用真机截图，名写清工具名。

**第四步：技术怎么做（关键是“不上传”）**
- 图片：前端读 EXIF → 用 canvas 重绘后导出（顺带丢掉 GPS、设备信息）；需要保留原图质量就按 EXIF 字段删除重写。
- PDF / 视频：用 `pdf-lib`、`ffmpeg.wasm` 在浏览器里处理。
- C2PA / AI 标记：这是对手真正的差异点，实现依赖我没验证过，**先做成“检测并展示有哪些 AI 标记”，能清再清**，别在页面上承诺清不掉的东西。
- 部署走 Vercel / Cloudflare 静态托管即可，全程不需要后端服务器 —— 这既是卖点，也省成本。
- 排期就按哥飞的老口径来：**先把单页核心功能做出来就出去推，登录、注册、支付、性能优化全部后置**（2026-07-03 每日群聊总结里他当天的提醒就是这个意思；《哥飞实战手册》第三章也有“AI 原生极速上站 SOP”）。

**第五步：7 天上站排期**
- **Day 1**：定域名、部署骨架、首页工具能跑通（先只支持 JPG / PNG）。
- **Day 2~3**：写首页完整文案 + sitemap + robots + OG 图；**在 GSC 提交站点地图，只对首页点“请求编入索引”**。
- **Day 4~5**：四个内页上线（metadata remover、ai-metadata-remover、remove-exif-data、exif-remover），互相内链。
- **Day 6**：注册 Product Hunt、Show HN、几个 AI 工具目录，各写一条真实介绍（不是群发软文）。
- **Day 7**：自查三件事 —— 每页 Title/H1 是否就是那个目标词、canonical 是否自指、手机端点开是否能上传并下载。

**第六步：外链（先少而准）**
这些词当前的位置是 DR 0~2 的站占着，**你不需要一上来堆链接**：先做 10 个左右真实相关的引用域（开发者社区、AI 工具目录、Show HN、几个论坛的实用回答里带上），观察 2~4 周排名变化再追加。要打 ai metadata remover 这种 32.5 分的词，按盘面上 DR 8~28 的对手估，量级要到几十个引用域，一步步来。

**第七步：变现（2026-12-10 改为全免费）**
原先设想「单文件免费、批量与 API 付费（$9/月）」，实际做下来这个切法站不住：批量只是把同一段剥离代码循环调用，ZIP 也在浏览器里写，没有服务器成本可回收；把批量锁进付费墙，等于给一个「不上传」的隐私工具加了个收费闸门。所以现在的口径是 **全部免费，批量也免费，没有 Pro**。
- **`/pricing/` 保留**（URL、canonical、sitemap 条目都不动）。一个「Everything is free. Forever.」的价格页本身就是转化资产，用户来找收费政策时不会扑空，也避免以后上 API 付费时重建页面。H1 和主论点都改成「隐私工具不能对隐私收费」。
- **唯一可能的收费项**：托管 API（给跑不了浏览器的流水线用），状态是「later」，在 `/waitlist/` 收集线索；文案只承诺 API，不再提批量。
- 广告 / AdSense 仍是保底选项（metadata remover 顶部 $42.76 说明这簇词付费意愿真实），但不在工具页塞广告，避免破坏「本地处理」的可信度。
- 宣传与页面口径必须一致：站点任何地方都不再出现 Pro、$9、单文件限制之类的旧说法。

**验收标准（不达标就改，不要急着加新站）**
- 上线 3 天：`site:` 能查到首页，GSC 有曝光。
- 第 4 周：首页进 remove metadata from image 前 10 —— 这个词盘面就是 DR 0~2 的站，做不到说明页面本身有问题（照页面军师逐项查）。
- 第 8 周：GSC 点击连续 4 周上升，整簇五页至少有 3 页拿到曝光。

**两条风险**
1. **文案别写“绕过 AI 检测”**，只写“清理文件里的元数据字段”；后者是事实，前者会招投诉，也会让平台下架你的站。
2. **别跟 removeailabel.com 拼多语言**：它有 7,745 个网址、24 种语言、DR 28。英文站稳了再考虑第二种语言。

完整页面清单已存成表（「元数据站页面方案（2026-12-08）」），右上角「沉淀与记忆」可看、可下载 CSV。