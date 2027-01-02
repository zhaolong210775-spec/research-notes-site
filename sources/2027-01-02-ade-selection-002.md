# ADE 选型扩展版 · 43 个选项

2027 年 1 月 2 日（北京时间） · 选型扩展版 v1.0。ADE 在这里指用于组织智能体、工作区、执行与审查的开发环境。43 个选项按 5 组收录，其中 12 个多代理工作台最接近 Mira 和 Orca。终端、编排组件、办公产品仅在对应场景可替代其中一部分。

**结论** 已有长期分工的团队优先用 Orca。优先试 Mira 的混合交付和 T3 Code 的个人开发。暂无可靠的跨产品 Token 冠军。

## 按工作场景选

- **固定助手分工 → Orca**　把调研、资讯、研发交给对应负责人。跨岗位工作再交给协调者安排，只传目标、证据和验收点。 可一起比较 Mira、Paperclip。
- **研究、文档与代码一起交付 → Mira**　把资料、草稿和执行会话放在同一空间。只做一件事时直接找助手，省去总控转述。 可一起比较 Orca、腾讯 WorkBuddy。
- **一个人跨模型开发 → T3 Code**　同一人盯几个线程，同时看模型用量。只用一个执行器时，可直接用对应桌面端。 可一起比较 Codex 桌面端、Claude Code 桌面端。
- **并行改动与审查 → Paradev**　以分支和差异为中心。Mac 上希望按工作区归档，试 Conductor。 可一起比较 Conductor、Orca。
- **外出跟进长任务 → Paseo**　先验收断线重连、移动端确认、回桌面继续三个动作，避免在路上重开任务。 可一起比较 Kettu、Cindy。
- **终端为主，少做转述 → cmux**　Mac 用分屏看状态，跨机可试 Herdr。只想省去 Git 分支管理操作，用 Worktrunk。 可一起比较 Herdr、Worktrunk。

### 证据与排序

以常驻岗位、跨项目交接、人工审批、用量可查和现有流程迁移成本为优先条件。25 项附有社区个案或公开问题记录，含旧版和相邻入口，其余只给基于产品能力的判断。未逐款安装，也没有在同模型、同任务、同验收条件下跑完横测。社区样本没有代表性，无法用于计算满意率。价格均为页面显示的美元标价快照，地区、税费、旧套餐和企业协议会影响结算。

### Token 风险怎么读

较低指按表内场景只管理已有会话或直连一个执行器。可变指用户可以直派，也容易开启多条任务。偏高指所选场景经常涉及自动拆分、持续跟进或多轮验证。这是工作方式带来的额外调用风险，不是软件固有倍率。相同任务改成直派后，风险可能落在另一档。

### 钱花在哪里

先分开软件席位、模型订阅或 API、平台积分、云端算力。模型费需分普通输入、缓存读取、缓存写入和输出，依服务商口径去重。订阅看实际额度变化和重置时间，按 API 价估算的金额不能直接当账单。Mira 宣传的最高 5 倍是部分模型的额度比较，不代表完成同一任务可少用 80% 的 Token。 [资料1](https://mira.pro/pricing) · [资料2](https://mira.pro/docs/usage) · [资料3](https://orca.dev/docs/agents/usage-tracking) · [资料4](https://t3.codes/docs/usage)

### 为什么拆得太细可能更贵

Anthropic 文档给出的特定场景中，Claude Code 队友以计划模式运行时，团队约用标准会话 7 倍 Token。其另一篇研究中，多代理研究系统约为普通聊天的 15 倍，同一资料中单代理约为聊天的 4 倍。两组基准不同，均不能用作 Orca 与 Mira 的倍数。 [资料1](https://code.claude.com/docs/en/costs) · [资料2](https://www.anthropic.com/engineering/multi-agent-research-system)

### 一组可查的用户账本

2026-12-21 的 Paperclip 问题记录中，同一 Claude 订阅下，研究报告从单 Claude Code 约 10% 额度升至四代理约 40%，单文件网页从 5% 升至 14%。两项任务合计 14 次执行中 8 次仅用于协调。作者自评成品质量相近。样本只有两项，设置、模型与工作流未完全控制，比例指订阅额度。 [资料1](https://github.com/paperclipai/paperclip/issues/26592)

### 怎样验证是否值得换

选三个公开或合成任务。① 单仓修一个已知错误并跑指定测试。② 从一包固定资料生成带引文的简报并核对来源。③ 两个独立模块分别修改，再由人审差异。先比较 Orca、Mira、T3 Code 的直派模式，再在同一工具追加一次总控分派对照。固定模型、推理档位、初始文件、工具权限与验收标准，轮换顺序并区分冷启动和缓存命中。

### 换工具看哪些数字

每个任务连同失败、重试、复核一起记入。记录首次通过率、返工次数、总耗时、人工介入分钟、普通输入、缓存读写、输出、额度下降和云工时。按通过验收的任务数分摊总费用。保持质量和审批边界后，只有成本或人工时间稳定下降，才值得迁移。

### 公司数据边界

试用阶段只用公开或合成内容。确认公司获准模型渠道、数据去向、工作区可见性和人工审查可用后再考虑内部项目。Mira 官方区分自带账号本地直连与平台点数中转，空间里的助手可读取共享材料。Orca 的受信请求可能在本人权限下执行，Git 工作树不会隔离整台电脑。 [资料1](https://mira.pro/docs/privacy) · [资料2](https://mira.pro/docs/bots) · [资料3](https://orca.dev/docs/bots) · [资料4](https://sspai.com/post/120077)

## 多代理工作台

### Orca · 多岗位长期协作、跨仓开发和本地审查

常驻 Bot 有各自目录、记忆和定时任务。能从工单接活，直接定位到分支、浏览器和差异。 单任务直派，多岗时留意历史回读和重复审稿。工作树只隔离代码，权限仍要分开管。

- 本地 MIT 免费，自带执行器订阅或 API。用量放大风险**可变**。
- 用户反馈　开发者喜欢预览到 PR 的连贯操作。也有人嫌工作区管理繁重，或发现同目录新会话看不见旧对话。
- [产品1](https://orca.dev) · [产品2](https://github.com/stablyai/orca) · [产品3](https://orca.dev/docs/bots) · [产品4](https://orca.dev/docs/agents/usage-tracking) · [社区1](https://zenn.dev/evesquare2/articles/20260731-orca-cmux-superset) · [社区2](https://sspai.com/post/120077) · [社区3](https://linux.do/t/topic/3341343) · [社区4](https://linux.do/t/topic/3426293?page=2) · [社区5](https://linux.do/t/topic/3428595) · [社区6](https://zenn.dev/yoshi47/articles/cmux-after-agent-ides)

### Mira · 研究、资料、运营与代码混合交付

可直接找助手，或让 Mira Bot 拆任务。空间内交接文件方便，用量能追到每次调用。 总控、分派、汇总都可能调用模型。先隔离资料，核对每次调用的付款来源。

- 自带账号或密钥免费，≤3 人空间。个人 Plus $19/月，空间 Plus $19/月起。用量放大风险**可变**。
- 用户反馈　有人称赞工作树清楚、手机接力方便；也有人在群聊和执行会话间反复切换，觉得共享历史消耗快。
- [产品1](https://mira.pro/pricing) · [产品2](https://mira.pro/docs/bots) · [产品3](https://mira.pro/docs/usage) · [产品4](https://mira.pro/docs/privacy) · [产品5](https://mira.pro/docs/branches) · [产品6](https://mirasim.ai/docs/usage) · [社区1](https://linux.do/t/topic/3347985) · [社区2](https://linux.do/t/topic/3426293?page=2) · [社区3](https://watcha.cn/discuss/27883)

### T3 Code · 个人跨模型开发、多个仓库随时切换

统一线程、独立分支、远程和子任务。Usage 能看缓存命中与估算成本。 单线程可控，委派和定时流程仍会加量。先启用相关供应商的用量读取。

- 核心开源，接已有订阅或 API。用量放大风险**可变**。
- 用户反馈　有人喜欢界面清爽、方便盯多个任务，复杂任务消耗仍高。也有人更爱 Conductor 的标签与工作树清理。
- [产品1](https://t3.codes) · [产品2](https://t3.codes/docs/subagents) · [产品3](https://t3.codes/docs/project-settings) · [产品4](https://t3.codes/docs/usage) · [产品5](https://github.com/pingdotgg/t3code) · [社区1](https://linux.do/t/topic/3428595) · [社区2](https://news.ycombinator.com/item?id=50477897) · [社区3](https://news.ycombinator.com/item?id=50370357)

### Paradev（原 Superset） · 多分支并行、集中审查代码

同一项目的多个实现可各跑终端、看差异和预览。团队版另看云端工时。 独立分支会重复读仓；同时启动多套环境还占用内存和计算资源。

- 本地单人免费，Pro 月付 $20/人，年付折合 $16。用量放大风险**可变**。
- 用户反馈　旧版用户喜欢原生终端和差异审阅，也有试用者觉得滚动不顺。旧版反馈仅作参考。
- [产品1](https://paradev.com) · [产品2](https://paradev.com/pricing) · [社区1](https://zenn.dev/evesquare2/articles/20260731-orca-cmux-superset) · [社区2](https://news.ycombinator.com/item?id=48239050) · [社区3](https://zenn.dev/yoshi47/articles/cmux-after-agent-ides)

### Conductor · Mac 上按任务开发、验收 PR，或迁至云端

按工作区管理聊天、分支及预置环境，支持共享和云虚拟机。2026-11-13 明确继续运营。 云端长跑和反复复查会加量；检查各执行器云端是否要单独密钥。

- 可接已有账号。云工作区有套餐门槛，确切价格待核。用量放大风险**可变**。
- 用户反馈　有人很喜欢归档后清理工作树，仍会回 IDE 跳定义。另一位开发者转向 Orca 做远程和跨工作区开发。
- [产品1](https://www.conductor.build/pricing) · [产品2](https://www.conductor.build/changelog/0.94.2-conductor-is-back) · [产品3](https://www.conductor.build/docs/cloud/faq) · [产品4](https://www.conductor.build/changelog) · [社区1](https://news.ycombinator.com/item?id=50477897) · [社区2](https://www.threads.com/@kalan_jp_log/post/DbiUZzGGxH1)

### Paseo · 在手机和多台主机之间接续任务

桌面和移动端看同一个正在运行的任务，适合外出时审批或追问。 重连原会话通常比重开并复述更可控。启用编排另计。

- 自备运行主机和执行器，托管价未核。用量放大风险**较低**。
- 用户反馈　有用户用了五周后很认可简洁的角色配置；另有人报告 Claude 会话恢复失败，回帖者未复现。
- [产品1](https://paseo.sh) · [产品2](https://github.com/getpaseo/paseo) · [社区1](https://news.ycombinator.com/item?id=50535410) · [社区2](https://news.ycombinator.com/item?id=49984141)

### Kettu · 多端查看并排会话和等待状态

适合同时看多款 CLI，快速定位哪一条需要输入。 并排查看不等于同时派活，给每条线程独立任务。

- 桌面免费开源，执行器走自己的账号。用量放大风险**较低**。
- 用户反馈　有用户在 Android 浏览器与 Linux 之间用 Codex 接力顺手，长期稳定性证据有限。
- [产品1](https://www.kettu.sh/) · [产品2](https://www.kettu.sh/pricing) · [社区1](https://linux.do/t/topic/3242389) · [社区2](https://linux.do/t/topic/3428595)

### Cindy · 手机接管电脑、切换执行器继续工作

能在 Claude Code、Codex、Pi 间移交工作，支持远程桌面与自动化。 换执行器时检查交接摘要质量和工具重试，不假设缓存可跨模型复用。

- 开源免费，可用订阅、密钥、本地模型或平台服务。用量放大风险**可变**。
- 用户反馈　有人日常在用，也有早期用户反馈特定模型调用工具不顺，建议先测常用工具。
- [产品1](https://github.com/makecindy/cindy) · [社区1](https://linux.do/t/topic/3153650?tl=zh_CN) · [社区2](https://linux.do/t/topic/3428595)

### Nimbalyst（接替 Crystal） · 看执行记录、编辑本地文件和并行分支

在项目内看工具动作、输出和文件，手机可跟进。 多路试解会重复调研，优先用于真有分歧的方案。

- 桌面 MIT，模型另计。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://nimbalyst.com) · [产品2](https://github.com/stravu/crystal)

### GitKraken Kepler · 从 Issue、差异到合并的重复操作

把工单、仓库状态和差异带入可复用操作，适合已有 GitKraken 习惯的团队。 一键动作可能附带大量差异，先检查模板的输入范围。

- 具体席位与模型费用待核。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://www.gitkraken.com/kepler)

### Happy · 手机接续本机 Claude、Codex 等会话

手机跟进长任务，还可按任务选不同执行器。 仅远控时额外调用少，主动委派子任务后另算。

- MIT，可沿用订阅。用量放大风险**较低**。
- 用户反馈　早期 Happy Coder 用户分享在隔离虚拟机上跨项目使用网页和手机，不能推断现版故障率。
- [产品1](https://github.com/slopus/happy) · [社区1](https://news.ycombinator.com/item?id=45648303)

### Alma · 已有 Herdr、想加图形界面与记忆

把既有终端会话显示成聊天，也能用自己的浏览器、技能和记忆。 注意独立助手与原执行器是否都读了一遍历史。

- 自带兼容 API，其他服务费待核。用量放大风险**可变**。
- 用户反馈　有中文用户认可界面和实用性，主要是短期印象。
- [产品1](https://alma.now) · [社区1](https://linux.do/t/topic/3458370?page=3)

## 终端与配套工具

### cmux · Mac 分屏、SSH 和多终端等待提醒

一个屏幕同时观察多条终端，另有 Chief 协调助手。 仅分屏本身无须模型推理。用 Chief 规划、监控或组队会增加调用。

- 本地自带账号免费，托管模型和云机器计费。用量放大风险**较低**。
- 用户反馈　试用者喜欢启动和切换速度；有旧版用户反馈内存高，开发者回应已修多项问题。
- [产品1](https://cmux.com) · [社区1](https://zenn.dev/evesquare2/articles/20260731-orca-cmux-superset) · [社区2](https://news.ycombinator.com/item?id=49206763) · [社区3](https://zenn.dev/yoshi47/articles/cmux-after-agent-ides)

### Herdr · 终端常驻、多机重连、自定义布局

可从多台电脑重新连到主机上的任务，适合在终端工作的人。 只看状态开销小。自定义自动化和跨代理分派要另计。

- 应用、核心和终端界面开源免费，模型另计。用量放大风险**较低**。
- 用户反馈　有人从 tmux 转来，喜欢重连和定制；也有用户报告旧版崩溃导致会话丢失。
- [产品1](https://herdr.dev) · [产品2](https://herdr.dev/pricing) · [社区1](https://news.ycombinator.com/item?id=48823155) · [社区2](https://news.ycombinator.com/item?id=50149676) · [社区3](https://linux.do/t/topic/3428595)

### Worktrunk · 只解决分支切换、初始化和清理

用少量命令管理 Git 工作树，可接现有 CLI 和初始化脚本。 不启动模型时没有推理费。适合已经有终端和编辑器的人。

- 开源工具，基础 Git 操作不需要模型。用量放大风险**较低**。
- 用户反馈　有开发者称它让自己从不用工作树变成天天用，另有人用钩子做端口与依赖隔离。
- [产品1](https://worktrunk.dev) · [产品2](https://github.com/max-sixty/worktrunk) · [社区1](https://news.ycombinator.com/item?id=49655244) · [社区2](https://news.ycombinator.com/item?id=50314355)

### Claude Squad · 在终端里隔离多个 CLI 任务

用 tmux 和 Git 工作树按会话分开。 手动分支成本直观，缺少完整的角色管理和交付界面。

- AGPL，模型另计。用量放大风险**较低**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/smtg-ai/claude-squad)

### Agent Deck · 一个终端列表管理多种执行器

集中查看运行、等待和报错状态，也能跨执行器接棒。 每多一次交接，都需要核对是否重复携带历史。

- 研究预览，复用执行器，套餐待核。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/asheshgoplani/agent-deck)

### CodePilot · 桌面统一多模型、技能和手机控制

偏个人桌面助手，可通过工具扩展。 只开需要的工具和文件。公司场景先核 BSL 授权。

- 个人非商业可免费，商业使用需另核许可，模型另算。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/op7418/CodePilot)

## 编辑器与原生应用

### Codex 桌面端 · 单人从改代码、运行测试到查看差异

可延续 CLI 和编辑器配置，用独立工作树并行。单一技术栈时操作直接。 一个任务只开一条主线。并发、自动化和长上下文另计。

- 按所用账号、套餐或受管渠道核算。用量放大风险**较低**。
- 用户反馈　有 C++ 用户让 Codex 负责实现，自己留在 Visual Studio 导航和读代码。
- [产品1](https://openai.com/index/introducing-the-codex-app/) · [社区1](https://news.ycombinator.com/item?id=48558902)

### Claude Code 桌面端 · 单个复杂 Bug、深读代码、边看边追问

同一应用可分屏、开独立会话、把工作移到云端。 单会话适合强耦合改动，Agent Teams 各自保留历史，额外负担可高。

- 按订阅或 API，团队模式增加调用。用量放大风险**较低**。
- 用户反馈　一份已关闭的历史问题报告指出，团队空闲消息和重复派单可能引发反复确认。该反馈针对团队模式。
- [产品1](https://code.claude.com/docs/en/desktop) · [产品2](https://code.claude.com/docs/en/costs) · [社区1](https://github.com/anthropics/claude-code/issues/47930)

### Grok Build（原 Cursor） · 开发者边编辑、边改计划、边看多仓结果

编辑器与并行任务同场，适合随时接管代码。 多模型、云端和自动审查分开算。旧 Cursor 套餐与新客不同。

- 新户 Plus $8/月，Premium $30/月起可用云端和第三方模型，第三方另扣预付费。用量放大风险**可变**。
- 用户反馈　老用户喜欢先改计划再实施；更名后 3.35.11 用户反馈从计划拆出新任务的入口有变化。
- [产品1](https://grok.com/news/cursor-is-now-grok-build) · [产品2](https://grok.com/help/account-and-billing/pricing) · [产品3](https://cursor.com/blog/cursor-3) · [社区1](https://news.ycombinator.com/item?id=47860556) · [社区2](https://forum.cursor.com/t/regression-build-in-new-agent-missing-from-plan-mode-after-grok-build-migration/181208)

### VS Code ＋ GitHub Copilot / Agent HQ · 已有 GitHub 仓库、按工单指派和审 PR

编辑器内调试、Agents 窗口并行、GitHub 云端委派可组合。 关注模型额度和云端资源。非 GitHub 工单需单验衔接。

- 有免费档，Pro $10/人/月含 $15 月度额度，依权益可用。用量放大风险**可变**。
- 用户反馈　VS Code 有用户希望保留旧的本地执行方式，迁移前应验证扩展与项目设置。
- [产品1](https://code.visualstudio.com/docs/copilot/agents/overview) · [产品2](https://github.com/features/copilot/plans) · [产品3](https://github.blog/jp/2026-02-05-pick-your-agent-use-claude-and-codex-on-agent-hq/) · [社区1](https://github.com/microsoft/vscode/issues/347616)

### Google Antigravity · 多工作区、计划任务和手机跟进

可从独立应用跟进多任务，另有 CLI 和 IDE 扩展。 并行与长期定时任务会加快消耗，受套餐限制。

- 有免费档，Google AI Pro 标价 $19.99/月。用量放大风险**可变**。
- 用户反馈　有 2.0 用户反馈管理器与 IDE 拆开后上下文衔接变差。
- [产品1](https://antigravity.google) · [产品2](https://antigravity.google/pricing) · [社区1](https://discuss.ai.google.dev/t/agent-manager-ide-split-shared-resources-broken-context-is-this-intentional/172772)

### Zed · 喜欢直接改代码并行开几个分支

把代理线程、终端线程放到同一侧栏，支持外部执行器。 每条线程拥有独立历史，不能假设上下文免费共享。

- 编辑器免费，外接执行器或另核托管价。用量放大风险**可变**。
- 用户反馈　Zed 平行任务讨论中，有用户最看重工作树的自动初始化钩子。
- [产品1](https://zed.dev/docs/ai/parallel-agents) · [产品2](https://zed.dev/docs/ai/external-agents) · [产品3](https://github.com/zed-industries/zed) · [产品4](https://zed.dev/pricing) · [社区1](https://news.ycombinator.com/item?id=47867353)

### Kiro · 规格驱动、验收清晰、长期维护的功能

适合把意图写成可检查的规格，持续规划、实现和验证。 小修也写全套规格会加大投入，云端先核依赖安装条件。

- Pro $20/人/月，额度制。用量放大风险**可变**。
- 用户反馈　一位 Kiro Web 试用者专门缩小仓库授权范围，提醒留意工作流写权限。
- [产品1](https://kiro.dev/) · [产品2](https://kiro.dev/pricing) · [社区1](https://dev.to/aws-builders/creating-a-pull-request-from-a-github-issue-with-kiro-web-setup-and-what-went-wrong-4jn4)

### Devin Desktop（承接 Windsurf） · 本机开发与云端长任务之间移交

允许在本机与 Devin Cloud 之间接续任务，适合异步工作。 不要把编辑补全的权益等同于云代理不限量。

- 有免费档，Pro $20/月，额外用量另购。用量放大风险**可变**。
- 用户反馈　一位用了一年多的 Windsurf 用户认为变动突然，但延续本地与云结合的方向有道理。
- [产品1](https://devin.ai/desktop) · [产品2](https://devin.ai/pricing) · [社区1](https://dev.to/botoom/from-windsurf-to-devin-desktop-my-first-impressions-after-migrating-1hdb)

### JetBrains Air · 重度 JetBrains 用户、多代理协作

可从 JetBrains IDE、网页、手机和命令行接入，支持 ACP 执行器。 检查每个自动动作的触发频率，如每次推送触发评审。

- 团队额度和代理授权待核。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://www.jetbrains.com/air/)

### Augment Intent · 复杂跨模块需求、规划后批量执行

先审规格再分派多个实现任务，适合改动范围广的项目。 模型、上下文引擎和计算均可能计费。

- Augment Standard $20/月含 $20 用量，具体产品权益需核。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://www.augmentcode.com/intent) · [产品2](https://www.augmentcode.com/pricing)

## 看板与自动调度

### Orchestrator（Agent Orchestrator） · 主控拆工单、追踪到 PR

可统一派发本地或云端任务，适合大量相互独立的工单。 限制自动跟进、失败重试和复查轮数。

- 本地免费，云端 $20/月起。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://orchestrator.inc) · [产品2](https://github.com/ComposioHQ/agent-orchestrator) · [产品3](https://orchestrator.inc/pricing)

### Multica · 多人共享任务看板、后台回归和定期巡检

团队用同一看板分发工作，便于查看谁负责、谁验收。 自动运行有次数限制，定时检查先用规则过滤无变化项目。

- 免费至 2 人，Pro 月付 $15/人，模型另核。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://multica.ai) · [产品2](https://multica.ai/pricing)

### OpenHands Agent Canvas · 需要自托管执行环境和自动化的工程团队

可对接 Docker、虚拟机和内部基础设施，按事件拆解工单。 先确认环境可跑测试，避免模型重复尝试修环境。

- 自托管可用，主机和模型另计。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/All-Hands-AI/OpenHands)

### Paperclip · 需要角色架构、预算和目标管理的团队

能把角色、任务、成本和权限放进同一管理界面。 留意心跳、唤醒和多层汇报。小活更适合直派。

- MIT 自托管，自备模型及主机。用量放大风险**偏高**。
- 用户反馈　一位用户在两项任务上观察到四代理较单 Claude 消耗更多订阅额度，14 次执行中有 8 次只做协调。
- [产品1](https://github.com/paperclipai/paperclip) · [社区1](https://github.com/paperclipai/paperclip/issues/26592)

### Gas Town · 愿意维护复杂多代理调度的资深团队

用持久化任务、信箱和身份组织多路开发。 运维、上下文同步和返工都重，个人小项目慎用。

- MIT，自付执行器和运行环境。用量放大风险**偏高**。
- 用户反馈　早期试用者报告改进了界面并修复环境问题，同时花不少时间摸清系统，推理调用密集。
- [产品1](https://github.com/steveyegge/gastown) · [社区1](https://news.ycombinator.com/item?id=46506614)

### OpenAI Symphony · 把 Linear 等任务队列接到隔离执行环境

供平台工程师构建工单自动执行与验收服务。仓库提供规范和参考实现。 需要自己设计停止、重试与人工门槛，适合有标准验收的流水线。

- 开源规范和示例，模型与主机另计。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/openai/symphony)

### Warp Factories · 组织级云端开发、流水线和计算用量管理

适合建设云端批量执行设施，计费维度明确。 长时间运行即使输出不多也可能花钱。价格只针对 Factories 产品。

- Start 月费 $0，另收 $3.50/代理小时、推理及算力。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://www.warp.dev/pricing) · [产品2](https://www.warp.dev/)

### Factory Droids · 企业自管基础设施、异步多任务

可在团队控制的环境远程并行，适合跨人交接。 评估后台并发和重试上限，以及模型调用的可见性。

- 可自带推理服务免费用，个人 Pro $20/月。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://www.factory.ai) · [产品2](https://www.factory.ai/pricing)

### Aperant（原 Auto-Claude） · 看板驱动的多会话自主实现

按任务分工作树，适合界面化推进多个功能。 规划和独立验证增加调用。先验证可用账号和权限。

- AGPL，可自用，执行器授权另核。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/AndyMik90/Aperant) · [产品2](https://github.com/AndyMik90/Auto-Claude)

### AutoMaker · 把功能卡片交给代理落地

在看板描述目标，代理在独立工作树里实现和测试。 先看 SDK 对应额度池，再限定自动执行范围和重试。

- 依提供方计量，Claude SDK 独立额度需确认。用量放大风险**偏高**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/AutoMaker-Org/automaker)

### Vibe Kanban · 已有本地看板并愿意自行维护

看板、分支、预览与行内反馈集成。新项目暂不优先。 继续使用前核对维护来源、更新和迁出路径。

- Apache-2.0，仓库标明项目收尾。用量放大风险**可变**。
- 用户反馈　有用户将其用于浏览器调度 OpenCode，也反馈工作流仍需打磨。
- [产品1](https://github.com/BloopAI/vibe-kanban) · [社区1](https://github.com/BloopAI/vibe-kanban/discussions/3424)

### CCPM · 用 GitHub Issues 管理并行开发

把任务分解和并行工作树结合到现有流程，适合脚本化团队。 小任务要控制工单拆分层数。它是流程组件。

- MIT 技能集，执行器另计。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/automazeio/ccpm)

## 办公相邻产品

### 腾讯 WorkBuddy · 中文办公、调研、腾讯文档与邮件协作

适合从搜索到报告、文件交付，偏业务侧。 长资料与反复生成文件累积积分，按同类成品比较。

- 平台积分，实时单价待核。用量放大风险**可变**。
- 用户反馈　有人反馈同类任务的积分消耗比以前快，未能据此确认价格调整。
- [产品1](https://www.codebuddy.cn/work/) · [社区1](https://linux.do/t/topic/3301280)

### TraeWork · 资料、文件与多项云端后台工作

适合跨设备异步完成文件任务，交付前集中检查。 长任务要核对云端执行与数据授权。

- 云端产品，价格和区域待核。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://www.trae.ai/solo)

### OpenWork · 本地文件处理、可复用办公技能

基于 OpenCode，适合把资料转成可重复使用的工作流程。 目录过大时先圈定文件。模型和服务端另算。

- 开源，可自带密钥。用量放大风险**可变**。
- 缺少可归属的独立体验，仅按产品资料评价。
- [产品1](https://github.com/different-ai/openwork)
