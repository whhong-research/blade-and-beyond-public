
const $=id=>document.getElementById(id);
const srcs=["../media/assets/3d0997147bc3c8ee135efa577bdd6e9f0f2f4342c3a5db6247c687d9f99794f3.webp","../media/assets/e7ffd73f443965c5d65e2a56a7d0d7440548ec75666acbc0f6725debc56003cc.webp","../media/assets/7a78509e04126d4a94d7b63c4fa88229c821b56e734dce620f5308d283bb93fd.webp","../media/assets/14771b6623d8a7c637b35e52681d6541d270127169295a91aba3da0ae9a896b9.webp","../media/assets/e06c130e661cbb416d2dad9f247a4a586b78dbe18ea6204146f1255d41359433.webp","../media/assets/50ba00fc64ef03f7b6cb344f388d465b7e97d0b51730a8c980be3d7633f7d4d1.webp","../media/assets/efb377695ea93e0ebb5d7865bae621e69e016e452e6c8ff283ac52eba55e9f18.webp","../media/assets/fbb78ad5cd7d1c315ccd2efe46bcae20ba151910e09c36b11541431928a2f6ea.webp","../media/assets/e3fb29c57919602ef455d8dd054d806ccb36e7cf2303f2a21384d19c22584d9e.webp","../media/assets/2fdd1b001651aafcbecf3621c2f66d7711f1387051e6c64cd70081a63086d2f2.webp","../media/assets/1ca4bc8e433953293eb73bc6e66f7168e4d23a3b0d9715a13ac19d56cc7146fc.webp"];
const notes=[
['圆筒根部','双腹板还未出现。图中各中心标记近乎重合。比较下一站，留意圆筒怎样过渡到带后缘的截面。'],
['根部过渡','已能看到倾斜的两道腹板。此处截面较厚，沿图中横、纵坐标读数比肉眼比较图幅可靠。'],
['接近最大弦长','该站距根部约 23.4 m，仍在最大弦长位置内侧。观察腹板向后缘一侧延伸出去的宽壁板。'],
['肩部外侧','与 20% 站相比，弦向轮廓已收窄。截面厚度仍然较大，两侧梁帽之间的有效力臂也较大。'],
['中内段','前后缘的增强层与上、下梁帽分处不同方向。两组间距分别影响摆振和挥舞刚度。'],
['叶片中段','报告图题将该站记为 50%，图内标注为 0.501。这里按名义中点定位，不对截面作插值。'],
['中外段','以双腹板之间的区域为参照，比较前缘闭合区域和后缘壁板。注意中心标记沿弦向的相对位置。'],
['典型双腹板截面','两侧深灰色区域是碳纤维梁帽。黑色菱形标注广义剪切中心，红点标注质心，两者没有重合。'],
['外段收缩','与 70% 站相比，图上的翼型仍占据大部分画幅，但坐标刻度已有变化。沿纵坐标比较梁帽之间的距离。'],
['近尖部','仍可见两道腹板。它们在约 95% 叶长结束，下一张图是叶尖，不能由此确定中间每一层铺层的终止位置。'],
['叶尖','双腹板已终止。横坐标范围只有数十厘米，图像单独放大显示。回看根部，可以比较两种无腹板截面的不同任务。']];
function showSection(){
 const x=+$('span').value,i=x/10,dist=(1.17*x).toFixed(1);
 $('location').textContent=x+'% · '+dist+' m';$('cut').style.left=(1.45+0.968*x)+'%';$('span').setAttribute('aria-valuetext','叶长的'+x+'%，距根部'+dist+'米');
 $('cross').src=srcs[i];$('cross').alt='IEA 15 MW 叶片 · '+x+'% 截面';$('zone').textContent=notes[i][0];$('observe').textContent=notes[i][1];
 $('fign').textContent=i===7?'FIG. 2-6':'FIG. A-'+(i<7?i+1:i);$('meter').textContent='距叶根约 '+dist+' m　/　图中单位 m';
 for(const b of $('skip').children)b.setAttribute('aria-pressed',+b.dataset.s===x)
}
$('span').oninput=showSection;for(const b of $('skip').children)b.onclick=()=>{$('span').value=b.dataset.s;showSection()};showSection();
function line(x,y,z,w,c='#b3d3ca',s=1){return '<line x1="'+x+'" y1="'+y+'" x2="'+z+'" y2="'+w+'" stroke="'+c+'" stroke-width="'+s+'"/>'}
function rect(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
function label(x,y,s){return '<text fill="#e3eeee" x="'+x+'" y="'+y+'" font-size="14" font-family="monospace">'+s+'</text>'}
function refresh(){
 let h=+$('h').value,t=+$('t').value,a=79-25*h,b=158-a,u=79-t*.93,v=158-u;
 $('ho').value=h.toFixed(2)+' m';$('to').value=t+' mm';$('force').value=(30/h).toFixed(2)+' MN';$('rigidity').value=(((t+2)/32)**2).toFixed(2)+' ×';
 const dim=(a,b,k)=>line(270,a,270,b)+line(263,a,277,a)+line(263,b,277,b)+label(282,83,k);
 $('couple').innerHTML=line(14,79,251,79,'#518180')+rect(58,a,6,b-a,'#82b5af')+rect(203,a,6,b-a,'#82b5af')+rect(31,a-5,201,10,'#ffbb7d')+rect(31,b-5,201,10,'#9fdbd3')+dim(a,b,'h')+label(6,a+4,'+F')+label(6,b+4,'−F')+label(93,74,'M = F h');
 $('sandwich').innerHTML=rect(29,u,207,v-u,'#56847f')+Array.from({length:13},(_,i)=>line(30+i*15,v,45+i*15,u,'#7ba29e')).join('')+rect(29,u-4,207,4,'#ffd095')+rect(29,v,207,4,'#ffd095')+dim(u-2,v+2,'d')+label(105,84,'t');
}
$('h').oninput=$('t').oninput=refresh;$('reset').onclick=()=>{$('h').value=1.5;$('t').value=30;refresh()};refresh();
const data=[
['安装成本 · 万美元',[336.6,360.2,410],1,'木材方案的安装成本估算最低。这个指标没有包含年发电量的差异。'],
['年发电量 · GWh',[19.21,20.56,19.80],2,'玻纤方案预计每年比木材多发 1.35 GWh。发电量较高的一方同时需要更高的初始投资。'],
['度电成本 · 美分/kWh',[3.32,3.33,3.90],2,'木材与玻纤的差距仅 0.01 美分/kWh。报告还把较低的项目风险列为选择木材的原因。'],
['叶尖速度 · ft/s',[350,400,325],0,'报告采用的叶尖速度各不相同。玻纤方案风轮直径 402 ft，另两项均为 400 ft。']];
function bars(k){const [unit,v,d,n]=data[k];$('units').textContent=unit;$('bars').innerHTML=v.map((x,i)=>'<div class="bar"><div>'+['层积木材','玻纤','钢'][i]+'</div><span><i style="width:'+100*x/Math.max(...v)+'%;background:'+['#a95528','#007368','#697e8c'][i]+'"></i></span><b>'+x.toFixed(d)+'</b></div>').join('');$('summary').textContent=n;Array.from($('costTabs').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===k))}
Array.from($('costTabs').children).forEach((b,i)=>b.onclick=()=>bars(i));bars(2);
for(let img of document.querySelectorAll('.zoom')){img.tabIndex=0;img.setAttribute('role','button');img.title='放大查看';img.onclick=()=>{$('desc').textContent=$('full').alt=img.alt;$('full').src=img.src;$('full').className='';$('scale').textContent='查看细节';$('zoom').showModal();$('viewer').scrollTo(0,0)};img.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();img.click()}}}
$('scale').onclick=()=>{$('scale').textContent=$('full').classList.toggle('expanded')?'适应窗口':'查看细节'};$('close').onclick=()=>$('zoom').close();$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
document.querySelectorAll('.src a').forEach(a=>{a.target='_blank';a.rel='noreferrer noopener'});
function progress(){$('track').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'}window.addEventListener('scroll',progress,{passive:true});progress()
