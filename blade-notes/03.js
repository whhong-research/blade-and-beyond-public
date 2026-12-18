const $=id=>document.getElementById(id);
function selectTabs(id,fn,start=0){
 const buttons=[...$(id).querySelectorAll('button')];
 function choose(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));fn(i)}
 buttons.forEach((b,j)=>b.onclick=()=>choose(j));choose(start);
}
function control(ids,fn,reset){
 const nodes=ids.map($), values=nodes.map(e=>e.defaultValue);
 nodes.forEach(n=>n.oninput=fn);
 $(reset).onclick=()=>{nodes.forEach((n,j)=>n.value=values[j]);fn()};fn();
}
function val(id){return Number($(id).value)}
const f=(x,n=1)=>x.toFixed(n);
function line(x1,y1,x2,y2,c='#91bbb3',w=1,d=''){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>'}
function txt(x,y,s,sz=13,c='#e2eee9',a='middle'){return '<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+sz+'">'+s+'</text>'}
function dot(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
function path(p,c,w=2,fill='none'){return '<path d="'+p+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'"/>'}
function box(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}


const roots=[
['../media/assets/65047a3c3a5243bea7a8f6068e8e9d8c896dac5325eb22cfa41502db9f08bdad.jpg','../media/assets/4450382d36f558b80ef0acdcd1056422e2b8901680283ad53749dc4a8e12598d.jpg','轴向载荷通过连续环形接头的胶层，在金属与复材之间传递。','关注金属端部的应变协调、厚胶层和附加重量。局部峰值不能用全周平均值替代。','STAR 图 3.6、3.7。整体接头示意和 Zond Z-50 的钢制根部接头。'],
['../media/assets/096694455f18174e2a182bc3d3e89c7f8a63acdc883c97b05dd6049128767bda.jpg','../media/assets/0589e16cb78a0209b0a1f288c3b3b790050ecdbf013578a157ad8658a4d32c88.jpg','螺杆依靠内螺纹加载，金属螺套通过环绕的胶层把力传给根部厚层合板。','关注同轴度、环形间隙、埋入端刚度突变和界面完整性。图中螺套内部有减薄过渡。','STAR 图 3.8、3.9。螺套连接示意和 Vestas V80 的胶接螺套。'],
['../media/assets/ba2cea06d8bd32fa491b393696de50a126014d342642103fc2dc3a86472b841f.jpg','../media/assets/d138cddb55952677722017b79b1c6af66fbcc934799d4a46ad594d0017e07742.jpg','轴向螺杆通过横向圆柱螺母，靠孔壁接触把载荷引入复材。','检查两个孔的相交位置、垂直度、孔边承压和钻孔损伤。螺杆与螺母可单独更换，层合板损伤则需要另外评估。','STAR 图 3.10、3.11。T 型螺栓示意和 Euros EU-51 的连接实物。']];
selectTabs('roots',i=>{let a=roots[i];$('sectionA').src=a[0];$('photoA').src=a[1];$('chain').textContent=a[2];$('checks').textContent=a[3];$('rootNotes').textContent=a[4]+' 来源见文献 [2]。';$('sectionA').alt=a[4]+'（剖面）';$('photoA').alt=a[4]+'（实物）'},1);
function ring(){
 const n=val('n'),R=val('R'),ang=val('ang'),p=ang*Math.PI/180,r=100+12*R,cx=233,cy=160,A=80000/(n*R);
 $('no').value=n;$('Ro').value=f(R)+' m';$('ango').value=ang+'°';
 let s='',max=0;
 for(const radius of [r-12,r+12])s+='<circle cx="233" cy="160" r="'+radius+'" fill="none" stroke="#77a399" stroke-width="1.3"/>';
 let dx=Math.cos(p),dy=-Math.sin(p);
 s+=line(cx-137*dy,cy+137*dx,cx+137*dy,cy-137*dx,'#d0e6d9',1,'5 4')+line(cx,cy,cx+r*dx,cy+r*dy,'#ffb87c',2)+dot(cx,cy,3,'#eee');
 for(let i=0;i<n;i++){
 let t=2*Math.PI*i/n,F=Math.cos(t-p);max=Math.max(max,A*F);let x=cx+r*Math.cos(t),y=cy-r*Math.sin(t);
 s+=dot(x,y,1.5+Math.min(7,230/n)*Math.abs(F),F>=0?'#ffad6f':'#6cdbd3');
 }
 s+='<circle cx="'+(cx+r)+'" cy="160" r="11" stroke="#fff" stroke-width="1.5" fill="none"/>'+txt(cx+r+19,165,'0°',16,'#fff','start')+txt(233,16,'90°',14)+txt(233,318,'270°',14)+txt(68,165,'180°',14);
 $('ring').innerHTML=s;$('peak').textContent=f(max)+' kN';$('fzero').textContent=f(Math.abs(A*dx)<1e-6?0:A*dx)+' kN';$('pitch').textContent=f(2000*Math.PI*R/n)+' mm'
}
control(['n','R','ang'],ring,'rRing')
const steps=[
['../media/assets/e7d66b48a34330f3bacdb50333425761021be62d08ac1856cd30930e6da5646d.jpg','图 4.7　外蒙皮铺放','模具给出外表面。长尺寸织物需要顺应曲率，转角和厚度过渡区尤其容易积累余量。','观察点：纤维主方向是否沿预定路径，抽真空压实前后是否出现架桥、滑移或局部折叠？'],
['../media/assets/8bc690aa2f87483e5e5c30eb9fe4cb014487b688fb8d1bbe4d545e8757e6140a.jpg','图 4.8　泡沫芯材就位','芯材边界要与梁帽和实体铺层的过渡匹配。芯材既提供面板间距，也可能借表面沟槽参与树脂分配。','观察点：坡口与拼缝附近的厚度、导流和富树脂区，如何影响最终内轮廓？'],
['../media/assets/b2ae353b9105b8b7f3584349320576ae6bc90bab1a82e8cc76b90faa737bfaac.jpg','图 4.11　KC-51 叶片装配','一侧腹板翻边可直接接近，另一侧即将随上模闭合而被遮挡。','观察点：翻边宽度与试合间隙如何测量，压合后能否验证连续覆盖？'],
['../media/assets/897e9609066469b494db0767b3191b4e4a879aad6778148d2541bb3f6f702113.jpg','图 4.12　固化后脱模','壳体离开模具支承，吊点和托架开始影响挠曲。外形检查与内部接头验证要分别记录。','观察点：记录检测时的支承条件，怎样区分回弹、重力挠曲与制造偏差？'],
['../media/assets/8d0472df8f81c97cb371a6ea71d030db30ce8e91202580fb9eed7ba921084af6.jpg','图 4.13　T 型螺栓孔加工','以根部端面和节圆为基准建立定位，在固化后的层合板上形成相交孔系。','观察点：节距、轴线交点、孔壁损伤和端面精度，哪一项偏差会引入螺杆弯曲？']];
selectTabs('steps',i=>{let a=steps[i];$('stepImg').src=a[0];$('stepImg').alt=$('stepName').textContent=a[1];$('stepWhat').textContent=a[2];$('stepAsk').textContent=a[3]},2);
let gi=1;
function gap(){
 const g=val('gap'),dose=val('glue'),t=dose*5;
 $('go').value=f(g,2)+' mm';$('glo').value=f(dose,2)+' L';
 let y=v=>211-17*v,x=u=>45+410*u,height=u=>g+(gi===1?-2*Math.cos(Math.PI*2*u):gi===2?4*u-2:0);
 let s='',need=0,lack=0,extra=0,p='';
 for(let i=0;i<200;i++){
 let u=(i+.5)/200,h=height(u);need+=h*.001;lack+=Math.max(0,h-t)*.001;extra+=Math.max(0,t-h)*.001;
 s+=box(x(i/200),y(Math.min(h,t)),2.12,17*Math.min(h,t),'#449992');
 if(h>t)s+=box(x(i/200),y(h),2.12,17*(h-t),'#cc5e4d');
 }
 for(let i=0;i<=200;i++)p+=(i?'L':'M')+x(i/200)+' '+y(height(i/200));
 for(let j=0;j<=10;j+=2)s+=line(45,y(j),455,y(j),'#add9cd',.5,'1 4')+txt(32,y(j)+4,j,14,'#ddf3ef','end');
 s+=txt(26,18,'mm',14)+path(p,'#fff',2.7)+line(45,y(t),455,y(t),'#ffbf72',2.5,'6 5')+line(45,211,455,211,'#ddf3ef',2);
 for(let j=0;j<=4;j++)s+=txt(x(j/4),234,(j/2)+' m',14);
 $('gapPic').innerHTML=s;$('need').textContent=f(need,3)+' L';$('lack').textContent=f(lack,3)+' L';$('extra').textContent=f(extra,3)+' L';
}
selectTabs('gapTabs',i=>{gi=i;gap()},1);control(['gap','glue'],gap,'rGap');$('rGap').addEventListener('click',()=>$('gapTabs').children[1].click());
function phase(){
 const d=val('delta')*Math.PI/180,u=val('time')/100;
 $('do').value=val('delta')+'°';$('tmo').value=val('time')+'%';
 const sig=t=>2*Math.sin(2*Math.PI*t),tau=t=>Math.sin(2*Math.PI*t+d);
 let x=t=>32+182*t,y=v=>136-v*44,X=t=>365+46*sig(t),Y=t=>136-74*tau(t),l='',q='',o='';
 let s=txt(123,20,'σ , τ   /   MPa',15)+txt(365,20,'τ   /   MPa',15);
 for(let j=-2;j<3;j++)s+=line(32,y(j),214,y(j),'#749893',.8)+txt(16,y(j)+5,j,13);
 s+=line(32,48,32,224)+line(264,136,465,136)+line(365,46,365,226)+txt(273,154,'−2')+txt(457,154,'2')+txt(352,65,'1')+txt(347,214,'−1')+txt(365,260,'σ  /  MPa',15)+txt(123,260,'0  →  T',14);
 for(let j=0;j<=180;j++){let t=j/180,k=j?'L':'M';l+=k+x(t)+' '+y(sig(t));q+=k+x(t)+' '+y(tau(t));o+=k+X(t)+' '+Y(t)}
 s+=path(l,'#ffb56d',2.5)+path(q,'#65d2c4',2.5)+path(o,'#ffcd8b',2.5)+line(x(u),46,x(u),230,'#fff',1,'4 3')+dot(x(u),y(sig(u)),4,'#fff')+dot(x(u),y(tau(u)),4,'#fff')+dot(X(u),Y(u),5,'white');
 $('phasePic').innerHTML=s;$('sigma').textContent=f(+sig(u).toFixed(3),2);$('tau').textContent=f(+tau(u).toFixed(3),2);$('phasemsg').textContent=val('delta')%180===0?'两个分量成固定比例，应力路径退化为直线段。':'路径为椭圆，同一个正应力值可以对应不同的剪应力。'
}
control(['delta','time'],phase,'rPhase');
const events=[
['试验起点　·　先考核 13 m 之外','主要加载鞍座中心约在 11 m 处。18 m 和 23 m 处配重调整弯矩分布，首阶段针对 13 m 以外的叶段。','配重改变的是弯矩分布。不能据一个叶根弯矩断定所有截面均达到了目标。',13,27.184],
['约 18 万次满载循环　·　14.2 m','此处记录到长约 11 cm 的后缘分离。团队持续跟踪分离长度，第一阶段完成 100 万次目标循环。','这是后缘分离的位置与出现时点。它与后来 16–18 m 的腹板异常分属不同记录。',14.2,14.2],
['增加内段载荷　·　16–18 m','应变与刚度数据基本未变，局部声发射却增加。内部影像显示腹板明显运动并疑似开裂。首件制造中该区域曾修整腹板高度并加固。','报告提出修整造成的应力集中可能参与起裂。仅靠声发射与位置重合，无法把它确定为唯一原因。',16,18],
['修补后升载　·　近 18 m 再次活跃','在腹板背面补强并重新封合后缘后，团队分级升载。视频观察到腹板屈曲，载荷维持在 130%。近 18 m 区域重新出现较强活动。','红点为声发射活跃区的近似定位。全程循环数包含修补前后不同工况。',18,18]];
function eventStep(i){
 let [title,desc,note,a,b]=events[i],x=v=>27+445*v/27.184;
 let s=path('M27 69L132 53Q270 62 472 83L472 90Q270 98 132 111L27 106Z','#29585c',1.6,'#dce9e2');
 s+=a===b?dot(x(a),81,6,'#b84021'):box(x(a),65,x(b)-x(a),35,'#bc6049aa');
 s+=txt(Math.max(65,Math.min(418,x((a+b)/2))),28,(a===b?a:a+'–'+f(b,1))+' m',16,'#9d401a')+line(x((a+b)/2),36,x((a+b)/2),74,'#b04e33',1.5);
 for(let v of [11,18,23]){let l=x(v);s+=path('M'+l+' 108l-7 14h14Z','#135554',1,'#156966')+txt(l,140,v+' m',14,'#155653')}
 s+=line(27,163,472,163,'#8fae9e')+txt(26,185,'0 m',14,'#395353','start')+txt(470,185,'27.2 m',14,'#395353','end');
 $('eventMap').innerHTML=s;$('eventHead').textContent=title;$('eventFact').textContent=desc;$('eventLimit').textContent=note;$('testImg').src=i===0?'../media/assets/851925cd0d9f48cba6a3bf2de01a15b5faf370f9e29828b2a314ebd0f0d01348.png':'../media/assets/97d3a67d59f973697a83fa32233df7ab39b0de017a98d746dcd81bff16b8a86e.jpg';$('testImg').alt=i?'NREL 的 STAR 疲劳试验台，非损伤特写':'疲劳试验鞍座布置';
}
selectTabs('events',eventStep,0)

for(let img of document.querySelectorAll('.zoom')){img.tabIndex=0;img.setAttribute('role','button');img.title='放大查看';img.onclick=()=>{$('desc').textContent=$('full').alt=img.alt;$('full').src=img.src;$('full').className='';$('scale').textContent='查看细节';$('zoom').showModal();$('viewer').scrollTo(0,0)};img.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();img.click()}}}
$('scale').onclick=()=>{$('scale').textContent=$('full').classList.toggle('expanded')?'适应窗口':'查看细节'};$('close').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
document.querySelectorAll('.src a').forEach(a=>{a.target='_blank';a.rel='noreferrer noopener'});
function progress(){$('track').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'}window.addEventListener('scroll',progress,{passive:true});progress()
