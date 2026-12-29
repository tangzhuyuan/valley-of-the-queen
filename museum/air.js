(()=>{
'use strict';
const {visits,first,last,step,read,rounded,snap,pixel,page,pxPerMinute}=AirData;
const $=id=>document.getElementById(id);
const x=m=>(m-first)/(last-first)*100;
const pos=(v,m)=>100-(read(v,m)-v.min)/15*100;
const tLabel=m=>m===0?'人群离场':('离场'+(m<0?'前 ':'后 ')+Math.abs(m)+' 分钟');
const short=m=>m===0?'离场时':'离场'+(m<0?'前':'后')+Math.abs(m)+'分钟';
const tracks=[$('when'),$('scanWhen')];
const dialog=$('sources');
let now=30,base=0,clock=null,held=false;
function prepare(){
 const ticks=[-90,-60,-30,0,30,60,90,120,150,180];
 document.querySelector('.ticks').innerHTML=ticks.map(t=>'<span class="'+(t===0?'zero':t===first||t===last?'bound':t%60?'minor':'')+'" style="left:'+x(t)+'%">'+(t===0?'离场':(t>0?'+':'−')+Math.abs(t))+'</span>').join('');
 visits.forEach((v,i)=>{
   const points=v.y.map((_,k)=>{const m=first+k*step;return (10*x(m)).toFixed(2)+','+pos(v,m).toFixed(2)}).join(' ');
   const shade='<defs><linearGradient id="wash'+i+'" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>';
   const plot='<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">'+shade+
     '<polygon fill="url(#wash'+i+')" points="0,100 '+points+' 1000,100"/><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
   const grid=[0,5,10,15].map(n=>'<div class="rule" style="bottom:'+n/15*100+'%"><span>'+(n+v.min)+'</span></div>').join('');
   const occupancy='<div class="stay" style="left:'+x(-v.minutes)+'%;width:'+(x(0)-x(-v.minutes))+'%"><span>'+v.minutes+' 分钟</span></div>';
   $('line'+i).innerHTML=grid+occupancy+plot+'<b class="from" id="from'+i+'"></b><b class="dot" id="dot'+i+'"></b>';
   const box=document.createElement('figure');
   box.innerHTML='<figcaption>'+v.date+' <strong id="scanValue'+i+'"></strong></figcaption><svg aria-label="第 '+v.fig+' 图原始曲线，横轴从上午八时至下午四时" role="img" viewBox="308 '+(i?603:2)+' 949 585"><image href="assets/monitoring/day.png" width="1260" height="1200"/><path d="M'+pixel(v,first)[0]+' '+v.bottom+'v9H'+pixel(v,last)[0]+'v-9" stroke="#9a362f" stroke-width="3" fill="none"/><line id="bar'+i+'" y1="'+v.top+'" y2="'+v.bottom+'" stroke-width="2.5" stroke="#b63221" stroke-dasharray="8 6"/><circle id="mark'+i+'" r="13" stroke="#bf3524" fill="none" stroke-width="5"/></svg>';
   $('scans').append(box);
   const svg=box.querySelector('svg');
   scrub(svg,(f,e)=>{
     const matrix=svg.getScreenCTM();
     const x=matrix?new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()).x:308+949*f;
     return snap((x-v.origin)/pxPerMinute);
   });
 });
 $('outcomes').innerHTML=visits.map((v,i)=>{
  const {day,percent,toFive,upperBound}=v.remaining;
  return '<div class="outcome '+(i?'winter':'summer')+'"><div><b>'+v.month+'</b><small>第 '+day+' 天还剩 '+percent+'%</small><strong>'+(upperBound?'不到 ':'')+toFive+' 天</strong></div><div class="duration"><span style="width:'+toFive/12*100+'%"></span></div></div>';
 }).join('');
 document.querySelectorAll('[data-page]').forEach(a=>{a.target='_blank';a.rel='noopener';a.href=page(+a.dataset.page)});
}
function story(m){
 if(m<-60)return ['先看人群到来之前','两次参观的起始湿度不同。上下两行的纵轴都跨 15 个百分点，曲线升降的幅度可以直接比较。'];
 if(m<-30)return ['一月的参观持续更久','按离场时刻对齐，此时一月的参观者已在主墓室内，八月那一批还未入场。图中浅色区标出各自的停留时间。'];
 if(m<0)return ['人群进来，两条线都在升高','这段时间，两批人都在主墓室里。人的呼吸和汗液蒸发给空气带来水分，墓室里的相对湿度随之升高。'];
 if(m===0)return ['在峰顶对齐两次离场','两次实验相隔近五个月。把各自离场附近的峰顶当作同一个零点，就能量出人走后相同时间内的变化。'];
 if(m<=30)return ['一月的湿度降得更快','离场后墓门仍开着。研究者估算，主墓室每小时的空气交换量，一月约 '+visits[1].airflow+' 立方米，八月约 '+visits[0].airflow+' 立方米。'];
 if(m<85)return ['冷空气更容易进入墓室','研究者认为，冬天较冷、较重的空气能沿入口下沉，带动换气。夏天的暖空气容易停在上方，墓内的空气流动较弱。'];
 if(m<125)return ['八月的曲线又抬了头','原图在这段小幅回升附近标出了关门时刻。相对湿度会随环境波动，仅凭这个小峰无法判断又有人进了墓室。'];
 return ['曲线趋平，水分还在','相对湿度只反映空气的状态。壁画和灰泥还会吸收和释放水分。往下看，两批人带来的水分分别在墓里留了多久。'];
}
function segment(){
 const distance=Math.abs(now-base);
 if(!distance)return ['已固定在'+short(base),'向左或向右拖动日轮，比较两次参观在这段时间里各自的湿度变化。虚线和空心圆标出你选的起点。'];
 const a=Math.min(now,base),b=Math.max(now,base);
 const changes=visits.map(v=>rounded(v,b)-rounded(v,a));
 const word=n=>n===0?'两端的读数相同':(n<0?'下降':'上升')+'约 '+Math.abs(n)+' 个百分点';
 const result='从'+short(a)+'到'+short(b)+'，八月'+word(changes[0])+'，一月'+word(changes[1])+'。';
 const [s,w]=changes;
 let title='这 '+distance+' 分钟里';
 if(Math.max(Math.abs(s),Math.abs(w))<=0.5)return ['这段时间的变化很小',result+'读图有误差，这样的差别很难分辨。'];
 if(s*w<0)title='两次变化方向相反';
 else if(Math.abs(s-w)<=0.5)title='两次变化幅度接近';
 else {
    const larger=Math.abs(s)>Math.abs(w)?0:1;
    title=visits[larger].month+(changes[larger]<0?'的降幅更大':'的升幅更大');
 }
 const note=a===30&&b===90?'刚离场的半小时，一月降得快。接下来这一小时，八月的降幅反而更大。':now<base?'上方数值以虚线为参照，这里按时间先后比较。':'';
 return [title+' · '+distance+' 分钟',result+note];
}
function sync(){
 const chart=$('chart');
 chart.style.setProperty('--cursor',x(now)+'%');
 chart.style.setProperty('--base',x(base)+'%');
 chart.style.setProperty('--left',x(Math.min(now,base))+'%');
 chart.style.setProperty('--span',Math.abs(x(now)-x(base))+'%');
 $('time').textContent=tLabel(now);
 $('scanTime').textContent=tLabel(now);
 const label=tLabel(now)+'，'+visits.map(v=>v.month+'相对湿度约 '+rounded(v,now)+'%').join('，');
 for(const track of tracks){track.value=now;track.setAttribute('aria-valuetext',label)}
 $('pin').lastElementChild.textContent=base?'恢复离场起点':'以此刻为起点';
 $('pin').classList.toggle('pinned',base!==0);
 $('pin').disabled=now===0&&base===0;
 $('baseline').textContent='与'+short(base)+'相比';
 $('hint').textContent=base?'起点已固定在'+short(base)+'，拖动日轮量取变化':'拖动日轮，比较两次参观的相对湿度';
 visits.forEach((v,i)=>{
    const value=rounded(v,now),change=value-rounded(v,base);
    const text='≈ '+value+'%';
    $('v'+i).textContent=text;
    $('scanValue'+i).textContent=text;
    $('d'+i).innerHTML='<b>'+(change===0?'持平':(change<0?'− ':'+ ')+Math.abs(change))+'</b><span>'+(change===0?'按估读值':'个百分点')+'</span>';
    for(const [type,m] of [['dot',now],['from',base]]){
       const obj=$(type+i);obj.style.left=x(m)+'%';obj.style.top=pos(v,m)+'%';obj.hidden=type==='from'&&now===base;
    }
    const [cx,cy]=pixel(v,now);
    $('bar'+i).setAttribute('x1',cx);$('bar'+i).setAttribute('x2',cx);
    $('mark'+i).setAttribute('cx',cx);$('mark'+i).setAttribute('cy',cy);
 });
 const [title,note]=base?segment():story(now);
 if($('event').textContent!==title||$('explain').textContent!==note){$('event').textContent=title;$('explain').textContent=note}
}
function pause(){
 clearTimeout(clock);clock=null;
 $('play').classList.remove('running');
 $('play').title=now===last?'从头播放':'播放两次参观';
 $('play').setAttribute('aria-label',$('play').title);
}
function set(m){now=snap(m);sync();if(clock===null){$('play').title=now===last?'从头播放':'播放两次参观';$('play').setAttribute('aria-label',$('play').title)}}
function scrub(el,convert){
 let id=null;
 const move=e=>{if(e.pointerId!==id)return;const rect=el.getBoundingClientRect();set(convert((e.clientX-rect.left)/rect.width,e))};
 el.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   e.preventDefault();pause();held=false;
   id=e.pointerId;el.setPointerCapture(id);
   if(el===$('drag'))$('when').focus({preventScroll:true});
   move(e);
 });
 el.addEventListener('pointermove',move);
 el.addEventListener('pointerup',e=>{move(e);if(id===e.pointerId)id=null});
 for(const type of ['lostpointercapture','pointercancel'])el.addEventListener(type,e=>{if(id===e.pointerId)id=null});
}
function play(){
 if(clock!==null){pause();held=true;$('play').title='继续回放';$('play').setAttribute('aria-label','继续回放');return}
 if(!held||now===last){base=0;set(first)}
 held=false;
 const panel=document.querySelector('.measure');
 if(panel.getBoundingClientRect().bottom>window.innerHeight&&panel.offsetHeight<=window.innerHeight)
   panel.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 $('play').classList.add('running');
 $('play').title='暂停回放';$('play').setAttribute('aria-label','暂停回放');
 function schedule(){
    if(now>=last){pause();return}
    const delay=[-60,-30,0,30,105].includes(now)?1500:300;
    clock=setTimeout(()=>{set(now+step);schedule()},delay);
 }
 schedule();
}
function showSource(){
 if(clock!==null){pause();held=true}
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
prepare();
scrub($('drag'),f=>first+f*(last-first));
tracks.forEach(track=>track.addEventListener('input',()=>{pause();held=false;set(+track.value)}));
$('pin').onclick=()=>{if(clock!==null)pause();held=false;base=base?0:now;sync()};
$('play').onclick=play;
$('source').onclick=showSource;
dialog.addEventListener('click',e=>{
 const r=dialog.getBoundingClientRect();
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
});
dialog.addEventListener('close',()=>{if(location.hash==='#sources'){try{history.replaceState(null,'',location.pathname)}catch{}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&clock!==null){pause();held=true}});
window.addEventListener('hashchange',()=>{if(location.hash==='#sources')showSource()});
sync();
if(location.hash==='#sources')showSource();
})();
