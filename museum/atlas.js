'use strict';
const $=id=>document.getElementById(id),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const keys=Object.keys(tombs).reverse(),gate=k=>k.startsWith('G');
const s={map:location.hash==='#map',n:location.hash==='#map'?66:0,layer:false,key:'',face:'',page:0,img:false,raw:false};
let results=[],limit=12;
const opts=(el,title,items)=>$(el).innerHTML='<option value="">'+title+'</option>'+items.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
for(const [id,t] of [['type','全部题材'],['part','全部部位']])opts(id,t,[...new Set(records.map(r=>r[id]))].map(x=>[x,x]));
const count=(d,f)=>d.filter(f).length;
function action(a,t,sel=false,more=''){return '<button type="button" '+a+' aria-pressed="'+sel+'" '+more+'>'+t+'</button>'}
function clearRoom(){s.key='';s.face='';s.raw=false}
function clearFilters(){clearRoom();s.img=false;$('q').value=$('part').value=$('type').value=''}
function navigate(map){
 s.map=map;
 if(map&&!s.n)s.n=66;
 try{history.replaceState(null,'',map?'#map':'#db')}catch{}
 render();
}
function render(page=0){
 s.page=page;
 const map=s.map,t=tombs[s.n],q=$('q').value.trim().toLowerCase(),part=$('part').value,type=$('type').value;
 $('map').hidden=!map;$('space').hidden=map;
 $('dbTab').classList.toggle('on',!map);$('mapTab').classList.toggle('on',map);
 $('dbTab').setAttribute('aria-current',map?'false':'page');$('mapTab').setAttribute('aria-current',map?'page':'false');
 $('images').setAttribute('aria-pressed',s.img);
 $('insight').hidden=!(q==='亡灵书'||q==='book of the dead');
 const common=records.filter(r=>(!s.img||r.kind==='场景对照')&&(!type||r.type===type)&&(!part||r.part===part)&&(!q||[r.id,tombs[r.n].title,r.name,r.room,r.location,r.title,r.desc,r.label,r.pos,r.note,r.audit,...r.photos.map(p=>p.id)].join(' ').toLowerCase().includes(q)));
 $('tombs').innerHTML=(map?'':action('data-n="0"','全部墓葬 <b>'+common.length+'</b>',!s.n))+keys.map(n=>action('data-n="'+n+'"','QV'+n+' <span>'+tombs[n].title+'</span> <b>'+count(common,r=>r.n==n)+'</b>',s.n==n)).join('');
 let subset=common.filter(r=>!s.n||s.n===r.n);
 if(!map){
  $('space').disabled=!s.n;
  opts('space',s.n?'全部空间':'先选择墓葬',s.n?Object.entries(t.rooms).map(([k,v])=>[k,v.name]):[]);$('space').value=s.key;
 }else{
  const spaces=Object.entries(t.rooms).filter(([k])=>gate(k)===s.layer);
  const num=k=>count(subset,r=>r.key===k);
  const val=k=>records.some(r=>r.n===s.n&&r.key===k)?num(k):'–';
  const max=Math.max(1,...spaces.map(([k])=>num(k)));
  $('mapName').textContent='QV'+s.n+'　'+t.title;
  $('layers').innerHTML=[false,true].map(g=>action('data-layer="'+Number(g)+'"',(g?'门道':'房间与石阶')+' · '+count(subset,r=>gate(r.key)===g),g===s.layer)).join('');
  $('plate').innerHTML='<img src="assets/plan'+s.n+'.png" alt="QV'+s.n+' 原测绘图局部">'+(s.raw?'':spaces.map(([k,a])=>action('data-k="'+k+'"',val(k),k===s.key,'class="pin '+(!num(k)?'empty':'')+'" style="left:'+a.x/t.w*100+'%;top:'+a.y/t.h*100+'%" title="'+a.name+' · '+val(k)+'" aria-label="'+a.name+' · '+val(k)+'"')).join(''));
  $('hide').textContent=s.raw?'显示标记':'查看底图';
  $('places').innerHTML=action('data-k=""','本图层合计 <b>'+spaces.reduce((a,[k])=>a+num(k),0)+'</b>',!s.key)+spaces.map(([k,a])=>action('data-k="'+k+'"','<span>'+a.name+'</span><i><em style="width:'+num(k)/max*100+'%"></em></i><b>'+val(k)+'</b>',s.key===k)).join('');
  $('credit').innerHTML='底图取自 Theban Mapping Project，Walton Chan 绘于 2021 年。黑色圈号为原图注记，彩色标记仅定位空间。'+(s.n===44?'图中 QV43 above 是相邻墓的投影，未计入。':'')+'　'+pdf(s.n);
  subset=subset.filter(r=>gate(r.key)===s.layer);
 }
 const area=subset.filter(r=>!s.key||r.key===s.key);
 const faces=[...new Set(area.map(r=>r.pos))];
 if(!faces.includes(s.face))s.face='';
 const plan=map&&s.key?wallPanel(area):'';
 // The plan already opens whole walls. Keep separate controls only for
 // finer subdivisions and positions with no corresponding wall line.
 const parts=faces.filter(f=>{
   const name=wallName(area.find(r=>r.pos===f));
   return !name||!plan.includes('data-wall="'+name+'"')||area.some(r=>wallName(r)===name&&r.pos!==f);
 });
 const note=s.n===44&&s.key==='GB'?'B 门道经拓宽后重新抹灰、雕刻，未施彩。右侧仅存玛阿特残像。':s.n===55?({Ba:'Ba 侧室仅见灰泥和少量人物线描，原目录未单列装饰条目。',Ca:'原文说明 Ca 侧室已开凿完成，未作装饰。',D:'原文说明 D 后室没有装饰，门道另有记录。',GBa:'原文明确 Ba 门道未作装饰。'}[s.key]||''):'';
 const extra=parts.map(f=>action('data-face="'+esc(f)+'"',area.find(r=>r.pos===f).location+' · '+count(area,r=>r.pos===f),s.face===f)).join('');
 const resetFace=s.face?action('data-face=""','清除位置筛选 ×'):'';
 const positions=plan&&parts.length>2
   ?'<details class="positions"'+(parts.includes(s.face)?' open':'')+'><summary>细查墙段与其他位置（'+parts.length+'）</summary><div>'+extra+'</div></details>'
   :extra;
 $('walls').innerHTML=!map||!s.key?'':plan+(note?'<p>'+note+' '+link(t.url,'查看房间说明')+'</p>':'')+
   (!plan&&extra?'<h3>'+t.rooms[s.key].name+'</h3>':'')+resetFace+positions;
 results=area.filter(r=>!s.face||r.pos===s.face);
 $('count').textContent=(s.n?'QV'+s.n+'　':'')+(s.key?t.rooms[s.key].name+' · ':'')+results.length+' 条装饰著录';
 $('csv').disabled=!results.length;
 $('list').innerHTML=results.length?'<div class="row head"><span>研究编号</span><span>空间</span><span>壁面 / 构件</span><span>内容摘要</span><span>题材</span></div>'+results.slice(page*limit,page*limit+limit).map(r=>'<button class="row" data-id="'+r.id+'"><span class="entryID"><img loading="lazy" alt="" src="'+r.photos[0].file+'">'+r.id+'</span><span>'+r.name+'</span><span>'+r.location+'</span><strong>'+esc(r.title)+(r.photos.length?' <small>'+r.kind+'</small>':'')+(r.note||[18,20,33,59].includes(r.i)?' <small>待核</small>':'')+'</strong><span>'+r.type+'</span><b>›</b></button>').join(''):'<p class="none">'+(note?'该空间无单列著录。':'当前范围内没有匹配的著录。可更换墓葬、空间或筛选条件。')+'</p>';
 $('pages').innerHTML=results.length<=limit?'':action('data-page="'+(page-1)+'"','‹ 上页',false,page?'':'disabled')+'　'+(page+1)+' / '+Math.ceil(results.length/limit)+'　'+action('data-page="'+(page+1)+'"','下页 ›',false,(page+1)*limit>=results.length?'disabled':'');
}
function link(h,t){return '<a target="_blank" rel="noopener" href="'+esc(h)+'">'+t+' ↗</a>'}
function pdf(n){return link('assets/QV'+n+'.pdf','完整测绘图 PDF')}
function show(html){const d=$('detail');d.querySelector('article').innerHTML=html;d.showModal();d.scrollTop=0}
const bounds={
 44:{B:[97,91,169,118],Ba:[76+41,39,147,85],Bb:[102,124,132,170],C:[177,90,316,121],D:[327,85,364,126]},
 55:{B:[155,24,216,75],C:[224,39,296,65]},
 66:{B:[485,142,710,365],Ba:[506,495,725,620],C:[754,289,1000,409],D:[1059,199,1504,558],Da:[1072,59,1173,164],Db:[1540,298,1633,457],Dc:[1056,593,1149,689]}
};
const compass={Northeast:'东北壁',Southwest:'西南壁',Northwest:'西北壁',Southeast:'东南壁',West:'西壁',East:'东壁',North:'北壁',South:'南壁'};
function wallName(r){
 const m=r.pos.match(/\((\w+)\) wall/i);
 if(!m||!compass[m[1]])return '';
 if(r.n===66&&r.key==='B'&&r.i>=105&&r.i<=109)return '凹室'+compass[m[1]];
 if(r.n===66&&r.key==='D'&&/west.*niche/i.test(r.pos))return '西壁龛';
 return compass[m[1]];
}
function wallPanel(area){
 if(!s.key||s.layer||!area.length)return '';
 const t=tombs[s.n],dim=bounds[s.n]?.[s.key];
 if(!dim)return '';
 const groups=[...new Set(area.map(wallName).filter(Boolean))];
 if(!groups.length)return '';
 const [l,u,r,b]=dim;
 const w=r-l,h=b-u,sw=s.n===66?['西壁','北壁','东壁','南壁']:['东南壁','西南壁','西北壁','东北壁'];
 if(!groups.some(name=>sw.includes(name)))return '';
 const factor=Math.max(w/66,h/34),vw=100*factor,vh=56*factor;
 const ox=(l+r-vw)/2,oy=(u+b-vh)/2;
 const left=x=>(x-ox)/vw*100,top=y=>(y-oy)/vh*100;
 let image='<img alt="所选空间的测绘图局部" src="assets/plan'+s.n+'.png" style="width:'+100*t.w/vw+'%;left:'+left(0)+'%;top:'+top(0)+'%">';
 for(const name of groups){
  const list=area.filter(x=>wallName(x)===name),side=sw.indexOf(name);
  const attr='data-wall="'+name+'"',desc=name+' · '+list.length;
  if(side<0)continue;
  let [x,y,len,angle]=[[l+w/2,u,w,0],[r,u+h/2,h,90],[l+w/2,b,w,0],[l,u+h/2,h,90]][side];
  if(s.n===66&&s.key==='C'){angle+=11;if(side===1)y+=22;if(side===3)y-=22}
  if(s.n===55&&s.key==='C')angle+=1.5;
  if(s.n===66&&s.key==='Ba')angle-=2;
  const pos='left:'+left(x)+'%;top:'+top(y)+'%;';
  const tag='<span class="wallTag e'+side+'" aria-hidden="true">'+desc+'</span>';
  image+=action(attr,tag,list.some(q=>s.face===q.pos),'class="edge" aria-label="'+desc+'" style="'+pos+'width:'+len/vw*90+'%;transform:translate(-50%,-50%) rotate('+angle+'deg);--undo:'+(-angle)+'deg"');
 }
 return '<section class="wallPanel"><div class="zoomPlan">'+image+'</div><div><small>QV'+s.n+'　/　'+t.rooms[s.key].name+'</small><h3>点墙面看档案照片</h3><p>线条标示墙面朝向，长度不代表壁画范围。</p></div></section>';
}
let series=[],photoIndex=0;
function detail(r,group=[r],idx=0){
 series=group;photoIndex=idx;
 const t=tombs[r.n],p=r.photos[idx],same=group.length>1;
 const evidence='<details class="raw"><summary>原始著录与出处　·　'+r.id+'</summary><p>Plan → '+esc(r.room)+' → Decoration → 第 '+r.num+' 项</p><h3>'+esc(r.label)+'</h3><p lang="en">'+esc(r.desc)+' <em>'+esc(r.pos)+'</em></p>'+
 link('evidence.html#'+r.id,'在本地原文清单中核对')+'　'+link(t.url,'TMP 墓葬总页')+'　'+pdf(r.n)+
 (r.ref?'<p>'+link(r.ref[0],'TMP 相关影像档案')+'<br>'+esc(r.ref[1])+'</p>':'')+'</details>';
 const pills=same?'<div class="series">'+group.map(q=>action('data-pick="'+q.id+'"',q.location+' · '+esc(q.title),q.id===r.id)).join('')+'</div>':'';
 const warning=r.kind==='场景对照'?'':r.kind==='同壁参照'?'照片记录同一面墙，取景未必包含本条细节。':r.kind==='同题材参照'?'照片可对照同一题材，不能据此认定为本条所在位置。':'照片用于辨认所在空间或相邻入口，未确认拍到本条装饰。';
 const photos=r.photos.length>1?'<div class="film">'+r.photos.map((x,i)=>action('data-photo="'+i+'" data-item="'+r.id+'"','<img src="'+x.file+'" alt="第 '+(i+1)+' 张">',i===idx)).join('')+'</div>':'';
 const locate=(s.map&&s.n===r.n&&s.key===r.key&&!s.raw)?'':'<button data-locate="'+r.id+'">在分布图中定位</button>';
 const pano=r.view?'<a class="go" href="../index.html#'+r.id+'" target="_blank" rel="noopener">'+(r.view[1]?'转到全景热点 · '+esc(r.view[1]):'进入所在房间全景')+' ↗</a>':'';
 show('<small>'+r.id+'　 /　'+r.name+'　·　'+r.location+'</small><h2>'+esc(r.title)+'</h2>'+pills+
 '<div class="reading"><div><figure><a href="'+p.file+'" target="_blank" rel="noopener"><img class="mainPhoto" src="'+p.file+'" alt="'+esc(p.title)+'" title="打开本地原图"></a><figcaption><b>'+r.kind+'</b>　'+p.credit+'　' +p.id+'　<small>点击照片放大</small>'+'</figcaption></figure>'+photos+
 (warning?'<p class="caution">'+warning+'</p>':'')+
 '<details><summary>照片题注与来源</summary><p lang="en">'+esc(p.title)+'</p>'+link(p.source,'该照片原档')+(p.alt?'　'+link(p.alt,'TMP 影像页'):'')+'</details></div>'+
 '<div><h3>画面读解</h3><p>'+esc(r.read)+'</p>'+(r.note||r.audit?'<p class="warning">'+esc(r.audit||r.note)+'</p>':'')+
 ((locate||pano)?'<div class="actions">'+locate+pano+'</div>':'')+(pano?'<p class="caution">全景为 AI 演绎，'+(r.view[1]?'打开后转向相关题材热点。':'仅定位到房间。')+'考古位置以著录为准。</p>':'')+
 evidence+'</div></div>');
}
function showGroup(list){
 if(!list.length)return;
 const order=['场景对照','同壁参照','同题材参照','空间参照'];
 const first=list.slice().sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind))[0];
 detail(first,list);
}

$('method').onclick=()=>show('<small>SOURCES　/　METHOD</small><h2>资料与考据</h2><p>下列三座墓的空间名称、装饰题名和位置来自美国埃及研究中心（ARCE）的底比斯测绘项目（TMP）。点开条目即可在本地核对原文摘录。原网页及影像机构链接需联网。</p>'+
 keys.map(n=>'<section class="raw"><h3>QV'+n+'　'+tombs[n].title+' · '+count(records,r=>r.n==n)+' 条</h3>'+link(tombs[n].url,'原始目录')+'　'+pdf(n)+'　'+link(tombs[n].pdf,'原图出处')+'</section>').join('')+
 '<h3>统计口径</h3><p>只收录房间与门道下 Decoration 栏的独立项目。一次著录按一条计，保留跨墙场景和 All walls 的原有粒度。个别记录为未施彩的雕刻，例如 QV44 的 B 门道。石棺属性、相册照片、全景热点均不计入。目录详略不同，条数不能衡量装饰密度、保存程度或墓葬等级。</p><p>中文摘要、空间简称和研究编号由本展编制。编号依次为墓号、空间代码和该栏顺序，G 表示门道。题材由英文题名归类，先归经文和铭文，再归饰带与星纹、王室人物及祭司、神祇，余项归符号与物象。石台、门构件等部位依位置字段归类。</p><h3>如何读图</h3><p>每幅底图均为原测绘图的局部，保留原图朝向。三图显示比例不同，方向与比例尺请查完整图版。点击数字选择空间，再点墙线或位置名称看图。墙线表示原图上相应一侧，无法据此量取单幅壁画坐标。照片依题注区分场景、同壁、同题材与空间参照。全景属演绎，只有已有对应热点时才自动转向。A 入口无单列项目，保留在底图上。灰色短线表示该处没有独立著录，数字 0 表示有著录但当前筛选未匹配。</p><p>QV55 的 Ba 侧室说明提到少量线描，Ca 侧室和 D 后室则明确记为未装饰。QV66 原文三处人名与墓主名不一致，另有 QV55 一条方位含混，均以“待核”标示。</p><p>Plans drawn by Walton Chan, 2021 · Theban Mapping Project. Courtesy of the Getty Conservation Institute and the Ministry of Tourism and Antiquities. 影像来源见各图说明。</p>');
$('detail').onclick=e=>{if(e.target===$('detail')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
$('dbTab').onclick=e=>{e.preventDefault();if(!s.map)return;s.face='';navigate(false)};
$('mapTab').onclick=e=>{e.preventDefault();if(s.map)return;if(!s.n&&results.length)s.n=results.find(r=>r.n===66)?.n||results[0].n;if(s.key)s.layer=gate(s.key);else if(results.some(r=>r.n===s.n))s.layer=!results.some(r=>r.n===s.n&&!gate(r.key));navigate(true)};
$('reset').onclick=()=>{clearFilters();s.layer=false;if(!s.map)s.n=0;render()};
$('images').onclick=()=>{s.img=!s.img;render()};
$('hide').onclick=()=>{s.raw=!s.raw;render()};
$('space').onchange=e=>{s.key=e.target.value;s.face='';render()};
$('type').onchange=$('part').onchange=$('q').oninput=()=>{s.face='';render()};
document.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const a=el.dataset;
 if('photo'in a)return detail(records.find(r=>r.id===a.item),series,+a.photo);
 if('pick'in a)return detail(series.find(r=>r.id===a.pick),series);
 if('wall'in a){
   s.face='';render();
   return showGroup(results.filter(r=>wallName(r)===a.wall));
 }
 if('id'in a)return detail(records.find(r=>r.id===a.id));
 if('locate'in a){
  const r=records.find(r=>r.id===a.locate);$('detail').close();
  if(!results.includes(r))clearFilters();
  s.n=r.n;s.key=r.key;s.layer=gate(r.key);s.face=r.pos;s.raw=false;navigate(true);$('walls').scrollIntoView({block:'start'});return;
 }
 if('page'in a){render(+a.page);$('db').scrollIntoView();return}
 if('q'in a){clearFilters();$('q').value=a.q;s.layer=false;if(!s.map)s.n=0}
 else if('n'in a){s.n=+a.n;clearRoom()}
 else if('k'in a){s.key=a.k;s.face='';s.raw=false;render();if(s.key)$('walls').scrollIntoView({block:'start'});return}
 else if('layer'in a){s.layer=!!+a.layer;clearRoom()}
 else if('face'in a){s.face=a.face;render();if(s.face)showGroup(results);return}
 else return;
 render();
});
function csvData(rows){
 const table=[['研究编号','墓号','墓主','空间','部位','具体位置','题材（本展）','中文摘要','TMP 空间','本栏顺序','原题','原文','原位置','核对说明','对照影像','配图范围','原图地址','TMP 相关影像','原文定位路径','图文读解','目录网址','测绘图网址'],...rows.map(r=>[r.id,'QV'+r.n,tombs[r.n].title,r.name,r.part,r.location,r.type,r.title,r.room,r.num,r.label,r.desc,r.pos,r.audit||r.note,r.photos.map(p=>p.id).join(' / '),r.kind,r.photos.map(p=>p.source).join(' | '),r.ref?.[0]||'',r.room+' / Decoration / '+r.num,r.read,tombs[r.n].url,tombs[r.n].pdf])];
 return '\uFEFF'+table.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');
}
$('csv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csvData(results)],{type:'text/csv;charset=utf-8'}));a.download='王后谷-装饰著录-'+results.length+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
render();


const entry=records.find(r=>r.id===location.hash.slice(1));if(entry)detail(entry);
const wallEntry=records.find(r=>location.hash==='#wall='+r.id);if(wallEntry){clearFilters();s.n=wallEntry.n;s.key=wallEntry.key;s.layer=gate(s.key);s.face=wallEntry.pos;s.raw=false;navigate(true);$('walls').scrollIntoView();}
