# 点选 Skill 后，模型第一次请求就能看到正文吗？

## 先看结论

**在 Codex 0.180.0 公开测试覆盖的普通回合里，可以。** 用户明确选择可用的本地 Skill（技能，一份可复用的工作说明和可选附件）并发送后，Harness（宿主程序，负责组织输入、管理会话和调度工具）就能把说明放入这轮的首次模型请求。模型无需先请求读取文件。测试在 `user` 消息中检查了正文。[〔1〕](https://learn.chatgpt.com/docs/app-server#skills)[〔2〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills.rs#L427-L490)[〔3〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/fragments.rs#L42-L127)

用户只描述任务时，客户端还可以走另一条路径。模型先看到技能目录，决定请求哪份说明，宿主完成读取，把正文交给下一次推理。用户只发了一条消息，模型却可能被调用好几次。Gemini CLI 的文档给出了完整例子。[〔4〕](https://geminicli.com/docs/cli/skills/#how-it-works)[〔5〕](https://agentskills.io/client-implementation/adding-skills-support#step-4-activate-skills)[〔6〕](https://openai.com/index/unrolling-the-codex-agent-loop/)

- **谁决定用，谁负责取，正文何时可见，是三个问题。** 人或模型都能触发选择。访问文件、处理许可、组装上下文由运行环境负责。
- **“进入上下文”比“写进系统提示词”范围大。** 消息列表、工具返回和系统指令都能影响下一次推理。Codex 的技能目录与已选技能正文甚至分属两个消息角色。[〔3〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/fragments.rs#L42-L127)
- **菜单外观不足以判断走哪条路。** 斜杠菜单可以同时列出状态命令和技能。有些客户端还会列出服务器提供的提示模板。插件可提供其中的技能或服务。点选、发送和执行是三个可分开的事件。[〔8〕](https://learn.chatgpt.com/docs/reference/slash-commands#available-slash-commands)[〔15〕](https://learn.chatgpt.com/docs/plugins)[〔17〕](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts)

**范围与证据边界**　资料截至北京时间 2026 年 12 月 30 日。核读 Codex 0.180.0 发布代码与模拟服务器测试，对照 Claude Code、Gemini CLI、Agent Skills 接入指南和 MCP 协议。讨论全新会话中普通文本技能的首次任务推理，另列例外。功能受版本、组织策略和入口影响。未重跑上游测试，未采集任何人的桌面客户端请求。[〔28〕](https://github.com/openai/codex/releases/tag/rust-v0.180.0)

## 先看清两次交接

你在输入框选中一个名为 `queued-demo` 的技能，然后点击发送。前端要把选择交给宿主，宿主还要把本轮输入交给模型。两次传递的内容可能完全不同。

| 观察位置 | 能看到什么 | 能确认什么 |
| --- | --- | --- |
| 输入框 | 名称、标签、图标 | 用户选择了哪个入口 |
| 前端发给宿主 | 文字和可选的技能标识、路径 | 宿主收到了哪项选择 |
| 宿主发给模型 | 带角色的消息、工具描述等 | 本次推理能否看到技能正文 |
| 宿主执行工具后 | 读取结果、报错、审批状态 | 哪些新增信息能交给下一次推理 |

有些程序启动时就把文件读进内存，等激活时再取出正文。另一些只存路径，直到需要时才读文件。两者第一次发给模型的内容可能完全相同。看到读取日志，只能说明程序访问了文件。[〔5〕](https://agentskills.io/client-implementation/adding-skills-support#step-4-activate-skills)

## 跟着一条真实测试走完显式选择

### 第一步，提交可定位的选择

OpenAI 的 App Server 是供客户端连接 Codex 的服务接口。它提供 `skills/list` 查询可用技能。对于明确调用，文档推荐在 `turn/start` 中同时携带文字和一个含名称、路径的 `skill` 项，方便服务端直接注入说明。[〔1〕](https://learn.chatgpt.com/docs/app-server#skills)

下面把官方测试用的名称套入文档格式，只保留输入部分。路径是示例值。这是客户端交给宿主的数据结构，模型端收到的内容在第三步。

```json
[
  {"type": "text", "text": "please use $queued-demo"},
  {"type": "skill", "name": "queued-demo", "path": "/example/queued-demo/SKILL.md"}
]
```

### 第二步，宿主定位文件并组装输入

Codex 核心在回合开始时收集引用。本地匹配逻辑核对已发现的路径、技能是否启用以及是否重复。随后它读取选中内容，构造指令片段，写入会话的输入项。某些隔离会话会跳过这条路径，文件不可读也可能只产生警告。[〔10〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/session/turn.rs#L488-L532)[〔11〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/session/turn.rs#L1446-L1517)[〔13〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/skills/src/selection.rs#L62-L199)[〔21〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/host_prompt.rs#L61-L108)

| 片段 | 该实现使用的角色 | 模型据此能做什么 |
| --- | --- | --- |
| 可用技能目录 | `developer` | 知道有哪些候选项以及如何访问 |
| 提问 | `user` | 理解用户现在的目标 |
| 已选技能说明 | `user` 中的 `<skill>` 片段 | 读到名称、路径与本次提供的指令内容 |

表格按用途列出，省略了其他模型输入。这里的角色来自两种技能片段各自的 `role()` 定义。一个程序可以创建多条 `user` 消息，其中一部分未必是用户逐字输入的文字。单凭“自动拼进去”不能推断它具有系统指令的优先级。[〔3〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/fragments.rs#L42-L127)

### 第三步，检查发给模型的第一份请求

最直接的证据是 OpenAI 的首次请求测试。它创建一个正文含 `queued skill body` 的文件，同时提交文字和结构化技能项。模拟服务只给出一个结束回复，没有请求调用读取工具。[〔2〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills.rs#L427-L490)

测试在第 480 至 489 行从唯一一次请求中取出 `user` 消息，逐项检查技能名称、文件路径和正文标记。**用户没有打出那句正文，模型也还没有机会调用工具，正文已经出现在发往模型的输入里。** 这把加载时间定位到了首次任务推理之前。它证明了宿主提供了信息，模型最终能否严格遵守还要另测。

### 只手打技能名会怎样

文档提醒，仅传文字可能需要模型自己定位，增加等待时间。固定版本的另一条测试给出了边界。测试只发 `Use $long-host and $ambiguous.`，前者对应唯一的本地技能，后者对应两份同名技能。测试提取的 `user` 消息包含前者全文，对应的技能标签出现一次，未见后者正文。主机匹配器也排除了同名连接器冲突。[〔1〕](https://learn.chatgpt.com/docs/app-server#skills)[〔12〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L3834-L3890)[〔13〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/skills/src/selection.rs#L62-L199)

因此，**只传名字可能被宿主提前识别，也可能留给模型后续查找**。具体取决于客户端、匹配器和名字是否唯一。希望稳定指向某项技能时，优先使用能携带明确身份的选择器。

## 模型自己选时，先看目录再取正文

还是用 `queued-demo`，这次做个**假设对照**。用户没点技能，也没打出名字，只描述了任务。假设这个技能已经在目录里，且模型认为匹配。右栏采用 Gemini CLI 公开描述的流程，左栏是上面的 Codex 测试。它们是两种实现的例子，同一产品也可以支持多条路径。[〔2〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills.rs#L427-L490)[〔4〕](https://geminicli.com/docs/cli/skills/#how-it-works)[〔5〕](https://agentskills.io/client-implementation/adding-skills-support#step-4-activate-skills)

| 时间 | 显式选择，宿主提前加载 | 自动判断，模型请求激活 |
| --- | --- | --- |
| 发送时 | 文字和可定位的技能引用 | 用户只描述目标 |
| 首次任务推理前 | 宿主读取并加入所选指令 | 宿主提供技能目录和可用工具 |
| 第一次推理 | 模型已能按说明工作 | 模型可以发出 `activate_skill` 调用，也可能不选 |
| 两次推理之间 | 单为取得正文，无需再走工具调用 | 宿主处理授权，获批后把正文和目录结构加入对话历史 |
| 后续推理 | 可能继续读参考材料、调用业务工具 | 这时才有正文可用，亦可再读附件 |

**“思考时加载”在界面上可以成立。** 用户看见的“思考中”可能覆盖整个回合。底层常见的是一次模型推理输出调用意图，程序执行读取，再继续推理。模型不会凭空访问电脑上的文件。托管服务还可能在服务内部完成这些步骤，所以用户看到的网络请求数未必等于模型推理次数。[〔6〕](https://openai.com/index/unrolling-the-codex-agent-loop/)[〔7〕](https://developers.openai.com/api/docs/guides/function-calling/#the-tool-calling-flow)

这种先提供目录、选中才取指令、需要时再读附件的做法叫作渐进式披露（progressive disclosure）。Agent Skills 接入指南列出两种按需读取方法。模型可以请求普通的文件读取工具，也可以请求专门的技能工具。前者可能返回含文件头的原文，后者常返回处理后的正文。引用目录下的模板、数据或脚本可以继续按需读取。**已加载说明、已读取附件、已执行脚本，是三种不同的状态。** [〔5〕](https://agentskills.io/client-implementation/adding-skills-support#step-4-activate-skills)

## 为什么同一个斜杠菜单里有好几种东西

`/` 只是界面的入口。MCP（Model Context Protocol，模型上下文协议）让应用能连到提供外部能力的服务器。OpenAI 桌面应用的命令参考把 `/mcp` 描述为查看已连接服务器，把 `/status` 描述为显示会话编号、上下文用量和速率限制。同页也说明已启用的技能可以出现在列表里。单凭点开状态页，无法得出模型已拿到任何技能或工具结果的结论。[〔8〕](https://learn.chatgpt.com/docs/reference/slash-commands#available-slash-commands)

| 选到的对象 | 宿主要处理什么 | 模型可能看到什么 |
| --- | --- | --- |
| 本地技能 | 解析身份、取出工作说明 | 本轮的指令消息，或后续读取结果 |
| 插件（Plugin） | 解析扩展包中可用的技能与工具服务 | 插件说明、部分工具定义，或被单独选中的技能 [〔15〕](https://learn.chatgpt.com/docs/plugins)[〔16〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L1416-L1491) |
| MCP 提示模板 | 通过 `prompts/list` 查目录、`prompts/get` 取回模板消息 | 客户端送入对话的消息 [〔17〕](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts)[〔20〕](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers) |
| MCP 工具 | `tools/list` 查询能力，真正执行时才 `tools/call` | 可用工具说明和参数结构，以及执行后返回的结果 [〔18〕](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) |
| MCP 提供的技能 | 支持扩展时，通过 `skills/list`、`skills/get` 查找，再用 `resources/read` 取文件 | 由宿主核验、按需审批后加载的技能说明 [〔19〕](https://modelcontextprotocol.io/extensions/skills/overview#user-interaction-model)[〔20〕](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers) |

MCP 规范了宿主怎样向外部服务请求这些内容。它没有规定所有产品都要把斜杠命令翻译成同一种提示词。尤其要留意，Codex App Server 和 MCP Skills 扩展都用到了 `skills/list` 这个名字，通信双方不同。[〔1〕](https://learn.chatgpt.com/docs/app-server#skills)[〔19〕](https://modelcontextprotocol.io/extensions/skills/overview#user-interaction-model)

**两个容易混淆的真实例子**

- Codex 的一个测试同时提交了技能和插件引用。发给模型的请求里，技能正文在前，说明用户选择了某个插件的 `developer` 消息在后。这两项可以独立存在，不能由一个插件标签推断其全部技能都被展开。[〔16〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L1416-L1491)
- Claude Code 可把 MCP 提示模板和远程技能都显示成类似 `/服务器名:名称` 的命令。前者取回的提示消息可直接进入对话。后者按扩展规则，即使已经读取 `SKILL.md`，还要通过宿主的技能加载流程。[〔17〕](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts)[〔19〕](https://modelcontextprotocol.io/extensions/skills/overview#user-interaction-model)[〔20〕](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers)

## 同一轮和下一轮有什么不同

### 位置和入口会改变含义

Claude Code 的文档以 `/deploy` 为例。把 `/deploy staging` 放在消息开头会直接启动技能。写成 `go ahead and /deploy to staging` 时，中间独立且没有紧贴标点的 `/deploy` 只为这条消息提供调用许可，Claude 还要判断是否真要使用。启动技能后，具体操作仍可能需要授权。[〔14〕](https://code.claude.com/docs/en/skills#where-you-write-the-skills-name)

Codex CLI 则可以用 `/skills` 选择，或用 `$` 提及。自 0.176.0 起，CLI 初始目录默认列名称和位置，可以配置为也包含描述。技能选择器里看得见描述，不能证明描述也随初始目录发给了模型。[〔9〕](https://learn.chatgpt.com/docs/build-skills#skill-descriptions-in-codex-cli)[〔27〕](https://learn.chatgpt.com/docs/developer-commands#use-skills-with-skills)

### 说明、历史和权限各有期限

Claude Code 的普通内联技能会把渲染好的内容作为一条消息留在会话里。后续轮次可以继续看到它，通常不会每轮重读硬盘。再次调用相同内容时可以只加提示，参数或动态内容变了则可追加新正文。长会话压缩后，较早内容可能被截短或舍弃。`allowed-tools` 这类工具许可另有期限，指令能留在历史里，并不意味着操作权限一直有效。[〔14〕](https://code.claude.com/docs/en/skills#where-you-write-the-skills-name)

还有一个例外。技能设置 `context: fork` 时，Claude Code 把说明交给独立子智能体。此时要看子智能体收到的输入，只检查主会话可能漏掉真正读到说明的那次调用。[〔14〕](https://code.claude.com/docs/en/skills#where-you-write-the-skills-name)

如果下轮又用了相同格式，可能是因为历史里还保留着范例。它不能证明系统重新读取了技能文件，更不能证明写入了跨会话长期记忆。[〔6〕](https://openai.com/index/unrolling-the-codex-agent-loop/)[〔14〕](https://code.claude.com/docs/en/skills#where-you-write-the-skills-name)

## 加载成功也可能漏掉最重要的一行

两个上游测试正好可以对照。一份普通本地技能正文在 8,000 个填充字符后还有结尾标记，测试要求全文完整保留。另一份 Agent 插件技能放了 9,000 个填充字符，测试要求发出截断警告，且 `user` 消息中未见尾部标记。[〔12〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L3834-L3890)[〔22〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L1348-L1413)

翻到主机读取逻辑就能解释差异。这个版本对识别为 Agent 插件的技能使用了一个 **8,000 字节** 的主提示上限，按 UTF-8 字符边界截断。普通本地技能在这一处分支直接保留内容。这个数值不能当作所有技能的长度上限，也不能换算成固定数量的汉字或模型词元（token）。初始目录有另一套预算。[〔9〕](https://learn.chatgpt.com/docs/build-skills#skill-descriptions-in-codex-cli)[〔21〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/host_prompt.rs#L61-L108)[〔23〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/render.rs#L23-L26)[〔24〕](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/render.rs#L1290-L1296)

**工程建议**　把决定工作能否继续的前提写在前面，长示例和资料另放附件，执行权限由宿主检查。若模板必须查一份计价表才能给出报价，就测试“计价表不可用时能否明确停止”，不能只验回答有没有按模板排版。

## 怎样判断自己的产品走了哪条路径

下面是给有权查看自己应用调试事件的开发者的**验证方案**。只用合成测试内容，先用新的独立会话清除历史干扰。无需观察或输出模型的内部推理。

1. 做一个无副作用的测试技能，正文开头和结尾各放一段随机标记。名称、描述、提问与其他文件都不含这些标记。在单独的附件中再放第三个标记。
2. 固定客户端版本、模型和权限，分别测试明确点选、只输入文字引用、只说任务目标，以及仅打开状态页。每组用不同新会话，记录宿主识别的对象类型和本轮实际使用的会话。
3. 在自己控制的测试程序中检查第一份模型输入、工具调用事件、工具返回与后续输入。只记角色、时间顺序、标记是否命中和加载状态。不要记录凭据或真实会话原文。服务端保留历史时，需连同服务端实际组装的输入一起判断。

| 观察结果 | 支持的判断 | 仍要排除 |
| --- | --- | --- |
| 首次输入就有两个正文标记 | 这次推理开始前已有技能内容 | 缓存或预装也能做到，不能确定磁盘读取时间 |
| 首次只有目录，工具返回后才有正文标记 | 这次通过工具按需加载 | 能否看到完整输入，是否存在其他模型调用 |
| 头部在、尾部不在 | 可能截断或只渲染了部分内容 | 日志自身有没有截断 |
| 正文标记有，附件标记没有 | 当前可见输入中正文和附件分开处理 | 后面仍可能读取附件 |
| 只有菜单操作，未出现模型请求 | 在所观察范围内，宿主自行处理了这个命令 | 观测点是否覆盖后台服务 |

如果只能看聊天界面，最终输出复述了标记，最多能说明它以某种方式获得了信息。回答很快、出现“正在思考”、没有展示读文件动画，都无法证明首次请求里有什么。最能改变判断的证据是同一客户端、同一版本、同一入口中由宿主记录的实际模型输入及工具事件顺序。

## 如果要设计自己的 Harness

**我的建议是保留两条入口，复用一套加载逻辑。** 有明确选择时，提交稳定身份与版本，宿主校验可用性，优先把必要说明放进第一次任务推理。用户只描述意图时，给模型精简目录，让它必要时申请读取。两条路复用权限判断、版本选择、去重、截断提示和附件加载。

这样取舍的原因是，已明确点选时可以省去一次专为获取正文而发生的模型往返。未确定需要哪份技能时，先给目录可以避免把大量无关指令送进模型。没有统一的加速比例。建议用同一批真实任务对比首次输入词元数、只为加载技能发生的推理次数、错误选用率和最终任务通过率。命中率高但答案没有改善时，应先检查技能内容和验证条件。

## 近期变化

- **2025 年 12 月 19 日**，OpenAI 在 Codex 更新记录中同时介绍了显式调用和自动选择两种方式。[〔26〕](https://learn.chatgpt.com/docs/changelog#codex-2025-12-19)
- **2026 年 11 月 25 日至 12 月 18 日**，Claude Code 更新记录从 2.1.332 宣布 MCP 服务器技能测试版，到 2.1.353 宣布正式可用。具体能否使用仍受客户端和组织设置限制。[〔20〕](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers)[〔25〕](https://code.claude.com/docs/en/changelog)
- **2026 年 12 月 23 日**，本文固定核对的 Codex 0.180.0 发布。发布日期用于定位实现版本，不能据此认定相关机制当日才首次出现。[〔28〕](https://github.com/openai/codex/releases/tag/rust-v0.180.0)

**判断**　随着同一份技能可以通过本地目录、插件或远程服务提供，最值得关注的是客户端是否能清楚显示实际来源、版本、加载是否成功以及作用于哪个会话。这些信息比一个统一的斜杠图标更能解释行为差异。

## 证据与延伸阅读

全部资料于 2026 年 12 月 30 日访问。标为滚动文档的页面按当日公开版本核读。代码链接固定到发布标签，中文标题概括对应代码段。第 2、3、12、16、22 项记录不同的实现或测试，同属 OpenAI 的一手材料。

### 直接证据

1. OpenAI，[Codex App Server · Skills](https://learn.chatgpt.com/docs/app-server#skills)，滚动文档，turn/start 与 skills/list。
2. OpenAI，[Codex · 首次请求中的技能指令](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills.rs#L427-L490)，0.180.0，skills.rs，427 至 490 行。
3. OpenAI，[Codex · 可用技能目录和已选指令的消息角色](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/fragments.rs#L42-L127)，0.180.0，fragments.rs，42 至 127 行。
4. Google，[Agent Skills · How it works](https://geminicli.com/docs/cli/skills/#how-it-works)，Gemini CLI 滚动文档。
5. Agent Skills，[How to add skills support to your agent](https://agentskills.io/client-implementation/adding-skills-support#step-4-activate-skills)，接入指南，步骤 2 至 5。
6. Michael Bolin，OpenAI，[Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/)，2026-01-23，The agent loop。
7. OpenAI，[Function calling](https://developers.openai.com/api/docs/guides/function-calling/#the-tool-calling-flow)，滚动文档，The tool calling flow。
8. OpenAI，[Slash commands](https://learn.chatgpt.com/docs/reference/slash-commands#available-slash-commands)，桌面应用滚动文档，Available slash commands。
9. OpenAI，[Build skills](https://learn.chatgpt.com/docs/build-skills#skill-descriptions-in-codex-cli)，滚动文档，CLI 0.175.0 与 0.176.0 变更及初始目录预算。
10. OpenAI，[Codex · 组装附加输入并记录到对话](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/session/turn.rs#L488-L532)，0.180.0，turn.rs，488 至 532 行。
11. OpenAI，[Codex · 识别显式引用与读取本地技能](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/src/session/turn.rs#L1446-L1517)，0.180.0，turn.rs，1446 至 1517 行。
12. OpenAI，[Codex · 纯文本技能名对照测试](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L3834-L3890)，0.180.0，skills_extension.rs，3834 至 3890 行。
13. OpenAI，[Codex · 本地技能路径匹配、去重和同名处理](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/skills/src/selection.rs#L62-L199)，0.180.0，selection.rs，62 至 199 行。
14. Anthropic，[Extend Claude with skills](https://code.claude.com/docs/en/skills#where-you-write-the-skills-name)，Claude Code 滚动文档，Where you write the skill’s name 与 Skill content lifecycle。
15. OpenAI，[Plugins](https://learn.chatgpt.com/docs/plugins)，ChatGPT 与 Codex 插件滚动文档。
16. OpenAI，[Codex · 同时提及技能与插件的测试](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L1416-L1491)，0.180.0，skills_extension.rs，1416 至 1491 行。
17. MCP 项目，[Prompts](https://modelcontextprotocol.io/specification/2026-07-28/server/prompts)，协议修订版 2026-07-28，User Interaction Model 与 Protocol Messages。
18. MCP 项目，[Tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)，协议修订版 2026-07-28，Listing Tools 与 Calling Tools。
19. MCP 项目，[Skills · Discover and read Agent Skills from MCP servers](https://modelcontextprotocol.io/extensions/skills/overview#user-interaction-model)，Skills 扩展，SEP-2640，User Interaction Model 与 Capabilities。
20. Anthropic，[Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers)，Claude Code 滚动文档，Use skills from MCP servers 与 Use MCP prompts as commands。
21. OpenAI，[Codex · 主机读取路径及失败处理](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/host_prompt.rs#L61-L108)，0.180.0，host_prompt.rs，61 至 108 行。
22. OpenAI，[Codex · 插件技能截断测试](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/core/tests/suite/skills_extension.rs#L1348-L1413)，0.180.0，skills_extension.rs，1348 至 1413 行。
23. OpenAI，[Codex · 主提示字节上限](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/render.rs#L23-L26)，0.180.0，render.rs，23 至 26 行。
24. OpenAI，[Codex · UTF-8 截断实现](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/ext/skills/src/render.rs#L1290-L1296)，0.180.0，render.rs，1290 至 1296 行。

### 发布记录与操作参考

25. Anthropic，[Claude Code changelog](https://code.claude.com/docs/en/changelog)，2.1.332 与 2.1.353，2026-11-25 与 2026-12-18。
26. OpenAI，[ChatGPT and Codex changelog · Agent skills in Codex](https://learn.chatgpt.com/docs/changelog#codex-2025-12-19)，2025-12-19。
27. OpenAI，[Developer commands · Use skills with /skills](https://learn.chatgpt.com/docs/developer-commands#use-skills-with-skills)，CLI 滚动文档。
28. OpenAI，[Codex 0.180.0](https://github.com/openai/codex/releases/tag/rust-v0.180.0)，发布于 2026-12-23，rust-v0.180.0。

## 更新记录

2026-12-30 · 首次调研。交叉核对公开测试和产品文档，区分宿主读取、模型可见、技能激活和工具执行，列出纯文本识别、插件截断和独立子会话的例外。
