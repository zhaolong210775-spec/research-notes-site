const scenes=[null,
 ['读全订单','只看首箱',[
 ['一张订单，两行商品','查询 O-1042，手冲壶和滤纸都在单上。顾客只看到一只箱子。'],
 ['仓库把商品分开装箱','P1 装手冲壶，P2 装滤纸。两只箱子有各自的物流记录。'],
 ['先到的是第一箱','P1 显示已签收。P2 还在路上。签收时间不能套给整张订单。'],
 ['按包裹作答','滤纸预计 2027-01-02 送达，仍需关注后续物流。']], [
 ['只拿第一条记录','试着把一份数组压成一个状态。'],['丢掉了第二条事实','程序只保留第一箱的签收记录，P2 从答案里消失。'],['看起来完成了？','P1 已签收是真的，整笔订单已签收却没有证据。'],['回到两条明细','核对 P2 的记录后，才知道滤纸仍在运输。']]],
 ['已选订单','缺少单号',[
 ['宿主拿到问题','客服页面已选择 O-1042。宿主提供获准的订单号和工具说明。'],['模型建议查包裹','模型把问题转成调用建议，宿主先检查用户意图和许可。'],['客户端发出请求','把工具名和 order_id 放进 tools/call。'],['适配器翻译请求','先校验订单号，再按获准店铺请求原订单服务。'],['旧系统给出两条记录','返回 P1 和 P2，清理内部字段后传回客户端。'],['宿主展示答案','顾客看见两条状态。按包裹判断，避免把一件签收当作整单完成。']], [
 ['只收到一件','当前页面没有选中任何订单。'],['判断缺了什么','工具要求 order_id，模型不应补出一个猜测的编号。'],['停在宿主','请顾客先选订单。客户端、适配器和旧接口均未调用。']]],
 ['已知状态','出现新值',[
 ['先核对订单','必须匹配 O-1042 与当前店铺，再做映射。'],['保留包裹编号','把 no 变为 package_id，同一订单下逐项处理。'],['转换物流枚举','MOVING 表示运输中，不能按第一件的状态复制。'],['保留预计日期','eta 转为 estimated_delivery，未知时保留空值。'],['交付允许的字段','跳过 memo。只返回用户需要的包裹数据。']], [
 ['核对订单','故障夹具 O-1045 返回合法单号。'],['读到第二件','包裹号合法，但还要检查状态值。'],['遇到 NEW_STATE','枚举表里没有这个值。系统不能擅自翻译成已签收。'],['整体停止','按工具失败报告上游格式改变，保留人工复核机会。']]],
 ['版本相同','版本不合',[
 ['第一问，服务会什么？','客户端可以主动询问版本与能力。本例按顺序发三次请求。'],['服务报出支持的版本','2026-07-28，支持工具。此时还没取得一笔订单。'],['第二问，可用工具叫什么？','tools/list 取工具说明和输入输出约束，仍未执行查询。'],['要填一个订单号','工具名 get_order_packages，输入字段 order_id。'],['第三问，查 O-1042','tools/call 携带订单号。此时适配器才发出实际 GET。'],['带着结果返回','同一个请求编号配到同一个响应，得到两个包裹。']], [
 ['客户端带版本发问','假设请求标记了对方不支持的新版本。'],['服务拒绝此版本','HTTP 400，读取 UnsupportedProtocolVersionError 和可用版本。'],['匹配双方版本','若交集含 2026-07-28，用新编号重发，请求头和正文一起更新。'],['确认能力再调用','若双方没有交集就停下。本例演示有共同版本的情形。']]],
 ['O-1042','O-1043',[
 ['原服务有权返回包裹','当前店铺有权查看这笔订单。旧 HTTP 接口成功返回。'],['外层传输完成','MCP 请求收到 HTTP 200。还要检查内容。'],['拿到最终结果','没有顶层 error，resultType 为 complete。'],['业务成功才展示','isError 为 false，结构校验通过，显示两行物流。']], [
 ['旧服务拒绝访问','O-1043 不属于当前店铺，旧订单 API 返回 403。'],['适配器把拒绝送达','传递业务拒绝本身是成功的，MCP HTTP 仍然返回 200。'],['最终回复已经到齐','complete 表示收到了最终结果，仍需查看工具状态。'],['业务失败要停下','isError 为 true，提示核对订单号与店铺，绝不能沿用旧记录。']]],
 ['回复送达','回复丢失',[
 ['仅演练，先看草案','假设另有明确的退款请求。D7 只包括滤纸，金额 29 元。'],['独立审核','用户与业务规则都确认后，再把草案和操作键 R7 绑定。'],['支付系统受理','一次记账。状态是已提交，何时到账需要另查。'],['返回受理编号','返回 F7，记录本次操作。没有第二笔影响。']], [
 ['生成预览 D7','这里只演示已获批准的另一笔业务。查物流本身不触发退款。'],['确认一笔退款','授权仅针对同一订单、同一商品与金额。'],['已记账，回复却丢了','调用者不知道结果。停止直接重发，用业务操作键对账。'],['按 R7 查询','从已有记录找到 F7，保持一笔。已提交仍不等于已到账。']]]];
const ink='#173b50',jade='#007764',gold='#ae491e', faint='#bfd2cc',mint='#d9eee4',apricot='#ffe4c8',paper='#fffdf6',muted='#496775';
const txt=(x,y,v,size=18,c=ink,bold=630,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" fill="'+c+'" font-size="'+size+'" font-weight="'+bold+'">'+v+'</text>';
const box=(x,y,w,h,fill=paper,stroke=faint,r=12)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const line=(d,c=ink,w=2,fill='none',dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
const group=(x,y,body,s=1,opacity=1)=>'<g transform="translate('+x+','+y+') scale('+s+')" opacity="'+opacity+'">'+body+'</g>';
const pack=(x,y,s=1,c='#e19b5e')=>group(x,y,line('M-24 -12L0 -24L24 -12V14L0 26L-24 14Z',ink,2,'#f5bc79')+line('M0 0L24 -12V14L0 26Z',ink,1.8,c)+line('M-24 -12L0 0V26M-13 -18L11 -6V4',ink,2)+line('M-17 6L-9 10',paper,4),s);
const teapot=(x,y,s=1)=>group(x,y,line('M16 -11Q40 -13 32 5L23 10M-11 -7L-30 -17Q-35 -25 -38 -16Q-29 -14 -20 10L-8 14',ink,3)+line('M-12 -17H13L23 11Q22 20 13 20H-14Q-24 18 -22 10Z',ink,2,'#6bc2ac')+line('M-13 -17Q0 -30 13 -17Z',ink,2,paper)+dot(0,-24,3,ink)+line('M-12 5L-10 -5',paper,3),s);
const filters=(x,y,s=1)=>group(x,y,line('M-29 -13Q0 -22 23 -16L4 17L-9 20Z',ink,2,'#f2be84')+line('M-22 -19Q8 -25 29 -10L4 23L-9 21Z',ink,2,'#ffe8c4')+line('M-15 -8L-3 14M0 -10L1 14M15 -7L5 14',gold,1.5),s);
const envelope=(x,y,s=1)=>group(x,y,box(-19,-13,38,26,'#f8bc77',ink,5)+line('M-17 -10L0 2L17 -10'),s);
const home=(x,y)=>group(x,y,line('M-23 -4V24H24V-3L0 -22Z',ink,2,paper)+line('M-30 -4L0 -29L30 -4Z',ink,2,'#72b7a0')+box(-15,3,13,21,apricot,ink,1)+box(6,3,11,10,mint,ink,1));
const cog=(x,y)=>group(x,y,dot(0,0,18,jade)+line('M-8 0L-2 6L9 -8',paper,3));
const arrow=(x,y,dir=1,c=jade)=>group(x,y,line('M-9 -7L0 0L-9 7',c,2.8),dir);
function draw(k,j,b,q){let s='';const f=(a,h)=>a+(h-a)*q,move=a=>f(a[Math.max(0,j-1)],a[j]),hot=b?gold:jade;
if(k===1){
 s=box(13,34,143,216,paper,'#bdcec2',15)+txt(84,65,'O-1042',23)+line('M30 82H139',faint,1.7,'none','4 5')+teapot(53,125,.72)+txt(112,131,'手冲壶',18)+filters(54,194,.84)+txt(111,199,'滤纸',18)+line('M30 230H139',faint,1.7,'none','4 5');
 s+=txt(225,31,'分箱',18,muted)+txt(329,31,'途中',18,muted)+txt(440,31,'收货',18,muted);
 for(let i=0;i<2;i++){let y=i?193:92, lost=b&&i&&j>0&&j<3;let x=move(i?[179,228,b?228:277,318]:[179,228,356,404]);
 s+=line('M174 '+y+'H462',faint,3,'none','5 7')+dot(225,y,6,j>0?jade:faint)+dot(329,y,6,j>1&&!i?jade:faint)+home(444,y);
 if(lost)s+=box(190,y-24,142,49,apricot,gold)+txt(261,y+6,'P2 被忽略',19,gold);else if(j>0)s+=pack(x,y,.88,i?'#61ae95':'#d89256');else s+=dot(x,y,6,jade)+arrow(205,y);
 const state=i?(lost?'不能判断整单':j>1?'P2  滤纸 · 在途':j?'P2  已装箱':'等待查件'):(j>1?'P1  手冲壶 · 已签收':j?'P1  已装箱':'等待查件');
 s+=txt(324,y+55,state,19,i&&j?gold:jade);
 }s+=j===3?txt(245,282,'P2  预计 2027-01-02 送达',19,ink):txt(245,282,j===0?'同一订单  ·  两件商品':b?'只取第一行会漏掉什么？':'一箱一条物流记录',18,ink);
}
if(k===2){const names=['宿主','模型','客户端','适配器','旧系统'];const xs=[86,245,403,403,86,86],ys=[64,64,64,194,194,64];
 s+=box(12,10,466,105,'#dfefe7','#bcd9ca',18)+txt(245,132,'宿主控制调用边界',16,muted);
 for(let i=0;i<4;i++)s+=line('M'+xs[i]+' '+ys[i]+'L'+xs[i+1]+' '+ys[i+1],faint,3,'none','6 6');
 const active=b&&j===2?0:j%5;
 names.forEach((v,i)=>{let on=active===i;s+=box(xs[i]-59,ys[i]-32,118,64,on?hot:paper,on?hot:faint)+txt(xs[i],ys[i]+7,v,21,on?paper:ink);});
 let x=move(b?[86,245,86]:xs),y=move(b?[64,64,64]:ys);s+=envelope(x,y-32,.9);
 s+=txt(245,181,'原 HTTP',17,muted)+txt(245,218,!b&&j>3?'两条记录':'GET',17,muted)+txt(245,271,(b?['缺少订单号','需要 order_id','请先选择订单']:['O-1042','建议查两箱','tools/call','GET /orders/O-1042','P1 + P2','完成分件答复'])[j],21,hot);
}
if(k===3){let data=[['ref','order_id'],['no','package_id'],[b?'NEW_STATE':'MOVING',b?'无法翻译':'运输中'],['eta','预计送达日期'],['memo','不回传']];s+=txt(104,29,'旧系统',19,ink)+txt(374,29,'工具结果',19,ink);data.forEach(([a,h],i)=>{let y=61+i*50;let passed=i<=j&&(!b||i<3),fail=passed&&(i===4||b&&i===2),c=fail?gold:jade;
 s+=box(12,y-20,181,40,passed?(fail?apricot:mint):paper,j===i?c:faint,8)+txt(103,y+6,a,18,ink)+line('M194 '+y+'H276',passed?c:faint,2)+arrow(277,y,1,passed?c:faint);
 s+=box(285,y-20,193,40,passed?(fail?apricot:mint):paper,passed?c:faint,8)+txt(381,y+6,passed?h:'—',18,passed?c:muted);if(i===j&&passed)s+=dot(f(198,270),y,6,c);});if(b&&j===3)s+=box(34,196,422,77,apricot,gold)+txt(245,242,'停止输出  ·  状态待核对',22,gold);
}

if(k===4){let labels=b?['请求不支持的版本','400 · 版本不支持','新编号 · 共同版本','能力已确认']:['server/discover','2026-07-28','tools/list','需要 order_id','tools/call','P1 + P2'];
 s=box(10,11,140,44,ink,ink)+txt(80,40,'客户端',20,paper)+box(340,11,140,44,jade,jade)+txt(410,40,'服务端',20,paper)+line('M80 55V274M410 55V274',faint,2,'none','5 6');
 for(let i=0;i<=j;i++){const y=81+i*(b?54:38),dir=i%2?-1:1,c=b&&i<2?gold:dir===1?ink:jade, x1=dir===1?80:410,x2=dir===1?410:80,x=i<j?x2:f(x1,x2);s+=txt(42,y+6,'#'+(1+Math.floor(i/2)),16,muted)+line('M'+x1+' '+y+'H'+x,c,2)+arrow(x2,y,dir,c)+box(135,y-16,220,32,i===j?c:paper,i===j?c:faint,8)+txt(245,y+6,labels[i],18,i===j?paper:c);if(i===j)s+=envelope(x,y,.7*(Math.abs(x-245)>116?1:0));}
 if(j===labels.length-1)s+=cog(454,b?243:271);
}
if(k===5){let cards=[['旧接口',b?'403  ·  不可见':'200  ·  有记录'],['MCP 传输','200  ·  已送达'],['协议结果','complete'],['业务判断',b?'isError = true':'isError = false']];cards.forEach(([v,h],i)=>{let y=37+57*i,done=i<=j,err=b&&(i===0||i===3);s+=box(20,y-23,450,46,done?(err?apricot:mint):paper,done?(err?gold:jade):faint)+txt(117,y+7,v,19,ink)+txt(322,y+7,done?h:'待检查',19,done?(err?gold:jade):muted);});s+=dot(46,move([37,94,151,208]),9,hot);if(j===3)s+=txt(245,269,b?'停止  ·  不展示订单':'通过  ·  展示两条明细',21,hot);else s+=txt(245,269,'继续检查下一层',18,muted);
}
if(k===6){s=box(15,18,198,173,paper,faint)+txt(113,54,'退款草案  D7',20)+filters(67,96,.82)+txt(145,103,'P2 滤纸',18)+txt(114,163,'¥ 29.00',28,ink)+box(287,18,188,173,j>1?mint:paper,j>1?jade:faint)+txt(380,54,'受理记录',20)+txt(380,117,j>1?'1 笔':'0 笔',34,j>1?jade:muted)+txt(380,160,j>1?'F7 · 已提交':'尚未提交',18,ink)+line('M213 98H285',faint,3,'none','4 6');if(j>0)s+=txt(249,70,'R7',18,jade)+envelope(move([213,249,285,249]),99,.85);s+=line('M380 191V224H114V191',b&&j===2?gold:faint,2.5,'none','4 7');if(b&&j===2)s+=line('M230 209L260 239M260 209L230 239',gold,5);if(j===3)s+=cog(114,220);s+=txt(245,271,(b?['先看金额','确认并绑定 R7','回包丢失  ·  先别重发','按 R7 查到 F7  ·  仍是一笔']:['只预览  ·  未执行','人工确认  ·  绑定 R7','受理一次  ·  编号 F7','确认已提交  ·  等待到账'])[j],20,hot);
}
return s;}
const decks=[],motion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function setup(el){const k=Number(el.id.slice(3)),scene=scenes[k];let j=0,b=0,playing=!motion,seen=false,started=0,moment=0,prev=0,raf=0;
 const $=s=>el.querySelector(s),svg=$('svg'),branches=el.querySelectorAll('.branch');
 function render(t=1){svg.innerHTML=draw(k,j,b,t);}
 function state(){const frames=scene[b+2];const item=frames[j];$('.frame').textContent=(j+1)+' / '+frames.length;$('.caption b').textContent=item[0];$('.caption span').textContent=item[1];$('.play').textContent=playing?'暂停':j===frames.length-1?'再看':'播放';$('.back').disabled=j===0;$('.forward').disabled=j===frames.length-1;branches.forEach((e,i)=>e.setAttribute('aria-pressed',String(i===b)));$('.lesson-progress i').style.width=((j+1)*100/frames.length)+'%';svg.setAttribute('aria-label',item.join('。'));}
 function tick(now){if(!playing||!seen||document.hidden){prev=0;return}if(prev)moment+=Math.min(150,now-prev);prev=now;
 if(moment>=3550){if(j===scene[b+2].length-1){playing=false;prev=0;state();render();return}moment=0;j++;state()}
 if(moment<=1050){let t=Math.min(1,moment/850);render(t*t*(3-2*t));}raf=requestAnimationFrame(tick);}
 function wake(){cancelAnimationFrame(raf);prev=0;if(playing&&seen&&!document.hidden)raf=requestAnimationFrame(tick)}
 function step(n,run=false,p=1){j=Math.min(scene[b+2].length-1,Math.max(0,n));playing=run;moment=run?0:900;state();render(p);wake()}
 branches.forEach((e,i)=>{e.textContent=scene[i];e.onclick=()=>{b=i;step(0,!motion)}});
 $('.play').onclick=()=>{if(!playing&&j===scene[b+2].length-1)return step(0,true);playing=!playing;state();wake()};
 $('.back').onclick=()=>step(j-1);$('.forward').onclick=()=>step(j+1);$('.reset').onclick=()=>step(0,true);
 new IntersectionObserver(entries=>{seen=entries[0].isIntersecting;wake()},{threshold:.24}).observe(el);
 document.addEventListener('visibilitychange',wake);step(0,!motion);decks[k]={show:(n,r,t=1)=>{b=r;step(n,false,t)}};}
 document.querySelectorAll('.lesson figure').forEach(setup);
