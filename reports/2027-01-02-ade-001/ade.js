const workflows = {remote:[{"name": "锁定订单", "active": [0], "labels": ["原账号 · 同一基线", "选择独立 worktree", "保留原失败用例", "仅限合成订单"], "totals": [0, 0, 0, 0], "detail": "桌面选 Agent/Model account。核对授权，主机保持在线，不使用平台积分。"}, {"name": "定位并修复", "active": [1], "labels": ["同一会话", "定位漏传并下传 percent", "等待执行许可", "待看结果"], "totals": [48, 47, 6, 12], "detail": "甲在桌面修掉漏传，原会话请求执行测试。未提交的改动仍在原主机。"}, {"name": "手机接手", "active": [0], "labels": ["甲 · 手机连原主机", "原工作树仍在", "请求待答", "核对会话与命令"], "totals": [48, 47, 6, 14], "detail": "假设切换设备用了两分钟。主机一旦休眠就无法连接，需恢复主机后再接手。仅查看不增加模型请求。"}, {"name": "只批准测试", "active": [2], "labels": ["甲 · 同一身份", "补丁不变", "只批准约定的回归命令", "不批准推送"], "totals": [48, 47, 6, 14], "detail": "手机确认是原会话和测试命令。这里假定批准动作本身没有发起模型推理。"}, {"name": "取回结果", "active": [2], "labels": ["甲 · 查看运行记录", "补丁已就绪", "回归与全套通过", "记录基线和日志"], "totals": [60, 90, 8, 21], "detail": "原会话处理测试和日志。检查 Usage 中的付款来源。这里采用自带授权，模型账单留在提供方。"}, {"name": "交给乙验收", "active": [3], "labels": ["乙 · 独立身份", "原补丁 SHA", "保留可复跑命令", "按基线审 Git 差异"], "totals": [60, 90, 8, 26], "detail": "乙只审补丁。若还要在会话里追问，先验证地区、角色、Share with members 和费用归属。额外问答另计。"}],
  serial: [
    {name:'给出复现', active:[0], labels:['固定基线。给出 1000→900 的期望','等待定位','等待补测','等待补丁'], totals:[0,0,0,0], detail:'人给出 bug、SHA 和验收范围。创建 worktree 属于 Git 操作，这里还没有模型请求。'},
    {name:'定位漏传', active:[1], labels:['一个会话收任务','读取 API、结算服务和失败场景','等待修复','等待补丁'], totals:[25,10,2,4], detail:'文件、工具结果和重复上下文进入输入。发现折扣字段在 API 层漏传。'},
    {name:'改代码', active:[1], labels:['沿用同一上下文','下传折扣百分比，保留结算校验','等待修复','等待补丁'], totals:[48,47,6,12], detail:'模型生成补丁与命令。相同前缀有机会走缓存读取费率。'},
    {name:'补并跑回归', active:[2], labels:['沿用已知根因','补丁就绪','补 10% 与边界断言，跑全套','等待测试结果'], totals:[60,90,8,19], detail:'同一会话写回归并读取精简日志。测试运行本身和把日志交回模型是不同操作。'},
    {name:'人工验收', active:[3], labels:['保存基线和提交标识','补丁就绪','回归和全套通过','逐文件看 diff，再核对 Git 基线'], totals:[60,90,8,24], detail:'假设合计 $0.218。人工看差异和复跑测试，这一步没有新增 AI 调用。'}
  ],
  parallel: [
    {name:'给出复现', active:[0], labels:['固定基线。给出 1000→900 的期望','等待定位','等待补测','等待补丁'], totals:[0,0,0,0], detail:'人给出同样的 bug 和 SHA。先定位依赖，再决定如何拆分。'},
    {name:'定位并派单', active:[0], labels:['根据漏传点划定文件范围','A 只改 API 和结算','B 只写端到端回归','等待交付'], totals:[30,15,3,4], detail:'两路各拿最小必要背景。派单和新会话常重复传入部分仓库上下文。'},
    {name:'两路并行', active:[1,2], labels:['同起点，分别检出','A 用 8 分钟修折扣下传','B 用 7 分钟补回归，对旧版预期失败','等待两路完成'], totals:[102,104,13,12], detail:'两路 token 相加。实际用时取较慢的一路，用 8 分钟而非 15 分钟。'},
    {name:'合补丁与汇总', active:[0,2], labels:['合入测试提交，重跑全套','修复提交可审','在统一分支验证转绿','收到基线、补丁和测试结果'], totals:[125,160,16,13], detail:'假设额外 1 分钟集成。协调模型和工具回传都进入计量。'},
    {name:'人工验收', active:[3], labels:['保存基线和两路交接记录','补丁就绪','回归和全套通过','人工确认集成差异'], totals:[125,160,16,18], detail:'假设合计 $0.442。相比顺序多 $0.224，用时少 6 分钟。这些差额取决于任务能否独立。'}
  ]
};
const byId = id => document.getElementById(id);
const lanes = ['owner','patch','test','review'].map(byId);
const numbers = ['fresh','cache','out','minutes'].map(byId);
let mode = 'serial';
let index = 0;
let timer = null;
function render() {
  const frames = workflows[mode];
  const frame = frames[index];
  byId('progress').replaceChildren(...frames.map((_,i)=>{const dot=document.createElement('i');dot.className=i<index?'past':i===index?'now':'';return dot;}));
  lanes.forEach((lane, position) => {
    lane.classList.toggle('active', frame.active.includes(position));
    lane.querySelector('small').textContent = frame.labels[position];
  });
  numbers.forEach((node, position) => {
    node.textContent = frame.totals[position] + (position === 3 ? ' 分钟' : 'k');
  });
  byId('step').textContent = (index + 1) + ' / ' + frames.length + ' · ' + frame.name;
  byId('detail').textContent = frame.detail;
  byId('prev').disabled = index === 0;
  byId('next').disabled = index === frames.length - 1;
  byId('play').textContent = timer ? '暂停' : '播放';
  byId('diagram').classList.toggle('paused', !timer);
  ['serial','parallel','remote'].forEach(id => byId(id).setAttribute('aria-pressed', String(mode === id)));
}
function stop() {
  window.clearInterval(timer);
  timer = null;
}
function play() {
  if (index === workflows[mode].length - 1) index = 0;
  timer = window.setInterval(() => {
    index += 1;
    if (index === workflows[mode].length - 1) stop();
    render();
  }, 3500);
}
byId('play').addEventListener('click', () => { if (timer) stop(); else play(); render(); });
byId('replay').addEventListener('click', () => { stop(); index = 0; play(); render(); });
byId('prev').addEventListener('click', () => { stop(); index -= 1; render(); });
byId('next').addEventListener('click', () => { stop(); index += 1; render(); });
['serial','parallel','remote'].forEach(id => byId(id).addEventListener('click', () => {
  stop(); mode = id; index = 0; render();
}));
render();
