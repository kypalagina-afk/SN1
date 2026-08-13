(() => {
  "use strict";
  const script = document.currentScript;
  const initialTrack = script?.dataset.track || "main";
  const root = script?.dataset.audioRoot || "audio/music/";
  const files = { main:"music-main.mp3", dialogues:"music-dialogues.mp3", lesson:"music-lesson.mp3", flight:"music-flight.mp3", malbonte:"music-malbonte.mp3", finalReveal:"music-final-reveal.mp3" };
  const stateApi = window.HeavenState;
  const music = new Audio();
  music.loop = true; music.preload = "metadata";
  let track = initialTrack, unlocked = false, audioContext = null, duck = 1, closeTimer = 0;

  const style = document.createElement("style");
  style.textContent = `.heaven-audio{position:fixed;z-index:10000;top:18px;right:18px;font:600 14px/1.2 system-ui,sans-serif;color:#fff}.heaven-audio__button{width:50px;height:50px;border:1px solid #f6d37ab3;border-radius:50%;color:#fff;background:linear-gradient(145deg,#164280f0,#442680f5);box-shadow:0 10px 28px #06102b88,inset 0 1px #ffffff55;cursor:pointer;font-size:20px}.heaven-audio__panel{position:absolute;top:60px;right:0;width:225px;padding:14px;border:1px solid #f6d37a8c;border-radius:18px;background:#091337f2;box-shadow:0 18px 50px #020716aa;backdrop-filter:blur(15px)}.heaven-audio__panel[hidden]{display:none}.heaven-audio__label{display:flex;justify-content:space-between;gap:10px;margin:9px 0 6px}.heaven-audio__range{width:100%;accent-color:#e8c76a}.heaven-audio__mute{width:100%;margin-top:7px;padding:8px;border:1px solid #d8b85b88;border-radius:12px;background:#243d78;color:#fff;cursor:pointer}.heaven-audio__divider{height:1px;margin:12px 0 7px;background:linear-gradient(90deg,transparent,#f0d37a88,transparent)}@media(max-width:700px){.heaven-audio{top:10px;right:10px}.heaven-audio__button{width:44px;height:44px}.heaven-audio__panel{top:52px}}`;
  document.head.append(style);

  const control = document.createElement("div");
  control.className = "heaven-audio";
  control.innerHTML = `<button class="heaven-audio__button" type="button" aria-label="Настройки звука" aria-expanded="false">♫</button><div class="heaven-audio__panel" hidden><div class="heaven-audio__label"><span>Музыка</span><strong data-music-value></strong></div><input class="heaven-audio__range" data-music-range type="range" min="0" max="100"><button class="heaven-audio__mute" data-music-mute type="button"></button><div class="heaven-audio__divider"></div><div class="heaven-audio__label"><span>Звуки нажатий</span><strong data-sfx-value></strong></div><input class="heaven-audio__range" data-sfx-range type="range" min="0" max="100"><button class="heaven-audio__mute" data-sfx-mute type="button"></button></div>`;
  document.body.append(control);
  const find = (selector) => control.querySelector(selector);
  const button=find(".heaven-audio__button"), panel=find(".heaven-audio__panel"), musicRange=find("[data-music-range]"), sfxRange=find("[data-sfx-range]"), musicMute=find("[data-music-mute]"), sfxMute=find("[data-sfx-mute]");
  const settings = () => stateApi?.get().settings || {musicEnabled:true,musicVolume:.55,sfxEnabled:true,sfxVolume:.7};
  const save = (patch) => stateApi?.update((state) => Object.assign(state.settings, patch), "audio");
  function updateUi(){const s=settings(), mv=Math.round(s.musicVolume*100), sv=Math.round((s.sfxVolume??.7)*100);musicRange.value=mv;sfxRange.value=sv;find("[data-music-value]").textContent=`${mv}%`;find("[data-sfx-value]").textContent=`${sv}%`;musicMute.textContent=s.musicEnabled?"Выключить музыку":"Включить музыку";sfxMute.textContent=s.sfxEnabled?"Выключить звуки":"Включить звуки";button.textContent=s.musicEnabled&&mv?"♫":"♪";music.volume=s.musicEnabled?s.musicVolume*duck:0}
  function setTrack(next,{play=true}={}){if(!files[next])return;track=next;const src=new URL(`${root}${files[track]}`,location.href).href;if(music.src!==src){music.src=src;music.load()}if(play&&unlocked&&settings().musicEnabled)music.play().catch(()=>{})}
  function unlock(){if(!unlocked){unlocked=true;audioContext=new(window.AudioContext||window.webkitAudioContext)();setTrack(track,{play:true})}audioContext?.resume?.()}
  function tone(f,d=.07,g=.04,t=0,w="sine"){if(!audioContext)return;const n=audioContext.currentTime+t,o=audioContext.createOscillator(),v=audioContext.createGain();o.type=w;o.frequency.value=f;v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(Math.max(.0001,g),n+.008);v.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(v).connect(audioContext.destination);o.start(n);o.stop(n+d+.02)}
  function playSfx(kind="click"){const s=settings();if(!s.sfxEnabled||!s.sfxVolume)return;unlock();const l=s.sfxVolume*.075,sequences={click:[[520,.045,.38,0,"sine"],[760,.035,.18,.018,"sine"]],dialogue:[[410,.035,.18,0,"sine"]],correct:[[530,.08,.5,0],[790,.11,.5,.055]],wrong:[[220,.11,.68,0,"sawtooth"],[145,.14,.5,.07,"triangle"]],angel:[[620,.1,.45,0],[880,.14,.5,.07]],demon:[[230,.13,.5,0,"triangle"],[175,.18,.42,.06,"sawtooth"]],achievement:[[520,.14,.42,0],[690,.14,.45,.1],[920,.26,.6,.2]],impact:[[95,.13,.9,0,"sawtooth"],[180,.09,.5,.02,"square"]],defeat:[[260,.1,.6,0,"sawtooth"],[180,.15,.65,.08,"triangle"],[95,.22,.55,.17,"sawtooth"]],combo:[[440,.08,.5,0,"square"],[660,.11,.52,.07],[1040,.23,.7,.15]]};(sequences[kind]||sequences.click).forEach(([f,d,g,t,w])=>tone(f,d,l*g,t,w))}
  function fadeMusic(target=1,duration=700){const start=duck,at=performance.now();const step=(now)=>{const p=Math.min(1,(now-at)/duration);duck=start+(target-start)*p;updateUi();if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
  button.addEventListener("click",()=>{unlock();panel.hidden=!panel.hidden;button.setAttribute("aria-expanded",String(!panel.hidden));clearTimeout(closeTimer)});
  musicRange.addEventListener("input",()=>{const v=+musicRange.value/100;save({musicVolume:v,musicEnabled:v>0});updateUi();unlock();if(v)music.play().catch(()=>{})});
  sfxRange.addEventListener("input",()=>{const v=+sfxRange.value/100;save({sfxVolume:v,sfxEnabled:v>0});updateUi();unlock();playSfx()});
  musicMute.addEventListener("click",()=>{const s=settings();save({musicEnabled:!s.musicEnabled});updateUi();unlock();if(!s.musicEnabled)music.play().catch(()=>{})});
  sfxMute.addEventListener("click",()=>{const s=settings();save({sfxEnabled:!s.sfxEnabled});updateUi();unlock();if(!s.sfxEnabled)playSfx()});
  document.addEventListener("pointerdown",(event)=>{if(!event.target.closest(".heaven-audio"))unlock();if(!panel.hidden&&!event.target.closest(".heaven-audio"))closeTimer=setTimeout(()=>{panel.hidden=true;button.setAttribute("aria-expanded","false")},50)});
  document.addEventListener("click",(event)=>{if(event.target.closest("button,[role=button],.wardrobe-item,select")&&!event.target.closest(".heaven-audio"))playSfx()},true);
  addEventListener("heaven:state",updateUi);updateUi();setTrack(track,{play:false});
  window.HeavenAudio=Object.freeze({playMusic:setTrack,playSfx,fadeMusic,unlock,element:music});
})();
