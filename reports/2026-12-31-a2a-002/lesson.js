'use strict';
const doc=document, $=s=>doc.querySelector(s), reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const art={
 人:'<circle fill="#f4bd82" cx="40" cy="26" r="16"/><path fill="#155d56" d="M11 62c0-28 58-28 58 0z"/><path fill="#204154" d="M23 28Q18 1 43 6q21 4 14 23l-8-12-10 6-3-5z"/><path d="M32 28h1m13 0h1m-11 7q4 4 8 0"/>',
 客服:'<rect fill="#fff" x="12" y="15" width="56" height="40" rx="15"/><path d="M8 31C7 0 73 0 72 31M32 41h13M55 51l11 7H47"/><rect x="5" y="28" width="9" height="18" rx="4" fill="#f8b568"/><rect x="66" y="28" width="9" height="18" rx="4" fill="#f8b568"/><path stroke-width="5" d="M30 30v2M50 30v2"/>',
 单:'<path fill="#fffaf0" d="M16 8h48v54H16z"/><rect fill="#60b69a" x="28" y="4" width="24" height="11" rx="3"/><path d="M24 26l4 4 6-8m-10 18 4 4 6-8m7-9h14m-14 14h14M24 53h31"/>',
 箱:'<path fill="#ffd99f" d="m10 21 29-15 31 15-30 15z"/><path fill="#f4ad63" d="m10 21 30 15v27L10 49z"/><path fill="#f4c082" d="M40 36l30-15v28L40 63z"/><path d="M23 14l32 14v10M18 39l10 5"/>',
 机:'<ellipse fill="#e7f4e8" cx="40" cy="14" rx="27" ry="10"/><path fill="#77b5a3" d="M13 14c2 13 52 13 54 0v37c-3 15-53 15-54 0z"/><path d="M13 26c2 13 52 13 54 0M13 38c2 13 52 13 54 0"/>',
 锁:'<path d="M23 29V18c1-20 33-20 34 0v11" stroke-width="6"/><rect x="15" y="27" width="50" height="34" rx="6" fill="#fac079"/><path d="M40 41v9" stroke-width="5"/>',
 对:'<circle fill="#a5ddc0" cx="40" cy="34" r="28"/><path stroke-width="5" d="m24 34 11 11 21-23"/>',
 停:'<circle fill="#ffd0a1" cx="40" cy="34" r="28"/><path stroke-width="6" d="M24 34h32"/>',
 信:'<rect x="6" y="12" width="68" height="43" rx="5" fill="#fae0b8"/><path d="m7 16 33 23 33-23M7 52l21-20m44 20L51 32"/>'};
function icon(k){return '<svg viewBox="0 0 80 68" aria-hidden="true" stroke="#193f4b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">'+art[k]+'</svg>'}
function chip(s,w=false){return '<span class="state'+(w?' warn':'')+'">'+s+'</span>'}
function node(k,t,on){return '<div class="node '+(on?'live':'')+'">'+icon(k)+t+'</div>'}
function row(t,s){return '<div class="step"><b>'+t+'</b>　'+s+'</div>'}
const cfg=[
 ['一','谁负责问订单号？',['A2A 委托','原接口','MCP 工具','两者组合']],
 ['二','对方会办这件事吗？',['接口匹配','版本不合']],
 ['三','亲手接续同一件事',['补订单号','直接答复','退款请求']],
 ['四','该问客户，还是等授权？',['补材料','授权通过','授权拒绝']],
 ['五','断线以后，谁先写入结果？',['断线重连','取消先到','完成先到']],
 ['六','从接单到交付，哪一层可以换？',['查旧接口','换成 MCP']]
];
function script(n,b){
 if(n===1){const agent=b===0||b===3,api=b===1||b===0;
 return [['客户只收到一箱','先把目标交给客服。现在还没有可用的订单号。',0,'我只收到一个箱子'],
  agent?['客服委托物流方','物流方先接下核对任务，再追问订单号。',2,'SendMessage → T7']:['客服自己追问','查件功能要有订单号才能调用，客服负责收集。',1,'请问订单号是多少？'],
 ['客户补充 O-1042',agent?'沿用 T7 发回新消息。物流方负责下一步。':'客服已有工具所需的业务参数。',1,'O-1042'],
 [api?'读取原接口':'执行 MCP 工具',(agent?'物流方':'客服')+'拿到两条记录，P1 已签收，P2 在途。',2,api?'GET /orders/O-1042':'get_order_packages'],
 agent?['物流方交回核对单','客服可以直接核对产物，不需要自己编写分箱规则。',1,'T7 · COMPLETED']:['客服拼出解释','原始查询到此结束，客服负责向客户解释两件货的差异。',1,'P1 + P2 → 解释'],
 ['客户收到可行动的答复','滤纸预计 2027-01-02 到，逾期未到请联系客服核查。',0,'先等第二箱']];}
 if(n===2)return [['从可信地址拿到卡','本机读卡不需要身份。生产入口可能先要求登录。'],['先看技能','能核对分箱。即便匹配到技能，也不能自动获得退款权限。'],['选择通信方式','客户端支持 JSON-RPC，选中此接口。'],b?['版本不合，停在这里','对方只支持 1.0，假设我只会 0.3。先协商共同版本，别发送业务消息。']:['主次版本对齐','卡里的接口写 1.0，请求也带 A2A-Version 为 1.0。'],...b?[]:[['确认目标 URL','演示客户端只向本机约定的 /rpc 发消息。'],['不订阅，改用查询','卡里没有开启流式能力。需要刷新时使用 GetTask。']]];
 if(n===3)return b===1?[['只问服务范围','客服先问「能查什么？」。'],['立即给一条消息','接单端直接回话，无任务号，无需再查。']]:b===2?[['请求退款','这超出了只读查件服务的边界。'],['明确拒办，任务结束','把客户引导到售后。拒绝和查询失败含义不同。']]:[['M1 · 说出问题','首次消息没有订单号。客户端没有自建任务号。'],['T7 · 等你补单号','请在下方输入 O-1042 并提交，也可点下一步代填。'],['M2 · 把单号送回原任务','新的消息携带 taskId=T7、contextId=C3。任务号没有改变。'],['物流方核对两条记录','P1 的签收记录只对应手冲壶。滤纸装在另外一箱。'],['交付核对单','任务 T7 已完成。滤纸预计 2027-01-02 到，物流仍在运输。']];
 if(n===4)return [['任务 T7 已受理','这次只查明细。入口身份校验已经通过。'],b?['额外授权中断','读取 P2 需要承运商许可。请到可信渠道办理。']:['缺少业务资料','任务问的是单号，下一条普通消息就能答复。'],!b?['补充资料','在原任务里回答 O-1042。']:b===1?['带外授权已通过','服务核实授权给谁、允许读哪一单、是否过期。']:['用户拒绝授权','停止本次读取，不再索要凭据。'],b===2?['本例结束为拒绝','这是双方约定的拒绝处理方式。没有生成查询产物。']:['继续办理','继续查物流。授权分支可以由服务在收到许可后自行恢复。']];
 if(n===5)return b?[['两端都看到处理中','任务 T7 正在查件，客户端显示处理中。'],['发出取消请求','先显示正在请求取消。它与服务端完成动作可能交错。'],b===1?['取消率先写入','CANCELED 先生效，处理方不能再写成 COMPLETED。']:['处理方率先提交','产物已存，任务已完成，取消返回 -32002。'],b===1?['读回已取消','GetTask 确认 CANCELED。已发生的外部动作另行核对。']:['读回已完成','GetTask 返回 COMPLETED。向客户显示真实结果。']]:[['先记住任务号','本地已保存 T7。接单端在处理。'],['连接中断','页面断网，不代表远端任务被取消。'],['断线时仍可能完成','核对单在服务端写入，客户端没有看到那条更新。'],['重新获取快照','用原身份 GetTask(T7)，取回产物，停止轮询。']];
 return [['收取续办消息','客户端的 O-1042 带着 T7，执行器确认这是同一任务。'],['检查输入和访问权限','生产应校验订单归属。课堂只允许固定的模拟订单。'],b?['通过内部工具取数','组合示意。工具给出 snake_case 字段，需映射到本服务的格式。']:['通过 HTTP 取数','本地实跑这条路线。旧接口返回订单号和两条包裹记录。'],['校验再解释','核对订单号和包裹，分清签收记录与实际验货。'],['保存核对单，再标完成','同一份产物含文字和数据。调用方不需要知道内部走哪条路线。']];
}
function view(n,b,i,f){
 if(n===1){let a=b===0||b===3;return '<div><div class="actors">'+node('人','客户',f[2]===0)+'<div class="arrow '+(i===1||i===5?'flying ':'')+(i===5?'reverse':'')+'"></div>'+node('客服','客服程序',f[2]===1)+'<div class="arrow '+(i===3||i===4||a&&i===1?'flying ':'')+(i===4?'reverse':'')+'"></div>'+node(a?'箱':'机',a?'物流智能体':b===1?'原接口':'查件工具',f[2]===2)+'</div><div class="wire">'+chip(f[3])+'</div></div>'}
 if(n===2){let values=[['skills','解释分箱'],['protocolBinding','JSONRPC'],['protocolVersion','1.0'],['url','…/rpc'],['streaming','false']];return '<div class="pair"><div class="card"><b>拆单核对员　·　0.1.0</b>'+values.map(([k,v],j)=>'<div class="field '+(j===i-1?'live':'')+'">'+k+'<b>'+v+'</b></div>').join('')+'</div><div class="result live">'+icon(i===3&&b?'停':i>=3?'对':'单')+chip(i===3&&b?'0.3 ≠ 1.0':i>2?'1.0 匹配':'读取 Agent Card',i===3&&b)+'<small>客户端支持 '+(b?'0.3':'1.0')+'</small></div></div>'}
 if(n===3){let utter=(who,t,mine)=>'<div class="bubble '+(mine?'mine':'')+'"><b>'+who+'</b>'+t+'</div>';let msgs=utter('M1 · 客服',['只收到一个箱子','能查什么？','退款'][b],true);if(i)msgs+=utter('物流方',['请提供订单号','能核对拆单包裹，不办理退款。','请走售后流程。'][b]);if(i>1)msgs+=utter('M2 · 客服','O-1042',true);let state=b===1?'result.message':b===2?'REJECTED':['','INPUT_REQUIRED','续办 T7','WORKING','COMPLETED'][i];return '<div class="talk"><div class="pair"><div>'+msgs+'</div><div class="ticket"><b>'+(i?b===1?'消息 · C3':'任务 T7 · 上下文 C3':'发出消息 · M1')+'</b><br>'+chip(i?state:'SendMessage',i===1&&b!==1)+'<small>'+(i===4?'核对单　P1 手冲壶已签收<br>P2 滤纸在途 · 2027-01-02':i===3?'GET /orders/O-1042':i===2?'taskId=T7　contextId=C3':!i?'等待服务响应':b===1?'无需查询任务':b===2?'已终止 · 转售后':'等客户回答')+'</small></div></div></div>'}
 if(n===4){let auth=!!b,done=i===3,denied=b===2;return '<div class="gate">'+node(!i?'单':done?denied?'停':'对':auth?'锁':'信',!i?'查件':auth?'授权渠道':'普通消息',true)+'<div>'+row('当前任务','T7')+row('状态',chip(!i?'WORKING':done?denied?'REJECTED':'WORKING':auth?'AUTH_REQUIRED':'INPUT_REQUIRED',i&&!done))+row('下一步',!i?'判断所缺条件':i===1?auth?'等待可信凭据':'问客户订单号':i===2?auth?denied?'拒绝授权':'核对许可范围':'提交 O-1042':denied?'停止查件':'查 P2 记录')+'</div></div>'}
 if(n===5){let lines=b?[['处理中','请求取消','等待确认','查 T7'],['处理中','准备提交',b===1?'已取消':'已完成',b===1?'拒收迟到结果':'取消 -32002'],['等回复','等回复','待复查',b===1?'已取消':'已完成']]:[['T7','断网','离线','重新查 T7'],['处理中','查物流','写入产物','已完成'],['处理中','状态未知','仍未知','拿到核对单']];return '<div class="lanes">'+lines.map((line,j)=>'<div class="step"><b>'+['客服端','物流端','客户看到'][j]+'</b><div class="lane">'+line.slice(0,i+1).map(s=>'<span>'+s+'</span>').join('')+'</div></div>').join('')+'</div>'}
 return '<div class="pipes">'+[['委托入口','SendMessage · T7'],['执行器','O-1042'],[b?'工具适配':'原接口',b?'get_order_packages → 字段转换':'GET /orders/O-1042'],['业务规则','P1 已签收 · P2 在途'],['产物','text + data → COMPLETED']].map(([k,v],j)=>'<div class="pipe '+(i===j?'live':'')+'"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>';
}
function scene(fig,index){let n=index+1,[num,title,choices]=cfg[index],i=0,b=0,frames=script(n,b),timer,playing=false,started=false;
fig.innerHTML='<figcaption><span>动图'+num+'</span>'+title+'</figcaption><div class="choices">'+choices.map(s=>'<button>'+s+'</button>').join('')+'</div><div class="stage"><div class="track"><div class="rail"></div><span></span></div><div class="stagebody"></div><div class="narrate" aria-live="polite"></div></div>'+(n===3?'<form class="prompt hidden"><input autocomplete="off" aria-label="演示订单号" placeholder="O-1042" maxlength="10"><button type="submit">补交单号</button><small role="status">仅输入虚构单号 O-1042</small></form>':'')+'<div class="controls"><button class="go">播放</button><button>上一步</button><button>下一步</button><button>重播</button><small>教学示意 · 可切换分支</small></div>';
let sel=s=>fig.querySelector(s),[go,prev,next,replay]=fig.querySelectorAll('.controls button'),tabs=fig.querySelectorAll('.choices button'),form=sel('form');
function stop(){playing=false;clearTimeout(timer);fig.classList.add('hold');go.textContent='播放'}
function paint(){const f=frames[i];tabs.forEach((el,j)=>el.setAttribute('aria-pressed',String(b===j)));sel('.track span').textContent=(i+1)+' / '+frames.length;sel('.rail').innerHTML=frames.map((_,j)=>'<i class="'+(j<=i?'on':'')+'"></i>').join('');sel('.stagebody').innerHTML=view(n,b,i,f);sel('.narrate').innerHTML='<b>'+f[0]+'</b><div>'+f[1]+'</div>';prev.disabled=i===0;next.disabled=i===frames.length-1;if(form){form.classList.toggle('hidden',!!b||i!==1);if(i===1){sel('input').value='';sel('form small').textContent='仅输入虚构单号 O-1042'}}if(next.disabled||form&&!b&&i===1)stop();go.textContent=playing?'暂停':'播放';}
function advance(){if(i<frames.length-1)i++;paint();schedule()}
function schedule(){clearTimeout(timer);if(playing)timer=setTimeout(advance,3100)}
function play(reset){started=true;if(reset||next.disabled)i=0;else if(n===3&&!b&&i===1)i++;playing=true;fig.classList.remove('hold');paint();schedule()}
tabs.forEach((tab,j)=>tab.onclick=()=>{b=j;frames=script(n,b);if(reduced){stop();i=0;paint()}else play(true)});
go.onclick=()=>playing?stop():play(false);replay.onclick=()=>play(true);next.onclick=()=>{started=true;stop();advance()};prev.onclick=()=>{started=true;stop();i=Math.max(0,i-1);paint()};
if(form)form.onsubmit=e=>{e.preventDefault();if(sel('input').value.trim()!=='O-1042'){sel('form small').textContent='单号不匹配，任务仍在等待。';return}play(false)};
stop();paint();new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting&&e.intersectionRatio>=.45&&!started&&!reduced)play(true);else if(!e.isIntersecting)stop()}},{threshold:[0,.45]}).observe(fig);
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stop()});}
doc.querySelectorAll('.lesson figure').forEach(scene);
