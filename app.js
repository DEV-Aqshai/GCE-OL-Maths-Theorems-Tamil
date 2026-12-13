import { createShortPlayer } from './src/video-engine.js';
const $ = (s, root=document) => root.querySelector(s);
const state = {grade:'all', view:'home', query:'', unitFilter:null, units:null, lessons:[], activeLesson:null, player:null, saved:new Set(JSON.parse(localStorage.getItem('maths-saved')||'[]')), liked:new Set(JSON.parse(localStorage.getItem('maths-liked')||'[]')), feedLessons:[], activeIndex:0, learned:new Set(JSON.parse(localStorage.getItem('maths-learned')||'[]')), liked:new Set(JSON.parse(localStorage.getItem('maths-liked')||'[]')), reelIndex:0};
const norm = value => String(value||'').normalize('NFKC').toLocaleLowerCase();
const persist = () => { localStorage.setItem('maths-saved',JSON.stringify([...state.saved])); localStorage.setItem('maths-liked',JSON.stringify([...state.liked])); localStorage.setItem('maths-learned',JSON.stringify([...state.learned])); updateProgress(); };
function updateProgress(){ $('#progress-label').textContent=state.learned.size+' கற்றவை'; $('#progress-bar').style.width=Math.min(100,state.lessons.length?state.learned.size/state.lessons.length*100:0)+'%'; }
function matchesLesson(v){const q=norm(state.query);return (!q||norm([v.title_ta,v.unit_ta,v.description_ta,v.grade,...(v.keywords||[])].join(' ')).includes(q))&&(state.grade==='all'||String(v.grade)===state.grade)&&(!state.unitFilter||v.unit_id===state.unitFilter);}
function card(v){const el=document.createElement('article');el.className='lesson-card';el.tabIndex=0;el.setAttribute('role','button');el.innerHTML='<div class="lesson-thumb"><span class="thumb-unit"></span><span class="thumb-mark">∠</span><div class="thumb-title"></div><span class="thumb-play">▶</span></div><div class="lesson-info"><h3></h3><p></p><div class="lesson-meta"><span class="lesson-status"></span><span class="lesson-duration"></span></div></div>';$('.thumb-unit',el).textContent='தரம் '+v.grade+' · '+v.unit_ta;$('.thumb-title',el).textContent=v.title_ta;$('.lesson-info h3',el).textContent=v.title_ta;$('.lesson-info p',el).textContent=v.description_ta||'குறும் கணிதப் பாடம்';$('.lesson-status',el).innerHTML='<span class="status-dot"></span>'+(v.verification_status==='VERIFIED'?'ஆதாரம் சரிபார்க்கப்பட்டது':'மதிப்பாய்வு தேவை');$('.lesson-duration',el).textContent=(v.duration_seconds||45)+' வி';const open=()=>openReels(v);el.addEventListener('click',open);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});return el;}
function renderLessons(target,items,empty){const root=$(target);root.replaceChildren();if(!items.length){const e=document.createElement('div');e.className='empty-state';e.textContent=empty;root.append(e);return;}items.forEach(v=>root.append(card(v)));}
function visibleLessons(){return state.lessons.filter(matchesLesson);}
function renderOverview(){const root=$('#grade-overview');root.replaceChildren();[10,11].forEach(g=>{const units=state.units['grade'+g]||[];const panel=document.createElement('button');panel.className='grade-panel';panel.innerHTML='<span class="grade-name">இலங்கை GCE O/L</span><strong>தரம் '+g+'</strong><small>'+units.length+' அலகுகள் · குறும் பாடங்கள்</small><span class="grade-arrow">↗</span>';panel.addEventListener('click',()=>{state.grade=String(g);syncGrade();showView('units');});root.append(panel);});}
function renderUnits(){const root=$('#unit-list');root.replaceChildren();[10,11].filter(g=>state.grade==='all'||state.grade===String(g)).forEach(g=>{const units=state.units['grade'+g]||[];const section=document.createElement('section');section.innerHTML='<div class="unit-grade-title"><h3>தரம் '+g+'</h3><span>'+units.length+' அலகுகள்</span></div><div class="unit-grid"></div>';const grid=$('.unit-grid',section);units.forEach((u,i)=>{const b=document.createElement('button');b.className='unit-item';const count=state.lessons.filter(v=>v.unit_id===u.id).length;b.innerHTML='<span class="unit-no"></span><b></b><small></small>';$('.unit-no',b).textContent='அலகு '+String(i+1).padStart(2,'0');$('b',b).textContent=u.title_ta;$('small',b).textContent=count?count+' குறும் பாடங்கள்':'பாடங்கள் தயாராகின்றன';b.addEventListener('click',()=>{state.query='';$('#search-input').value='';state.unitFilter=u.id;showView('shorts');});grid.append(b);});root.append(section);});}
function renderShorts(){const items=visibleLessons();renderLessons('#shorts-feed',items,'இந்தத் தேர்வில் காணொளிப் பாடங்கள் இல்லை. புதிய பாடங்கள் சரிபார்க்கப்பட்ட பிறகு சேர்க்கப்படும்.');$('#short-count').textContent=items.length+' பாடங்கள்';}
function renderHome(){renderOverview();const items=visibleLessons();renderLessons('#short-feed',items.slice(0,6),'இன்னும் சரிபார்க்கப்பட்ட குறும் பாடங்கள் சேர்க்கப்படவில்லை.');$('#lesson-count').textContent=items.length+' பாடங்கள்';}
function renderSaved(){renderLessons('#saved-feed',state.lessons.filter(v=>state.saved.has(v.id)),'நீங்கள் இன்னும் பாடங்களைச் சேமிக்கவில்லை.');}
function syncGrade(){document.querySelectorAll('[data-grade]').forEach(b=>b.classList.toggle('active',b.dataset.grade===state.grade));}
function showView(view){state.view=view;if(view!=='shorts')state.unitFilter=null;['home','units','shorts','saved'].forEach(v=>$('#'+v+'-view').classList.toggle('hidden',v!==view));document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));if(view==='units')renderUnits();if(view==='shorts')renderShorts();if(view==='saved')renderSaved();if(view==='home')renderHome();}

function persistLikes(){localStorage.setItem('maths-liked',JSON.stringify([...state.liked]));}
function openReels(start){
 const track=$('#reels-track');track.replaceChildren();
 const items=visibleLessons();if(!items.length)return;
 const startIndex=Math.max(0,items.findIndex(x=>x.id===start.id));state.reelIndex=startIndex;
 items.forEach((v,i)=>{
  const slide=document.createElement('article');slide.className='reel-slide';slide.dataset.index=i;
  const art=document.createElement('div');art.className='reel-art';
  const symbol=document.createElement('div');symbol.className='reel-symbol';symbol.textContent=(v.title_ta||'∑').match(/[√∠π∞∑]/)?.[0]||'∑';
  const unit=document.createElement('div');unit.className='reel-unit';unit.textContent='தரம் '+v.grade+' · '+v.unit_ta;
  const title=document.createElement('h2');title.className='reel-title';title.textContent=v.title_ta;
  const desc=document.createElement('p');desc.className='reel-description';desc.textContent=v.description_ta||'குறும் கணிதப் பாடம்';
  art.append(symbol,unit,title,desc);
  const actions=document.createElement('div');actions.className='reel-actions';
  const like=document.createElement('button');like.className='reel-action'+(state.liked.has(v.id)?' liked':'');like.textContent=state.liked.has(v.id)?'♥':'♡';like.setAttribute('aria-label','விருப்பம்');
  const likeLabel=document.createElement('span');likeLabel.className='reel-action-label';likeLabel.textContent='விருப்பம்';
  like.addEventListener('click',()=>{state.liked.has(v.id)?state.liked.delete(v.id):state.liked.add(v.id);persistLikes();like.classList.toggle('liked',state.liked.has(v.id));like.textContent=state.liked.has(v.id)?'♥':'♡';});
  const save=document.createElement('button');save.className='reel-action';save.textContent=state.saved.has(v.id)?'🔖':'♧';save.setAttribute('aria-label','சேமி');
  const saveLabel=document.createElement('span');saveLabel.className='reel-action-label';saveLabel.textContent='சேமி';
  save.addEventListener('click',()=>{state.saved.has(v.id)?state.saved.delete(v.id):state.saved.add(v.id);persist();save.textContent=state.saved.has(v.id)?'🔖':'♧';});
  actions.append(like,likeLabel,save,saveLabel);
  const footer=document.createElement('div');footer.className='reel-footer';
  const meta=document.createElement('div');meta.className='reel-meta';meta.textContent='கணிதம் · '+(v.duration_seconds||45)+' வினாடிகள்';
  const note=document.createElement('p');note.textContent=v.verification_status==='VERIFIED'?'ஆதாரம் சரிபார்க்கப்பட்டது':'இந்தப் பாடத்தின் மூல ஆதாரச் சரிபார்ப்பு நிலுவையில் உள்ளது.';
  const play=document.createElement('button');play.className='reel-play';play.textContent='பாடத்தை இயக்கு ▶';play.addEventListener('click',()=>openLesson(v));
  footer.append(meta,note,play);
  let lastTap=0;
  slide.addEventListener('pointerup',e=>{if(e.target.closest('button'))return;const now=Date.now();if(now-lastTap<320){if(!state.liked.has(v.id)){state.liked.add(v.id);persistLikes();like.classList.add('liked');like.textContent='♥';}}lastTap=now;});
  slide.append(art,actions,footer);track.append(slide);
 });
 $('#reels-dialog').showModal();
 track.scrollTop=track.children[startIndex].offsetTop;
 $('#reels-position').textContent=(startIndex+1)+' / '+items.length;
 const update=()=>{const idx=Math.round(track.scrollTop/track.clientHeight);state.reelIndex=idx;$('#reels-position').textContent=(idx+1)+' / '+items.length;};
 track.onscroll=update;
}

function openLesson(v,list=visibleLessons()){state.feedLessons=list;state.activeIndex=Math.max(0,list.findIndex(x=>x.id===v.id));state.activeLesson=v;$('#player-grade').textContent='தரம் '+v.grade;$('#player-unit').textContent=v.unit_ta;$('#player-title').textContent=v.title_ta;$('#player-description').textContent=v.description_ta||'';$('#player-source').textContent=v.source_label||'மூலப் பாடநூல் சரிபார்ப்பு நிலுவையில் உள்ளது.';$('#player-save').textContent=state.saved.has(v.id)?'♥':'♡';$('#feed-save').textContent=state.saved.has(v.id)?'♥':'▱';$('#like-button').classList.toggle('liked',state.liked.has(v.id));$('#like-button').firstChild.textContent=state.liked.has(v.id)?'♥':'♡';$('#like-count').textContent=state.liked.has(v.id)?'1':'0';if(state.player)state.player.destroy();state.player=createShortPlayer(v,{onComplete:()=>{state.learned.add(v.id);persist();},onSceneChange:()=>{}});$('#lesson-dialog').showModal();}
function toggleLike(){const id=state.activeLesson?.id;if(!id)return;state.liked.has(id)?state.liked.delete(id):state.liked.add(id);persist();const liked=state.liked.has(id);$('#like-button').classList.toggle('liked',liked);$('#like-button').firstChild.textContent=liked?'♥':'♡';$('#like-count').textContent=liked?'1':'0';if(liked){const burst=$('#like-burst');burst.classList.remove('show');void burst.offsetWidth;burst.classList.add('show');}}
function toggleSave(){const id=state.activeLesson?.id;if(!id)return;state.saved.has(id)?state.saved.delete(id):state.saved.add(id);persist();$('#player-save').textContent=state.saved.has(id)?'♥':'♡';$('#feed-save').textContent=state.saved.has(id)?'♥':'▱';if(state.view==='saved')renderSaved();}
function moveLesson(direction){const list=state.feedLessons||[];const next=state.activeIndex+direction;if(next<0||next>=list.length)return;openLesson(list[next],list);}
function closePlayer(){if(state.player){state.player.destroy();state.player=null;}$('#lesson-dialog').close();}
function boot(){Promise.all([fetch('/data/units.json').then(r=>{if(!r.ok)throw Error('units');return r.json();}),fetch('/data/shorts.json').then(r=>{if(!r.ok)throw Error('shorts');return r.json();})]).then(([units,lessons])=>{state.units=units;state.lessons=lessons;window.__allLessons=lessons;renderHome();renderUnits();updateProgress();}).catch(()=>{$('#short-feed').innerHTML='<div class="empty-state">தரவுகளை ஏற்ற முடியவில்லை. இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.</div>';});}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
document.querySelectorAll('[data-open-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.openView)));
document.querySelectorAll('[data-grade]').forEach(b=>b.addEventListener('click',()=>{state.grade=b.dataset.grade;state.unitFilter=null;syncGrade();renderHome();if(state.view==='units')renderUnits();if(state.view==='shorts')renderShorts();}));
$('#search-input').addEventListener('input',e=>{state.query=e.target.value;renderHome();if(state.view==='shorts')renderShorts();if(state.view==='saved')renderSaved();});
$('#theme-toggle').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('maths-theme',document.body.classList.contains('dark')?'dark':'light');});
if(localStorage.getItem('maths-theme')==='dark')document.body.classList.add('dark');
$('#player-back').addEventListener('click',closePlayer);
$('#reels-close').addEventListener('click',()=>$('#reels-dialog').close());
$('#lesson-dialog').addEventListener('click',e=>{if(e.target===$('#lesson-dialog'))closePlayer();});
$('#play-pause').addEventListener('click',()=>state.player?.toggle());
$('#prev-scene').addEventListener('click',()=>state.player?.previous());
$('#next-scene').addEventListener('click',()=>state.player?.next());
$('#speed-button').addEventListener('click',()=>{const speeds=[1,1.25,1.5,2,.75];const next=speeds[(speeds.indexOf(state.player?.speed||1)+1)%speeds.length];state.player?.setSpeed(next);$('#speed-button').textContent=next+'×';});
$('#narration-button').addEventListener('click',()=>state.player?.toggleNarration());
$('#player-save').addEventListener('click',toggleSave);$('#feed-save').addEventListener('click',toggleSave);$('#like-button').addEventListener('click',toggleLike);$('#share-button').addEventListener('click',async()=>{const v=state.activeLesson;const url=location.origin+'/#lesson='+encodeURIComponent(v.id);if(navigator.share){try{await navigator.share({title:v.title_ta,text:v.description_ta||v.title_ta,url});}catch{}}else if(navigator.clipboard){await navigator.clipboard.writeText(url);$('#share-button').querySelector('small').textContent='நகலானது';}});
let lastTap=0,touchY=0;$('#short-stage').addEventListener('touchstart',e=>{touchY=e.changedTouches[0].clientY;},{passive:true});$('#short-stage').addEventListener('touchend',e=>{const dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dy)>65){moveLesson(dy<0?1:-1);return;}const now=Date.now();if(now-lastTap<320)toggleLike();lastTap=now;},{passive:true});$('#short-stage').addEventListener('dblclick',e=>{e.preventDefault();toggleLike();});$('#lesson-dialog').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>35){moveLesson(e.deltaY>0?1:-1);e.preventDefault();}},{passive:false});
window.addEventListener('keydown',e=>{if($('#reels-dialog').open&&!$('#lesson-dialog').open){if(e.key==='ArrowDown')$('#reels-track').scrollBy({top:innerHeight,behavior:'smooth'});if(e.key==='ArrowUp')$('#reels-track').scrollBy({top:-innerHeight,behavior:'smooth'});return;}if(!$('#lesson-dialog').open)return;if(e.key==='ArrowRight')state.player?.next();if(e.key==='ArrowLeft')state.player?.previous();if(e.key==='ArrowDown')moveLesson(1);if(e.key==='ArrowUp')moveLesson(-1);if(e.key===' '&&e.target.tagName!=='INPUT'){e.preventDefault();state.player?.toggle();}if(e.key==='Escape')closePlayer();});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
boot();