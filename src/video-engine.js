const $=(s,r=document)=>r.querySelector(s);
const SVG='http://www.w3.org/2000/svg';
function svgNode(tag,attrs={}){const n=document.createElementNS(SVG,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));return n;}
function diagram(kind){const svg=svgNode('svg',{viewBox:'0 0 360 260','role':'img','aria-label':'கணித வரைபடம்'});const ivory='#F4F1E8',orange='#E66B45';if(kind==='triangle'||kind==='triangle-midpoint'){const pts=[[180,24],[42,224],[318,224]];svg.append(svgNode('path',{d:'M180 24 L42 224 L318 224 Z',fill:'none',stroke:ivory,'stroke-width':4,'stroke-linejoin':'round'}));if(kind==='triangle-midpoint')svg.append(svgNode('path',{d:'M111 124 L249 124',stroke:orange,'stroke-width':4,'stroke-dasharray':'7 5'}));pts.forEach((p,i)=>{svg.append(svgNode('circle',{cx:p[0],cy:p[1],r:5,fill:orange}));const t=svgNode('text',{x:p[0]+(i===1?-17:10),y:p[1]+(i===0?-10:17),fill:ivory,'font-size':15});t.textContent=['A','B','C'][i];svg.append(t);});}else if(kind==='numberline'){svg.append(svgNode('path',{d:'M25 130 H335 M325 120 L335 130 L325 140',stroke:ivory,'stroke-width':3,fill:'none'}));[55,115,175,235,295].forEach((x,i)=>{svg.append(svgNode('path',{d:'M'+x+' 121 V139',stroke:ivory,'stroke-width':2}));const t=svgNode('text',{x,y:165,fill:ivory,'font-size':12,'text-anchor':'middle'});t.textContent=String(i);svg.append(t);});svg.append(svgNode('circle',{cx:175,cy:130,r:7,fill:orange}));}else if(kind==='decimal'){const t=svgNode('text',{x:180,y:120,fill:ivory,'font-size':24,'text-anchor':'middle'});t.textContent='0.3333…';svg.append(t);svg.append(svgNode('path',{d:'M105 145 H255',stroke:orange,'stroke-width':4,'stroke-linecap':'round'}));}else{svg.append(svgNode('circle',{cx:180,cy:130,r:78,fill:'none',stroke:ivory,'stroke-width':3}));svg.append(svgNode('path',{d:'M102 130 H258',stroke:orange,'stroke-width':4}));}return svg;}
function visual(scene){const wrap=document.createElement('div');wrap.className='scene-visual';const v=scene.visual||{};if(v.kind==='equation'){const eq=document.createElement('div');eq.className='equation';eq.textContent=v.text||'';wrap.append(eq);}else if(v.kind==='number'){const n=document.createElement('div');n.className='stage-number';n.textContent=v.text||'';wrap.append(n);}else if(['diagram','triangle','triangle-midpoint','numberline','decimal'].includes(v.kind)){wrap.append(diagram(v.diagram||v.kind));}else if(v.kind==='text'){const h=document.createElement('h2');h.textContent=v.text||'';wrap.append(h);}return wrap;}
const SPEAKER='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/></svg>';
const MUTED='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 9 5 6m0-6-5 6"/></svg>';
export function createShortPlayer(video,{onComplete=()=>{},onSceneChange=()=>{}}={}){
 const content=$('#stage-content'),fill=$('#timeline-fill'),audioButton=$('#narration-button'),status=$('#narration-status');
 let index=0,elapsed=0,playing=true,destroyed=false,soundOn=true,speed=1,last=performance.now(),raf=0,utterance=null,speechDone=true,speechWatchdog=null,audioContext=null,remoteAudio=null,chunkQueue=[],chunkIndex=0,voiceToken=0,remoteFallbackTimer=null;
 const scenes=video.scenes||[],total=scenes.reduce((a,s)=>a+(s.duration||5),0);
 const setStatus=t=>{if(status)status.textContent=t;audioButton.title=t|| (soundOn?'ஒலி இயங்குகிறது':'ஒலி முடக்கப்பட்டுள்ளது');};
 const icon=()=>{audioButton.innerHTML=soundOn?SPEAKER:MUTED;audioButton.setAttribute('aria-label',soundOn?'ஒலியை அணை':'ஒலியை இயக்கு');audioButton.classList.toggle('is-muted',!soundOn);};
 function getAudio(){if(!soundOn)return null;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!audioContext)audioContext=new C();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});return audioContext;}
 function tone(freq,start,duration,volume=.025){const ctx=getAudio();if(!ctx)return;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.setValueAtTime(freq,ctx.currentTime+start);gain.gain.setValueAtTime(.0001,ctx.currentTime+start);gain.gain.exponentialRampToValueAtTime(volume,ctx.currentTime+start+.012);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+start+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+start);osc.stop(ctx.currentTime+start+duration+.03);}
 function effect(first=false){if(soundOn){tone(first?660:520,0,.09);tone(first?880:740,.08,.12,.02);}}
 function clearWatchdog(){if(speechWatchdog){clearTimeout(speechWatchdog);speechWatchdog=null;}if(remoteFallbackTimer){clearTimeout(remoteFallbackTimer);remoteFallbackTimer=null;}}
 function stopSpeech(){voiceToken++;clearWatchdog();chunkQueue=[];chunkIndex=0;if(remoteAudio){remoteAudio.onended=null;remoteAudio.onerror=null;remoteAudio.pause();remoteAudio.removeAttribute('src');remoteAudio.load();remoteAudio=null;}if('speechSynthesis'in window&&utterance){try{window.speechSynthesis.cancel();}catch{}}utterance=null;speechDone=true;}
 function chunks(text,max=150){const words=String(text).split(/\s+/);const out=[];let part='';for(const word of words){if(!word)continue;const next=part?part+' '+word:word;if(next.length>max&&part){out.push(part);part=word;}else part=next;}if(part)out.push(part);return out;}
 function browserFallback(text,token){
  if(token!==voiceToken||destroyed||!soundOn)return;
  clearWatchdog();
  const synth=window.speechSynthesis;
  if(!synth||!window.SpeechSynthesisUtterance){speechDone=true;setStatus('இந்தச் சாதனத்தில் பேச்சு வசதி இல்லை.');clearWatchdog();return;}
  speechWatchdog=setTimeout(()=>{if(token!==voiceToken||speechDone)return;try{synth.cancel();}catch{}speechDone=true;setStatus('சாதனக் குரல் பதிலளிக்கவில்லை.');},30000);
  if(remoteAudio){remoteAudio.pause();remoteAudio=null;}
  const parts=chunks(text,105);let partIndex=0;
  const speakPart=()=>{
   if(token!==voiceToken||destroyed||!soundOn)return;
   if(partIndex>=parts.length){utterance=null;speechDone=true;clearWatchdog();setStatus('');return;}
   const voices=synth.getVoices?.()||[];
   const voice=voices.find(v=>/^ta([-_]|$)/i.test(v.lang))||voices.find(v=>/^ta/i.test(v.lang));
   const u=new SpeechSynthesisUtterance(parts[partIndex++]);
   u.lang=voice?.lang||'ta-IN';if(voice)u.voice=voice;
   u.rate=Math.max(.78,Math.min(1.12,.9*speed));u.pitch=1;u.volume=1;
   u.onstart=()=>setStatus(voice?'சாதனத்தின் தமிழ் குரல் இயங்குகிறது':'சாதனத்தின் பேச்சுக் குரல் முயற்சிக்கப்படுகிறது');
   u.onend=()=>{if(token!==voiceToken)return;utterance=null;speakPart();};
   u.onerror=e=>{if(token!==voiceToken)return;utterance=null;if(e.error==='canceled'||e.error==='interrupted')return;speechDone=true;clearWatchdog();setStatus('சாதனக் குரல் பிழை: '+(e.error||'தெரியாத பிழை'));};
   utterance=u;
   try{synth.resume();synth.speak(u);}catch{speechDone=true;clearWatchdog();setStatus('சாதனக் குரலை இயக்க முடியவில்லை.');}
  };
  try{synth.cancel();}catch{}
  setTimeout(()=>{if(token===voiceToken)speakPart();},80);
 }
 function playRemoteChunk(token,text){
  if(token!==voiceToken||destroyed||!soundOn)return;
  if(chunkIndex>=chunkQueue.length){speechDone=true;remoteAudio=null;clearWatchdog();setStatus('');return;}
  const part=chunkQueue[chunkIndex++];
  const params=new URLSearchParams({ie:'UTF-8',client:'tw-ob',tl:'ta',q:part});
  const audio=new Audio('https://translate.google.com/translate_tts?'+params.toString());
  audio.preload='auto';audio.playsInline=true;audio.playbackRate=speed;remoteAudio=audio;
  const fallback=()=>{if(token!==voiceToken||remoteAudio!==audio)return;clearTimeout(remoteFallbackTimer);remoteFallbackTimer=null;audio.onended=null;audio.onerror=null;audio.pause();remoteAudio=null;setStatus('இணையக் குரல் கிடைக்கவில்லை; சாதனக் குரலை முயற்சிக்கிறது…');browserFallback(text,token);};
  audio.onplaying=()=>{if(token!==voiceToken)return;if(remoteFallbackTimer){clearTimeout(remoteFallbackTimer);remoteFallbackTimer=null;}setStatus('தமிழ் குரல் இயங்குகிறது');};
  audio.onended=()=>{if(token!==voiceToken)return;remoteAudio=null;playRemoteChunk(token,text);};
  audio.onerror=fallback;
  remoteFallbackTimer=setTimeout(fallback,5000);
  try{const attempt=audio.play();if(attempt?.catch)attempt.catch(fallback);}catch{fallback();}
 }
 function speak(text,duration){
  stopSpeech();if(!soundOn||!text){speechDone=true;return;}
  const token=++voiceToken;speechDone=false;setStatus('தமிழ் குரலை இணைக்கிறது…');
  chunkQueue=chunks(text,145);chunkIndex=0;playRemoteChunk(token,text);
  speechWatchdog=setTimeout(()=>{
   if(token!==voiceToken||speechDone)return;
   if(remoteAudio){remoteAudio.pause();remoteAudio=null;}
   setStatus('இணையக் குரல் தாமதமாகிறது; சாதனக் குரலுக்கு மாறுகிறது…');
   browserFallback(text,token);
  },Math.max(18000,(duration||5)*4500));
 }
 function render(){const s=scenes[index];if(!s)return;stopSpeech();content.replaceChildren();const v=visual(s);if(s.title_ta){const h=document.createElement('h2');h.textContent=s.title_ta;content.append(h);}if(s.text_ta){const p=document.createElement('p');p.textContent=s.text_ta;content.append(p);}if(v.childNodes.length)content.append(v);$('#stage-kicker').textContent=s.kicker_ta||'கணிதம் · குறும் பாடம்';$('#stage-caption').textContent=s.caption_ta||s.narration_ta||'';$('#stage-number').textContent=String(index+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0');elapsed=0;$('#stage-timer').textContent='00:00';fill.style.width=((scenes.slice(0,index).reduce((a,x)=>a+(x.duration||5),0)/total)*100)+'%';$('#play-pause').textContent='Ⅱ';effect(index===0);onSceneChange(index);speak(s.narration_ta||s.caption_ta||'',s.duration||5);}
 function next(){if(index<scenes.length-1){index++;render();}else{playing=false;$('#play-pause').textContent='▶';fill.style.width='100%';onComplete();}}
 function previous(){if(elapsed>1){render();return;}if(index>0){index--;render();}}
 function frame(now){if(destroyed)return;const dt=Math.min((now-last)/1000,.1);last=now;if(playing){elapsed+=dt*speed;const s=scenes[index],dur=s?.duration||5,before=scenes.slice(0,index).reduce((a,x)=>a+(x.duration||5),0);fill.style.width=Math.min(100,(before+Math.min(elapsed,dur))/total*100)+'%';$('#stage-timer').textContent='00:'+String(Math.floor(elapsed)).padStart(2,'0');if(elapsed>=dur&&speechDone)next();}raf=requestAnimationFrame(frame);}
 function toggle(){playing=!playing;last=performance.now();$('#play-pause').textContent=playing?'Ⅱ':'▶';if(!playing){if(remoteAudio)remoteAudio.pause();if('speechSynthesis'in window)window.speechSynthesis.pause();}else{if(remoteAudio)remoteAudio.play().catch(()=>{});if('speechSynthesis'in window)window.speechSynthesis.resume();if(!utterance&&!remoteAudio&&speechDone)speak(scenes[index]?.narration_ta||scenes[index]?.caption_ta||'',scenes[index]?.duration||5);}}
 function toggleSound(){soundOn=!soundOn;icon();if(!soundOn){stopSpeech();if(audioContext?.state==='running')audioContext.suspend().catch(()=>{});setStatus('ஒலி முடக்கப்பட்டுள்ளது');}else{getAudio();speak(scenes[index]?.narration_ta||scenes[index]?.caption_ta||'',scenes[index]?.duration||5);effect(true);}}
 function setSpeed(v){speed=v;if(utterance){try{utterance.rate=Math.max(.78,Math.min(1.18,.92*speed));}catch{}}if(remoteAudio)remoteAudio.playbackRate=speed;}
 icon();render();raf=requestAnimationFrame(frame);
 return{toggle,next,previous,setSpeed,toggleNarration:toggleSound,toggleSound,replayNarration(){speak(scenes[index]?.narration_ta||scenes[index]?.caption_ta||'',scenes[index]?.duration||5);},destroy(){destroyed=true;cancelAnimationFrame(raf);stopSpeech();if(audioContext){audioContext.close().catch(()=>{});audioContext=null;}},get speed(){return speed;},get soundOn(){return soundOn;}};
}