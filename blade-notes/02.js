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


function flowModel(){
 const u=val('x')/100,h1=val('tip'),g=(h1-2)/40;
 function calc(v){let H=2+40*g*v,L=40*(1-v),M=5*L*L,V=10*L;return [M/H,V/H+M*g/(H*H),V/H,H]}
 let [F,Q,q,H]=calc(u);
 $('xo').value=f(u*100,0)+' %';$('tipo').value=f(h1,2)+' m';$('cf').textContent=f(F/1000,3)+' MN';$('cq').textContent=f(Q)+' kN/m';
 $('qmessage').textContent='局部 h = '+f(H,2)+' m。只取 V/h 得 '+f(q)+' kN/m。间距变化项贡献 '+f(Q-q)+' kN/m。';
 const x=v=>46+412*v,y=v=>260-v*.67;
 let s=box(46,50-13*2,2,52,'#efbf86')+line(46,50,458,50,'#60968c',1,'3 4');
 for(let j of [-1,1])s+=line(46,50+j*26,458,50+j*13*h1,'#bde0d7',5);
 for(let z=0;z<=10;z++){let a=x(z/10),b=50-13*calc(z/10)[3]-4;s+=line(a,5,a,b,'#bcdcd4')+path('M'+(a-3)+' '+(b-5)+'l3 5 3 -5','#bcdcd4',1.4)}
 s+=line(x(u),16,x(u),261,'#ffcf92',1,'4 3')+txt(45,99,'qΣ, V/h  [kN/m]',13,'#cce3da','start');
 for(let n of [0,100,200])s+=line(46,y(n),458,y(n),'#446666')+txt(36,y(n)+4,n,13,'#bcd5d2','end');
 for(let idx of [2,1]){let d='';for(let j=0;j<=120;j++)d+=(j?'L':'M')+x(j/120)+' '+y(calc(j/120)[idx]);s+='<path d="'+d+'" stroke="'+(idx===2?'#8addd4':'#ffc07a')+'" fill="none" stroke-width="3" stroke-dasharray="'+(idx===2?'6 4':'none')+'"/>'}
 for(let j of [0,.25,.5,.75,1])s+=txt(x(j),282,j*100+'%');
 $('flow').innerHTML=s+dot(x(u),y(q),4,'#8addd4')+dot(x(u),y(Q),5,'#ffc07a')
}
control(['x','tip'],flowModel,'rForce')
const presets=[[2.4,.6],[1.2,.6],[2.4,.3]];
function plate(){
 const a=val('length'),b=val('width'),r=a/b;
 let m=0,k=Infinity;for(let j=1;j<=16;j++){let v=(j/r+r/j)**2;if(v<k){m=j;k=v}}
 const N=k*Math.PI**2/b**2;
 $('ao').value=f(a,2)+' m';$('bo').value=f(b,3)+' m';$('waves').textContent=m;$('coef').textContent=f(k,3);$('nx').textContent=f(N)+' kN/m';
 $('ratio').textContent='a/b = '+f(r,2)+'。与原板格相比，临界线载荷为 '+f(N*.36/(4*Math.PI**2),2)+' 倍。';
 [...$('platePresets').children].forEach((el,i)=>el.setAttribute('aria-pressed',presets[i][0]===a&&presets[i][1]===b))
 const w=Math.min(364,r*156),h=w/r,x=235-w/2,y=113-h/2;
 const step=w/m;
 let s=box(x,y,w,h,'#0c292f');
 const lobes=[];
 for(let k=1;k<=10;k++){
  const z=k/11,limit=Math.asin(z),lo=[],hi=[];
  for(let r=0;r<=32;r++){
   let t=limit+(Math.PI-2*limit)*(1-Math.cos(Math.PI*r/32))/2;
   let yy=Math.asin(Math.min(1,z/Math.sin(t)))/Math.PI*h;
   lo.push(f(step*t/Math.PI,2)+' '+f(yy,2));hi.unshift(f(step*t/Math.PI,2)+' '+f(h-yy,2));
  }
  const rgb=(to)=>'rgb('+to.map((c,i)=>Math.round([12,41,47][i]+(c-[12,41,47][i])*z)).join(',')+')';
  lobes.push(['M'+lo.concat(hi).join('L')+'Z',rgb([255,170,86]),rgb([100,218,200])])
 }
 for(let j=0;j<m;j++){
  s+='<g transform="translate('+(x+step*j)+' '+y+')">'+lobes.map(l=>path(l[0],l[1+j%2],.25,l[1+j%2])).join('')+'</g>';
  if(j)s+=line(x+j*w/m,y,x+j*w/m,y+h,'#aec7c3',1,'4 3')
 }
 s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="#e7f0e5" stroke-width="1.6"/>';
 for(let i=0;i<3;i++)for(let j of [-1,1]){let a=235+j*(w/2+4),b=y+h*(i+1)/4;s+=line(a+26*j,b,a,b,'#fff',1.5)+path('M'+(a+6*j)+' '+(b-4)+'L'+a+' '+b+'l'+(6*j)+' 4','#fff',1.4)}
 $('modePic').innerHTML=s+txt(235,y-14,'a = '+f(a,2)+' m',16)+txt(235,y+h+25,'b = '+f(b,3)+' m',15)+txt(235,238,'x →   ·   m = '+m,14,'#ffd19c');
}
control(['length','width'],plate,'rPlate');[...$('platePresets').children].forEach((b,i)=>b.onclick=()=>{$('length').value=presets[i][0];$('width').value=presets[i][1];plate()});
let ci=0,ti=1;
const mass=[[[18700,43000,189000],[19200,55500,218000],[12500,35800,126000],[13600,33900,118000]],[[11000,33000,131000],[16100,40900,164000],[8650,22000,82000],[10500,27500,99000]],[[10000,28000,100000],[13000,31500,154000],[6150,19000,61000],[9290,25000,68000]]];
function compare(){
 let s='';const data=mass[ci];
 for(let j=0;j<3;j++){
  let x=data[2*ti][j],y=data[2*ti+1][j];s+='<div class="compareRow"><b>'+[5,10,20][j]+' MW</b>';
  [x,y].forEach((v,i)=>{s+='<div class="row"><span class="key '+(i?'c2':'')+'">'+(i?'加筋':'夹芯')+'</span><span class="code">'+v.toLocaleString('en-US')+' kg</span></div><div class="rail"><i style="width:'+(v*100/Math.max(x,y))+'%;background:'+(i?'#b5592a':'#006960')+'"></i></div>'})
  let d=(y/x-1)*100;s+='<div class="diff">加筋相对夹芯 '+(d>0?'+':'')+f(d)+'%</div></div>'
 }$('compare').innerHTML=s;$('which').textContent='表 4.'+[10,12,13][ci]+'　·　'+((ci===0&&ti===1)?'5 MW 算例的夹芯方案更轻，10 MW 与 20 MW 算例的加筋方案更轻。':'当前三个尺度下，夹芯方案的优化质量均更低。')+'这些数值是计算结果，不是实测量产重量。'
}
selectTabs('carbon',i=>{ci=i;compare()});selectTabs('tailor',i=>{ti=i;compare()},1);
const cases=[['../media/assets/69b7fa93c02f2b4bf2f8541abee74b6c83c99037dbff3f04d752bad9b78a418a.jpg','图 5.42　梁帽拉压','截面分析和有限元在梁帽轴向应变上相近，能支持对整体抗弯响应的判断。它没有直接测量局部脱粘。'],['../media/assets/a92ceb3329f90b9eb87ca72aea97ef043c81eba86e4f07b012821819abf4ca42.jpg','图 5.44　外蒙皮剪切','后缘一侧也有较大的剪应变。即使关注对象是主梁，也应查看与它相连的外壳如何传递扭矩。'],['../media/assets/851925cd0d9f48cba6a3bf2de01a15b5faf370f9e29828b2a314ebd0f0d01348.png','图 6.19　载荷鞍座','主加载鞍座位于约 11 m 站位，另在 18 m 与 23 m 处配重以调整弯矩分布。载荷引入位置决定了受考核区域。']];
selectTabs('record',i=>{let a=cases[i];$('evidence').src=a[0];$('evidence').alt=$('evTitle').textContent=a[1];$('evText').textContent=a[2]});

for(let img of document.querySelectorAll('.zoom')){img.tabIndex=0;img.setAttribute('role','button');img.title='放大查看';img.onclick=()=>{$('desc').textContent=$('full').alt=img.alt;$('full').src=img.src;$('full').className='';$('scale').textContent='查看细节';$('zoom').showModal();$('viewer').scrollTo(0,0)};img.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();img.click()}}}
$('scale').onclick=()=>{$('scale').textContent=$('full').classList.toggle('expanded')?'适应窗口':'查看细节'};$('close').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
document.querySelectorAll('.src a').forEach(a=>{a.target='_blank';a.rel='noreferrer noopener'});
function progress(){$('track').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'}window.addEventListener('scroll',progress,{passive:true});progress()
