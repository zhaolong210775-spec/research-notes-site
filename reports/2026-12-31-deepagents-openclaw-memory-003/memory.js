/*! ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2023 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2025.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The MIT License (MIT) (for portions derived from Feather)

Copyright (c) 2013-2023 Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
const steps=document.querySelectorAll('.step'),btns=document.querySelectorAll('.strip button');function show(i){steps.forEach((p,j)=>p.hidden=i!==j);btns.forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)))}btns.forEach((b,i)=>b.onclick=()=>show(i));show(7);
(()=>{
const stories=[
{key:'deepagents',name:'Deep Agents · Python',tag:'配置示例与实验 A',heading:'重启后，哪份日期进入模型？',
 options:['对照两条线程','只恢复旧线程 a','只打开新线程 b'],start:6,
 steps:[
 ['店主甲查库存','应用选好身份和线程 a，再合并本轮消息。'],
 ['恢复线程 a','检查点里已有 12 日，跳过长期文件重读。'],
 ['核对输入预算','若超预算，旧段归档后用摘要和尾段组请求。'],
 ['模型请求查表','回到库存实验。模型发起调用，工具开始查表。'],
 ['长表另存','90,014 字符存入文件，工具消息只带预览和路径。'],
 ['预览回到模型','1,590 字符随工具消息返回，下一轮再核预算。'],
 ['改期，重启','文件已改到 20 日，现有检查点仍留着 12 日。'],
 ['重开旧线程 a','命中已加载的状态，系统提示仍含 12 日。'],
 ['另开新线程 b','状态里没有副本，读取文件后提示含 20 日。']
 ]},
{key:'openclaw',name:'OpenClaw · 内置运行时',tag:'路径示意与排序实测',heading:'两个 0.74，哪一条能定案？',options:['回读更正原文','只看检索候选'],start:6,
 steps:[['店主甲再次提问','网关按入口选中智能体与会话键。'],['恢复会话','从当前转录分支取出上次压缩点和近端消息。'],['加载引导文件','私人会话可加载工作区里的旧计划。'],['临近上限时','若满足条件，静默轮可尝试向当日日记追加。'],['按需压缩','达到压缩线后，可将新压缩点写回转录。'],['模型发起检索','这条路径选择调用 memory_search 找线索。'],['同分的两条线索','根笔记写 12 日，当日日记写 20 日，均为 0.74。'],['按行读原文','用 memory_get 核对店主的更正和生效范围。'],['原文返回模型','20 日取代 12 日。实际执行前还应核验权限。']]},
{key:'summary',name:'Deep Agents · 压缩前后',tag:'实验 B · 假模型请求',heading:'七条消息怎样变成三条？',options:['看压缩后输入','查归档原话'],start:4,
steps:[['七条消息','实验手动设为七条触发，末两条保留。'],['前五条归档','包括 U3 的“包裹要防潮”，旧段存成 246 字符。'],['发出摘要请求','这次借用七条上下文，再加一条摘要指令。'],['旧段换成摘要','假摘要只写日期，漏了 U3 的防潮要求。'],['主请求剩三条','摘要 S 加 A3、U4。归档仍有防潮原话。'],['下一轮五条','加入助手回复 A4 和新问题 U5，摘要继续沿用。']]},
{key:'withdraw',name:'Deep Agents · 撤回之后',tag:'实验 A · 系统提示',heading:'删了文件，副本还在吗？',options:['对照两个请求','只查已加载线程 b','只查新线程 c'],start:2,
steps:[['线程 b 读过新日期','文件里的 20 日进入 b 的记忆状态。'],['店主撤回','实验删除了文件，未清理已加载的状态。'],['再问线程 b','命中旧副本，系统提示仍含 20 日。'],['另起线程 c','没有副本，也读不到文件，提示中没有日期。'],['核查两份输入','删源后仍要查旧线程、检查点和派生副本。']]}
];
function stageList(id,branch){const s=stories[id],list=s.steps.map((v,i)=>[i,...v]);if(!branch)return list;
 if(id===0)return list.filter(x=>x[0]!== (branch===1?8:7));
 if(id===1)return [...list.slice(0,7),[9,'证据不足','仅有同分候选，不能依据排序决定开张日。']];
 if(id===2)return [...list.slice(0,5),[6,'按摘要路径回读','归档里仍有 U3。这里演示回读，未实跑这一步。']];
 return list.filter(x=>x[0]<=1||x[0]===branch+1)
}
const SECS=2.85;

const colors={ink:'#193d40',green:'#087162',mint:'#c8eee1',rust:'#b94123',peach:'#ffe1cf',gold:'#ffcf74',blue:'#3158a1',lilac:'#dce6fa',white:'#ffffff',paper:'#f4f7f6',gray:'#607778',line:'#bbcecc',cream:'#ffefd2'};
const {ink,green,mint,rust,peach,gold,blue,lilac,white,paper,gray,line,cream}=colors;
const clamp=t=>Math.max(0,Math.min(1,t)), ease=t=>(t=clamp(t),t*t*(3-2*t)), lerp=(a,b,t)=>a+(b-a)*t;
const W=760,H=516;
function draw(ctx,id,step,part,branch,foot=false){
 const plan=stageList(id,branch),[k,head,note]=plan[step],s=stories[id],u=ease((part-.055)/.63),q=t=>ease((part-t)/.42);
 ctx.save();ctx.scale(ctx.canvas.width/W,ctx.canvas.height/(foot?604:H));ctx.lineJoin='round';ctx.lineCap='round';
 function path(build,f,b=ink,bw=3){ctx.beginPath();build(ctx);if(f){ctx.fillStyle=f;ctx.fill()}if(b){ctx.strokeStyle=b;ctx.lineWidth=bw;ctx.stroke()}}
 function rect(x,y,w,h,f,b=null,r=6,bw=3){path(c=>c.roundRect(x,y,w,h,r),f,b,bw)}
 function ellipse(x,y,w,h,f,b=null,bw=3){path(c=>c.ellipse(x,y,w,h,0,0,Math.PI*2),f,b,bw)}
 function poly(p,f,b=ink,w=3){path(c=>{p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(f)c.closePath()},f,b,w)}
 function tx(st,x,y,size=24,color=ink,weight=600,align='center',max=720){ctx.fillStyle=color;ctx.font=weight+' '+size+'px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(st,x,y,max)}
 function local(x,y,z,fn,angle=0){ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.rotate(angle);fn();ctx.restore()}
 function glow(x,y,w,h,active){if(!active)return;rect(x-w/2,y-h/2,w,h,'#e2f4ec','#6bb5a9',14,2.5)}
 function label(x,y,l,f=ink,m=195){tx(l,x,y,25,f,650,'center',m)}
 function tag(x,y,t,c=green,f=mint,z=1){local(x,y,z,()=>{const w=Math.min(184,Math.max(68,Array.from(t).reduce((a,b)=>a+(b.charCodeAt(0)>255?24:14),0)+22));rect(-w/2,-19,w,38,f,c,6,2);tx(t,0,1,23,c,700,'center',w-10)})}
 function calendar(x,y,d,z=1,rot=0){const warm=d==='12',c=warm?rust:green;local(x,y,z,()=>{rect(-39,-38,78,80,white,c,8,3);rect(-39,-38,78,22,c,c,7,2);rect(-39,-27,78,12,c,null,0);tx('1 月',0,-25,17,white,700);[-22,22].forEach(j=>rect(j-2,-45,5,16,ink,null,3));tx(d,0,14,41,c,750)},rot)}
 function store(x,y,z=1){local(x,y,z,()=>{rect(-63,-29,126,76,cream,ink,3);rect(-49,-8,55,55,white,ink,3);rect(19,-8,31,55,mint,ink,2);ellipse(27,21,2.6,2.6,ink);poly([[-76,-28],[-58,-58],[58,-58],[76,-28]],gold);for(let i=0;i<7;i++){let xl=-77+i*22;const color=i%2?white:green;poly([[xl,-28],[xl+22,-28],[-55+(i+1)*15.7,-57],[-55+i*15.7,-57]],color,null);path(c=>c.arc(xl+11,-28,11,0,Math.PI),color,ink,2)}poly([[-77,-28],[-55,-58],[55,-58],[77,-28]],null,ink);poly([[-44,18],[-26,18],[-17,5],[-13,18],[2,18],[-6,30],[-35,30]],mint,ink,2);poly([[-44,18],[-19,24],[2,18]],null,green,2);rect(-77,45,154,6,ink);tx('纸 舟',0,-76,22,ink,700)})}
 function cylinder(x,y,t,d,active){glow(x,y,194,125,active);local(x,y,1,()=>{for(let i=0;i<3;i++){let yy=20-i*30;path(c=>{c.moveTo(-65,yy-14);c.lineTo(-65,yy+13);c.bezierCurveTo(-65,yy+34,65,yy+34,65,yy+13);c.lineTo(65,yy-14);c.closePath()},i===0?'#9abfc3':i===1?'#b2d5d2':mint);ellipse(0,yy-14,65,14,'#e1f6f0',ink);ellipse(-47,yy+7,3,3,green)}if(d)calendar(22,5,d,.87)});label(x,y+82,t)}
 function folder(x,y,t,d,active){glow(x,y,190,126,active);local(x,y,1,()=>{poly([[-63,45],[-63,-44],[-15,-44],[0,-30],[66,-30],[66,45]],gold);rect(-44,-49,94,79,white,ink,4);for(let i=0;i<3;i++)rect(-32,-34+i*14,64,4,line);poly([[-65,46],[-79,-6],[53,-6],[66,46]],'#ffd78d');if(d)calendar(14,0,d,1.05);else tx('空',0,20,24,rust)});label(x,y+82,t)}
 function monitor(x,y,title,d,active){glow(x,y,208,134,active);local(x,y,1,()=>{rect(-12,34,24,24,white,ink,1);rect(-45,54,90,6,ink);rect(-87,-55,174,94,ink,ink,8);rect(-80,-48,160,80,white,null,4);if(typeof d==='function')d();else if(d==='12'||d==='20')calendar(0,-6,d,.82);else tx(d||'…',0,-6,27,d==='无日期'?gray:ink,700,'center',145)});label(x,y+88,title)}
 function page(x,y,txt,fill=white,z=1,rot=0){local(x,y,z,()=>{rect(-58,-38,116,79,fill,ink,4);poly([[38,-38],[38,-19],[58,-19]],null,ink,2);for(let j=0;j<2;j++)rect(-42,14+11*j,70-j*21,4,line);tx(txt,0,-6,24,ink,750,'center',100)},rot)}
 function arc(a,b,bend=0,active=false,amt=1){const [x,y]=a,[X,Y]=b,dx=X-x,dy=Y-y,h=Math.max(1,Math.hypot(dx,dy)),mx=(x+X)/2-bend*dy/h,my=(y+Y)/2+bend*dx/h;const pos=t=>[x*(1-t)**2+2*mx*t*(1-t)+X*t*t,y*(1-t)**2+2*my*t*(1-t)+Y*t*t];if(active){ctx.save();ctx.globalAlpha=0}ctx.save();ctx.setLineDash(active?[]:[7,8]);path(c=>{c.moveTo(x,y);c.quadraticCurveTo(mx,my,X,Y)},null,active?green:'#a7bfbb',active?4:3);ctx.restore();if(active){ctx.restore()}return pos}
 function move(a,b,bend,fn,v=u){const pos=arc(a,b,bend,true,v);if(v>.015&&v<.985){for(let i=1;i<=6;i++){const t=v-i*.035;if(t>0){const [a,b]=pos(t);ellipse(a,b,5-i*.6,5-i*.6,green)}}const [x,y]=pos(v);local(x,y,.76+.24*Math.sin(Math.PI*v),fn,-.10*Math.sin(2*Math.PI*v))}}
 function noteCard(txt,c=green,f=mint){return ()=>tag(0,0,txt,c,f)}
 function box(x,y,m,z=1){local(x,y,z,()=>{poly([[-52,-29],[0,-49],[52,-29],[52,26],[0,48],[-52,26]],gold);poly([[-52,-29],[0,-6],[52,-29]],null);poly([[0,-6],[0,48]],null);poly([[-25,-39],[26,-17],[26,0]],null,rust,8);if(m)tag(0,12,m,ink,white,.89)})}
 function gauge(x,y,title,v,t){local(x,y,1,()=>{path(c=>c.arc(0,14,59,Math.PI,Math.PI*2),null,'#cbdad7',14);path(c=>c.arc(0,14,59,Math.PI,Math.PI+Math.PI*Math.max(.005,v)),null,v>.83?rust:green,14);let a=Math.PI*(1+v);poly([[0,14],[Math.cos(a)*45,14+Math.sin(a)*45]],null,ink,5);ellipse(0,14,7,7,ink);tx(t,0,42,22,ink,700)});label(x,y+88,title)}
 rect(0,0,W,H,paper,null,0);rect(0,0,W,6,green,null,0);tx(s.name,28,38,25,ink,750,'left',355);tx(s.tag,732,38,22,green,550,'right',330);rect(25,66,710,2,line);
 if(foot){rect(0,516,W,88,ink,null,0);tx((step+1)+' / '+plan.length+'     '+head,26,540,23,'#8be3c7',650,'left');tx(note,26,577,24,white,600,'left',700)}
 if(id===0)deep();if(id===1)openFlow();if(id===2)compress();if(id===3)removeFlow();
 ctx.restore();

 function deep(){
 const A=[118,177],B=[380,171],C=[638,171],D=[118,391],E=[380,391],F=[638,391];
 arc(A,B);arc(B,E);arc(E,F);arc(F,D,210);arc(C,F);arc(B,F,-42);
 store(...A,.96);label(118,253,k<6?'甲 · 查库存':'甲 · 哪天开？');
 cylinder(...B,'检查点 a','12',[0,1,6,7].includes(k));folder(...C,'长期文件',k<6||k===6&&u<.5?'12':'20',k===6||k===8);
 glow(118,390,190,130,k===3||k===4);if(k>=4){page(93,366,'原表',white,.8,-.13);box(137,401,'90,014',.98)}else box(...D,'库存');label(118,479,k>=4?'文件 · 90,014':'库存工具');
 if(k===2){const high=part>.37&&part<.75;gauge(...E,'输入预算',part<.53?.32+.59*ease(part/.45):.91-.47*ease((part-.53)/.35),high?'超限 · 压缩':part<.37?'估算用量':'摘要＋尾段')}else if(k>=6){glow(...E,185,119,true);page(380,390,k===6?'重启':k===7?'命中 a':'新读 b',k===8?mint:cream,1.15);label(380,479,'记忆状态')}else{gauge(...E,'输入预算',.54,k>=4?'再检查':'系统与历史')}
 const screen=k===0?'待组装':k===1&&u<.7?'待组装':k===2&&part>.53?'摘要＋尾段':k<3?'12':k===3?'查表':k===4?'等工具':k===5&&u>.72?'预览 1,590':k===5?'等工具':k===6?'重启':k===7?u>.65?'12':'…':u>.65?'20':'…';
 const compare=k===8&&branch===0&&part>.77;monitor(...F,compare?'两次系统提示':k>=7?(k===7?'a 的系统提示':'b 的系统提示'):'模型输入',compare?()=>{tx('a    12 日',0,-25,24,rust,700);tx('b    20 日',0,9,24,green,700)}:screen,[1,5,7,8].includes(k));
 if(k===0)move(A,B,-60,noteCard('线程 a'));if(k===1)move(B,F,-50,()=>calendar(0,0,'12',.87));
 if(k===2){move(B,E,115,noteCard('历史'),q(.01));move(E,F,-98,noteCard('摘要'),q(.48))}if(k===3)move(F,D,150,noteCard('stock',blue,lilac));
 if(k===4)move([120,302],D,80,()=>page(0,0,'原表',white,.9));
 if(k===5)move(D,F,-174,noteCard('路径＋预览'));
 if(k===6){move(A,C,-124,()=>calendar(0,0,'20',.8),q(.02));move(B,E,85,noteCard('恢复'),q(.38))}
 if(k===7||k===8){let old=k===7;move(old?B:C,E,old?62:4,()=>calendar(0,0,old?'12':'20',.85),q(.02));move(E,F,-95,()=>calendar(0,0,old?'12':'20',.85),q(.39))}
 }
 function openFlow(){const A=[116,177],B=[380,170],C=[637,170],D=[125,387],E=[380,387],F=[637,388];
 arc(A,B);arc(B,F);arc(C,F);arc(D,F,-174);arc(B,C);arc(D,C,-74);
 store(...A,.95);label(116,253,'甲 · 哪天开？');cylinder(...B,'会话与转录',null,[0,1,4].includes(k));tag(380,184,k===0?'main':k>=4?'压缩点':'当前分支',ink,white,.88);
 folder(...C,'工作区笔记',k>=6?'-':'12',[2,3,7].includes(k));if(k>=6){rect(570,116,145,114,paper);calendar(594,172,'12',.90,-.05);calendar(679,172,'20',.90,.05)}
 if(k<5){gauge(...E,'128K 算例',k<3?.69:k===3?.78+.0325*u:.8125+.03125*u,k<3?'核预算':k===3?Math.floor(100+4*u)+'K '+(u===1?'可写回':'估算'):Math.floor(104+4*u)+'K '+(u===1?'可压缩':'估算'));}
 else{local(380,385,1,()=>{ellipse(-13,-11,42,42,white,green,6);poly([[18,20],[49,51]],null,green,13);tx(k===7?'读':'搜',-13,-10,31,green)});label(380,476,k===7?'memory_get':'检索工具')}
 if(k<6){local(...D,1,()=>{for(let i=2;i>=0;i--)page(5*i,-12*i+10,'索引',i?mint:white,.94)});label(125,476,'笔记索引')}
 else{glow(...D,216,132,true);[['12',rust,peach],['20',green,mint]].forEach(([d,c,f],i)=>{const y=356+62*i;rect(28,y-25,194,50,f,c,6,2);tx(d+' 日',81,y,25,c);tx('0.74',167,y,27,c,730)});label(125,476,'同分候选')}
 monitor(...F,'模型输入',k===0?'待组装':k===1?'尾段':k<=3?'12':k===4?'摘要＋尾段':k===5?'搜索中':k<=7?'两条线索':k===9?'待核实':'甲确认 20 日',k>=5||k===2);
 if(k===0)move(A,B,-78,noteCard('会话键'));if(k===1)move(B,F,35,noteCard('尾段'));if(k===2)move(C,F,89,()=>calendar(0,0,'12',.85));
 if(k===3)move(B,C,-77,noteCard('尝试追加'),q(.44));if(k===4)move(E,B,96,noteCard('摘要'),q(.44));if(k===5)move(F,D,167,noteCard('搜索'));if(k===6){move(D,F,-174,noteCard('12 · 0.74',rust,peach),q(.02));move(D,F,-174,noteCard('20 · 0.74'),q(.42))}
 if(k===7)move(D,C,-40,noteCard('路径＋行号'));if(k===8){move(C,F,112,noteCard('甲确认 20 日'));if(u>.67)tag(637,304,'12 日作废',rust,peach)}if(k===9)move(D,F,-174,noteCard('仍有冲突',rust,peach))
 }
 function compress(){
 const labels=['U1','A1','U2','A2','U3','A3','U4'];
 function msg(x,y,t,z=1){let c=t==='S'?green:t==='U3'?rust:t[0]==='U'?blue:ink,f=t==='S'?mint:t==='U3'?peach:t[0]==='U'?lilac:white;local(x,y,z,()=>{rect(-37,-33,74,66,f,c,8,2.6);tx(t,0,-6,25,c,700);rect(-20,14,40,4,c)})}
 label(34+78,103,'触发时 · 7 条');tx('前五条归档',320,104,22,green,600);tx('末两条保留',614,104,22,blue,600);
 labels.forEach((t,i)=>msg(80+98*i,167,t,k===0?.84+.16*q(i*.05):1));rect(43,212,469,5,green);rect(532,212,191,5,blue);
 const n=k===0?'U3 说“包裹要防潮”':k===1?'归档保留原文':k===2?'7 条上下文 + 1 条指令 = 8 条':k===3?'摘要只写了 12 日与 18 日':k===4?'主请求 · 3 条':k===6?'U3 仍在原文中':'下一轮 · 5 条';tx(n,381,264,27,ink,630);
 if(k===0){box(177,378,'防潮',1.16);label(177,466,'关键约束');monitor(552,373,'压缩前','7 条',true);move([472,169],[177,367],-47,noteCard('U3',rust,peach));return}
 folder(140,378,k===1&&u<.6?'归档中':'归档 · 246 字符',null,k===1||k===6);rect(88,370,104,49,gold,null,2);tx(k===1&&u<.6?'…':'前 5 条',141,395,21,ink,670);
 if(k===1){for(let i=0;i<5;i++){let v=q(.045+i*.084);const x=lerp(80+i*98,140,v),y=lerp(167,375,v);if(v<1)msg(x,y,labels[i],1-v*.28)}monitor(518,372,'保留的尾段','A3 · U4',false);return}
 if(k===2){monitor(510,372,'摘要请求',u<.64?'7 条':'8 条',true);move([328,169],[510,350],-50,noteCard('摘要指令'));return}
 if(k===3){page(508,378,'摘要 S',mint,1.34);label(508,467,'未写防潮');for(let i=0;i<5;i++){let v=q(.05+i*.08);if(v<1)msg(lerp(80+i*98,508,v),lerp(167,378,v),labels[i],1-.56*v)}return}
 if(k===6){page(512,375,'包裹要防潮',white,1.43);label(512,468,'回读示意');move([140,375],[512,375],-103,noteCard('U3',rust,peach));return}
 const target=k===4?['S','A3','U4']:['S','A3','U4','A4','U5'];target.forEach((t,i)=>{const x=(k===4?390:306)+i*94;const a=k===4?i===0?[508,375]:[80+(i+4)*98,167]:i<3?[390+i*94,375]:[704,278];const v=q(.03+i*.066);msg(lerp(a[0],x,v),lerp(a[1],375,v),t,.91)});tx('模型输入',506,464,25,green,650)
 }
 function removeFlow(){
 const A=[139,181],B=[390,181],C=[634,181],D=[390,382],E=[634,382];arc(A,B);arc(B,C);arc(A,D,22);arc(D,E);
 folder(...A,k===0||k===1&&u<.62?'长期文件':'源文件已删',k===0||k===1&&u<.62?'20':null,k<2);if(k>1||k===1&&u>.66){poly([[114,153],[163,204]],null,rust,8);poly([[163,153],[114,204]],null,rust,8)}
 cylinder(...B,'已加载的 b',k===0&&u<.67?null:'20',k===0||k===2);
 cylinder(...D,'新线程 c',null,k===3);tag(390,389,'无副本',gray,white,.83);
 const hasB=k>=2&&branch!==2,hasC=k>=3&&branch!==1;
 monitor(...C,'b 的系统提示',hasB&&(u>.62||k>2)?'20':'…',hasB);monitor(...E,'c 的系统提示',hasC&&(u>.63||k===4)?'无日期':'…',hasC);
 store(139,386,.85);label(139,469,k?'甲 · 已撤回':'甲 · 改期后');
 if(k===0)move(A,B,-79,()=>calendar(0,0,'20',.85));if(k===1)move([139,384],A,-117,noteCard('删源',rust,peach));if(k===2)move(B,C,-87,()=>calendar(0,0,'20',.85));if(k===3){move(A,D,-20,noteCard('未找到',gray,white),q(.02));move(D,E,-72,noteCard('空',gray,white),q(.4))}
 if(k===4){tag(635,310,'对照',ink,cream,.95);move([481,190],[480,376],-48,noteCard('查副本',rust,peach))}
 }
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let running=null;
class Film{
 constructor(el,id){this.el=el;this.id=id;this.branch=0;this.list=stageList(id,0);this.t=0;this.done=false;this.playing=false;this.started=false;this.visible=0;this.prevTime=0;this.raf=0;this.last=-1;
 this.get=s=>el.querySelector(s);this.c=this.get('canvas');this.g=this.c.getContext('2d');this.bar=this.get('input');this.select=this.get('select');
 this.get('.play').onclick=()=>this.playing?this.stop():this.play();this.get('.again').onclick=()=>{this.t=0;this.play()};
 this.get('.back').onclick=()=>this.jump(Math.max(0,this.now()-1));this.get('.next').onclick=()=>this.jump(Math.min(this.list.length-1,this.now()+1));
 this.bar.oninput=()=>{const val=+this.bar.value;this.stop();this.started=true;this.t=val/1000;this.paint()};
 this.select.onchange=()=>{this.stop();this.branch=+this.select.value;this.list=stageList(id,this.branch);this.last=-1;this.jump(this.list.length-1);this.el.dataset.selection=this.select.value};
 this.paint();this.tick=(time)=>{if(!this.playing)return;if(this.prevTime)this.t+=Math.min(.15,(time-this.prevTime)/1000)/SECS;this.prevTime=time;if(this.t>=this.list.length){this.t=this.list.length;this.stop();return}this.paint();this.raf=requestAnimationFrame(this.tick)}
 }
 now(){return Math.min(this.list.length-1,Math.floor(this.t))}
 jump(i){this.stop();this.started=true;this.t=i===this.list.length-1?this.list.length:i+.999;this.paint()}
 paint(){const i=this.now(),seg=this.list[i];draw(this.g,this.id,i,this.t-i,this.branch);const status=this.t>=this.list.length?'ended':this.playing?'playing':'paused';
 this.bar.max=this.list.length*1000;this.bar.value=Math.floor(this.t*1000);this.el.dataset.state=status;this.el.dataset.step=i;
 if(i!==this.last){this.get('.copy strong').textContent=seg[1];this.get('.copy span').textContent=seg[2];this.get('.count').textContent=(i+1)+' / '+this.list.length;this.c.setAttribute('aria-label',seg[1]+'。'+seg[2]);this.bar.setAttribute('aria-valuetext',(i+1)+' / '+this.list.length+' '+seg[1]);this.get('.back').disabled=i===0;this.get('.next').disabled=i===this.list.length-1;this.last=i}
 const label=this.playing?'暂停':status==='ended'?'重新播放':this.t>0?'续播':'播放';this.get('.play').setAttribute('aria-label',label);this.get('.play').title=label;
 }
 play(){if(running&&running!==this)running.stop();running=this;this.started=true;this.playing=true;if(this.t>=this.list.length-.002)this.t=0;this.prevTime=0;this.paint();cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(this.tick)}
 stop(){this.playing=false;cancelAnimationFrame(this.raf);if(running===this)running=null;this.paint()}
}
const films=[...document.querySelectorAll('.film')].map((el,i)=>new Film(el,i));
function checkView(){if(document.hidden){running?.stop();return}for(const f of films){const r=f.el.getBoundingClientRect();f.visible=Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))/Math.min(innerHeight,r.height)}if(running&&running.visible<.31)running.stop();if(reduced.matches||running)return;const f=films.filter(x=>!x.started&&x.visible>.62).sort((a,b)=>b.visible-a.visible)[0];if(f)f.play()}
const watch=new IntersectionObserver(checkView,{threshold:[0,.2,.31,.5,.62,.7,.85,1]});films.forEach(f=>watch.observe(f.el));document.addEventListener('visibilitychange',checkView);reduced.addEventListener('change',()=>{if(reduced.matches)running?.stop();else checkView()});checkView();

})();
