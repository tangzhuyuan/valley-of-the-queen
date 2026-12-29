'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const nameOf=x=>actors[x][0], royal=x=>royals.includes(x),color=x=>royal(x)?'#edc589':'#86c9c5',uniq=a=>[...new Set(a)];
const all=Object.keys(actors),dict=new Map(records.map(r=>[r.id,r]));
const entries=catalog.map(([id,v,act])=>({...dict.get(id),groups:v.split('/'),who:uniq([...v.replaceAll('/','')]),act}));
const plates=[{pair:'AT',i:225,j:224,id:'C01677'},{pair:'JT',i:226,j:227,id:'C01718'}];
const isPair=(r,x,y)=>r.groups.some(g=>g.includes(x)&&g.includes(y))&&r.photos.some(p=>[x,y].every(k=>focusPhoto(r,p).includes(k))),links=x=>legends.filter(l=>l[0].includes(x)),other=(l,x)=>l[0].replace(x,'');
const label={44:'卡埃姆瓦塞特王子墓',55:'阿蒙赫尔赫普谢夫王子墓',66:'奈菲尔塔莉王后墓'};
let x='A',mode='pairs',tomb=0,peer='',anchor='',rows=[],adj=[],picked=[];
const btn=(a,s,on=false)=>`<button ${a} aria-pressed="${on}">${esc(s)}</button>`;
const person=k=>btn('data-person="'+k+'"',nameOf(k),k===x);
const cite=n=>`<a target="_blank" rel="noopener" href="${esc(sources[n][1])}">${sources[n][0]} ↗</a>`;
const sourceList=arr=>uniq(arr).map(cite).join('　');
const shown=r=>r.photos.filter(p=>focusPhoto(r,p).includes(x)&&(!peer||mode==='myth'||focusPhoto(r,p).includes(peer)));
const thumb=r=>shown(r)[0];
const identity=r=>mode==='pairs'&&peer?'两者同框':'所选人物入镜';
const pic=r=>`<button class="photo" data-image="${r.id}" data-idx="${r.photos.indexOf(thumb(r))}" aria-label="放大 · ${esc(r.title)}"><img loading="lazy" src="${esc(thumb(r).file)}" alt="${esc(thumb(r).title)}"><span>${identity(r)}　⤢</span></button>`;
const inFrame=(r,p)=>[...focusPhoto(r,p)].filter(k=>all.includes(k)&&(r.who.includes(k)||plates.some(pl=>pl.id===p.id&&pl.pair.includes(k)))).map(nameOf).join('、');
const locate=r=>`QV${r.n}　${r.name} · ${r.location}`;


const note=r=>flags[r.i]||({21:'双景分开统计，左右两位女神不相互连线。',35:'分居两侧门壁，不连线。',46:'左右两景各有国王与奥西里斯。这一对在同一条中只计一次。',68:'王子与神是同一形象的两种身份，不连线。',119:'羊首神兼有两重身份，作为单一形象收录。',230:'名圈不计为王后本人出场。'})[r.i]||r.note;
function update(){
 rows=entries.filter(r=>r.who.includes(x)&&(mode==='myth'||!tomb||r.n===tomb));
 const ml=links(x);
 adj=mode==='pairs'?all.filter(y=>y!==x).map(y=>({y,rs:rows.filter(r=>isPair(r,x,y))})).filter(a=>a.rs.length).sort((a,b)=>b.rs.length-a.rs.length):ml.map(l=>({y:other(l,x),l}));
 if(mode==='pairs')for(const pl of plates){
  if(!pl.pair.includes(x)||tomb&&tomb!==66)continue;
  const y=pl.pair.replace(x,''),r=rows.find(q=>[pl.i,pl.j].includes(q.i)&&q.photos.some(p=>p.id===pl.id&&[x,y].every(k=>focusPhoto(q,p).includes(k))));
  if(r&&!adj.some(a=>a.y===y))adj.push({y,rs:[r],pl});
 }
 const hit=adj.find(a=>a.y===peer);if(!hit)peer='';
 picked=hit?.rs||rows;
 $('directory').textContent=nameOf(x)+'　·　切换人物 ⌄';
 for(const m of ['pairs','myth'])$(m).setAttribute('aria-pressed',m===mode);
 const available=uniq(entries.filter(r=>r.who.includes(x)).map(r=>r.n));
 $('filters').innerHTML=mode==='pairs'&&available.length===1?'<span class="hint">'+label[available[0]]+'</span>':mode==='pairs'?[0,66,44,55].filter(n=>!n||entries.some(r=>r.who.includes(x)&&r.n===n)).map(n=>btn('data-tomb="'+n+'"',(n?'QV'+n+' · '+(n===66?'王后墓':'王子墓'):'全部墓葬')+' '+entries.filter(r=>r.who.includes(x)&&(!n||r.n===n)).length,n===tomb)).join(''):'<span class="hint">神话关联取自文献和馆藏说明，跨墓葬展示</span>';
 $('heading').textContent=nameOf(x)+'　/　'+(mode==='pairs'?'同框人物':'神话关联');
 $('unit').textContent=adj.length+' 个关联节点'+(mode==='pairs'?' · '+rows.length+' 条出场著录':' · 文献选录');
 $('legend').innerHTML='<span class="sea">● 神祇与神群</span><strong>◆ 王室人物</strong><span>'+(mode==='pairs'?'实线按同框著录数加粗 · 点线为同龛照片补证':'虚线表示文献所述关系')+'</span>';
 draw();
 $('relations').innerHTML=adj.length?'<div class="hint">点图中人名切换主角，点下方关系查看'+(mode==='pairs'?'同框照片':'文献依据')+'。</div><div class="row">'+adj.map(a=>btn('data-edge="'+a.y+'"',nameOf(a.y)+' · '+(a.pl?'照片补证':a.rs?a.rs.length+' 条':a.l[1])+(peer===a.y?' ×':''),peer===a.y)).join('')+'</div>':'<p class="hint">'+(mode==='myth'?'本次选录的文献未为此人物建立神话连线。可切换至壁画共现，或从伊西斯开始。':rows.length?'有出场记录，没有其他可确认同框的角色。':'该墓目前没有此人物的明确出场记录。')+'</p>';

 profile();
 $('context').hidden=!anchor;
 const start=entries.find(r=>r.id===anchor);
 if(start)$('context').innerHTML='<div class="row">来自 '+start.id+' · '+esc(start.title)+'　'+start.who.map(person).join('')+'</div>';
 $('place').innerHTML='<option value="">全部墓室与门道</option>'+uniq(picked.map(r=>'QV'+r.n+' · '+r.name)).map(t=>'<option>'+t+'</option>').join('');
 $('place').hidden=uniq(picked.map(r=>r.n+'-'+r.key)).length<2;
 $('act').hidden=uniq(picked.map(r=>r.act||'形象及其他')).length<2;
 $('act').innerHTML='<option value="">全部行为与形象</option>'+uniq(picked.map(r=>r.act||'形象及其他')).map(t=>'<option>'+t+'</option>').join('');
 cards();
}
function draw(){
 const mobile=innerWidth<651,w=mobile?530:800,cx=w/2,k=Math.ceil(adj.length/2),h=Math.max(mobile?545:510,112+k*(mobile?58:48)),cy=h/2;
 const gold='#e7bf80',pale='#fff0d4',rx=mobile?101:176,ry=cy-64;
 let base='',paths='',nodes='';
 for(let i=0;i<2;i++)base+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx+24+i*16}" ry="${ry+i*13}" fill="none" stroke="#978968" stroke-opacity=".28" stroke-dasharray="${i?'1 7':'3 4'}"/>`;
 const rest=all.filter(y=>y!==x&&!adj.some(a=>a.y===y));
 rest.forEach((y,i)=>{let t=2*Math.PI*i/rest.length,px=cx+(rx+40)*Math.cos(t),py=cy+(ry+13)*Math.sin(t);
 base+=`<g class="ghost" data-person="${y}"><title>${nameOf(y)} · 切换人物</title><circle cx="${px}" cy="${py}" r="5" fill="${color(y)}"/></g>`});
 adj.forEach(({y,l,rs,pl},i)=>{
 const dir=i%2?1:-1,count=dir<0?k:adj.length-k,idx=Math.floor(i/2),t=count===1?0:(idx/(count-1)-.5)*(count===2?1.06:1.86);
 const py=cy+ry*t,px=cx+dir*(rx*(1-.38*t*t)),active=!peer||peer===y,width=rs?1.8+Math.min(7,(rs.length-1)*1.8):2;
 const text=nameOf(y),size=Math.min(mobile?21:22,(dir<0?px-22:w-px-22)/text.length);
 const shape=royal(y)?`<rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" fill="${color(y)}"/>`:`<circle r="10" fill="${color(y)}"/>`;
 paths+=`<path d="M${cx},${cy} Q${cx+(px-cx)*.68} ${cy+(py-cy)*.28} ${px},${py}" stroke="${color(y)}" stroke-width="${width}" stroke-opacity="${active ? .78 : .11}" ${l?'stroke-dasharray="6 6"':pl?'stroke-dasharray="2 5"':''} fill="none" data-edge="${y}" style="cursor:pointer"><title>查看与${text}的关系</title></path>`;
 nodes+=`<g class="orb" role="button" tabindex="0" aria-label="切换到${text}" data-person="${y}" transform="translate(${px} ${py})" opacity="${active?1:.36}"><rect x="${dir<0?-px:-13}" y="-22" width="${(dir<0?px:w-px)+13}" height="44" fill="transparent"/><circle r="15" stroke="${color(y)}" fill="#152323"/>${shape}<text x="${dir*22}" y="0" font-size="${size}" fill="${pale}" text-anchor="${dir<0?'end':'start'}">${text}</text><text x="${dir*22}" y="19" font-size="14" fill="${color(y)}" text-anchor="${dir<0?'end':'start'}">${pl?'照片补证':l?l[1]:rs.length+' 条'}</text></g>`;
 });
 let radius=mobile?65:91;
 const title=nameOf(x),lines=title.length>6?[title.slice(0,Math.ceil(title.length/2)),title.slice(Math.ceil(title.length/2))]:[title];
 const titleSize=Math.min(mobile?29:36,1.8*radius/lines[0].length);
 const core=`<g transform="translate(${cx} ${cy})" text-anchor="middle" fill="${gold}"><circle r="${radius}" fill="#151c1b" stroke="${gold}" stroke-width="2"/><circle r="${radius-6}" fill="none" stroke="${gold}" stroke-opacity=".55"/><circle r="${radius+5}" stroke="${gold}" stroke-dasharray="1 7" fill="none"/><g transform="translate(0 ${-radius*.56})"><path d="M-37 -4 Q-23 6 -10 3 M-31 2 Q-23 8 -10 7 M37 -4 Q23 6 10 3 M31 2 Q23 8 10 7" stroke="${gold}" fill="none" stroke-width="2"/><circle r="7" fill="#c4693e" stroke="${gold}"/></g>${lines.map((t,i)=>'<text y="'+(titleSize*.34+(i-(lines.length-1)*.5)*titleSize)+'" font-family="brush" font-size="'+titleSize+'" fill="'+pale+'">'+t+'</text>').join('')}<text y="${radius*.62}" font-size="${mobile?13:16}">${mode==='myth'?'神话关系':rows.length+' 条著录'}</text></g>`;
 $('graph').innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-label="${nameOf(x)}的关系图">${base+paths+nodes+core}</svg>`;
}
function profile(){
 const a=actors[x],r=(anchor&&picked.find(q=>q.id===anchor))||picked[0],ml=links(x).filter(l=>!peer||l[0].includes(peer));
 let summary='<small>'+a[1].toUpperCase()+'</small><div class="bar"><h2>'+a[0]+'</h2><span class="sub">'+(royal(x)?'王室人物':'神祇与神群')+'</span></div><p>'+a[2]+'</p>';
 summary+='<div class="caption"><a href="gods-audit.html#actor-'+x+'">查看人物图证依据</a></div>';

 if(a.length>3)summary+='<div class="sub">'+sourceList(a.slice(3))+'</div>';
 if(mode==='myth')summary+=ml.map(([pair,kind,desc,...ids])=>'<div class="rel"><b>'+nameOf(pair.replace(x,''))+' · '+kind+'</b><p>'+desc+'</p>'+sourceList(ids)+'</div>').join('')+'<div class="hint">下方为人物图像。神话关系以文献为据，不表示同框。</div>';
 if(mode==='myth'&&peer){
 const linked=entries.find(rr=>rr.who.includes(peer)),photo=linked.photos.find(p=>focusPhoto(linked,p).includes(peer));
 summary+='<div class="caption"><a href="'+esc(photo.file)+'" target="_blank"><img style="max-height:125px;max-width:100%;display:block" src="'+esc(photo.file)+'" alt="'+nameOf(peer)+'">'+nameOf(peer)+' · '+photo.id+' ↗</a>　'+esc(locate(linked))+'</div>';
 }
 const evidence=adj.find(a=>a.y===peer)?.pl;
 if(evidence)summary+='<div class="rel"><b>馆藏题注补证 · '+evidence.id+'</b><p>底比斯测绘项目分条记录两位神。都灵埃及博物馆将他们描述为同一神龛内的形象。这条点线不计入同条著录统计。</p><div class="tags">'+[evidence.i,evidence.j].map(n=>'<a href="evidence.html#'+records[n].id+'" target="_blank">'+records[n].id+' ↗</a>').join('')+'</div></div>';
 else if(mode==='pairs'&&peer)summary+='<div class="rel">'+a[0]+' × '+nameOf(peer)+'　'+picked.length+' 条同框著录</div>';
 if(r)summary+='<div class="stats">'+uniq(picked.map(q=>q.n)).length+' 座墓葬　·　'+uniq(picked.map(q=>q.n+q.key)).length+' 处空间　·　'+uniq(picked.flatMap(q=>shown(q).map(p=>p.id))).length+' 张照片</div>'+pic(r)+'<div class="bar caption"><span>'+locate(r)+'</span>'+(r.act?' · '+esc(r.act):'')+'</div><h3>'+r.title+'</h3><div class="caption">'+(thumb(r).credit+' · '+thumb(r).id)+'<br>图中可确认　'+esc(inFrame(r,thumb(r)))+(note(r)?'<p>'+esc(note(r))+'</p>':'')+'</div>'+(picked.length>1?'<p><button class="plain" data-more>查看全部 '+picked.length+' 条图证 ↓</button></p>':'');
 else summary+='<p>这座墓没有匹配的明确著录。</p>'+btn('data-tomb="0"','查看三墓');
 $('profile').innerHTML=summary;
}
function cards(){
 const place=$('place').value,act=$('act').value;
 const supplemental=mode==='pairs'&&adj.find(a=>a.y===peer)?.pl;
 const subset=picked.filter(r=>(!place||'QV'+r.n+' · '+r.name===place)&&(!act||(r.act||'形象及其他')===act));
 $('archive').hidden=picked.length<=1;
 $('archiveTitle').textContent=nameOf(x)+(peer&&mode==='pairs'?' × '+nameOf(peer):'')+(supplemental?' · 同龛照片':' · 壁画档案');
 $('clear').hidden=!peer&&!place&&!act&&!tomb;
 $('amount').textContent=supplemental?'馆藏题注 · '+supplemental.id:subset.length+' 条著录 · '+uniq(subset.flatMap(q=>shown(q).map(p=>p.id))).length+' 张照片';
 $('cards').innerHTML=subset.map(r=>'<div class="record"><div class="caption">'+label[r.n]+'　/　'+r.id+'</div>'+pic(r)+'<div class="caption">图中可确认　'+esc(inFrame(r,thumb(r)))+'</div><div class="stats">'+r.name+'　'+r.location+(r.act?'　·　'+r.act:'')+'</div><b>'+r.title+'</b><div class="tags">'+uniq(r.groups.filter(g=>g.includes(x)).flatMap(g=>[...g])).filter(y=>y!==x&&shown(r).some(p=>focusPhoto(r,p).includes(y))).map(person).join('')+'</div>'+(supplemental?'<p>'+esc(thumb(r).title)+'</p>':'')+(note(r)?'<p class="sub">'+note(r)+'</p>':'')+'<p>'+esc(r.read)+'</p>'+'</div>').join('')||'<p>此条件下没有著录，可以清除筛选后查看。</p>';
}
const pop=$('pop');
function dialog(html){pop.querySelector('article').innerHTML=html;if(!pop.open)pop.showModal();pop.scrollTop=0}
function picture(id,i=0){
 const r=entries.find(r=>r.id===id),p=r.photos[i];
 dialog('<h2>'+esc(r.title)+'</h2><p>'+locate(r)+'　·　'+p.id+'</p><div class="stats">图中可确认　'+esc(inFrame(r,p))+'</div><img src="'+esc(p.file)+'" alt="'+esc(p.title)+'"><div class="row">'+(shown(r).length>1?r.photos.map((q,j)=>shown(r).includes(q)?btn('data-image="'+id+'" data-idx="'+j+'"',q.id,i===j):'').join(''):'')+'</div><p>'+esc(p.title)+'</p><p class="sub"><a href="'+esc(p.source)+'" target="_blank" rel="noopener">'+esc(p.credit)+' · '+p.id+' ↗</a></p><p>'+esc(r.read)+'</p>' +'<details class="record-source"><summary>原始著录 · '+r.id+'</summary><p>'+esc(r.room)+' · Decoration · '+r.num+'</p><p lang="en">'+esc(r.label)+'<br>'+esc(r.desc)+'<br>'+esc(r.pos)+'</p><a href="'+esc(tombs[r.n].url)+'" target="_blank" rel="noopener">TMP 墓葬目录 ↗</a></details>')
}
function cast(){
 const q=$('search').value.trim().toLowerCase();
 $('choices').innerHTML=[false,true].map(v=>'<h3>'+(v?'王室人物':'神祇与神群')+'</h3><div class="row cast">'+all.filter(k=>royal(k)===v&&actors[k].slice(0,2).join(' ').toLowerCase().includes(q)).map(k=>person(k)).join('')+'</div>').join('');
}
function method(){
 dialog(`<h2>怎样读这张图？</h2><p><a href="gods-audit.html">查看完整图证索引与争议说明</a></p><h3>壁画共现</h3><p>仅统计有可核实照片的记录。从三座墓的 ${records.length} 条装饰著录中，选出 ${entries.length} 条能辨认所收角色的记录，标注 ${all.length} 个神祇、神群与王室角色。依据 TMP 的 Decoration 英文题名人工编码。实线要求同一场景、同一张照片能辨认双方，数字是符合这一条件的著录条数，不代表照片数量、壁画幅数或交往次数。单独入镜也计入中心的著录数。墓葬筛选只作用于共现层，筛选栏仅显示当前人物有图的墓葬。另以点线单列两组由都灵馆藏题注明确为同龛的形象（C01677、C01718），不累加到实线。题注对左右顺序的描述不一，位置沿用 TMP。</p>
 <p>同一壁面不自动连线。左右双景分别标注，同一对角色在一条内最多计一次。王子墓的 King 与 Prince 按该墓语境分别指拉美西斯三世及该墓王子。王名圈、头衔和神名修饰语不计为出场。原文写作 Nefertiti 的三条不计入奈菲尔塔莉。题注有争议的身份未参与连线。未具名的神、可能的身份与普通动物形象不据外形推名。</p>
 <p>合体神、复合名、荷鲁斯四子的集体称呼分别保留。礼拜、献酒、迎接等按条目标注，可在壁画档案筛选。未明确描述的行为归入「形象及其他」。图谱只显示能据馆藏题注、场景与照片局部对应到当前人物的图像。查两人时，须在同一张图内能确认两者。缺少图证的记录保留在壁画结构数据库中，不参与图谱。各条计数按目录，局部图不能证明所有人同时入镜。点击图片可读原题注。</p>
 <h3>神话关系</h3><p>选录 ${legends.length} 组有来源的亲属、创生、守护与宗教叙事关联。每组列出依据，部分为特定传统或图像文本中的分工。虚线不表示墓内共现。没有连线只表示本次未收录。节点位置仅为便于阅读。</p>
 <h3>目录与文献</h3>${Object.keys(label).map(n=>'<p><a href="'+tombs[n].url+'" target="_blank" rel="noopener">TMP · '+label[n]+' ↗</a></p>').join('')}${sources.map((s,i)=>'<p>'+cite(i)+'</p>').join('')}`)
}
function route(){
 const q=new URLSearchParams(location.hash.slice(1));
 anchor=q.get('record')||'';const r=entries.find(r=>r.id===anchor);
 const who=q.get('p');x=all.includes(who)?who:r?.who[0]||'A';mode=q.get('m')==='myth'?'myth':'pairs';peer=q.get('with')||'';tomb=[44,55,66].includes(+q.get('t'))?+q.get('t'):0;
 if(tomb&&!entries.some(v=>v.n===tomb&&v.who.includes(x)))tomb=0;if(!r)anchor='';
 update();
}
function change(){const q=new URLSearchParams({p:x,m:mode});if(peer)q.set('with',peer);if(tomb)q.set('t',tomb);if(anchor)q.set('record',anchor);try{history.replaceState(null,'','#'+q)}catch{}update()}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,[data-person],[data-edge]');if(!el)return;
 const a=el.dataset;
 if('close'in a)return pop.close();
 if('cast'in a){dialog('<h2>选择人物</h2><input id="search" placeholder="搜索中文名或英文名" aria-label="搜索人物"><div id="choices"></div>');cast();$('search').oninput=cast;$('search').focus();return}
 if('method'in a)return method();
 if('image'in a)return picture(a.image,+a.idx||0);
 if('more'in a){$('archive').scrollIntoView();return}
 if('person'in a){
 pop.close();x=a.person;peer='';if(!el.closest('#context'))anchor='';
 if(tomb&&!entries.some(r=>r.n===tomb&&r.who.includes(x)))tomb=0;
 change();if(el.closest('#archive')||el.closest('#graph'))$('left').scrollIntoView({block:'nearest'});return}
 if('mode'in a){mode=a.mode;peer='';tomb=0;anchor=''}
 else if('edge'in a){peer=peer===a.edge?'':a.edge}
 else if('tomb'in a){tomb=Number(a.tomb);peer='';anchor=''}
 else if('clear'in a){tomb=0;peer=''}
 else return;
 change();
 if('edge'in a)$(innerWidth<=1000?'profile':'left').scrollIntoView({block:'start'});
});
$('graph').onkeydown=e=>{if(e.target.matches('.orb')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}};
$('controls').onchange=cards;window.addEventListener('resize',draw);window.addEventListener('hashchange',()=>{if(location.hash!=='#archive')route()});route();
