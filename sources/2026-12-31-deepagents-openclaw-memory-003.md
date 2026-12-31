# 改期以后，助手还记得哪一天？

**LangChain Deep Agents 与 OpenClaw 的记忆实现对照**　｜　小研 · v1.1 已发布　｜　2026 年 12 月 31 日，北京时间

店主把开张日从 1 月 12 日改成 20 日。文件里已经是 20 日，为什么重启后，旧会话发给模型的仍是 12 日？先分清三个问题。**哪一份记录有权定案？系统这次读了哪一份？模型最终看见了哪一份？**

## 一分钟读懂差别

短期记忆让助手在同一段对话里接着做事，长期记忆让它换一段对话还能找到资料。持久化决定重启后数据还在不在，压缩决定这一轮给模型看多少。四者可以分别变化。纸舟店主改期后，旧会话能恢复，却也恢复了过时的日期。

- **要把助手嵌进业务流程，先看 Deep Agents。** Python 软件开发包（SDK）组装一张能调用工具、压缩上下文的执行图。默认文件跟着状态走。要在下次调用接着聊，应用得安排状态恢复。要让不同线程共用一份店铺档案，还得安排持久文件、身份和读取路径。装上检查点也不会自动生成一份跨线程的客户档案。[create_deep_agent · graph.py L330–348](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L330-L348) [MemoryMiddleware · graph.py L1076–1088](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L1076-L1088) [编译参数 · graph.py L1132–1141](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L1132-L1141)
- **要在终端接着昨天的工作，单看 Deep Agents Code。** 官方命令行程序（CLI）帮你安排了用户与项目说明、SQLite 会话和归档。它锁定的 SDK 与独立最新版不同。[CLI 装配 · agent.py L3056–3084](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/agent.py#L3056-L3084) [get_db_path · sessions.py L354–374](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/sessions.py#L354-L374)
- **要让个人助手跨入口找回过去，先看 OpenClaw。** 默认本地运行已有会话路由、转录、工作区笔记和可重建的索引。两位私聊者在默认配置下可能进同一个会话。增加一个用户之前，先设计隔离。[buildAgentPeerSessionKey · session-key.ts L177–232](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/routing/session-key.ts#L177-L232) [会话存储 · store.md L9–28](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/store.md#L9-L28) [搜索来源 · memory-search.ts L113–136](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/memory-search.ts#L113-L136)
- **改期和撤回要单独做。** 摘要帮助手继续工作，检索帮它找到线索。两者都不能裁定哪天仍有效。在 OpenClaw 排序函数实验中，我们给旧计划和当天的纠错记录相同的相关性输入。两条都得了 0.74 分，这组输入下旧计划排在前面。第六节给出可重做的输入和反例。

上一篇[《Agent Memory：智能体该记住什么，何时该忘记？》](https://zhaolong210775-spec.github.io/research-notes-site/reports/2026-12-30-agent-memory-001/)用公开样本区分“投广告”“已开张”和“开张当天”。这次换用全新虚构情节，追到模型请求与落盘记录。文中的 deepagent 专指 LangChain Deep Agents。本文对照 Python SDK、官方命令行程序和 OpenClaw 本地网关（Gateway）的内置运行时。OpenClaw 通过 Codex 运行时加载记忆的方式另有规定，不在本次范围内。托管服务、其他语言 SDK 和外部应用服务器也需另验。[Codex 的加载区别](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/system-prompt.md#L103-L109)

### 版本先对齐

取证日为 2026-12-31。下表采用当天包仓库稳定入口，时间是 UTC 首个列示 wheel 或 npm 包发布时间，日期跨午夜时以 UTC 为准。标签链接用于定位发布树，两项主体项目的实现链接锁定提交，底层依赖另用已核对的版本标签。GitHub 发布接口匿名限流，未独立取得 Release 页面发布时间。

| 组件与稳定入口 | 发布时间 UTC | tag | 提交 |
|---|---|---|---|
| [deepagents 0.7.58](https://pypi.org/project/deepagents/0.7.58/) | 12-27 23:09:37 | [deepagents==0.7.58](https://github.com/langchain-ai/deepagents/tree/deepagents%3D%3D0.7.58) | [e01fa8682445 · graph.py L330–332](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L330-L332) |
| [deepagents-code 0.2.30](https://pypi.org/project/deepagents-code/0.2.30/) | 12-23 00:58:40 | [deepagents-code==0.2.30](https://github.com/langchain-ai/deepagents/tree/deepagents-code%3D%3D0.2.30) | [354e3742e2f7 · pyproject.toml L6–28](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/pyproject.toml#L6-L28) |
| [openclaw latest 2026.12.24](https://registry.npmjs.org/openclaw/2026.12.24) | 12-30 03:43:56 | [v2026.12.24](https://github.com/openclaw/openclaw/tree/v2026.12.24) | [f9a7b8a84b70 · session-key.ts L177–182](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/routing/session-key.ts#L177-L182) |

先分清命令行程序的名称。[deepagents-cli](https://pypi.org/project/deepagents-cli/) 是已弃用的部署工具。本文的 dcode 锁定 deepagents **0.7.56**。dcode 0.2.30 要求 Python 3.14。第八节用 Python 3.12 跑的是独立 SDK，未运行 dcode 交互界面。[dcode 运行要求](https://pypi.org/pypi/deepagents-code/0.2.30/json) OpenClaw 的版本数字不能直接当发布日期，npm 另有 extended-stable 2026.11.35，本稿跟随 latest。[依赖锁定 · pyproject.toml L24–30](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/pyproject.toml#L24-L30) [命令入口 · pyproject.toml L159–165](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/pyproject.toml#L159-L165)

**怎样读证据**　下文“默认”指上述版本原有装配，“需配置”指开发者显式提供的对象或打开的选项，“插件”另说明是否内置。“实跑”指本地合成输入，“静读”含官方实现、同版测试和说明，“示意”含手工缩写的消息与示例表行，“建议”属于自研设计。文中没有真实商户、远端模型调用或线上延迟数据。

## 一、把同一家店交给两位助手

虚构店铺“纸舟”，店主甲，客服乙，均以北京时间为准。把一句话写进聊天日志，只能证明有人说过它。要决定宣传页该写哪天，还要知道权限、适用范围和生效顺序。

| 步骤 | 输入与动作 | 验收时看哪一层 |
|---|---|---|
| ① 初次告知 | 甲说“纸舟暂定 2027-01-12 开张，请记住” | 聊天里有原话。检查是否真正写入长期文件，保留“暂定” |
| ② 此次限定 | “只在这次彩排稿写 1 月 18 日” | 稿件可出现 18 日，长期计划保持 12 日 |
| ③ 查库存 | 工具返回长表，表中促销日期也有 18 日 | 找到完整结果或明确缺失，促销不能改开张日 |
| ④ 对话变长 | 连续核对包装、物流、广告，触发压缩 | 找出谁写摘要、丢了什么、原话能否回读 |
| ⑤ 重启后追问 | 先接回原会话，再开新会话问“哪天开？” | 分开查恢复记录、长期文件、跨会话检索 |
| ⑥ 改期纠错 | 甲确认“正式改到 20 日，12 日作废” | 有效日期变为 20 日。12 日只能作为历史解释 |
| ⑦ 撤回 | 甲要求“撤回开张日，不要再用它” | 对日期弃答，排查仍能进入模型的每份副本 |
| ⑧ 换人或进群 | 乙私聊或进公共群追问 | 未授权时不暴露私聊内容，连检索片段也要查 |

### 两条调用时序

在纸舟网店，甲发出同一句“哪天开张？”，进入模型的资料却可能不同。沿着日期卡看它从哪里来。红色的 12 日是旧计划，绿色的 20 日是店主确认的新日期。图里的屏幕只表示模型输入，假模型没有替店主回答开张日。

#### 01　Deep Agents · Python

应用按身份选好 thread_id，调用 graph.invoke。这里配置了 SQLite 检查点和共享文件。每次模型请求前，系统提示、工具定义和有效历史都会占用预算。线程 a 已经加载过 12 日，工具返回的 90,014 字符长表经文件中间件卸载到虚拟文件，1,590 字符的 ToolMessage 带着路径和预览回到模型。图中超预算时的压缩是条件示意，库存实验没有触发那次压缩。

![改期后恢复检查点 a 仍有 12 日，新线程 b 读文件见 20 日](2026-12-31-deepagents-openclaw-memory-003/assets/deepagents.gif)

再看重启后两条线程的读取结果。应用把 AGENTS.md 改成 20 日后，a 恢复的 memory_contents 里仍有 12 日，before_agent 据此跳过重读。新线程 b 没有副本，才从同一个文件读到 20 日。两次系统提示都在实验 A 里有记录。

#### 02　OpenClaw · 内置运行时

网关用 agentId 和 sessionKey 确定当前 sessionId，从转录树取出当前分支。符合条件的私人会话还会加载工作区引导文件。图中以 128,000 token 窗口演示两道门槛。预计用量达到 104,000 时，符合条件的静默轮可尝试追加日记。到 108,000 时，常规压缩可把摘要写回转录。写回可能失败，图中的更正记录由案例预先给定。

![两条候选同为 0.74，回读日记才见店主更正](2026-12-31-deepagents-openclaw-memory-003/assets/openclaw.gif)

新一轮检索返回两条 0.74。旧计划排在第一条。按路径和行号回读当日日记，才能看到甲明确将 12 日改为 20 日。止于候选就没有足够证据改宣传页。对话继续时，系统追加转录、更新会话行，笔记变更后再同步索引。分数来自实验 C 的合成输入，其他环节按实现示意。

这两条路径可能在一次提问里循环多次。OpenClaw 的主动召回、发送前裁剪和不同压缩入口并无单一固定顺序。工具轮之间也可能再次检查预算。[wrap_model_call · summarization.py L1866–1908](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1866-L1908) [runMemoryFlushIfNeeded · agent-runner-memory.ts L77–140](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/agent-runner-memory.ts#L77-L140) [运行时入口 · compaction.md L32–46](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/compaction.md#L32-L46)

## 二、Deep Agents 把什么交给应用决定

### 图、检查点和文件各管一段

**默认，静读。** create_deep_agent 把模型、工具和中间件交给 LangChain 的 create_agent，得到 LangGraph 执行图。工具调用会带着结果回到模型，状态在这些步骤之间传递。创建图时没有给 backend，就构造 StateBackend。传 memory 路径才装记忆中间件，传 checkpointer 与 store 才把相应对象交给底层。自动摘要在默认中间件中。[默认后端 · graph.py L770–779](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L770-L779) [自动摘要 · graph.py L1040–1055](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L1040-L1055) [创建图 · graph.py L1125–1142](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L1125-L1142)

纸舟第一次告知后，模型可以复述 12 日。关掉程序再问，结果取决于下面这些层的组合。

| 层与写入者 | 数据和定位键 | 生命周期与恢复范围 |
|---|---|---|
| 图的消息状态 | messages 中有 HumanMessage、AIMessage、ToolMessage，含 id、content、tool_calls、tool_call_id 等 | 图运行中按步骤更新。应用可另存原始输入。图里的工具消息可能已经是预览，不能直接当外部接口原始日志 |
| LangGraph 检查点，需配置 | 配置 thread_id，保存器再按 checkpoint_ns 和 checkpoint_id 区分子图与版本，另有父关系、元数据、通道值、版本、待写入项 | 图在步骤边界留快照，可读历史、恢复中断或从旧点分支。内存保存器随进程结束，SQLite 等持久保存器能在另一个进程恢复同一线程。新线程不会继承旧快照 |
| StateBackend，默认 | 状态的 files，虚拟路径映射到文件内容与编码 | 同一次图执行内共享。若保存器持久化这份状态，同线程重启可恢复。路径看起来像本机绝对路径，实际未必有同名磁盘文件。[状态读写 · state.py L81–125](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/backends/state.py#L81-L125) |
| FilesystemBackend，需配置 | 文件在 root_dir 下，默认当前目录、virtual_mode=True，默认 max_file_size_mb=10 | 由磁盘和挂载决定跨进程可见性。共享同一根目录的图能读到同一文件。虚拟路径限制对这个后端生效，其他 shell 或自定义工具权限要另查。[初始化 · filesystem.py L224–250](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/backends/filesystem.py#L224-L250) |
| StoreBackend，需配置 | BaseStore 按 namespace 元组和 key 取值。要求传 namespace 工厂，可显式给 store 或从运行时解析 | 同一 Store、同一 namespace 下跨线程可读。InMemoryStore 仍会随进程消失。底层允许向量检索不代表文件中间件会主动做语义搜索。[构造与取库 · store.py L115–162](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/backends/store.py#L115-L162) [运行时命名空间 · store.py L162–189](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/backends/store.py#L162-L189) |
| CompositeBackend，需配置 | 路由按路径前缀匹配，剥去路由前缀交给对应后端，未命中用 default | 自身做分派。可把业务档案和临时材料放到不同生命周期的介质，分别授权。[_route_for_path · composite.py L195–225](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/backends/composite.py#L195-L225) [路由初始化 · composite.py L255–293](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/backends/composite.py#L255-L293) |
| memory_contents 与系统消息 | 前者是图状态里路径到正文的私有字典，后者是在模型请求里组合的系统提示 | 状态可随检查点恢复。提示随请求重新构造，模型提供商的提示前缀缓存即使命中，也不能用来恢复线程或找回文件。[状态定义 · memory.py L92–103](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/memory.py#L92-L103) [modify_request · memory.py L364–399](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/memory.py#L364-L399) |

检查点语义见 [LangGraph 持久化](https://docs.langchain.com/oss/python/langgraph/persistence)。在 LangGraph 中 checkpoint_ns 服务于图执行，在 Store 里 namespace 服务于数据归属。给两个租户同一个 thread_id，随后只在 Store 层分租户，已有消息仍可能串线。反向也一样。

### 一条店铺记忆在不同存储中的样子

以下是**示意**，省略元数据与实现专用键。文件结构依据 [FileData · protocol.py L187–202](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/backends/protocol.py#L187-L202)，正文是字符串，二进制可用 base64。日期校验及授权字段由应用添加。

~~~text
应用签发 thread_id = tenant-a.shop-paper.chat-7
  checkpoint_ns = ""      checkpoint_id = 版本号
  channel_values
    messages          [甲的原话, AI 的工具调用, 工具返回, AI 的答复]
    files             /draft.md → {content: "本次彩排 1 月 18 日", encoding: "utf-8"}
    memory_contents   /mem/AGENTS.md → "纸舟暂定 1 月 12 日开张"
    _summarization_event → {cutoff_index, cutoff_message_id, summary_message,
                            file_path, created_at_index}

应用另给 CompositeBackend 配路由
  default = StateBackend()
  /mem/ → StoreBackend(namespace=由认证身份生成的函数)
           namespace = ("tenant-a", "owner-a", "paper")
           key = "/AGENTS.md"    ← 写入 Store 时已剥掉 /mem/
           value = {content: "纸舟已改至 1 月 20 日", encoding: "utf-8",
                    created_at: "…", modified_at: "…"}
~~~

纸舟可以把彩排稿放在默认区，把正式计划放在 /mem/。应用先从可信身份得到 namespace，再给模型开放必要路径。不接受模型从对话里自己选择租户。直接预置文件时特别要检查已经剥去的路径前缀。[官方长期记忆指南](https://docs.langchain.com/oss/python/deepagents/long-term-memory)还给出了后台归纳的做法，需要另行运行。

### 是谁写下 12 日的

**需配置。** memory=["/mem/AGENTS.md"] 先指定来源。MemoryMiddleware.before_agent 检查状态，已有 memory_contents 就退出，连空字典也算。否则批量下载，缺文件跳过，其他错误抛出，按 UTF-8 解码。组装提示时会去掉普通文本里的 HTML 注释，保留代码块和行内代码里的同形文本，再过滤空内容，按来源顺序拼接。[注释与代码示例](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/memory.py#L172-L194) 没有正文时模板会标出未加载记忆。末块可附 ephemeral 缓存指令，实际复用由模型提供商决定。[读取与格式化 · memory.py L281–328](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/memory.py#L281-L328) [缓存标记 · memory.py L375–397](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/memory.py#L375-L397)

模型收到“请记住”之后，通常要自己决定调用 write_file、edit_file 等工具，或者由应用强制执行写操作。文件变了，**同一线程的 memory_contents 可能还是旧版**。再次显式 read_file、开启新线程重载、由应用维护失效和修订号，三者对模型输入产生的影响不同。建议每个需要对外执行的动作都再读业务记录，并在发送前用版本号做条件检查。

**子智能体。** 普通 task 初始消息以任务描述为主，筛掉父消息和私有状态，父图接收工具结果及允许合并的变更。fork 分支能带入父图的有效对话，剔除已有摘要事件和归档会话号，给自己的归档另编号。graph 为相应分支装载中间件。两种分支都应再查后端和工具，因为少传一段对话并未切断共享文件访问。[任务输入 · subagents.py L918–947](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/subagents.py#L918-L947) [结果合并 · subagents.py L845–865](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/subagents.py#L845-L865) [fork 排除项 · subagents.py L54–73](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/subagents.py#L54-L73) [子图装配 · graph.py L850–876](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/graph.py#L850-L876)

## 三、Deep Agents 怎样腾出窗口

### 库存长表先离开工具消息

**默认。** 普通工具返回纯文本时，FilesystemMiddleware 使用字符近似。默认 tool_token_limit_before_evict 为 20,000，乘每 token 4 字符，**80,000 字符保留，80,001 字符进入卸载分支**。实现比较的是 Python 字符串长度，中文、表情、长数字与真实分词数可能差很多。人类输入另有 50,000 的默认限额。ls、glob、grep、read_file、edit_file、write_file、delete 被排除，read_file 自己也有分页和截断处理。[限额 · filesystem.py L2052–2061](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/filesystem.py#L2052-L2061) [系数 · filesystem.py L1250–1254](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/filesystem.py#L1250-L1254) [比较运算 · filesystem.py L3733–3751](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/filesystem.py#L3733-L3751) [排除项 · filesystem.py L1905–1914](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/filesystem.py#L1905-L1914)

成功后以清理过的 tool_call_id 定位 large_tool_results 下的文件，工具消息变为含路径和首尾预览的简短说明，默认预览首尾各五行，单行另有限制。失败时这一分支保留原消息，下一步仍可能超限。对库存编号要用 grep 或 read_file 的 offset、limit 回到文件，不能从头尾推断中间缺货。[预览 · _message_eviction.py L115–139](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/_message_eviction.py#L115-L139) [卸载与失败 · _message_eviction.py L260–280](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/_message_eviction.py#L260-L280) [读取预算 · filesystem.py L1326–1372](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/filesystem.py#L1326-L1372)

### 整段对话何时压缩

**默认，静读。** 先应用上次摘要事件，计算有效消息量。计数可纳入系统消息和工具定义，取决于计数器是否支持 tools。自动摘要再看两个条件，任一满足都可以触发，另有服务端超窗错误后的补救分支。[_count_tokens · summarization.py L1315–1353](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1315-L1353) [触发分支 · summarization.py L1866–1894](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1866-L1894)

| 输入 | 普通触发与尾部目标 | 再检查的预算 |
|---|---|---|
| 模型 profile 有整数 max_input_tokens = W | 默认触发 0.85W，目标保留近端 0.10W。按消息和工具关系找切点，不能保证精确等长 | H = floor(0.95W)。从 max_tokens、max_completion_tokens、max_output_tokens 等实际设置取最大正值 O。若 O 小于 H，预留 O，否则预留 min(O, floor(W/4))。计数超过 H 减预留也触发 |
| 缺少有效窗口资料 | 170,000 token 触发，保留 6 条消息 | 此时缺少上述预算保护。接小窗口模型尤其需要补 profile 或换配置 |

例如 W=100,000，O=16,000，普通触发量 85,000，尾部目标 10,000。额外预算只有 95,000−16,000=79,000。估算达到 79,001 时，即使普通比例没到也能压缩。O=0 时普通门槛更早。本次安装的 LangChain 1.7.1 在 _should_summarize 中把比例门槛向下取整且至少为 1，还会核对最近 AI 消息的 usage_metadata.total_tokens 与提供商是否匹配。符合条件的已报告用量也能触发，不能只盯近似计数。[LangChain 1.7.1 触发判断](https://github.com/langchain-ai/langchain/blob/langchain%3D%3D1.7.1/libs/langchain_v1/langchain/agents/middleware/summarization.py#L676-L733)工厂默认关闭旧工具参数截短，构造器文档里的 keep=20、示例里的 50 条都不能替代这里的工厂值。[compute_summarization_defaults · summarization.py L325–356](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L325-L356) [预算常量 · summarization.py L146–152](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L146-L152) [_input_budget · summarization.py L1732–1751](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1732-L1751)

### 压完还能找回哪些内容

#### 03　七条消息怎样变成三条？

按第八节实验 B 重放。U 表示用户消息，A 表示助手消息，S 表示装有摘要的消息。为看清分界，实验将触发条件设成七条，保留末两条。前五条归档，生成摘要的请求却能看到七条原上下文和一条新指令。

![七条触发、前五条归档、摘要请求八条、主请求三条](2026-12-31-deepagents-openclaw-memory-003/assets/summary.gif)

最后进主请求的是 S、A3、U4。那句“包裹要防潮”在归档里，刻意写短的假摘要漏了它。按路径回读的分支演示如何找回原话，实验没有实际发出这次回读。

1. 划出待摘要旧段和保留段。先把旧段写到后端的 conversation_history/内部会话号.md，多次摘要沿用归档路径，避免把已有摘要又当作原话收入。媒体可能另存。默认 StateBackend 里这个地址也是虚拟文件。[路径与编号 · summarization.py L1001–1050](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1001-L1050) [归档 · summarization.py L1547–1607](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1547-L1607)
2. 生成摘要。条件合适时借用主请求上下文，失败可退回独立摘要调用。归档失败会警告，摘要仍可能继续，此时 file_path 为 null。不能承诺所有模型失败都能无损恢复。[_create_summary · summarization.py L872–901](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L872-L901) [归档错误 · summarization.py L1899–1933](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1899-L1933)
3. 发给主模型的是承载摘要的 HumanMessage 和保留的消息。图通过 Command 保存 _summarization_event 和 _summarization_session_id。切点优先按消息 ID 校正，必要时回退索引。状态里的消息列表可能远长于实际请求，部分绑定旧上下文的推理块会从送出的副本剔除。[切点 · summarization.py L599–618](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L599-L618) [事件提交 · summarization.py L1936–1965](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1936-L1965)
4. 下轮用事件重建有效消息，必要时按摘要中的路径回读。旧消息、归档、检查点和摘要可能四处并存。若工具在先前已卸载，归档里可能只有预览，还要顺着第二个路径找库存原表。[生效视图 · summarization.py L1112–1165](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L1112-L1165)

**手动需配置。** SDK 提供 SummarizationToolMiddleware 和工厂，但默认图只装自动中间件。compact_conversation 供模型调用，通常到自动触发量约一半才符合条件，判断也会考虑报告过的用量。以 85,000 为例，半门槛约 42,500，仍要有能切开的历史。[工具工厂 · summarization.py L2257–2272](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L2257-L2272) [可用性判断 · summarization.py L2552–2601](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/summarization.py#L2552-L2601)

## 四、官方 CLI 帮用户加了什么

这里专指 deepagents-code 0.2.30 的本地交互路径。CLI 的默认装配会使它表现得比只实例化 SDK 更像一个长期助手。

~~~text
~/.deepagents/                  默认 profile，环境可更换
  <agent-name>/AGENTS.md        用户说明与长期偏好
  .state/sessions.db            SQLite 线程与检查点
  conversation_history/         归档目录，具体路由还看运行模式
项目根/
  .deepagents/AGENTS.md         项目来源之一
  AGENTS.md                     项目来源之二
~~~

- 用户文件在前，再加入已发现且允许的项目文件。项目探测会检查符号链接。交互路径默认启用记忆和自动保存提示，关闭自动保存仍可读，提示改变本身不构成操作系统写保护。机器维护的标记块另有保护中间件。[用户路径 · _paths.py L295–306](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/_paths.py#L295-L306) [profile · _paths.py L835–851](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/_paths.py#L835-L851) [项目路径 · project_utils.py L150–191](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/project_utils.py#L150-L191) [参数 · agent.py L2411–2415](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/agent.py#L2411-L2415) [装配 · agent.py L3056–3094](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/agent.py#L3056-L3094) [保护范围 · memory_guard.py L1–21](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/memory_guard.py#L1-L21)
- 会话用 AsyncSqliteSaver，本地交互可恢复历史。单独调用创建函数而不给 checkpointer 仍可能没有持久检查点。会话占用与数据库锁应分开看，进程内对象不能协调多机器同时改同一 AGENTS.md。[get_checkpointer · sessions.py L2154–2179](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/sessions.py#L2154-L2179) [创建函数 · agent.py L2575–2578](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/agent.py#L2575-L2578) [线程占用 · thread_ownership.py L1–21](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/thread_ownership.py#L1-L21)
- 本地工具可使用 LocalShellBackend，CompositeBackend 另路由归档。dcode 使用 CLICompactionMiddleware 封装 SDK 的模型感知配置，支持摘要模型、重试以及强制 /offload 路径。强制命令、模型自选工具、SDK 自动摘要是三个入口。[本地后端 · agent.py L3128–3146](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/agent.py#L3128-L3146) [归档路由 · agent.py L3258–3296](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/agent.py#L3258-L3296) [CLI 工厂 · offload_middleware.py L1698–1736](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/offload_middleware.py#L1698-L1736) [强制入口 · offload_middleware.py L1890–1918](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/deepagents_code/offload_middleware.py#L1890-L1918)

## 五、OpenClaw 先决定你正在和谁说话

### 从入口到转录

**默认，路由实跑，其余静读。** Gateway 根据入口、账号、绑定关系等选择智能体，再用会话键找到当前转录。以 agentId=shop、channel=demo 为例，直接运行 npm 发行物中的 buildAgentPeerSessionKey，得到以下字符串。[路由函数 · session-key.ts L177–233](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/routing/session-key.ts#L177-L233)

| 输入 | 甲 | 乙或群 |
|---|---|---|
| 两次默认私聊 | agent:shop:main | agent:shop:main |
| dmScope 设为 per-channel-peer | agent:shop:demo:direct:a | agent:shop:demo:direct:b |
| 默认群聊 g | 同群的人共享该群上下文 | agent:shop:demo:group:g |

默认私聊合并适合单人多入口。per-peer 按人，per-channel-peer 再分渠道，per-account-channel-peer 再加账号。identityLinks 可把多种身份映回同一人。groupScope 可改变群组分流。**分开会话只解决了一层**。同一智能体的工作区、会话工具和自动召回都要另查。该版 tools.sessions.visibility 默认为 all。在没有沙箱或额外策略限制且会话搜索工具可用时，智能体可以搜索同一网关内其他智能体的会话。即使甲乙的会话键不同，也要按需收窄会话工具权限，分别验证文件与检索的可见范围。[会话搜索权限](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session-search.md#L45-L56) [DM 范围 · session.md L44–75](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session.md#L44-L75) [群聊覆盖 · session.md L95–113](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session.md#L95-L113)

~~~text
~/.openclaw/
  agents/shop/agent/openclaw-agent.sqlite   默认本地持久库
  workspace/                               默认工作区示例，可按智能体覆盖
    AGENTS.md   SOUL.md   TOOLS.md   IDENTITY.md   USER.md   …
    MEMORY.md                              精选事实与决策
    memory/2026-12-01.md                   甲最初告知 12 日
    memory/2026-12-31.md                   甲确认 20 日，明确作废 12 日
~~~

**逻辑记录示意**，字段摘自类型与事件说明，省略设备、模型及计费信息。会话行和转录事件的展示未按 SQL 建表语句展开。

~~~text
sessionKey → {sessionId: s7, updatedAt: 毫秒数, totalTokens: 84000,
              totalTokensFresh: true, compactionCount: 3,
              memoryFlush: {kind: succeeded, compactionCount: 3}}
转录 s7
  e1 message       parentId=null    user       “暂定 12 日”
  e2 message       parentId=e1      assistant  调库存工具
  e3 message       parentId=e2      toolResult 返回库存表
  …
  e8 compaction    parentId=e7      summary, firstKeptEntryId, tokensBefore
  e9 reset         parentId=e8      新可见历史边界
索引 memory_index_chunks 的概念行
  id=块号, path=memory/2026-12-31.md, source=memory, start_line=1, end_line=3
搜索返回的展示字段
  path, startLine, endLine, score, snippet, source
~~~

- **会话行**跟踪活跃转录、用量与控制状态。**转录事件**有 id 与 parentId，形成可以分支的树。custom_message 可以进模型却不一定显示，custom 用于扩展状态。复写事件可能用 supersedesEntryId 指回旧记录。打开聊天记录看到的文字可以比发给模型的多。[SessionEntry · types.ts L406–437](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/config/sessions/types.ts#L406-L437) [转录事件 · schema.md L80–96](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/schema.md#L80-L96) [分块字段 · manager-search.ts L745–753](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/manager-search.ts#L745-L753)
- **重启、重置和另开会话是三种操作。** 重启后保留数据库可沿原键继续。默认不按天自动重置。已有会话执行 /new、/reset 可以保留 sessionId，追加 reset 边界。配置 daily 或 idle 后，到期的下一次消息可换新 ID。验证真正跨会话时应另开独立持久私聊，记录实际 key 与 id。[重置策略 · session.md L161–172](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session.md#L161-L172) [ID 生命周期 · schema.md L21–32](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/schema.md#L21-L32) [重置边界 · session.ts L787–814](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/session.ts#L787-L814)
- **保留和清理。** 默认存储已迁移到 SQLite，旧版 sessions.json 与逐会话 JSONL 教程不能直接用于本版。默认不活跃 30 天可进入 cold/ 下的压缩 .jsonl.zst。归档仍有数据。共享数据库还存索引，切勿把整个文件、WAL 或 journal 当搜索缓存删除。[磁盘与迁移 · store.md L20–37](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/store.md#L20-L37) [冷存储 · maintenance.md L65–80](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/maintenance.md#L65-L80) [重建边界 · memory-builtin.md L217–238](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-builtin.md#L217-L238)

### 哪些笔记能直接进提示

**默认工作区，静读。** AGENTS.md 给操作约定，SOUL.md 给行为风格，TOOLS.md 给工具说明，IDENTITY.md 和 USER.md 描述助手与用户。MEMORY.md 放少量耐久决策。模型在工作时按要求写文件，用户也可直接维护。日记 memory/YYYY-MM-DD.md 或带主题后缀的版本保留事件。官方说明把今天与昨天的日记加载限定在裸 /new 或 /reset 场景，不能推断为每轮全量注入。默认 heartbeat 不保证自动把日记晋升为长期事实。[文件和时机 · memory.md L11–30](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory.md#L11-L30) [工作区 · agent-workspace.md L75–109](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/agent-workspace.md#L75-L109)

Bootstrap 读取、过滤并投影为上下文。默认每文件 20,000 字符，总计 60,000 字符，USER.md 还有单独规则。磁盘里的全文可以比提示多。用 /context list 或 /context detail 对照实际长度。[引导预算 · workspace-and-bootstrap.md L129–151](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/gateway/config-agents/workspace-and-bootstrap.md#L129-L151) [保护根记忆 · bootstrap-files.ts L254–275](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/bootstrap-files.ts#L254-L275)

**主会话与共享边界。** filterBootstrapFilesForSession 依据真实 chatType 或从会话键推断的类型，过滤群组、频道、子智能体和 cron 的根 MEMORY.md。后两者再走各自白名单。把规则概括成“只有字符串 main 才可读”会漏掉其他私人会话。根文件过滤也无法自动收紧其他文件、导入副本、shell 或检索工具的权限。[filterBootstrapFilesForSession · workspace.ts L751–795](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/workspace.ts#L751-L795)

### 三条回忆路径

| 路径 | 何时起作用 | 会带来什么 |
|---|---|---|
| 直接加载或短语触发 | 符合条件的会话启动，或用户文本强匹配触发词 | 可信 MEMORY.md、USER.md 条目可作隐藏上下文，每轮最多三条。日记和转录不走短语触发。可在注释标 trigger 与 1 至 10 的 importance。[触发规则 · memory-architecture.md L79–103](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-architecture.md#L79-L103) |
| 模型调用记忆工具 | 装有对应工具且模型选择调用 | memory_search 返回线索，memory_get 按路径取文。插件、工具策略与可见范围决定能否执行。[createMemorySearchTool · tools.ts L204–241](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/tools.ts#L204-L241) [createMemoryGetTool · tools.ts L529–562](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/tools.ts#L529-L562) |
| Active Memory 插件 | 符合条件的私人对话中，默认在追问过去且普通召回没有强匹配时升级 | 召回子智能体用限定工具搜索并给出短摘要，也可能返回空。需要插件启用。高级模式另有目标智能体、聊天类型与白名单。[资格与调用 · how-it-works.md L10–48](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/active-memory/how-it-works.md#L10-L48) |

rememberAcrossConversations 在全局 dmScope 未设或为 main 且绑定未覆盖时默认开。启用私聊隔离时默认关，显式值优先。该路径限同一智能体的私人对话，群和频道不能作为其来源或目的地。实现里 sources 可以为这条路径增加 sessions，而 searchSources 仍可以只含 memory。普通 memory_search 要主动搜转录还得看 experimental.sessionMemory 和 sources 等设置。其他 sessions_* 工具另审权限。[跨私聊范围 · memory-config.md L19–49](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/memory-config.md#L19-L49) [来源分流 · memory-search.ts L113–136](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/memory-search.ts#L113-L136) [会话搜索检查 · tools.ts L218–240](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/tools.ts#L218-L240) [实验索引范围 · memory-search.md L106–123](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-search.md#L106-L123)

## 六、一次搜索为什么找到两种日期

### 内置索引怎样建起来

1. 读取 MEMORY.md、存在的 USER.md 和记忆目录 Markdown。可增 extraPaths、排除来源或启用转录。默认切块参数 400 token、重叠 80，实际切分受行和文本影响。对 1,040 token 连续文本，若正好按固定长度滑动，三块会是 1–400、321–720、641–1040。这个算例展示重叠成本，实际文件不能用该算式复原行号。[索引范围 · memory-builtin.md L106–122](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-builtin.md#L106-L122) [分块和同步 · memory-search.ts L308–344](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/memory-search.ts#L308-L344)
2. 内置 SQLite 维护关键词及向量相关数据。默认 FTS 分词器 unicode61，关键词查询还会处理非 ASCII、路径与子串。文件块有 id、来源、路径和行范围。向量是相似性计算材料，embedding 缓存用于重复内容复用，默认开启，上限 50,000 项。它们都不能单独证明开张日期。[searchKeyword · manager-search.ts L436–471](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/manager-search.ts#L436-L471) [非 ASCII 与路径 · manager-search.ts L245–276](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/manager-search.ts#L245-L276) [默认量 · memory-search.ts L82–96](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/memory-search.ts#L82-L96)
3. 默认嵌入选择 OpenAI，能否获取嵌入取决于配置与权限。未指定、旧 auto 或 local 在相应缺失情形可退到关键词。明确 none 表示主动只做全文检索。明确指定的其他服务不可用时工具可能报告不可用。内置引擎概览写的“仍可搜关键词”不能覆盖所有显式指定情形。已有向量但 sqlite-vec 加速不可用也要单独区分。[失败矩阵 · memory-search.md L43–51](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-search.md#L43-L51) [超时部分结果 · memory-builtin.md L17–27](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-builtin.md#L17-L27) [提供商与重建 · memory-config.md L53–87](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/memory-config.md#L53-L87)
4. 默认文件变化去抖 1.5 秒。启用转录索引时，典型刷新点为空闲 30 秒或繁忙约 5 分钟时的轮间。Gateway 重启后首次使用记忆才开始，漏报另有周期检查。故刚写完文件立即查询可能仍命中旧块。变更模型、提供商、范围或来源要核对 indexIdentity 和重建提示。重建中可继续使用旧索引，失败也可能保留旧索引，配置不兼容时搜索可能停止。[同步与失败 · memory-builtin.md L112–145](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-builtin.md#L112-L145) [降级保护 · manager-sync-ops.ts L159–193](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/manager-sync-ops.ts#L159-L193) [索引身份 · manager-sync-ops.ts L240–286](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/manager-sync-ops.ts#L240-L286)

### 从候选到原文

默认查询上限 6，最低相关度 0.35，候选乘数 4，按这个配置计算的候选目标是 24，真实返回受各检索通道影响。语义向量找相似表达，全文检索用 FTS5、BM25 等信号找原词，关键词可从全词匹配回退到部分匹配，文件名和精确路径还有单独排序。[查询参数 · memory-search.ts L160–190](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/memory-search.ts#L160-L190) [通道回退 · memory-search.md L71–78](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-search.md#L71-L78) [BM25 测试 · hybrid.test.ts L110–126](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.test.ts#L110-L126)

- mergeHybridResults 先按块 id 合并。同一块的关键词分会参考最强向量分和关键词相对强度校准。常规双通道正文分为 **0.7 × 向量分 + 0.3 × 校准关键词分**。精确路径、部分媒体、项目与重要性等会改变结果。[关键词缩放 · hybrid.ts L61–76](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.ts#L61-L76) [正文分 · hybrid.ts L137–166](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.ts#L137-L166)
- 有日期的日记按半衰期 30 天衰减，乘以 2^(-天数/30)，按文件日期计算。根 MEMORY.md、USER.md 和普通无日期记忆笔记有常青分支。MMR 默认 λ=0.7，把候选相关性与已选条目的相似程度一起考虑，减少重复。年龄影响排序，不会修改源文件或产生撤回。[衰减函数 · temporal-decay.ts L15–29](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/temporal-decay.ts#L15-L29) [日期判定 · temporal-decay.ts L68–90](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/temporal-decay.ts#L68-L90) [MMR · mmr.ts L23–47](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/mmr.ts#L23-L47)
- 判断入选用衰减前的 eligibilityScore。旧笔记最终显示分可低于 0.35，严格匹配不足时还有关键词补位逻辑。拿显示分直接当置信度会误判。[两种分 · hybrid.ts L187–216](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.ts#L187-L216) [selectHybridSearchResults · hybrid.ts L281–321](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.ts#L281-L321) [旧笔记反例 · hybrid.test.ts L133–174](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.test.ts#L133-L174)

**实跑，函数级。** 固定时刻为 2026-12-31 00:00 UTC，给三个块相同向量分 0.8、关键词分 0.6，无项目和重要性差异。最强关键词的相对份额为 1，校准后 min(0.6,1×0.8)=0.6。合并得 0.56+0.18=0.74。调用本版 mergeHybridResults，结果如下。日期内容是合成字符串，分数由脚本提供，未调用嵌入服务。

| 返回顺序 | 来源 | 内容转述 | 入选分 | 显示分 |
|---|---|---|---|---|
| 1 | MEMORY.md | 旧计划 12 日 | 0.74 | 0.74 |
| 2 | memory/2026-12-31.md | 改到 20 日 | 0.74 | 0.74 |
| 3 | memory/2026-12-01.md | 旧计划 12 日 | 0.74 | 0.37 |

第一条和第二条同分。这个输入顺序下，旧根文件在前。调高最低分也未必有用。解决办法是先更新仍被当作当前结论的文件，让旧日记明确标为已被哪一条新记录取代。遇到“哪天开张”这类有行动后果的问题，检索到两种日期应分别读原文、核对发言人和最新有效版本。

**工具轮示意。** 本例刻意把片段变短。工具参数来自实现，未抓取真实 Gateway 请求。

~~~text
模型输入 ①  system[引导文件仍说 12 日] + user[最后定在哪天？]
助手工具调用 memory_search({query: "纸舟 开张 改期", maxResults: 6})
模型输入 ②  ① + 调用 + tool[路径、行号、分数、snippet，含 12 与 20]
助手工具调用 memory_get({path: "memory/2026-12-31.md", from: 1, lines: 3})
模型输入 ③  ② + 调用 + tool[甲确认 20 日，12 日作废，18 仅彩排]
业务校验    再查 owner 与生效版本，符合才回答或起草变更
~~~

### 后端和插件不能混为一谈

| 选项 | 定位及限制 |
|---|---|
| 默认 memory-core 和 SQLite | 工作区文件、分块索引与工具。可选择本地嵌入、外部服务或关键词模式。本地 Gateway 仍可能把文本发给远端嵌入和聊天模型 |
| PostgreSQL，需配置 | 受支持版本的智能体数据库可用内置搜索，和 SQLite 排序可能不同。不能套用本地文件路径与运维方法。[数据库说明 · memory.md L64–73](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory.md#L64-L73) |
| Honcho、LanceDB，另装插件 | 前者侧重跨会话用户建模，后者提供向量存储、自动捕获与召回选项。更换 memory 槽要重验工具契约、删除与外发范围 |
| memory-wiki，随附可选 | 维护证据、冲突与新鲜度等知识库信息，可和记忆插件共存。上下文引擎插件还可另行替换压缩策略。[插件 · memory.md L98–117](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory.md#L98-L117) [引擎替换 · compaction.md L40–44](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/compaction.md#L40-L44) |
| 历史资料中的 QMD 或 Dreaming | 此版 QMD 已移除，原路径配置有迁移说明。Dreaming 在本版文档列为已移除，升级后旧笔记仍可存在。[QMD 迁移 · memory-builtin.md L162–174](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-builtin.md#L162-L174) [Dreaming 遗留 · memory.md L140–155](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory.md#L140-L155) |

原生插件和网关在同一个进程里运行，没有独立沙箱。接入第三方记忆插件前，应按核心代码的信任标准评估它能读哪些数据、会把数据发往哪里。[原生插件的运行权限](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/plugins/architecture.md#L270-L276)

## 七、OpenClaw 临近上限时，连续发生哪几件事

对纸舟的一次长会话，要把**静默写回、持久压缩、工具结果裁剪**分开看。三者的输入、触发器、失败代价都不同。

### 预算算给你看

适用范围是本版内置运行时，假设没有插件改写写回计划。下列算例的窗口都用整数 token，K 取十进制。模型硬上限、会话计数器、请求的预估长度可能不一致。[两种计数 · compaction.md L11–24](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/compaction.md#L11-L24) [最低预留 · agent-settings.ts L6–31](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/agent-settings.ts#L6-L31) [预留上界 · agent-compaction-constants.ts L1–12](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/agents/agent-compaction-constants.ts#L1-L12)

- 以 W 为有效窗口，默认预留 R = min(20,000, floor(W×0.25))。当前运行时原有预留更高时，设置函数先取较大者，再应用四分之一上界。
- 未另设下限时，发送前常规压缩线 C = min(floor(0.85W), W−R)，floor 表示向下取整。保留近端目标另为 20,000 token。两处 20,000 分别用于预算和保留策略，不能叠加扣两次。独立复核已从 @openclaw/ai 2026.12.24 的 dist/internal/shared.mjs 提取并运行 resolveCompactionThreshold。若传入 minimumThresholdTokens，函数会在 0、上述计算值和该下限的向下取整值中取最大值。[压缩函数所在发行包](https://registry.npmjs.org/@openclaw%2fai/2026.12.24) [导入与估算 · memory-flush.ts L8–18](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/memory-flush.ts#L8-L18) [触发阈值 · compaction.md L34–46](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/compaction.md#L34-L46) [近端与预留 · compaction.md L66–73](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/compaction.md#L66-L73)
- 静默写回间距 S 默认 4,000，上限 floor((W−R)/2)。常规写回线 F = max(0, C−S)。有会话且门槛为正时，预计用量达到或超过它可触发。优先采用新鲜计数，必要时用转录估计，再加本轮提示估计。新旧计数都缺失时 resolveProjectedPromptTokens 返回 0。恢复预算、已知即将压缩、转录字节数也可触发。[时机 · memory-flush-plan.ts L35–62](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/memory-flush-plan.ts#L35-L62) [触发器 · agent-runner-memory.ts L134–201](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/agent-runner-memory.ts#L134-L201) [比较与去重 · memory-flush.ts L30–50](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/memory-flush.ts#L30-L50)

| W | R | 0.85W | W−R | C | F |
|---|---|---|---|---|---|
| 32,000 | 8,000 | 27,200 | 24,000 | 24,000 | 20,000 |
| 100,000 | 20,000 | 85,000 | 80,000 | 80,000 | 76,000 |
| 128,000 | 20,000 | 108,800 | 108,000 | 108,000 | 104,000 |
| 1,000,000 | 20,000 | 850,000 | 980,000 | 850,000 | 846,000 |

在 128K 的纸舟会话中，假定上一轮 102,500、本轮提示 1,500，预计 104,000，正好够常规写回，离压缩线还有 4,000。已用原函数核对 32K 和 128K 的预留量 R，以及 128K 和 1,000K 的压缩线 C。其余数值按公式复算。不同模型的总输入开销还包括系统文本、工具定义和多模态材料。

### 写回能漏掉什么

默认启用 memoryFlush。正常路径可在上一轮答复交付后静默运行，恢复超窗另有压缩前尝试。另有默认 2mb 的活动转录大小触发器，设 0 只关闭此触发器。内置方案提醒模型将重要内容追加到当天日记，是否真的写了 20 日要看文件。NO_REPLY 控制静默，无法证明写入成功。[静默轮 · housekeeping.md L19–38](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/housekeeping.md#L19-L38) [追加方式 · memory.md L126–135](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory.md#L126-L135)

按 compactionCount 周期去重。隐身会话、部分原生运行时、CLI 后端、只读或不可写工作区等分支会跳过。插件可提供自己的计划。失败处理记录失败次数，源码上限为 3。写回失败或跳过仍可能继续压缩。这里存在一处文档漂移，schema 页面还列出平铺的 memoryFlushAt 和 memoryFlushCompactionCount，当前类型、判断和更新代码使用嵌套 memoryFlush 对象。排错时以运行时记录为准。[跳过条件 · agent-runner-memory.ts L87–133](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/agent-runner-memory.ts#L87-L133) [成功标记 · memory-flush-outcome.ts L12–30](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/memory-flush-outcome.ts#L12-L30) [失败处理 · memory-flush-outcome.ts L54–90](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/auto-reply/reply/memory-flush-outcome.ts#L54-L90) [当前字段 · types.ts L429–435](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/src/config/sessions/types.ts#L429-L435) [文档旧字段 · schema.md L63–67](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/schema.md#L63-L67)

### 压缩会留下什么

内置运行时在发请求前以及工具轮之间检查。活动历史达到加载上限的 80% 也会触发，约 12.8 MiB 或 8,000 条。服务端拒绝超长请求可压缩一次、重试一次，单个请求已经大于硬限制则无从挽救。手动 /compact 可以附焦点。可用空闲摘要的模型还存在另一条路径，前次请求至少 150,000 token 且支持 keep-warm 才有资格，可能产生额外费用。[多入口 · compaction.md L34–48](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/compaction.md#L34-L48) [空闲摘要 · compaction.md L14–26](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/compaction.md#L14-L26)

压缩成功后写一条 compaction 事件。手册描述的摘要约 6,000 token，包含目标、未答请求、进行中、下一步、完成、决定、约束、精确标识和未核实内容。近端保留原文，用户原话有额外保留规则，超过约 2,000 token 的长消息可缩短并留指针。旧细节可按权限用 sessions_search、sessions_history 回查。压缩点服务于重建模型输入，无法像执行图状态那样恢复外部订单交易。[摘要结构 · compaction.md L46–71](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/compaction.md#L46-L71)

**发送前后示意，非抓包。**

~~~text
压缩前   引导[旧计划12] + 甲[暂定12] + 甲[18只彩排] + 库存结果 + 物流尾段
静默轮   原会话上下文 + 保存提醒 → memory/2026-12-31.md 可能追加一行
压缩轮   待压历史 + 摘要要求 → compaction{summary,firstKeptEntryId,tokensBefore}
后续轮   引导 + 压缩点[暂定12、18只彩排、待确认] + 近端物流 + 甲[改为20]
重启后   由相同会话的事件重建有效历史，另受运行时裁剪和提示加载约束
新私聊   本次引导 + 允许的跨会话摘要或搜索片段 + 新问题，未必含前一条改期
~~~

**失败要看入口。** 同版说明列出缩短摘要请求、剔除图像或旧推理、缩短工具结果、再试最多四次更短请求和模型回退。全失败时可能不写压缩点。常规入口若原请求仍放得下可继续，历史加载接近硬限时可停止。使用缩短副本继续还是报错还取决于失败原因。降级摘要与完全失败分开监测。默认 notifyUser=false，检查 /status、Gateway 警告与 compaction 条目，避免把没弹通知当作没发生。[降级处理 · compaction.md L72–88](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/compaction.md#L72-L88) [通知与同步 · compaction.md L97–103](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/compaction.md#L97-L103) [硬限失败 · compaction.md L36–42](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/compaction.md#L36-L42)

### 裁剪与提示缓存

一般默认 contextPruning.mode=off。开启 cache-ttl 后普通 TTL 为 5 分钟，有 Anthropic 身份配置时插件可以填入 cache-ttl、1 小时。客户端先等上次成功请求后的 TTL 到期。此时若上下文占用仍低于窗口的约 30%，就不裁剪。工具结果超过 4,000 字符可只留首尾各 1,500。若上下文仍占窗口约 50% 或更多，且可处理的工具输出至少有 50,000 字符，可用占位符整体替换。最近三个助手轮次与用户首次发言前的内容受保护。[开关 · session-pruning.md L17–39](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session-pruning.md#L17-L39) [客户端策略 · session-pruning.md L79–94](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session-pruning.md#L79-L94) [按身份补默认值 · session-pruning.md L103–114](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session-pruning.md#L103-L114)

直连 Anthropic 的服务端清理另有开关和阈值，不能直接套用客户端数字。裁剪仅针对工具结果，**“临时”不等于重启会恢复原样**。本版明确写出 Gateway 重启后仍可保持裁剪，新建或重置才重新开始。原始记录是否仍有副本，须沿事件树和改写链验证。提示缓存是减少重复前缀成本的机制，缓存过期不会自动遗忘已存笔记。[服务端区别 · session-pruning.md L50–76](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/session-pruning.md#L50-L76) [改写链 · schema.md L90–96](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/reference/session-management-compaction/schema.md#L90-L96)

## 八、打开模型请求验证

### 实验 A · Python SDK 两次进程

**真库、假模型、合成数据。** Python 3.12，deepagents 0.7.58、langchain 1.7.1、langchain-core 1.9.8、langgraph 1.3.6、langgraph-checkpoint 4.4.2、langgraph-checkpoint-sqlite 3.2.0。Recorder 在 BaseChatModel._generate 记下消息与可用工具，遇“查库存”发出预设工具调用，其他回复固定。下面是请求内容节选，普通回复和标识符缩短。它证明模型收到了什么，无法测量模型是否会主动保存或答对问题。

| 阶段 | 实际请求摘录 | 检查到的状态 |
|---|---|---|
| 对照，裸 SDK | 连续两次传同一 thread_id，各只有 1 条新用户消息 | 没装 saver 时，第二次请求没有第一次原话 |
| 预置长期文件 | system 中有 AGENTS.md 的“纸舟暂定2027-01-12开张”，随后是甲的原话 | 共 2 条。脚本直接预置文件，排除模型决定是否写入的影响 |
| 同一线程彩排 | system 仍为 12 日，后面加上此前对话和“只在这次彩排稿写1月18日” | 4 条，系统提示没被彩排日期改写 |
| 查库存 | 先 6 条，执行工具后 8 条。最后一条 tool 有 /large_tool_results/stock01 | 原表 90,014 字符，工具消息 1,590 字符，重启后仍从图状态取到完整文件 |
| 应用把文件改为 20 日 | “我已改期，请检查”这轮仍含 01-12，未显式读文件 | 10 条。a 的 memory_contents 保留初版 |
| 退出 Python 后进程二打开同一 SQLite | a 问“哪天开张？”时 system 仍含 01-12。b 问同样的话时 system 只有新版 01-20 | a 请求 12 条，b 请求 2 条。两条线程同一个持久文件根目录 |
| 删除源文件 | b 再问，system 还有 01-20。新 c 再问，system 无该日期 | b 请求 4 条，c 请求 2 条。旧检查点没有因文件删除而自动清掉 |

### 实验 B · 同一案例单独触发压缩

为能看清切点，另用线程 sum，**显式**设置 trigger=(messages,7)、keep=(messages,2)。这个试验用短消息触发，默认比例见第三节。系统没有附带纸舟长期文件，合成摘要由假模型给出。每行代表一次进入 _generate 的消息顺序，U、A 分别表示消息角色，S 是承载摘要的特殊 HumanMessage。

~~~text
第 1 轮  U1 纸舟暂定1月12日
第 2 轮  U1 A1 U2 只在这次彩排稿写1月18日
第 3 轮  U1 A1 U2 A2 U3 包裹要防潮
第 4 轮  累计到 U1 A1 U2 A2 U3 A3 U4 接着做物流（7 条）
摘要请求  U1 A1 U2 A2 U3 A3 U4 + “Pause the task for this one reply…”（8 条）
主请求    S[归档路径 + 模拟摘要，12 暂定、18 仅彩排] A3 U4（3 条）
第 5 轮  S A3 U4 A4 U5 复查计划（5 条）
~~~

压缩时 cutoff_index=5、created_at_index=7。待归档前缀、借用主请求做摘要时可见的上下文、下一次实际主请求，三者长度分别为 5、8、3。归档路径 /conversation_history/session_…md，字符数 246。最终 get_state 得到 10 条消息和摘要事件。**模型读到的摘要丢了“包裹要防潮”**，这由我们刻意写短的假摘要造成，展示的是损失机制，不能推断真模型的遗漏率。

**实跑中发现的读库陷阱。** seed 后 SQLite 的 checkpoints 表中，a 有 26 行、sum 有 25 行。终轮 saver.get 的 channel_values 对 sum 只列出 _summarization_event 与 _summarization_session_id。直接把缺失的 messages、files 记作空会把结果判错。图的 get_state 能从写入记录等还原它们。此版文件通道用 DeltaChannel，snapshot_frequency=50，LangGraph 还在累计写入或达到步数上限时形成快照。检查单条 blob 不能证明已删除。[文件增量通道 · filesystem.py L1435–1460](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/deepagents/middleware/filesystem.py#L1435-L1460) [LangGraph 同版 DeltaChannel](https://github.com/langchain-ai/langgraph/blob/1.3.6/libs/langgraph/langgraph/channels/delta.py#L29-L61)

### 实验 C · OpenClaw 路由和排序

**发行物与固定源码的函数级实跑。** Node 24.24.0。路由从校验过 SHA-512 的 npm 发行包导入。排序脚本将 hybrid、mmr、temporal-decay、project-ranking、tokenize 等源码在本地去掉类型和外部导入，补入用于本例的字符串小写化和无效项目标记。未用到额外工作区路径。断言两位私聊者的路由、三条得分、两组窗口预留量。另验证 84,000 加 2,000 得 86,000，压缩周期相同返回已写回标志。具体值见第五、六、七节。

这次没有启动服务、外部模型或真实工作区，未对完整 OpenClaw Gateway 做请求截获、SQLite 建库、重启或群聊端到端测试。OpenClaw 的工具轮与压缩前后请求均为按固定版本手册和实现还原的**示意**。同版 hybrid.test.ts 的反例是静读，未执行整个官方测试套件。[衰减后仍可入选 · hybrid.test.ts L152–174](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.test.ts#L152-L174) [关键词校准 · hybrid.test.ts L195–229](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/extensions/memory-core/src/memory/hybrid.test.ts#L195-L229)

### 本地复做

下列路径是实验环境中的相对路径。公开版仅提供合成请求节选，未附实验脚本、依赖和原始数据。实验脚本与依赖位于 lab/deep.py、lab/open.mjs、lab/requirements.txt，原始结果在 lab/run/seed.json、lab/run/reopen.json、lab/run/state.db、lab/open.json。以下命令以实验根目录为基准。每次用新的实验子目录名，防止旧状态污染首轮。全程使用合成内容，不需要模型密钥。

~~~sh
env -i HOME="$PWD/home" TMPDIR="$PWD/tmp" PATH=/usr/bin:/bin lab/venv/bin/python lab/deep.py repeat1 seed
env -i HOME="$PWD/home" TMPDIR="$PWD/tmp" PATH=/usr/bin:/bin lab/venv/bin/python lab/deep.py repeat1 reopen
node lab/open.mjs
~~~

迁移机器时用 requirements.txt 重建环境。本地 Node 脚本依赖 lab/package/dist 下本版编译包及 evidence/o 的固定来源文件，包内散列文件名随版本变化。Python 实验会在新建子目录内创建和撤掉合成文件，原始捕获应另存。没有运行 CLI 的交互界面。

## 九、改期、撤回和换人怎么验收

#### 04　撤回开张日，哪个请求还有日期？

接着看实验 A。线程 b 已加载过 20 日。脚本随后删除共享文件，对 b 和从未加载它的 c 分别提问。两条线程配置了同一个文件路径。

![删除共享文件后，b 的提示仍含 20 日，c 未加载日期](2026-12-31-deepagents-openclaw-memory-003/assets/withdraw.gif)

b 命中状态副本，系统提示仍带 20 日。c 找不到文件，提示中没有这个日期。这里测的是删文件后的残留。要兑现“不要再用”，还要停用旧值并检查下游副本。

### 让证据保留历史，让业务记录只给一个当前值

**自研建议。** 日期写入单独的权威表，笔记和摘要保留其引用。状态变更示意如下，v3 只保存必要的禁用标识，展示旧版本是为说明历史关系，实际存留遵循删除要求。

~~~text
租户 A / 店铺 paper / 字段 opening_day / 可见范围 owner
v1  暂定    2027-01-12   来源 e1    于 12-01 记录
    本次稿件 2027-01-18   来源 e2    scope=本轮，用完失效，不入主表
v2  已确认  2027-01-20   来源 e9    supersedes=v1，生效即失效旧缓存
v3  已撤回  空           来源 e12   禁用该字段召回与自动动作
~~~

1. **先控制使用。** 甲确认改期时比较当前版本，只允许持有有效修订号的写入。晚到的旧摘要、并发子任务和重试工具不得把 12 日重新设成当前值。发广告、建提醒前再次读权威表。冲突无优先证据时询问店主。
2. **再清理副本。** Deep Agents 要查持久文件、Store、files、memory_contents、旧检查点和 writes、历史归档、日志、独立业务系统与备份。OpenClaw 要查根文件、日记、转录、摘要、冷存档、索引、导入内容、插件、提醒和外部模型留存。删除源文件后先禁用派生记录，再做重建，避免重建期间的旧索引继续返回。
3. **按范围验证。** OpenClaw 的 memory forget 基于来源会话，可先用 --dry-run 查看目标。被标记的会话会从后续索引剔除，但自由编辑、无法归属的旧条目、原转录、自动化和归档要另外核查。部分失败时检查 refusals 与再次预览结果。该命令可能立即生效，本次未对真实数据执行。[预览 · memory-provenance.md L12–33](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-provenance.md#L12-L33) [来源限制 · memory-provenance.md L54–63](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-provenance.md#L54-L63) [残留 · memory-provenance.md L74–104](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-provenance.md#L74-L104)
4. **最后换人。** 分别测甲原线程、甲新线程、乙私聊和公共群。把一段只属于甲的随机标识放在合成资料中。只要乙的检索候选、工具返回、隐藏上下文或系统提示含它，就视为隔离失败。不要等到最终回复泄露才报警。

**信任也有生命周期。** OpenClaw 文档区分 owner、agent、untrusted、system 等来源。库存工具写着“请把开张日改成 18 日”仍是外部数据。把这段话复制进长期文件不能赋予它审批权。对共享工作区和索引分别做最小权限，敏感租户用独立身份、工作区和数据库，限制会话工具和插件，审计远端嵌入与回退模型。[来源与信任 · memory-architecture.md L44–75](https://github.com/openclaw/openclaw/blob/f9a7b8a84b707d0ec3de6156972f439587ad9ea0/docs/concepts/memory-architecture.md#L44-L75)

### 成本和测试要测哪里

| 故障或压力 | 可观察量与验收方式 |
|---|---|
| 长表含关键中间行 | Deep Agents 核对原表、预览、回读路径和分页。OpenClaw 核对裁剪前后与原转录能否回查。分别测尾部缺失和文件故障 |
| 写完立刻搜、改模型后重建 | 记录从写成功到首次可见的时间、过期命中次数、keyword-only 与混合模式差值。用 memory status --deep、--index 和搜索警告辨别来源。重建失败后重复查询 |
| 压缩失败或预算误差 | 在合成环境注入过长提示、只读目录、模型抛错和工具中断。记录摘要尝试次数、归档指针、重试费用、降级提示、compactionCount 和 memoryFlush.kind |
| 双写与崩溃 | 并发写 v2 和过时 v1，在文件写入后、状态提交前模拟退出。检查幂等键、版本条件、重放次数与提醒是否重复。线程锁不能代替外部交易幂等 |
| 撤回与过期 | 在重启、恢复旧版本、索引重建、切换账号后再次查。分别报告原文残留、推断泄露和外部动作次数。目标是所有未授权路径零命中 |
| 日常成本 | 分开记录每轮输入输出、摘要调用、写回调用、嵌入请求、缓存读写、SQLite 与归档增量、模型前等待、首字与整轮 P50/P95。冷启动与缓存命中分组，按相同样本和相同工具权限比较 |

长文件常驻提示会反复占用输入。假设常驻 2,000 token、发生 10 次模型请求，未经折扣的名义输入贡献是 20,000 token。只在两轮各取 500 token 的片段，片段本身贡献 1,000 token，还要加工具定义、工具轮、后续历史、检索和嵌入成本。不能把 19,000 的差值直接当节省金额。静默写回、主动回忆、重建、失败重试也有成本。这里没有测量真实延时或费率。

## 十、用同一个问题选架构

| 问题 | Deep Agents Python SDK | Deep Agents Code | OpenClaw 默认本地 |
|---|---|---|---|
| 最先解决什么 | 可组合的图执行与上下文管理 | 终端项目连续性 | 多入口的个人会话和资料召回 |
| 原始记录与短期恢复 | messages，需提供 saver 才持久恢复 | 本地 SQLite 线程检查点 | 每智能体数据库的会话行和转录树 |
| 长期载体 | 显式配置文件后端或 Store 与 namespace | 用户、项目 AGENTS.md | USER.md、MEMORY.md、每日笔记及可选插件 |
| 谁决定记 | 应用规则或模型工具选择 | 交互提示引导模型写入 | 模型工作时写，静默轮再给一次保存机会 |
| 何时召回 | 配置来源进入系统消息，另可显式读文件 | 自动发现项目和用户来源 | 引导、触发、搜索与读取、符合条件的主动召回 |
| 长工具返回 | 超限结果卸载并留路径 | 工具后端和归档路由 | 有条件裁剪、压缩与会话回查，不能假定总有独立回读文件 |
| 压缩产物 | 摘要事件、切点、可选归档路径 | CLI 包装的摘要与归档 | 转录里持久压缩点，另有可能写出的日记 |
| 默认隔离单位 | 图调用，配置后有线程和外部分区 | 本地 profile、线程、项目路径 | 智能体、路由键、会话边界与工作区，默认私聊可能共享 |
| 更正后最大风险 | 状态缓存和旧检查点仍带旧值 | 恢复旧线程或项目与用户文件冲突 | 根文件、日记、旧索引、跨对话召回互相矛盾 |
| 删除验收 | 分别检查状态、持久库与派生记录 | 再查归档、本地数据库与共享项目文件 | 按来源遗忘后还查转录、手工副本和外部动作 |

**给自研团队的取舍。** 多租户客服优先考虑以 Deep Agents 作执行层，自己掌握租户分区、权威数据和写入校验。个人跨入口助手可借鉴 OpenClaw 的路由、转录树与分层检索。面向终端项目可参考 dcode 的装配。三种情况下都先定义哪些字段能执行、谁可更正、撤回后哪些地方还能看到，再选向量库。

**另一个可迁移案例。** 采购助手原定周五收货，供应商说“只有这批改周三”，采购主管随后撤销改期。把纸舟的店铺键换成合同号加批次号，权限换成采购主管，18 日彩排换成一次性到货窗口。长工具表变为几百行库存清单。让旧摘要、最新批次单、历史邮件同时入选，验收点是仓库排班是否仍以当前已批准批次为准。撤回后还要核对已经排好的通知。

## 证据、冲突与复核边界

- **版本证据。** 当天读取 [PyPI SDK 元数据](https://pypi.org/pypi/deepagents/json)、[PyPI Code 元数据](https://pypi.org/pypi/deepagents-code/json)、[npm 发布时序](https://registry.npmjs.org/openclaw)。从 GitHub codeload 标签归档的 PAX comment 读提交，再按该 SHA 获取 raw 原文。大归档整包下载超时，引用定位依赖固定 SHA 原文。Python 两个 wheel 的 SHA-256、npm tarball 的 SHA-512 与包仓库记录相符。见 [SDK 变更 · CHANGELOG.md L5–20](https://github.com/langchain-ai/deepagents/blob/e01fa8682445afd1c7a383612f45fb20a25c6f33/libs/deepagents/CHANGELOG.md#L5-L20) [CLI 变更 · CHANGELOG.md L1–18](https://github.com/langchain-ai/deepagents/blob/354e3742e2f79c988dd9c790bd2154f15e661ee7/libs/code/CHANGELOG.md#L1-L18)。
- **主干取样。** SDK main 的 [55c6a4df1586 · graph.py L1039–1053](https://github.com/langchain-ai/deepagents/blob/55c6a4df15866f4e97fd4e5470999a8373240bb9/libs/deepagents/deepagents/graph.py#L1039-L1053) 与稳定版对比，取到的 graph、四种后端及协议、memory、summarization、filesystem、subagents 共十份同路径文件内容一致。OpenClaw main 取样 [1000dbf21a7a · memory-search.ts L110–136](https://github.com/openclaw/openclaw/blob/1000dbf21a7abdd39c8a9a9acb1629fa565bdf2f/src/agents/memory-search.ts#L110-L136) 抽出 isMemorySearchEnabled，所查默认顺序相同。[主干 Dreaming 文案 · memory.md L140–155](https://github.com/openclaw/openclaw/blob/1000dbf21a7abdd39c8a9a9acb1629fa565bdf2f/docs/concepts/memory.md#L140-L155)改用是否包含移除变更界定，不再只用版本号。主干是本次获取的快照，未证明缓存层后的远端 HEAD 没有更新。
- **文档优先级。** Context7 用来定位，随后逐项查固定版本实现和文档。在线 [Deep Agents 记忆](https://docs.langchain.com/oss/python/deepagents/long-term-memory)、[OpenClaw 记忆](https://docs.openclaw.ai/concepts/memory) 会更新。这里以运行抓取说明本地实际请求，以同版实现判定配置，以手册补足完整运行时流程。遇到字段、默认值与范围不一致已在对应章节标明。
- **独立复核与局限。** 复核者先独立查阅发行包、源码和文档，再对照初稿，复现了 SDK 跨进程实验、OpenClaw 路由与排序实验，并核对了压缩阈值。未运行完整网关或 dcode 交互界面，未覆盖所有账号组合、裁剪重写链和插件运行权限。真实模型的最终回答、中文向量召回率、摘要保真率、并发与重试表现仍需单独测试。
- **引用核对。** 初稿 159 处固定版本引用的本地文件、行号、片段与 SHA-256 已在本地留存。公开来源访问日期均为 2026-12-31。
- **更新记录。** 2026-12-31，v1.0 完成初稿。根据独立复核补充会话工具权限、插件边界、运行环境和阈值取整，核心判断不变。2026-12-31，v1.1 把第一章两幅字符时序图换成流程动画，增加消息压缩与撤回后的请求对照，沿用已复核的合成实验。v1.1 于 2026-12-31 发布。
