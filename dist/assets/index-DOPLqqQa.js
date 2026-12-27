(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();class ch{constructor(){this.ctx=null,this.ready=!1,this.muted=!1,this.intensity="menu",this.step=0,this.bar=0,this.nextStepTime=0,this.timer=null,this.noiseBuffer=null,this.droneNodes=[]}init(){if(this.ready){this.resume();return}const t=window.AudioContext||window.webkitAudioContext;if(t)try{this.ctx=new t,this.master=this.ctx.createGain(),this.master.gain.value=this.muted?0:.9;const e=this.ctx.createDynamicsCompressor();e.threshold.value=-16,e.knee.value=22,e.ratio.value=5,e.attack.value=.004,e.release.value=.22,this.master.connect(e).connect(this.ctx.destination),this.sfx=this.ctx.createGain(),this.sfx.gain.value=.85,this.sfx.connect(this.master),this.music=this.ctx.createGain(),this.music.gain.value=.62,this.music.connect(this.master),this.delay=this.ctx.createDelay(1),this.delay.delayTime.value=.36;const n=this.ctx.createGain();n.gain.value=.32;const i=this.ctx.createGain();i.gain.value=.34;const r=this.ctx.createBiquadFilter();r.type="lowpass",r.frequency.value=2400,this.music.connect(this.delay),this.delay.connect(r).connect(n).connect(this.delay),r.connect(i).connect(this.master),this.noiseBuffer=this._makeNoise(2.2),this._buildAmbient(),this.ready=!0,this.nextStepTime=this.ctx.currentTime+.15,this.timer=setInterval(()=>this._schedule(),55)}catch(e){console.warn("Audio unavailable",e)}}resume(){this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume().catch(()=>{})}setMuted(t){this.muted=t,this.ctx&&this.master&&(this.master.gain.cancelScheduledValues(this.ctx.currentTime),this.master.gain.linearRampToValueAtTime(t?0:.9,this.ctx.currentTime+.18))}setIntensity(t){this.intensity!==t&&(this.intensity=t,this.step=0,this.bar=0,this.ctx&&(this.nextStepTime=Math.max(this.nextStepTime,this.ctx.currentTime+.06)))}_makeNoise(t){const e=Math.floor(this.ctx.sampleRate*t),n=this.ctx.createBuffer(1,e,this.ctx.sampleRate),i=n.getChannelData(0);let r=0;for(let a=0;a<e;a++){const o=Math.random()*2-1;r=(r+.04*o)/1.04,i[a]=o*.72+r*1.8}return n}_buildAmbient(){const t=this.ctx,e=t.createBufferSource();e.buffer=this.noiseBuffer,e.loop=!0;const n=t.createBiquadFilter();n.type="bandpass",n.frequency.value=420,n.Q.value=.55;const i=t.createGain();i.gain.value=.11;const r=t.createOscillator();r.frequency.value=.09;const a=t.createGain();a.gain.value=170,r.connect(a).connect(n.frequency),e.connect(n).connect(i).connect(this.master),e.start(),r.start();const o=t.createBufferSource();o.buffer=this.noiseBuffer,o.loop=!0;const l=t.createBiquadFilter();l.type="bandpass",l.frequency.value=1600,l.Q.value=.6;const c=t.createGain();c.gain.value=.026,o.connect(l).connect(c).connect(this.master),o.start();const h=t.createBiquadFilter();h.type="lowpass",h.frequency.value=210,h.Q.value=1.2;const u=t.createGain();u.gain.value=.1,h.connect(u).connect(this.music);const f=[[36.71,"sine",1.1],[73.42,"sawtooth",.45],[110,"triangle",.6],[146.83,"sine",.32]];for(const[d,m,v]of f){const g=t.createOscillator();g.type=m,g.frequency.value=d;const p=t.createGain();p.gain.value=v;const b=t.createOscillator();b.frequency.value=.05+Math.random()*.07;const S=t.createGain();S.gain.value=d*.004,b.connect(S).connect(g.frequency),g.connect(p).connect(h),g.start(),b.start(),this.droneNodes.push(g)}}_schedule(){const t=this.ctx;if(!t||t.state!=="running")return;this.nextStepTime<t.currentTime-.25&&(this.nextStepTime=t.currentTime+.05);const n=60/(this.intensity==="menu"?68:this.intensity==="boss"?112:94)/2;for(;this.nextStepTime<t.currentTime+.16;)this._playStep(this.step,this.nextStepTime,n),this.step++,this.step>=8&&(this.step=0,this.bar++),this.nextStepTime+=n}_playStep(t,e,n){const i=this.intensity,r=i==="menu",a=i==="boss",o=[293.66,349.23,392,440,523.25,587.33,698.46,783.99,880],l=r?[[0,-1,-1,2,-1,3,-1,-1],[0,-1,4,-1,3,-1,2,-1],[0,-1,-1,2,-1,3,4,-1],[0,-1,2,-1,3,-1,1,-1]]:a?[[0,2,4,2,5,4,2,3],[0,2,4,5,6,4,3,2],[0,3,4,2,5,6,4,2],[0,2,5,4,6,7,5,3]]:[[0,-1,2,4,-1,3,2,-1],[0,-1,2,-1,4,3,-1,2],[0,2,-1,3,-1,4,3,2],[0,-1,2,4,-1,5,3,2]],h=l[this.bar%l.length][t];if(h>=0){const f=(r?.65:.8)*(t===0?1:.72)*(.9+Math.random()*.2);this._koto(o[Math.min(h,o.length-1)],e,f,r?.9:.55),!r&&t===0&&this.bar%2===0&&this._koto(o[Math.min(h,4)]/2,e,f*.55,1.2,!0)}if(r){t===0&&this.bar%2===0&&this._padChord(e,n*8*2),t===4&&this.bar%4===3&&this._koto(1174.66,e,.3,1.3);return}if((a?[0,2,3,5,6]:[0,2,4,6]).includes(t)){const f=t===0?1:t===4?.82:.55;this._taiko(e,f*(a?1.05:.9),t===0||t===4)}a&&(t===1||t===7)&&this._taiko(e,.38,!1,1.35),t%2===1&&this._clack(e,t===3||t===7?.35:.2),t===0&&this.bar%4===0&&this._padChord(e,n*8*2,a?.55:.45)}_koto(t,e,n=.7,i=.8,r=!1){const a=this.ctx,o=a.createGain();o.gain.value=0;const l=a.createBiquadFilter();l.type="lowpass",l.frequency.setValueAtTime(r?1300:4200,e),l.frequency.exponentialRampToValueAtTime(r?380:900,e+i*.8),l.Q.value=2.2,o.connect(l).connect(this.music);const c=(h,u,f)=>{const d=a.createOscillator();d.type=u,d.frequency.setValueAtTime(t*h*1.012,e),d.frequency.exponentialRampToValueAtTime(t*h,e+.06);const m=a.createGain();m.gain.setValueAtTime(1e-4,e),m.gain.exponentialRampToValueAtTime(.34*f,e+.006),m.gain.exponentialRampToValueAtTime(1e-4,e+i*(r?1.5:1)),d.connect(m).connect(o),d.start(e),d.stop(e+i*1.7+.05)};c(1,"triangle",1),c(2,"sine",.35),c(3,"sine",.1),o.gain.setValueAtTime(1e-4,e),o.gain.exponentialRampToValueAtTime(.62*n,e+.012),o.gain.exponentialRampToValueAtTime(1e-4,e+i*1.5+.03)}_taiko(t,e=.8,n=!0,i=1){const r=this.ctx,a=r.createOscillator();a.type="sine";const o=(n?128:165)*i;a.frequency.setValueAtTime(o,t),a.frequency.exponentialRampToValueAtTime((n?46:68)*i,t+.2);const l=r.createGain();l.gain.setValueAtTime(1e-4,t),l.gain.exponentialRampToValueAtTime(.8*e,t+.006),l.gain.exponentialRampToValueAtTime(1e-4,t+(n?.62:.34)),a.connect(l).connect(this.music),a.start(t),a.stop(t+.7);const c=r.createBufferSource();c.buffer=this.noiseBuffer;const h=r.createBiquadFilter();h.type="lowpass",h.frequency.value=480;const u=r.createGain();u.gain.setValueAtTime(.28*e,t),u.gain.exponentialRampToValueAtTime(1e-4,t+.11),c.connect(h).connect(u).connect(this.music),c.start(t,Math.random(),.14)}_clack(t,e=.25){const n=this.ctx,i=n.createBufferSource();i.buffer=this.noiseBuffer;const r=n.createBiquadFilter();r.type="bandpass",r.frequency.value=2400,r.Q.value=5;const a=n.createGain();a.gain.setValueAtTime(e*.5,t),a.gain.exponentialRampToValueAtTime(1e-4,t+.055),i.connect(r).connect(a).connect(this.music),i.start(t,Math.random(),.08)}_padChord(t,e,n=.5){const i=this.ctx;[146.83,220,349.23,392].forEach((a,o)=>{const l=i.createOscillator();l.type=o===0?"triangle":"sine",l.frequency.value=a*(o===1?.5:1);const c=i.createGain();c.gain.setValueAtTime(1e-4,t),c.gain.linearRampToValueAtTime(.055*n*(o===0?1.4:1),t+e*.32),c.gain.linearRampToValueAtTime(1e-4,t+e),l.connect(c).connect(this.music),l.start(t),l.stop(t+e+.05)})}_noise({dur:t=.2,type:e="bandpass",f0:n=800,f1:i=800,q:r=1,gain:a=.3,attack:o=.005,delay:l=0,bus:c=null}){if(!this.ctx)return;const h=this.ctx,u=h.currentTime+l,f=h.createBufferSource();f.buffer=this.noiseBuffer;const d=h.createBiquadFilter();d.type=e,d.Q.value=r,d.frequency.setValueAtTime(Math.max(30,n),u),d.frequency.exponentialRampToValueAtTime(Math.max(30,i),u+t);const m=h.createGain();m.gain.setValueAtTime(1e-4,u),m.gain.exponentialRampToValueAtTime(a,u+o),m.gain.exponentialRampToValueAtTime(1e-4,u+t),f.connect(d).connect(m).connect(c||this.sfx),f.start(u,Math.random()*1.5,t+.05)}_tone({f0:t=440,f1:e=440,dur:n=.2,type:i="sine",gain:r=.2,attack:a=.004,delay:o=0,bus:l=null}){if(!this.ctx)return;const c=this.ctx,h=c.currentTime+o,u=c.createOscillator();u.type=i,u.frequency.setValueAtTime(Math.max(20,t),h),u.frequency.exponentialRampToValueAtTime(Math.max(20,e),h+n);const f=c.createGain();f.gain.setValueAtTime(1e-4,h),f.gain.exponentialRampToValueAtTime(r,h+a),f.gain.exponentialRampToValueAtTime(1e-4,h+n),u.connect(f).connect(l||this.sfx),u.start(h),u.stop(h+n+.05)}sword(t=0){if(!this.ctx)return;const e=1+t*.08;this._noise({dur:.2,type:"bandpass",f0:500*e,f1:2600*e,q:1.4,gain:.32,attack:.04}),this._noise({dur:.28,type:"highpass",f0:2200,f1:900,q:.7,gain:.08,attack:.02}),this._tone({f0:2100*e,f1:1500*e,dur:.35,type:"sine",gain:.035}),this._tone({f0:135,f1:55,dur:.18,type:"sine",gain:.16})}hit(t=!1){this.ctx&&(this._tone({f0:t?120:155,f1:t?38:52,dur:t?.36:.22,type:"sine",gain:t?.55:.38}),this._noise({dur:t?.28:.15,type:"lowpass",f0:1600,f1:300,q:.8,gain:t?.4:.24}),this._tone({f0:1480,f1:1120,dur:.2,type:"triangle",gain:.07}),this._tone({f0:2280,f1:1960,dur:.14,type:"sine",gain:.045}))}parry(){this.ctx&&([1560,2340,3120,4680].forEach((t,e)=>{this._tone({f0:t,f1:t*.985,dur:.55+e*.1,type:"sine",gain:.17/(e+1),attack:.002}),this._tone({f0:t*1.007,f1:t,dur:.4,type:"triangle",gain:.05/(e+1),attack:.002})}),this._noise({dur:.08,type:"highpass",f0:3200,f1:1800,q:.8,gain:.32,attack:.002}),this._tone({f0:170,f1:55,dur:.28,type:"sine",gain:.3}))}guard(){this._noise({dur:.16,type:"bandpass",f0:1900,f1:700,q:2.2,gain:.26}),this._tone({f0:680,f1:420,dur:.22,type:"square",gain:.035}),this._tone({f0:95,f1:48,dur:.2,type:"sine",gain:.28})}hurt(){this._tone({f0:190,f1:48,dur:.38,type:"sawtooth",gain:.13}),this._tone({f0:95,f1:35,dur:.45,type:"sine",gain:.45}),this._noise({dur:.26,type:"lowpass",f0:1900,f1:160,q:.7,gain:.3}),this._tone({f0:760,f1:190,dur:.3,type:"triangle",gain:.06})}dodge(){this._noise({dur:.3,type:"bandpass",f0:320,f1:1900,q:1.2,gain:.26,attack:.05}),this._noise({dur:.24,type:"highpass",f0:1700,f1:700,q:.6,gain:.09,attack:.05})}enemyDie(t=!1){const e=t?.9:.48;this._noise({dur:e,type:"lowpass",f0:t?1500:1100,f1:130,q:.8,gain:t?.42:.24,attack:.03}),this._tone({f0:t?210:250,f1:42,dur:e+.2,type:"sawtooth",gain:t?.12:.07}),this._tone({f0:880,f1:1800,dur:.22,type:"sine",gain:.04,delay:.05})}arrow(){this._tone({f0:240,f1:110,dur:.16,type:"triangle",gain:.16}),this._noise({dur:.26,type:"highpass",f0:2600,f1:1200,q:1.5,gain:.13,attack:.02,delay:.02})}telegraph(){this._tone({f0:70,f1:96,dur:.22,type:"sine",gain:.16}),this._noise({dur:.1,type:"bandpass",f0:420,f1:720,q:3,gain:.08})}special(){this.ctx&&(this._tone({f0:58,f1:26,dur:1.8,type:"sine",gain:.7}),this._tone({f0:120,f1:40,dur:1,type:"sawtooth",gain:.13}),this._noise({dur:1.1,type:"bandpass",f0:280,f1:5200,q:1.1,gain:.4,attack:.32}),this._noise({dur:.95,type:"highpass",f0:4200,f1:700,q:.8,gain:.16,attack:.06,delay:.34}),this._tone({f0:1760,f1:880,dur:.9,type:"sine",gain:.09,delay:.35}),this._tone({f0:2637,f1:1318,dur:.8,type:"sine",gain:.05,delay:.36}))}slam(){this._tone({f0:82,f1:24,dur:.7,type:"sine",gain:.65}),this._noise({dur:.5,type:"lowpass",f0:1100,f1:110,q:.7,gain:.45})}heal(){[523.25,659.25,783.99,1046.5].forEach((t,e)=>this._tone({f0:t,f1:t,dur:.5,type:"sine",gain:.08,delay:e*.07}))}waveClear(){[293.66,440,587.33,698.46,880].forEach((t,e)=>this._koto(t,this.ctx?this.ctx.currentTime+e*.11:0,.75,1.2)),this._tone({f0:73.42,f1:73.42,dur:1.6,type:"sine",gain:.22})}uiClick(){this._tone({f0:880,f1:660,dur:.09,type:"triangle",gain:.1}),this._noise({dur:.06,type:"highpass",f0:2800,f1:2e3,q:.8,gain:.08})}uiBack(){this._tone({f0:440,f1:300,dur:.11,type:"triangle",gain:.08})}}const kt=s=>document.getElementById(s);class hh{constructor(){this.el={hud:kt("hud"),touch:kt("touch-controls"),fx:kt("fx-layer"),flash:kt("flash"),hurt:kt("hurt-vignette"),banner:kt("wave-banner"),announce:kt("announce"),score:kt("hud-score"),comboBlock:kt("combo-block"),combo:kt("hud-combo"),mult:kt("hud-multiplier"),healthFill:kt("health-fill"),healthChip:kt("health-chip"),resolveFill:kt("resolve-fill"),resolveKey:kt("resolve-key"),waveGlyph:kt("hud-wave-glyph"),waveLabel:kt("hud-wave-label"),waveName:kt("hud-wave-name"),foes:kt("hud-foes"),bossBar:kt("boss-bar"),bossFill:kt("boss-fill"),bossChip:kt("boss-chip"),bossPct:kt("boss-percent"),hints:kt("control-hints"),screenTitle:kt("screen-title"),screenHow:kt("screen-how"),screenPause:kt("screen-pause"),screenEnd:kt("screen-end"),btnSpecial:kt("btn-special"),loading:kt("loading"),fade:kt("fade-layer")},this.screens={title:this.el.screenTitle,how:this.el.screenHow,pause:this.el.screenPause,end:this.el.screenEnd},this.floats=[],this.bannerTimer=0,this.announceTimer=0,this.hurtVal=0,this.flashVal=0,this.hintsTimer=0,this.lastCombo=0,this.cache={},this.touch=!1,this.current=null,this.screen=null}showScreen(t){for(const e of Object.keys(this.screens))this.screens[e].classList.toggle("active",e===t);this.screen=t}setHud(t){this.el.hud.classList.toggle("hidden",!t)}setTouchControls(t){this.el.touch.classList.toggle("hidden",!(t&&this.touch))}setTouch(t){this.touch=t,document.body.classList.toggle("touch-mode",t),t||this.el.touch.classList.add("hidden")}setEndMode(t){this.el.screenEnd.classList.toggle("defeat",!t)}showHints(t){this.el.hints.classList.toggle("hidden",!t),t&&(this.el.hints.classList.remove("fade"),this.hintsTimer=16)}banner({eyebrow:t="",title:e="",sub:n="",kanji:i="一",boss:r=!1,duration:a=2.6}){kt("banner-eyebrow").textContent=t,kt("banner-title").textContent=e,kt("banner-sub").textContent=n,kt("banner-kanji").textContent=i,this.el.banner.classList.toggle("boss",r),this.el.banner.classList.add("show"),this.bannerTimer=a}announce(t,e=1.8){this.el.announce.innerHTML=t,this.el.announce.classList.add("show"),this.announceTimer=e}flash(t=.7,e="#fff3dc"){this.el.flash.style.background=e,this.flashVal=Math.max(this.flashVal,t)}hurt(t=.75){this.hurtVal=Math.max(this.hurtVal,t)}floatText(t,e,n=""){const i=document.createElement("div");i.className="dmg "+n,i.textContent=e,this.el.fx.appendChild(i),this.floats.push({pos:t.clone(),el:i,t:0,life:n==="parry"?.95:.86,drift:(Math.random()-.5)*36,scale:n==="special"?1.25:1})}popCombo(){this.el.comboBlock.classList.remove("pop"),this.el.comboBlock.offsetWidth,this.el.comboBlock.classList.add("pop")}updateHud(t){const e=this.cache;if(e.hp!==t.hp){e.hp=t.hp;const n=Math.max(0,Math.min(100,t.hp/t.maxHp*100));this.el.healthFill.style.width=n+"%",this.el.healthChip.style.width=n+"%"}if(e.resolve!==t.resolve){e.resolve=t.resolve,this.el.resolveFill.style.width=Math.min(100,t.resolve)+"%";const n=t.resolve>=100;this.el.resolveKey.classList.toggle("ready",n),this.el.resolveKey.textContent=n?"E · IAI READY":"E · IAI",this.el.btnSpecial.classList.toggle("ready",n)}if(e.score!==t.score&&(e.score=t.score,this.el.score.textContent=String(Math.floor(t.score)).padStart(6,"0").replace(/\B(?=(\d{3})+(?!\d))/g,",")),e.combo!==t.combo||e.mult!==t.mult){const n=t.combo>(e.combo||0);e.combo=t.combo,e.mult=t.mult,this.el.combo.textContent=t.combo,this.el.mult.textContent="×"+t.mult.toFixed(1),this.el.comboBlock.classList.toggle("active",t.combo>=2),n&&this.popCombo()}if(e.foes!==t.foes&&(e.foes=t.foes,this.el.foes.textContent=String(t.foes).padStart(2,"0")),e.wave!==t.waveLabel&&(e.wave=t.waveLabel,this.el.waveGlyph.textContent=t.waveGlyph,this.el.waveLabel.textContent=t.waveLabel,this.el.waveName.textContent=t.waveName),(e.bossHp!==t.bossHp||e.bossOn!==t.bossOn)&&(e.bossHp=t.bossHp,e.bossOn=t.bossOn,this.el.bossBar.classList.toggle("hidden",!t.bossOn),t.bossOn)){const n=Math.max(0,t.bossHp/t.bossMax*100);this.el.bossFill.style.width=n+"%",this.el.bossChip.style.width=n+"%",this.el.bossPct.textContent=Math.ceil(n)+"%"}}showEnd({win:t,score:e,kills:n,maxCombo:i,time:r,rank:a}){kt("end-eyebrow").textContent=t?"THE DUSK RELENTS":"THE ASH CLAIMS ANOTHER",kt("end-kanji").textContent=t?"勝":"敗",kt("end-title").textContent=t?"VICTORY":"FALLEN",kt("end-subtitle").textContent=t?"The Ashen Shogun falls. Dawn breaks, at last, over the Kurogane Pass.":"Your blade slips from your hand. But the crimson gate still waits for a ronin with nothing left to lose.",kt("end-rank").textContent=a,kt("stat-score").textContent=Math.floor(e).toLocaleString("en-US"),kt("stat-kills").textContent=n,kt("stat-combo").textContent=i;const o=Math.floor(r/60),l=Math.floor(r%60);kt("stat-time").textContent=`${o}:${String(l).padStart(2,"0")}`,this.setEndMode(t),this.showScreen("end")}resetFloats(){for(const t of this.floats)t.el.remove();this.floats.length=0,this.el.fx.innerHTML="",this.hurtVal=0,this.flashVal=0,this.cache={},this.lastCombo=0}tick(t,e,n,i){this.bannerTimer>0&&(this.bannerTimer-=t,this.bannerTimer<=0&&this.el.banner.classList.remove("show")),this.announceTimer>0&&(this.announceTimer-=t,this.announceTimer<=0&&this.el.announce.classList.remove("show")),this.hintsTimer>0&&(this.hintsTimer-=t,this.hintsTimer<=0&&this.el.hints.classList.add("fade")),this.hurtVal>0&&(this.hurtVal=Math.max(0,this.hurtVal-t*1.35),this.el.hurt.style.opacity=this.hurtVal.toFixed(3)),this.flashVal>0&&(this.flashVal=Math.max(0,this.flashVal-t*3.6),this.el.flash.style.opacity=this.flashVal.toFixed(3));for(let r=this.floats.length-1;r>=0;r--){const a=this.floats[r];a.t+=t;const o=a.t/a.life;if(o>=1){a.el.remove(),this.floats.splice(r,1);continue}const l=a.pos.clone().project(e),c=(l.x*.5+.5)*n+a.drift*o,h=(-l.y*.5+.5)*i-26-54*o,u=(o<.16?.7+o/.16*.45:1.15-(o-.16)*.25)*a.scale,f=o<.7?1:1-(o-.7)/.3;a.el.style.opacity=f.toFixed(3),a.el.style.transform=`translate3d(${c.toFixed(1)}px, ${h.toFixed(1)}px, 0) translate(-50%, -50%) scale(${u.toFixed(3)})`,l.z>1&&(a.el.style.opacity="0")}}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const io="170",uh=0,Uo=1,fh=2,so=1,oc=2,Rn=3,qn=0,Ve=1,Se=2,Pn=0,Xn=1,ze=2,No=3,Fo=4,dh=5,ii=100,ph=101,mh=102,gh=103,vh=104,_h=200,xh=201,Mh=202,yh=203,fa=204,da=205,Sh=206,wh=207,bh=208,Th=209,Eh=210,Ah=211,Rh=212,Ch=213,Ph=214,pa=0,ma=1,ga=2,Bi=3,va=4,_a=5,xa=6,Ma=7,lc=0,Lh=1,Dh=2,Yn=0,cc=1,hc=2,uc=3,ro=4,Ih=5,fc=6,dc=7,pc=300,ki=301,Hi=302,ya=303,Sa=304,Mr=306,Gi=1e3,ri=1001,wa=1002,je=1003,Uh=1004,Ps=1005,dn=1006,Er=1007,ai=1008,Dn=1009,mc=1010,gc=1011,xs=1012,ao=1013,ci=1014,pn=1015,mn=1016,oo=1017,lo=1018,Vi=1020,vc=35902,_c=1021,xc=1022,hn=1023,Mc=1024,yc=1025,Oi=1026,Wi=1027,co=1028,ho=1029,Sc=1030,uo=1031,fo=1033,lr=33776,cr=33777,hr=33778,ur=33779,ba=35840,Ta=35841,Ea=35842,Aa=35843,Ra=36196,Ca=37492,Pa=37496,La=37808,Da=37809,Ia=37810,Ua=37811,Na=37812,Fa=37813,Oa=37814,za=37815,Ba=37816,ka=37817,Ha=37818,Ga=37819,Va=37820,Wa=37821,fr=36492,Xa=36494,Ya=36495,wc=36283,qa=36284,Za=36285,Ka=36286,Nh=3200,Fh=3201,bc=0,Oh=1,Vn="",Le="srgb",qi="srgb-linear",yr="linear",oe="srgb",mi=7680,Oo=519,zh=512,Bh=513,kh=514,Tc=515,Hh=516,Gh=517,Vh=518,Wh=519,$a=35044,oi=35048,zo="300 es",Cn=2e3,mr=2001;class Zi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Bo=1234567;const ps=Math.PI/180,Ms=180/Math.PI;function gn(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[s&255]+Ne[s>>8&255]+Ne[s>>16&255]+Ne[s>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function De(s,t,e){return Math.max(t,Math.min(e,s))}function po(s,t){return(s%t+t)%t}function Xh(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Yh(s,t,e){return s!==t?(e-s)/(t-s):0}function ms(s,t,e){return(1-e)*s+e*t}function qh(s,t,e,n){return ms(s,t,1-Math.exp(-e*n))}function Zh(s,t=1){return t-Math.abs(po(s,t*2)-t)}function Kh(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function $h(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Jh(s,t){return s+Math.floor(Math.random()*(t-s+1))}function jh(s,t){return s+Math.random()*(t-s)}function Qh(s){return s*(.5-Math.random())}function tu(s){s!==void 0&&(Bo=s);let t=Bo+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function eu(s){return s*ps}function nu(s){return s*Ms}function iu(s){return(s&s-1)===0&&s!==0}function su(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function ru(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function au(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),f=a((t-n)/2),d=r((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*f,o*c);break;case"YZY":s.set(l*f,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*f,o*h,o*c);break;case"XZX":s.set(o*h,l*m,l*d,o*c);break;case"YXY":s.set(l*d,o*h,l*m,o*c);break;case"ZYZ":s.set(l*m,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function cn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function le(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const ou={DEG2RAD:ps,RAD2DEG:Ms,generateUUID:gn,clamp:De,euclideanModulo:po,mapLinear:Xh,inverseLerp:Yh,lerp:ms,damp:qh,pingpong:Zh,smoothstep:Kh,smootherstep:$h,randInt:Jh,randFloat:jh,randFloatSpread:Qh,seededRandom:tu,degToRad:eu,radToDeg:nu,isPowerOfTwo:iu,ceilPowerOfTwo:su,floorPowerOfTwo:ru,setQuaternionFromProperEuler:au,normalize:le,denormalize:cn};class Q{constructor(t=0,e=0){Q.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(De(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Wt{constructor(t,e,n,i,r,a,o,l,c){Wt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],m=n[8],v=i[0],g=i[3],p=i[6],b=i[1],S=i[4],x=i[7],D=i[2],C=i[5],A=i[8];return r[0]=a*v+o*b+l*D,r[3]=a*g+o*S+l*C,r[6]=a*p+o*x+l*A,r[1]=c*v+h*b+u*D,r[4]=c*g+h*S+u*C,r[7]=c*p+h*x+u*A,r[2]=f*v+d*b+m*D,r[5]=f*g+d*S+m*C,r[8]=f*p+d*x+m*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,d=c*r-a*l,m=e*u+n*f+i*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/m;return t[0]=u*v,t[1]=(i*c-h*n)*v,t[2]=(o*n-i*a)*v,t[3]=f*v,t[4]=(h*e-i*l)*v,t[5]=(i*r-o*e)*v,t[6]=d*v,t[7]=(n*l-c*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Ar.makeScale(t,e)),this}rotate(t){return this.premultiply(Ar.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ar.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ar=new Wt;function Ec(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function gr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function lu(){const s=gr("canvas");return s.style.display="block",s}const ko={};function fs(s){s in ko||(ko[s]=!0,console.warn(s))}function cu(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function hu(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function uu(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Jt={enabled:!0,workingColorSpace:qi,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===oe&&(s.r=Ln(s.r),s.g=Ln(s.g),s.b=Ln(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===oe&&(s.r=zi(s.r),s.g=zi(s.g),s.b=zi(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Vn?yr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function Ln(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function zi(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}const Ho=[.64,.33,.3,.6,.15,.06],Go=[.2126,.7152,.0722],Vo=[.3127,.329],Wo=new Wt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Xo=new Wt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Jt.define({[qi]:{primaries:Ho,whitePoint:Vo,transfer:yr,toXYZ:Wo,fromXYZ:Xo,luminanceCoefficients:Go,workingColorSpaceConfig:{unpackColorSpace:Le},outputColorSpaceConfig:{drawingBufferColorSpace:Le}},[Le]:{primaries:Ho,whitePoint:Vo,transfer:oe,toXYZ:Wo,fromXYZ:Xo,luminanceCoefficients:Go,outputColorSpaceConfig:{drawingBufferColorSpace:Le}}});let gi;class fu{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{gi===void 0&&(gi=gr("canvas")),gi.width=t.width,gi.height=t.height;const n=gi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=gi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=gr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Ln(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ln(e[n]/255)*255):e[n]=Ln(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let du=0;class Ac{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:du++}),this.uuid=gn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Rr(i[a].image)):r.push(Rr(i[a]))}else r=Rr(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function Rr(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?fu.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let pu=0;class Be extends Zi{constructor(t=Be.DEFAULT_IMAGE,e=Be.DEFAULT_MAPPING,n=ri,i=ri,r=dn,a=ai,o=hn,l=Dn,c=Be.DEFAULT_ANISOTROPY,h=Vn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:pu++}),this.uuid=gn(),this.name="",this.source=new Ac(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Q(0,0),this.repeat=new Q(1,1),this.center=new Q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==pc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Gi:t.x=t.x-Math.floor(t.x);break;case ri:t.x=t.x<0?0:1;break;case wa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Gi:t.y=t.y-Math.floor(t.y);break;case ri:t.y=t.y<0?0:1;break;case wa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Be.DEFAULT_IMAGE=null;Be.DEFAULT_MAPPING=pc;Be.DEFAULT_ANISOTROPY=1;class he{constructor(t=0,e=0,n=0,i=1){he.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],m=l[9],v=l[2],g=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(c+1)/2,x=(d+1)/2,D=(p+1)/2,C=(h+f)/4,A=(u+v)/4,L=(m+g)/4;return S>x&&S>D?S<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(S),i=C/n,r=A/n):x>D?x<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(x),n=C/i,r=L/i):D<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(D),n=A/r,i=L/r),this.set(n,i,r,e),this}let b=Math.sqrt((g-m)*(g-m)+(u-v)*(u-v)+(f-h)*(f-h));return Math.abs(b)<.001&&(b=1),this.x=(g-m)/b,this.y=(u-v)/b,this.z=(f-h)/b,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class mu extends Zi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new he(0,0,t,e),this.scissorTest=!1,this.viewport=new he(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:dn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Be(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Ac(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class nn extends mu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Rc extends Be{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=je,this.minFilter=je,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class gu extends Be{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=je,this.minFilter=je,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Es{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3];const f=r[a+0],d=r[a+1],m=r[a+2],v=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=v;return}if(u!==v||l!==f||c!==d||h!==m){let g=1-o;const p=l*f+c*d+h*m+u*v,b=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){const D=Math.sqrt(S),C=Math.atan2(D,p*b);g=Math.sin(g*C)/D,o=Math.sin(o*C)/D}const x=o*b;if(l=l*g+f*x,c=c*g+d*x,h=h*g+m*x,u=u*g+v*x,g===1-o){const D=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=D,c*=D,h*=D,u*=D}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],f=r[a+1],d=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*d-c*f,t[e+1]=l*m+h*f+c*u-o*d,t[e+2]=c*m+h*d+o*f-l*u,t[e+3]=h*m-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),f=l(n/2),d=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u+f*d*m;break;case"YZX":this._x=f*h*u+c*d*m,this._y=c*d*u+f*h*m,this._z=c*h*m-f*d*u,this._w=c*h*u-f*d*m;break;case"XZY":this._x=f*h*u-c*d*m,this._y=c*d*u-f*h*m,this._z=c*h*m+f*d*u,this._w=c*h*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(a-i)*d}else if(n>o&&n>u){const d=2*Math.sqrt(1+n-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+c)/d}else if(o>u){const d=2*Math.sqrt(1+o-n-u);this._w=(r-c)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(l+h)/d}else{const d=2*Math.sqrt(1+u-n-o);this._w=(a-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(De(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const d=1-e;return this._w=d*a+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class P{constructor(t=0,e=0,n=0){P.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Yo.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Yo.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Cr.copy(this).projectOnVector(t),this.sub(Cr)}reflect(t){return this.sub(Cr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(De(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Cr=new P,Yo=new Es;class fi{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(an.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(an.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=an.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,an):an.fromBufferAttribute(r,a),an.applyMatrix4(t.matrixWorld),this.expandByPoint(an);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ls.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ls.copy(n.boundingBox)),Ls.applyMatrix4(t.matrixWorld),this.union(Ls)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,an),an.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ts),Ds.subVectors(this.max,ts),vi.subVectors(t.a,ts),_i.subVectors(t.b,ts),xi.subVectors(t.c,ts),Fn.subVectors(_i,vi),On.subVectors(xi,_i),Kn.subVectors(vi,xi);let e=[0,-Fn.z,Fn.y,0,-On.z,On.y,0,-Kn.z,Kn.y,Fn.z,0,-Fn.x,On.z,0,-On.x,Kn.z,0,-Kn.x,-Fn.y,Fn.x,0,-On.y,On.x,0,-Kn.y,Kn.x,0];return!Pr(e,vi,_i,xi,Ds)||(e=[1,0,0,0,1,0,0,0,1],!Pr(e,vi,_i,xi,Ds))?!1:(Is.crossVectors(Fn,On),e=[Is.x,Is.y,Is.z],Pr(e,vi,_i,xi,Ds))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,an).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(an).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Sn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Sn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Sn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Sn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Sn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Sn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Sn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Sn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Sn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Sn=[new P,new P,new P,new P,new P,new P,new P,new P],an=new P,Ls=new fi,vi=new P,_i=new P,xi=new P,Fn=new P,On=new P,Kn=new P,ts=new P,Ds=new P,Is=new P,$n=new P;function Pr(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){$n.fromArray(s,r);const o=i.x*Math.abs($n.x)+i.y*Math.abs($n.y)+i.z*Math.abs($n.z),l=t.dot($n),c=e.dot($n),h=n.dot($n);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const vu=new fi,es=new P,Lr=new P;class Ki{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):vu.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;es.subVectors(t,this.center);const e=es.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(es,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Lr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(es.copy(t.center).add(Lr)),this.expandByPoint(es.copy(t.center).sub(Lr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const wn=new P,Dr=new P,Us=new P,zn=new P,Ir=new P,Ns=new P,Ur=new P;class Cc{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,wn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=wn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(wn.copy(this.origin).addScaledVector(this.direction,e),wn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Dr.copy(t).add(e).multiplyScalar(.5),Us.copy(e).sub(t).normalize(),zn.copy(this.origin).sub(Dr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Us),o=zn.dot(this.direction),l=-zn.dot(Us),c=zn.lengthSq(),h=Math.abs(1-a*a);let u,f,d,m;if(h>0)if(u=a*l-o,f=a*o-l,m=r*h,u>=0)if(f>=-m)if(f<=m){const v=1/h;u*=v,f*=v,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-m?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=m?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Dr).addScaledVector(Us,f),d}intersectSphere(t,e){wn.subVectors(t.center,this.origin);const n=wn.dot(this.direction),i=wn.dot(wn)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,i=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,i=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,wn)!==null}intersectTriangle(t,e,n,i,r){Ir.subVectors(e,t),Ns.subVectors(n,t),Ur.crossVectors(Ir,Ns);let a=this.direction.dot(Ur),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;zn.subVectors(this.origin,t);const l=o*this.direction.dot(Ns.crossVectors(zn,Ns));if(l<0)return null;const c=o*this.direction.dot(Ir.cross(zn));if(c<0||l+c>a)return null;const h=-o*zn.dot(Ur);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,r,a,o,l,c,h,u,f,d,m,v,g){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,f,d,m,v,g)}set(t,e,n,i,r,a,o,l,c,h,u,f,d,m,v,g){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=m,p[11]=v,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Mi.setFromMatrixColumn(t,0).length(),r=1/Mi.setFromMatrixColumn(t,1).length(),a=1/Mi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=a*h,d=a*u,m=o*h,v=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+m*c,e[5]=f-v*c,e[9]=-o*l,e[2]=v-f*c,e[6]=m+d*c,e[10]=a*l}else if(t.order==="YXZ"){const f=l*h,d=l*u,m=c*h,v=c*u;e[0]=f+v*o,e[4]=m*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-m,e[6]=v+f*o,e[10]=a*l}else if(t.order==="ZXY"){const f=l*h,d=l*u,m=c*h,v=c*u;e[0]=f-v*o,e[4]=-a*u,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*h,e[9]=v-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const f=a*h,d=a*u,m=o*h,v=o*u;e[0]=l*h,e[4]=m*c-d,e[8]=f*c+v,e[1]=l*u,e[5]=v*c+f,e[9]=d*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const f=a*l,d=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=v-f*u,e[8]=m*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+m,e[10]=f-v*u}else if(t.order==="XZY"){const f=a*l,d=a*c,m=o*l,v=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+v,e[5]=a*h,e[9]=d*u-m,e[2]=m*u-d,e[6]=o*h,e[10]=v*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(_u,t,xu)}lookAt(t,e,n){const i=this.elements;return Ze.subVectors(t,e),Ze.lengthSq()===0&&(Ze.z=1),Ze.normalize(),Bn.crossVectors(n,Ze),Bn.lengthSq()===0&&(Math.abs(n.z)===1?Ze.x+=1e-4:Ze.z+=1e-4,Ze.normalize(),Bn.crossVectors(n,Ze)),Bn.normalize(),Fs.crossVectors(Ze,Bn),i[0]=Bn.x,i[4]=Fs.x,i[8]=Ze.x,i[1]=Bn.y,i[5]=Fs.y,i[9]=Ze.y,i[2]=Bn.z,i[6]=Fs.z,i[10]=Ze.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],m=n[2],v=n[6],g=n[10],p=n[14],b=n[3],S=n[7],x=n[11],D=n[15],C=i[0],A=i[4],L=i[8],M=i[12],_=i[1],E=i[5],F=i[9],z=i[13],W=i[2],Z=i[6],V=i[10],J=i[14],H=i[3],ct=i[7],gt=i[11],St=i[15];return r[0]=a*C+o*_+l*W+c*H,r[4]=a*A+o*E+l*Z+c*ct,r[8]=a*L+o*F+l*V+c*gt,r[12]=a*M+o*z+l*J+c*St,r[1]=h*C+u*_+f*W+d*H,r[5]=h*A+u*E+f*Z+d*ct,r[9]=h*L+u*F+f*V+d*gt,r[13]=h*M+u*z+f*J+d*St,r[2]=m*C+v*_+g*W+p*H,r[6]=m*A+v*E+g*Z+p*ct,r[10]=m*L+v*F+g*V+p*gt,r[14]=m*M+v*z+g*J+p*St,r[3]=b*C+S*_+x*W+D*H,r[7]=b*A+S*E+x*Z+D*ct,r[11]=b*L+S*F+x*V+D*gt,r[15]=b*M+S*z+x*J+D*St,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],m=t[3],v=t[7],g=t[11],p=t[15];return m*(+r*l*u-i*c*u-r*o*f+n*c*f+i*o*d-n*l*d)+v*(+e*l*d-e*c*f+r*a*f-i*a*d+i*c*h-r*l*h)+g*(+e*c*u-e*o*d-r*a*u+n*a*d+r*o*h-n*c*h)+p*(-i*o*h-e*l*u+e*o*f+i*a*u-n*a*f+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],m=t[12],v=t[13],g=t[14],p=t[15],b=u*g*c-v*f*c+v*l*d-o*g*d-u*l*p+o*f*p,S=m*f*c-h*g*c-m*l*d+a*g*d+h*l*p-a*f*p,x=h*v*c-m*u*c+m*o*d-a*v*d-h*o*p+a*u*p,D=m*u*l-h*v*l-m*o*f+a*v*f+h*o*g-a*u*g,C=e*b+n*S+i*x+r*D;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/C;return t[0]=b*A,t[1]=(v*f*r-u*g*r-v*i*d+n*g*d+u*i*p-n*f*p)*A,t[2]=(o*g*r-v*l*r+v*i*c-n*g*c-o*i*p+n*l*p)*A,t[3]=(u*l*r-o*f*r-u*i*c+n*f*c+o*i*d-n*l*d)*A,t[4]=S*A,t[5]=(h*g*r-m*f*r+m*i*d-e*g*d-h*i*p+e*f*p)*A,t[6]=(m*l*r-a*g*r-m*i*c+e*g*c+a*i*p-e*l*p)*A,t[7]=(a*f*r-h*l*r+h*i*c-e*f*c-a*i*d+e*l*d)*A,t[8]=x*A,t[9]=(m*u*r-h*v*r-m*n*d+e*v*d+h*n*p-e*u*p)*A,t[10]=(a*v*r-m*o*r+m*n*c-e*v*c-a*n*p+e*o*p)*A,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*d-e*o*d)*A,t[12]=D*A,t[13]=(h*v*i-m*u*i+m*n*f-e*v*f-h*n*g+e*u*g)*A,t[14]=(m*o*i-a*v*i-m*n*l+e*v*l+a*n*g-e*o*g)*A,t[15]=(a*u*i-h*o*i+h*n*l-e*u*l-a*n*f+e*o*f)*A,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,d=r*h,m=r*u,v=a*h,g=a*u,p=o*u,b=l*c,S=l*h,x=l*u,D=n.x,C=n.y,A=n.z;return i[0]=(1-(v+p))*D,i[1]=(d+x)*D,i[2]=(m-S)*D,i[3]=0,i[4]=(d-x)*C,i[5]=(1-(f+p))*C,i[6]=(g+b)*C,i[7]=0,i[8]=(m+S)*A,i[9]=(g-b)*A,i[10]=(1-(f+v))*A,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=Mi.set(i[0],i[1],i[2]).length();const a=Mi.set(i[4],i[5],i[6]).length(),o=Mi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],on.copy(this);const c=1/r,h=1/a,u=1/o;return on.elements[0]*=c,on.elements[1]*=c,on.elements[2]*=c,on.elements[4]*=h,on.elements[5]*=h,on.elements[6]*=h,on.elements[8]*=u,on.elements[9]*=u,on.elements[10]*=u,e.setFromRotationMatrix(on),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=Cn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),f=(n+i)/(n-i);let d,m;if(o===Cn)d=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(o===mr)d=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=m,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Cn){const l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(a-r),f=(e+t)*c,d=(n+i)*h;let m,v;if(o===Cn)m=(a+r)*u,v=-2*u;else if(o===mr)m=r*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=v,l[14]=-m,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Mi=new P,on=new se,_u=new P(0,0,0),xu=new P(1,1,1),Bn=new P,Fs=new P,Ze=new P,qo=new se,Zo=new Es;class _n{constructor(t=0,e=0,n=0,i=_n.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(De(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-De(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(De(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-De(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(De(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-De(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return qo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(qo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Zo.setFromEuler(this),this.setFromQuaternion(Zo,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}_n.DEFAULT_ORDER="XYZ";class Pc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Mu=0;const Ko=new P,yi=new Es,bn=new se,Os=new P,ns=new P,yu=new P,Su=new Es,$o=new P(1,0,0),Jo=new P(0,1,0),jo=new P(0,0,1),Qo={type:"added"},wu={type:"removed"},Si={type:"childadded",child:null},Nr={type:"childremoved",child:null};class xe extends Zi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=gn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=xe.DEFAULT_UP.clone();const t=new P,e=new _n,n=new Es,i=new P(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new Wt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=xe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=xe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Pc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return yi.setFromAxisAngle(t,e),this.quaternion.multiply(yi),this}rotateOnWorldAxis(t,e){return yi.setFromAxisAngle(t,e),this.quaternion.premultiply(yi),this}rotateX(t){return this.rotateOnAxis($o,t)}rotateY(t){return this.rotateOnAxis(Jo,t)}rotateZ(t){return this.rotateOnAxis(jo,t)}translateOnAxis(t,e){return Ko.copy(t).applyQuaternion(this.quaternion),this.position.add(Ko.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis($o,t)}translateY(t){return this.translateOnAxis(Jo,t)}translateZ(t){return this.translateOnAxis(jo,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(bn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Os.copy(t):Os.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bn.lookAt(ns,Os,this.up):bn.lookAt(Os,ns,this.up),this.quaternion.setFromRotationMatrix(bn),i&&(bn.extractRotation(i.matrixWorld),yi.setFromRotationMatrix(bn),this.quaternion.premultiply(yi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Qo),Si.child=t,this.dispatchEvent(Si),Si.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wu),Nr.child=t,this.dispatchEvent(Nr),Nr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),bn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),bn.multiply(t.parent.matrixWorld)),t.applyMatrix4(bn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Qo),Si.child=t,this.dispatchEvent(Si),Si.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ns,t,yu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ns,Su,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}xe.DEFAULT_UP=new P(0,1,0);xe.DEFAULT_MATRIX_AUTO_UPDATE=!0;xe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const ln=new P,Tn=new P,Fr=new P,En=new P,wi=new P,bi=new P,tl=new P,Or=new P,zr=new P,Br=new P,kr=new he,Hr=new he,Gr=new he;class en{constructor(t=new P,e=new P,n=new P){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ln.subVectors(t,e),i.cross(ln);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){ln.subVectors(i,e),Tn.subVectors(n,e),Fr.subVectors(t,e);const a=ln.dot(ln),o=ln.dot(Tn),l=ln.dot(Fr),c=Tn.dot(Tn),h=Tn.dot(Fr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const f=1/u,d=(c*l-o*h)*f,m=(a*h-o*l)*f;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,En)===null?!1:En.x>=0&&En.y>=0&&En.x+En.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,En)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,En.x),l.addScaledVector(a,En.y),l.addScaledVector(o,En.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return kr.setScalar(0),Hr.setScalar(0),Gr.setScalar(0),kr.fromBufferAttribute(t,e),Hr.fromBufferAttribute(t,n),Gr.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(kr,r.x),a.addScaledVector(Hr,r.y),a.addScaledVector(Gr,r.z),a}static isFrontFacing(t,e,n,i){return ln.subVectors(n,e),Tn.subVectors(t,e),ln.cross(Tn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ln.subVectors(this.c,this.b),Tn.subVectors(this.a,this.b),ln.cross(Tn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return en.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return en.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return en.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return en.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return en.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;wi.subVectors(i,n),bi.subVectors(r,n),Or.subVectors(t,n);const l=wi.dot(Or),c=bi.dot(Or);if(l<=0&&c<=0)return e.copy(n);zr.subVectors(t,i);const h=wi.dot(zr),u=bi.dot(zr);if(h>=0&&u<=h)return e.copy(i);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(wi,a);Br.subVectors(t,r);const d=wi.dot(Br),m=bi.dot(Br);if(m>=0&&d<=m)return e.copy(r);const v=d*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(bi,o);const g=h*m-d*u;if(g<=0&&u-h>=0&&d-m>=0)return tl.subVectors(r,i),o=(u-h)/(u-h+(d-m)),e.copy(i).addScaledVector(tl,o);const p=1/(g+v+f);return a=v*p,o=f*p,e.copy(n).addScaledVector(wi,a).addScaledVector(bi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Lc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},kn={h:0,s:0,l:0},zs={h:0,s:0,l:0};function Vr(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class It{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Jt.workingColorSpace){if(t=po(t,1),e=De(e,0,1),n=De(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Vr(a,r,t+1/3),this.g=Vr(a,r,t),this.b=Vr(a,r,t-1/3)}return Jt.toWorkingColorSpace(this,i),this}setStyle(t,e=Le){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Le){const n=Lc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ln(t.r),this.g=Ln(t.g),this.b=Ln(t.b),this}copyLinearToSRGB(t){return this.r=zi(t.r),this.g=zi(t.g),this.b=zi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Le){return Jt.fromWorkingColorSpace(Fe.copy(this),t),Math.round(De(Fe.r*255,0,255))*65536+Math.round(De(Fe.g*255,0,255))*256+Math.round(De(Fe.b*255,0,255))}getHexString(t=Le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.fromWorkingColorSpace(Fe.copy(this),e);const n=Fe.r,i=Fe.g,r=Fe.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Jt.workingColorSpace){return Jt.fromWorkingColorSpace(Fe.copy(this),e),t.r=Fe.r,t.g=Fe.g,t.b=Fe.b,t}getStyle(t=Le){Jt.fromWorkingColorSpace(Fe.copy(this),t);const e=Fe.r,n=Fe.g,i=Fe.b;return t!==Le?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(kn),this.setHSL(kn.h+t,kn.s+e,kn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(kn),t.getHSL(zs);const n=ms(kn.h,zs.h,e),i=ms(kn.s,zs.s,e),r=ms(kn.l,zs.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Fe=new It;It.NAMES=Lc;let bu=0;class di extends Zi{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:bu++}),this.uuid=gn(),this.name="",this.blending=Xn,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=fa,this.blendDst=da,this.blendEquation=ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new It(0,0,0),this.blendAlpha=0,this.depthFunc=Bi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Oo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mi,this.stencilZFail=mi,this.stencilZPass=mi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Xn&&(n.blending=this.blending),this.side!==qn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==fa&&(n.blendSrc=this.blendSrc),this.blendDst!==da&&(n.blendDst=this.blendDst),this.blendEquation!==ii&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Bi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Oo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==mi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==mi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==mi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ie extends di{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.combine=lc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const we=new P,Bs=new Q;class ge{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=$a,this.updateRanges=[],this.gpuType=pn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Bs.fromBufferAttribute(this,e),Bs.applyMatrix3(t),this.setXY(e,Bs.x,Bs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=cn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=le(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=cn(e,this.array)),e}setX(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=cn(e,this.array)),e}setY(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=cn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=cn(e,this.array)),e}setW(t,e){return this.normalized&&(e=le(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=le(e,this.array),n=le(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array),r=le(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==$a&&(t.usage=this.usage),t}}class Dc extends ge{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Ic extends ge{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ce extends ge{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Tu=0;const tn=new se,Wr=new xe,Ti=new P,Ke=new fi,is=new fi,Ce=new P;class Me extends Zi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Tu++}),this.uuid=gn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ec(t)?Ic:Dc)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Wt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return tn.makeRotationFromQuaternion(t),this.applyMatrix4(tn),this}rotateX(t){return tn.makeRotationX(t),this.applyMatrix4(tn),this}rotateY(t){return tn.makeRotationY(t),this.applyMatrix4(tn),this}rotateZ(t){return tn.makeRotationZ(t),this.applyMatrix4(tn),this}translate(t,e,n){return tn.makeTranslation(t,e,n),this.applyMatrix4(tn),this}scale(t,e,n){return tn.makeScale(t,e,n),this.applyMatrix4(tn),this}lookAt(t){return Wr.lookAt(t),Wr.updateMatrix(),this.applyMatrix4(Wr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ti).negate(),this.translate(Ti.x,Ti.y,Ti.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ce(n,3))}else{for(let n=0,i=e.count;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];Ke.setFromBufferAttribute(r),this.morphTargetsRelative?(Ce.addVectors(this.boundingBox.min,Ke.min),this.boundingBox.expandByPoint(Ce),Ce.addVectors(this.boundingBox.max,Ke.max),this.boundingBox.expandByPoint(Ce)):(this.boundingBox.expandByPoint(Ke.min),this.boundingBox.expandByPoint(Ke.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ki);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){const n=this.boundingSphere.center;if(Ke.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];is.setFromBufferAttribute(o),this.morphTargetsRelative?(Ce.addVectors(Ke.min,is.min),Ke.expandByPoint(Ce),Ce.addVectors(Ke.max,is.max),Ke.expandByPoint(Ce)):(Ke.expandByPoint(is.min),Ke.expandByPoint(is.max))}Ke.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ce.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ce));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ce.fromBufferAttribute(o,c),l&&(Ti.fromBufferAttribute(t,c),Ce.add(Ti)),i=Math.max(i,n.distanceToSquared(Ce))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ge(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let L=0;L<n.count;L++)o[L]=new P,l[L]=new P;const c=new P,h=new P,u=new P,f=new Q,d=new Q,m=new Q,v=new P,g=new P;function p(L,M,_){c.fromBufferAttribute(n,L),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,_),f.fromBufferAttribute(r,L),d.fromBufferAttribute(r,M),m.fromBufferAttribute(r,_),h.sub(c),u.sub(c),d.sub(f),m.sub(f);const E=1/(d.x*m.y-m.x*d.y);isFinite(E)&&(v.copy(h).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(E),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(E),o[L].add(v),o[M].add(v),o[_].add(v),l[L].add(g),l[M].add(g),l[_].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let L=0,M=b.length;L<M;++L){const _=b[L],E=_.start,F=_.count;for(let z=E,W=E+F;z<W;z+=3)p(t.getX(z+0),t.getX(z+1),t.getX(z+2))}const S=new P,x=new P,D=new P,C=new P;function A(L){D.fromBufferAttribute(i,L),C.copy(D);const M=o[L];S.copy(M),S.sub(D.multiplyScalar(D.dot(M))).normalize(),x.crossVectors(C,M);const E=x.dot(l[L])<0?-1:1;a.setXYZW(L,S.x,S.y,S.z,E)}for(let L=0,M=b.length;L<M;++L){const _=b[L],E=_.start,F=_.count;for(let z=E,W=E+F;z<W;z+=3)A(t.getX(z+0)),A(t.getX(z+1)),A(t.getX(z+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ge(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const i=new P,r=new P,a=new P,o=new P,l=new P,c=new P,h=new P,u=new P;if(t)for(let f=0,d=t.count;f<d;f+=3){const m=t.getX(f+0),v=t.getX(f+1),g=t.getX(f+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,v),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(v,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ce.fromBufferAttribute(t,e),Ce.normalize(),t.setXYZ(e,Ce.x,Ce.y,Ce.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h);let d=0,m=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?d=l[v]*o.data.stride+o.offset:d=l[v]*h;for(let p=0;p<h;p++)f[m++]=c[d++]}return new ge(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Me,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const f=c[h],d=t(f,n);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const el=new se,Jn=new Cc,ks=new Ki,nl=new P,Hs=new P,Gs=new P,Vs=new P,Xr=new P,Ws=new P,il=new P,Xs=new P;class te extends xe{constructor(t=new Me,e=new Ie){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Ws.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(Xr.fromBufferAttribute(u,t),a?Ws.addScaledVector(Xr,h):Ws.addScaledVector(Xr.sub(e),h))}e.add(Ws)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ks.copy(n.boundingSphere),ks.applyMatrix4(r),Jn.copy(t.ray).recast(t.near),!(ks.containsPoint(Jn.origin)===!1&&(Jn.intersectSphere(ks,nl)===null||Jn.origin.distanceToSquared(nl)>(t.far-t.near)**2))&&(el.copy(r).invert(),Jn.copy(t.ray).applyMatrix4(el),!(n.boundingBox!==null&&Jn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Jn)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){const g=f[m],p=a[g.materialIndex],b=Math.max(g.start,d.start),S=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let x=b,D=S;x<D;x+=3){const C=o.getX(x),A=o.getX(x+1),L=o.getX(x+2);i=Ys(this,p,t,n,c,h,u,C,A,L),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const m=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let g=m,p=v;g<p;g+=3){const b=o.getX(g),S=o.getX(g+1),x=o.getX(g+2);i=Ys(this,a,t,n,c,h,u,b,S,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){const g=f[m],p=a[g.materialIndex],b=Math.max(g.start,d.start),S=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let x=b,D=S;x<D;x+=3){const C=x,A=x+1,L=x+2;i=Ys(this,p,t,n,c,h,u,C,A,L),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{const m=Math.max(0,d.start),v=Math.min(l.count,d.start+d.count);for(let g=m,p=v;g<p;g+=3){const b=g,S=g+1,x=g+2;i=Ys(this,a,t,n,c,h,u,b,S,x),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}}function Eu(s,t,e,n,i,r,a,o){let l;if(t.side===Ve?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===qn,o),l===null)return null;Xs.copy(o),Xs.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Xs);return c<e.near||c>e.far?null:{distance:c,point:Xs.clone(),object:s}}function Ys(s,t,e,n,i,r,a,o,l,c){s.getVertexPosition(o,Hs),s.getVertexPosition(l,Gs),s.getVertexPosition(c,Vs);const h=Eu(s,t,e,n,Hs,Gs,Vs,il);if(h){const u=new P;en.getBarycoord(il,Hs,Gs,Vs,u),i&&(h.uv=en.getInterpolatedAttribute(i,o,l,c,u,new Q)),r&&(h.uv1=en.getInterpolatedAttribute(r,o,l,c,u,new Q)),a&&(h.normal=en.getInterpolatedAttribute(a,o,l,c,u,new P),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:l,c,normal:new P,materialIndex:0};en.getNormal(Hs,Gs,Vs,f.normal),h.face=f,h.barycoord=u}return h}class wt extends Me{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let f=0,d=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ce(c,3)),this.setAttribute("normal",new ce(h,3)),this.setAttribute("uv",new ce(u,2));function m(v,g,p,b,S,x,D,C,A,L,M){const _=x/A,E=D/L,F=x/2,z=D/2,W=C/2,Z=A+1,V=L+1;let J=0,H=0;const ct=new P;for(let gt=0;gt<V;gt++){const St=gt*E-z;for(let Ht=0;Ht<Z;Ht++){const ee=Ht*_-F;ct[v]=ee*b,ct[g]=St*S,ct[p]=W,c.push(ct.x,ct.y,ct.z),ct[v]=0,ct[g]=0,ct[p]=C>0?1:-1,h.push(ct.x,ct.y,ct.z),u.push(Ht/A),u.push(1-gt/L),J+=1}}for(let gt=0;gt<L;gt++)for(let St=0;St<A;St++){const Ht=f+St+Z*gt,ee=f+St+Z*(gt+1),q=f+(St+1)+Z*(gt+1),st=f+(St+1)+Z*gt;l.push(Ht,ee,st),l.push(ee,q,st),H+=6}o.addGroup(d,H,M),d+=H,f+=J}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new wt(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Xi(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Ge(s){const t={};for(let e=0;e<s.length;e++){const n=Xi(s[e]);for(const i in n)t[i]=n[i]}return t}function Au(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Uc(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Jt.workingColorSpace}const ys={clone:Xi,merge:Ge};var Ru=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ee extends di{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ru,this.fragmentShader=Cu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Xi(t.uniforms),this.uniformsGroups=Au(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Nc extends xe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=Cn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Hn=new P,sl=new Q,rl=new Q;class $e extends Nc{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ms*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ps*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ms*2*Math.atan(Math.tan(ps*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Hn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Hn.x,Hn.y).multiplyScalar(-t/Hn.z),Hn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Hn.x,Hn.y).multiplyScalar(-t/Hn.z)}getViewSize(t,e){return this.getViewBounds(t,sl,rl),e.subVectors(rl,sl)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ps*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Ei=-90,Ai=1;class Pu extends xe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new $e(Ei,Ai,t,e);i.layers=this.layers,this.add(i);const r=new $e(Ei,Ai,t,e);r.layers=this.layers,this.add(r);const a=new $e(Ei,Ai,t,e);a.layers=this.layers,this.add(a);const o=new $e(Ei,Ai,t,e);o.layers=this.layers,this.add(o);const l=new $e(Ei,Ai,t,e);l.layers=this.layers,this.add(l);const c=new $e(Ei,Ai,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===Cn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===mr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class Fc extends Be{constructor(t,e,n,i,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:ki,super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Lu extends nn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Fc(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:dn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new wt(5,5,5),r=new Ee({name:"CubemapFromEquirect",uniforms:Xi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ve,blending:Pn});r.uniforms.tEquirect.value=e;const a=new te(i,r),o=e.minFilter;return e.minFilter===ai&&(e.minFilter=dn),new Pu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}const Yr=new P,Du=new P,Iu=new Wt;class ei{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Yr.subVectors(n,e).cross(Du.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Yr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Iu.getNormalMatrix(t),i=this.coplanarPoint(Yr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const jn=new Ki,qs=new P;class mo{constructor(t=new ei,e=new ei,n=new ei,i=new ei,r=new ei,a=new ei){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Cn){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],l=i[3],c=i[4],h=i[5],u=i[6],f=i[7],d=i[8],m=i[9],v=i[10],g=i[11],p=i[12],b=i[13],S=i[14],x=i[15];if(n[0].setComponents(l-r,f-c,g-d,x-p).normalize(),n[1].setComponents(l+r,f+c,g+d,x+p).normalize(),n[2].setComponents(l+a,f+h,g+m,x+b).normalize(),n[3].setComponents(l-a,f-h,g-m,x-b).normalize(),n[4].setComponents(l-o,f-u,g-v,x-S).normalize(),e===Cn)n[5].setComponents(l+o,f+u,g+v,x+S).normalize();else if(e===mr)n[5].setComponents(o,u,v,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),jn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),jn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(jn)}intersectsSprite(t){return jn.center.set(0,0,0),jn.radius=.7071067811865476,jn.applyMatrix4(t.matrixWorld),this.intersectsSphere(jn)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(qs.x=i.normal.x>0?t.max.x:t.min.x,qs.y=i.normal.y>0?t.max.y:t.min.y,qs.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(qs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Oc(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Uu(s){const t=new WeakMap;function e(o,l){const c=o.array,h=o.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),o.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,o),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){const m=u[f],v=u[d];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++f,u[f]=v)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){const v=u[d];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=t.get(o);l&&(s.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:i,remove:r,update:a}}class ke extends Me{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,f=e/l,d=[],m=[],v=[],g=[];for(let p=0;p<h;p++){const b=p*f-a;for(let S=0;S<c;S++){const x=S*u-r;m.push(x,-b,0),v.push(0,0,1),g.push(S/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let b=0;b<o;b++){const S=b+c*p,x=b+c*(p+1),D=b+1+c*(p+1),C=b+1+c*p;d.push(S,x,C),d.push(x,D,C)}this.setIndex(d),this.setAttribute("position",new ce(m,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ke(t.width,t.height,t.widthSegments,t.heightSegments)}}var Nu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ou=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ku=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Hu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Gu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Vu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Wu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Xu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Zu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Ku=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,$u=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ju=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ju=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,tf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ef=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,nf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,sf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,rf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,af=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,of=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,lf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,cf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,uf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ff="gl_FragColor = linearToOutputTexel( gl_FragColor );",df=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,pf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,mf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,gf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,vf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_f=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,xf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Mf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,yf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Sf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,wf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,bf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Tf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ef=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Af=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Rf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Cf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Pf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Lf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Df=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,If=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Uf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Nf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Ff=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Of=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,zf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Bf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Gf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Wf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Xf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Yf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,qf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Zf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Kf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,$f=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,jf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,td=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ed=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,id=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,sd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,rd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ad=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,od=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ld=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,ud=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,fd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,pd=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,md=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,gd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,_d=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,xd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Md=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Sd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,wd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,bd=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Td=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ed=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ad=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Rd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Cd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Pd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ld=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Dd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Id=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ud=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Nd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Fd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Od=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Gd=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Vd=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Wd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Xd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Yd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qd=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Zd=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Kd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,$d=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jd=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jd=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,tp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ep=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,np=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ip=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ap=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,op=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,hp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,up=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,dp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,pp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Yt={alphahash_fragment:Nu,alphahash_pars_fragment:Fu,alphamap_fragment:Ou,alphamap_pars_fragment:zu,alphatest_fragment:Bu,alphatest_pars_fragment:ku,aomap_fragment:Hu,aomap_pars_fragment:Gu,batching_pars_vertex:Vu,batching_vertex:Wu,begin_vertex:Xu,beginnormal_vertex:Yu,bsdfs:qu,iridescence_fragment:Zu,bumpmap_pars_fragment:Ku,clipping_planes_fragment:$u,clipping_planes_pars_fragment:Ju,clipping_planes_pars_vertex:ju,clipping_planes_vertex:Qu,color_fragment:tf,color_pars_fragment:ef,color_pars_vertex:nf,color_vertex:sf,common:rf,cube_uv_reflection_fragment:af,defaultnormal_vertex:of,displacementmap_pars_vertex:lf,displacementmap_vertex:cf,emissivemap_fragment:hf,emissivemap_pars_fragment:uf,colorspace_fragment:ff,colorspace_pars_fragment:df,envmap_fragment:pf,envmap_common_pars_fragment:mf,envmap_pars_fragment:gf,envmap_pars_vertex:vf,envmap_physical_pars_fragment:Rf,envmap_vertex:_f,fog_vertex:xf,fog_pars_vertex:Mf,fog_fragment:yf,fog_pars_fragment:Sf,gradientmap_pars_fragment:wf,lightmap_pars_fragment:bf,lights_lambert_fragment:Tf,lights_lambert_pars_fragment:Ef,lights_pars_begin:Af,lights_toon_fragment:Cf,lights_toon_pars_fragment:Pf,lights_phong_fragment:Lf,lights_phong_pars_fragment:Df,lights_physical_fragment:If,lights_physical_pars_fragment:Uf,lights_fragment_begin:Nf,lights_fragment_maps:Ff,lights_fragment_end:Of,logdepthbuf_fragment:zf,logdepthbuf_pars_fragment:Bf,logdepthbuf_pars_vertex:kf,logdepthbuf_vertex:Hf,map_fragment:Gf,map_pars_fragment:Vf,map_particle_fragment:Wf,map_particle_pars_fragment:Xf,metalnessmap_fragment:Yf,metalnessmap_pars_fragment:qf,morphinstance_vertex:Zf,morphcolor_vertex:Kf,morphnormal_vertex:$f,morphtarget_pars_vertex:Jf,morphtarget_vertex:jf,normal_fragment_begin:Qf,normal_fragment_maps:td,normal_pars_fragment:ed,normal_pars_vertex:nd,normal_vertex:id,normalmap_pars_fragment:sd,clearcoat_normal_fragment_begin:rd,clearcoat_normal_fragment_maps:ad,clearcoat_pars_fragment:od,iridescence_pars_fragment:ld,opaque_fragment:cd,packing:hd,premultiplied_alpha_fragment:ud,project_vertex:fd,dithering_fragment:dd,dithering_pars_fragment:pd,roughnessmap_fragment:md,roughnessmap_pars_fragment:gd,shadowmap_pars_fragment:vd,shadowmap_pars_vertex:_d,shadowmap_vertex:xd,shadowmask_pars_fragment:Md,skinbase_vertex:yd,skinning_pars_vertex:Sd,skinning_vertex:wd,skinnormal_vertex:bd,specularmap_fragment:Td,specularmap_pars_fragment:Ed,tonemapping_fragment:Ad,tonemapping_pars_fragment:Rd,transmission_fragment:Cd,transmission_pars_fragment:Pd,uv_pars_fragment:Ld,uv_pars_vertex:Dd,uv_vertex:Id,worldpos_vertex:Ud,background_vert:Nd,background_frag:Fd,backgroundCube_vert:Od,backgroundCube_frag:zd,cube_vert:Bd,cube_frag:kd,depth_vert:Hd,depth_frag:Gd,distanceRGBA_vert:Vd,distanceRGBA_frag:Wd,equirect_vert:Xd,equirect_frag:Yd,linedashed_vert:qd,linedashed_frag:Zd,meshbasic_vert:Kd,meshbasic_frag:$d,meshlambert_vert:Jd,meshlambert_frag:jd,meshmatcap_vert:Qd,meshmatcap_frag:tp,meshnormal_vert:ep,meshnormal_frag:np,meshphong_vert:ip,meshphong_frag:sp,meshphysical_vert:rp,meshphysical_frag:ap,meshtoon_vert:op,meshtoon_frag:lp,points_vert:cp,points_frag:hp,shadow_vert:up,shadow_frag:fp,sprite_vert:dp,sprite_frag:pp},ht={common:{diffuse:{value:new It(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},envMapRotation:{value:new Wt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new Q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new It(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new It(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new It(16777215)},opacity:{value:1},center:{value:new Q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},fn={basic:{uniforms:Ge([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:Ge([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new It(0)}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:Ge([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new It(0)},specular:{value:new It(1118481)},shininess:{value:30}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:Ge([ht.common,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.roughnessmap,ht.metalnessmap,ht.fog,ht.lights,{emissive:{value:new It(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:Ge([ht.common,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.gradientmap,ht.fog,ht.lights,{emissive:{value:new It(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:Ge([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:Ge([ht.points,ht.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:Ge([ht.common,ht.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:Ge([ht.common,ht.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:Ge([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:Ge([ht.sprite,ht.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Wt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distanceRGBA:{uniforms:Ge([ht.common,ht.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distanceRGBA_vert,fragmentShader:Yt.distanceRGBA_frag},shadow:{uniforms:Ge([ht.lights,ht.fog,{color:{value:new It(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};fn.physical={uniforms:Ge([fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new Q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new It(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new Q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new It(0)},specularColor:{value:new It(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new Q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};const Zs={r:0,b:0,g:0},Qn=new _n,mp=new se;function gp(s,t,e,n,i,r,a){const o=new It(0);let l=r===!0?0:1,c,h,u=null,f=0,d=null;function m(b){let S=b.isScene===!0?b.background:null;return S&&S.isTexture&&(S=(b.backgroundBlurriness>0?e:t).get(S)),S}function v(b){let S=!1;const x=m(b);x===null?p(o,l):x&&x.isColor&&(p(x,1),S=!0);const D=s.xr.getEnvironmentBlendMode();D==="additive"?n.buffers.color.setClear(0,0,0,1,a):D==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||S)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function g(b,S){const x=m(S);x&&(x.isCubeTexture||x.mapping===Mr)?(h===void 0&&(h=new te(new wt(1,1,1),new Ee({name:"BackgroundCubeMaterial",uniforms:Xi(fn.backgroundCube.uniforms),vertexShader:fn.backgroundCube.vertexShader,fragmentShader:fn.backgroundCube.fragmentShader,side:Ve,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(D,C,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Qn.copy(S.backgroundRotation),Qn.x*=-1,Qn.y*=-1,Qn.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(Qn.y*=-1,Qn.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(mp.makeRotationFromEuler(Qn)),h.material.toneMapped=Jt.getTransfer(x.colorSpace)!==oe,(u!==x||f!==x.version||d!==s.toneMapping)&&(h.material.needsUpdate=!0,u=x,f=x.version,d=s.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new te(new ke(2,2),new Ee({name:"BackgroundMaterial",uniforms:Xi(fn.background.uniforms),vertexShader:fn.background.vertexShader,fragmentShader:fn.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=Jt.getTransfer(x.colorSpace)!==oe,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||f!==x.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,u=x,f=x.version,d=s.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function p(b,S){b.getRGB(Zs,Uc(s)),n.buffers.color.setClear(Zs.r,Zs.g,Zs.b,S,a)}return{getClearColor:function(){return o},setClearColor:function(b,S=1){o.set(b),l=S,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(b){l=b,p(o,l)},render:v,addToRenderList:g}}function vp(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null);let r=i,a=!1;function o(_,E,F,z,W){let Z=!1;const V=u(z,F,E);r!==V&&(r=V,c(r.object)),Z=d(_,z,F,W),Z&&m(_,z,F,W),W!==null&&t.update(W,s.ELEMENT_ARRAY_BUFFER),(Z||a)&&(a=!1,x(_,E,F,z),W!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function l(){return s.createVertexArray()}function c(_){return s.bindVertexArray(_)}function h(_){return s.deleteVertexArray(_)}function u(_,E,F){const z=F.wireframe===!0;let W=n[_.id];W===void 0&&(W={},n[_.id]=W);let Z=W[E.id];Z===void 0&&(Z={},W[E.id]=Z);let V=Z[z];return V===void 0&&(V=f(l()),Z[z]=V),V}function f(_){const E=[],F=[],z=[];for(let W=0;W<e;W++)E[W]=0,F[W]=0,z[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:E,enabledAttributes:F,attributeDivisors:z,object:_,attributes:{},index:null}}function d(_,E,F,z){const W=r.attributes,Z=E.attributes;let V=0;const J=F.getAttributes();for(const H in J)if(J[H].location>=0){const gt=W[H];let St=Z[H];if(St===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(St=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(St=_.instanceColor)),gt===void 0||gt.attribute!==St||St&&gt.data!==St.data)return!0;V++}return r.attributesNum!==V||r.index!==z}function m(_,E,F,z){const W={},Z=E.attributes;let V=0;const J=F.getAttributes();for(const H in J)if(J[H].location>=0){let gt=Z[H];gt===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(gt=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(gt=_.instanceColor));const St={};St.attribute=gt,gt&&gt.data&&(St.data=gt.data),W[H]=St,V++}r.attributes=W,r.attributesNum=V,r.index=z}function v(){const _=r.newAttributes;for(let E=0,F=_.length;E<F;E++)_[E]=0}function g(_){p(_,0)}function p(_,E){const F=r.newAttributes,z=r.enabledAttributes,W=r.attributeDivisors;F[_]=1,z[_]===0&&(s.enableVertexAttribArray(_),z[_]=1),W[_]!==E&&(s.vertexAttribDivisor(_,E),W[_]=E)}function b(){const _=r.newAttributes,E=r.enabledAttributes;for(let F=0,z=E.length;F<z;F++)E[F]!==_[F]&&(s.disableVertexAttribArray(F),E[F]=0)}function S(_,E,F,z,W,Z,V){V===!0?s.vertexAttribIPointer(_,E,F,W,Z):s.vertexAttribPointer(_,E,F,z,W,Z)}function x(_,E,F,z){v();const W=z.attributes,Z=F.getAttributes(),V=E.defaultAttributeValues;for(const J in Z){const H=Z[J];if(H.location>=0){let ct=W[J];if(ct===void 0&&(J==="instanceMatrix"&&_.instanceMatrix&&(ct=_.instanceMatrix),J==="instanceColor"&&_.instanceColor&&(ct=_.instanceColor)),ct!==void 0){const gt=ct.normalized,St=ct.itemSize,Ht=t.get(ct);if(Ht===void 0)continue;const ee=Ht.buffer,q=Ht.type,st=Ht.bytesPerElement,bt=q===s.INT||q===s.UNSIGNED_INT||ct.gpuType===ao;if(ct.isInterleavedBufferAttribute){const at=ct.data,Dt=at.stride,zt=ct.offset;if(at.isInstancedInterleavedBuffer){for(let Ft=0;Ft<H.locationSize;Ft++)p(H.location+Ft,at.meshPerAttribute);_.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Ft=0;Ft<H.locationSize;Ft++)g(H.location+Ft);s.bindBuffer(s.ARRAY_BUFFER,ee);for(let Ft=0;Ft<H.locationSize;Ft++)S(H.location+Ft,St/H.locationSize,q,gt,Dt*st,(zt+St/H.locationSize*Ft)*st,bt)}else{if(ct.isInstancedBufferAttribute){for(let at=0;at<H.locationSize;at++)p(H.location+at,ct.meshPerAttribute);_.isInstancedMesh!==!0&&z._maxInstanceCount===void 0&&(z._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let at=0;at<H.locationSize;at++)g(H.location+at);s.bindBuffer(s.ARRAY_BUFFER,ee);for(let at=0;at<H.locationSize;at++)S(H.location+at,St/H.locationSize,q,gt,St*st,St/H.locationSize*at*st,bt)}}else if(V!==void 0){const gt=V[J];if(gt!==void 0)switch(gt.length){case 2:s.vertexAttrib2fv(H.location,gt);break;case 3:s.vertexAttrib3fv(H.location,gt);break;case 4:s.vertexAttrib4fv(H.location,gt);break;default:s.vertexAttrib1fv(H.location,gt)}}}}b()}function D(){L();for(const _ in n){const E=n[_];for(const F in E){const z=E[F];for(const W in z)h(z[W].object),delete z[W];delete E[F]}delete n[_]}}function C(_){if(n[_.id]===void 0)return;const E=n[_.id];for(const F in E){const z=E[F];for(const W in z)h(z[W].object),delete z[W];delete E[F]}delete n[_.id]}function A(_){for(const E in n){const F=n[E];if(F[_.id]===void 0)continue;const z=F[_.id];for(const W in z)h(z[W].object),delete z[W];delete F[_.id]}}function L(){M(),a=!0,r!==i&&(r=i,c(r.object))}function M(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:L,resetDefaultState:M,dispose:D,releaseStatesOfGeometry:C,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:g,disableUnusedAttributes:b}}function _p(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function a(c,h,u){u!==0&&(s.drawArraysInstanced(n,c,h,u),e.update(h,n,u))}function o(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let m=0;m<u;m++)d+=h[m];e.update(d,n,1)}function l(c,h,u,f){if(u===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<c.length;m++)a(c[m],h[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let m=0;for(let v=0;v<u;v++)m+=h[v]*f[v];e.update(m,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function xp(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(A){return!(A!==hn&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const L=A===mn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Dn&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==pn&&!L)}function l(A){if(A==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),b=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),D=m>0,C=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:b,maxVaryings:S,maxFragmentUniforms:x,vertexTextures:D,maxSamples:C}}function Mp(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new ei,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const m=u.clippingPlanes,v=u.clipIntersection,g=u.clipShadows,p=s.get(u);if(!i||m===null||m.length===0||r&&!g)r?h(null):c();else{const b=r?0:n,S=b*4;let x=p.clippingState||null;l.value=x,x=h(m,f,S,d);for(let D=0;D!==S;++D)x[D]=e[D];p.clippingState=x,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,m){const v=u!==null?u.length:0;let g=null;if(v!==0){if(g=l.value,m!==!0||g===null){const p=d+v*4,b=f.matrixWorldInverse;o.getNormalMatrix(b),(g===null||g.length<p)&&(g=new Float32Array(p));for(let S=0,x=d;S!==v;++S,x+=4)a.copy(u[S]).applyMatrix4(b,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}function yp(s){let t=new WeakMap;function e(a,o){return o===ya?a.mapping=ki:o===Sa&&(a.mapping=Hi),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===ya||o===Sa)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Lu(l.height);return c.fromEquirectangularTexture(s,a),t.set(a,c),a.addEventListener("dispose",i),e(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class go extends Nc{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Ni=4,al=[.125,.215,.35,.446,.526,.582],si=20,qr=new go,ol=new It;let Zr=null,Kr=0,$r=0,Jr=!1;const ni=(1+Math.sqrt(5))/2,Ri=1/ni,ll=[new P(-ni,Ri,0),new P(ni,Ri,0),new P(-Ri,0,ni),new P(Ri,0,ni),new P(0,ni,-Ri),new P(0,ni,Ri),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)];class cl{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){Zr=this._renderer.getRenderTarget(),Kr=this._renderer.getActiveCubeFace(),$r=this._renderer.getActiveMipmapLevel(),Jr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ul(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Zr,Kr,$r),this._renderer.xr.enabled=Jr,t.scissorTest=!1,Ks(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ki||t.mapping===Hi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Zr=this._renderer.getRenderTarget(),Kr=this._renderer.getActiveCubeFace(),$r=this._renderer.getActiveMipmapLevel(),Jr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:dn,minFilter:dn,generateMipmaps:!1,type:mn,format:hn,colorSpace:qi,depthBuffer:!1},i=hl(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=hl(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Sp(r)),this._blurMaterial=wp(r,t,e)}return i}_compileMaterial(t){const e=new te(this._lodPlanes[0],t);this._renderer.compile(e,qr)}_sceneToCubeUV(t,e,n,i){const o=new $e(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(ol),h.toneMapping=Yn,h.autoClear=!1;const d=new Ie({name:"PMREM.Background",side:Ve,depthWrite:!1,depthTest:!1}),m=new te(new wt,d);let v=!1;const g=t.background;g?g.isColor&&(d.color.copy(g),t.background=null,v=!0):(d.color.copy(ol),v=!0);for(let p=0;p<6;p++){const b=p%3;b===0?(o.up.set(0,l[p],0),o.lookAt(c[p],0,0)):b===1?(o.up.set(0,0,l[p]),o.lookAt(0,c[p],0)):(o.up.set(0,l[p],0),o.lookAt(0,0,c[p]));const S=this._cubeSize;Ks(i,b*S,p>2?S:0,S,S),h.setRenderTarget(i),v&&h.render(m,o),h.render(t,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ki||t.mapping===Hi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=fl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ul());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new te(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Ks(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,qr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=ll[(i-r-1)%ll.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new te(this._lodPlanes[i],c),f=c.uniforms,d=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*si-1),v=r/m,g=isFinite(r)?1+Math.floor(h*v):si;g>si&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${si}`);const p=[];let b=0;for(let A=0;A<si;++A){const L=A/v,M=Math.exp(-L*L/2);p.push(M),A===0?b+=M:A<g&&(b+=2*M)}for(let A=0;A<p.length;A++)p[A]=p[A]/b;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:S}=this;f.dTheta.value=m,f.mipInt.value=S-n;const x=this._sizeLods[i],D=3*x*(i>S-Ni?i-S+Ni:0),C=4*(this._cubeSize-x);Ks(e,D,C,3*x,2*x),l.setRenderTarget(e),l.render(u,qr)}}function Sp(s){const t=[],e=[],n=[];let i=s;const r=s-Ni+1+al.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let l=1/o;a>s-Ni?l=al[a-s+Ni-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,m=6,v=3,g=2,p=1,b=new Float32Array(v*m*d),S=new Float32Array(g*m*d),x=new Float32Array(p*m*d);for(let C=0;C<d;C++){const A=C%3*2/3-1,L=C>2?0:-1,M=[A,L,0,A+2/3,L,0,A+2/3,L+1,0,A,L,0,A+2/3,L+1,0,A,L+1,0];b.set(M,v*m*C),S.set(f,g*m*C);const _=[C,C,C,C,C,C];x.set(_,p*m*C)}const D=new Me;D.setAttribute("position",new ge(b,v)),D.setAttribute("uv",new ge(S,g)),D.setAttribute("faceIndex",new ge(x,p)),t.push(D),i>Ni&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function hl(s,t,e){const n=new nn(s,t,e);return n.texture.mapping=Mr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ks(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function wp(s,t,e){const n=new Float32Array(si),i=new P(0,1,0);return new Ee({name:"SphericalGaussianBlur",defines:{n:si,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:vo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Pn,depthTest:!1,depthWrite:!1})}function ul(){return new Ee({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:vo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Pn,depthTest:!1,depthWrite:!1})}function fl(){return new Ee({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:vo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Pn,depthTest:!1,depthWrite:!1})}function vo(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function bp(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===ya||l===Sa,h=l===ki||l===Hi;if(c||h){let u=t.get(o);const f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new cl(s)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const d=o.image;return c&&d&&d.height>0||h&&d&&i(d)?(e===null&&(e=new cl(s)),u=c?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",r),u.texture):null}}}return o}function i(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function Tp(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&fs("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Ep(s,t,e,n){const i={},r=new WeakMap;function a(u){const f=u.target;f.index!==null&&t.remove(f.index);for(const m in f.attributes)t.remove(f.attributes[m]);for(const m in f.morphAttributes){const v=f.morphAttributes[m];for(let g=0,p=v.length;g<p;g++)t.remove(v[g])}f.removeEventListener("dispose",a),delete i[f.id];const d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return i[f.id]===!0||(f.addEventListener("dispose",a),i[f.id]=!0,e.memory.geometries++),f}function l(u){const f=u.attributes;for(const m in f)t.update(f[m],s.ARRAY_BUFFER);const d=u.morphAttributes;for(const m in d){const v=d[m];for(let g=0,p=v.length;g<p;g++)t.update(v[g],s.ARRAY_BUFFER)}}function c(u){const f=[],d=u.index,m=u.attributes.position;let v=0;if(d!==null){const b=d.array;v=d.version;for(let S=0,x=b.length;S<x;S+=3){const D=b[S+0],C=b[S+1],A=b[S+2];f.push(D,C,C,A,A,D)}}else if(m!==void 0){const b=m.array;v=m.version;for(let S=0,x=b.length/3-1;S<x;S+=3){const D=S+0,C=S+1,A=S+2;f.push(D,C,C,A,A,D)}}else return;const g=new(Ec(f)?Ic:Dc)(f,1);g.version=v;const p=r.get(u);p&&t.remove(p),r.set(u,g)}function h(u){const f=r.get(u);if(f){const d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function Ap(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,d){s.drawElements(n,d,r,f*a),e.update(d,n,1)}function c(f,d,m){m!==0&&(s.drawElementsInstanced(n,d,r,f*a,m),e.update(d,n,m))}function h(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,m);let g=0;for(let p=0;p<m;p++)g+=d[p];e.update(g,n,1)}function u(f,d,m,v){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<f.length;p++)c(f[p]/a,d[p],v[p]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,v,0,m);let p=0;for(let b=0;b<m;b++)p+=d[b]*v[b];e.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Rp(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Cp(s,t,e){const n=new WeakMap,i=new he;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let f=n.get(o);if(f===void 0||f.count!==u){let _=function(){L.dispose(),n.delete(o),o.removeEventListener("dispose",_)};var d=_;f!==void 0&&f.texture.dispose();const m=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],b=o.morphAttributes.normal||[],S=o.morphAttributes.color||[];let x=0;m===!0&&(x=1),v===!0&&(x=2),g===!0&&(x=3);let D=o.attributes.position.count*x,C=1;D>t.maxTextureSize&&(C=Math.ceil(D/t.maxTextureSize),D=t.maxTextureSize);const A=new Float32Array(D*C*4*u),L=new Rc(A,D,C,u);L.type=pn,L.needsUpdate=!0;const M=x*4;for(let E=0;E<u;E++){const F=p[E],z=b[E],W=S[E],Z=D*C*4*E;for(let V=0;V<F.count;V++){const J=V*M;m===!0&&(i.fromBufferAttribute(F,V),A[Z+J+0]=i.x,A[Z+J+1]=i.y,A[Z+J+2]=i.z,A[Z+J+3]=0),v===!0&&(i.fromBufferAttribute(z,V),A[Z+J+4]=i.x,A[Z+J+5]=i.y,A[Z+J+6]=i.z,A[Z+J+7]=0),g===!0&&(i.fromBufferAttribute(W,V),A[Z+J+8]=i.x,A[Z+J+9]=i.y,A[Z+J+10]=i.z,A[Z+J+11]=W.itemSize===4?i.w:1)}}f={count:u,texture:L,size:new Q(D,C)},n.set(o,f),o.addEventListener("dispose",_)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let m=0;for(let g=0;g<c.length;g++)m+=c[g];const v=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(s,"morphTargetBaseInfluence",v),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function Pp(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;i.get(f)!==c&&(f.update(),i.set(f,c))}return u}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}class zc extends Be{constructor(t,e,n,i,r,a,o,l,c,h=Oi){if(h!==Oi&&h!==Wi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Oi&&(n=ci),n===void 0&&h===Wi&&(n=Vi),super(null,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:je,this.minFilter=l!==void 0?l:je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Bc=new Be,dl=new zc(1,1),kc=new Rc,Hc=new gu,Gc=new Fc,pl=[],ml=[],gl=new Float32Array(16),vl=new Float32Array(9),_l=new Float32Array(4);function $i(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=pl[i];if(r===void 0&&(r=new Float32Array(i),pl[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Ae(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Re(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Sr(s,t){let e=ml[t];e===void 0&&(e=new Int32Array(t),ml[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Lp(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Dp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2fv(this.addr,t),Re(e,t)}}function Ip(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ae(e,t))return;s.uniform3fv(this.addr,t),Re(e,t)}}function Up(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4fv(this.addr,t),Re(e,t)}}function Np(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Re(e,t)}else{if(Ae(e,n))return;_l.set(n),s.uniformMatrix2fv(this.addr,!1,_l),Re(e,n)}}function Fp(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Re(e,t)}else{if(Ae(e,n))return;vl.set(n),s.uniformMatrix3fv(this.addr,!1,vl),Re(e,n)}}function Op(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Re(e,t)}else{if(Ae(e,n))return;gl.set(n),s.uniformMatrix4fv(this.addr,!1,gl),Re(e,n)}}function zp(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Bp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2iv(this.addr,t),Re(e,t)}}function kp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3iv(this.addr,t),Re(e,t)}}function Hp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4iv(this.addr,t),Re(e,t)}}function Gp(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Vp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2uiv(this.addr,t),Re(e,t)}}function Wp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3uiv(this.addr,t),Re(e,t)}}function Xp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4uiv(this.addr,t),Re(e,t)}}function Yp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(dl.compareFunction=Tc,r=dl):r=Bc,e.setTexture2D(t||r,i)}function qp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Hc,i)}function Zp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Gc,i)}function Kp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||kc,i)}function $p(s){switch(s){case 5126:return Lp;case 35664:return Dp;case 35665:return Ip;case 35666:return Up;case 35674:return Np;case 35675:return Fp;case 35676:return Op;case 5124:case 35670:return zp;case 35667:case 35671:return Bp;case 35668:case 35672:return kp;case 35669:case 35673:return Hp;case 5125:return Gp;case 36294:return Vp;case 36295:return Wp;case 36296:return Xp;case 35678:case 36198:case 36298:case 36306:case 35682:return Yp;case 35679:case 36299:case 36307:return qp;case 35680:case 36300:case 36308:case 36293:return Zp;case 36289:case 36303:case 36311:case 36292:return Kp}}function Jp(s,t){s.uniform1fv(this.addr,t)}function jp(s,t){const e=$i(t,this.size,2);s.uniform2fv(this.addr,e)}function Qp(s,t){const e=$i(t,this.size,3);s.uniform3fv(this.addr,e)}function t0(s,t){const e=$i(t,this.size,4);s.uniform4fv(this.addr,e)}function e0(s,t){const e=$i(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function n0(s,t){const e=$i(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function i0(s,t){const e=$i(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function s0(s,t){s.uniform1iv(this.addr,t)}function r0(s,t){s.uniform2iv(this.addr,t)}function a0(s,t){s.uniform3iv(this.addr,t)}function o0(s,t){s.uniform4iv(this.addr,t)}function l0(s,t){s.uniform1uiv(this.addr,t)}function c0(s,t){s.uniform2uiv(this.addr,t)}function h0(s,t){s.uniform3uiv(this.addr,t)}function u0(s,t){s.uniform4uiv(this.addr,t)}function f0(s,t,e){const n=this.cache,i=t.length,r=Sr(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||Bc,r[a])}function d0(s,t,e){const n=this.cache,i=t.length,r=Sr(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Hc,r[a])}function p0(s,t,e){const n=this.cache,i=t.length,r=Sr(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||Gc,r[a])}function m0(s,t,e){const n=this.cache,i=t.length,r=Sr(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Re(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||kc,r[a])}function g0(s){switch(s){case 5126:return Jp;case 35664:return jp;case 35665:return Qp;case 35666:return t0;case 35674:return e0;case 35675:return n0;case 35676:return i0;case 5124:case 35670:return s0;case 35667:case 35671:return r0;case 35668:case 35672:return a0;case 35669:case 35673:return o0;case 5125:return l0;case 36294:return c0;case 36295:return h0;case 36296:return u0;case 35678:case 36198:case 36298:case 36306:case 35682:return f0;case 35679:case 36299:case 36307:return d0;case 35680:case 36300:case 36308:case 36293:return p0;case 36289:case 36303:case 36311:case 36292:return m0}}class v0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=$p(e.type)}}class _0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=g0(e.type)}}class x0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const jr=/(\w+)(\])?(\[|\.)?/g;function xl(s,t){s.seq.push(t),s.map[t.id]=t}function M0(s,t,e){const n=s.name,i=n.length;for(jr.lastIndex=0;;){const r=jr.exec(n),a=jr.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){xl(e,c===void 0?new v0(o,s,t):new _0(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new x0(o),xl(e,u)),e=u}}}class dr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);M0(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function Ml(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const y0=37297;let S0=0;function w0(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const yl=new Wt;function b0(s){Jt._getMatrix(yl,Jt.workingColorSpace,s);const t=`mat3( ${yl.elements.map(e=>e.toFixed(4))} )`;switch(Jt.getTransfer(s)){case yr:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Sl(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+w0(s.getShaderSource(t),a)}else return i}function T0(s,t){const e=b0(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function E0(s,t){let e;switch(t){case cc:e="Linear";break;case hc:e="Reinhard";break;case uc:e="Cineon";break;case ro:e="ACESFilmic";break;case fc:e="AgX";break;case dc:e="Neutral";break;case Ih:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const $s=new P;function A0(){Jt.getLuminanceCoefficients($s);const s=$s.x.toFixed(4),t=$s.y.toFixed(4),e=$s.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function R0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ds).join(`
`)}function C0(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function P0(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function ds(s){return s!==""}function wl(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function bl(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const L0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ja(s){return s.replace(L0,I0)}const D0=new Map;function I0(s,t){let e=Yt[t];if(e===void 0){const n=D0.get(t);if(n!==void 0)e=Yt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ja(e)}const U0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Tl(s){return s.replace(U0,N0)}function N0(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function El(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function F0(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===so?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===oc?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Rn&&(t="SHADOWMAP_TYPE_VSM"),t}function O0(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case ki:case Hi:t="ENVMAP_TYPE_CUBE";break;case Mr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function z0(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Hi:t="ENVMAP_MODE_REFRACTION";break}return t}function B0(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case lc:t="ENVMAP_BLENDING_MULTIPLY";break;case Lh:t="ENVMAP_BLENDING_MIX";break;case Dh:t="ENVMAP_BLENDING_ADD";break}return t}function k0(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function H0(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=F0(e),c=O0(e),h=z0(e),u=B0(e),f=k0(e),d=R0(e),m=C0(r),v=i.createProgram();let g,p,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ds).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ds).join(`
`),p.length>0&&(p+=`
`)):(g=[El(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ds).join(`
`),p=[El(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Yn?"#define TONE_MAPPING":"",e.toneMapping!==Yn?Yt.tonemapping_pars_fragment:"",e.toneMapping!==Yn?E0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,T0("linearToOutputTexel",e.outputColorSpace),A0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ds).join(`
`)),a=Ja(a),a=wl(a,e),a=bl(a,e),o=Ja(o),o=wl(o,e),o=bl(o,e),a=Tl(a),o=Tl(o),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===zo?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===zo?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const S=b+g+a,x=b+p+o,D=Ml(i,i.VERTEX_SHADER,S),C=Ml(i,i.FRAGMENT_SHADER,x);i.attachShader(v,D),i.attachShader(v,C),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function A(E){if(s.debug.checkShaderErrors){const F=i.getProgramInfoLog(v).trim(),z=i.getShaderInfoLog(D).trim(),W=i.getShaderInfoLog(C).trim();let Z=!0,V=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(Z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,D,C);else{const J=Sl(i,D,"vertex"),H=Sl(i,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+F+`
`+J+`
`+H)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(z===""||W==="")&&(V=!1);V&&(E.diagnostics={runnable:Z,programLog:F,vertexShader:{log:z,prefix:g},fragmentShader:{log:W,prefix:p}})}i.deleteShader(D),i.deleteShader(C),L=new dr(i,v),M=P0(i,v)}let L;this.getUniforms=function(){return L===void 0&&A(this),L};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=i.getProgramParameter(v,y0)),_},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=S0++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=D,this.fragmentShader=C,this}let G0=0;class V0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new W0(t),e.set(t,n)),n}}class W0{constructor(t){this.id=G0++,this.code=t,this.usedTimes=0}}function X0(s,t,e,n,i,r,a){const o=new Pc,l=new V0,c=new Set,h=[],u=i.logarithmicDepthBuffer,f=i.vertexTextures;let d=i.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(M){return c.add(M),M===0?"uv":`uv${M}`}function g(M,_,E,F,z){const W=F.fog,Z=z.geometry,V=M.isMeshStandardMaterial?F.environment:null,J=(M.isMeshStandardMaterial?e:t).get(M.envMap||V),H=J&&J.mapping===Mr?J.image.height:null,ct=m[M.type];M.precision!==null&&(d=i.getMaxPrecision(M.precision),d!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",d,"instead."));const gt=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,St=gt!==void 0?gt.length:0;let Ht=0;Z.morphAttributes.position!==void 0&&(Ht=1),Z.morphAttributes.normal!==void 0&&(Ht=2),Z.morphAttributes.color!==void 0&&(Ht=3);let ee,q,st,bt;if(ct){const re=fn[ct];ee=re.vertexShader,q=re.fragmentShader}else ee=M.vertexShader,q=M.fragmentShader,l.update(M),st=l.getVertexShaderID(M),bt=l.getFragmentShaderID(M);const at=s.getRenderTarget(),Dt=s.state.buffers.depth.getReversed(),zt=z.isInstancedMesh===!0,Ft=z.isBatchedMesh===!0,jt=!!M.map,$=!!M.matcap,it=!!J,R=!!M.aoMap,Pt=!!M.lightMap,tt=!!M.bumpMap,xt=!!M.normalMap,ot=!!M.displacementMap,Ut=!!M.emissiveMap,vt=!!M.metalnessMap,T=!!M.roughnessMap,y=M.anisotropy>0,O=M.clearcoat>0,X=M.dispersion>0,j=M.iridescence>0,Y=M.sheen>0,Tt=M.transmission>0,ut=y&&!!M.anisotropyMap,_t=O&&!!M.clearcoatMap,qt=O&&!!M.clearcoatNormalMap,nt=O&&!!M.clearcoatRoughnessMap,Mt=j&&!!M.iridescenceMap,Nt=j&&!!M.iridescenceThicknessMap,Ot=Y&&!!M.sheenColorMap,yt=Y&&!!M.sheenRoughnessMap,Kt=!!M.specularMap,Xt=!!M.specularColorMap,fe=!!M.specularIntensityMap,I=Tt&&!!M.transmissionMap,ft=Tt&&!!M.thicknessMap,G=!!M.gradientMap,K=!!M.alphaMap,mt=M.alphaTest>0,dt=!!M.alphaHash,Gt=!!M.extensions;let _e=Yn;M.toneMapped&&(at===null||at.isXRRenderTarget===!0)&&(_e=s.toneMapping);const Ue={shaderID:ct,shaderType:M.type,shaderName:M.name,vertexShader:ee,fragmentShader:q,defines:M.defines,customVertexShaderID:st,customFragmentShaderID:bt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:d,batching:Ft,batchingColor:Ft&&z._colorsTexture!==null,instancing:zt,instancingColor:zt&&z.instanceColor!==null,instancingMorph:zt&&z.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:at===null?s.outputColorSpace:at.isXRRenderTarget===!0?at.texture.colorSpace:qi,alphaToCoverage:!!M.alphaToCoverage,map:jt,matcap:$,envMap:it,envMapMode:it&&J.mapping,envMapCubeUVHeight:H,aoMap:R,lightMap:Pt,bumpMap:tt,normalMap:xt,displacementMap:f&&ot,emissiveMap:Ut,normalMapObjectSpace:xt&&M.normalMapType===Oh,normalMapTangentSpace:xt&&M.normalMapType===bc,metalnessMap:vt,roughnessMap:T,anisotropy:y,anisotropyMap:ut,clearcoat:O,clearcoatMap:_t,clearcoatNormalMap:qt,clearcoatRoughnessMap:nt,dispersion:X,iridescence:j,iridescenceMap:Mt,iridescenceThicknessMap:Nt,sheen:Y,sheenColorMap:Ot,sheenRoughnessMap:yt,specularMap:Kt,specularColorMap:Xt,specularIntensityMap:fe,transmission:Tt,transmissionMap:I,thicknessMap:ft,gradientMap:G,opaque:M.transparent===!1&&M.blending===Xn&&M.alphaToCoverage===!1,alphaMap:K,alphaTest:mt,alphaHash:dt,combine:M.combine,mapUv:jt&&v(M.map.channel),aoMapUv:R&&v(M.aoMap.channel),lightMapUv:Pt&&v(M.lightMap.channel),bumpMapUv:tt&&v(M.bumpMap.channel),normalMapUv:xt&&v(M.normalMap.channel),displacementMapUv:ot&&v(M.displacementMap.channel),emissiveMapUv:Ut&&v(M.emissiveMap.channel),metalnessMapUv:vt&&v(M.metalnessMap.channel),roughnessMapUv:T&&v(M.roughnessMap.channel),anisotropyMapUv:ut&&v(M.anisotropyMap.channel),clearcoatMapUv:_t&&v(M.clearcoatMap.channel),clearcoatNormalMapUv:qt&&v(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&v(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Mt&&v(M.iridescenceMap.channel),iridescenceThicknessMapUv:Nt&&v(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ot&&v(M.sheenColorMap.channel),sheenRoughnessMapUv:yt&&v(M.sheenRoughnessMap.channel),specularMapUv:Kt&&v(M.specularMap.channel),specularColorMapUv:Xt&&v(M.specularColorMap.channel),specularIntensityMapUv:fe&&v(M.specularIntensityMap.channel),transmissionMapUv:I&&v(M.transmissionMap.channel),thicknessMapUv:ft&&v(M.thicknessMap.channel),alphaMapUv:K&&v(M.alphaMap.channel),vertexTangents:!!Z.attributes.tangent&&(xt||y),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!Z.attributes.uv&&(jt||K),fog:!!W,useFog:M.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Dt,skinning:z.isSkinnedMesh===!0,morphTargets:Z.morphAttributes.position!==void 0,morphNormals:Z.morphAttributes.normal!==void 0,morphColors:Z.morphAttributes.color!==void 0,morphTargetsCount:St,morphTextureStride:Ht,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&E.length>0,shadowMapType:s.shadowMap.type,toneMapping:_e,decodeVideoTexture:jt&&M.map.isVideoTexture===!0&&Jt.getTransfer(M.map.colorSpace)===oe,decodeVideoTextureEmissive:Ut&&M.emissiveMap.isVideoTexture===!0&&Jt.getTransfer(M.emissiveMap.colorSpace)===oe,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Se,flipSided:M.side===Ve,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Gt&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Gt&&M.extensions.multiDraw===!0||Ft)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Ue.vertexUv1s=c.has(1),Ue.vertexUv2s=c.has(2),Ue.vertexUv3s=c.has(3),c.clear(),Ue}function p(M){const _=[];if(M.shaderID?_.push(M.shaderID):(_.push(M.customVertexShaderID),_.push(M.customFragmentShaderID)),M.defines!==void 0)for(const E in M.defines)_.push(E),_.push(M.defines[E]);return M.isRawShaderMaterial===!1&&(b(_,M),S(_,M),_.push(s.outputColorSpace)),_.push(M.customProgramCacheKey),_.join()}function b(M,_){M.push(_.precision),M.push(_.outputColorSpace),M.push(_.envMapMode),M.push(_.envMapCubeUVHeight),M.push(_.mapUv),M.push(_.alphaMapUv),M.push(_.lightMapUv),M.push(_.aoMapUv),M.push(_.bumpMapUv),M.push(_.normalMapUv),M.push(_.displacementMapUv),M.push(_.emissiveMapUv),M.push(_.metalnessMapUv),M.push(_.roughnessMapUv),M.push(_.anisotropyMapUv),M.push(_.clearcoatMapUv),M.push(_.clearcoatNormalMapUv),M.push(_.clearcoatRoughnessMapUv),M.push(_.iridescenceMapUv),M.push(_.iridescenceThicknessMapUv),M.push(_.sheenColorMapUv),M.push(_.sheenRoughnessMapUv),M.push(_.specularMapUv),M.push(_.specularColorMapUv),M.push(_.specularIntensityMapUv),M.push(_.transmissionMapUv),M.push(_.thicknessMapUv),M.push(_.combine),M.push(_.fogExp2),M.push(_.sizeAttenuation),M.push(_.morphTargetsCount),M.push(_.morphAttributeCount),M.push(_.numDirLights),M.push(_.numPointLights),M.push(_.numSpotLights),M.push(_.numSpotLightMaps),M.push(_.numHemiLights),M.push(_.numRectAreaLights),M.push(_.numDirLightShadows),M.push(_.numPointLightShadows),M.push(_.numSpotLightShadows),M.push(_.numSpotLightShadowsWithMaps),M.push(_.numLightProbes),M.push(_.shadowMapType),M.push(_.toneMapping),M.push(_.numClippingPlanes),M.push(_.numClipIntersection),M.push(_.depthPacking)}function S(M,_){o.disableAll(),_.supportsVertexTextures&&o.enable(0),_.instancing&&o.enable(1),_.instancingColor&&o.enable(2),_.instancingMorph&&o.enable(3),_.matcap&&o.enable(4),_.envMap&&o.enable(5),_.normalMapObjectSpace&&o.enable(6),_.normalMapTangentSpace&&o.enable(7),_.clearcoat&&o.enable(8),_.iridescence&&o.enable(9),_.alphaTest&&o.enable(10),_.vertexColors&&o.enable(11),_.vertexAlphas&&o.enable(12),_.vertexUv1s&&o.enable(13),_.vertexUv2s&&o.enable(14),_.vertexUv3s&&o.enable(15),_.vertexTangents&&o.enable(16),_.anisotropy&&o.enable(17),_.alphaHash&&o.enable(18),_.batching&&o.enable(19),_.dispersion&&o.enable(20),_.batchingColor&&o.enable(21),M.push(o.mask),o.disableAll(),_.fog&&o.enable(0),_.useFog&&o.enable(1),_.flatShading&&o.enable(2),_.logarithmicDepthBuffer&&o.enable(3),_.reverseDepthBuffer&&o.enable(4),_.skinning&&o.enable(5),_.morphTargets&&o.enable(6),_.morphNormals&&o.enable(7),_.morphColors&&o.enable(8),_.premultipliedAlpha&&o.enable(9),_.shadowMapEnabled&&o.enable(10),_.doubleSided&&o.enable(11),_.flipSided&&o.enable(12),_.useDepthPacking&&o.enable(13),_.dithering&&o.enable(14),_.transmission&&o.enable(15),_.sheen&&o.enable(16),_.opaque&&o.enable(17),_.pointsUvs&&o.enable(18),_.decodeVideoTexture&&o.enable(19),_.decodeVideoTextureEmissive&&o.enable(20),_.alphaToCoverage&&o.enable(21),M.push(o.mask)}function x(M){const _=m[M.type];let E;if(_){const F=fn[_];E=ys.clone(F.uniforms)}else E=M.uniforms;return E}function D(M,_){let E;for(let F=0,z=h.length;F<z;F++){const W=h[F];if(W.cacheKey===_){E=W,++E.usedTimes;break}}return E===void 0&&(E=new H0(s,_,M,r),h.push(E)),E}function C(M){if(--M.usedTimes===0){const _=h.indexOf(M);h[_]=h[h.length-1],h.pop(),M.destroy()}}function A(M){l.remove(M)}function L(){l.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:x,acquireProgram:D,releaseProgram:C,releaseShaderCache:A,programs:h,dispose:L}}function Y0(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function q0(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Al(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Rl(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u,f,d,m,v,g){let p=s[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:m,renderOrder:u.renderOrder,z:v,group:g},s[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=v,p.group=g),t++,p}function o(u,f,d,m,v,g){const p=a(u,f,d,m,v,g);d.transmission>0?n.push(p):d.transparent===!0?i.push(p):e.push(p)}function l(u,f,d,m,v,g){const p=a(u,f,d,m,v,g);d.transmission>0?n.unshift(p):d.transparent===!0?i.unshift(p):e.unshift(p)}function c(u,f){e.length>1&&e.sort(u||q0),n.length>1&&n.sort(f||Al),i.length>1&&i.sort(f||Al)}function h(){for(let u=t,f=s.length;u<f;u++){const d=s[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:l,finish:h,sort:c}}function Z0(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new Rl,s.set(n,[a])):i>=r.length?(a=new Rl,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function K0(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new P,color:new It};break;case"SpotLight":e={position:new P,direction:new P,color:new It,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new It,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new It,groundColor:new It};break;case"RectAreaLight":e={color:new It,position:new P,halfWidth:new P,halfHeight:new P};break}return s[t.id]=e,e}}}function $0(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let J0=0;function j0(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Q0(s){const t=new K0,e=$0(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new P);const i=new P,r=new se,a=new se;function o(c){let h=0,u=0,f=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let d=0,m=0,v=0,g=0,p=0,b=0,S=0,x=0,D=0,C=0,A=0;c.sort(j0);for(let M=0,_=c.length;M<_;M++){const E=c[M],F=E.color,z=E.intensity,W=E.distance,Z=E.shadow&&E.shadow.map?E.shadow.map.texture:null;if(E.isAmbientLight)h+=F.r*z,u+=F.g*z,f+=F.b*z;else if(E.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(E.sh.coefficients[V],z);A++}else if(E.isDirectionalLight){const V=t.get(E);if(V.color.copy(E.color).multiplyScalar(E.intensity),E.castShadow){const J=E.shadow,H=e.get(E);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,n.directionalShadow[d]=H,n.directionalShadowMap[d]=Z,n.directionalShadowMatrix[d]=E.shadow.matrix,b++}n.directional[d]=V,d++}else if(E.isSpotLight){const V=t.get(E);V.position.setFromMatrixPosition(E.matrixWorld),V.color.copy(F).multiplyScalar(z),V.distance=W,V.coneCos=Math.cos(E.angle),V.penumbraCos=Math.cos(E.angle*(1-E.penumbra)),V.decay=E.decay,n.spot[v]=V;const J=E.shadow;if(E.map&&(n.spotLightMap[D]=E.map,D++,J.updateMatrices(E),E.castShadow&&C++),n.spotLightMatrix[v]=J.matrix,E.castShadow){const H=e.get(E);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,n.spotShadow[v]=H,n.spotShadowMap[v]=Z,x++}v++}else if(E.isRectAreaLight){const V=t.get(E);V.color.copy(F).multiplyScalar(z),V.halfWidth.set(E.width*.5,0,0),V.halfHeight.set(0,E.height*.5,0),n.rectArea[g]=V,g++}else if(E.isPointLight){const V=t.get(E);if(V.color.copy(E.color).multiplyScalar(E.intensity),V.distance=E.distance,V.decay=E.decay,E.castShadow){const J=E.shadow,H=e.get(E);H.shadowIntensity=J.intensity,H.shadowBias=J.bias,H.shadowNormalBias=J.normalBias,H.shadowRadius=J.radius,H.shadowMapSize=J.mapSize,H.shadowCameraNear=J.camera.near,H.shadowCameraFar=J.camera.far,n.pointShadow[m]=H,n.pointShadowMap[m]=Z,n.pointShadowMatrix[m]=E.shadow.matrix,S++}n.point[m]=V,m++}else if(E.isHemisphereLight){const V=t.get(E);V.skyColor.copy(E.color).multiplyScalar(z),V.groundColor.copy(E.groundColor).multiplyScalar(z),n.hemi[p]=V,p++}}g>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ht.LTC_FLOAT_1,n.rectAreaLTC2=ht.LTC_FLOAT_2):(n.rectAreaLTC1=ht.LTC_HALF_1,n.rectAreaLTC2=ht.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;const L=n.hash;(L.directionalLength!==d||L.pointLength!==m||L.spotLength!==v||L.rectAreaLength!==g||L.hemiLength!==p||L.numDirectionalShadows!==b||L.numPointShadows!==S||L.numSpotShadows!==x||L.numSpotMaps!==D||L.numLightProbes!==A)&&(n.directional.length=d,n.spot.length=v,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=x+D-C,n.spotLightMap.length=D,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=A,L.directionalLength=d,L.pointLength=m,L.spotLength=v,L.rectAreaLength=g,L.hemiLength=p,L.numDirectionalShadows=b,L.numPointShadows=S,L.numSpotShadows=x,L.numSpotMaps=D,L.numLightProbes=A,n.version=J0++)}function l(c,h){let u=0,f=0,d=0,m=0,v=0;const g=h.matrixWorldInverse;for(let p=0,b=c.length;p<b;p++){const S=c[p];if(S.isDirectionalLight){const x=n.directional[u];x.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),u++}else if(S.isSpotLight){const x=n.spot[d];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(S.matrixWorld),i.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(i),x.direction.transformDirection(g),d++}else if(S.isRectAreaLight){const x=n.rectArea[m];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),a.identity(),r.copy(S.matrixWorld),r.premultiply(g),a.extractRotation(r),x.halfWidth.set(S.width*.5,0,0),x.halfHeight.set(0,S.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),m++}else if(S.isPointLight){const x=n.point[f];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),f++}else if(S.isHemisphereLight){const x=n.hemi[v];x.direction.setFromMatrixPosition(S.matrixWorld),x.direction.transformDirection(g),v++}}}return{setup:o,setupView:l,state:n}}function Cl(s){const t=new Q0(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function tm(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new Cl(s),t.set(i,[o])):r>=a.length?(o=new Cl(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}class em extends di{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Nh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class nm extends di{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const im=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function rm(s,t,e){let n=new mo;const i=new Q,r=new Q,a=new he,o=new em({depthPacking:Fh}),l=new nm,c={},h=e.maxTextureSize,u={[qn]:Ve,[Ve]:qn,[Se]:Se},f=new Ee({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Q},radius:{value:4}},vertexShader:im,fragmentShader:sm}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const m=new Me;m.setAttribute("position",new ge(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new te(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=so;let p=this.type;this.render=function(C,A,L){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||C.length===0)return;const M=s.getRenderTarget(),_=s.getActiveCubeFace(),E=s.getActiveMipmapLevel(),F=s.state;F.setBlending(Pn),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const z=p!==Rn&&this.type===Rn,W=p===Rn&&this.type!==Rn;for(let Z=0,V=C.length;Z<V;Z++){const J=C[Z],H=J.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;i.copy(H.mapSize);const ct=H.getFrameExtents();if(i.multiply(ct),r.copy(H.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/ct.x),i.x=r.x*ct.x,H.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/ct.y),i.y=r.y*ct.y,H.mapSize.y=r.y)),H.map===null||z===!0||W===!0){const St=this.type!==Rn?{minFilter:je,magFilter:je}:{};H.map!==null&&H.map.dispose(),H.map=new nn(i.x,i.y,St),H.map.texture.name=J.name+".shadowMap",H.camera.updateProjectionMatrix()}s.setRenderTarget(H.map),s.clear();const gt=H.getViewportCount();for(let St=0;St<gt;St++){const Ht=H.getViewport(St);a.set(r.x*Ht.x,r.y*Ht.y,r.x*Ht.z,r.y*Ht.w),F.viewport(a),H.updateMatrices(J,St),n=H.getFrustum(),x(A,L,H.camera,J,this.type)}H.isPointLightShadow!==!0&&this.type===Rn&&b(H,L),H.needsUpdate=!1}p=this.type,g.needsUpdate=!1,s.setRenderTarget(M,_,E)};function b(C,A){const L=t.update(v);f.defines.VSM_SAMPLES!==C.blurSamples&&(f.defines.VSM_SAMPLES=C.blurSamples,d.defines.VSM_SAMPLES=C.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new nn(i.x,i.y)),f.uniforms.shadow_pass.value=C.map.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,s.setRenderTarget(C.mapPass),s.clear(),s.renderBufferDirect(A,null,L,f,v,null),d.uniforms.shadow_pass.value=C.mapPass.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,s.setRenderTarget(C.map),s.clear(),s.renderBufferDirect(A,null,L,d,v,null)}function S(C,A,L,M){let _=null;const E=L.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(E!==void 0)_=E;else if(_=L.isPointLight===!0?l:o,s.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const F=_.uuid,z=A.uuid;let W=c[F];W===void 0&&(W={},c[F]=W);let Z=W[z];Z===void 0&&(Z=_.clone(),W[z]=Z,A.addEventListener("dispose",D)),_=Z}if(_.visible=A.visible,_.wireframe=A.wireframe,M===Rn?_.side=A.shadowSide!==null?A.shadowSide:A.side:_.side=A.shadowSide!==null?A.shadowSide:u[A.side],_.alphaMap=A.alphaMap,_.alphaTest=A.alphaTest,_.map=A.map,_.clipShadows=A.clipShadows,_.clippingPlanes=A.clippingPlanes,_.clipIntersection=A.clipIntersection,_.displacementMap=A.displacementMap,_.displacementScale=A.displacementScale,_.displacementBias=A.displacementBias,_.wireframeLinewidth=A.wireframeLinewidth,_.linewidth=A.linewidth,L.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const F=s.properties.get(_);F.light=L}return _}function x(C,A,L,M,_){if(C.visible===!1)return;if(C.layers.test(A.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&_===Rn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,C.matrixWorld);const z=t.update(C),W=C.material;if(Array.isArray(W)){const Z=z.groups;for(let V=0,J=Z.length;V<J;V++){const H=Z[V],ct=W[H.materialIndex];if(ct&&ct.visible){const gt=S(C,ct,M,_);C.onBeforeShadow(s,C,A,L,z,gt,H),s.renderBufferDirect(L,null,z,gt,C,H),C.onAfterShadow(s,C,A,L,z,gt,H)}}}else if(W.visible){const Z=S(C,W,M,_);C.onBeforeShadow(s,C,A,L,z,Z,null),s.renderBufferDirect(L,null,z,Z,C,null),C.onAfterShadow(s,C,A,L,z,Z,null)}}const F=C.children;for(let z=0,W=F.length;z<W;z++)x(F[z],A,L,M,_)}function D(C){C.target.removeEventListener("dispose",D);for(const L in c){const M=c[L],_=C.target.uuid;_ in M&&(M[_].dispose(),delete M[_])}}}const am={[pa]:ma,[ga]:xa,[va]:Ma,[Bi]:_a,[ma]:pa,[xa]:ga,[Ma]:va,[_a]:Bi};function om(s,t){function e(){let I=!1;const ft=new he;let G=null;const K=new he(0,0,0,0);return{setMask:function(mt){G!==mt&&!I&&(s.colorMask(mt,mt,mt,mt),G=mt)},setLocked:function(mt){I=mt},setClear:function(mt,dt,Gt,_e,Ue){Ue===!0&&(mt*=_e,dt*=_e,Gt*=_e),ft.set(mt,dt,Gt,_e),K.equals(ft)===!1&&(s.clearColor(mt,dt,Gt,_e),K.copy(ft))},reset:function(){I=!1,G=null,K.set(-1,0,0,0)}}}function n(){let I=!1,ft=!1,G=null,K=null,mt=null;return{setReversed:function(dt){if(ft!==dt){const Gt=t.get("EXT_clip_control");ft?Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.ZERO_TO_ONE_EXT):Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.NEGATIVE_ONE_TO_ONE_EXT);const _e=mt;mt=null,this.setClear(_e)}ft=dt},getReversed:function(){return ft},setTest:function(dt){dt?at(s.DEPTH_TEST):Dt(s.DEPTH_TEST)},setMask:function(dt){G!==dt&&!I&&(s.depthMask(dt),G=dt)},setFunc:function(dt){if(ft&&(dt=am[dt]),K!==dt){switch(dt){case pa:s.depthFunc(s.NEVER);break;case ma:s.depthFunc(s.ALWAYS);break;case ga:s.depthFunc(s.LESS);break;case Bi:s.depthFunc(s.LEQUAL);break;case va:s.depthFunc(s.EQUAL);break;case _a:s.depthFunc(s.GEQUAL);break;case xa:s.depthFunc(s.GREATER);break;case Ma:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}K=dt}},setLocked:function(dt){I=dt},setClear:function(dt){mt!==dt&&(ft&&(dt=1-dt),s.clearDepth(dt),mt=dt)},reset:function(){I=!1,G=null,K=null,mt=null,ft=!1}}}function i(){let I=!1,ft=null,G=null,K=null,mt=null,dt=null,Gt=null,_e=null,Ue=null;return{setTest:function(re){I||(re?at(s.STENCIL_TEST):Dt(s.STENCIL_TEST))},setMask:function(re){ft!==re&&!I&&(s.stencilMask(re),ft=re)},setFunc:function(re,sn,Mn){(G!==re||K!==sn||mt!==Mn)&&(s.stencilFunc(re,sn,Mn),G=re,K=sn,mt=Mn)},setOp:function(re,sn,Mn){(dt!==re||Gt!==sn||_e!==Mn)&&(s.stencilOp(re,sn,Mn),dt=re,Gt=sn,_e=Mn)},setLocked:function(re){I=re},setClear:function(re){Ue!==re&&(s.clearStencil(re),Ue=re)},reset:function(){I=!1,ft=null,G=null,K=null,mt=null,dt=null,Gt=null,_e=null,Ue=null}}}const r=new e,a=new n,o=new i,l=new WeakMap,c=new WeakMap;let h={},u={},f=new WeakMap,d=[],m=null,v=!1,g=null,p=null,b=null,S=null,x=null,D=null,C=null,A=new It(0,0,0),L=0,M=!1,_=null,E=null,F=null,z=null,W=null;const Z=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let V=!1,J=0;const H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(H)[1]),V=J>=1):H.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),V=J>=2);let ct=null,gt={};const St=s.getParameter(s.SCISSOR_BOX),Ht=s.getParameter(s.VIEWPORT),ee=new he().fromArray(St),q=new he().fromArray(Ht);function st(I,ft,G,K){const mt=new Uint8Array(4),dt=s.createTexture();s.bindTexture(I,dt),s.texParameteri(I,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(I,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Gt=0;Gt<G;Gt++)I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY?s.texImage3D(ft,0,s.RGBA,1,1,K,0,s.RGBA,s.UNSIGNED_BYTE,mt):s.texImage2D(ft+Gt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,mt);return dt}const bt={};bt[s.TEXTURE_2D]=st(s.TEXTURE_2D,s.TEXTURE_2D,1),bt[s.TEXTURE_CUBE_MAP]=st(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),bt[s.TEXTURE_2D_ARRAY]=st(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),bt[s.TEXTURE_3D]=st(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),at(s.DEPTH_TEST),a.setFunc(Bi),tt(!1),xt(Uo),at(s.CULL_FACE),R(Pn);function at(I){h[I]!==!0&&(s.enable(I),h[I]=!0)}function Dt(I){h[I]!==!1&&(s.disable(I),h[I]=!1)}function zt(I,ft){return u[I]!==ft?(s.bindFramebuffer(I,ft),u[I]=ft,I===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ft),I===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ft),!0):!1}function Ft(I,ft){let G=d,K=!1;if(I){G=f.get(ft),G===void 0&&(G=[],f.set(ft,G));const mt=I.textures;if(G.length!==mt.length||G[0]!==s.COLOR_ATTACHMENT0){for(let dt=0,Gt=mt.length;dt<Gt;dt++)G[dt]=s.COLOR_ATTACHMENT0+dt;G.length=mt.length,K=!0}}else G[0]!==s.BACK&&(G[0]=s.BACK,K=!0);K&&s.drawBuffers(G)}function jt(I){return m!==I?(s.useProgram(I),m=I,!0):!1}const $={[ii]:s.FUNC_ADD,[ph]:s.FUNC_SUBTRACT,[mh]:s.FUNC_REVERSE_SUBTRACT};$[gh]=s.MIN,$[vh]=s.MAX;const it={[_h]:s.ZERO,[xh]:s.ONE,[Mh]:s.SRC_COLOR,[fa]:s.SRC_ALPHA,[Eh]:s.SRC_ALPHA_SATURATE,[bh]:s.DST_COLOR,[Sh]:s.DST_ALPHA,[yh]:s.ONE_MINUS_SRC_COLOR,[da]:s.ONE_MINUS_SRC_ALPHA,[Th]:s.ONE_MINUS_DST_COLOR,[wh]:s.ONE_MINUS_DST_ALPHA,[Ah]:s.CONSTANT_COLOR,[Rh]:s.ONE_MINUS_CONSTANT_COLOR,[Ch]:s.CONSTANT_ALPHA,[Ph]:s.ONE_MINUS_CONSTANT_ALPHA};function R(I,ft,G,K,mt,dt,Gt,_e,Ue,re){if(I===Pn){v===!0&&(Dt(s.BLEND),v=!1);return}if(v===!1&&(at(s.BLEND),v=!0),I!==dh){if(I!==g||re!==M){if((p!==ii||x!==ii)&&(s.blendEquation(s.FUNC_ADD),p=ii,x=ii),re)switch(I){case Xn:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ze:s.blendFunc(s.ONE,s.ONE);break;case No:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Fo:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Xn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case ze:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case No:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Fo:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}b=null,S=null,D=null,C=null,A.set(0,0,0),L=0,g=I,M=re}return}mt=mt||ft,dt=dt||G,Gt=Gt||K,(ft!==p||mt!==x)&&(s.blendEquationSeparate($[ft],$[mt]),p=ft,x=mt),(G!==b||K!==S||dt!==D||Gt!==C)&&(s.blendFuncSeparate(it[G],it[K],it[dt],it[Gt]),b=G,S=K,D=dt,C=Gt),(_e.equals(A)===!1||Ue!==L)&&(s.blendColor(_e.r,_e.g,_e.b,Ue),A.copy(_e),L=Ue),g=I,M=!1}function Pt(I,ft){I.side===Se?Dt(s.CULL_FACE):at(s.CULL_FACE);let G=I.side===Ve;ft&&(G=!G),tt(G),I.blending===Xn&&I.transparent===!1?R(Pn):R(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),r.setMask(I.colorWrite);const K=I.stencilWrite;o.setTest(K),K&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Ut(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?at(s.SAMPLE_ALPHA_TO_COVERAGE):Dt(s.SAMPLE_ALPHA_TO_COVERAGE)}function tt(I){_!==I&&(I?s.frontFace(s.CW):s.frontFace(s.CCW),_=I)}function xt(I){I!==uh?(at(s.CULL_FACE),I!==E&&(I===Uo?s.cullFace(s.BACK):I===fh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Dt(s.CULL_FACE),E=I}function ot(I){I!==F&&(V&&s.lineWidth(I),F=I)}function Ut(I,ft,G){I?(at(s.POLYGON_OFFSET_FILL),(z!==ft||W!==G)&&(s.polygonOffset(ft,G),z=ft,W=G)):Dt(s.POLYGON_OFFSET_FILL)}function vt(I){I?at(s.SCISSOR_TEST):Dt(s.SCISSOR_TEST)}function T(I){I===void 0&&(I=s.TEXTURE0+Z-1),ct!==I&&(s.activeTexture(I),ct=I)}function y(I,ft,G){G===void 0&&(ct===null?G=s.TEXTURE0+Z-1:G=ct);let K=gt[G];K===void 0&&(K={type:void 0,texture:void 0},gt[G]=K),(K.type!==I||K.texture!==ft)&&(ct!==G&&(s.activeTexture(G),ct=G),s.bindTexture(I,ft||bt[I]),K.type=I,K.texture=ft)}function O(){const I=gt[ct];I!==void 0&&I.type!==void 0&&(s.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function X(){try{s.compressedTexImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function j(){try{s.compressedTexImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Y(){try{s.texSubImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Tt(){try{s.texSubImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ut(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function _t(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function qt(){try{s.texStorage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function nt(){try{s.texStorage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Mt(){try{s.texImage2D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Nt(){try{s.texImage3D.apply(s,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Ot(I){ee.equals(I)===!1&&(s.scissor(I.x,I.y,I.z,I.w),ee.copy(I))}function yt(I){q.equals(I)===!1&&(s.viewport(I.x,I.y,I.z,I.w),q.copy(I))}function Kt(I,ft){let G=c.get(ft);G===void 0&&(G=new WeakMap,c.set(ft,G));let K=G.get(I);K===void 0&&(K=s.getUniformBlockIndex(ft,I.name),G.set(I,K))}function Xt(I,ft){const K=c.get(ft).get(I);l.get(ft)!==K&&(s.uniformBlockBinding(ft,K,I.__bindingPointIndex),l.set(ft,K))}function fe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},ct=null,gt={},u={},f=new WeakMap,d=[],m=null,v=!1,g=null,p=null,b=null,S=null,x=null,D=null,C=null,A=new It(0,0,0),L=0,M=!1,_=null,E=null,F=null,z=null,W=null,ee.set(0,0,s.canvas.width,s.canvas.height),q.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:at,disable:Dt,bindFramebuffer:zt,drawBuffers:Ft,useProgram:jt,setBlending:R,setMaterial:Pt,setFlipSided:tt,setCullFace:xt,setLineWidth:ot,setPolygonOffset:Ut,setScissorTest:vt,activeTexture:T,bindTexture:y,unbindTexture:O,compressedTexImage2D:X,compressedTexImage3D:j,texImage2D:Mt,texImage3D:Nt,updateUBOMapping:Kt,uniformBlockBinding:Xt,texStorage2D:qt,texStorage3D:nt,texSubImage2D:Y,texSubImage3D:Tt,compressedTexSubImage2D:ut,compressedTexSubImage3D:_t,scissor:Ot,viewport:yt,reset:fe}}function Pl(s,t,e,n){const i=lm(n);switch(e){case _c:return s*t;case Mc:return s*t;case yc:return s*t*2;case co:return s*t/i.components*i.byteLength;case ho:return s*t/i.components*i.byteLength;case Sc:return s*t*2/i.components*i.byteLength;case uo:return s*t*2/i.components*i.byteLength;case xc:return s*t*3/i.components*i.byteLength;case hn:return s*t*4/i.components*i.byteLength;case fo:return s*t*4/i.components*i.byteLength;case lr:case cr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case hr:case ur:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ta:case Aa:return Math.max(s,16)*Math.max(t,8)/4;case ba:case Ea:return Math.max(s,8)*Math.max(t,8)/2;case Ra:case Ca:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Pa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case La:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Da:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Ia:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Ua:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Na:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Fa:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Oa:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case za:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Ba:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case ka:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Ha:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Ga:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Va:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Wa:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case fr:case Xa:case Ya:return Math.ceil(s/4)*Math.ceil(t/4)*16;case wc:case qa:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Za:case Ka:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function lm(s){switch(s){case Dn:case mc:return{byteLength:1,components:1};case xs:case gc:case mn:return{byteLength:2,components:1};case oo:case lo:return{byteLength:2,components:4};case ci:case ao:case pn:return{byteLength:4,components:1};case vc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function cm(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Q,h=new WeakMap;let u;const f=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(T,y){return d?new OffscreenCanvas(T,y):gr("canvas")}function v(T,y,O){let X=1;const j=vt(T);if((j.width>O||j.height>O)&&(X=O/Math.max(j.width,j.height)),X<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){const Y=Math.floor(X*j.width),Tt=Math.floor(X*j.height);u===void 0&&(u=m(Y,Tt));const ut=y?m(Y,Tt):u;return ut.width=Y,ut.height=Tt,ut.getContext("2d").drawImage(T,0,0,Y,Tt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+Y+"x"+Tt+")."),ut}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),T;return T}function g(T){return T.generateMipmaps}function p(T){s.generateMipmap(T)}function b(T){return T.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?s.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function S(T,y,O,X,j=!1){if(T!==null){if(s[T]!==void 0)return s[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let Y=y;if(y===s.RED&&(O===s.FLOAT&&(Y=s.R32F),O===s.HALF_FLOAT&&(Y=s.R16F),O===s.UNSIGNED_BYTE&&(Y=s.R8)),y===s.RED_INTEGER&&(O===s.UNSIGNED_BYTE&&(Y=s.R8UI),O===s.UNSIGNED_SHORT&&(Y=s.R16UI),O===s.UNSIGNED_INT&&(Y=s.R32UI),O===s.BYTE&&(Y=s.R8I),O===s.SHORT&&(Y=s.R16I),O===s.INT&&(Y=s.R32I)),y===s.RG&&(O===s.FLOAT&&(Y=s.RG32F),O===s.HALF_FLOAT&&(Y=s.RG16F),O===s.UNSIGNED_BYTE&&(Y=s.RG8)),y===s.RG_INTEGER&&(O===s.UNSIGNED_BYTE&&(Y=s.RG8UI),O===s.UNSIGNED_SHORT&&(Y=s.RG16UI),O===s.UNSIGNED_INT&&(Y=s.RG32UI),O===s.BYTE&&(Y=s.RG8I),O===s.SHORT&&(Y=s.RG16I),O===s.INT&&(Y=s.RG32I)),y===s.RGB_INTEGER&&(O===s.UNSIGNED_BYTE&&(Y=s.RGB8UI),O===s.UNSIGNED_SHORT&&(Y=s.RGB16UI),O===s.UNSIGNED_INT&&(Y=s.RGB32UI),O===s.BYTE&&(Y=s.RGB8I),O===s.SHORT&&(Y=s.RGB16I),O===s.INT&&(Y=s.RGB32I)),y===s.RGBA_INTEGER&&(O===s.UNSIGNED_BYTE&&(Y=s.RGBA8UI),O===s.UNSIGNED_SHORT&&(Y=s.RGBA16UI),O===s.UNSIGNED_INT&&(Y=s.RGBA32UI),O===s.BYTE&&(Y=s.RGBA8I),O===s.SHORT&&(Y=s.RGBA16I),O===s.INT&&(Y=s.RGBA32I)),y===s.RGB&&O===s.UNSIGNED_INT_5_9_9_9_REV&&(Y=s.RGB9_E5),y===s.RGBA){const Tt=j?yr:Jt.getTransfer(X);O===s.FLOAT&&(Y=s.RGBA32F),O===s.HALF_FLOAT&&(Y=s.RGBA16F),O===s.UNSIGNED_BYTE&&(Y=Tt===oe?s.SRGB8_ALPHA8:s.RGBA8),O===s.UNSIGNED_SHORT_4_4_4_4&&(Y=s.RGBA4),O===s.UNSIGNED_SHORT_5_5_5_1&&(Y=s.RGB5_A1)}return(Y===s.R16F||Y===s.R32F||Y===s.RG16F||Y===s.RG32F||Y===s.RGBA16F||Y===s.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function x(T,y){let O;return T?y===null||y===ci||y===Vi?O=s.DEPTH24_STENCIL8:y===pn?O=s.DEPTH32F_STENCIL8:y===xs&&(O=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===ci||y===Vi?O=s.DEPTH_COMPONENT24:y===pn?O=s.DEPTH_COMPONENT32F:y===xs&&(O=s.DEPTH_COMPONENT16),O}function D(T,y){return g(T)===!0||T.isFramebufferTexture&&T.minFilter!==je&&T.minFilter!==dn?Math.log2(Math.max(y.width,y.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?y.mipmaps.length:1}function C(T){const y=T.target;y.removeEventListener("dispose",C),L(y),y.isVideoTexture&&h.delete(y)}function A(T){const y=T.target;y.removeEventListener("dispose",A),_(y)}function L(T){const y=n.get(T);if(y.__webglInit===void 0)return;const O=T.source,X=f.get(O);if(X){const j=X[y.__cacheKey];j.usedTimes--,j.usedTimes===0&&M(T),Object.keys(X).length===0&&f.delete(O)}n.remove(T)}function M(T){const y=n.get(T);s.deleteTexture(y.__webglTexture);const O=T.source,X=f.get(O);delete X[y.__cacheKey],a.memory.textures--}function _(T){const y=n.get(T);if(T.depthTexture&&(T.depthTexture.dispose(),n.remove(T.depthTexture)),T.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(y.__webglFramebuffer[X]))for(let j=0;j<y.__webglFramebuffer[X].length;j++)s.deleteFramebuffer(y.__webglFramebuffer[X][j]);else s.deleteFramebuffer(y.__webglFramebuffer[X]);y.__webglDepthbuffer&&s.deleteRenderbuffer(y.__webglDepthbuffer[X])}else{if(Array.isArray(y.__webglFramebuffer))for(let X=0;X<y.__webglFramebuffer.length;X++)s.deleteFramebuffer(y.__webglFramebuffer[X]);else s.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&s.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&s.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let X=0;X<y.__webglColorRenderbuffer.length;X++)y.__webglColorRenderbuffer[X]&&s.deleteRenderbuffer(y.__webglColorRenderbuffer[X]);y.__webglDepthRenderbuffer&&s.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const O=T.textures;for(let X=0,j=O.length;X<j;X++){const Y=n.get(O[X]);Y.__webglTexture&&(s.deleteTexture(Y.__webglTexture),a.memory.textures--),n.remove(O[X])}n.remove(T)}let E=0;function F(){E=0}function z(){const T=E;return T>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+i.maxTextures),E+=1,T}function W(T){const y=[];return y.push(T.wrapS),y.push(T.wrapT),y.push(T.wrapR||0),y.push(T.magFilter),y.push(T.minFilter),y.push(T.anisotropy),y.push(T.internalFormat),y.push(T.format),y.push(T.type),y.push(T.generateMipmaps),y.push(T.premultiplyAlpha),y.push(T.flipY),y.push(T.unpackAlignment),y.push(T.colorSpace),y.join()}function Z(T,y){const O=n.get(T);if(T.isVideoTexture&&ot(T),T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){const X=T.image;if(X===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(O,T,y);return}}e.bindTexture(s.TEXTURE_2D,O.__webglTexture,s.TEXTURE0+y)}function V(T,y){const O=n.get(T);if(T.version>0&&O.__version!==T.version){q(O,T,y);return}e.bindTexture(s.TEXTURE_2D_ARRAY,O.__webglTexture,s.TEXTURE0+y)}function J(T,y){const O=n.get(T);if(T.version>0&&O.__version!==T.version){q(O,T,y);return}e.bindTexture(s.TEXTURE_3D,O.__webglTexture,s.TEXTURE0+y)}function H(T,y){const O=n.get(T);if(T.version>0&&O.__version!==T.version){st(O,T,y);return}e.bindTexture(s.TEXTURE_CUBE_MAP,O.__webglTexture,s.TEXTURE0+y)}const ct={[Gi]:s.REPEAT,[ri]:s.CLAMP_TO_EDGE,[wa]:s.MIRRORED_REPEAT},gt={[je]:s.NEAREST,[Uh]:s.NEAREST_MIPMAP_NEAREST,[Ps]:s.NEAREST_MIPMAP_LINEAR,[dn]:s.LINEAR,[Er]:s.LINEAR_MIPMAP_NEAREST,[ai]:s.LINEAR_MIPMAP_LINEAR},St={[zh]:s.NEVER,[Wh]:s.ALWAYS,[Bh]:s.LESS,[Tc]:s.LEQUAL,[kh]:s.EQUAL,[Vh]:s.GEQUAL,[Hh]:s.GREATER,[Gh]:s.NOTEQUAL};function Ht(T,y){if(y.type===pn&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===dn||y.magFilter===Er||y.magFilter===Ps||y.magFilter===ai||y.minFilter===dn||y.minFilter===Er||y.minFilter===Ps||y.minFilter===ai)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(T,s.TEXTURE_WRAP_S,ct[y.wrapS]),s.texParameteri(T,s.TEXTURE_WRAP_T,ct[y.wrapT]),(T===s.TEXTURE_3D||T===s.TEXTURE_2D_ARRAY)&&s.texParameteri(T,s.TEXTURE_WRAP_R,ct[y.wrapR]),s.texParameteri(T,s.TEXTURE_MAG_FILTER,gt[y.magFilter]),s.texParameteri(T,s.TEXTURE_MIN_FILTER,gt[y.minFilter]),y.compareFunction&&(s.texParameteri(T,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(T,s.TEXTURE_COMPARE_FUNC,St[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===je||y.minFilter!==Ps&&y.minFilter!==ai||y.type===pn&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){const O=t.get("EXT_texture_filter_anisotropic");s.texParameterf(T,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,i.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function ee(T,y){let O=!1;T.__webglInit===void 0&&(T.__webglInit=!0,y.addEventListener("dispose",C));const X=y.source;let j=f.get(X);j===void 0&&(j={},f.set(X,j));const Y=W(y);if(Y!==T.__cacheKey){j[Y]===void 0&&(j[Y]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,O=!0),j[Y].usedTimes++;const Tt=j[T.__cacheKey];Tt!==void 0&&(j[T.__cacheKey].usedTimes--,Tt.usedTimes===0&&M(y)),T.__cacheKey=Y,T.__webglTexture=j[Y].texture}return O}function q(T,y,O){let X=s.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(X=s.TEXTURE_2D_ARRAY),y.isData3DTexture&&(X=s.TEXTURE_3D);const j=ee(T,y),Y=y.source;e.bindTexture(X,T.__webglTexture,s.TEXTURE0+O);const Tt=n.get(Y);if(Y.version!==Tt.__version||j===!0){e.activeTexture(s.TEXTURE0+O);const ut=Jt.getPrimaries(Jt.workingColorSpace),_t=y.colorSpace===Vn?null:Jt.getPrimaries(y.colorSpace),qt=y.colorSpace===Vn||ut===_t?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,y.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,y.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,qt);let nt=v(y.image,!1,i.maxTextureSize);nt=Ut(y,nt);const Mt=r.convert(y.format,y.colorSpace),Nt=r.convert(y.type);let Ot=S(y.internalFormat,Mt,Nt,y.colorSpace,y.isVideoTexture);Ht(X,y);let yt;const Kt=y.mipmaps,Xt=y.isVideoTexture!==!0,fe=Tt.__version===void 0||j===!0,I=Y.dataReady,ft=D(y,nt);if(y.isDepthTexture)Ot=x(y.format===Wi,y.type),fe&&(Xt?e.texStorage2D(s.TEXTURE_2D,1,Ot,nt.width,nt.height):e.texImage2D(s.TEXTURE_2D,0,Ot,nt.width,nt.height,0,Mt,Nt,null));else if(y.isDataTexture)if(Kt.length>0){Xt&&fe&&e.texStorage2D(s.TEXTURE_2D,ft,Ot,Kt[0].width,Kt[0].height);for(let G=0,K=Kt.length;G<K;G++)yt=Kt[G],Xt?I&&e.texSubImage2D(s.TEXTURE_2D,G,0,0,yt.width,yt.height,Mt,Nt,yt.data):e.texImage2D(s.TEXTURE_2D,G,Ot,yt.width,yt.height,0,Mt,Nt,yt.data);y.generateMipmaps=!1}else Xt?(fe&&e.texStorage2D(s.TEXTURE_2D,ft,Ot,nt.width,nt.height),I&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,nt.width,nt.height,Mt,Nt,nt.data)):e.texImage2D(s.TEXTURE_2D,0,Ot,nt.width,nt.height,0,Mt,Nt,nt.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Xt&&fe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ft,Ot,Kt[0].width,Kt[0].height,nt.depth);for(let G=0,K=Kt.length;G<K;G++)if(yt=Kt[G],y.format!==hn)if(Mt!==null)if(Xt){if(I)if(y.layerUpdates.size>0){const mt=Pl(yt.width,yt.height,y.format,y.type);for(const dt of y.layerUpdates){const Gt=yt.data.subarray(dt*mt/yt.data.BYTES_PER_ELEMENT,(dt+1)*mt/yt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,G,0,0,dt,yt.width,yt.height,1,Mt,Gt)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,G,0,0,0,yt.width,yt.height,nt.depth,Mt,yt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,G,Ot,yt.width,yt.height,nt.depth,0,yt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?I&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,G,0,0,0,yt.width,yt.height,nt.depth,Mt,Nt,yt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,G,Ot,yt.width,yt.height,nt.depth,0,Mt,Nt,yt.data)}else{Xt&&fe&&e.texStorage2D(s.TEXTURE_2D,ft,Ot,Kt[0].width,Kt[0].height);for(let G=0,K=Kt.length;G<K;G++)yt=Kt[G],y.format!==hn?Mt!==null?Xt?I&&e.compressedTexSubImage2D(s.TEXTURE_2D,G,0,0,yt.width,yt.height,Mt,yt.data):e.compressedTexImage2D(s.TEXTURE_2D,G,Ot,yt.width,yt.height,0,yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?I&&e.texSubImage2D(s.TEXTURE_2D,G,0,0,yt.width,yt.height,Mt,Nt,yt.data):e.texImage2D(s.TEXTURE_2D,G,Ot,yt.width,yt.height,0,Mt,Nt,yt.data)}else if(y.isDataArrayTexture)if(Xt){if(fe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ft,Ot,nt.width,nt.height,nt.depth),I)if(y.layerUpdates.size>0){const G=Pl(nt.width,nt.height,y.format,y.type);for(const K of y.layerUpdates){const mt=nt.data.subarray(K*G/nt.data.BYTES_PER_ELEMENT,(K+1)*G/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,K,nt.width,nt.height,1,Mt,Nt,mt)}y.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,Mt,Nt,nt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ot,nt.width,nt.height,nt.depth,0,Mt,Nt,nt.data);else if(y.isData3DTexture)Xt?(fe&&e.texStorage3D(s.TEXTURE_3D,ft,Ot,nt.width,nt.height,nt.depth),I&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,Mt,Nt,nt.data)):e.texImage3D(s.TEXTURE_3D,0,Ot,nt.width,nt.height,nt.depth,0,Mt,Nt,nt.data);else if(y.isFramebufferTexture){if(fe)if(Xt)e.texStorage2D(s.TEXTURE_2D,ft,Ot,nt.width,nt.height);else{let G=nt.width,K=nt.height;for(let mt=0;mt<ft;mt++)e.texImage2D(s.TEXTURE_2D,mt,Ot,G,K,0,Mt,Nt,null),G>>=1,K>>=1}}else if(Kt.length>0){if(Xt&&fe){const G=vt(Kt[0]);e.texStorage2D(s.TEXTURE_2D,ft,Ot,G.width,G.height)}for(let G=0,K=Kt.length;G<K;G++)yt=Kt[G],Xt?I&&e.texSubImage2D(s.TEXTURE_2D,G,0,0,Mt,Nt,yt):e.texImage2D(s.TEXTURE_2D,G,Ot,Mt,Nt,yt);y.generateMipmaps=!1}else if(Xt){if(fe){const G=vt(nt);e.texStorage2D(s.TEXTURE_2D,ft,Ot,G.width,G.height)}I&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,Mt,Nt,nt)}else e.texImage2D(s.TEXTURE_2D,0,Ot,Mt,Nt,nt);g(y)&&p(X),Tt.__version=Y.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function st(T,y,O){if(y.image.length!==6)return;const X=ee(T,y),j=y.source;e.bindTexture(s.TEXTURE_CUBE_MAP,T.__webglTexture,s.TEXTURE0+O);const Y=n.get(j);if(j.version!==Y.__version||X===!0){e.activeTexture(s.TEXTURE0+O);const Tt=Jt.getPrimaries(Jt.workingColorSpace),ut=y.colorSpace===Vn?null:Jt.getPrimaries(y.colorSpace),_t=y.colorSpace===Vn||Tt===ut?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,y.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,y.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,_t);const qt=y.isCompressedTexture||y.image[0].isCompressedTexture,nt=y.image[0]&&y.image[0].isDataTexture,Mt=[];for(let K=0;K<6;K++)!qt&&!nt?Mt[K]=v(y.image[K],!0,i.maxCubemapSize):Mt[K]=nt?y.image[K].image:y.image[K],Mt[K]=Ut(y,Mt[K]);const Nt=Mt[0],Ot=r.convert(y.format,y.colorSpace),yt=r.convert(y.type),Kt=S(y.internalFormat,Ot,yt,y.colorSpace),Xt=y.isVideoTexture!==!0,fe=Y.__version===void 0||X===!0,I=j.dataReady;let ft=D(y,Nt);Ht(s.TEXTURE_CUBE_MAP,y);let G;if(qt){Xt&&fe&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ft,Kt,Nt.width,Nt.height);for(let K=0;K<6;K++){G=Mt[K].mipmaps;for(let mt=0;mt<G.length;mt++){const dt=G[mt];y.format!==hn?Ot!==null?Xt?I&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt,0,0,dt.width,dt.height,Ot,dt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt,Kt,dt.width,dt.height,0,dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt,0,0,dt.width,dt.height,Ot,yt,dt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt,Kt,dt.width,dt.height,0,Ot,yt,dt.data)}}}else{if(G=y.mipmaps,Xt&&fe){G.length>0&&ft++;const K=vt(Mt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ft,Kt,K.width,K.height)}for(let K=0;K<6;K++)if(nt){Xt?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Mt[K].width,Mt[K].height,Ot,yt,Mt[K].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Kt,Mt[K].width,Mt[K].height,0,Ot,yt,Mt[K].data);for(let mt=0;mt<G.length;mt++){const Gt=G[mt].image[K].image;Xt?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt+1,0,0,Gt.width,Gt.height,Ot,yt,Gt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt+1,Kt,Gt.width,Gt.height,0,Ot,yt,Gt.data)}}else{Xt?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Ot,yt,Mt[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Kt,Ot,yt,Mt[K]);for(let mt=0;mt<G.length;mt++){const dt=G[mt];Xt?I&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt+1,0,0,Ot,yt,dt.image[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,mt+1,Kt,Ot,yt,dt.image[K])}}}g(y)&&p(s.TEXTURE_CUBE_MAP),Y.__version=j.version,y.onUpdate&&y.onUpdate(y)}T.__version=y.version}function bt(T,y,O,X,j,Y){const Tt=r.convert(O.format,O.colorSpace),ut=r.convert(O.type),_t=S(O.internalFormat,Tt,ut,O.colorSpace),qt=n.get(y),nt=n.get(O);if(nt.__renderTarget=y,!qt.__hasExternalTextures){const Mt=Math.max(1,y.width>>Y),Nt=Math.max(1,y.height>>Y);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?e.texImage3D(j,Y,_t,Mt,Nt,y.depth,0,Tt,ut,null):e.texImage2D(j,Y,_t,Mt,Nt,0,Tt,ut,null)}e.bindFramebuffer(s.FRAMEBUFFER,T),xt(y)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,X,j,nt.__webglTexture,0,tt(y)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,X,j,nt.__webglTexture,Y),e.bindFramebuffer(s.FRAMEBUFFER,null)}function at(T,y,O){if(s.bindRenderbuffer(s.RENDERBUFFER,T),y.depthBuffer){const X=y.depthTexture,j=X&&X.isDepthTexture?X.type:null,Y=x(y.stencilBuffer,j),Tt=y.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ut=tt(y);xt(y)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ut,Y,y.width,y.height):O?s.renderbufferStorageMultisample(s.RENDERBUFFER,ut,Y,y.width,y.height):s.renderbufferStorage(s.RENDERBUFFER,Y,y.width,y.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Tt,s.RENDERBUFFER,T)}else{const X=y.textures;for(let j=0;j<X.length;j++){const Y=X[j],Tt=r.convert(Y.format,Y.colorSpace),ut=r.convert(Y.type),_t=S(Y.internalFormat,Tt,ut,Y.colorSpace),qt=tt(y);O&&xt(y)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,qt,_t,y.width,y.height):xt(y)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,qt,_t,y.width,y.height):s.renderbufferStorage(s.RENDERBUFFER,_t,y.width,y.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Dt(T,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,T),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const X=n.get(y.depthTexture);X.__renderTarget=y,(!X.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),Z(y.depthTexture,0);const j=X.__webglTexture,Y=tt(y);if(y.depthTexture.format===Oi)xt(y)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,j,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,j,0);else if(y.depthTexture.format===Wi)xt(y)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,j,0,Y):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,j,0);else throw new Error("Unknown depthTexture format")}function zt(T){const y=n.get(T),O=T.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==T.depthTexture){const X=T.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),X){const j=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,X.removeEventListener("dispose",j)};X.addEventListener("dispose",j),y.__depthDisposeCallback=j}y.__boundDepthTexture=X}if(T.depthTexture&&!y.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Dt(y.__webglFramebuffer,T)}else if(O){y.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(e.bindFramebuffer(s.FRAMEBUFFER,y.__webglFramebuffer[X]),y.__webglDepthbuffer[X]===void 0)y.__webglDepthbuffer[X]=s.createRenderbuffer(),at(y.__webglDepthbuffer[X],T,!1);else{const j=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Y=y.__webglDepthbuffer[X];s.bindRenderbuffer(s.RENDERBUFFER,Y),s.framebufferRenderbuffer(s.FRAMEBUFFER,j,s.RENDERBUFFER,Y)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=s.createRenderbuffer(),at(y.__webglDepthbuffer,T,!1);else{const X=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,j=y.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,j),s.framebufferRenderbuffer(s.FRAMEBUFFER,X,s.RENDERBUFFER,j)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ft(T,y,O){const X=n.get(T);y!==void 0&&bt(X.__webglFramebuffer,T,T.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),O!==void 0&&zt(T)}function jt(T){const y=T.texture,O=n.get(T),X=n.get(y);T.addEventListener("dispose",A);const j=T.textures,Y=T.isWebGLCubeRenderTarget===!0,Tt=j.length>1;if(Tt||(X.__webglTexture===void 0&&(X.__webglTexture=s.createTexture()),X.__version=y.version,a.memory.textures++),Y){O.__webglFramebuffer=[];for(let ut=0;ut<6;ut++)if(y.mipmaps&&y.mipmaps.length>0){O.__webglFramebuffer[ut]=[];for(let _t=0;_t<y.mipmaps.length;_t++)O.__webglFramebuffer[ut][_t]=s.createFramebuffer()}else O.__webglFramebuffer[ut]=s.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){O.__webglFramebuffer=[];for(let ut=0;ut<y.mipmaps.length;ut++)O.__webglFramebuffer[ut]=s.createFramebuffer()}else O.__webglFramebuffer=s.createFramebuffer();if(Tt)for(let ut=0,_t=j.length;ut<_t;ut++){const qt=n.get(j[ut]);qt.__webglTexture===void 0&&(qt.__webglTexture=s.createTexture(),a.memory.textures++)}if(T.samples>0&&xt(T)===!1){O.__webglMultisampledFramebuffer=s.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let ut=0;ut<j.length;ut++){const _t=j[ut];O.__webglColorRenderbuffer[ut]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,O.__webglColorRenderbuffer[ut]);const qt=r.convert(_t.format,_t.colorSpace),nt=r.convert(_t.type),Mt=S(_t.internalFormat,qt,nt,_t.colorSpace,T.isXRRenderTarget===!0),Nt=tt(T);s.renderbufferStorageMultisample(s.RENDERBUFFER,Nt,Mt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ut,s.RENDERBUFFER,O.__webglColorRenderbuffer[ut])}s.bindRenderbuffer(s.RENDERBUFFER,null),T.depthBuffer&&(O.__webglDepthRenderbuffer=s.createRenderbuffer(),at(O.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(Y){e.bindTexture(s.TEXTURE_CUBE_MAP,X.__webglTexture),Ht(s.TEXTURE_CUBE_MAP,y);for(let ut=0;ut<6;ut++)if(y.mipmaps&&y.mipmaps.length>0)for(let _t=0;_t<y.mipmaps.length;_t++)bt(O.__webglFramebuffer[ut][_t],T,y,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,_t);else bt(O.__webglFramebuffer[ut],T,y,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0);g(y)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Tt){for(let ut=0,_t=j.length;ut<_t;ut++){const qt=j[ut],nt=n.get(qt);e.bindTexture(s.TEXTURE_2D,nt.__webglTexture),Ht(s.TEXTURE_2D,qt),bt(O.__webglFramebuffer,T,qt,s.COLOR_ATTACHMENT0+ut,s.TEXTURE_2D,0),g(qt)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let ut=s.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(ut=T.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ut,X.__webglTexture),Ht(ut,y),y.mipmaps&&y.mipmaps.length>0)for(let _t=0;_t<y.mipmaps.length;_t++)bt(O.__webglFramebuffer[_t],T,y,s.COLOR_ATTACHMENT0,ut,_t);else bt(O.__webglFramebuffer,T,y,s.COLOR_ATTACHMENT0,ut,0);g(y)&&p(ut),e.unbindTexture()}T.depthBuffer&&zt(T)}function $(T){const y=T.textures;for(let O=0,X=y.length;O<X;O++){const j=y[O];if(g(j)){const Y=b(T),Tt=n.get(j).__webglTexture;e.bindTexture(Y,Tt),p(Y),e.unbindTexture()}}}const it=[],R=[];function Pt(T){if(T.samples>0){if(xt(T)===!1){const y=T.textures,O=T.width,X=T.height;let j=s.COLOR_BUFFER_BIT;const Y=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Tt=n.get(T),ut=y.length>1;if(ut)for(let _t=0;_t<y.length;_t++)e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Tt.__webglFramebuffer);for(let _t=0;_t<y.length;_t++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),ut){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Tt.__webglColorRenderbuffer[_t]);const qt=n.get(y[_t]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,qt,0)}s.blitFramebuffer(0,0,O,X,0,0,O,X,j,s.NEAREST),l===!0&&(it.length=0,R.length=0,it.push(s.COLOR_ATTACHMENT0+_t),T.depthBuffer&&T.resolveDepthBuffer===!1&&(it.push(Y),R.push(Y),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,R)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,it))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ut)for(let _t=0;_t<y.length;_t++){e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.RENDERBUFFER,Tt.__webglColorRenderbuffer[_t]);const qt=n.get(y[_t]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Tt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.TEXTURE_2D,qt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Tt.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.resolveDepthBuffer===!1&&l){const y=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[y])}}}function tt(T){return Math.min(i.maxSamples,T.samples)}function xt(T){const y=n.get(T);return T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function ot(T){const y=a.render.frame;h.get(T)!==y&&(h.set(T,y),T.update())}function Ut(T,y){const O=T.colorSpace,X=T.format,j=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||O!==qi&&O!==Vn&&(Jt.getTransfer(O)===oe?(X!==hn||j!==Dn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),y}function vt(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=z,this.resetTextureUnits=F,this.setTexture2D=Z,this.setTexture2DArray=V,this.setTexture3D=J,this.setTextureCube=H,this.rebindTextures=Ft,this.setupRenderTarget=jt,this.updateRenderTargetMipmap=$,this.updateMultisampleRenderTarget=Pt,this.setupDepthRenderbuffer=zt,this.setupFrameBufferTexture=bt,this.useMultisampledRTT=xt}function hm(s,t){function e(n,i=Vn){let r;const a=Jt.getTransfer(i);if(n===Dn)return s.UNSIGNED_BYTE;if(n===oo)return s.UNSIGNED_SHORT_4_4_4_4;if(n===lo)return s.UNSIGNED_SHORT_5_5_5_1;if(n===vc)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===mc)return s.BYTE;if(n===gc)return s.SHORT;if(n===xs)return s.UNSIGNED_SHORT;if(n===ao)return s.INT;if(n===ci)return s.UNSIGNED_INT;if(n===pn)return s.FLOAT;if(n===mn)return s.HALF_FLOAT;if(n===_c)return s.ALPHA;if(n===xc)return s.RGB;if(n===hn)return s.RGBA;if(n===Mc)return s.LUMINANCE;if(n===yc)return s.LUMINANCE_ALPHA;if(n===Oi)return s.DEPTH_COMPONENT;if(n===Wi)return s.DEPTH_STENCIL;if(n===co)return s.RED;if(n===ho)return s.RED_INTEGER;if(n===Sc)return s.RG;if(n===uo)return s.RG_INTEGER;if(n===fo)return s.RGBA_INTEGER;if(n===lr||n===cr||n===hr||n===ur)if(a===oe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===lr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===cr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===hr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ur)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===lr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===cr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===hr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ur)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ba||n===Ta||n===Ea||n===Aa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ba)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ta)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ea)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Aa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ra||n===Ca||n===Pa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ra||n===Ca)return a===oe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Pa)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===La||n===Da||n===Ia||n===Ua||n===Na||n===Fa||n===Oa||n===za||n===Ba||n===ka||n===Ha||n===Ga||n===Va||n===Wa)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===La)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Da)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ia)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ua)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Na)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Fa)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Oa)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===za)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ba)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ka)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ha)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ga)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Va)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Wa)return a===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===fr||n===Xa||n===Ya)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===fr)return a===oe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Xa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ya)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===wc||n===qa||n===Za||n===Ka)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===fr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===qa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Za)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ka)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Vi?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}class um extends $e{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class $t extends xe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const fm={type:"move"};class Qr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $t,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $t,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $t,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const v of t.hand.values()){const g=e.getJointPose(v,n),p=this._getHandJoint(c,v);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,m=.005;c.inputState.pinching&&f>d+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(fm)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new $t;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const dm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,pm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class mm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Be,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ee({vertexShader:dm,fragmentShader:pm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new te(new ke(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class gm extends Zi{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,m=null;const v=new mm,g=e.getContextAttributes();let p=null,b=null;const S=[],x=[],D=new Q;let C=null;const A=new $e;A.viewport=new he;const L=new $e;L.viewport=new he;const M=[A,L],_=new um;let E=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let st=S[q];return st===void 0&&(st=new Qr,S[q]=st),st.getTargetRaySpace()},this.getControllerGrip=function(q){let st=S[q];return st===void 0&&(st=new Qr,S[q]=st),st.getGripSpace()},this.getHand=function(q){let st=S[q];return st===void 0&&(st=new Qr,S[q]=st),st.getHandSpace()};function z(q){const st=x.indexOf(q.inputSource);if(st===-1)return;const bt=S[st];bt!==void 0&&(bt.update(q.inputSource,q.frame,c||a),bt.dispatchEvent({type:q.type,data:q.inputSource}))}function W(){i.removeEventListener("select",z),i.removeEventListener("selectstart",z),i.removeEventListener("selectend",z),i.removeEventListener("squeeze",z),i.removeEventListener("squeezestart",z),i.removeEventListener("squeezeend",z),i.removeEventListener("end",W),i.removeEventListener("inputsourceschange",Z);for(let q=0;q<S.length;q++){const st=x[q];st!==null&&(x[q]=null,S[q].disconnect(st))}E=null,F=null,v.reset(),t.setRenderTarget(p),d=null,f=null,u=null,i=null,b=null,ee.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",z),i.addEventListener("selectstart",z),i.addEventListener("selectend",z),i.addEventListener("squeeze",z),i.addEventListener("squeezestart",z),i.addEventListener("squeezeend",z),i.addEventListener("end",W),i.addEventListener("inputsourceschange",Z),g.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(D),i.renderState.layers===void 0){const st={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,st),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new nn(d.framebufferWidth,d.framebufferHeight,{format:hn,type:Dn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let st=null,bt=null,at=null;g.depth&&(at=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,st=g.stencil?Wi:Oi,bt=g.stencil?Vi:ci);const Dt={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};u=new XRWebGLBinding(i,e),f=u.createProjectionLayer(Dt),i.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),b=new nn(f.textureWidth,f.textureHeight,{format:hn,type:Dn,depthTexture:new zc(f.textureWidth,f.textureHeight,bt,void 0,void 0,void 0,void 0,void 0,void 0,st),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),ee.setContext(i),ee.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function Z(q){for(let st=0;st<q.removed.length;st++){const bt=q.removed[st],at=x.indexOf(bt);at>=0&&(x[at]=null,S[at].disconnect(bt))}for(let st=0;st<q.added.length;st++){const bt=q.added[st];let at=x.indexOf(bt);if(at===-1){for(let zt=0;zt<S.length;zt++)if(zt>=x.length){x.push(bt),at=zt;break}else if(x[zt]===null){x[zt]=bt,at=zt;break}if(at===-1)break}const Dt=S[at];Dt&&Dt.connect(bt)}}const V=new P,J=new P;function H(q,st,bt){V.setFromMatrixPosition(st.matrixWorld),J.setFromMatrixPosition(bt.matrixWorld);const at=V.distanceTo(J),Dt=st.projectionMatrix.elements,zt=bt.projectionMatrix.elements,Ft=Dt[14]/(Dt[10]-1),jt=Dt[14]/(Dt[10]+1),$=(Dt[9]+1)/Dt[5],it=(Dt[9]-1)/Dt[5],R=(Dt[8]-1)/Dt[0],Pt=(zt[8]+1)/zt[0],tt=Ft*R,xt=Ft*Pt,ot=at/(-R+Pt),Ut=ot*-R;if(st.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(Ut),q.translateZ(ot),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),Dt[10]===-1)q.projectionMatrix.copy(st.projectionMatrix),q.projectionMatrixInverse.copy(st.projectionMatrixInverse);else{const vt=Ft+ot,T=jt+ot,y=tt-Ut,O=xt+(at-Ut),X=$*jt/T*vt,j=it*jt/T*vt;q.projectionMatrix.makePerspective(y,O,X,j,vt,T),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function ct(q,st){st===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(st.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let st=q.near,bt=q.far;v.texture!==null&&(v.depthNear>0&&(st=v.depthNear),v.depthFar>0&&(bt=v.depthFar)),_.near=L.near=A.near=st,_.far=L.far=A.far=bt,(E!==_.near||F!==_.far)&&(i.updateRenderState({depthNear:_.near,depthFar:_.far}),E=_.near,F=_.far),A.layers.mask=q.layers.mask|2,L.layers.mask=q.layers.mask|4,_.layers.mask=A.layers.mask|L.layers.mask;const at=q.parent,Dt=_.cameras;ct(_,at);for(let zt=0;zt<Dt.length;zt++)ct(Dt[zt],at);Dt.length===2?H(_,A,L):_.projectionMatrix.copy(A.projectionMatrix),gt(q,_,at)};function gt(q,st,bt){bt===null?q.matrix.copy(st.matrixWorld):(q.matrix.copy(bt.matrixWorld),q.matrix.invert(),q.matrix.multiply(st.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(st.projectionMatrix),q.projectionMatrixInverse.copy(st.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Ms*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(q){l=q,f!==null&&(f.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(_)};let St=null;function Ht(q,st){if(h=st.getViewerPose(c||a),m=st,h!==null){const bt=h.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let at=!1;bt.length!==_.cameras.length&&(_.cameras.length=0,at=!0);for(let zt=0;zt<bt.length;zt++){const Ft=bt[zt];let jt=null;if(d!==null)jt=d.getViewport(Ft);else{const it=u.getViewSubImage(f,Ft);jt=it.viewport,zt===0&&(t.setRenderTargetTextures(b,it.colorTexture,f.ignoreDepthValues?void 0:it.depthStencilTexture),t.setRenderTarget(b))}let $=M[zt];$===void 0&&($=new $e,$.layers.enable(zt),$.viewport=new he,M[zt]=$),$.matrix.fromArray(Ft.transform.matrix),$.matrix.decompose($.position,$.quaternion,$.scale),$.projectionMatrix.fromArray(Ft.projectionMatrix),$.projectionMatrixInverse.copy($.projectionMatrix).invert(),$.viewport.set(jt.x,jt.y,jt.width,jt.height),zt===0&&(_.matrix.copy($.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),at===!0&&_.cameras.push($)}const Dt=i.enabledFeatures;if(Dt&&Dt.includes("depth-sensing")){const zt=u.getDepthInformation(bt[0]);zt&&zt.isValid&&zt.texture&&v.init(t,zt,i.renderState)}}for(let bt=0;bt<S.length;bt++){const at=x[bt],Dt=S[bt];at!==null&&Dt!==void 0&&Dt.update(at,st,c||a)}St&&St(q,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),m=null}const ee=new Oc;ee.setAnimationLoop(Ht),this.setAnimationLoop=function(q){St=q},this.dispose=function(){}}}const ti=new _n,vm=new se;function _m(s,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Uc(s)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,b,S,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p)):p.isMeshStandardMaterial?(r(g,p),f(g,p),p.isMeshPhysicalMaterial&&d(g,p,x)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),v(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,b,S):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Ve&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Ve&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const b=t.get(p),S=b.envMap,x=b.envMapRotation;S&&(g.envMap.value=S,ti.copy(x),ti.x*=-1,ti.y*=-1,ti.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(ti.y*=-1,ti.z*=-1),g.envMapRotation.value.setFromMatrix4(vm.makeRotationFromEuler(ti)),g.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,b,S){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*b,g.scale.value=S*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,b){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ve&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function v(g,p){const b=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function xm(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,S){const x=S.program;n.uniformBlockBinding(b,x)}function c(b,S){let x=i[b.id];x===void 0&&(m(b),x=h(b),i[b.id]=x,b.addEventListener("dispose",g));const D=S.program;n.updateUBOMapping(b,D);const C=t.render.frame;r[b.id]!==C&&(f(b),r[b.id]=C)}function h(b){const S=u();b.__bindingPointIndex=S;const x=s.createBuffer(),D=b.__size,C=b.usage;return s.bindBuffer(s.UNIFORM_BUFFER,x),s.bufferData(s.UNIFORM_BUFFER,D,C),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,S,x),x}function u(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(b){const S=i[b.id],x=b.uniforms,D=b.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let C=0,A=x.length;C<A;C++){const L=Array.isArray(x[C])?x[C]:[x[C]];for(let M=0,_=L.length;M<_;M++){const E=L[M];if(d(E,C,M,D)===!0){const F=E.__offset,z=Array.isArray(E.value)?E.value:[E.value];let W=0;for(let Z=0;Z<z.length;Z++){const V=z[Z],J=v(V);typeof V=="number"||typeof V=="boolean"?(E.__data[0]=V,s.bufferSubData(s.UNIFORM_BUFFER,F+W,E.__data)):V.isMatrix3?(E.__data[0]=V.elements[0],E.__data[1]=V.elements[1],E.__data[2]=V.elements[2],E.__data[3]=0,E.__data[4]=V.elements[3],E.__data[5]=V.elements[4],E.__data[6]=V.elements[5],E.__data[7]=0,E.__data[8]=V.elements[6],E.__data[9]=V.elements[7],E.__data[10]=V.elements[8],E.__data[11]=0):(V.toArray(E.__data,W),W+=J.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,F,E.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function d(b,S,x,D){const C=b.value,A=S+"_"+x;if(D[A]===void 0)return typeof C=="number"||typeof C=="boolean"?D[A]=C:D[A]=C.clone(),!0;{const L=D[A];if(typeof C=="number"||typeof C=="boolean"){if(L!==C)return D[A]=C,!0}else if(L.equals(C)===!1)return L.copy(C),!0}return!1}function m(b){const S=b.uniforms;let x=0;const D=16;for(let A=0,L=S.length;A<L;A++){const M=Array.isArray(S[A])?S[A]:[S[A]];for(let _=0,E=M.length;_<E;_++){const F=M[_],z=Array.isArray(F.value)?F.value:[F.value];for(let W=0,Z=z.length;W<Z;W++){const V=z[W],J=v(V),H=x%D,ct=H%J.boundary,gt=H+ct;x+=ct,gt!==0&&D-gt<J.storage&&(x+=D-gt),F.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=x,x+=J.storage}}}const C=x%D;return C>0&&(x+=D-C),b.__size=x,b.__cache={},this}function v(b){const S={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(S.boundary=4,S.storage=4):b.isVector2?(S.boundary=8,S.storage=8):b.isVector3||b.isColor?(S.boundary=16,S.storage=12):b.isVector4?(S.boundary=16,S.storage=16):b.isMatrix3?(S.boundary=48,S.storage=48):b.isMatrix4?(S.boundary=64,S.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),S}function g(b){const S=b.target;S.removeEventListener("dispose",g);const x=a.indexOf(S.__bindingPointIndex);a.splice(x,1),s.deleteBuffer(i[S.id]),delete i[S.id],delete r[S.id]}function p(){for(const b in i)s.deleteBuffer(i[b]);a=[],i={},r={}}return{bind:l,update:c,dispose:p}}class Mm{constructor(t={}){const{canvas:e=lu(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;const m=new Uint32Array(4),v=new Int32Array(4);let g=null,p=null;const b=[],S=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Le,this.toneMapping=Yn,this.toneMappingExposure=1;const x=this;let D=!1,C=0,A=0,L=null,M=-1,_=null;const E=new he,F=new he;let z=null;const W=new It(0);let Z=0,V=e.width,J=e.height,H=1,ct=null,gt=null;const St=new he(0,0,V,J),Ht=new he(0,0,V,J);let ee=!1;const q=new mo;let st=!1,bt=!1;const at=new se,Dt=new se,zt=new P,Ft=new he,jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let $=!1;function it(){return L===null?H:1}let R=n;function Pt(w,U){return e.getContext(w,U)}try{const w={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${io}`),e.addEventListener("webglcontextlost",K,!1),e.addEventListener("webglcontextrestored",mt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),R===null){const U="webgl2";if(R=Pt(U,w),R===null)throw Pt(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let tt,xt,ot,Ut,vt,T,y,O,X,j,Y,Tt,ut,_t,qt,nt,Mt,Nt,Ot,yt,Kt,Xt,fe,I;function ft(){tt=new Tp(R),tt.init(),Xt=new hm(R,tt),xt=new xp(R,tt,t,Xt),ot=new om(R,tt),xt.reverseDepthBuffer&&f&&ot.buffers.depth.setReversed(!0),Ut=new Rp(R),vt=new Y0,T=new cm(R,tt,ot,vt,xt,Xt,Ut),y=new yp(x),O=new bp(x),X=new Uu(R),fe=new vp(R,X),j=new Ep(R,X,Ut,fe),Y=new Pp(R,j,X,Ut),Ot=new Cp(R,xt,T),nt=new Mp(vt),Tt=new X0(x,y,O,tt,xt,fe,nt),ut=new _m(x,vt),_t=new Z0,qt=new tm(tt),Nt=new gp(x,y,O,ot,Y,d,l),Mt=new rm(x,Y,xt),I=new xm(R,Ut,xt,ot),yt=new _p(R,tt,Ut),Kt=new Ap(R,tt,Ut),Ut.programs=Tt.programs,x.capabilities=xt,x.extensions=tt,x.properties=vt,x.renderLists=_t,x.shadowMap=Mt,x.state=ot,x.info=Ut}ft();const G=new gm(x,R);this.xr=G,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){const w=tt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=tt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(w){w!==void 0&&(H=w,this.setSize(V,J,!1))},this.getSize=function(w){return w.set(V,J)},this.setSize=function(w,U,B=!0){if(G.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=w,J=U,e.width=Math.floor(w*H),e.height=Math.floor(U*H),B===!0&&(e.style.width=w+"px",e.style.height=U+"px"),this.setViewport(0,0,w,U)},this.getDrawingBufferSize=function(w){return w.set(V*H,J*H).floor()},this.setDrawingBufferSize=function(w,U,B){V=w,J=U,H=B,e.width=Math.floor(w*B),e.height=Math.floor(U*B),this.setViewport(0,0,w,U)},this.getCurrentViewport=function(w){return w.copy(E)},this.getViewport=function(w){return w.copy(St)},this.setViewport=function(w,U,B,k){w.isVector4?St.set(w.x,w.y,w.z,w.w):St.set(w,U,B,k),ot.viewport(E.copy(St).multiplyScalar(H).round())},this.getScissor=function(w){return w.copy(Ht)},this.setScissor=function(w,U,B,k){w.isVector4?Ht.set(w.x,w.y,w.z,w.w):Ht.set(w,U,B,k),ot.scissor(F.copy(Ht).multiplyScalar(H).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(w){ot.setScissorTest(ee=w)},this.setOpaqueSort=function(w){ct=w},this.setTransparentSort=function(w){gt=w},this.getClearColor=function(w){return w.copy(Nt.getClearColor())},this.setClearColor=function(){Nt.setClearColor.apply(Nt,arguments)},this.getClearAlpha=function(){return Nt.getClearAlpha()},this.setClearAlpha=function(){Nt.setClearAlpha.apply(Nt,arguments)},this.clear=function(w=!0,U=!0,B=!0){let k=0;if(w){let N=!1;if(L!==null){const rt=L.texture.format;N=rt===fo||rt===uo||rt===ho}if(N){const rt=L.texture.type,pt=rt===Dn||rt===ci||rt===xs||rt===Vi||rt===oo||rt===lo,At=Nt.getClearColor(),Rt=Nt.getClearAlpha(),Bt=At.r,Vt=At.g,Ct=At.b;pt?(m[0]=Bt,m[1]=Vt,m[2]=Ct,m[3]=Rt,R.clearBufferuiv(R.COLOR,0,m)):(v[0]=Bt,v[1]=Vt,v[2]=Ct,v[3]=Rt,R.clearBufferiv(R.COLOR,0,v))}else k|=R.COLOR_BUFFER_BIT}U&&(k|=R.DEPTH_BUFFER_BIT),B&&(k|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),R.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",K,!1),e.removeEventListener("webglcontextrestored",mt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),_t.dispose(),qt.dispose(),vt.dispose(),y.dispose(),O.dispose(),Y.dispose(),fe.dispose(),I.dispose(),Tt.dispose(),G.dispose(),G.removeEventListener("sessionstart",Eo),G.removeEventListener("sessionend",Ao),Zn.stop()};function K(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function mt(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const w=Ut.autoReset,U=Mt.enabled,B=Mt.autoUpdate,k=Mt.needsUpdate,N=Mt.type;ft(),Ut.autoReset=w,Mt.enabled=U,Mt.autoUpdate=B,Mt.needsUpdate=k,Mt.type=N}function dt(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Gt(w){const U=w.target;U.removeEventListener("dispose",Gt),_e(U)}function _e(w){Ue(w),vt.remove(w)}function Ue(w){const U=vt.get(w).programs;U!==void 0&&(U.forEach(function(B){Tt.releaseProgram(B)}),w.isShaderMaterial&&Tt.releaseShaderCache(w))}this.renderBufferDirect=function(w,U,B,k,N,rt){U===null&&(U=jt);const pt=N.isMesh&&N.matrixWorld.determinant()<0,At=ah(w,U,B,k,N);ot.setMaterial(k,pt);let Rt=B.index,Bt=1;if(k.wireframe===!0){if(Rt=j.getWireframeAttribute(B),Rt===void 0)return;Bt=2}const Vt=B.drawRange,Ct=B.attributes.position;let Qt=Vt.start*Bt,de=(Vt.start+Vt.count)*Bt;rt!==null&&(Qt=Math.max(Qt,rt.start*Bt),de=Math.min(de,(rt.start+rt.count)*Bt)),Rt!==null?(Qt=Math.max(Qt,0),de=Math.min(de,Rt.count)):Ct!=null&&(Qt=Math.max(Qt,0),de=Math.min(de,Ct.count));const pe=de-Qt;if(pe<0||pe===1/0)return;fe.setup(N,k,At,B,Rt);let We,ne=yt;if(Rt!==null&&(We=X.get(Rt),ne=Kt,ne.setIndex(We)),N.isMesh)k.wireframe===!0?(ot.setLineWidth(k.wireframeLinewidth*it()),ne.setMode(R.LINES)):ne.setMode(R.TRIANGLES);else if(N.isLine){let Lt=k.linewidth;Lt===void 0&&(Lt=1),ot.setLineWidth(Lt*it()),N.isLineSegments?ne.setMode(R.LINES):N.isLineLoop?ne.setMode(R.LINE_LOOP):ne.setMode(R.LINE_STRIP)}else N.isPoints?ne.setMode(R.POINTS):N.isSprite&&ne.setMode(R.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)ne.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(tt.get("WEBGL_multi_draw"))ne.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Lt=N._multiDrawStarts,yn=N._multiDrawCounts,ie=N._multiDrawCount,rn=Rt?X.get(Rt).bytesPerElement:1,pi=vt.get(k).currentProgram.getUniforms();for(let qe=0;qe<ie;qe++)pi.setValue(R,"_gl_DrawID",qe),ne.render(Lt[qe]/rn,yn[qe])}else if(N.isInstancedMesh)ne.renderInstances(Qt,pe,N.count);else if(B.isInstancedBufferGeometry){const Lt=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,yn=Math.min(B.instanceCount,Lt);ne.renderInstances(Qt,pe,yn)}else ne.render(Qt,pe)};function re(w,U,B){w.transparent===!0&&w.side===Se&&w.forceSinglePass===!1?(w.side=Ve,w.needsUpdate=!0,Cs(w,U,B),w.side=qn,w.needsUpdate=!0,Cs(w,U,B),w.side=Se):Cs(w,U,B)}this.compile=function(w,U,B=null){B===null&&(B=w),p=qt.get(B),p.init(U),S.push(p),B.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),w!==B&&w.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();const k=new Set;return w.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const rt=N.material;if(rt)if(Array.isArray(rt))for(let pt=0;pt<rt.length;pt++){const At=rt[pt];re(At,B,N),k.add(At)}else re(rt,B,N),k.add(rt)}),S.pop(),p=null,k},this.compileAsync=function(w,U,B=null){const k=this.compile(w,U,B);return new Promise(N=>{function rt(){if(k.forEach(function(pt){vt.get(pt).currentProgram.isReady()&&k.delete(pt)}),k.size===0){N(w);return}setTimeout(rt,10)}tt.get("KHR_parallel_shader_compile")!==null?rt():setTimeout(rt,10)})};let sn=null;function Mn(w){sn&&sn(w)}function Eo(){Zn.stop()}function Ao(){Zn.start()}const Zn=new Oc;Zn.setAnimationLoop(Mn),typeof self<"u"&&Zn.setContext(self),this.setAnimationLoop=function(w){sn=w,G.setAnimationLoop(w),w===null?Zn.stop():Zn.start()},G.addEventListener("sessionstart",Eo),G.addEventListener("sessionend",Ao),this.render=function(w,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),G.enabled===!0&&G.isPresenting===!0&&(G.cameraAutoUpdate===!0&&G.updateCamera(U),U=G.getCamera()),w.isScene===!0&&w.onBeforeRender(x,w,U,L),p=qt.get(w,S.length),p.init(U),S.push(p),Dt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),q.setFromProjectionMatrix(Dt),bt=this.localClippingEnabled,st=nt.init(this.clippingPlanes,bt),g=_t.get(w,b.length),g.init(),b.push(g),G.enabled===!0&&G.isPresenting===!0){const rt=x.xr.getDepthSensingMesh();rt!==null&&Tr(rt,U,-1/0,x.sortObjects)}Tr(w,U,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(ct,gt),$=G.enabled===!1||G.isPresenting===!1||G.hasDepthSensing()===!1,$&&Nt.addToRenderList(g,w),this.info.render.frame++,st===!0&&nt.beginShadows();const B=p.state.shadowsArray;Mt.render(B,w,U),st===!0&&nt.endShadows(),this.info.autoReset===!0&&this.info.reset();const k=g.opaque,N=g.transmissive;if(p.setupLights(),U.isArrayCamera){const rt=U.cameras;if(N.length>0)for(let pt=0,At=rt.length;pt<At;pt++){const Rt=rt[pt];Co(k,N,w,Rt)}$&&Nt.render(w);for(let pt=0,At=rt.length;pt<At;pt++){const Rt=rt[pt];Ro(g,w,Rt,Rt.viewport)}}else N.length>0&&Co(k,N,w,U),$&&Nt.render(w),Ro(g,w,U);L!==null&&(T.updateMultisampleRenderTarget(L),T.updateRenderTargetMipmap(L)),w.isScene===!0&&w.onAfterRender(x,w,U),fe.resetDefaultState(),M=-1,_=null,S.pop(),S.length>0?(p=S[S.length-1],st===!0&&nt.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,b.pop(),b.length>0?g=b[b.length-1]:g=null};function Tr(w,U,B,k){if(w.visible===!1)return;if(w.layers.test(U.layers)){if(w.isGroup)B=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(U);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||q.intersectsSprite(w)){k&&Ft.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Dt);const pt=Y.update(w),At=w.material;At.visible&&g.push(w,pt,At,B,Ft.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||q.intersectsObject(w))){const pt=Y.update(w),At=w.material;if(k&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Ft.copy(w.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Ft.copy(pt.boundingSphere.center)),Ft.applyMatrix4(w.matrixWorld).applyMatrix4(Dt)),Array.isArray(At)){const Rt=pt.groups;for(let Bt=0,Vt=Rt.length;Bt<Vt;Bt++){const Ct=Rt[Bt],Qt=At[Ct.materialIndex];Qt&&Qt.visible&&g.push(w,pt,Qt,B,Ft.z,Ct)}}else At.visible&&g.push(w,pt,At,B,Ft.z,null)}}const rt=w.children;for(let pt=0,At=rt.length;pt<At;pt++)Tr(rt[pt],U,B,k)}function Ro(w,U,B,k){const N=w.opaque,rt=w.transmissive,pt=w.transparent;p.setupLightsView(B),st===!0&&nt.setGlobalState(x.clippingPlanes,B),k&&ot.viewport(E.copy(k)),N.length>0&&Rs(N,U,B),rt.length>0&&Rs(rt,U,B),pt.length>0&&Rs(pt,U,B),ot.buffers.depth.setTest(!0),ot.buffers.depth.setMask(!0),ot.buffers.color.setMask(!0),ot.setPolygonOffset(!1)}function Co(w,U,B,k){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[k.id]===void 0&&(p.state.transmissionRenderTarget[k.id]=new nn(1,1,{generateMipmaps:!0,type:tt.has("EXT_color_buffer_half_float")||tt.has("EXT_color_buffer_float")?mn:Dn,minFilter:ai,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Jt.workingColorSpace}));const rt=p.state.transmissionRenderTarget[k.id],pt=k.viewport||E;rt.setSize(pt.z,pt.w);const At=x.getRenderTarget();x.setRenderTarget(rt),x.getClearColor(W),Z=x.getClearAlpha(),Z<1&&x.setClearColor(16777215,.5),x.clear(),$&&Nt.render(B);const Rt=x.toneMapping;x.toneMapping=Yn;const Bt=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),p.setupLightsView(k),st===!0&&nt.setGlobalState(x.clippingPlanes,k),Rs(w,B,k),T.updateMultisampleRenderTarget(rt),T.updateRenderTargetMipmap(rt),tt.has("WEBGL_multisampled_render_to_texture")===!1){let Vt=!1;for(let Ct=0,Qt=U.length;Ct<Qt;Ct++){const de=U[Ct],pe=de.object,We=de.geometry,ne=de.material,Lt=de.group;if(ne.side===Se&&pe.layers.test(k.layers)){const yn=ne.side;ne.side=Ve,ne.needsUpdate=!0,Po(pe,B,k,We,ne,Lt),ne.side=yn,ne.needsUpdate=!0,Vt=!0}}Vt===!0&&(T.updateMultisampleRenderTarget(rt),T.updateRenderTargetMipmap(rt))}x.setRenderTarget(At),x.setClearColor(W,Z),Bt!==void 0&&(k.viewport=Bt),x.toneMapping=Rt}function Rs(w,U,B){const k=U.isScene===!0?U.overrideMaterial:null;for(let N=0,rt=w.length;N<rt;N++){const pt=w[N],At=pt.object,Rt=pt.geometry,Bt=k===null?pt.material:k,Vt=pt.group;At.layers.test(B.layers)&&Po(At,U,B,Rt,Bt,Vt)}}function Po(w,U,B,k,N,rt){w.onBeforeRender(x,U,B,k,N,rt),w.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),N.onBeforeRender(x,U,B,k,w,rt),N.transparent===!0&&N.side===Se&&N.forceSinglePass===!1?(N.side=Ve,N.needsUpdate=!0,x.renderBufferDirect(B,U,k,N,w,rt),N.side=qn,N.needsUpdate=!0,x.renderBufferDirect(B,U,k,N,w,rt),N.side=Se):x.renderBufferDirect(B,U,k,N,w,rt),w.onAfterRender(x,U,B,k,N,rt)}function Cs(w,U,B){U.isScene!==!0&&(U=jt);const k=vt.get(w),N=p.state.lights,rt=p.state.shadowsArray,pt=N.state.version,At=Tt.getParameters(w,N.state,rt,U,B),Rt=Tt.getProgramCacheKey(At);let Bt=k.programs;k.environment=w.isMeshStandardMaterial?U.environment:null,k.fog=U.fog,k.envMap=(w.isMeshStandardMaterial?O:y).get(w.envMap||k.environment),k.envMapRotation=k.environment!==null&&w.envMap===null?U.environmentRotation:w.envMapRotation,Bt===void 0&&(w.addEventListener("dispose",Gt),Bt=new Map,k.programs=Bt);let Vt=Bt.get(Rt);if(Vt!==void 0){if(k.currentProgram===Vt&&k.lightsStateVersion===pt)return Do(w,At),Vt}else At.uniforms=Tt.getUniforms(w),w.onBeforeCompile(At,x),Vt=Tt.acquireProgram(At,Rt),Bt.set(Rt,Vt),k.uniforms=At.uniforms;const Ct=k.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ct.clippingPlanes=nt.uniform),Do(w,At),k.needsLights=lh(w),k.lightsStateVersion=pt,k.needsLights&&(Ct.ambientLightColor.value=N.state.ambient,Ct.lightProbe.value=N.state.probe,Ct.directionalLights.value=N.state.directional,Ct.directionalLightShadows.value=N.state.directionalShadow,Ct.spotLights.value=N.state.spot,Ct.spotLightShadows.value=N.state.spotShadow,Ct.rectAreaLights.value=N.state.rectArea,Ct.ltc_1.value=N.state.rectAreaLTC1,Ct.ltc_2.value=N.state.rectAreaLTC2,Ct.pointLights.value=N.state.point,Ct.pointLightShadows.value=N.state.pointShadow,Ct.hemisphereLights.value=N.state.hemi,Ct.directionalShadowMap.value=N.state.directionalShadowMap,Ct.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Ct.spotShadowMap.value=N.state.spotShadowMap,Ct.spotLightMatrix.value=N.state.spotLightMatrix,Ct.spotLightMap.value=N.state.spotLightMap,Ct.pointShadowMap.value=N.state.pointShadowMap,Ct.pointShadowMatrix.value=N.state.pointShadowMatrix),k.currentProgram=Vt,k.uniformsList=null,Vt}function Lo(w){if(w.uniformsList===null){const U=w.currentProgram.getUniforms();w.uniformsList=dr.seqWithValue(U.seq,w.uniforms)}return w.uniformsList}function Do(w,U){const B=vt.get(w);B.outputColorSpace=U.outputColorSpace,B.batching=U.batching,B.batchingColor=U.batchingColor,B.instancing=U.instancing,B.instancingColor=U.instancingColor,B.instancingMorph=U.instancingMorph,B.skinning=U.skinning,B.morphTargets=U.morphTargets,B.morphNormals=U.morphNormals,B.morphColors=U.morphColors,B.morphTargetsCount=U.morphTargetsCount,B.numClippingPlanes=U.numClippingPlanes,B.numIntersection=U.numClipIntersection,B.vertexAlphas=U.vertexAlphas,B.vertexTangents=U.vertexTangents,B.toneMapping=U.toneMapping}function ah(w,U,B,k,N){U.isScene!==!0&&(U=jt),T.resetTextureUnits();const rt=U.fog,pt=k.isMeshStandardMaterial?U.environment:null,At=L===null?x.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:qi,Rt=(k.isMeshStandardMaterial?O:y).get(k.envMap||pt),Bt=k.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,Vt=!!B.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Ct=!!B.morphAttributes.position,Qt=!!B.morphAttributes.normal,de=!!B.morphAttributes.color;let pe=Yn;k.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(pe=x.toneMapping);const We=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,ne=We!==void 0?We.length:0,Lt=vt.get(k),yn=p.state.lights;if(st===!0&&(bt===!0||w!==_)){const Qe=w===_&&k.id===M;nt.setState(k,w,Qe)}let ie=!1;k.version===Lt.__version?(Lt.needsLights&&Lt.lightsStateVersion!==yn.state.version||Lt.outputColorSpace!==At||N.isBatchedMesh&&Lt.batching===!1||!N.isBatchedMesh&&Lt.batching===!0||N.isBatchedMesh&&Lt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Lt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Lt.instancing===!1||!N.isInstancedMesh&&Lt.instancing===!0||N.isSkinnedMesh&&Lt.skinning===!1||!N.isSkinnedMesh&&Lt.skinning===!0||N.isInstancedMesh&&Lt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Lt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Lt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Lt.instancingMorph===!1&&N.morphTexture!==null||Lt.envMap!==Rt||k.fog===!0&&Lt.fog!==rt||Lt.numClippingPlanes!==void 0&&(Lt.numClippingPlanes!==nt.numPlanes||Lt.numIntersection!==nt.numIntersection)||Lt.vertexAlphas!==Bt||Lt.vertexTangents!==Vt||Lt.morphTargets!==Ct||Lt.morphNormals!==Qt||Lt.morphColors!==de||Lt.toneMapping!==pe||Lt.morphTargetsCount!==ne)&&(ie=!0):(ie=!0,Lt.__version=k.version);let rn=Lt.currentProgram;ie===!0&&(rn=Cs(k,U,N));let pi=!1,qe=!1,ji=!1;const me=rn.getUniforms(),un=Lt.uniforms;if(ot.useProgram(rn.program)&&(pi=!0,qe=!0,ji=!0),k.id!==M&&(M=k.id,qe=!0),pi||_!==w){ot.buffers.depth.getReversed()?(at.copy(w.projectionMatrix),hu(at),uu(at),me.setValue(R,"projectionMatrix",at)):me.setValue(R,"projectionMatrix",w.projectionMatrix),me.setValue(R,"viewMatrix",w.matrixWorldInverse);const Un=me.map.cameraPosition;Un!==void 0&&Un.setValue(R,zt.setFromMatrixPosition(w.matrixWorld)),xt.logarithmicDepthBuffer&&me.setValue(R,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&me.setValue(R,"isOrthographic",w.isOrthographicCamera===!0),_!==w&&(_=w,qe=!0,ji=!0)}if(N.isSkinnedMesh){me.setOptional(R,N,"bindMatrix"),me.setOptional(R,N,"bindMatrixInverse");const Qe=N.skeleton;Qe&&(Qe.boneTexture===null&&Qe.computeBoneTexture(),me.setValue(R,"boneTexture",Qe.boneTexture,T))}N.isBatchedMesh&&(me.setOptional(R,N,"batchingTexture"),me.setValue(R,"batchingTexture",N._matricesTexture,T),me.setOptional(R,N,"batchingIdTexture"),me.setValue(R,"batchingIdTexture",N._indirectTexture,T),me.setOptional(R,N,"batchingColorTexture"),N._colorsTexture!==null&&me.setValue(R,"batchingColorTexture",N._colorsTexture,T));const Qi=B.morphAttributes;if((Qi.position!==void 0||Qi.normal!==void 0||Qi.color!==void 0)&&Ot.update(N,B,rn),(qe||Lt.receiveShadow!==N.receiveShadow)&&(Lt.receiveShadow=N.receiveShadow,me.setValue(R,"receiveShadow",N.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(un.envMap.value=Rt,un.flipEnvMap.value=Rt.isCubeTexture&&Rt.isRenderTargetTexture===!1?-1:1),k.isMeshStandardMaterial&&k.envMap===null&&U.environment!==null&&(un.envMapIntensity.value=U.environmentIntensity),qe&&(me.setValue(R,"toneMappingExposure",x.toneMappingExposure),Lt.needsLights&&oh(un,ji),rt&&k.fog===!0&&ut.refreshFogUniforms(un,rt),ut.refreshMaterialUniforms(un,k,H,J,p.state.transmissionRenderTarget[w.id]),dr.upload(R,Lo(Lt),un,T)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(dr.upload(R,Lo(Lt),un,T),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&me.setValue(R,"center",N.center),me.setValue(R,"modelViewMatrix",N.modelViewMatrix),me.setValue(R,"normalMatrix",N.normalMatrix),me.setValue(R,"modelMatrix",N.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const Qe=k.uniformsGroups;for(let Un=0,Nn=Qe.length;Un<Nn;Un++){const Io=Qe[Un];I.update(Io,rn),I.bind(Io,rn)}}return rn}function oh(w,U){w.ambientLightColor.needsUpdate=U,w.lightProbe.needsUpdate=U,w.directionalLights.needsUpdate=U,w.directionalLightShadows.needsUpdate=U,w.pointLights.needsUpdate=U,w.pointLightShadows.needsUpdate=U,w.spotLights.needsUpdate=U,w.spotLightShadows.needsUpdate=U,w.rectAreaLights.needsUpdate=U,w.hemisphereLights.needsUpdate=U}function lh(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(w,U,B){vt.get(w.texture).__webglTexture=U,vt.get(w.depthTexture).__webglTexture=B;const k=vt.get(w);k.__hasExternalTextures=!0,k.__autoAllocateDepthBuffer=B===void 0,k.__autoAllocateDepthBuffer||tt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,U){const B=vt.get(w);B.__webglFramebuffer=U,B.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(w,U=0,B=0){L=w,C=U,A=B;let k=!0,N=null,rt=!1,pt=!1;if(w){const Rt=vt.get(w);if(Rt.__useDefaultFramebuffer!==void 0)ot.bindFramebuffer(R.FRAMEBUFFER,null),k=!1;else if(Rt.__webglFramebuffer===void 0)T.setupRenderTarget(w);else if(Rt.__hasExternalTextures)T.rebindTextures(w,vt.get(w.texture).__webglTexture,vt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Ct=w.depthTexture;if(Rt.__boundDepthTexture!==Ct){if(Ct!==null&&vt.has(Ct)&&(w.width!==Ct.image.width||w.height!==Ct.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");T.setupDepthRenderbuffer(w)}}const Bt=w.texture;(Bt.isData3DTexture||Bt.isDataArrayTexture||Bt.isCompressedArrayTexture)&&(pt=!0);const Vt=vt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Vt[U])?N=Vt[U][B]:N=Vt[U],rt=!0):w.samples>0&&T.useMultisampledRTT(w)===!1?N=vt.get(w).__webglMultisampledFramebuffer:Array.isArray(Vt)?N=Vt[B]:N=Vt,E.copy(w.viewport),F.copy(w.scissor),z=w.scissorTest}else E.copy(St).multiplyScalar(H).floor(),F.copy(Ht).multiplyScalar(H).floor(),z=ee;if(ot.bindFramebuffer(R.FRAMEBUFFER,N)&&k&&ot.drawBuffers(w,N),ot.viewport(E),ot.scissor(F),ot.setScissorTest(z),rt){const Rt=vt.get(w.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+U,Rt.__webglTexture,B)}else if(pt){const Rt=vt.get(w.texture),Bt=U||0;R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,Rt.__webglTexture,B||0,Bt)}M=-1},this.readRenderTargetPixels=function(w,U,B,k,N,rt,pt){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=vt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&pt!==void 0&&(At=At[pt]),At){ot.bindFramebuffer(R.FRAMEBUFFER,At);try{const Rt=w.texture,Bt=Rt.format,Vt=Rt.type;if(!xt.textureFormatReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xt.textureTypeReadable(Vt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=w.width-k&&B>=0&&B<=w.height-N&&R.readPixels(U,B,k,N,Xt.convert(Bt),Xt.convert(Vt),rt)}finally{const Rt=L!==null?vt.get(L).__webglFramebuffer:null;ot.bindFramebuffer(R.FRAMEBUFFER,Rt)}}},this.readRenderTargetPixelsAsync=async function(w,U,B,k,N,rt,pt){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=vt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&pt!==void 0&&(At=At[pt]),At){const Rt=w.texture,Bt=Rt.format,Vt=Rt.type;if(!xt.textureFormatReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xt.textureTypeReadable(Vt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=w.width-k&&B>=0&&B<=w.height-N){ot.bindFramebuffer(R.FRAMEBUFFER,At);const Ct=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,Ct),R.bufferData(R.PIXEL_PACK_BUFFER,rt.byteLength,R.STREAM_READ),R.readPixels(U,B,k,N,Xt.convert(Bt),Xt.convert(Vt),0);const Qt=L!==null?vt.get(L).__webglFramebuffer:null;ot.bindFramebuffer(R.FRAMEBUFFER,Qt);const de=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await cu(R,de,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,Ct),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,rt),R.deleteBuffer(Ct),R.deleteSync(de),rt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,U=null,B=0){w.isTexture!==!0&&(fs("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,w=arguments[1]);const k=Math.pow(2,-B),N=Math.floor(w.image.width*k),rt=Math.floor(w.image.height*k),pt=U!==null?U.x:0,At=U!==null?U.y:0;T.setTexture2D(w,0),R.copyTexSubImage2D(R.TEXTURE_2D,B,0,0,pt,At,N,rt),ot.unbindTexture()},this.copyTextureToTexture=function(w,U,B=null,k=null,N=0){w.isTexture!==!0&&(fs("WebGLRenderer: copyTextureToTexture function signature has changed."),k=arguments[0]||null,w=arguments[1],U=arguments[2],N=arguments[3]||0,B=null);let rt,pt,At,Rt,Bt,Vt,Ct,Qt,de;const pe=w.isCompressedTexture?w.mipmaps[N]:w.image;B!==null?(rt=B.max.x-B.min.x,pt=B.max.y-B.min.y,At=B.isBox3?B.max.z-B.min.z:1,Rt=B.min.x,Bt=B.min.y,Vt=B.isBox3?B.min.z:0):(rt=pe.width,pt=pe.height,At=pe.depth||1,Rt=0,Bt=0,Vt=0),k!==null?(Ct=k.x,Qt=k.y,de=k.z):(Ct=0,Qt=0,de=0);const We=Xt.convert(U.format),ne=Xt.convert(U.type);let Lt;U.isData3DTexture?(T.setTexture3D(U,0),Lt=R.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(T.setTexture2DArray(U,0),Lt=R.TEXTURE_2D_ARRAY):(T.setTexture2D(U,0),Lt=R.TEXTURE_2D),R.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,U.flipY),R.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),R.pixelStorei(R.UNPACK_ALIGNMENT,U.unpackAlignment);const yn=R.getParameter(R.UNPACK_ROW_LENGTH),ie=R.getParameter(R.UNPACK_IMAGE_HEIGHT),rn=R.getParameter(R.UNPACK_SKIP_PIXELS),pi=R.getParameter(R.UNPACK_SKIP_ROWS),qe=R.getParameter(R.UNPACK_SKIP_IMAGES);R.pixelStorei(R.UNPACK_ROW_LENGTH,pe.width),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,pe.height),R.pixelStorei(R.UNPACK_SKIP_PIXELS,Rt),R.pixelStorei(R.UNPACK_SKIP_ROWS,Bt),R.pixelStorei(R.UNPACK_SKIP_IMAGES,Vt);const ji=w.isDataArrayTexture||w.isData3DTexture,me=U.isDataArrayTexture||U.isData3DTexture;if(w.isRenderTargetTexture||w.isDepthTexture){const un=vt.get(w),Qi=vt.get(U),Qe=vt.get(un.__renderTarget),Un=vt.get(Qi.__renderTarget);ot.bindFramebuffer(R.READ_FRAMEBUFFER,Qe.__webglFramebuffer),ot.bindFramebuffer(R.DRAW_FRAMEBUFFER,Un.__webglFramebuffer);for(let Nn=0;Nn<At;Nn++)ji&&R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,vt.get(w).__webglTexture,N,Vt+Nn),w.isDepthTexture?(me&&R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,vt.get(U).__webglTexture,N,de+Nn),R.blitFramebuffer(Rt,Bt,rt,pt,Ct,Qt,rt,pt,R.DEPTH_BUFFER_BIT,R.NEAREST)):me?R.copyTexSubImage3D(Lt,N,Ct,Qt,de+Nn,Rt,Bt,rt,pt):R.copyTexSubImage2D(Lt,N,Ct,Qt,de+Nn,Rt,Bt,rt,pt);ot.bindFramebuffer(R.READ_FRAMEBUFFER,null),ot.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else me?w.isDataTexture||w.isData3DTexture?R.texSubImage3D(Lt,N,Ct,Qt,de,rt,pt,At,We,ne,pe.data):U.isCompressedArrayTexture?R.compressedTexSubImage3D(Lt,N,Ct,Qt,de,rt,pt,At,We,pe.data):R.texSubImage3D(Lt,N,Ct,Qt,de,rt,pt,At,We,ne,pe):w.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,N,Ct,Qt,rt,pt,We,ne,pe.data):w.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,N,Ct,Qt,pe.width,pe.height,We,pe.data):R.texSubImage2D(R.TEXTURE_2D,N,Ct,Qt,rt,pt,We,ne,pe);R.pixelStorei(R.UNPACK_ROW_LENGTH,yn),R.pixelStorei(R.UNPACK_IMAGE_HEIGHT,ie),R.pixelStorei(R.UNPACK_SKIP_PIXELS,rn),R.pixelStorei(R.UNPACK_SKIP_ROWS,pi),R.pixelStorei(R.UNPACK_SKIP_IMAGES,qe),N===0&&U.generateMipmaps&&R.generateMipmap(Lt),ot.unbindTexture()},this.copyTextureToTexture3D=function(w,U,B=null,k=null,N=0){return w.isTexture!==!0&&(fs("WebGLRenderer: copyTextureToTexture3D function signature has changed."),B=arguments[0]||null,k=arguments[1]||null,w=arguments[2],U=arguments[3],N=arguments[4]||0),fs('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,U,B,k,N)},this.initRenderTarget=function(w){vt.get(w).__webglFramebuffer===void 0&&T.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?T.setTextureCube(w,0):w.isData3DTexture?T.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?T.setTexture2DArray(w,0):T.setTexture2D(w,0),ot.unbindTexture()},this.resetState=function(){C=0,A=0,L=null,ot.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Jt._getUnpackColorSpace()}}class _o{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new It(t),this.density=e}clone(){return new _o(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class ym extends xe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _n,this.environmentIntensity=1,this.environmentRotation=new _n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Sm{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=$a,this.updateRanges=[],this.version=0,this.uuid=gn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=gn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=gn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const He=new P;class vr{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyMatrix4(t),this.setXYZ(e,He.x,He.y,He.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.applyNormalMatrix(t),this.setXYZ(e,He.x,He.y,He.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)He.fromBufferAttribute(this,e),He.transformDirection(t),this.setXYZ(e,He.x,He.y,He.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=cn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=le(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=le(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=cn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=cn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=cn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=cn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=le(e,this.array),n=le(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=le(e,this.array),n=le(n,this.array),i=le(i,this.array),r=le(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new ge(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new vr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Vc extends di{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new It(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Ci;const ss=new P,Pi=new P,Li=new P,Di=new Q,rs=new Q,Wc=new se,Js=new P,as=new P,js=new P,Ll=new Q,ta=new Q,Dl=new Q;class wm extends xe{constructor(t=new Vc){if(super(),this.isSprite=!0,this.type="Sprite",Ci===void 0){Ci=new Me;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Sm(e,5);Ci.setIndex([0,1,2,0,2,3]),Ci.setAttribute("position",new vr(n,3,0,!1)),Ci.setAttribute("uv",new vr(n,2,3,!1))}this.geometry=Ci,this.material=t,this.center=new Q(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Pi.setFromMatrixScale(this.matrixWorld),Wc.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Li.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Pi.multiplyScalar(-Li.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const a=this.center;Qs(Js.set(-.5,-.5,0),Li,a,Pi,i,r),Qs(as.set(.5,-.5,0),Li,a,Pi,i,r),Qs(js.set(.5,.5,0),Li,a,Pi,i,r),Ll.set(0,0),ta.set(1,0),Dl.set(1,1);let o=t.ray.intersectTriangle(Js,as,js,!1,ss);if(o===null&&(Qs(as.set(-.5,.5,0),Li,a,Pi,i,r),ta.set(0,1),o=t.ray.intersectTriangle(Js,js,as,!1,ss),o===null))return;const l=t.ray.origin.distanceTo(ss);l<t.near||l>t.far||e.push({distance:l,point:ss.clone(),uv:en.getInterpolation(ss,Js,as,js,Ll,ta,Dl,new Q),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Qs(s,t,e,n,i,r){Di.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(rs.x=r*Di.x-i*Di.y,rs.y=i*Di.x+r*Di.y):rs.copy(Di),s.copy(t),s.x+=rs.x,s.y+=rs.y,s.applyMatrix4(Wc)}class bm extends Be{constructor(t=null,e=1,n=1,i,r,a,o,l,c=je,h=je,u,f){super(null,a,o,l,c,h,i,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Il extends ge{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ii=new se,Ul=new se,tr=[],Nl=new fi,Tm=new se,os=new te,ls=new Ki;class Em extends te{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Il(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Tm)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new fi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ii),Nl.copy(t.boundingBox).applyMatrix4(Ii),this.boundingBox.union(Nl)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ki),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ii),ls.copy(t.boundingSphere).applyMatrix4(Ii),this.boundingSphere.union(ls)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(os.geometry=this.geometry,os.material=this.material,os.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ls.copy(this.boundingSphere),ls.applyMatrix4(n),t.ray.intersectsSphere(ls)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Ii),Ul.multiplyMatrices(n,Ii),os.matrixWorld=Ul,os.raycast(t,tr);for(let a=0,o=tr.length;a<o;a++){const l=tr[a];l.instanceId=r,l.object=this,e.push(l)}tr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Il(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new bm(new Float32Array(i*this.count),i,this.count,co,pn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Am extends di{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new It(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Fl=new se,ja=new Cc,er=new Ki,nr=new P;class xo extends xe{constructor(t=new Me,e=new Am){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),er.copy(n.boundingSphere),er.applyMatrix4(i),er.radius+=r,t.ray.intersectsSphere(er)===!1)return;Fl.copy(i).invert(),ja.copy(t.ray).applyMatrix4(Fl);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){const f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let m=f,v=d;m<v;m++){const g=c.getX(m);nr.fromBufferAttribute(u,g),Ol(nr,g,l,i,t,e,this)}}else{const f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let m=f,v=d;m<v;m++)nr.fromBufferAttribute(u,m),Ol(nr,m,l,i,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Ol(s,t,e,n,i,r,a){const o=ja.distanceSqToPoint(s);if(o<e){const l=new P;ja.closestPointToPoint(s,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class Ss extends Be{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class xn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);const h=n[i],f=n[i+1]-h,d=(a-h)/f;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new Q:new P);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new P,i=[],r=[],a=[],o=new P,l=new se;for(let d=0;d<=t;d++){const m=d/t;i[d]=this.getTangentAt(m,new P)}r[0]=new P,a[0]=new P;let c=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(De(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(o,m))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(De(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],d*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Mo extends xn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Q){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Rm extends Mo{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function yo(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,i(a,o,f,d)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const ir=new P,ea=new yo,na=new yo,ia=new yo;class Cm extends xn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new P){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(ir.subVectors(i[0],i[1]).add(i[0]),c=ir);const u=i[o%r],f=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(ir.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=ir),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let m=Math.pow(c.distanceToSquared(u),d),v=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),ea.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,m,v,g),na.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,m,v,g),ia.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,m,v,g)}else this.curveType==="catmullrom"&&(ea.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),na.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),ia.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(ea.calc(l),na.calc(l),ia.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new P().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function zl(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function Pm(s,t){const e=1-s;return e*e*t}function Lm(s,t){return 2*(1-s)*s*t}function Dm(s,t){return s*s*t}function gs(s,t,e,n){return Pm(s,t)+Lm(s,e)+Dm(s,n)}function Im(s,t){const e=1-s;return e*e*e*t}function Um(s,t){const e=1-s;return 3*e*e*s*t}function Nm(s,t){return 3*(1-s)*s*s*t}function Fm(s,t){return s*s*s*t}function vs(s,t,e,n,i){return Im(s,t)+Um(s,e)+Nm(s,n)+Fm(s,i)}class Xc extends xn{constructor(t=new Q,e=new Q,n=new Q,i=new Q){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new Q){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(vs(t,i.x,r.x,a.x,o.x),vs(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Om extends xn{constructor(t=new P,e=new P,n=new P,i=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new P){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(vs(t,i.x,r.x,a.x,o.x),vs(t,i.y,r.y,a.y,o.y),vs(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Yc extends xn{constructor(t=new Q,e=new Q){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Q){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Q){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class zm extends xn{constructor(t=new P,e=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new P){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new P){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class qc extends xn{constructor(t=new Q,e=new Q,n=new Q){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Q){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(gs(t,i.x,r.x,a.x),gs(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Bm extends xn{constructor(t=new P,e=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new P){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(gs(t,i.x,r.x,a.x),gs(t,i.y,r.y,a.y),gs(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Zc extends xn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Q){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(zl(o,l.x,c.x,h.x,u.x),zl(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new Q().fromArray(i))}return this}}var Qa=Object.freeze({__proto__:null,ArcCurve:Rm,CatmullRomCurve3:Cm,CubicBezierCurve:Xc,CubicBezierCurve3:Om,EllipseCurve:Mo,LineCurve:Yc,LineCurve3:zm,QuadraticBezierCurve:qc,QuadraticBezierCurve3:Bm,SplineCurve:Zc});class km extends xn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Qa[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Qa[i.type]().fromJSON(i))}return this}}class Bl extends km{constructor(t){super(),this.type="Path",this.currentPoint=new Q,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Yc(this.currentPoint.clone(),new Q(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new qc(this.currentPoint.clone(),new Q(t,e),new Q(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new Xc(this.currentPoint.clone(),new Q(t,e),new Q(n,i),new Q(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Zc(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,l){const c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,i,r,a,o,l),this}absellipse(t,e,n,i,r,a,o,l){const c=new Mo(t,e,n,i,r,a,o,l);if(this.curves.length>0){const u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);const h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class hi extends Me{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],l=[],c=new P,h=new Q;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=n+u/e*i;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new ce(a,3)),this.setAttribute("normal",new ce(o,3)),this.setAttribute("uv",new ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hi(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Et extends Me{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],u=[],f=[],d=[];let m=0;const v=[],g=n/2;let p=0;b(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new ce(u,3)),this.setAttribute("normal",new ce(f,3)),this.setAttribute("uv",new ce(d,2));function b(){const x=new P,D=new P;let C=0;const A=(e-t)/n;for(let L=0;L<=r;L++){const M=[],_=L/r,E=_*(e-t)+t;for(let F=0;F<=i;F++){const z=F/i,W=z*l+o,Z=Math.sin(W),V=Math.cos(W);D.x=E*Z,D.y=-_*n+g,D.z=E*V,u.push(D.x,D.y,D.z),x.set(Z,A,V).normalize(),f.push(x.x,x.y,x.z),d.push(z,1-_),M.push(m++)}v.push(M)}for(let L=0;L<i;L++)for(let M=0;M<r;M++){const _=v[M][L],E=v[M+1][L],F=v[M+1][L+1],z=v[M][L+1];(t>0||M!==0)&&(h.push(_,E,z),C+=3),(e>0||M!==r-1)&&(h.push(E,F,z),C+=3)}c.addGroup(p,C,0),p+=C}function S(x){const D=m,C=new Q,A=new P;let L=0;const M=x===!0?t:e,_=x===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,g*_,0),f.push(0,_,0),d.push(.5,.5),m++;const E=m;for(let F=0;F<=i;F++){const W=F/i*l+o,Z=Math.cos(W),V=Math.sin(W);A.x=M*V,A.y=g*_,A.z=M*Z,u.push(A.x,A.y,A.z),f.push(0,_,0),C.x=Z*.5+.5,C.y=V*.5*_+.5,d.push(C.x,C.y),m++}for(let F=0;F<i;F++){const z=D+F,W=E+F;x===!0?h.push(W,W+1,z):h.push(W+1,W,z),L+=3}c.addGroup(p,L,x===!0?1:2),p+=L}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Et(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class ye extends Et{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new ye(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class As extends Me{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),c(n),h(),this.setAttribute("position",new ce(r,3)),this.setAttribute("normal",new ce(r.slice(),3)),this.setAttribute("uv",new ce(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(b){const S=new P,x=new P,D=new P;for(let C=0;C<e.length;C+=3)d(e[C+0],S),d(e[C+1],x),d(e[C+2],D),l(S,x,D,b)}function l(b,S,x,D){const C=D+1,A=[];for(let L=0;L<=C;L++){A[L]=[];const M=b.clone().lerp(x,L/C),_=S.clone().lerp(x,L/C),E=C-L;for(let F=0;F<=E;F++)F===0&&L===C?A[L][F]=M:A[L][F]=M.clone().lerp(_,F/E)}for(let L=0;L<C;L++)for(let M=0;M<2*(C-L)-1;M++){const _=Math.floor(M/2);M%2===0?(f(A[L][_+1]),f(A[L+1][_]),f(A[L][_])):(f(A[L][_+1]),f(A[L+1][_+1]),f(A[L+1][_]))}}function c(b){const S=new P;for(let x=0;x<r.length;x+=3)S.x=r[x+0],S.y=r[x+1],S.z=r[x+2],S.normalize().multiplyScalar(b),r[x+0]=S.x,r[x+1]=S.y,r[x+2]=S.z}function h(){const b=new P;for(let S=0;S<r.length;S+=3){b.x=r[S+0],b.y=r[S+1],b.z=r[S+2];const x=g(b)/2/Math.PI+.5,D=p(b)/Math.PI+.5;a.push(x,1-D)}m(),u()}function u(){for(let b=0;b<a.length;b+=6){const S=a[b+0],x=a[b+2],D=a[b+4],C=Math.max(S,x,D),A=Math.min(S,x,D);C>.9&&A<.1&&(S<.2&&(a[b+0]+=1),x<.2&&(a[b+2]+=1),D<.2&&(a[b+4]+=1))}}function f(b){r.push(b.x,b.y,b.z)}function d(b,S){const x=b*3;S.x=t[x+0],S.y=t[x+1],S.z=t[x+2]}function m(){const b=new P,S=new P,x=new P,D=new P,C=new Q,A=new Q,L=new Q;for(let M=0,_=0;M<r.length;M+=9,_+=6){b.set(r[M+0],r[M+1],r[M+2]),S.set(r[M+3],r[M+4],r[M+5]),x.set(r[M+6],r[M+7],r[M+8]),C.set(a[_+0],a[_+1]),A.set(a[_+2],a[_+3]),L.set(a[_+4],a[_+5]),D.copy(b).add(S).add(x).divideScalar(3);const E=g(D);v(C,_+0,b,E),v(A,_+2,S,E),v(L,_+4,x,E)}}function v(b,S,x,D){D<0&&b.x===1&&(a[S]=b.x-1),x.x===0&&x.z===0&&(a[S]=D/2/Math.PI+.5)}function g(b){return Math.atan2(b.z,-b.x)}function p(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new As(t.vertices,t.indices,t.radius,t.details)}}class wr extends As{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new wr(t.radius,t.detail)}}class Kc extends Bl{constructor(t){super(t),this.uuid=gn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new Bl().fromJSON(i))}return this}}const Hm={triangulate:function(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let r=$c(s,0,i,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,l,c,h,u,f,d;if(n&&(r=Ym(s,t,r,e)),s.length>80*e){o=c=s[0],l=h=s[1];for(let m=e;m<i;m+=e)u=s[m],f=s[m+1],u<o&&(o=u),f<l&&(l=f),u>c&&(c=u),f>h&&(h=f);d=Math.max(c-o,h-l),d=d!==0?32767/d:0}return ws(r,a,e,o,l,d,0),a}};function $c(s,t,e,n,i){let r,a;if(i===ig(s,t,e,n)>0)for(r=t;r<e;r+=n)a=kl(r,s[r],s[r+1],a);else for(r=e-n;r>=t;r-=n)a=kl(r,s[r],s[r+1],a);return a&&br(a,a.next)&&(Ts(a),a=a.next),a}function ui(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(br(e,e.next)||ve(e.prev,e,e.next)===0)){if(Ts(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ws(s,t,e,n,i,r,a){if(!s)return;!a&&r&&Jm(s,n,i,r);let o=s,l,c;for(;s.prev!==s.next;){if(l=s.prev,c=s.next,r?Vm(s,n,i,r):Gm(s)){t.push(l.i/e|0),t.push(s.i/e|0),t.push(c.i/e|0),Ts(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=Wm(ui(s),t,e),ws(s,t,e,n,i,r,2)):a===2&&Xm(s,t,e,n,i,r):ws(ui(s),t,e,n,i,r,1);break}}}function Gm(s){const t=s.prev,e=s,n=s.next;if(ve(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=i<r?i<a?i:a:r<a?r:a,u=o<l?o<c?o:c:l<c?l:c,f=i>r?i>a?i:a:r>a?r:a,d=o>l?o>c?o:c:l>c?l:c;let m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=f&&m.y>=u&&m.y<=d&&Fi(i,o,r,l,a,c,m.x,m.y)&&ve(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Vm(s,t,e,n){const i=s.prev,r=s,a=s.next;if(ve(i,r,a)>=0)return!1;const o=i.x,l=r.x,c=a.x,h=i.y,u=r.y,f=a.y,d=o<l?o<c?o:c:l<c?l:c,m=h<u?h<f?h:f:u<f?u:f,v=o>l?o>c?o:c:l>c?l:c,g=h>u?h>f?h:f:u>f?u:f,p=to(d,m,t,e,n),b=to(v,g,t,e,n);let S=s.prevZ,x=s.nextZ;for(;S&&S.z>=p&&x&&x.z<=b;){if(S.x>=d&&S.x<=v&&S.y>=m&&S.y<=g&&S!==i&&S!==a&&Fi(o,h,l,u,c,f,S.x,S.y)&&ve(S.prev,S,S.next)>=0||(S=S.prevZ,x.x>=d&&x.x<=v&&x.y>=m&&x.y<=g&&x!==i&&x!==a&&Fi(o,h,l,u,c,f,x.x,x.y)&&ve(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;S&&S.z>=p;){if(S.x>=d&&S.x<=v&&S.y>=m&&S.y<=g&&S!==i&&S!==a&&Fi(o,h,l,u,c,f,S.x,S.y)&&ve(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;x&&x.z<=b;){if(x.x>=d&&x.x<=v&&x.y>=m&&x.y<=g&&x!==i&&x!==a&&Fi(o,h,l,u,c,f,x.x,x.y)&&ve(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Wm(s,t,e){let n=s;do{const i=n.prev,r=n.next.next;!br(i,r)&&Jc(i,n,n.next,r)&&bs(i,r)&&bs(r,i)&&(t.push(i.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),Ts(n),Ts(n.next),n=s=r),n=n.next}while(n!==s);return ui(n)}function Xm(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&tg(a,o)){let l=jc(a,o);a=ui(a,a.next),l=ui(l,l.next),ws(a,t,e,n,i,r,0),ws(l,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function Ym(s,t,e,n){const i=[];let r,a,o,l,c;for(r=0,a=t.length;r<a;r++)o=t[r]*n,l=r<a-1?t[r+1]*n:s.length,c=$c(s,o,l,n,!1),c===c.next&&(c.steiner=!0),i.push(Qm(c));for(i.sort(qm),r=0;r<i.length;r++)e=Zm(i[r],e);return e}function qm(s,t){return s.x-t.x}function Zm(s,t){const e=Km(s,t);if(!e)return t;const n=jc(e,s);return ui(n,n.next),ui(e,e.next)}function Km(s,t){let e=t,n=-1/0,i;const r=s.x,a=s.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const f=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>n&&(n=f,i=e.x<e.next.x?e:e.next,f===r))return i}e=e.next}while(e!==t);if(!i)return null;const o=i,l=i.x,c=i.y;let h=1/0,u;e=i;do r>=e.x&&e.x>=l&&r!==e.x&&Fi(a<c?r:n,a,l,c,a<c?n:r,a,e.x,e.y)&&(u=Math.abs(a-e.y)/(r-e.x),bs(e,s)&&(u<h||u===h&&(e.x>i.x||e.x===i.x&&$m(i,e)))&&(i=e,h=u)),e=e.next;while(e!==o);return i}function $m(s,t){return ve(s.prev,s,t.prev)<0&&ve(t.next,s,s.next)<0}function Jm(s,t,e,n){let i=s;do i.z===0&&(i.z=to(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,jm(i)}function jm(s){let t,e,n,i,r,a,o,l,c=1;do{for(e=s,s=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<c&&(o++,n=n.nextZ,!!n);t++);for(l=c;o>0||l>0&&n;)o!==0&&(l===0||!n||e.z<=n.z)?(i=e,e=e.nextZ,o--):(i=n,n=n.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;e=n}r.nextZ=null,c*=2}while(a>1);return s}function to(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function Qm(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Fi(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function tg(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!eg(s,t)&&(bs(s,t)&&bs(t,s)&&ng(s,t)&&(ve(s.prev,s,t.prev)||ve(s,t.prev,t))||br(s,t)&&ve(s.prev,s,s.next)>0&&ve(t.prev,t,t.next)>0)}function ve(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function br(s,t){return s.x===t.x&&s.y===t.y}function Jc(s,t,e,n){const i=rr(ve(s,t,e)),r=rr(ve(s,t,n)),a=rr(ve(e,n,s)),o=rr(ve(e,n,t));return!!(i!==r&&a!==o||i===0&&sr(s,e,t)||r===0&&sr(s,n,t)||a===0&&sr(e,s,n)||o===0&&sr(e,t,n))}function sr(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function rr(s){return s>0?1:s<0?-1:0}function eg(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&Jc(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function bs(s,t){return ve(s.prev,s,s.next)<0?ve(s,t,s.next)>=0&&ve(s,s.prev,t)>=0:ve(s,t,s.prev)<0||ve(s,s.next,t)<0}function ng(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function jc(s,t){const e=new eo(s.i,s.x,s.y),n=new eo(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function kl(s,t,e,n){const i=new eo(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Ts(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function eo(s,t,e){this.i=s,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function ig(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class _s{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return _s.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];Hl(t),Gl(n,t);let a=t.length;e.forEach(Hl);for(let l=0;l<e.length;l++)i.push(a),a+=e[l].length,Gl(n,e[l]);const o=Hm.triangulate(n,i);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}}function Hl(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function Gl(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class So extends Me{constructor(t=new Kc([new Q(.5,.5),new Q(-.5,.5),new Q(-.5,-.5),new Q(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,i=[],r=[];for(let o=0,l=t.length;o<l;o++){const c=t[o];a(c)}this.setAttribute("position",new ce(i,3)),this.setAttribute("uv",new ce(r,2)),this.computeVertexNormals();function a(o){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1;let f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:d-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,b=e.UVGenerator!==void 0?e.UVGenerator:sg;let S,x=!1,D,C,A,L;p&&(S=p.getSpacedPoints(h),x=!0,f=!1,D=p.computeFrenetFrames(h,!1),C=new P,A=new P,L=new P),f||(g=0,d=0,m=0,v=0);const M=o.extractPoints(c);let _=M.shape;const E=M.holes;if(!_s.isClockWise(_)){_=_.reverse();for(let $=0,it=E.length;$<it;$++){const R=E[$];_s.isClockWise(R)&&(E[$]=R.reverse())}}const z=_s.triangulateShape(_,E),W=_;for(let $=0,it=E.length;$<it;$++){const R=E[$];_=_.concat(R)}function Z($,it,R){return it||console.error("THREE.ExtrudeGeometry: vec does not exist"),$.clone().addScaledVector(it,R)}const V=_.length,J=z.length;function H($,it,R){let Pt,tt,xt;const ot=$.x-it.x,Ut=$.y-it.y,vt=R.x-$.x,T=R.y-$.y,y=ot*ot+Ut*Ut,O=ot*T-Ut*vt;if(Math.abs(O)>Number.EPSILON){const X=Math.sqrt(y),j=Math.sqrt(vt*vt+T*T),Y=it.x-Ut/X,Tt=it.y+ot/X,ut=R.x-T/j,_t=R.y+vt/j,qt=((ut-Y)*T-(_t-Tt)*vt)/(ot*T-Ut*vt);Pt=Y+ot*qt-$.x,tt=Tt+Ut*qt-$.y;const nt=Pt*Pt+tt*tt;if(nt<=2)return new Q(Pt,tt);xt=Math.sqrt(nt/2)}else{let X=!1;ot>Number.EPSILON?vt>Number.EPSILON&&(X=!0):ot<-Number.EPSILON?vt<-Number.EPSILON&&(X=!0):Math.sign(Ut)===Math.sign(T)&&(X=!0),X?(Pt=-Ut,tt=ot,xt=Math.sqrt(y)):(Pt=ot,tt=Ut,xt=Math.sqrt(y/2))}return new Q(Pt/xt,tt/xt)}const ct=[];for(let $=0,it=W.length,R=it-1,Pt=$+1;$<it;$++,R++,Pt++)R===it&&(R=0),Pt===it&&(Pt=0),ct[$]=H(W[$],W[R],W[Pt]);const gt=[];let St,Ht=ct.concat();for(let $=0,it=E.length;$<it;$++){const R=E[$];St=[];for(let Pt=0,tt=R.length,xt=tt-1,ot=Pt+1;Pt<tt;Pt++,xt++,ot++)xt===tt&&(xt=0),ot===tt&&(ot=0),St[Pt]=H(R[Pt],R[xt],R[ot]);gt.push(St),Ht=Ht.concat(St)}for(let $=0;$<g;$++){const it=$/g,R=d*Math.cos(it*Math.PI/2),Pt=m*Math.sin(it*Math.PI/2)+v;for(let tt=0,xt=W.length;tt<xt;tt++){const ot=Z(W[tt],ct[tt],Pt);at(ot.x,ot.y,-R)}for(let tt=0,xt=E.length;tt<xt;tt++){const ot=E[tt];St=gt[tt];for(let Ut=0,vt=ot.length;Ut<vt;Ut++){const T=Z(ot[Ut],St[Ut],Pt);at(T.x,T.y,-R)}}}const ee=m+v;for(let $=0;$<V;$++){const it=f?Z(_[$],Ht[$],ee):_[$];x?(A.copy(D.normals[0]).multiplyScalar(it.x),C.copy(D.binormals[0]).multiplyScalar(it.y),L.copy(S[0]).add(A).add(C),at(L.x,L.y,L.z)):at(it.x,it.y,0)}for(let $=1;$<=h;$++)for(let it=0;it<V;it++){const R=f?Z(_[it],Ht[it],ee):_[it];x?(A.copy(D.normals[$]).multiplyScalar(R.x),C.copy(D.binormals[$]).multiplyScalar(R.y),L.copy(S[$]).add(A).add(C),at(L.x,L.y,L.z)):at(R.x,R.y,u/h*$)}for(let $=g-1;$>=0;$--){const it=$/g,R=d*Math.cos(it*Math.PI/2),Pt=m*Math.sin(it*Math.PI/2)+v;for(let tt=0,xt=W.length;tt<xt;tt++){const ot=Z(W[tt],ct[tt],Pt);at(ot.x,ot.y,u+R)}for(let tt=0,xt=E.length;tt<xt;tt++){const ot=E[tt];St=gt[tt];for(let Ut=0,vt=ot.length;Ut<vt;Ut++){const T=Z(ot[Ut],St[Ut],Pt);x?at(T.x,T.y+S[h-1].y,S[h-1].x+R):at(T.x,T.y,u+R)}}}q(),st();function q(){const $=i.length/3;if(f){let it=0,R=V*it;for(let Pt=0;Pt<J;Pt++){const tt=z[Pt];Dt(tt[2]+R,tt[1]+R,tt[0]+R)}it=h+g*2,R=V*it;for(let Pt=0;Pt<J;Pt++){const tt=z[Pt];Dt(tt[0]+R,tt[1]+R,tt[2]+R)}}else{for(let it=0;it<J;it++){const R=z[it];Dt(R[2],R[1],R[0])}for(let it=0;it<J;it++){const R=z[it];Dt(R[0]+V*h,R[1]+V*h,R[2]+V*h)}}n.addGroup($,i.length/3-$,0)}function st(){const $=i.length/3;let it=0;bt(W,it),it+=W.length;for(let R=0,Pt=E.length;R<Pt;R++){const tt=E[R];bt(tt,it),it+=tt.length}n.addGroup($,i.length/3-$,1)}function bt($,it){let R=$.length;for(;--R>=0;){const Pt=R;let tt=R-1;tt<0&&(tt=$.length-1);for(let xt=0,ot=h+g*2;xt<ot;xt++){const Ut=V*xt,vt=V*(xt+1),T=it+Pt+Ut,y=it+tt+Ut,O=it+tt+vt,X=it+Pt+vt;zt(T,y,O,X)}}}function at($,it,R){l.push($),l.push(it),l.push(R)}function Dt($,it,R){Ft($),Ft(it),Ft(R);const Pt=i.length/3,tt=b.generateTopUV(n,i,Pt-3,Pt-2,Pt-1);jt(tt[0]),jt(tt[1]),jt(tt[2])}function zt($,it,R,Pt){Ft($),Ft(it),Ft(Pt),Ft(it),Ft(R),Ft(Pt);const tt=i.length/3,xt=b.generateSideWallUV(n,i,tt-6,tt-3,tt-2,tt-1);jt(xt[0]),jt(xt[1]),jt(xt[3]),jt(xt[1]),jt(xt[2]),jt(xt[3])}function Ft($){i.push(l[$*3+0]),i.push(l[$*3+1]),i.push(l[$*3+2])}function jt($){r.push($.x),r.push($.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return rg(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];n.push(o)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Qa[i.type]().fromJSON(i)),new So(n,t.options)}}const sg={generateTopUV:function(s,t,e,n,i){const r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[i*3],h=t[i*3+1];return[new Q(r,a),new Q(o,l),new Q(c,h)]},generateSideWallUV:function(s,t,e,n,i,r){const a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],f=t[i*3],d=t[i*3+1],m=t[i*3+2],v=t[r*3],g=t[r*3+1],p=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new Q(a,1-l),new Q(c,1-u),new Q(f,1-m),new Q(v,1-p)]:[new Q(o,1-l),new Q(h,1-u),new Q(d,1-m),new Q(g,1-p)]}};function rg(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class _r extends As{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new _r(t.radius,t.detail)}}class wo extends As{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new wo(t.radius,t.detail)}}class In extends Me{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const o=[],l=[],c=[],h=[];let u=t;const f=(e-t)/i,d=new P,m=new Q;for(let v=0;v<=i;v++){for(let g=0;g<=n;g++){const p=r+g/n*a;d.x=u*Math.cos(p),d.y=u*Math.sin(p),l.push(d.x,d.y,d.z),c.push(0,0,1),m.x=(d.x/e+1)/2,m.y=(d.y/e+1)/2,h.push(m.x,m.y)}u+=f}for(let v=0;v<i;v++){const g=v*(n+1);for(let p=0;p<n;p++){const b=p+g,S=b,x=b+n+1,D=b+n+2,C=b+1;o.push(S,x,C),o.push(x,D,C)}}this.setIndex(o),this.setAttribute("position",new ce(l,3)),this.setAttribute("normal",new ce(c,3)),this.setAttribute("uv",new ce(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new In(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class be extends Me{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new P,f=new P,d=[],m=[],v=[],g=[];for(let p=0;p<=n;p++){const b=[],S=p/n;let x=0;p===0&&a===0?x=.5/e:p===n&&l===Math.PI&&(x=-.5/e);for(let D=0;D<=e;D++){const C=D/e;u.x=-t*Math.cos(i+C*r)*Math.sin(a+S*o),u.y=t*Math.cos(a+S*o),u.z=t*Math.sin(i+C*r)*Math.sin(a+S*o),m.push(u.x,u.y,u.z),f.copy(u).normalize(),v.push(f.x,f.y,f.z),g.push(C+x,1-S),b.push(c++)}h.push(b)}for(let p=0;p<n;p++)for(let b=0;b<e;b++){const S=h[p][b+1],x=h[p][b],D=h[p+1][b],C=h[p+1][b+1];(p!==0||a>0)&&d.push(S,x,C),(p!==n-1||l<Math.PI)&&d.push(x,D,C)}this.setIndex(d),this.setAttribute("position",new ce(m,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new be(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ye extends Me{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r},n=Math.floor(n),i=Math.floor(i);const a=[],o=[],l=[],c=[],h=new P,u=new P,f=new P;for(let d=0;d<=n;d++)for(let m=0;m<=i;m++){const v=m/i*r,g=d/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(v),u.y=(t+e*Math.cos(g))*Math.sin(v),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(m/i),c.push(d/n)}for(let d=1;d<=n;d++)for(let m=1;m<=i;m++){const v=(i+1)*d+m-1,g=(i+1)*(d-1)+m-1,p=(i+1)*(d-1)+m,b=(i+1)*d+m;a.push(v,g,b),a.push(g,p,b)}this.setIndex(a),this.setAttribute("position",new ce(o,3)),this.setAttribute("normal",new ce(l,3)),this.setAttribute("uv",new ce(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ye(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class ag extends Ee{static get type(){return"RawShaderMaterial"}constructor(t){super(t),this.isRawShaderMaterial=!0}}class Je extends di{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new It(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new It(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=bc,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _n,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class bo extends xe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new It(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class og extends bo{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(xe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new It(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const sa=new se,Vl=new P,Wl=new P;class Qc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Q(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new mo,this._frameExtents=new Q(1,1),this._viewportCount=1,this._viewports=[new he(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Vl.setFromMatrixPosition(t.matrixWorld),e.position.copy(Vl),Wl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Wl),e.updateMatrixWorld(),sa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(sa),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(sa)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Xl=new se,cs=new P,ra=new P;class lg extends Qc{constructor(){super(new $e(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Q(4,2),this._viewportCount=6,this._viewports=[new he(2,1,1,1),new he(0,1,1,1),new he(3,1,1,1),new he(1,1,1,1),new he(3,0,1,1),new he(1,0,1,1)],this._cubeDirections=[new P(1,0,0),new P(-1,0,0),new P(0,0,1),new P(0,0,-1),new P(0,1,0),new P(0,-1,0)],this._cubeUps=[new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,0,1),new P(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),cs.setFromMatrixPosition(t.matrixWorld),n.position.copy(cs),ra.copy(n.position),ra.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(ra),n.updateMatrixWorld(),i.makeTranslation(-cs.x,-cs.y,-cs.z),Xl.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Xl)}}class aa extends bo{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new lg}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class cg extends Qc{constructor(){super(new go(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class oa extends bo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(xe.DEFAULT_UP),this.updateMatrix(),this.target=new xe,this.shadow=new cg}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class hg{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Yl(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Yl();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Yl(){return performance.now()}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:io}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=io);const th={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Ji{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const ug=new go(-1,1,1,-1,0,1);class fg extends Me{constructor(){super(),this.setAttribute("position",new ce([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ce([0,2,0,0,2,0],2))}}const dg=new fg;class To{constructor(t){this._mesh=new te(dg,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,ug)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class no extends Ji{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof Ee?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=ys.clone(t.uniforms),this.material=new Ee({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new To(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class ql extends Ji{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){const i=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}}class pg extends Ji{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class mg{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const n=t.getSize(new Q);this._width=n.width,this._height=n.height,e=new nn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:mn}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new no(th),this.copyPass.material.blending=Pn,this.clock=new hg}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let n=!1;for(let i=0,r=this.passes.length;i<r;i++){const a=this.passes[i];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),a.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),a.needsSwap){if(n){const o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}ql!==void 0&&(a instanceof ql?n=!0:a instanceof pg&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new Q);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class gg extends Ji{constructor(t,e,n=null,i=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new It}render(t,e,n){const i=t.autoClear;t.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),t.autoClear=i}}const vg={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new It(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Yi extends Ji{constructor(t,e,n,i){super(),this.strength=e!==void 0?e:1,this.radius=n,this.threshold=i,this.resolution=t!==void 0?new Q(t.x,t.y):new Q(256,256),this.clearColor=new It(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new nn(r,a,{type:mn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const f=new nn(r,a,{type:mn});f.texture.name="UnrealBloomPass.h"+u,f.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(f);const d=new nn(r,a,{type:mn});d.texture.name="UnrealBloomPass.v"+u,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),a=Math.round(a/2)}const o=vg;this.highPassUniforms=ys.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Ee({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new Q(1/r,1/a),r=Math.round(r/2),a=Math.round(a/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=th;this.copyUniforms=ys.clone(h.uniforms),this.blendMaterial=new Ee({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:ze,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new It,this.oldClearAlpha=1,this.basic=new Ie,this.fsQuad=new To(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),i=Math.round(e/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Q(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(t,e,n,i,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const a=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=n.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let o=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=o.texture,this.separableBlurMaterials[l].uniforms.direction.value=Yi.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=Yi.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),o=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(n),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=a}getSeperableBlurMaterial(t){const e=[];for(let n=0;n<t;n++)e.push(.39894*Math.exp(-.5*n*n/(t*t))/t);return new Ee({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new Q(.5,.5)},direction:{value:new Q(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new Ee({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}Yi.BlurDirectionX=new Q(1,0);Yi.BlurDirectionY=new Q(0,1);const _g={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class xg extends Ji{constructor(){super();const t=_g;this.uniforms=ys.clone(t.uniforms),this.material=new ag({name:t.name,uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader}),this.fsQuad=new To(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},Jt.getTransfer(this._outputColorSpace)===oe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===cc?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===hc?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===uc?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ro?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===fc?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===dc&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const Mg={name:"FXAAShader",uniforms:{tDiffuse:{value:null},resolution:{value:new Q(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		// FXAA algorithm from NVIDIA, C# implementation by Jasper Flick, GLSL port by Dave Hoskins
		// http://developer.download.nvidia.com/assets/gamedev/files/sdk/11/FXAA_WhitePaper.pdf
		// https://catlikecoding.com/unity/tutorials/advanced-rendering/fxaa/

		uniform sampler2D tDiffuse;
		uniform vec2 resolution;
		varying vec2 vUv;

		#define EDGE_STEP_COUNT 6
		#define EDGE_GUESS 8.0
		#define EDGE_STEPS 1.0, 1.5, 2.0, 2.0, 2.0, 4.0
		const float edgeSteps[EDGE_STEP_COUNT] = float[EDGE_STEP_COUNT]( EDGE_STEPS );

		float _ContrastThreshold = 0.0312;
		float _RelativeThreshold = 0.063;
		float _SubpixelBlending = 1.0;

		vec4 Sample( sampler2D  tex2D, vec2 uv ) {

			return texture( tex2D, uv );

		}

		float SampleLuminance( sampler2D tex2D, vec2 uv ) {

			return dot( Sample( tex2D, uv ).rgb, vec3( 0.3, 0.59, 0.11 ) );

		}

		float SampleLuminance( sampler2D tex2D, vec2 texSize, vec2 uv, float uOffset, float vOffset ) {

			uv += texSize * vec2(uOffset, vOffset);
			return SampleLuminance(tex2D, uv);

		}

		struct LuminanceData {

			float m, n, e, s, w;
			float ne, nw, se, sw;
			float highest, lowest, contrast;

		};

		LuminanceData SampleLuminanceNeighborhood( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData l;
			l.m = SampleLuminance( tex2D, uv );
			l.n = SampleLuminance( tex2D, texSize, uv,  0.0,  1.0 );
			l.e = SampleLuminance( tex2D, texSize, uv,  1.0,  0.0 );
			l.s = SampleLuminance( tex2D, texSize, uv,  0.0, -1.0 );
			l.w = SampleLuminance( tex2D, texSize, uv, -1.0,  0.0 );

			l.ne = SampleLuminance( tex2D, texSize, uv,  1.0,  1.0 );
			l.nw = SampleLuminance( tex2D, texSize, uv, -1.0,  1.0 );
			l.se = SampleLuminance( tex2D, texSize, uv,  1.0, -1.0 );
			l.sw = SampleLuminance( tex2D, texSize, uv, -1.0, -1.0 );

			l.highest = max( max( max( max( l.n, l.e ), l.s ), l.w ), l.m );
			l.lowest = min( min( min( min( l.n, l.e ), l.s ), l.w ), l.m );
			l.contrast = l.highest - l.lowest;
			return l;

		}

		bool ShouldSkipPixel( LuminanceData l ) {

			float threshold = max( _ContrastThreshold, _RelativeThreshold * l.highest );
			return l.contrast < threshold;

		}

		float DeterminePixelBlendFactor( LuminanceData l ) {

			float f = 2.0 * ( l.n + l.e + l.s + l.w );
			f += l.ne + l.nw + l.se + l.sw;
			f *= 1.0 / 12.0;
			f = abs( f - l.m );
			f = clamp( f / l.contrast, 0.0, 1.0 );

			float blendFactor = smoothstep( 0.0, 1.0, f );
			return blendFactor * blendFactor * _SubpixelBlending;

		}

		struct EdgeData {

			bool isHorizontal;
			float pixelStep;
			float oppositeLuminance, gradient;

		};

		EdgeData DetermineEdge( vec2 texSize, LuminanceData l ) {

			EdgeData e;
			float horizontal =
				abs( l.n + l.s - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.se - 2.0 * l.e ) +
				abs( l.nw + l.sw - 2.0 * l.w );
			float vertical =
				abs( l.e + l.w - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.nw - 2.0 * l.n ) +
				abs( l.se + l.sw - 2.0 * l.s );
			e.isHorizontal = horizontal >= vertical;

			float pLuminance = e.isHorizontal ? l.n : l.e;
			float nLuminance = e.isHorizontal ? l.s : l.w;
			float pGradient = abs( pLuminance - l.m );
			float nGradient = abs( nLuminance - l.m );

			e.pixelStep = e.isHorizontal ? texSize.y : texSize.x;
			
			if (pGradient < nGradient) {

				e.pixelStep = -e.pixelStep;
				e.oppositeLuminance = nLuminance;
				e.gradient = nGradient;

			} else {

				e.oppositeLuminance = pLuminance;
				e.gradient = pGradient;

			}

			return e;

		}

		float DetermineEdgeBlendFactor( sampler2D  tex2D, vec2 texSize, LuminanceData l, EdgeData e, vec2 uv ) {

			vec2 uvEdge = uv;
			vec2 edgeStep;
			if (e.isHorizontal) {

				uvEdge.y += e.pixelStep * 0.5;
				edgeStep = vec2( texSize.x, 0.0 );

			} else {

				uvEdge.x += e.pixelStep * 0.5;
				edgeStep = vec2( 0.0, texSize.y );

			}

			float edgeLuminance = ( l.m + e.oppositeLuminance ) * 0.5;
			float gradientThreshold = e.gradient * 0.25;

			vec2 puv = uvEdge + edgeStep * edgeSteps[0];
			float pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
			bool pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !pAtEnd; i++ ) {

				puv += edgeStep * edgeSteps[i];
				pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
				pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			}

			if ( !pAtEnd ) {

				puv += edgeStep * EDGE_GUESS;

			}

			vec2 nuv = uvEdge - edgeStep * edgeSteps[0];
			float nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
			bool nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !nAtEnd; i++ ) {

				nuv -= edgeStep * edgeSteps[i];
				nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
				nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			}

			if ( !nAtEnd ) {

				nuv -= edgeStep * EDGE_GUESS;

			}

			float pDistance, nDistance;
			if ( e.isHorizontal ) {

				pDistance = puv.x - uv.x;
				nDistance = uv.x - nuv.x;

			} else {
				
				pDistance = puv.y - uv.y;
				nDistance = uv.y - nuv.y;

			}

			float shortestDistance;
			bool deltaSign;
			if ( pDistance <= nDistance ) {

				shortestDistance = pDistance;
				deltaSign = pLuminanceDelta >= 0.0;

			} else {

				shortestDistance = nDistance;
				deltaSign = nLuminanceDelta >= 0.0;

			}

			if ( deltaSign == ( l.m - edgeLuminance >= 0.0 ) ) {

				return 0.0;

			}

			return 0.5 - shortestDistance / ( pDistance + nDistance );

		}

		vec4 ApplyFXAA( sampler2D  tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData luminance = SampleLuminanceNeighborhood( tex2D, texSize, uv );
			if ( ShouldSkipPixel( luminance ) ) {

				return Sample( tex2D, uv );

			}

			float pixelBlend = DeterminePixelBlendFactor( luminance );
			EdgeData edge = DetermineEdge( texSize, luminance );
			float edgeBlend = DetermineEdgeBlendFactor( tex2D, texSize, luminance, edge, uv );
			float finalBlend = max( pixelBlend, edgeBlend );

			if (edge.isHorizontal) {

				uv.y += edge.pixelStep * finalBlend;

			} else {

				uv.x += edge.pixelStep * finalBlend;

			}

			return Sample( tex2D, uv );

		}

		void main() {

			gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );
			
		}`},eh=new P(-.22,.17,-1).normalize();function vn(s){return function(){s|=0,s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Zt(s,t={}){return new Je({color:s,roughness:.82,metalness:.05,...t})}function lt(s,t,e,n=0,i=0,r=0,a=0,o=0,l=0){const c=new te(t,e);return c.position.set(n,i,r),c.rotation.set(a,o,l),s.add(c),c}function li(s,t=!0,e=!0){return s.castShadow=t,s.receiveShadow=e,s}function yg(s){const e=document.createElement("canvas");e.width=e.height=1024;const n=e.getContext("2d"),i=document.createElement("canvas");i.width=i.height=1024;const r=i.getContext("2d");n.fillStyle="#100d10",n.fillRect(0,0,1024,1024),r.fillStyle="#161616",r.fillRect(0,0,1024,1024);const a=vn(1701),o=8,l=1024/o;for(let u=0;u<o;u++){let f=-a()*150;for(;f<1024;){const d=105+a()*115,m=5+a()*3,v=f+m/2,g=u*l+m/2,p=d-m,b=l-m,S=40+Math.floor(a()*20),x=a()*10,D=n.createLinearGradient(v,g,v+p*.4,g+b);D.addColorStop(0,`rgb(${S+12+x},${S+7+x*.5},${S+8})`),D.addColorStop(.5,`rgb(${S+2+x},${S-2+x*.5},${S+1})`),D.addColorStop(1,`rgb(${S-9},${S-12},${S-10})`),n.fillStyle=D,Zl(n,v,g,p,b,5+a()*5),n.fill(),n.strokeStyle="rgba(255,220,190,0.10)",n.lineWidth=1.5,n.beginPath(),n.moveTo(v+6,g+2.5),n.lineTo(v+p-8,g+2.5),n.stroke(),n.strokeStyle="rgba(0,0,0,0.35)",n.lineWidth=2,n.beginPath(),n.moveTo(v+5,g+b-2),n.lineTo(v+p-5,g+b-2),n.stroke();const C=150+Math.floor(a()*55);r.fillStyle=`rgb(${C},${C},${C})`,Zl(r,v,g,p,b,8),r.fill();for(let A=0;A<24;A++){const L=v+a()*p,M=g+a()*b;n.fillStyle=a()>.5?`rgba(255,235,215,${.025+a()*.05})`:`rgba(0,0,0,${.05+a()*.12})`,n.beginPath(),n.arc(L,M,.6+a()*2.2,0,6.3),n.fill(),r.fillStyle=`rgba(${a()>.5?255:0},${a()>.5?255:0},${a()>.5?255:0},0.08)`,r.beginPath(),r.arc(L,M,1+a()*3,0,6.3),r.fill()}if(a()<.32){n.strokeStyle="rgba(8,6,8,0.55)",n.lineWidth=1+a()*1.2,n.beginPath();let A=v+a()*p,L=g;n.moveTo(A,L);for(let M=0;M<4;M++)A+=(a()-.5)*36,L+=b/4,n.lineTo(A,L);n.stroke()}if(a()<.45){const A=v+a()*p,L=g+a()*b,M=n.createRadialGradient(A,L,1,A,L,24+a()*30);M.addColorStop(0,"rgba(54,68,30,0.35)"),M.addColorStop(1,"rgba(40,55,25,0)"),n.fillStyle=M,n.fillRect(A-60,L-60,120,120)}f+=d}}for(let u=0;u<2400;u++)n.fillStyle=`rgba(${a()>.5?255:0},${a()>.5?220:0},${a()>.5?200:0},${.02+a()*.03})`,n.fillRect(a()*1024,a()*1024,1+a()*3,1+a()*3);const c=new Ss(e);c.colorSpace=Le,c.wrapS=c.wrapT=Gi,c.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy());const h=new Ss(i);return h.wrapS=h.wrapT=Gi,h.anisotropy=c.anisotropy,{map:c,bump:h}}function Zl(s,t,e,n,i,r){r=Math.min(r,n/2,i/2),s.beginPath(),s.moveTo(t+r,e),s.arcTo(t+n,e,t+n,e+i,r),s.arcTo(t+n,e+i,t,e+i,r),s.arcTo(t,e+i,t,e,r),s.arcTo(t,e,t+n,e,r),s.closePath()}function Sg(){const s=document.createElement("canvas");s.width=s.height=512;const t=s.getContext("2d"),e=vn(88);t.fillStyle="#1b1714",t.fillRect(0,0,512,512);for(let i=0;i<9e3;i++){const r=e()*512,a=e()*512,o=1+e()*8,l=e();t.fillStyle=l<.4?`rgba(42,38,28,${.15+e()*.25})`:l<.75?`rgba(28,38,22,${.15+e()*.22})`:`rgba(72,46,30,${.06+e()*.14})`,t.beginPath(),t.ellipse(r,a,o*2,o,e()*3,0,6.3),t.fill()}const n=new Ss(s);return n.colorSpace=Le,n.wrapS=n.wrapT=Gi,n.repeat.set(24,24),n}function wg(s=0){const t=document.createElement("canvas");t.width=512,t.height=1024;const e=t.getContext("2d"),n=[["#8d181b","#b82b24","#5f0f14"],["#1c2238","#2c3555","#101424"],["#7a1418","#a0211e","#4d0c10"]],i=["暁","武","魂","刃","紅","誠"],r=n[s%n.length],a=e.createLinearGradient(0,0,512,0);a.addColorStop(0,r[2]),a.addColorStop(.35,r[0]),a.addColorStop(.6,r[1]),a.addColorStop(1,r[2]),e.fillStyle=a,e.fillRect(0,0,512,1024);const o=vn(300+s*31);for(let h=0;h<2400;h++)e.fillStyle=`rgba(${o()>.5?255:0},${o()>.5?220:0},${o()>.5?200:0},${.015+o()*.035})`,e.fillRect(o()*512,o()*1024,1+o()*3,12+o()*60);e.fillStyle="rgba(238,219,188,0.82)",e.fillRect(18,0,7,1024),e.fillRect(487,0,7,1024),e.fillStyle="rgba(238,219,188,0.55)",e.fillRect(33,0,2,1024),e.fillRect(477,0,2,1024),e.fillStyle="rgba(20,12,14,0.6)",e.fillRect(0,0,512,30),e.strokeStyle="rgba(245,228,200,0.86)",e.lineWidth=13,e.beginPath(),e.arc(256,195,108,0,6.3),e.stroke(),e.strokeStyle="rgba(245,228,200,0.4)",e.lineWidth=3,e.beginPath(),e.arc(256,195,128,0,6.3),e.stroke(),e.save(),e.translate(256,195),e.rotate(Math.PI/4),e.strokeStyle="rgba(245,228,200,0.85)",e.lineWidth=8,e.strokeRect(-48,-48,96,96),e.restore(),e.fillStyle="rgba(245,228,200,0.9)",e.beginPath(),e.arc(256,195,15,0,6.3),e.fill();const l=i[s%i.length];e.font='700 290px "Shippori Mincho", "Yu Mincho", serif',e.textAlign="center",e.textBaseline="middle",e.fillStyle="rgba(8,4,6,0.32)",e.fillText(l,263,590),e.fillStyle="rgba(247,232,207,0.94)",e.fillText(l,256,582);for(let h=0;h<12;h++)e.fillStyle=`rgba(15,8,10,${.05+o()*.08})`,e.beginPath(),e.ellipse(o()*512,700+o()*280,20+o()*60,8+o()*20,o()*3,0,6.3),e.fill();e.fillStyle="rgba(232,200,150,0.72)",e.fillRect(60,932,392,4);for(let h=0;h<14;h++)e.fillRect(80+h*26,944,6,40+o()*30);const c=new Ss(t);return c.colorSpace=Le,c.anisotropy=4,c}function bg(){const s=document.createElement("canvas");s.width=s.height=256;const t=s.getContext("2d"),e=t.createRadialGradient(128,128,0,128,128,128);e.addColorStop(0,"rgba(255,240,215,1)"),e.addColorStop(.2,"rgba(255,190,120,0.8)"),e.addColorStop(.55,"rgba(255,110,50,0.22)"),e.addColorStop(1,"rgba(255,80,30,0)"),t.fillStyle=e,t.fillRect(0,0,256,256);const n=new Ss(s);return n.colorSpace=Le,n}function Tg(){const s=new be(520,48,28),t=new Ee({side:Ve,depthWrite:!1,fog:!1,uniforms:{uSunDir:{value:eh.clone()},uTime:{value:0}},vertexShader:`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_Position.z = gl_Position.w * 0.99999;
      }
    `,fragmentShader:`
      precision highp float;
      uniform vec3 uSunDir;
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
        return v;
      }
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        float az = atan(d.x, -d.z);
        vec3 top = vec3(0.012, 0.016, 0.055);
        vec3 upper = vec3(0.055, 0.028, 0.085);
        vec3 mid = vec3(0.24, 0.05, 0.075);
        vec3 horizon = vec3(0.86, 0.22, 0.075);
        vec3 col = mix(mid, upper, smoothstep(0.03, 0.30, h));
        col = mix(col, top, smoothstep(0.25, 0.8, h));
        col = mix(horizon, col, smoothstep(-0.015, 0.20, h));
        float sd = max(dot(d, uSunDir), 0.0);
        // wide warm halo
        col += vec3(1.0, 0.24, 0.045) * pow(sd, 6.0) * 0.5;
        col += vec3(1.0, 0.38, 0.10) * pow(sd, 26.0) * 0.55;
        col += vec3(1.0, 0.55, 0.22) * pow(sd, 110.0) * 0.9;
        // cloud bands near sun / horizon, stretched horizontally
        float cl = fbm(vec2(az * 2.6 + uTime * 0.004, h * 11.0 - 1.0));
        float cl2 = fbm(vec2(az * 5.0 - uTime * 0.007, h * 23.0 + 4.0));
        float band = smoothstep(0.015, 0.10, h) * (1.0 - smoothstep(0.20, 0.46, h));
        float clouds = smoothstep(0.48, 0.78, cl * 0.72 + cl2 * 0.32) * band;
        vec3 cloudCol = mix(vec3(0.075, 0.04, 0.085), vec3(0.95, 0.30, 0.13), pow(sd, 3.0) * 0.95 + 0.08);
        col = mix(col, cloudCol, clouds * 0.86);
        // sun disc — late, so it burns through
        float disc = smoothstep(0.9961, 0.9971, sd);
        vec3 sun = mix(vec3(1.35, 0.46, 0.14), vec3(2.5, 1.75, 0.95), smoothstep(0.9960, 0.9985, sd));
        col = mix(col, sun, disc);
        // a few stars behind the dusk
        vec2 sp = floor(d.xy * 240.0 + d.z * 60.0);
        float st = step(0.9975, hash(sp));
        col += vec3(0.8, 0.82, 1.0) * st * smoothstep(0.30, 0.72, h) * (0.6 + 0.4 * sin(uTime * 1.3 + hash(sp + 3.0) * 20.0));
        // ground haze below horizon
        col = mix(col, vec3(0.055, 0.02, 0.028), smoothstep(0.0, -0.14, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `}),e=new te(s,t);return e.renderOrder=-10,e.frustumCulled=!1,e}function Eg(s,t=1){const e=vn(s),n=new $t,i=Zt(2364689,{roughness:.95}),r=4.2+e()*1.1,a=lt(n,new Et(.24,.44,r,7),i,0,r/2,0);a.rotation.z=(e()-.5)*.2;const o=[Zt(8000535,{roughness:.92,flatShading:!0,emissive:2426117,emissiveIntensity:.5}),Zt(11018266,{roughness:.9,flatShading:!0,emissive:3147782,emissiveIntensity:.45}),Zt(13187614,{roughness:.88,flatShading:!0,emissive:3804677,emissiveIntensity:.4}),Zt(14506532,{roughness:.86,flatShading:!0,emissive:3805701,emissiveIntensity:.35})],l=4+Math.floor(e()*2);for(let c=0;c<l;c++){const h=c/l*Math.PI*2+e()*.6,u=2.1+e()*1.3,f=.55+e()*.4;lt(n,new Et(.09,.2,u,6),i,Math.cos(h)*Math.sin(f)*u*.42,r-.4+Math.cos(f)*u*.42,Math.sin(h)*Math.sin(f)*u*.42).rotation.set(Math.sin(h)*f,0,-Math.cos(h)*f);for(let m=0;m<3;m++){const v=1+e()*.9,g=new _r(v,1),p=lt(n,g,o[Math.floor(e()*o.length)],Math.cos(h)*(.7+m*.85+e()*.5),r+.2+m*.45+e()*.8,Math.sin(h)*(.7+m*.85+e()*.5));p.scale.set(1.15+e()*.5,.72+e()*.35,1.05+e()*.45),p.rotation.set(e()*3,e()*3,e()*3)}}for(let c=0;c<4;c++){const h=lt(n,new _r(1.2+e()*.8,1),o[Math.floor(e()*o.length)],(e()-.5)*2.2,r+1.2+e()*1,(e()-.5)*2.2);h.scale.set(1.25,.75,1.15),h.rotation.set(e()*3,e()*3,e()*3)}return n.scale.setScalar(t),n}function Ag(s){const t=vn(s),e=new $t,n=Zt(1182733,{roughness:1}),i=6+t()*4,r=lt(e,new Et(.12,.42,i,6),n,0,i/2,0);r.rotation.z=(t()-.5)*.25;for(let a=0;a<4;a++){const o=t()*6.28,l=2+t()*2.6,c=.6+t()*.5,h=i*(.55+t()*.38);lt(e,new Et(.045,.14,l,5),n,Math.cos(o)*Math.sin(c)*l*.42,h+Math.cos(c)*l*.42,Math.sin(o)*Math.sin(c)*l*.42).rotation.set(Math.sin(o)*c,0,-Math.cos(o)*c)}return e}function Rg(s){const t=vn(s),e=new $t,n=Zt(2568733,{roughness:.72}),i=Zt(1912095,{roughness:.9,flatShading:!0,side:Se});for(let r=0;r<3;r++){const a=7+t()*5,o=(t()-.5)*1.5,l=(t()-.5)*1.5,c=lt(e,new Et(.06,.09,a,5),n,o,a/2,l);c.rotation.z=(t()-.5)*.12,c.rotation.x=(t()-.5)*.1;for(let h=0;h<5;h++)lt(e,new Et(.1,.1,.05,6),Zt(3817512,{roughness:.8}),o+c.rotation.z*-1*h,1.3+h*1.35*(a/8),l);for(let h=0;h<4;h++)lt(e,new ye(.26,1.4,4,1,!0),i,o+(t()-.5)*1.1,a*.72+t()*a*.3,l+(t()-.5)*1.1).rotation.set(t()*2.2,t()*3,t()*2.2)}return e}function Cg(){const s=new $t,t=Zt(4735558,{roughness:.93}),e=Zt(2433317,{roughness:.95});lt(s,new Et(.48,.62,.26,8),e,0,.13,0),lt(s,new Et(.34,.44,.18,8),t,0,.35,0),lt(s,new Et(.16,.22,1.45,8),t,0,1.15,0),lt(s,new Et(.4,.24,.16,8),t,0,1.94,0),lt(s,new wt(.74,.1,.74),e,0,2.03,0);const n=new Je({color:16760952,emissive:16743724,emissiveIntensity:2.4,roughness:.6});lt(s,new wt(.48,.48,.48),n,0,2.34,0);for(const[r,a]of[[.255,0],[-.255,0],[0,.255],[0,-.255]]){const o=r!==0;lt(s,new wt(o?.035:.56,.56,o?.56:.035),e,r,2.34,a).castShadow=!1,lt(s,new wt(o?.045:.6,.06,o?.6:.045),e,r,2.34,a).castShadow=!1,lt(s,new wt(o?.045:.6,.06,o?.6:.045),e,r,2.12,a).castShadow=!1,lt(s,new wt(o?.045:.6,.06,o?.6:.045),e,r,2.56,a).castShadow=!1}lt(s,new wt(.92,.09,.92),e,0,2.64,0);const i=lt(s,new ye(.72,.42,4),t,0,2.89,0,0,Math.PI/4,0);return i.castShadow=!0,lt(s,new be(.1,8,6),t,0,3.17,0),lt(s,new ye(.07,.22,6),t,0,3.32,0),s}function Pg(){const s=new $t,t=Zt(1840920,{roughness:.55,metalness:.75});for(let a=0;a<3;a++){const o=a/3*Math.PI*2+.4;lt(s,new Et(.045,.07,1.5,6),t,Math.cos(o)*.36,.72,Math.sin(o)*.36).rotation.set(Math.sin(o)*.26,0,-Math.cos(o)*.26)}lt(s,new Ye(.38,.035,6,16),t,0,.72,0,Math.PI/2,0,0),lt(s,new Et(.6,.32,.36,12,1,!0),Zt(2760994,{roughness:.5,metalness:.7,side:Se}),0,1.48,0),lt(s,new Ye(.6,.045,8,22),t,0,1.66,0,Math.PI/2,0,0);const e=new Je({color:16743214,emissive:16730640,emissiveIntensity:3.2,roughness:.6});for(let a=0;a<7;a++){const o=a*1.7,l=.22+a%3*.09;lt(s,new wr(.13+a%2*.04,0),e,Math.cos(o)*l,1.64,Math.sin(o)*l).rotation.set(a,a*2,0)}const n=new Ie({color:16742949,transparent:!0,opacity:.62,blending:ze,depthWrite:!1}),i=new Ie({color:16765562,transparent:!0,opacity:.55,blending:ze,depthWrite:!1}),r=[];for(let a=0;a<3;a++){const o=lt(s,new ye(.34-a*.06,1.15-a*.18,6,1,!0),a===0?n:i,(a-1)*.17,2.15,(a%2-.5)*.12);o.renderOrder=7,r.push(o)}return s.userData.flames=r,s}function Lg(){const s=new $t,t=Zt(2762283,{roughness:.9}),e=Zt(3479066,{roughness:.82}),n=Zt(1184282,{roughness:.65,metalness:.25}),i=Zt(12027970,{roughness:.32,metalness:.85,emissive:4860424,emissiveIntensity:.5}),r=new Je({color:16758886,emissive:16747054,emissiveIntensity:2.8,roughness:.6});lt(s,new wt(9.2,1.4,9.2),t,0,.7,0),lt(s,new wt(7.6,.5,7.6),t,0,1.55,0);let a=1.8,o=6.1;for(let l=0;l<5;l++){const c=2.45-l*.12;li(lt(s,new wt(o,c,o),e,0,a+c/2,0),!1,!1);for(const f of[-1,1])for(const d of[-1,1])lt(s,new wt(.34,c,.34),Zt(7674395,{roughness:.7}),f*(o/2-.12),a+c/2,d*(o/2-.12));const h=l===0?3:2;for(let f=0;f<h;f++){const d=(f-(h-1)/2)*(o/(h+.4));lt(s,new ke(.62,1.05),r,d,a+c*.52,o/2+.012).castShadow=!1,lt(s,new ke(.62,1.05),r,o/2+.012,a+c*.52,d,0,Math.PI/2,0).castShadow=!1,lt(s,new ke(.62,1.05),r,-o/2-.012,a+c*.52,d,0,-Math.PI/2,0).castShadow=!1}lt(s,new wt(o+1,.14,o+1),Zt(2364183,{roughness:.8}),0,a-.02,0);const u=(o+1.9)*.72;li(lt(s,new ye(u,1.15,4,1),n,0,a+c+.48,0,0,Math.PI/4,0),!1,!1),lt(s,new ye(u*.86,.25,4,1),Zt(2756884,{roughness:.7}),0,a+c-.03,0,0,Math.PI/4,0),a+=c+.7,o*=.815}lt(s,new Et(.07,.11,4.4,8),i,0,a+1.8,0);for(let l=0;l<5;l++)lt(s,new Ye(.3-l*.04,.055,6,14),i,0,a+.9+l*.55,0,Math.PI/2,0,0);return lt(s,new be(.22,10,8),i,0,a+4.1,0),s}function Dg(){const s=new $t,t=Zt(10428443,{roughness:.62,metalness:.08,emissive:2294788,emissiveIntensity:.5}),e=Zt(1117455,{roughness:.55,metalness:.2}),n=Zt(12884562,{roughness:.3,metalness:.85,emissive:4335114,emissiveIntensity:.5});for(const o of[-1,1]){lt(s,new Et(.62,.7,.5,12),e,o*4.2,.25,0);const l=lt(s,new Et(.3,.42,10.2,14),t,o*4.2,5.5,0);l.rotation.z=o*.022,li(l),lt(s,new Et(.44,.44,.55,14),e,o*4.2,.62,0),lt(s,new Et(.42,.42,.45,14),e,o*4.28,10.3,0)}li(lt(s,new wt(10.6,.42,.46),t,0,8,0)),lt(s,new wt(.55,.95,.5),t,0,8.58,0),lt(s,new wt(.7,.86,.14),e,0,8.6,.3),lt(s,new wt(.42,.58,.06),n,0,8.6,.39),li(lt(s,new wt(11.9,.38,.72),t,0,10.62,0)),li(lt(s,new wt(12.8,.34,.95),e,0,11.02,0));for(const o of[-1,1]){const l=lt(s,new wt(2.1,.32,.95),e,o*7,11.14,0,0,0,o*.16);l.castShadow=!0,lt(s,new wt(2,.32,.72),t,o*6.55,10.69,0,0,0,o*.11),lt(s,new Et(.12,.12,1.2,8),e,o*4.2,10.75,.3,Math.PI/2,0,0)}const i=Zt(10718052,{roughness:.95}),r=lt(s,new Et(.13,.13,7.1,8),i,0,7.42,.25,0,0,Math.PI/2);r.rotation.z=Math.PI/2,r.position.y=7.42;const a=new Je({color:15918026,roughness:.9,emissive:4863524,emissiveIntensity:.4,side:Se});for(const o of[-2.4,-1.2,0,1.2,2.4]){const l=lt(s,new ke(.3,.52),a,o,7,.3);l.rotation.z=.2;const c=lt(s,new ke(.3,.52),a,o+.12,6.62,.3);c.rotation.z=-.2;const h=lt(s,new ke(.3,.46),a,o,6.28,.3);h.rotation.z=.2}for(const o of[-1,1]){lt(s,new Et(.025,.025,.8,5),e,o*2.75,7.6,.4);const l=new Je({color:16763015,emissive:16747062,emissiveIntensity:2.6,roughness:.6}),c=lt(s,new Et(.3,.3,.72,10),l,o*2.75,6.86,.4);lt(s,new Et(.33,.33,.09,10),e,o*2.75,7.22,.4),lt(s,new Et(.33,.33,.09,10),e,o*2.75,6.5,.4),c.castShadow=!1}return s}function Ig(s){const t=vn(s),e=new $t,n=Zt(4012090,{roughness:.96,flatShading:!0}),i=Zt(3820074,{roughness:1,flatShading:!0});for(let r=0;r<16;r++){const a=r/16*Math.PI*2+t()*.2,o=22.8+t()*2.2,l=.5+t()*1.3,c=lt(e,new wr(l,0),t()<.3?i:n,Math.cos(a)*o,-.45+l*.35,Math.sin(a)*o,t()*3,t()*3,t()*3);c.scale.set(1.2+t(),.65+t()*.4,1+t()*.5),c.castShadow=!1,c.receiveShadow=!0}return e}class Ug{constructor(t,e,n="high"){this.scene=t,this.renderer=e,this.quality=n,this.low=n==="low",this.root=new $t,t.add(this.root),this.cloths=[],this.flames=[],this.flickerLights=[],this.firePositions=[new P(-11.5,1.8,-16),new P(12,1.8,-15.5),new P(-16.4,1.8,8.4),new P(16.2,1.8,9.2)],this.glowTexture=bg(),this._lighting(),this._sky(),this._ground(),this._toriiAndPagoda(),this._props(),this._flora(),this._clothSetup()}_lighting(){const t=this.scene;t.fog=new _o(2757146,.0105);const e=new og(7307204,3806994,.85);t.add(e);const n=new oa(16744773,3.6);n.position.copy(eh).multiplyScalar(85),n.target.position.set(0,0,-3),n.castShadow=!0,n.shadow.mapSize.set(this.low?1024:2048,this.low?1024:2048);const i=n.shadow.camera;i.left=-24,i.right=24,i.top=24,i.bottom=-24,i.near=20,i.far=170,n.shadow.bias=-5e-4,n.shadow.normalBias=.045,t.add(n),t.add(n.target),this.sun=n;const r=new oa(7176920,1.15);r.position.set(14,16,24),t.add(r);const a=new oa(16735274,.55);a.position.set(-20,4,14),t.add(a)}_sky(){this.sky=Tg(),this.scene.add(this.sky)}_ground(){const{map:e,bump:n}=yg(this.renderer);e.repeat.set(4.6,4.6),n.repeat.set(4.6,4.6);const i=new Je({map:e,bumpMap:n,bumpScale:.55,roughness:.78,metalness:.08,color:11051168}),r=new te(new hi(21.2,96),i);r.rotation.x=-Math.PI/2,r.receiveShadow=!0,this.root.add(r);const a=Zt(2169630,{roughness:.95}),o=lt(this.root,new Et(21.2,21.2+.35,.6,96,1,!0),a,0,-.3,0);o.receiveShadow=!0;const l=Sg(),c=lt(this.root,new ke(700,700),new Je({map:l,roughness:1,metalness:0,color:10129544}),0,-.52,0,-Math.PI/2,0,0);c.receiveShadow=!0;const h=Zt(3814198,{roughness:.9});for(let m=0;m<48;m++){const v=m/48*Math.PI*2,g=lt(this.root,new wt(2.68,.16,.62),h,Math.cos(v)*(21.2-.24),.035,Math.sin(v)*(21.2-.24),0,-v+Math.PI/2,0);g.receiveShadow=!0}const u=Zt(9071164,{roughness:.42,metalness:.82,emissive:1970436,emissiveIntensity:.6}),f=(m,v)=>{const g=lt(this.root,new In(m,v,120),u,0,.014,0,-Math.PI/2,0,0);return g.receiveShadow=!0,g};f(7.55,7.67),f(4.72,4.82),f(1.5,1.62);for(let m=0;m<12;m++){const v=m/12*Math.PI*2,g=lt(this.root,new wt(.055,.012,2.72),u,Math.cos(v)*6.14,.013,Math.sin(v)*6.14,0,-v,0);g.receiveShadow=!0}const d=lt(this.root,new In(.74,.84,10),u,0,.014,0,-Math.PI/2,0,0);d.receiveShadow=!0}_toriiAndPagoda(){const t=Dg();t.position.set(0,-.5,-25.2),this.root.add(t);const e=Zt(3485747,{roughness:.92});for(let o=0;o<3;o++)lt(this.root,new wt(9.8-o*.7,.22,1.2),e,0,-.46+o*.12,-22.8-o*.75).receiveShadow=!0;for(const o of[-1,1]){const l=new aa(16751183,55,17,2);l.position.set(o*2.75,5.9,-24.8),this.scene.add(l),this.flickerLights.push({light:l,base:55,phase:o*2.3,amp:.12})}const n=Lg();n.position.set(24.5,-.5,-31.5),n.rotation.y=.12,this.root.add(n),this.pagoda=n;const i=vn(404),r=Zt(1708316,{roughness:1,flatShading:!0}),a=Zt(2495516,{roughness:1,flatShading:!0});for(let o=0;o<24;o++){const l=o/24*Math.PI*2+i()*.12,c=95+i()*55,h=25+i()*34,u=28+i()*22,f=Math.abs((l+Math.PI)%(Math.PI*2)-Math.PI)<.25?.5:1,d=lt(this.root,new ye(u,h*f,5+Math.floor(i()*3),1),i()>.5?r:a,Math.cos(l)*c,-1+h*f*.5,Math.sin(l)*c,0,i()*3,0);d.receiveShadow=!1,d.castShadow=!1}}_props(){const t=[[-14.1,14.8,1],[14.2,14.3,1],[-19.2,-3.8,1],[19.4,-3.2,1],[-13.7,-13.6,0],[13.5,-13.4,0]];for(const[r,a,o]of t){const l=Cg();if(l.position.set(r,-.32,a),l.rotation.y=Math.atan2(r,a)+Math.PI,l.scale.setScalar(1.12),l.traverse(c=>{c.isMesh&&c.geometry.type==="ConeGeometry"&&(c.castShadow=!0)}),this.root.add(l),o){const c=new aa(16752472,30,12,2);c.position.set(r*.98,2.25,a*.98),this.scene.add(c),this.flickerLights.push({light:c,base:30,phase:r+a,amp:.08})}}const e=[[-11.5,-16],[12,-15.5],[-16.4,8.4],[16.2,9.2]];e.forEach(([r,a],o)=>{const l=Pg();if(l.position.set(r,-.45,a),l.scale.setScalar(1.2),l.rotation.y=o*1.3,this.root.add(l),l.userData.flames.forEach((c,h)=>this.flames.push({mesh:c,phase:o*2.1+h*1.7,base:c.scale.clone()})),o<2){const c=new aa(16743214,62,18,2);c.position.set(r,2.2,a),this.scene.add(c),this.flickerLights.push({light:c,base:62,phase:o*2.9,amp:.2,fire:!0})}}),this.root.add(Ig(712));const n=new Vc({map:this.glowTexture,color:16753242,transparent:!0,opacity:.7,blending:ze,depthWrite:!1});for(const[r,a]of e){const o=new wm(n.clone());o.position.set(r,2.5,a),o.scale.set(5.6,5.6,1),this.root.add(o),this.flickerLights.push({sprite:o,base:.62,phase:r*a,amp:.18})}[-2.42,-1.98,-.66,-.34,.62,.9].forEach((r,a)=>{const l=Math.cos(r)*20.2,c=Math.sin(r)*20.2;this._banner(new P(l,-.32,c),r,a)})}_banner(t,e,n){const i=new $t;i.position.copy(t),i.rotation.y=-e+Math.PI/2;const r=Zt(2759189,{roughness:.9}),a=lt(i,new Et(.07,.1,5.8,7),r,0,2.9,0);li(a),lt(i,new be(.13,8,6),Zt(11897677,{roughness:.4,metalness:.7}),0,5.86,0),lt(i,new Et(.045,.045,1.85,6),r,.82,5.35,0,0,0,Math.PI/2),lt(i,new Et(.06,.1,.55,7),Zt(3485747,{roughness:.95}),0,.27,0);const o=wg(n);o.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());const l=1.28,c=3.35,h=new ke(l,c,6,14);h.translate(0,-c/2,0);const u=new Je({map:o,roughness:.9,metalness:0,side:Se}),f=new te(h,u);f.position.set(.2,5.3,.03),f.castShadow=!0,i.add(f),lt(i,new Et(.035,.035,l+.12,6),Zt(13939578,{roughness:.6}),.2,5.32,.04,0,0,Math.PI/2),this.root.add(i),this.cloths.push({mesh:f,base:h.attributes.position.array.slice(),h:c,phase:n*1.9,amp:.23+n%3*.035})}_flora(){const t=[[16.8,-17,1.22,11],[-17.6,-12.6,1.16,23],[22.4,5.6,1.28,37],[-21.8,8.6,1.2,51],[-1.5,-33,1.12,64],[31.5,2,1.22,78]];for(const[u,f,d,m]of t){const v=Eg(m,d);v.position.set(u,-.54,f),v.rotation.y=m*.37,this.root.add(v)}const e=vn(990);for(let u=0;u<12;u++){const f=-2.75+u*.17+(e()-.5)*.1,d=30+e()*7,m=Rg(100+u*13);m.position.set(Math.cos(f)*d,-.55,Math.sin(f)*d),m.rotation.y=e()*3,m.scale.setScalar(1+e()*.35),this.root.add(m)}for(let u=0;u<16;u++){const f=u/16*Math.PI*2+e()*.25;if(Math.abs((f+Math.PI)%(Math.PI*2)-Math.PI)<.3)continue;const d=33+e()*16,m=Ag(300+u*7);m.position.set(Math.cos(f)*d,-.55,Math.sin(f)*d),m.rotation.y=e()*6,m.scale.setScalar(.85+e()*.5),this.root.add(m)}const n=new ke(.17,.1),i=new Je({color:16777215,roughness:.95,side:Se}),r=this.low?110:240,a=new Em(n,i,r),o=new xe,l=[9248792,12270108,14245922,10888729,7214871,14845490],c=vn(551),h=new It;for(let u=0;u<r;u++){const f=c()*Math.PI*2,d=2.2+Math.sqrt(c())*19;o.position.set(Math.cos(f)*d,.018+c()*.006,Math.sin(f)*d),o.rotation.set(-Math.PI/2+(c()-.5)*.25,0,c()*Math.PI*2);const m=.65+c()*1;o.scale.set(m,m*(.7+c()*.5),m),o.updateMatrix(),a.setMatrixAt(u,o.matrix),h.set(l[Math.floor(c()*l.length)]),a.setColorAt(u,h)}a.instanceMatrix.needsUpdate=!0,a.instanceColor&&(a.instanceColor.needsUpdate=!0),a.receiveShadow=!0,this.root.add(a)}_clothSetup(){}update(t,e,n){this.sky.material.uniforms.uTime.value=e;for(const i of this.cloths){const r=i.mesh.geometry.attributes.position,a=r.array,o=i.base;for(let l=0;l<a.length;l+=3){const c=o[l],h=o[l+1],u=Math.min(1,-h/i.h),f=Math.sin(h*2.1+e*2.8+i.phase)*.6+Math.sin(h*4.3-e*1.7+i.phase*1.7)*.24;a[l+2]=c*.22+(f*u+Math.sin(e*1.1+i.phase+c*1.8)*.35*u)*i.amp,a[l]=c+Math.sin(h*1.3+e*1.7+i.phase)*.18*u}r.needsUpdate=!0,i.mesh.geometry.computeVertexNormals()}for(const i of this.flames){const r=1+Math.sin(e*10+i.phase)*.18+Math.sin(e*23+i.phase*2)*.08;i.mesh.scale.set(i.base.x*(1.05-r*.08),i.base.y*r,i.base.z*(1.05-r*.08)),i.mesh.rotation.y=e*1.3+i.phase,i.mesh.position.x+=Math.sin(e*7+i.phase)*.0012}for(const i of this.flickerLights){const r=Math.sin(e*(i.fire?9.5:5.2)+i.phase)*.6+Math.sin(e*(i.fire?21:11)+i.phase*2.1)*.4;if(i.light){const a=Math.exp(-((n.x-i.light.position.x)**2+(n.z-i.light.position.z)**2)/500);i.light.intensity=i.base*(1+r*i.amp)*(.45+.55*a)}i.sprite&&(i.sprite.material.opacity=i.base+r*i.amp)}n&&this.sky.position.set(n.x,0,n.z)}}const Wn=new It;new P;const Ng=`
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  uniform float uScale;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(aSize * uScale / max(0.35, -mv.z), 1.0, 150.0);
    vColor = aColor;
    vAlpha = aAlpha;
  }
`,Fg=`
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uAdditive;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    float soft = smoothstep(0.5, 0.04, d);
    float core = smoothstep(0.18, 0.0, d);
    float a = soft * vAlpha;
    vec3 col = vColor * (1.0 + core * 1.6 * uAdditive);
    gl_FragColor = vec4(col, a);
    if (gl_FragColor.a < 0.005) discard;
  }
`;class Kl{constructor(t,e=600,n=!0){this.max=e,this.cursor=0,this.additive=n,this.parts=[];for(let i=0;i<e;i++)this.parts.push({active:!1,x:0,y:-50,z:0,vx:0,vy:0,vz:0,life:0,maxLife:1,s0:.1,s1:.1,r:1,g:1,b:1,gravity:0,drag:0,alpha:1});this.geometry=new Me,this.positions=new Float32Array(e*3),this.colors=new Float32Array(e*3),this.sizes=new Float32Array(e),this.alphas=new Float32Array(e);for(let i=0;i<e;i++)this.positions[i*3+1]=-100;this.geometry.setAttribute("position",new ge(this.positions,3).setUsage(oi)),this.geometry.setAttribute("aColor",new ge(this.colors,3).setUsage(oi)),this.geometry.setAttribute("aSize",new ge(this.sizes,1).setUsage(oi)),this.geometry.setAttribute("aAlpha",new ge(this.alphas,1).setUsage(oi)),this.material=new Ee({vertexShader:Ng,fragmentShader:Fg,uniforms:{uScale:{value:700},uAdditive:{value:n?1:0}},transparent:!0,depthWrite:!1,blending:n?ze:Xn}),this.points=new xo(this.geometry,this.material),this.points.frustumCulled=!1,this.points.renderOrder=n?8:7,t.add(this.points)}setScale(t){this.material.uniforms.uScale.value=t}spawn(t){const e=this.parts[this.cursor];this.cursor=(this.cursor+1)%this.max,e.active=!0,e.x=t.x,e.y=t.y,e.z=t.z,e.vx=t.vx||0,e.vy=t.vy||0,e.vz=t.vz||0,e.life=0,e.maxLife=t.life||.5,e.s0=t.s0??.15,e.s1=t.s1??e.s0,Wn.set(t.color??16777215),e.r=Wn.r,e.g=Wn.g,e.b=Wn.b,e.gravity=t.gravity??0,e.drag=t.drag??0,e.alpha=t.alpha??1}update(t){const e=this.positions,n=this.colors,i=this.sizes,r=this.alphas;for(let a=0;a<this.max;a++){const o=this.parts[a];if(!o.active)continue;if(o.life+=t,o.life>=o.maxLife){o.active=!1,r[a]=0,e[a*3+1]=-100;continue}const l=o.life/o.maxLife;if(o.drag>0){const u=Math.exp(-o.drag*t);o.vx*=u,o.vy*=u,o.vz*=u}o.vy+=o.gravity*t,o.x+=o.vx*t,o.y+=o.vy*t,o.z+=o.vz*t;const c=a*3;e[c]=o.x,e[c+1]=o.y,e[c+2]=o.z,n[c]=o.r,n[c+1]=o.g,n[c+2]=o.b,i[a]=o.s0+(o.s1-o.s0)*l;const h=Math.min(1,l*10)*Math.pow(1-l,1.35)*o.alpha;r[a]=h}this.geometry.attributes.position.needsUpdate=!0,this.geometry.attributes.aColor.needsUpdate=!0,this.geometry.attributes.aSize.needsUpdate=!0,this.geometry.attributes.aAlpha.needsUpdate=!0}}const Og=`
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uScale;
  uniform vec3 uCenter;
  uniform float uRadius;
  varying float vAngle;
  varying float vHue;
  varying float vFade;
  void main() {
    float t = uTime;
    vec3 p;
    p.x = mod(aSeed.x * 83.0 + t * (0.7 + aSeed.w * 1.1) + sin(t * 0.62 + aSeed.y * 21.0) * 1.7, uRadius * 2.0) - uRadius;
    p.z = mod(aSeed.y * 67.0 + t * (0.25 + aSeed.x * 0.5) + cos(t * 0.5 + aSeed.x * 16.0) * 1.4, uRadius * 2.0) - uRadius;
    float fall = 13.5 - mod(aSeed.z * 13.5 + t * (0.55 + aSeed.w * 0.75), 13.5);
    p.y = fall;
    p.xz += uCenter.xz;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((0.16 + aSeed.w * 0.17) * uScale / max(0.5, -mv.z), 1.0, 44.0);
    vAngle = t * (1.1 + aSeed.x * 2.4) * (mod(aSeed.y * 10.0, 2.0) > 1.0 ? 1.0 : -1.0) + aSeed.y * 6.283;
    vHue = fract(aSeed.x * 7.13 + aSeed.z * 3.7);
    vFade = smoothstep(0.0, 0.9, fall) * (1.0 - smoothstep(11.6, 13.5, fall));
  }
`,zg=`
  varying float vAngle;
  varying float vHue;
  varying float vFade;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float c = cos(vAngle), s = sin(vAngle);
    p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    // elegant pointed leaf / petal
    float leaf = length(vec2(p.x * 2.15, p.y * 1.0));
    float tip = smoothstep(0.52, 0.08, leaf + 0.28 * p.x * p.x);
    float notch = smoothstep(0.10, 0.0, length(vec2(p.x * 2.0 + 0.12, p.y * 6.5)));
    float alpha = tip * (0.82 - notch * 0.5) * vFade;
    if (alpha < 0.02) discard;
    vec3 deep = vec3(0.50, 0.035, 0.03);
    vec3 orange = vec3(0.95, 0.26, 0.07);
    vec3 gold = vec3(1.0, 0.62, 0.24);
    vec3 col = mix(deep, orange, smoothstep(0.0, 0.55, vHue));
    col = mix(col, gold, smoothstep(0.62, 1.0, vHue) * 0.8);
    col += vec3(1.0, 0.35, 0.12) * smoothstep(0.35, 0.0, abs(p.x * 2.1)) * 0.18;
    col *= 0.82 + 0.3 * (1.0 - abs(p.x) * 2.0);
    gl_FragColor = vec4(col, alpha);
  }
`;class Bg{constructor(t,e=280,n=30){const i=new Me,r=new Float32Array(e*4);for(let a=0;a<r.length;a++)r[a]=Math.random();i.setAttribute("aSeed",new ge(r,4)),i.setAttribute("position",new ge(new Float32Array(e*3),3)),this.material=new Ee({vertexShader:Og,fragmentShader:zg,uniforms:{uTime:{value:0},uScale:{value:700},uCenter:{value:new P},uRadius:{value:n}},transparent:!0,depthWrite:!1,blending:Xn}),this.points=new xo(i,this.material),this.points.frustumCulled=!1,this.points.renderOrder=6,t.add(this.points)}update(t,e,n){this.material.uniforms.uTime.value=e,this.material.uniforms.uCenter.value.copy(n)}setScale(t){this.material.uniforms.uScale.value=t}}const kg=`
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uScale;
  uniform vec3 uCenter;
  varying float vFlicker;
  varying float vHeat;
  void main() {
    float t = uTime;
    float rise = mod(aSeed.z * 16.0 + t * (0.7 + aSeed.w * 1.5), 16.0);
    vec3 p;
    float rad = 3.0 + aSeed.x * 21.0;
    float ang = aSeed.y * 6.283 + t * (0.08 + aSeed.w * 0.14) + sin(t * 0.4 + aSeed.x * 30.0) * 0.35;
    p.x = uCenter.x + cos(ang) * rad + sin(t * 1.3 + aSeed.x * 30.0) * 0.6;
    p.z = uCenter.z + sin(ang) * rad + cos(t * 1.1 + aSeed.y * 30.0) * 0.6;
    p.y = 0.2 + rise;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((0.045 + aSeed.w * 0.085) * uScale / max(0.5, -mv.z), 1.0, 28.0);
    vFlicker = 0.55 + 0.45 * sin(t * (3.0 + aSeed.x * 5.0) + aSeed.y * 40.0);
    vHeat = smoothstep(0.0, 1.5, rise) * (1.0 - smoothstep(12.0, 16.0, rise));
  }
`,Hg=`
  varying float vFlicker;
  varying float vHeat;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float d = length(p);
    float a = smoothstep(0.5, 0.0, d);
    a = a * a * vHeat * vFlicker;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(1.0, 0.25, 0.04), vec3(1.0, 0.8, 0.42), smoothstep(0.15, 0.0, d));
    gl_FragColor = vec4(col * (1.0 + a * 1.6), a);
  }
`;class Gg{constructor(t,e=150){const n=new Me,i=new Float32Array(e*4);for(let r=0;r<i.length;r++)i[r]=Math.random();n.setAttribute("aSeed",new ge(i,4)),n.setAttribute("position",new ge(new Float32Array(e*3),3)),this.material=new Ee({vertexShader:kg,fragmentShader:Hg,uniforms:{uTime:{value:0},uScale:{value:700},uCenter:{value:new P}},transparent:!0,depthWrite:!1,blending:ze}),this.points=new xo(n,this.material),this.points.frustumCulled=!1,this.points.renderOrder=9,t.add(this.points)}update(t,e,n){this.material.uniforms.uTime.value=e,this.material.uniforms.uCenter.value.copy(n)}setScale(t){this.material.uniforms.uScale.value=t}}class Vg{constructor(t,e="high"){this.scene=t,this.quality=e,this.low=e==="low",this.sparks=new Kl(t,this.low?420:900,!0),this.smoke=new Kl(t,this.low?160:320,!1),this.petals=new Bg(t,this.low?140:300,30),this.embers=new Gg(t,this.low?85:170),this.rings=[],this.ghosts=[],this.trails=[],this.ringGeo=new In(.78,1,72),this.ringGeo2=new In(.92,1,72)}setScale(t){this.scale=t,this.sparks.setScale(t),this.smoke.setScale(t),this.petals.setScale(t),this.embers.setScale(t)}update(t,e,n,i){this.sparks.update(t),this.smoke.update(t),this.petals.update(t,e,i),this.embers.update(t,e,i);for(let r=this.rings.length-1;r>=0;r--){const a=this.rings[r];a.t+=t;const o=Math.min(1,a.t/a.life),l=1-Math.pow(1-o,2.6),c=a.from+(a.to-a.from)*l;a.mesh.scale.set(c,c,c),a.inner&&a.inner.scale.set(c,c,c);const h=Math.pow(1-o,1.4)*a.opacity;a.mat.opacity=h,a.mat2&&(a.mat2.opacity=h*.6),o>=1&&(this.scene.remove(a.mesh),a.mat.dispose(),a.mat2&&a.mat2.dispose(),this.rings.splice(r,1))}for(let r=this.ghosts.length-1;r>=0;r--){const a=this.ghosts[r];a.t+=t;const o=a.t/a.life;a.mat.opacity=Math.max(0,a.alpha*(1-o)*(1-o)),a.obj.position.y+=t*.25,o>=1&&(this.scene.remove(a.obj),a.obj.traverse(l=>{l.isMesh&&(l.material=null)}),a.mat.dispose(),this.ghosts.splice(r,1))}for(let r=this.trails.length-1;r>=0;r--)this.trails[r].update(t)&&this.trails.splice(r,1)}sparksBurst(t,e,n=14,i=1,r={}){const a=this.low?Math.ceil(n*.6):n,o=new It(e);for(let l=0;l<a;l++){const c=Math.random()*Math.PI*2,h=(Math.random()-.15)*(r.upBias??1),u=(2.2+Math.random()*4.5)*i,f=.22+Math.random()*.5,d=Math.random()<.35;Wn.copy(o).lerp($l,d?.65:Math.random()*.25),this.sparks.spawn({x:t.x+(Math.random()-.5)*.25,y:t.y+(Math.random()-.5)*.25,z:t.z+(Math.random()-.5)*.25,vx:(r.dirX??Math.cos(c))*u+(r.vx??0),vy:Math.sin(h*1.2)*u*.75+1.6+(r.vy??0),vz:(r.dirZ??Math.sin(c))*u+(r.vz??0),color:Wn.getHex(),s0:.1+Math.random()*.16,s1:.02,life:f,gravity:r.gravity??-11,drag:1.6,alpha:1})}}ashBurst(t,e=2760740,n=16,i=1){const r=this.low?Math.ceil(n*.65):n,a=new It(e);for(let o=0;o<r;o++){const l=Math.random()*Math.PI*2,c=Math.random()*.7*i;this.smoke.spawn({x:t.x+Math.cos(l)*c,y:t.y+Math.random()*1.4*i,z:t.z+Math.sin(l)*c,vx:Math.cos(l)*(.5+Math.random())*i,vy:.5+Math.random()*1.3*i,vz:Math.sin(l)*(.5+Math.random())*i,color:a.getHex(),s0:.5*i,s1:1.7*i,life:.7+Math.random()*.7,gravity:.3,drag:1.1,alpha:.36+Math.random()*.22})}}dustPuff(t,e=6,n=4799283,i=1){const r=this.low?Math.ceil(e*.6):e;for(let a=0;a<r;a++){const o=Math.random()*Math.PI*2;this.smoke.spawn({x:t.x+Math.cos(o)*.2,y:t.y+.12,z:t.z+Math.sin(o)*.2,vx:Math.cos(o)*(.5+Math.random()*1.4),vy:.3+Math.random()*.6*i,vz:Math.sin(o)*(.5+Math.random()*1.4),color:n,s0:.35,s1:1.2,life:.5+Math.random()*.4,gravity:.2,drag:2.2,alpha:.25})}}emberBurst(t,e=30,n=1,i=16742958){const r=this.low?Math.ceil(e*.65):e,a=new It(i);for(let o=0;o<r;o++){const l=Math.random()*Math.PI*2,c=(.8+Math.random()*3.4)*n;Wn.copy(a).lerp($l,Math.random()*.35),this.sparks.spawn({x:t.x+(Math.random()-.5)*.6,y:t.y+Math.random()*1.7,z:t.z+(Math.random()-.5)*.6,vx:Math.cos(l)*c,vy:1.4+Math.random()*3.6*n,vz:Math.sin(l)*c,color:Wn.getHex(),s0:.12+Math.random()*.17,s1:.015,life:.6+Math.random()*1.1,gravity:1.3,drag:1.25,alpha:1})}}ring(t,e={}){const n=e.color??16761466,i=new Ie({color:n,transparent:!0,opacity:e.opacity??.95,blending:ze,depthWrite:!1,side:Se}),r=new te(this.ringGeo,i);r.rotation.x=-Math.PI/2,r.position.set(t.x,e.y??.06,t.z),r.renderOrder=5;const a=e.from??.4,o=e.to??6;r.scale.set(a,a,a),this.scene.add(r);let l=null,c=null;e.double&&(l=new Ie({color:e.color2??n,transparent:!0,opacity:.7,blending:ze,depthWrite:!1,side:Se}),c=new te(this.ringGeo2,l),c.rotation.x=-Math.PI/2,c.position.set(t.x,(e.y??.06)+.015,t.z),c.scale.set(a*.7,a*.7,a*.7),this.scene.add(c)),this.rings.push({mesh:r,mat:i,mat2:l,inner:c,t:0,life:e.life??.55,from:a,to:o,opacity:e.opacity??.95})}ghost(t,e,n=16734780,i=.32,r=.34){if(!t||!e)return;const a=new Ie({color:n,transparent:!0,opacity:i,blending:ze,depthWrite:!1}),o=t.clone(!0);o.traverse(c=>{c.isMesh&&(c.material=a,c.castShadow=!1,c.receiveShadow=!1,c.renderOrder<4&&(c.renderOrder=4)),(c.isPoints||c.isLine)&&(c.visible=!1)}),o.position.copy(t.position),o.quaternion.copy(t.quaternion),o.scale.copy(t.scale);const l=new $t;l.position.copy(e.position),l.quaternion.copy(e.quaternion),l.scale.copy(e.scale),l.add(o),this.scene.add(l),this.ghosts.push({obj:l,mat:a,alpha:i,life:r,t:0})}}class Wg{constructor(t,e=10475775,n=16777215,i=28){this.scene=t,this.color=new It(e),this.color2=new It(n),this.max=i,this.samples=[],this.active=!1,this.alive=!1,this.fadeTime=.24,this.positions=new Float32Array(i*2*3),this.colors=new Float32Array(i*2*3);const r=new Me;r.setAttribute("position",new ge(this.positions,3).setUsage(oi)),r.setAttribute("color",new ge(this.colors,3).setUsage(oi));const a=[];for(let o=0;o<i-1;o++){const l=o*2,c=l+1,h=l+2,u=l+3;a.push(l,c,h,c,u,h)}r.setIndex(a),r.setDrawRange(0,0),this.mesh=new te(r,new Ie({vertexColors:!0,transparent:!0,opacity:1,blending:ze,depthWrite:!1,side:Se})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=10,t.add(this.mesh),this.geo=r}begin(){this.active=!0,this.alive=!0,this.samples.length=0}end(){this.active=!1}push(t,e,n){if(!this.active)return;const i=this.samples[this.samples.length-1];i&&i.tip.distanceToSquared(e)<4e-4||(this.samples.push({base:t.clone(),tip:e.clone(),time:n}),this.samples.length>this.max&&this.samples.shift())}update(t,e){if(!this.alive)return!1;for(;this.samples.length&&e-this.samples[0].time>this.fadeTime;)this.samples.shift();if(!this.active&&this.samples.length===0)return this.alive=!1,this.geo.setDrawRange(0,0),!0;const n=this.samples.length;if(n<2)return this.geo.setDrawRange(0,0),!1;const i=this.positions,r=this.colors;for(let a=0;a<n;a++){const o=this.samples[a],l=Math.min(1,(e-o.time)/this.fadeTime),c=(1-l)*(1-l)*(this.active?1:.85),h=a*6;i[h]=o.base.x,i[h+1]=o.base.y,i[h+2]=o.base.z,i[h+3]=o.tip.x,i[h+4]=o.tip.y,i[h+5]=o.tip.z,r[h]=this.color.r*.35*c,r[h+1]=this.color.g*.35*c,r[h+2]=this.color.b*.35*c,r[h+3]=this.color2.r*1.3*c,r[h+4]=this.color2.g*1.3*c,r[h+5]=this.color2.b*1.3*c}return this.geo.attributes.position.needsUpdate=!0,this.geo.attributes.color.needsUpdate=!0,this.geo.setDrawRange(0,(n-1)*6),!1}}const $l=new It(16774882),Jl={player:{armor:1581626,armor2:988712,cloth:1845056,wrap:2366246,accent:11544097,accent2:8132632,trim:13214300,skin:13407342,hair:15525855,blade:14412287,glow:7320831,eye:12575743,scarf:12525346,wood:2365459,straw:7035196},ashigaru:{armor:2367519,armor2:1380884,cloth:2234906,wrap:1643797,accent:8264985,accent2:5182227,trim:7232326,skin:7171944,hair:920589,blade:11115410,glow:16733483,eye:16730658,scarf:4986904,wood:3022872,straw:4536362},ronin:{armor:2955034,armor2:1773073,cloth:1839637,wrap:1905688,accent:10034460,accent2:5771796,trim:9136965,skin:7368809,hair:1183505,blade:11772313,glow:16730666,eye:16734772,scarf:4658710,wood:2628118,straw:4207398},archer:{armor:2368808,armor2:1447963,cloth:1909794,wrap:1776922,accent:6235184,accent2:3872800,trim:7758924,skin:7106150,hair:986640,blade:11116180,glow:16742966,eye:16738869,scarf:3872288,wood:3811355,straw:4207912},brute:{armor:3480600,armor2:2035727,cloth:2561301,wrap:1773841,accent:9051415,accent2:5443601,trim:9399618,skin:9394762,hair:985868,blade:8813686,glow:16726558,eye:16722450,scarf:4002836,wood:3022358,straw:4470055},boss:{armor:1840156,armor2:920080,cloth:1708056,wrap:1576726,accent:11740703,accent2:7148310,trim:14198344,skin:6183512,hair:788747,blade:3878968,glow:16726818,eye:16723480,scarf:8263450,wood:2101782,straw:4140322}};function Oe(s,t={}){return new Je({color:s,roughness:.78,metalness:.06,flatShading:!0,...t})}function xr(s,t,e=0,n=0,i=0){const r=new te(s,t);return r.position.set(e,n,i),r.castShadow=!0,r.receiveShadow=!0,r}function et(s,t,e,n=0,i=0,r=0,a=0,o=0,l=0){const c=xr(t,e,n,i,r);return c.rotation.set(a,o,l),s.add(c),c}function jl(s,t,e){const n=new Kc,i=t;n.moveTo(-i*.48,0),n.quadraticCurveTo(-i*.55+e*.25,s*.45,e,s*.88),n.quadraticCurveTo(e+i*.35,s*.965,e+i*.62,s),n.quadraticCurveTo(e+i*.45,s*.9,e-i*.2+e*.1,s*.74),n.quadraticCurveTo(e*.25+i*.45,s*.36,i*.52,0),n.closePath();const r=new So(n,{depth:.02,bevelEnabled:!0,bevelThickness:.008,bevelSize:.008,bevelSegments:1,steps:1,curveSegments:10});return r.translate(0,0,-.01),r}function Xg(s,t,e){const n=new $t;n.name="weapon";let i=[1.05,0,0],r=.32,a=1.36;if(s==="katana"||s==="odachi"){const o=s==="odachi",l=o?.44:.3,c=o?1.82:1.14,h=o?.095:.064;et(n,new Et(o?.043:.036,o?.046:.04,l,8),e.wrap,0,.04,0);for(let v=0;v<4;v++)et(n,new Ye(o?.045:.038,.012,4,8),v%2?e.trim:e.accent,0,-.07+v*(l/4),0,Math.PI/2,0,0);et(n,new be(o?.06:.046,8,6),e.trim,0,.04-l/2-.02,0);const u=.04+l/2+.012,f=et(n,new Et(o?.14:.1,o?.14:.1,.035,o?8:12),e.trim,0,u,0);f.rotation.y=.3;const d=xr(jl(c,h,o?.2:.09),e.blade,0,u+.012,0);n.add(d);const m=xr(jl(c*1.02,h*1.7,o?.21:.095),e.bladeGlow,0,u+.012,0);m.castShadow=!1,m.receiveShadow=!1,m.scale.set(1,1,1.5),n.add(m),r=u+.28,a=u+c*.95,i=[o?.95:1.08,0,o?.12:0],et(n,new wt(h*.95,.05,.052),e.trim,0,u+.05,0)}else if(s==="spear"){et(n,new Et(.032,.038,2.35,8),e.wood,0,.42,0),et(n,new Ye(.055,.018,5,10),e.trim,0,1.58,0,Math.PI/2,0,0);const o=et(n,new ye(.1,.28,7),e.accent,0,1.46,0,Math.PI,0,0);o.castShadow=!1,et(n,new ye(.072,.52,4),e.blade,0,1.88,0).scale.set(1,1,.4);const l=et(n,new ye(.1,.62,4,1,!0),e.bladeGlow,0,1.9,0);l.scale.set(1,1,.45),l.castShadow=!1,i=[.28,0,0],r=1.2,a=2.12}else if(s==="club"){et(n,new Et(.078,.07,.85,8),e.wood,0,.15,0),et(n,new Et(.12,.15,.95,8),e.armor2,0,.95,0);for(let o=0;o<5;o++)et(n,new Ye(.142-Math.abs(o-2)*.012,.022,5,10),e.trim,0,.55+o*.2,0,Math.PI/2,0,0);for(let o=0;o<8;o++){const l=o*1.9,c=.6+o%4*.2;et(n,new ye(.04,.14,4),e.blade,Math.cos(l)*.15,c,Math.sin(l)*.15).rotation.set(Math.sin(l)*Math.PI/2,0,-Math.cos(l)*Math.PI/2)}et(n,new be(.13,8,6),e.accent,0,1.46,0),i=[.34,0,-.2],r=.7,a=1.55}return n.userData.rest=i,n.userData.baseY=r,n.userData.tipY=a,n}function Yg(s,t){const e=new $t,n=.62,i=Math.PI*.86,r=.026,a=new $t,o=xr(new Ye(n,r,6,24,i),t.wood);o.rotation.z=-i/2,a.add(o),a.rotation.y=-Math.PI/2,a.position.z=-n,e.add(a);const l=Math.sin(i/2)*n,c=-n+Math.cos(i/2)*n,h=et(e,new Et(.007,.007,l*2,4),Oe(15129800,{roughness:.5,emissive:3813408,emissiveIntensity:.4}),0,0,c);h.castShadow=!1;for(const u of[-1,1])et(e,new Et(.036,.036,.16,6),t.accent,0,u*(l-.1),c);return et(e,new Et(.036,.036,.16,6),t.trim,0,0,0),e}function qg(s,t){const e={armor:Oe(t.armor,{roughness:.62,metalness:.28}),armor2:Oe(t.armor2,{roughness:.66,metalness:.24}),cloth:Oe(t.cloth,{roughness:.92}),wrap:Oe(t.wrap,{roughness:.9}),accent:Oe(t.accent,{roughness:.75}),accent2:Oe(t.accent2,{roughness:.82}),trim:Oe(t.trim,{roughness:.38,metalness:.78,emissive:2759176,emissiveIntensity:.35}),skin:Oe(t.skin,{roughness:.78,flatShading:!1}),skinDark:Oe(new It(t.skin).multiplyScalar(.62).getHex(),{roughness:.82,flatShading:!1}),hair:Oe(t.hair,{roughness:.85}),wood:Oe(t.wood,{roughness:.8}),straw:Oe(t.straw,{roughness:.92,side:Se}),blade:Oe(t.blade,{roughness:.16,metalness:.94,emissive:t.glow,emissiveIntensity:s==="boss"?.75:.42}),bladeGlow:new Ie({color:t.glow,transparent:!0,opacity:s==="player"?.32:.28,blending:ze,depthWrite:!1}),eye:new Ie({color:t.eye}),mask:Oe(s==="boss"?1380374:1775644,{roughness:.45,metalness:.5}),gold:Oe(s==="boss"?14198344:13214300,{roughness:.32,metalness:.85,emissive:3809800,emissiveIntensity:.5})},n=[e.armor,e.armor2,e.cloth,e.wrap,e.accent,e.skin,e.skinDark,e.mask].map(M=>({mat:M,emissive:M.emissive.clone(),intensity:M.emissiveIntensity})),i=new $t;i.name=s;const r=new $t;r.position.y=.04,i.add(r);const a=new $t;a.position.y=.92,r.add(a);const o=M=>{const _=new $t;_.position.set(M*.17,0,0),a.add(_),et(_,new Et(.155,.205,.47,7),e.cloth,0,-.235,0),et(_,new wt(.2,.22,.07),e.accent2,0,-.27,.15).rotation.x=-.08;const E=new $t;return E.position.y=-.46,_.add(E),et(E,new Et(.1,.135,.42,7),e.wrap,0,-.21,0),et(E,new wt(.18,.3,.1),e.armor,0,-.2,.08),et(E,new wt(.2,.055,.13),e.trim,0,-.09,.075),et(E,new wt(.17,.11,.34),e.armor2,0,-.445,.075),et(E,new wt(.18,.04,.36),e.accent,0,-.5,.075),{leg:_,shin:E}},l=o(-1),c=o(1);for(let M=0;M<4;M++){const _=M*Math.PI/2+Math.PI/4,E=new $t;E.rotation.y=_;for(let F=0;F<2;F++)et(E,new wt(.27,.2,.06),F===0?e.armor:e.accent2,0,-.11-F*.17,.3-F*.03,.08+F*.1,0,0),et(E,new wt(.28,.035,.075),e.trim,0,-.2-F*.17,.3-F*.03,.08+F*.1,0,0);a.add(E)}et(a,new Et(.305,.32,.13,10),e.accent,0,.1,0),et(a,new wt(.16,.15,.1),e.accent2,.13,.09,.29,0,0,.2),et(a,new Et(.05,.05,.3,6),e.accent2,.25,-.02,.24,.2,0,-.5);const h=new $t;h.position.y=.06,a.add(h),et(h,new Et(.36,.29,.52,8),e.armor,0,.27,0).scale.set(1.02,1,.78),et(h,new Et(.365,.34,.085,8),e.accent2,0,.13,0).scale.set(1.03,1,.8),et(h,new Et(.35,.345,.07,8),e.trim,0,.185,0).scale.set(1.02,1,.8),et(h,new wt(.05,.5,.06),e.trim,0,.31,.295).scale.set(1,1,.8),et(h,new wt(.3,.07,.07),e.accent,0,.4,.28),et(h,new hi(.07,10),e.gold,0,.35,.306),et(h,new wt(.34,.38,.07),e.armor2,0,.3,-.27),et(h,new Et(.34,.31,.05,8),e.accent,0,.5,0).scale.set(1.02,1,.82),et(h,new Et(.085,.1,.14,8),e.skinDark,0,.59,0);const u=M=>{const _=new $t;_.position.set(M*.39,.48,0),h.add(_);for(let E=0;E<3;E++){const F=et(_,new wt(.24+E*.025,.075,.34+E*.02),E===1?e.accent2:e.armor2,M*(.045+E*.035),.03-E*.085,0,0,0,M*(.24+E*.1));et(F,new wt(.27,.018,.35),e.accent,0,-.025,0)}return et(_,new wt(.05,.06,.4),e.trim,M*.02,.075,0,0,0,M*.2),_};u(-1),u(1);const f=M=>{const _=new $t;_.position.set(M*.38,.47,0),h.add(_),et(_,new Et(.105,.088,.32,7),e.cloth,0,-.16,0),et(_,new Et(.112,.095,.22,7),e.armor2,0,-.14,0);const E=new $t;E.position.y=-.32,_.add(E),et(E,new Et(.086,.075,.3,7),e.wrap,0,-.15,0),et(E,new wt(.16,.24,.16),e.armor,0,-.16,.01),et(E,new wt(.175,.045,.18),e.trim,0,-.055,.01);const F=new $t;return F.position.y=-.33,E.add(F),et(F,new be(.078,8,6),e.skinDark,0,0,0),{arm:_,elbow:E,hand:F}},d=f(-1),m=f(1),v=new $t;v.position.y=.68,h.add(v),et(v,new be(.165,14,10),e.skin,0,.14,.01).scale.set(.92,1.06,.95),et(v,new wt(.26,.15,.1),e.mask,0,.09,.125),et(v,new wt(.2,.035,.05),e.armor2,0,.16,.16);for(const M of[-1,1]){const _=et(v,new wt(.048,.02,.02),e.eye,M*.065,.185,.158);_.castShadow=!1,et(v,new wt(.075,.022,.03),e.mask,M*.065,.213,.158,0,0,M*.18)}et(v,new wt(.045,.065,.055),e.skinDark,0,.13,.17);for(const M of[-1,1])et(v,new be(.04,6,5),e.skin,M*.157,.14,0).scale.set(.5,1,.8);let p=null,b=null,S=null,x=[];if(s==="player"){et(v,new be(.185,14,8,0,Math.PI*2,0,Math.PI*.56),e.hair,0,.19,-.01,-.14,0,0),et(v,new be(.15,10,8),e.hair,0,.16,-.085).scale.set(1.02,.95,.8),et(v,new be(.058,8,6),e.accent,0,.315,-.07,0,0,.3),p=new $t,p.position.set(0,.31,-.1),v.add(p),p.rotation.x=.9,et(p,new Et(.07,.03,.62,7),e.hair,0,-.31,0),et(p,new ye(.055,.3,6),e.hair,0,-.72,0,Math.PI,0,0),et(v,new Ye(.176,.024,6,18),e.accent,0,.218,0,Math.PI/2+.1,0,0).scale.set(.95,.99,1.05);for(const E of[-1,1])et(p.parent,new wt(.045,.34,.02),e.accent,E*.05,.12,-.17,-.85+E*.15,0,E*.22);const _=et(a,new Et(.04,.045,1.12,7),e.armor2,-.35,.02,-.06,.36,.22,.32);et(_,new Ye(.058,.022,5,9),e.trim,0,.5,0,0,0,0),et(_,new Ye(.05,.016,5,9),e.accent,0,-.2,0,0,0,0)}else if(s==="ashigaru"||s==="archer"){const M=et(v,new ye(s==="archer"?.42:.5,s==="archer"?.26:.22,16,1,!0),e.straw,0,.35,0);M.rotation.y=.2,et(v,new Et(.03,.04,.06,6),e.wood,0,.5,0),et(v,new be(.172,10,8),e.wrap,0,.18,-.02).scale.set(.98,.95,1),s==="archer"&&(et(v,new ye(.21,.35,7),e.cloth,0,.2,-.12,.5,0,0).scale.set(1,1,.7),S=Yg(t,e),S.position.set(0,0,0),d.hand.add(S));for(const _ of[-1,1])et(v,new wt(.09,.07,.03),e.cloth,_*.12,.1,-.12,0,0,_*.2)}else if(s==="ronin")et(v,new be(.182,12,8,0,Math.PI*2,0,Math.PI*.58),e.hair,0,.19,-.015,-.1,0,0),et(v,new Et(.05,.07,.24,6),e.hair,0,.38,-.07,-.35,0,0),et(v,new Ye(.178,.026,6,16),e.accent,0,.22,0,Math.PI/2+.1,0,0),et(v,new Et(.11,.14,.17,7),e.armor2,0,.27,-.14,.28,0,0);else if(s==="brute"){et(v,new be(.19,10,8),e.hair,0,.2,-.05).scale.set(1.02,1,.95);for(const M of[-1,1]){const _=et(v,new ye(.06,.38,6),e.trim,M*.13,.43,.02,.15,0,-M*.42);x.push(_),et(v,new wt(.075,.022,.03),e.eye,M*.075,.2,.162,0,0,M*.35).castShadow=!1;const E=et(v,new ye(.025,.09,4),e.hair,M*.075,.035,.18,Math.PI,0,0);E.castShadow=!1}et(v,new wt(.22,.09,.06),e.accent,0,.11,.16)}else if(s==="boss"){et(v,new be(.205,12,8),e.armor2,0,.24,-.01).scale.set(1.02,.9,1.06),et(v,new Et(.26,.3,.05,12),e.armor,0,.25,0,.06,0,0),et(v,new Et(.1,.14,.14,8),e.gold,0,.38,0),et(v,new Ye(.3,.034,6,26,Math.PI*1.12),e.gold,0,.46,.12,0,0,Math.PI*.44),et(v,new be(.05,8,6),e.gold,0,.67,.13);for(const M of[-1,1]){et(v,new wt(.19,.11,.04),e.armor,M*.21,.12-0,0,.05,M*1.1,M*.35),et(v,new wt(.2,.1,.04),e.accent2,M*.25,.02,-.045,.18,M*1.35,M*.42);const _=et(v,new wt(.07,.026,.03),e.eye,M*.078,.185,.158,0,0,M*.34);_.castShadow=!1}et(v,new wt(.25,.16,.11),e.mask,0,.075,.13),et(v,new wt(.2,.035,.06),e.gold,0,.155,.17);for(const M of[-1,1])et(v,new ye(.028,.11,4),e.gold,M*.085,0,.185,Math.PI,0,0);et(v,new wt(.5,.3,.06),e.armor,0,.05,-.17,.25,0,0),et(v,new wt(.52,.055,.075),e.gold,0,.17,-.15,.25,0,0)}const D=new $t;m.hand.add(D);let C=null,A=null,L=null;if(s!=="archer"){C=Xg(s==="player"||s==="ronin"?"katana":s==="ashigaru"?"spear":s==="brute"?"club":"odachi",t,e),D.add(C);const _=C.userData.rest;C.rotation.set(_[0],_[1],_[2]),A=new xe,A.position.set(0,C.userData.baseY,0),C.add(A),L=new xe,L.position.set(0,C.userData.tipY,0),C.add(L),D.userData.rest=_}else D.visible=!1,D.userData.rest=[0,0,0];return{kind:s,mats:e,flashMats:n,root:i,visual:r,hips:a,torso:h,head:v,legL:l.leg,shinL:l.shin,legR:c.leg,shinR:c.shin,armL:d.arm,elbowL:d.elbow,handL:d.hand,armR:m.arm,elbowR:m.elbow,handR:m.hand,weapon:D,weaponMesh:C,bladeBase:A,bladeTip:L,ponytail:p,hat:b,bowHolder:S,horns:x,scaleY:1}}const Zg=(s,t,e)=>Math.max(t,Math.min(e,s)),Kg=s=>(s=Zg(s,0,1),s*s*(3-2*s)),$g=(s,t,e)=>[s[0]+(t[0]-s[0])*e,s[1]+(t[1]-s[1])*e,s[2]+(t[2]-s[2])*e],nh=["torso","head","armL","elbowL","handL","armR","elbowR","handR","legL","shinL","legR","shinR","visualRot","hipsRot","weapon","bow"];function Jg(s,t){const e={hipsY:.92,hipsRot:[0,0,0],visualRot:[0,0,0],visualY:.04,torso:[.04,0,0],head:[0,0,0],armL:[.08,0,.1],elbowL:[-.2,0,0],handL:[0,0,0],armR:[-.22,0,-.12],elbowR:[-.55,0,0],handR:[0,0,0],legL:[0,0,.035],shinL:[0,0,0],legR:[0,0,-.035],shinR:[0,0,0],weapon:(t||[0,0,0]).slice(),bow:[0,0,0]};return s==="ashigaru"?(e.armR=[-.3,.05,-.16],e.elbowR=[-.75,0,0],e.armL=[-.45,.1,.35],e.elbowL=[-.65,0,0],e.legL[2]=.07,e.legR[2]=-.07):s==="archer"?(e.armL=[-.05,0,.22],e.elbowL=[-.3,0,0],e.armR=[-.12,0,-.15],e.elbowR=[-.4,0,0]):s==="brute"?(e.armL=[-.15,0,.34],e.elbowL=[-.65,0,0],e.armR=[-.35,0,-.34],e.elbowR=[-.7,0,0],e.legL[2]=.1,e.legR[2]=-.1,e.hipsY=.9):s==="boss"?(e.armL=[-.32,.1,.32],e.elbowL=[-.75,0,0],e.armR=[-.35,-.05,-.3],e.elbowR=[-.7,0,0],e.legL[2]=.11,e.legR[2]=-.11,e.hipsY=.9,e.torso=[.05,.12,0]):s==="player"&&(e.armR=[-.25,.05,-.14],e.elbowR=[-.6,0,0]),e}function Ql(s,t){s.hips.position.y=t.hipsY,s.hips.rotation.set(t.hipsRot[0],t.hipsRot[1],t.hipsRot[2]),s.visual.position.y=t.visualY,s.visual.rotation.set(t.visualRot[0],t.visualRot[1],t.visualRot[2]),s.torso.rotation.set(t.torso[0],t.torso[1],t.torso[2]),s.head.rotation.set(t.head[0],t.head[1],t.head[2]),s.armL.rotation.set(t.armL[0],t.armL[1],t.armL[2]),s.elbowL.rotation.set(t.elbowL[0],t.elbowL[1],t.elbowL[2]),s.handL.rotation.set(t.handL[0],t.handL[1],t.handL[2]),s.armR.rotation.set(t.armR[0],t.armR[1],t.armR[2]),s.elbowR.rotation.set(t.elbowR[0],t.elbowR[1],t.elbowR[2]),s.handR.rotation.set(t.handR[0],t.handR[1],t.handR[2]),s.legL.rotation.set(t.legL[0],t.legL[1],t.legL[2]),s.shinL.rotation.set(t.shinL[0],t.shinL[1],t.shinL[2]),s.legR.rotation.set(t.legR[0],t.legR[1],t.legR[2]),s.shinR.rotation.set(t.shinR[0],t.shinR[1],t.shinR[2]),s.weapon&&s.weapon.rotation.set(t.weapon[0],t.weapon[1],t.weapon[2]),s.bowHolder&&s.bowHolder.rotation.set(t.bow[0],t.bow[1],t.bow[2])}function Ui(s,t,e,n){const i=t;let r=e;r[0].t>1e-4&&(r=[{t:0},...r]),r[r.length-1].t<.9999&&(r=[...r,{t:1}]);let a=r[0],o=r[0];if(s<=r[0].t)a=o=r[0];else if(s>=r[r.length-1].t)a=o=r[r.length-1];else for(let m=0;m<r.length-1;m++)if(s>=r[m].t&&s<=r[m+1].t){a=r[m],o=r[m+1];break}const l=a===o?0:Kg((s-a.t)/(o.t-a.t)),c={};for(const m of nh){const v=a[m]!==void 0?a[m]:i[m],g=o[m]!==void 0?o[m]:i[m];c[m]=$g(v,g,l)}const h=a.hipsY!==void 0?a.hipsY:i.hipsY,u=o.hipsY!==void 0?o.hipsY:i.hipsY;c.hipsY=h+(u-h)*l;const f=a.visualY!==void 0?a.visualY:i.visualY,d=o.visualY!==void 0?o.visualY:i.visualY;return c.visualY=f+(d-f)*l,c}function jg(s){return{combo0:[{t:0},{t:.2,hipsY:.87,torso:[.02,.95,0],armR:[-1.05,.35,-1.15],elbowR:[-.35,0,0],weapon:[.3,.15,.95],armL:[-.5,-.45,.55],elbowL:[-1.15,0,0],legL:[-.25,0,.06],legR:[.2,0,-.06],shinR:[.22,0,0]},{t:.46,hipsY:.84,torso:[.15,-.95,-.05],armR:[-.82,-.35,.58],elbowR:[-.22,0,0],weapon:[.38,-.1,-.52],armL:[-.1,.3,-.55],elbowL:[-.55,0,0],legL:[-.36,0,.06],shinL:[.3,0,0],legR:[.3,0,-.06]},{t:.66,hipsY:.88,torso:[.1,-1.02,0],armR:[-.65,-.25,.72],elbowR:[-.35,0,0],weapon:[.52,0,-.38],armL:[-.05,.25,-.4],elbowL:[-.45,0,0],legL:[-.25,0,.05],legR:[.2,0,-.05]},{t:1}],combo1:[{t:0},{t:.18,hipsY:.84,torso:[-.05,-.92,.04],armR:[-.55,.45,.78],elbowR:[-.8,0,0],weapon:[.58,.15,-.62],armL:[-.8,-.3,.22],elbowL:[-1,0,0],legL:[-.2,0,.06],legR:[.24,0,-.06],shinR:[.25,0,0]},{t:.45,hipsY:.99,torso:[-.12,.9,-.06],armR:[-2.1,.25,-.78],elbowR:[-.15,0,0],weapon:[.32,.1,.68],armL:[-.1,.35,-.52],elbowL:[-.5,0,0],legL:[-.15,0,.06],legR:[.28,0,-.06],visualY:.08},{t:.66,hipsY:.91,torso:[-.05,1,0],armR:[-2,.2,-.88],elbowR:[-.3,0,0],weapon:[.5,0,.52],armL:[0,.25,-.35],elbowL:[-.4,0,0],visualY:.06},{t:1}],combo2:[{t:0},{t:.26,hipsY:.9,torso:[-.17,.25,0],armR:[-2.95,.1,-.15],elbowR:[-.55,0,0],weapon:[.15,0,-.1],armL:[-2.5,-.2,.35],elbowL:[-.8,0,0],legL:[-.3,0,.06],shinL:[.25,0,0],legR:[.28,0,-.06],visualY:.09},{t:.48,hipsY:.79,torso:[.42,0,0],armR:[-.55,.05,.05],elbowR:[-.08,0,0],weapon:[.8,0,0],armL:[-.55,-.2,-.25],elbowL:[-.35,0,0],legL:[-.46,0,.08],shinL:[.58,0,0],legR:[.42,0,-.08],shinR:[.3,0,0],visualY:0},{t:.68,hipsY:.82,torso:[.33,0,0],armR:[-.45,0,.05],elbowR:[-.2,0,0],weapon:[.86,0,0],armL:[-.3,-.2,-.15],elbowL:[-.35,0,0],legL:[-.34,0,.07],shinL:[.42,0,0],legR:[.3,0,-.07],shinR:[.2,0,0],visualY:.02},{t:1}],special:[{t:0},{t:.16,hipsY:.74,torso:[.26,.75,0],armR:[-.4,.3,.85],elbowR:[-1.35,0,0],weapon:[2.5,0,.2],armL:[-1.1,-.1,.6],elbowL:[-1.2,0,0],legL:[-.4,0,.1],shinL:[.55,0,0],legR:[.36,0,-.1],shinR:[.5,0,0],visualRot:[0,0,0],visualY:0},{t:.3,hipsY:.82,torso:[.18,-.45,0],armR:[-.55,-.35,.4],elbowR:[-.3,0,0],weapon:[.3,0,-.5],armL:[-.2,.3,-.45],elbowL:[-.5,0,0],legL:[-.35,0,.1],shinL:[.4,0,0],legR:[.32,0,-.1],shinR:[.3,0,0],visualRot:[0,-Math.PI*.45,0],visualY:.03},{t:.43,hipsY:.86,torso:[.15,.5,0],armR:[-1.1,.2,-1.15],elbowR:[-.1,0,0],weapon:[.25,0,.8],armL:[-.5,-.2,.5],elbowL:[-.5,0,0],legL:[-.42,0,.12],shinL:[.35,0,0],legR:[.4,0,-.12],visualRot:[0,-Math.PI*1.5,0],visualY:.05},{t:.68,hipsY:.86,torso:[.1,0,0],armR:[-.9,0,.5],elbowR:[-.2,0,0],weapon:[.5,0,.2],armL:[-.2,.2,-.3],elbowL:[-.4,0,0],legL:[-.36,0,.1],shinL:[.3,0,0],legR:[.34,0,-.1],visualRot:[0,-Math.PI*2,0],visualY:.04},{t:.86,hipsY:.9,torso:[.04,.15,0],armR:[-.4,0,-.1],elbowR:[-.4,0,0],weapon:[.85,0,.1],visualRot:[0,-Math.PI*2,0]},{t:1,visualRot:[0,-Math.PI*2,0]}],dodge:[{t:0},{t:.22,hipsY:.7,visualY:0,torso:[.3,0,.18],armR:[-.6,.2,.7],elbowR:[-1.2,0,0],armL:[-.5,-.2,-.5],elbowL:[-1,0,0],legL:[-.65,0,.1],shinL:[.9,0,0],legR:[.35,0,-.1],shinR:[.7,0,0],visualRot:[-.28,0,.12]},{t:.62,hipsY:.75,visualY:.01,torso:[.22,0,.1],armR:[-.5,.1,.4],elbowR:[-1,0,0],armL:[-.4,-.1,-.35],elbowL:[-.8,0,0],legL:[-.4,0,.1],shinL:[.55,0,0],legR:[.3,0,-.1],shinR:[.45,0,0],visualRot:[-.12,0,.05]},{t:1}],parry:[{t:0},{t:.2,hipsY:.84,torso:[-.12,.5,.05],armR:[-1.55,.4,.55],elbowR:[-.85,0,0],weapon:[-.15,.3,-.7],armL:[-1,-.3,-.4],elbowL:[-1.1,0,0],legL:[-.2,0,.08],legR:[.25,0,-.08]},{t:.55,hipsY:.86,torso:[-.05,.35,0],armR:[-1.3,.3,.45],elbowR:[-1,0,0],weapon:[.05,.25,-.55],armL:[-.9,-.25,-.35],elbowL:[-1,0,0]},{t:1}],hit:[{t:0},{t:.2,hipsY:.82,torso:[-.34,.22,.12],head:[-.25,.1,.06],armR:[-.05,.1,-.65],elbowR:[-.35,0,0],armL:[.3,-.2,.6],elbowL:[-.4,0,0],legL:[.28,0,.08],shinL:[.2,0,0],legR:[-.25,0,-.08],shinR:[.3,0,0],weapon:[1.25,.1,-.2]},{t:.55,hipsY:.86,torso:[-.18,.12,.06],head:[-.12,.05,.03],armR:[-.15,.05,-.45],elbowR:[-.45,0,0],armL:[.15,-.1,.4],elbowL:[-.3,0,0],legL:[.16,0,.06],legR:[-.12,0,-.06]},{t:1}]}}const Qg={hipsY:.8,torso:[.16,.28,0],armR:[-1.15,.25,.75],elbowR:[-1.1,0,0],weapon:[.1,.25,-.35],armL:[-1.15,-.25,-.5],elbowL:[-1.25,0,0],legL:[-.28,0,.07],shinL:[.45,0,0],legR:[.3,0,-.07],shinR:[.35,0,0]};function ih(s){return{overhead:{windup:[{t:0},{t:1,hipsY:.94,torso:[-.16,.15,0],armR:[-2.9,.12,-.2],elbowR:[-.5,0,0],weapon:[-.1,0,.1],armL:[-2.35,-.2,.32],elbowL:[-.85,0,0],legL:[-.18,0,.08],legR:[.2,0,-.08],head:[-.12,0,0]}],hit:{torso:[.44,0,0],armR:[-.52,.05,.02],elbowR:[-.1,0,0],weapon:[.78,0,0],armL:[-.75,-.15,-.28],elbowL:[-.35,0,0],hipsY:.8,legL:[-.42,0,.08],shinL:[.5,0,0],legR:[.36,0,-.08],shinR:[.3,0,0]},wind:{hipsY:.95,torso:[-.17,.16,0],armR:[-2.92,.12,-.2],elbowR:[-.5,0,0],weapon:[-.1,0,.1],armL:[-2.35,-.2,.32],elbowL:[-.85,0,0],legL:[-.18,0,.08],legR:[.2,0,-.08],head:[-.12,0,0]}},sweep:{windup:[{t:0},{t:1,hipsY:.86,torso:[-.04,1.12,0],armR:[-.95,.4,-1.25],elbowR:[-.2,0,0],weapon:[.25,.2,1],armL:[-.65,-.4,.42],elbowL:[-.95,0,0],legL:[-.15,0,.08],legR:[.22,0,-.08]}],hit:{torso:[.15,-1.22,-.05],armR:[-.9,-.38,.62],elbowR:[-.15,0,0],weapon:[.3,-.1,-.55],armL:[-.1,.3,-.55],elbowL:[-.5,0,0],hipsY:.82,legL:[-.35,0,.08],shinL:[.35,0,0],legR:[.32,0,-.08]},wind:{hipsY:.86,torso:[-.04,1.12,0],armR:[-.95,.4,-1.25],elbowR:[-.2,0,0],weapon:[.25,.2,1],armL:[-.65,-.4,.42],elbowL:[-.95,0,0],legL:[-.15,0,.08],legR:[.22,0,-.08]}},thrust:{windup:[{t:0},{t:1,hipsY:.83,torso:[-.08,.5,0],armR:[.35,.15,-.25],elbowR:[-1.3,0,0],weapon:[1.42,0,0],armL:[-1.2,-.2,.1],elbowL:[-.5,0,0],legL:[.2,0,.06],legR:[-.3,0,-.06],shinR:[.35,0,0],head:[0,-.25,0]}],hit:{hipsY:.8,torso:[.3,-.2,0],armR:[-1.5,.1,0],elbowR:[-.05,0,0],weapon:[1.5,0,0],armL:[.15,.2,.4],elbowL:[-.4,0,0],legL:[-.55,0,.06],shinL:[.3,0,0],legR:[.4,0,-.06],head:[0,0,0]},wind:{hipsY:.83,torso:[-.08,.5,0],armR:[.35,.15,-.25],elbowR:[-1.3,0,0],weapon:[1.42,0,0],armL:[-1.2,-.2,.1],elbowL:[-.5,0,0],legL:[.2,0,.06],legR:[-.3,0,-.06],shinR:[.35,0,0]}},shoot:{windup:[{t:0},{t:1,torso:[.02,.55,0],armL:[-1.52,0,-.06],elbowL:[-.06,0,0],bow:[1.57,0,0],armR:[-1,.2,.72],elbowR:[-2,0,0],hipsY:.9,legL:[-.12,0,.1],legR:[.15,0,-.1],head:[0,-.35,0]}],hit:{torso:[.03,.4,0],armL:[-1.52,0,-.06],elbowL:[-.06,0,0],bow:[1.57,0,0],armR:[-1,.25,.35],elbowR:[-.5,0,0],hipsY:.9,legL:[-.12,0,.1],legR:[.15,0,-.1],head:[0,-.2,0]},wind:{}},slam:{windup:[{t:0},{t:1,hipsY:.98,torso:[-.2,0,0],armR:[-2.95,.05,-.1],elbowR:[-.45,0,0],weapon:[-.05,0,.25],armL:[-2.7,-.15,.28],elbowL:[-.65,0,0],legL:[-.15,0,.1],legR:[.15,0,-.1],head:[-.15,0,0],visualY:.08}],hit:{hipsY:.72,torso:[.5,0,0],armR:[-.3,0,.05],elbowR:[-.1,0,0],weapon:[.42,0,.1],armL:[-.35,-.1,-.25],elbowL:[-.25,0,0],legL:[-.4,0,.1],shinL:[.55,0,0],legR:[.35,0,-.1],shinR:[.4,0,0],head:[.1,0,0],visualY:0},wind:{hipsY:.98,torso:[-.2,0,0],armR:[-2.95,.05,-.1],elbowR:[-.45,0,0],weapon:[-.05,0,.25],armL:[-2.7,-.15,.28],elbowL:[-.65,0,0],legL:[-.15,0,.1],legR:[.15,0,-.1],head:[-.15,0,0],visualY:.08}},dash:{windup:[{t:0},{t:1,hipsY:.74,torso:[.2,1.05,0],armR:[-.5,.3,-1.2],elbowR:[-.45,0,0],weapon:[.3,.2,.95],armL:[-1,-.15,.5],elbowL:[-1,0,0],legL:[.25,0,.12],shinL:[.4,0,0],legR:[-.35,0,-.12],shinR:[.5,0,0],head:[0,-.35,0]}],hit:{hipsY:.78,torso:[.25,-1.25,0],armR:[-1.05,-.3,.55],elbowR:[-.1,0,0],weapon:[.28,-.1,-.55],armL:[-.25,.25,-.55],elbowL:[-.4,0,0],legL:[-.5,0,.12],shinL:[.4,0,0],legR:[.42,0,-.12],head:[0,.1,0]},wind:{hipsY:.74,torso:[.2,1.05,0],armR:[-.5,.3,-1.2],elbowR:[-.45,0,0],weapon:[.3,.2,.95],armL:[-1,-.15,.5],elbowL:[-1,0,0],legL:[.25,0,.12],shinL:[.4,0,0],legR:[-.35,0,-.12],shinR:[.5,0,0],head:[0,-.35,0]}}}}const tc=[{t:0},{t:.16,hipsY:.84,torso:[-.32,.25,.1],head:[-.22,.1,0],armR:[.15,.1,-.6],elbowR:[-.25,0,0],armL:[.35,-.2,.65],elbowL:[-.3,0,0],legL:[.25,0,.08],legR:[-.2,0,-.08],visualRot:[0,0,-.05],visualY:.03},{t:.58,hipsY:.87,torso:[-.2,.15,.06],head:[-.14,.06,0],armR:[.02,.05,-.45],elbowR:[-.35,0,0],armL:[.22,-.12,.5],elbowL:[-.35,0,0],legL:[.15,0,.07],legR:[-.12,0,-.07],visualRot:[0,0,-.03],visualY:.035},{t:1}];function ec(s,t,e,n){const i=s.kind;if(i==="player"){if(e.name==="guard")return la(t,Qg);const a=(s._playerKeys||(s._playerKeys=jg()))[e.name];if(a)return Ui(n,t,a)}if(e.name==="windup"||e.name==="strike"||e.name==="aim"||e.name==="release"){const r=s._enemyStyles||(s._enemyStyles=ih()),a=r[e.style]||r.overhead;if(e.name==="windup")return Ui(n,t,a.windup);const o=e.fromPose||la(t,a.wind),l=la(t,a.hit),c=[{t:0,...o},{t:.3,...l},{t:.58,...l},{t:1,...t}];return Ui(n,t,c)}return e.name==="stagger"||e.name==="dodge"&&i!=="player"?Ui(n,t,tc):{...t}}function la(s,t){const e={};for(const n of nh)e[n]=t[n]!==void 0?t[n].slice():s[n].slice();return e.hipsY=t.hipsY!==void 0?t.hipsY:s.hipsY,e.visualY=t.visualY!==void 0?t.visualY:s.visualY,e}function nc(s,t,e){const n=s._enemyStyles||(s._enemyStyles=ih()),i=n[e]||n.overhead;return Ui(1,t,i.windup)}const pr=(s,t,e)=>Math.max(t,Math.min(e,s)),tv=s=>(s=pr(s,0,1),s*s*(3-2*s)),ic={player:{scale:1,scarf:1.78,pose:"player",weapon:"katana"},ashigaru:{scale:1,scarf:0,weapon:"spear"},ronin:{scale:1.02,scarf:1.15,weapon:"katana"},archer:{scale:.98,scarf:0,weapon:"bow"},brute:{scale:1.34,scarf:1.3,weapon:"club"},boss:{scale:1.56,scarf:1.65,weapon:"odachi"}};class sh{constructor(t="player"){this.kind=t,this.isPlayer=t==="player",this.cfg=ic[t]||ic.ashigaru;const e=Jl[t]||Jl.ashigaru;this.palette=e;const n=qg(t,e);this.rig=n,this.root=n.root,this.root.scale.setScalar(this.cfg.scale),this.visual=n.visual,this.B=Jg(t,n.weapon.userData.rest),this.anim={name:"idle",t:0,dur:0,style:"overhead",fromPose:null},this.time=Math.random()*10,this.moveAmount=0,this.walkPhase=Math.random()*6,this.guarding=!1,this.flashT=0,this.flashOn=!1,this.scarfFlow=0,this.cfg.scarf>0&&this._buildScarf(e,this.cfg.scarf),this.baseY=0}_buildScarf(t,e){const a=new Float32Array(117),o=new Float32Array(78),l=[];for(let d=0;d<=12;d++)for(let m=0;m<3;m++){const v=d*3+m;if(o[v*2]=m/2,o[v*2+1]=1-d/12,d<12&&m<2){const g=v,p=v+1,b=v+3,S=v+3+1;l.push(g,b,p,p,b,S)}}const c=new Me;c.setAttribute("position",new ge(a,3).setUsage(oi)),c.setAttribute("uv",new ge(o,2)),c.setIndex(l);const h=new It(t.scarf),u=new Je({color:h,emissive:h.clone().multiplyScalar(.26),roughness:.88,metalness:.02,side:Se}),f=new te(c,u);f.frustumCulled=!1,f.castShadow=!0,f.receiveShadow=!1,f.renderOrder=2,this.rig.torso.add(f),this.scarf={mesh:f,geo:c,seg:12,cols:3,L:e,phase:d=>0},this._updateScarf(0)}_updateScarf(t){if(!this.scarf)return;const{geo:e,seg:n,cols:i,L:r}=this.scarf,a=e.attributes.position.array,o=this.time,l=tv(this.moveAmount),c=this.isPlayer?0:1.7,h=0,u=.49,f=-.225;for(let d=0;d<=n;d++){const m=d/n,v=l*.26*Math.sin(m*2.2)+l*m*.12,g=Math.sin(o*4.6-m*6.4+c)*m*(.09+.13*l),p=Math.sin(o*3.3-m*4.4+c*1.7)*m*(.05+.07*l),b=h+g*.75+Math.sin(o*1.7-m*2.6)*m*.1,S=u-m*(.62-l*.28)-m*m*.12+v+p,x=f-m*r*(.7+.3*l)-m*m*.1*r,D=(.245*(1-.5*m)+.025*Math.sin(o*6-m*10))*(this.kind==="boss"?1.25:1),C=Math.sin(o*2.2-m*4.5+c)*(.25+.55*l)*m;for(let A=0;A<i;A++){const L=A/(i-1)-.5,M=(d*i+A)*3;a[M]=b+L*D*Math.cos(C),a[M+1]=S+L*D*Math.sin(C)*.55,a[M+2]=x-L*D*Math.sin(C)*.75}}e.attributes.position.needsUpdate=!0,e.computeVertexNormals(),e.computeBoundingSphere()}setAnim(t,e=.4,n={}){this.anim={name:t,t:0,dur:e,style:n.style||this.anim.style||"overhead",fromPose:n.fromPose||null}}idle(){this.anim={name:"idle",t:0,dur:0,style:this.anim.style,fromPose:null}}guard(t){this.guarding=t}flash(t=1){this.flashT=Math.max(this.flashT,.13*t),this.flashOn=!0}bladeWorld(t,e){const n=this.rig;return!n.bladeBase||!n.bladeTip?!1:(this.root.updateMatrixWorld(!0),n.bladeBase.getWorldPosition(t),n.bladeTip.getWorldPosition(e),!0)}update(t,e=0){this.time+=t;const n=this.anim;n.name!=="idle"&&n.name!=="guard"&&n.dur>0&&(n.t+=t,n.t>=n.dur&&this.idle());const i=pr(e/4.8,0,1);this.moveAmount+=(i-this.moveAmount)*Math.min(1,t*11),this.walkPhase+=t*(4+Math.min(e,7)*1.05),this.scarfFlow+=(this.moveAmount-this.scarfFlow)*Math.min(1,t*5);const r=this.rig,a=this.B;if(r.visual.rotation.set(0,0,0),r.visual.position.set(0,a.visualY,0),r.hips.position.set(0,a.hipsY,0),r.hips.rotation.set(0,0,0),r.torso.rotation.set(a.torso[0],a.torso[1],a.torso[2]),r.head.rotation.set(a.head[0],a.head[1],a.head[2]),r.armL.rotation.set(a.armL[0],a.armL[1],a.armL[2]),r.elbowL.rotation.set(a.elbowL[0],a.elbowL[1],a.elbowL[2]),r.armR.rotation.set(a.armR[0],a.armR[1],a.armR[2]),r.elbowR.rotation.set(a.elbowR[0],a.elbowR[1],a.elbowR[2]),r.handL.rotation.set(0,0,0),r.handR.rotation.set(0,0,0),r.legL.rotation.set(a.legL[0],a.legL[1],a.legL[2]),r.shinL.rotation.set(a.shinL[0],a.shinL[1],a.shinL[2]),r.legR.rotation.set(a.legR[0],a.legR[1],a.legR[2]),r.shinR.rotation.set(a.shinR[0],a.shinR[1],a.shinR[2]),r.weapon&&r.weapon.rotation.set(a.weapon[0],a.weapon[1],a.weapon[2]),r.bowHolder&&r.bowHolder.rotation.set(a.bow[0],a.bow[1],a.bow[2]),n.name==="idle"||n.name==="guard"){const o=this.moveAmount,l=this.walkPhase,c=this.time,h=Math.sin(c*1.9);r.hips.position.y+=h*.011+Math.abs(Math.sin(l))*.055*o-.02*o,r.torso.rotation.x+=h*.01+.12*o,r.torso.rotation.y+=Math.sin(l)*.09*o,r.torso.rotation.z+=Math.sin(l)*.035*o,r.head.rotation.y+=Math.sin(c*.45)*.08*(1-o),r.head.rotation.x+=-.05*o;const u=Math.sin(l),f=Math.sin(l+Math.PI);r.legL.rotation.x+=-u*.82*o,r.legR.rotation.x+=-f*.82*o,r.legL.rotation.z+=.02*o,r.legR.rotation.z-=.02*o,r.shinL.rotation.x+=(.12+Math.max(0,Math.sin(l+.9))*1.05)*o,r.shinR.rotation.x+=(.12+Math.max(0,Math.sin(l+Math.PI+.9))*1.05)*o,r.armL.rotation.x+=u*.5*o+Math.sin(l+.5)*.2*o,r.elbowL.rotation.x+=-.15*o-Math.max(0,u)*.25*o,r.armR.rotation.x+=-u*.26*o,r.elbowR.rotation.x+=-.1*o,this.kind==="ashigaru"&&(r.armL.rotation.x+=0),this.kind==="archer"&&(r.armL.rotation.x+=-.15*o,r.armL.rotation.z+=.1*o),(this.guarding||n.name==="guard")&&Ql(r,ec(r,a,{name:"guard"},0))}else{const o=pr(n.t/n.dur,0,1);Ql(r,ec(r,a,n,o))}if(r.ponytail&&(r.ponytail.rotation.x=.86+this.moveAmount*.42+Math.sin(this.time*3.6)*.12,r.ponytail.rotation.z=Math.sin(this.time*2.7+.5)*.12+Math.sin(this.walkPhase)*.1*this.moveAmount),this._updateScarf(t),this.flashT>0){this.flashT-=t;const o=pr(this.flashT/.13,0,1);for(const l of r.flashMats)l.mat.emissive.setRGB(1,.88,.78),l.mat.emissiveIntensity=l.intensity+o*1.15;if(this.flashT<=0){for(const l of r.flashMats)l.mat.emissive.copy(l.emissive),l.mat.emissiveIntensity=l.intensity;this.flashOn=!1}}}}const ue={speed:6.3,guardSpeed:2.9,radius:.52,maxHp:100,maxResolve:100,dodgeSpeed:25.5,dodgeDur:.42,dodgeInvuln:.33,dodgeCd:.52,parryWindow:.25},hs=[{dur:.46,hitAt:.16,cancelAt:.27,trailEnd:.62,dmg:24,range:3.35,arc:130,lunge:.65,knock:1.5,heavy:!1,resolveGain:6},{dur:.48,hitAt:.17,cancelAt:.29,trailEnd:.62,dmg:27,range:3.45,arc:140,lunge:.7,knock:1.7,heavy:!1,resolveGain:6},{dur:.68,hitAt:.25,cancelAt:.43,trailEnd:.62,dmg:46,range:4.15,arc:150,lunge:1.05,knock:4.6,heavy:!0,resolveGain:9}],Gn={dur:1.18,hitAt:.42,radius:9.5,dmg:74,bossDmg:132,knock:7.5},ev={ashigaru:{kind:"ashigaru",name:"Ashigaru",hp:50,speed:3.05,radius:.55,attackRange:3.1,hitRange:3.6,hitArc:58,windup:.8,dmg:16,score:100,strikeDur:.32,hitAt:.12,recover:.55,cdMin:.9,cdMax:1.7,style:"thrust",rise:.85,poiseMax:38,knockRes:.85,sfxPitch:1},ronin:{kind:"ronin",name:"Rogue Ronin",hp:68,speed:4.1,radius:.55,attackRange:2.8,hitRange:3.3,hitArc:118,windup:.56,dmg:18,score:150,strikeDur:.36,hitAt:.11,recover:.42,cdMin:.7,cdMax:1.4,styles:["overhead","sweep"],rise:.85,poiseMax:52,knockRes:.75,sfxPitch:1.15},archer:{kind:"archer",name:"Ashigaru Archer",hp:36,speed:2.75,radius:.5,attackRange:15,windup:.95,dmg:14,score:150,strikeDur:.28,hitAt:.04,recover:.55,cdMin:1.5,cdMax:2.4,style:"shoot",rise:.8,poiseMax:28,knockRes:1,ranged:!0,sfxPitch:1.25},brute:{kind:"brute",name:"Oni Brute",hp:185,speed:2.4,radius:.92,attackRange:3.9,hitRange:3.7,aoe:3.75,windup:1.15,dmg:28,score:300,strikeDur:.56,hitAt:.22,recover:.8,cdMin:1.3,cdMax:2,style:"slam",rise:1.15,poiseMax:125,knockRes:.22,sfxPitch:.72},boss:{kind:"boss",name:"Kurogane, the Ashen Shogun",hp:950,speed:3,radius:1.22,attackRange:4.6,hitRange:5.4,hitArc:150,dashHit:3.3,dashSpeed:34,windup:.8,dmg:24,dashDmg:28,score:2500,strikeDur:.36,hitAt:.13,recover:.55,cdMin:.9,cdMax:1.5,rise:1.6,poiseMax:999,knockRes:0,boss:!0,sfxPitch:.55,ranged:!1,style:"sweep"}},ca=[{name:"Ashigaru at the Gate",sub:"The dead do not sleep tonight.",kanji:"一",numeral:"I",enemies:[["ashigaru",0],["ashigaru",.45],["ashigaru",.95],["ronin",1.55]]},{name:"Arrows in the Dark",sub:"Whistling shafts ride the dusk wind.",kanji:"二",numeral:"II",enemies:[["ashigaru",0],["archer",.45],["ashigaru",.85],["ronin",1.3],["archer",1.65],["ronin",2.15]]},{name:"The Oni's Hunger",sub:"Something vast drags its club through the ash.",kanji:"三",numeral:"III",enemies:[["ashigaru",0],["archer",.4],["brute",.95],["ashigaru",1.45],["archer",1.85],["ronin",2.25]]},{name:"Crimson Rain",sub:"The last of the old guard bars the way.",kanji:"四",numeral:"IV",enemies:[["ronin",0],["ronin",.4],["archer",.8],["archer",1.2],["brute",1.65],["ronin",2.15],["ashigaru",2.55]]},{name:"The Ashen Shogun",sub:"Kurogane awaits beneath the broken gate.",kanji:"五",numeral:"V",boss:!0,enemies:[["boss",.25],["ronin",2.4],["ronin",2.8]]}],Te=(s,t)=>s+Math.random()*(t-s),Pe=(s,t,e)=>Math.max(t,Math.min(e,s)),An=(s,t,e,n)=>s+(t-s)*(1-Math.exp(-e*n));function us(s,t){let e=(t-s)%(Math.PI*2);return e>Math.PI&&(e-=Math.PI*2),e<-Math.PI&&(e+=Math.PI*2),e}const sc=s=>1-Math.pow(1-Pe(s,0,1),2.4),ha=s=>(s=Pe(s,0,1),s*s*(3-2*s));new P;new P;new P;new se;new P(0,0,1);const nv={uniforms:{tDiffuse:{value:null},uTime:{value:0},uResolution:{value:new Q(1280,720)},uIntensity:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
    uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uResolution; uniform float uIntensity;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      vec2 d = uv - 0.5;
      float r2 = dot(d, d);
      // gentle lens chromatic aberration
      vec2 ca = d * r2 * 0.012 * uIntensity;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - ca).b;
      // teal shadows / warm highlights, slight filmic contrast
      vec3 lift = vec3(0.012, 0.006, 0.014);
      col = col * (1.0 - lift) + lift;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l), col, 1.07);
      col = (col - 0.5) * 1.055 + 0.5;
      col.r += (1.0 - l) * 0.012;
      col.b += l * 0.014;
      // vignette
      float vig = smoothstep(0.98, 0.28, length(d * vec2(1.0, 1.08)));
      col *= mix(0.62, 1.0, vig);
      // fine film grain
      float g = hash(uv * uResolution + fract(uTime) * 117.0) - 0.5;
      col += g * 0.032;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`};class rh{constructor({canvas:t,audio:e,ui:n}){this.canvas=t,this.audio=e,this.ui=n,this.state="title",this.touchMode=window.matchMedia&&window.matchMedia("(pointer: coarse)").matches||"ontouchstart"in window||new URLSearchParams(location.search).has("touch"),n.setTouch(this.touchMode),this._initRenderer(),this._initScene(),this._initPost(),this._initEntities(),this._bindInput(),this._initTitle(),this._last=performance.now(),this._tick=this._tick.bind(this),requestAnimationFrame(this._tick)}_initRenderer(){const t=new Mm({canvas:this.canvas,antialias:!1,powerPreference:"high-performance",alpha:!1,stencil:!1,depth:!0});this.renderer=t;const e=t.getContext();let n="";try{const a=e.getExtension("WEBGL_debug_renderer_info");a&&(n=e.getParameter(a.UNMASKED_RENDERER_WEBGL)||"")}catch{}this.rendererName=n;const i=/swiftshader|llvmpipe|software|basic render/i.test(n),r=new URLSearchParams(location.search).get("quality");this.quality=r==="high"?"high":r==="low"||i?"low":"high",this.low=this.quality==="low",t.setPixelRatio(Math.min(window.devicePixelRatio||1,this.low?1:1.7)),t.setSize(window.innerWidth,window.innerHeight,!1),t.shadowMap.enabled=!0,t.shadowMap.type=this.low?so:oc,t.toneMapping=ro,t.toneMappingExposure=1.05,t.outputColorSpace=Le,this.width=window.innerWidth,this.height=window.innerHeight}_initScene(){this.scene=new ym,this.scene.background=new It(788240),this.camera=new $e(47,this.width/this.height,.1,1100),this.camera.position.set(2,2.4,11.5),this.world=new Ug(this.scene,this.renderer,this.quality),this.effects=new Vg(this.scene,this.quality),this._resizeFx(),window.addEventListener("resize",()=>this._onResize())}_initPost(){const t=this.width,e=this.height,n=new nn(t,e,{type:mn,samples:this.low?0:4});this.composer=new mg(this.renderer,n),this.composer.setPixelRatio(this.renderer.getPixelRatio()),this.composer.setSize(t,e),this.composer.addPass(new gg(this.scene,this.camera)),this.bloom=new Yi(new Q(t,e),this.low?.42:.5,.66,.8),this.composer.addPass(this.bloom),this.composer.addPass(new xg),this.grade=new no(nv),this.grade.uniforms.uResolution.value.set(t,e),this.grade.uniforms.uIntensity.value=1,this.composer.addPass(this.grade),this.fxaa=new no(Mg),this.fxaa.material.uniforms.resolution.value.set(1/(t*this.renderer.getPixelRatio()),1/(e*this.renderer.getPixelRatio())),this.composer.addPass(this.fxaa)}_resizeFx(){const t=this.height*this.renderer.getPixelRatio()/(2*Math.tan(ou.degToRad(47)/2));this.effects.setScale(t),this.fxScale=t,this.grade&&this.grade.uniforms.uResolution.value.set(this.width*this.renderer.getPixelRatio(),this.height*this.renderer.getPixelRatio()),this.fxaa&&this.fxaa.material.uniforms.resolution.value.set(1/(this.width*this.renderer.getPixelRatio()),1/(this.height*this.renderer.getPixelRatio()))}_onResize(){this.width=window.innerWidth,this.height=window.innerHeight,this.renderer.setSize(this.width,this.height,!1),this.composer.setPixelRatio(this.renderer.getPixelRatio()),this.composer.setSize(this.width,this.height),this.camera.aspect=this.width/this.height,this.camera.updateProjectionMatrix(),this.bloom.resolution.set(this.width,this.height),this._resizeFx()}_initEntities(){const t=new sh("player");this.scene.add(t.root),this.player={char:t,pos:new P(0,0,5.4),yaw:Math.PI,hp:ue.maxHp,resolve:0,state:"idle",stateT:0,attackStep:0,attackHit:!1,queuedAttack:!1,comboTimer:0,dodgeDirX:0,dodgeDirZ:-1,dodgeCd:0,guard:!1,parryWindow:0,invuln:0,specialHit:!1,trailActive:!1,dead:!1,hitDirX:0,hitDirZ:1,hitT:0,moveSpeed:0,lastMoveX:0,lastMoveZ:-1},this.trail=new Wg(this.scene,7321855,16777215,30),this.enemies=[],this.projectiles=[],this.pickups=[],this.telegraphGeoDisc=new hi(1,48),this.telegraphGeoRing=new In(.9,1,64),this.telegraphGeoLane=new ke(1,1),this.arrowGeo=this._makeArrowGeo(),this.pickupGeo=new wo(.2,0),this.pickupMat=new Je({color:16766146,emissive:16731194,emissiveIntensity:2.6,roughness:.25,metalness:.2}),this.camYaw=0,this.camPitch=.17,this.camDist=7.4,this.camPos=new P(0,3.3,12.6),this.camLook=new P(0,1.7,5.4),this.baseFov=47,this.fovKick=0,this.shake=0,this.flashT=0,this.specialBlend=0,this.simTime=0,this.fxTime=0,this.realTime=0,this.titleTime=0,this.envTime=0,this.slowmoT=0,this.hitstopT=0,this.fireAcc=0,this.keys=new Set,this.touchMove={x:0,y:0,active:!1,id:null},this.touchLook={active:!1,id:null,x:0,y:0},this.waveIndex=0,this.wave=null,this.phase="idle",this.phaseT=0,this.queue=[],this.queueT=0,this.elapsed=0,this.kills=0,this.score=0,this.combo=0,this.comboT=0,this.maxCombo=0,this.damageTaken=0,this.hitstopFrames=0,this.nextEnemyId=1,this.endTimer=0,this.pendingEnd=null,this.endT=0,this.endWin=!1,this.guardBreakPulse=0,this.ui.resetFloats()}_makeArrowGeo(){const t=new $t,e=new te(new Et(.022,.022,1.25,5),new Ie({color:2890772}));e.rotation.x=Math.PI/2,t.add(e);const n=new te(new ye(.065,.24,4),new Ie({color:16756838}));n.rotation.x=Math.PI/2,n.position.z=.74,t.add(n);const i=new te(new ye(.11,.32,4),new Ie({color:16734766,transparent:!0,opacity:.4,blending:ze,depthWrite:!1}));i.rotation.x=Math.PI/2,i.position.z=.74,t.add(i);const r=new te(new wt(.14,.008,.24),new Ie({color:14271136}));r.position.z=-.52,t.add(r);const a=r.clone();return a.rotation.z=Math.PI/2,t.add(a),t}_initTitle(){this._clearArena();const t=this.player;t.char.root.visible=!0,t.char.idle(),t.char.guard(!1),t.pos.set(2.55,0,2.9),t.yaw=-.42,t.char.root.position.copy(t.pos),t.char.root.rotation.set(0,t.yaw,0),t.char.root.scale.setScalar(1),this.trail.end(),this.ui.showScreen("title"),this.ui.setHud(!1),this.ui.setTouchControls(!1),this.ui.resetFloats()}_bindInput(){window.addEventListener("keydown",e=>{const n=e.code;if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Tab"].includes(n)&&e.preventDefault(),!e.repeat){if(this.keys.add(n),n==="KeyM"){this._toggleMute();return}if(this.state==="paused"){(n==="KeyP"||n==="Enter")&&this.resume();return}this.state==="playing"&&(n==="Space"||n==="ShiftLeft"||n==="ShiftRight"?this._doDodge():n==="KeyJ"?this._doAttack():n==="KeyK"?this._guardDown():n==="KeyE"||n==="KeyQ"?this._doSpecial():(n==="KeyP"||n==="Escape")&&this.pause())}}),window.addEventListener("keyup",e=>{this.keys.delete(e.code),e.code==="KeyK"&&this._guardUp()}),window.addEventListener("blur",()=>{this.keys.clear(),this._guardUp()}),this.canvas.addEventListener("contextmenu",e=>e.preventDefault()),this.canvas.addEventListener("mousedown",e=>{this.state!=="playing"||this.touchMode||(e.button===0?this._doAttack():e.button===2&&this._guardDown())}),window.addEventListener("mouseup",e=>{e.button===2&&this._guardUp()}),document.addEventListener("mousemove",e=>{this.state!=="playing"||this.touchMode||document.pointerLockElement===this.canvas&&(this.camYaw-=(e.movementX||0)*.0023,this.camPitch=Pe(this.camPitch+(e.movementY||0)*.0021,-.1,.8))}),document.addEventListener("pointerlockchange",()=>{if(document.pointerLockElement===this.canvas){this.hadLock=!0;return}this.hadLock&&this.state==="playing"&&!this.touchMode?(this.hadLock=!1,this.pause()):this.state!=="playing"&&(this.hadLock=!1)}),document.addEventListener("pointerlockerror",()=>{this.hadLock=!1});const t=document.getElementById("pause-button");t&&t.addEventListener("click",()=>this.pause()),this._bindTouch()}requestLock(){if(!(this.touchMode||document.pointerLockElement===this.canvas))try{const t=this.canvas.requestPointerLock&&this.canvas.requestPointerLock();t&&t.catch&&t.catch(()=>{})}catch{}}_toggleMute(){this.audio.setMuted(!this.audio.muted);const t=document.getElementById("sound-label"),e=document.getElementById("btn-sound-title");t&&(t.textContent=this.audio.muted?"SOUND OFF":"SOUND ON"),e&&e.classList.toggle("muted",this.audio.muted)}_bindTouch(){const t=document.getElementById("joystick"),e=document.getElementById("joystick-knob");if(t){const r=o=>{const l=t.getBoundingClientRect(),c=l.left+l.width/2,h=l.top+l.height/2;let u=o.clientX-c,f=o.clientY-h;const d=l.width*.36,m=Math.hypot(u,f);m>d&&(u=u/m*d,f=f/m*d),e.style.transform=`translate(${u}px, ${f}px)`,this.touchMove.x=Pe(u/d,-1,1),this.touchMove.y=Pe(-f/d,-1,1)};t.addEventListener("pointerdown",o=>{o.preventDefault(),o.stopPropagation(),this.touchMove.active=!0,this.touchMove.id=o.pointerId;try{t.setPointerCapture(o.pointerId)}catch{}r(o)}),t.addEventListener("pointermove",o=>{this.touchMove.active&&o.pointerId===this.touchMove.id&&(o.preventDefault(),r(o))});const a=o=>{o.pointerId!==void 0&&o.pointerId!==this.touchMove.id||(this.touchMove.active=!1,this.touchMove.id=null,this.touchMove.x=0,this.touchMove.y=0,e&&(e.style.transform="translate(0px, 0px)"))};t.addEventListener("pointerup",a),t.addEventListener("pointercancel",a),t.addEventListener("lostpointercapture",a)}const n=(r,a,o)=>{const l=document.getElementById(r);if(!l)return;l.addEventListener("pointerdown",h=>{h.preventDefault(),h.stopPropagation(),l.classList.add("pressed"),a&&a()});const c=h=>{h&&h.preventDefault(),l.classList.remove("pressed"),o&&o()};l.addEventListener("pointerup",c),l.addEventListener("pointercancel",c),l.addEventListener("lostpointercapture",()=>{l.classList.remove("pressed"),o&&o()})};n("btn-attack",()=>this._doAttack()),n("btn-dodge",()=>this._doDodge()),n("btn-special",()=>this._doSpecial()),n("btn-parry",()=>this._guardDown(),()=>this._guardUp()),this.canvas.addEventListener("pointerdown",r=>{if(!(!this.touchMode||this.state!=="playing"||r.pointerType==="mouse")){this.touchLook.active=!0,this.touchLook.id=r.pointerId,this.touchLook.x=r.clientX,this.touchLook.y=r.clientY;try{this.canvas.setPointerCapture(r.pointerId)}catch{}}}),this.canvas.addEventListener("pointermove",r=>{if(!this.touchLook.active||r.pointerId!==this.touchLook.id)return;const a=r.clientX-this.touchLook.x,o=r.clientY-this.touchLook.y;this.touchLook.x=r.clientX,this.touchLook.y=r.clientY,this.camYaw-=a*.0065,this.camPitch=Pe(this.camPitch+o*.0045,-.08,.72)});const i=r=>{r.pointerId===this.touchLook.id&&(this.touchLook.active=!1)};this.canvas.addEventListener("pointerup",i),this.canvas.addEventListener("pointercancel",i)}beginRun(){if(this.state==="paused"){this.resume();return}this._resetRun(),this.state="playing",this.audio.setIntensity("combat"),this.ui.flash(1,"#060304"),this.requestLock()}restartRun(){this._resetRun(),this.state="playing",this.audio.setIntensity("combat"),this.ui.setTouchControls(this.touchMode),this.ui.flash(1,"#060304"),this.requestLock()}_resetRun(){this._clearArena(),this.ui.resetFloats();const t=this.player;t.char.root.visible=!0,t.char.idle(),t.char.guard(!1),t.char.guarding=!1,t.pos.set(0,0,5.4),t.yaw=Math.PI,t.hp=ue.maxHp,t.resolve=0,t.state="idle",t.stateT=0,t.attackStep=0,t.attackHit=!1,t.queuedAttack=!1,t.comboTimer=0,t.dodgeCd=0,t.guard=!1,t.parryWindow=0,t.invuln=0,t.specialHit=!1,t.trailActive=!1,t.dead=!1,t.moveSpeed=0,t.char.root.position.copy(t.pos),t.char.root.rotation.set(0,t.yaw,0),t.char.root.scale.setScalar(1),t.char.visual.rotation.set(0,0,0),t.char.visual.position.set(0,.04,0),this.trail.end(),this.trail.samples.length=0,this.trail.alive=!1,this.camYaw=0,this.camPitch=.17,this.camDist=7.4,this.fovKick=0,this.shake=0,this.specialBlend=0,this.slowmoT=0,this.hitstopT=0,this.endTimer=0,this.pendingEnd=null,this.endT=0,this.waveIndex=0,this.wave=null,this.phase="idle",this.phaseT=0,this.queue=[],this.queueT=0,this.elapsed=0,this.kills=0,this.score=0,this.combo=0,this.comboT=0,this.maxCombo=0,this.damageTaken=0,this.nextEnemyId=1,this.fireAcc=0,this.touchMove.x=0,this.touchMove.y=0,this.touchMove.active=!1,this.keys.clear(),this.ui.showScreen(null),this.ui.setHud(!0),this.ui.setTouchControls(this.touchMode),this.ui.showHints(!this.touchMode),this.kills=0,this.waveIndex=0,this.phase="idle",this._snapCamera(),this._startWave(0)}_snapCamera(){const t=this.player.pos,e=Math.cos(this.camPitch);this.camPos.set(t.x+Math.sin(this.camYaw)*e*this.camDist,t.y+1.55+Math.sin(this.camPitch)*this.camDist+.45,t.z+Math.cos(this.camYaw)*e*this.camDist),this.camLook.set(t.x-Math.sin(this.camYaw)*.8,t.y+1.8,t.z-Math.cos(this.camYaw)*.8)}pause(){if(!(this.state!=="playing"||this.phase==="ending")){if(this.state="paused",this.keys.clear(),this._guardUp(),this.touchMove.x=0,this.touchMove.y=0,this.hadLock=!1,document.pointerLockElement===this.canvas)try{document.exitPointerLock()}catch{}this.ui.setTouchControls(!1),this.ui.showScreen("pause")}}resume(){this.state==="paused"&&(this.state="playing",this.ui.showScreen(null),this.ui.setTouchControls(this.touchMode),this.audio.resume(),this._last=performance.now(),this.requestLock())}quitToTitle(){if(this.hadLock=!1,document.pointerLockElement===this.canvas)try{document.exitPointerLock()}catch{}this.state="title",this.audio.setIntensity("menu"),this.audio.resume(),this.titleTime=0,this._initTitle()}_clearArena(){for(const t of this.enemies)t.char&&this.scene.remove(t.char.root),this._destroyTelegraph(t);this.enemies.length=0;for(const t of this.projectiles)this.scene.remove(t.mesh);this.projectiles.length=0;for(const t of this.pickups)this.scene.remove(t.mesh);if(this.pickups.length=0,this.effects){for(const t of this.effects.rings)this.scene.remove(t.mesh),t.mat.dispose(),t.mat2&&t.mat2.dispose();this.effects.rings.length=0;for(const t of this.effects.ghosts)this.scene.remove(t.obj),t.mat.dispose();this.effects.ghosts.length=0}}_startWave(t){this.waveIndex=t;const e=ca[t];this.wave=e,this.waveQueue=e.enemies.map(([n,i])=>({kind:n,delay:i})),this.queueT=0,this.phase="intro",this.phaseT=0,this.audio.setIntensity(e.boss?"boss":"combat"),this.ui.banner({eyebrow:e.boss?"FINAL WAVE · "+e.numeral:"WAVE "+e.numeral+" OF V",title:e.boss?"KUROGANE, THE ASHEN SHOGUN":e.name.toUpperCase(),sub:e.sub,kanji:e.kanji,boss:!!e.boss,duration:e.boss?3.4:2.5}),e.boss&&this.ui.announce("将軍、黒鉄<span><small>THE ASHEN SHOGUN AWAKENS</small></span>",2.8)}_finishRun(t){if(this.pendingEnd=null,this.hadLock=!1,document.pointerLockElement===this.canvas)try{document.exitPointerLock()}catch{}this.state=t?"victory":"defeat",this.endWin=t,this.endT=0,this.ui.setTouchControls(!1),this.audio.setIntensity("menu");let e="B";t?e=this.damageTaken<=36&&this.elapsed<=390?"S":this.damageTaken<=78||this.elapsed<=520?"A":"B":e=this.waveIndex>=3?"C":"D",this.ui.showEnd({win:t,score:this.score,kills:this.kills,maxCombo:this.maxCombo,time:this.elapsed,rank:e})}_updateCamera(t){if(this.state==="title"){const d=this.titleTime,m=1.8+Math.sin(d*.1)*.55,v=2.38+Math.sin(d*.17)*.1,g=11.55+Math.cos(d*.085)*.5;this.camera.position.set(m,v,g),this.camera.lookAt(-4.3+Math.sin(d*.075)*.45,2.95,-6),this.camera.fov=45,this.camera.updateProjectionMatrix();return}if(this.state==="paused"||this.state==="how")return;if(this.state==="victory"||this.state==="defeat"){this.endT+=t;const d=this.player.pos,m=(this.state==="victory"?2.55:2.35)+Math.sin(this.endT*.16)*.45,v=this.state==="victory"?6.4:7.6,g=this.state==="victory"?2.5:3.9,p=d.x+Math.sin(m)*v,b=d.z+Math.cos(m)*v;this.camPos.x=An(this.camPos.x,p,2.2,t),this.camPos.y=An(this.camPos.y,g,2.2,t),this.camPos.z=An(this.camPos.z,b,2.2,t),this.camLook.x=An(this.camLook.x,d.x,3,t),this.camLook.y=An(this.camLook.y,1.15,3,t),this.camLook.z=An(this.camLook.z,d.z,3,t),this.camera.position.copy(this.camPos),this.camera.lookAt(this.camLook),this.camera.fov=An(this.camera.fov,44,2,t),this.camera.updateProjectionMatrix();return}const e=this.player.pos,n=this.player.state==="special"?1:0;this.specialBlend=An(this.specialBlend,n,7,t);const i=this.camDist-this.specialBlend*1.45,r=Math.cos(this.camPitch),a=e.x+Math.sin(this.camYaw)*r*i,o=e.y+1.55+Math.sin(this.camPitch)*i+.45,l=e.z+Math.cos(this.camYaw)*r*i,c=1-Math.exp(-t*15);this.camPos.x+=(a-this.camPos.x)*c,this.camPos.y+=(o-this.camPos.y)*c,this.camPos.z+=(l-this.camPos.z)*c;const h=e.x-Math.sin(this.camYaw)*.8,u=e.y+1.82,f=e.z-Math.cos(this.camYaw)*.8;if(this.camLook.x+=(h-this.camLook.x)*c,this.camLook.y+=(u-this.camLook.y)*c,this.camLook.z+=(f-this.camLook.z)*c,this.camera.position.copy(this.camPos),this.shake=Math.max(0,this.shake-t*2.6-this.shake*t*4.5),this.shake>.002){const d=this.shake,m=this.realTime*53;this.camera.position.x+=(Math.sin(m*1.7)+Math.sin(m*3.1))*.07*d,this.camera.position.y+=(Math.sin(m*2.3+1.2)+Math.sin(m*4.7))*.055*d,this.camera.position.z+=Math.sin(m*1.9+.4)*.05*d}this.fovKick=An(this.fovKick,0,7,t),this.camera.fov=this.baseFov-this.specialBlend*5+this.fovKick,this.camera.lookAt(this.camLook.x,this.camLook.y+this.shake*.02*Math.sin(this.realTime*47),this.camLook.z),this.camera.updateProjectionMatrix()}_tick(t){requestAnimationFrame(this._tick);const e=Math.min(.05,Math.max(.001,(t-this._last)/1e3));if(this._last=t,this.realTime+=e,this.state==="playing"){let n=!1;this.hitstopT>0&&(this.hitstopT-=e,n=!0),this.slowmoT>0&&(this.slowmoT=Math.max(0,this.slowmoT-e));const i=this.slowmoT>0,r=n?0:e*(i?.3:1),a=n?e*.15:e*(i?.45:1);this.envTime+=a,this._updateGameplay(r,e,n),this._updateCamera(e),this.world.update(a,this.envTime,this.player.pos),this.effects.update(a,this.envTime,this.camera,this.player.pos),this.trail.update(a,this.envTime),this._updateFireEmbers(a)}else if(this.state==="title"){this.titleTime+=e,this.envTime+=e;const n=this.player;n.char.update(e,0),this.world.update(e,this.envTime,n.pos),this.effects.update(e,this.envTime,this.camera,n.pos),this.trail.update(e,this.envTime),this._updateCamera(e),this._updateFireEmbers(e)}else this.state==="paused"||(this.state==="victory"||this.state==="defeat")&&(this.envTime+=e,this._updateEndAmbient(e),this.world.update(e,this.envTime,this.player.pos),this.effects.update(e,this.envTime,this.camera,this.player.pos),this.trail.update(e,this.envTime),this._updateCamera(e),this._updateFireEmbers(e));this.ui.tick(e,this.camera,this.width,this.height),this.composer.render()}_updateFireEmbers(t){this.fireAcc+=t;const e=this.world.firePositions;for(;this.fireAcc>.085;){this.fireAcc-=.085;for(const n of e){if(Math.random()<.35)continue;const i=Math.random()<.3;this.effects.sparks.spawn({x:n.x+Te(-.3,.3),y:1.75+Te(0,.3),z:n.z+Te(-.3,.3),vx:Te(-.25,.4),vy:Te(1.2,2.9),vz:Te(-.25,.25),color:i?16757575:16738850,s0:Te(.1,.2),s1:.015,life:Te(.8,1.7),gravity:.45,drag:.55,alpha:.95})}}}_updateGameplay(t,e,n){const i=this.player;if(i.invuln>0&&(i.invuln=Math.max(0,i.invuln-t)),i.dodgeCd>0&&(i.dodgeCd=Math.max(0,i.dodgeCd-t)),i.comboTimer>0&&(i.comboTimer=Math.max(0,i.comboTimer-t)),this.comboT>0&&(this.comboT-=t,this.comboT<=0&&(this.combo=0)),this.phase!=="ending"&&(this.elapsed+=t),!n){if(this._updatePlayer(t),this.phase==="ending"){if(this.phaseT+=t,this.endTimer-=t,this.endTimer<=0&&this.pendingEnd){const r=this.pendingEnd;this.pendingEnd=null,this._finishRun(r==="victory")}}else this._updateWave(t);this._updateEnemies(t),this._updateProjectiles(t),this._updatePickups(t),this._separateBodies(t)}this._updateHud()}_updateWave(t){const e=this.enemies.filter(n=>n.state!=="dead"&&n.state!=="gone");if(this.phase==="intro"||this.phase==="combat"||this.phase==="clear"){if(this.phase==="clear"){this.phaseT+=t,this.phaseT>=2.6&&this._startWave(this.waveIndex+1);return}for(this.queueT+=t;this.queue.length&&this.queueT>=this.queue[0].delay+.4;){const n=this.queue.shift();this._spawnEnemy(n.kind)}if(this.phaseT+=t,this.phase==="intro"&&this.queue.length===0&&this.phaseT>1.9&&(this.phase="combat"),this.phase==="combat"&&this.queue.length===0&&e.length===0)if(this.waveIndex>=ca.length-1)this._beginEnding(!0);else{this.phase="clear",this.phaseT=0;const n=24,i=this.player.hp;this.player.hp=Math.min(ue.maxHp,this.player.hp+n),this.player.resolve=Math.min(ue.maxResolve,this.player.resolve+12),this.audio.waveClear(),this.ui.announce(`波、静まる<span><small>WAVE CLEARED · +${Math.round(this.player.hp-i)} VITALITY</small></span>`,2.2),this.player.char.setAnim("parry",.6),this.effects.ring(this.player.pos,{color:16765066,from:.6,to:4.6,life:.8,double:!0,color2:9426943}),this.effects.sparksBurst(new P(this.player.pos.x,1.2,this.player.pos.z),16765066,26,1.1,{gravity:-2.5})}}}_updateHud(){const t=this.player,e=this.wave||ca[0],n=this.enemies.filter(r=>r.state!=="dead"&&r.state!=="gone"),i=n.find(r=>r.def.boss);this.ui.updateHud({hp:t.hp,maxHp:ue.maxHp,resolve:t.resolve,score:this.score,combo:this.combo,mult:1+Math.min(this.combo,30)*.05,foes:n.length+this.queue.length,waveLabel:`WAVE ${String(Math.min(this.waveIndex+1,5)).padStart(2,"0")} / 05`,waveName:e.name,waveGlyph:e.kanji,bossOn:!!i&&i.state!=="spawn",bossHp:i?i.hp:0,bossMax:i?i.maxHp:1})}_updateEndAmbient(t){for(const e of this.enemies)e.state==="dead"&&!e.removed&&(e.deadT+=t*.9,this._updateDeadVisual(e));if(this.state==="victory"){const e=this.player;e.char.update(t,0),e.char.root.position.copy(e.pos)}this.slowmoT=Math.max(0,this.slowmoT-t)}}const ar=new P,or=new P,ae=new P;function Xe(s,t){const e=Math.hypot(s.x,s.z);if(e>t){const n=t/e;return s.x*=n,s.z*=n,!0}return!1}class rc{_aimAtNearest(t=8,e=.25){const n=this.player,i=-Math.sin(this.camYaw),r=-Math.cos(this.camYaw);let a=null,o=1e9;for(const l of this.enemies){if(l.state==="dead"||l.state==="gone"||l.state==="spawn")continue;const c=l.pos.x-n.pos.x,h=l.pos.z-n.pos.z,u=Math.hypot(c,h)||.001;if(u>t+l.def.radius)continue;const f=(c*i+h*r)/u;if(f<e&&u>2.3)continue;const d=u-f*2.4;d<o&&(o=d,a=l)}a?n.yaw=Math.atan2(a.pos.x-n.pos.x,a.pos.z-n.pos.z):n.yaw=this.camYaw+Math.PI}_startAttack(t){const e=this.player,n=hs[t];e.guard=!1,e.char.guard(!1),e.state="attack",e.stateT=0,e.attackStep=t,e.attackHit=!1,e.queuedAttack=!1,e.trailActive=!1,this._aimAtNearest(8.5,.2),e.char.setAnim("combo"+t,n.dur,{}),this.trail.begin(),this.trail.alive=!0,this.audio.sword(t)}_doAttack(){const t=this.player;if(t.dead||this.phase==="ending"||this.state!=="playing"||t.state==="special"||t.state==="hit"||t.state==="dodge")return;if(t.state==="attack"){const n=hs[t.attackStep];t.stateT>=n.cancelAt&&(t.queuedAttack=!0);return}let e=0;t.comboTimer>0&&(e=(t.attackStep+1)%3),this._startAttack(e)}_doDodge(){const t=this.player;if(t.dead||this.phase==="ending"||this.state!=="playing"||t.state==="special"||t.state==="hit"||t.state==="dodge"||t.state==="attack"&&t.stateT<hs[t.attackStep].cancelAt||t.dodgeCd>0)return;let e=0,n=0;const i=this.keys;(i.has("KeyW")||i.has("ArrowUp"))&&(n+=1),(i.has("KeyS")||i.has("ArrowDown"))&&(n-=1),(i.has("KeyD")||i.has("ArrowRight"))&&(e+=1),(i.has("KeyA")||i.has("ArrowLeft"))&&(e-=1),this.touchMove.active&&(e+=this.touchMove.x,n+=this.touchMove.y);const r=-Math.sin(this.camYaw),a=-Math.cos(this.camYaw),o=Math.cos(this.camYaw),l=-Math.sin(this.camYaw);let c=r*n+o*e,h=a*n+l*e;const u=Math.hypot(c,h);u>.15?(c/=u,h/=u,t.dodgeDirX=c,t.dodgeDirZ=h):(t.dodgeDirX=Math.sin(t.yaw),t.dodgeDirZ=Math.cos(t.yaw)),t.trailActive=!1,this.trail.end(),t.guard=!1,t.char.guard(!1),t.state="dodge",t.stateT=0,t.dodgeCd=ue.dodgeCd,t.invuln=Math.max(t.invuln,ue.dodgeInvuln),t.dodgeGhostT=0,u>.15&&(t.yaw=Math.atan2(c,h)),t.char.setAnim("dodge",ue.dodgeDur,{}),this.audio.dodge(),this.effects.dustPuff(ae.set(t.pos.x,.05,t.pos.z),7,5916218,1),this.effects.sparksBurst(ae.set(t.pos.x,.8,t.pos.z),9426943,8,.8,{gravity:-2})}_doSpecial(){const t=this.player;if(!(t.dead||this.phase==="ending"||this.state!=="playing")&&!(t.state==="special"||t.state==="hit"||t.state==="dodge")){if(t.resolve<ue.maxResolve){this.audio.uiBack(),this.ui.floatText(ae.set(t.pos.x,2.15,t.pos.z),"RESOLVE LOW","parry");return}this._aimAtNearest(10,.1),t.resolve=0,t.guard=!1,t.char.guard(!1),t.state="special",t.stateT=0,t.specialHit=!1,t.trailActive=!1,t.invuln=Math.max(t.invuln,Gn.dur*.85),t.specGhostT=0,t.char.setAnim("special",Gn.dur,{}),this.trail.begin(),this.trail.alive=!0,this.audio.special(),this.ui.announce("居合 · 月蝕<span><small>IAI — ECLIPSE</small></span>",1.7),this.ui.flash(.35,"#bfe6ff"),this.slowmoT=Math.max(this.slowmoT,.28),this.shake=Math.max(this.shake,.35)}}_guardDown(){const t=this.player;t.dead||this.phase==="ending"||this.state!=="playing"||t.state==="special"||t.state==="hit"||t.state==="dodge"||t.state==="attack"&&t.stateT<hs[t.attackStep].cancelAt||(t.state==="attack"&&(t.trailActive=!1,this.trail.end(),t.state="idle",t.stateT=0),t.guard=!0,t.parryWindow=ue.parryWindow,t.char.guard(!0),t.char.idle())}_guardUp(){const t=this.player;t.guard=!1,t.parryWindow=0,t.char&&t.char.guard(!1),t.state==="idle"&&!t.dead&&t.char&&t.char.idle()}_resolvePlayerAttack(t){const e=this.player,n=Math.sin(e.yaw),i=Math.cos(e.yaw),r=Math.cos(t.arc*Math.PI/360);let a=0;for(const o of this.enemies){if(o.state==="dead"||o.state==="gone"||o.state==="spawn")continue;const l=o.pos.x-e.pos.x,c=o.pos.z-e.pos.z,h=Math.hypot(l,c)||.001;if(h>t.range+o.def.radius*.75||(l*n+c*i)/h<r&&h>o.def.radius+.75)continue;const f=l/h,d=c/h;this._hitEnemy(o,t.dmg,{dirX:f,dirZ:d,knock:t.knock,heavy:!!t.heavy&&e.attackStep===2,step:e.attackStep,resolve:t.resolveGain}),a++}if(a>0){const o=e.attackStep===2;this.hitstopT=Math.max(this.hitstopT,o?.075:.032),this.shake=Math.max(this.shake,o?.6:.26),this.fovKick=Math.max(this.fovKick,o?2.6:1)}}_resolveSpecial(){const t=this.player,e=Gn;this.ui.flash(.6,"#e6f6ff"),this.audio.special(),this.effects.ring(t.pos,{color:10476799,from:.7,to:e.radius,life:.8,opacity:.95,double:!0,color2:16777215}),this.effects.ring(t.pos,{color:16760704,from:.4,to:e.radius*.72,life:.6,opacity:.75});const n=ae.set(t.pos.x,1.2,t.pos.z);this.effects.sparksBurst(n,13168383,64,2.1,{gravity:-3}),this.effects.emberBurst(ae.set(t.pos.x,.35,t.pos.z),34,1.5,16765066),this.shake=Math.max(this.shake,1.05),this.fovKick=Math.max(this.fovKick,3.2),this.slowmoT=Math.max(this.slowmoT,.55),this.hitstopT=Math.max(this.hitstopT,.085);for(const i of this.enemies){if(i.state==="dead"||i.state==="gone"||i.state==="spawn")continue;const r=i.pos.x-t.pos.x,a=i.pos.z-t.pos.z,o=Math.hypot(r,a)||.001;if(o>e.radius+i.def.radius*.6)continue;const l=r/o,c=a/o;this._hitEnemy(i,i.def.boss?e.bossDmg:e.dmg,{dirX:l,dirZ:c,knock:e.knock,heavy:!0,special:!0,resolve:0})}}_damagePlayer(t,e,n={}){const i=this.player;if(i.dead||this.phase==="ending"||i.invuln>0)return"dodge";let r=i.pos.x-e.x,a=i.pos.z-e.z;const o=Math.hypot(r,a)||1;r/=o,a/=o;const l=Math.sin(i.yaw),c=Math.cos(i.yaw),u=l*r+c*a>.05||o<1.2;if(i.guard&&u&&!n.unblockable){if(i.parryWindow>0){i.parryWindow=0,i.resolve=Math.min(ue.maxResolve,i.resolve+22),i.invuln=Math.max(i.invuln,.22);const m=ae.set(i.pos.x-r*.7,1.35,i.pos.z-a*.7);return this.effects.ring(i.pos,{color:16769704,from:.25,to:2.6,life:.42,opacity:.95,double:!0,color2:12577023}),this.effects.sparksBurst(m,16769704,26,1.6,{gravity:-6}),this.ui.floatText(ae.set(i.pos.x,2.15,i.pos.z),"PARRY","parry"),this.ui.flash(.35,"#ffe6b8"),this.audio.parry(),i.char.setAnim("parry",.34,{}),this.hitstopT=Math.max(this.hitstopT,.09),this.slowmoT=Math.max(this.slowmoT,.34),this.shake=Math.max(this.shake,.5),this.fovKick=Math.max(this.fovKick,2),"parry"}const d=Math.max(1,Math.round(t*.22));return i.hp=Math.max(0,i.hp-d),this.damageTaken+=d,i.resolve=Math.min(ue.maxResolve,i.resolve+5),i.hitDirX=r,i.hitDirZ=a,i.pos.x+=r*.34,i.pos.z+=a*.34,Xe(i.pos,17.4-.9),this.audio.guard(),this.ui.hurt(.28),this.effects.sparksBurst(ae.set(i.pos.x-r*.6,1.3,i.pos.z-a*.6),16766090,11,.9),this.shake=Math.max(this.shake,.24),this.hitstopT=Math.max(this.hitstopT,.025),i.hp<=0&&this._killPlayer(),"guard"}const f=Math.round(t);return i.hp=Math.max(0,i.hp-f),this.damageTaken+=f,i.invuln=.68,i.guard=!1,i.char.guard(!1),i.parryWindow=0,i.trailActive=!1,this.trail.end(),i.state="hit",i.stateT=0,i.hitMaxT=.34,i.hitDirX=r,i.hitDirZ=a,i.hitT=.24,i.comboTimer=0,i.attackStep=0,this.combo=0,i.char.setAnim("hit",.36,{}),this.audio.hurt(),this.ui.hurt(.78),this.ui.floatText(ae.set(i.pos.x,2.15,i.pos.z),"-"+f,"hurt"),this.ui.flash(.22,"#ff2e1c"),this.effects.sparksBurst(ae.set(i.pos.x,1.25,i.pos.z),16734780,14,1.1),this.shake=Math.max(this.shake,.72),this.hitstopT=Math.max(this.hitstopT,.06),i.hp<=0&&this._killPlayer(),"hit"}_killPlayer(){const t=this.player;t.dead||(t.dead=!0,t.hp=0,t.state="dead",t.stateT=0,t.guard=!1,t.char.guard(!1),t.trailActive=!1,this.trail.end(),t.char.setAnim("hit",1.6,{}),this._beginEnding(!1))}_beginEnding(t){if(this.phase==="ending")return;this.phase="ending",this.phaseT=0,this.pendingEnd=t?"victory":"defeat",this.endTimer=t?2.2:2.4,this.endT=0,this.pendingWin=t;const e=this.player;t?(e.invuln=99,e.guard=!1,e.char.guard(!1),e.state="idle",e.stateT=0,e.trailActive=!1,this.trail.end(),e.char.setAnim("parry",1.15,{}),this.slowmoT=Math.max(this.slowmoT,1.2),this.ui.flash(.7,"#ffe9c6"),this.ui.announce("暁、昇る<span><small>DAWN BREAKS OVER THE PASS</small></span>",2.3),this.audio.waveClear(),this.effects.ring(e.pos,{color:16766346,from:.6,to:9,life:1.5,opacity:.95,double:!0,color2:9426943}),this.effects.ring(e.pos,{color:9426943,from:.3,to:5.4,life:1,opacity:.8}),this.effects.sparksBurst(ae.set(e.pos.x,1.3,e.pos.z),16769192,46,1.5,{gravity:-3}),this.effects.emberBurst(ae.set(e.pos.x,.3,e.pos.z),42,1.3,16761466)):(this.keys.clear(),e.dead=!0,e.hp=0,e.state="dead",e.stateT=0,e.guard=!1,e.char.guard(!1),e.trailActive=!1,this.trail.end(),e.char.setAnim("hit",1.6,{}),this.slowmoT=Math.max(this.slowmoT,1),this.shake=Math.max(this.shake,.8),this.ui.hurt(.9),this.audio.enemyDie(!0),this.effects.ring(e.pos,{color:11545122,from:.4,to:4.4,life:1,opacity:.8}),this.effects.sparksBurst(ae.set(e.pos.x,1.2,e.pos.z),12593696,24,1.2))}_spawnPickup(t,e,n=1){if(this.pickups.length>=6)return;const i=new te(this.pickupGeo,this.pickupMat);i.scale.setScalar(n),i.position.set(t.x,1,t.z),this.scene.add(i),this.pickups.push({mesh:i,x:t.x,z:t.z,t:0,life:16,heal:e,scale:n})}_updatePlayer(t){const e=this.player;e.stateT+=t,e.parryWindow>0&&(e.parryWindow=Math.max(0,e.parryWindow-t)),e.comboTimer>0&&(e.comboTimer=Math.max(0,e.comboTimer-t),e.comboTimer===0&&e.state==="idle"&&(e.attackStep=0));const n=e.char.root,i=()=>{n.position.set(e.pos.x,0,e.pos.z),n.rotation.set(0,e.yaw,0)};if(e.dead){e.char.update(t,0);const p=ha(Pe((e.stateT-.15)/.75,0,1));n.position.set(e.pos.x,0,e.pos.z),n.rotation.set(-p*1.32,e.yaw,p*.12);return}if(this.phase==="ending"){e.char.guard(!1),e.char.update(t,0),i();return}if(e.state==="hit"){if(e.hitT>0){const p=Pe(e.hitT/.24,0,1);e.pos.x+=e.hitDirX*8.5*p*t,e.pos.z+=e.hitDirZ*8.5*p*t,e.hitT=Math.max(0,e.hitT-t),Xe(e.pos,17.4-.9)}e.char.update(t,0),e.stateT>=(e.hitMaxT||.34)&&(e.state="idle",e.stateT=0,e.char.idle()),i();return}if(e.state==="dodge"){const p=Pe(e.stateT/ue.dodgeDur,0,1),b=ue.dodgeSpeed*(1-.72*ha(p));e.pos.x+=e.dodgeDirX*b*t,e.pos.z+=e.dodgeDirZ*b*t,Xe(e.pos,17.4-.9),e.dodgeGhostT-=t,e.dodgeGhostT<=0&&(e.dodgeGhostT=.036,this.effects.ghost(e.char.visual,e.char.root,9426943,.3,.26)),e.char.update(t,8),e.stateT>=ue.dodgeDur&&(e.state="idle",e.stateT=0,e.char.idle(),e.invuln=Math.max(e.invuln,.05)),i();return}if(e.state==="attack"){const p=hs[e.attackStep],b=e.attackStep;if(e.stateT<=p.hitAt+.025){const x=p.lunge*Pe(t/Math.max(.01,p.hitAt),0,1)*(e.stateT<p.hitAt?1:.25);e.pos.x+=Math.sin(e.yaw)*x,e.pos.z+=Math.cos(e.yaw)*x,Xe(e.pos,17.4-.9)}e.stateT>p.hitAt*.32&&e.stateT<p.dur*p.trailEnd?(e.trailActive=!0,e.char.update(t,2.5),e.char.bladeWorld(ar,or)&&this.trail.push(ar,or,this.envTime)):(e.trailActive&&e.stateT>=p.dur*p.trailEnd&&(e.trailActive=!1,this.trail.end()),e.char.update(t,2)),!e.attackHit&&e.stateT>=p.hitAt&&(e.attackHit=!0,this._resolvePlayerAttack(p)),e.stateT>=p.dur&&(e.trailActive=!1,this.trail.end(),e.queuedAttack?this._startAttack((b+1)%3):(e.state="idle",e.stateT=0,e.comboTimer=.34,e.char.idle())),i();return}if(e.state==="special"){e.stateT<Gn.hitAt&&(e.pos.x+=Math.sin(e.yaw)*1.5*t,e.pos.z+=Math.cos(e.yaw)*1.5*t,Xe(e.pos,17.4-.9)),e.specGhostT=(e.specGhostT??0)-t,e.specGhostT<=0&&(e.specGhostT=.07,this.effects.ghost(e.char.visual,e.char.root,9426943,.24,.28)),e.stateT>Gn.hitAt*.3&&e.stateT<Gn.hitAt+.44?(e.trailActive=!0,e.char.update(t,2),e.char.bladeWorld(ar,or)&&this.trail.push(ar,or,this.envTime)):(e.trailActive&&(e.trailActive=!1,this.trail.end()),e.char.update(t,2)),!e.specialHit&&e.stateT>=Gn.hitAt&&(e.specialHit=!0,this._resolveSpecial()),e.stateT>=Gn.dur&&(e.state="idle",e.stateT=0,e.char.idle(),e.trailActive=!1,this.trail.end(),e.comboTimer=.25),i();return}let r=0,a=0;const o=this.keys;(o.has("KeyW")||o.has("ArrowUp"))&&(a+=1),(o.has("KeyS")||o.has("ArrowDown"))&&(a-=1),(o.has("KeyD")||o.has("ArrowRight"))&&(r+=1),(o.has("KeyA")||o.has("ArrowLeft"))&&(r-=1),this.touchMove.active&&(r+=this.touchMove.x,a+=this.touchMove.y);let l=Math.hypot(r,a);l>1&&(r/=l,a/=l,l=1);const c=-Math.sin(this.camYaw),h=-Math.cos(this.camYaw),u=Math.cos(this.camYaw),f=-Math.sin(this.camYaw),d=c*a+u*r,m=h*a+f*r,v=Math.min(1,Math.hypot(d,m));let g=0;if(v>.08){const p=d/(Math.hypot(d,m)||1),b=m/(Math.hypot(d,m)||1);g=(e.guard?ue.guardSpeed:ue.speed)*v,e.pos.x+=p*g*t,e.pos.z+=b*g*t,Xe(e.pos,17.4-.9),e.lastMoveX=p,e.lastMoveZ=b,e.yaw+=us(e.yaw,Math.atan2(p,b))*Math.min(1,t*14),e.stepT=(e.stepT||0)-t,e.stepT<=0&&(e.stepT=e.guard?.34:.23,this.effects.dustPuff(ae.set(e.pos.x,.04,e.pos.z),2,4864819,.55))}e.char.guard(e.guard),e.char.update(t,g),i()}_spawnEnemy(t){const e=ev[t];if(!e)return;const n=this.player,i=this.camYaw+Math.PI;let r=0,a=-9,o=!1;for(let f=0;f<28&&!o;f++){const d=i+Te(-1.35,1.35),m=Te(10.2,14.2);if(r=Math.sin(d)*m,a=Math.cos(d)*m,Math.hypot(r,a)>17.4-2.4||Math.hypot(r-n.pos.x,a-n.pos.z)<6.6)continue;let v=!0;for(const g of this.enemies)if(g.state!=="dead"&&g.state!=="gone"&&Math.hypot(g.pos.x-r,g.pos.z-a)<1.8){v=!1;break}v&&(o=!0)}o||(r=Pe(n.pos.x+Math.sin(i)*8.5,-10.8,10.8)*.4,a=-11.2);const l=new sh(t),c=new P(r,0,a),h=Math.atan2(n.pos.x-r,n.pos.z-a);l.root.position.set(r,-2,a),l.root.rotation.set(0,h,0),this.scene.add(l.root);const u={id:this.nextEnemyId++,def:e,char:l,kind:t,pos:c,yaw:h,hp:e.hp,maxHp:e.hp,state:"spawn",stateT:0,spawnDur:e.rise||.9,spawnFxT:0,cd:Te(.45,1),windupT:0,style:e.style||"overhead",attackDir:h,hitDone:!1,staggerT:0,poise:0,knockX:0,knockZ:0,deadT:0,removed:!1,fallDir:1,tele:null,orbit:Math.random()<.5?-1:1,orbitT:Te(2,5),moveSpeed:0,dashCd:e.boss?1.6:0,slamCd:e.boss?1.2:0,enraged:!1,slamRad:4.4};this.enemies.push(u),this.effects.ashBurst(c,3812396,e.boss?30:10,e.boss?1.8:.9),e.boss&&(this.shake=Math.max(this.shake,.35))}_hitEnemy(t,e,n={}){if(!t||t.state==="dead"||t.state==="gone"||t.state==="spawn")return!1;const i=t.def,r=this.player,a=Math.max(1,Math.round(e));t.hp=Math.max(0,t.hp-a),t.char.flash(n.special?1.4:n.heavy?1.1:.8),this.combo+=1,this.comboT=2.4,this.maxCombo=Math.max(this.maxCombo,this.combo);const o=1+Math.min(30,Math.max(0,this.combo-1))*.05;this.score+=Math.round(a*1.25*o),n.resolve&&(r.resolve=Math.min(ue.maxResolve,r.resolve+n.resolve));const l=i.boss?2.5:i.kind==="brute"?1.85:1.55;this.ui.floatText(ae.set(t.pos.x,l,t.pos.z),String(a),n.special?"special":"");const c=n.dirX??0,h=n.dirZ??0,u=i.knockRes??.8,f=(n.knock??1.5)*u;t.knockX+=c*f*7.2,t.knockZ+=h*f*7.2;const d=ae.set(t.pos.x-c*i.radius*.45,i.boss?1.9:1.25,t.pos.z-h*i.radius*.45),m=n.special?12577279:n.heavy?16765066:16756848;if(this.effects.sparksBurst(d,m,n.special?22:n.heavy?18:9,n.special?1.5:n.heavy?1.3:.85,{dirX:-c,dirZ:-h}),this.audio.hit(!!(n.heavy||n.special)),n.muteStop||(this.hitstopT=Math.max(this.hitstopT,n.special?.085:n.heavy?.055:.02),this.shake=Math.max(this.shake,n.special?.9:n.heavy?.55:.22),this.fovKick=Math.max(this.fovKick,n.heavy?2.2:.8)),t.hp<=0)return this._killEnemy(t,n),!0;if(t.poise+=a*(n.heavy||n.special?1.6:1),!i.boss){const v=i.poiseMax||40;(t.poise>=v||(n.heavy||n.special)&&i.kind!=="brute")&&this._staggerEnemy(t,i.kind==="brute"?.55:.82)}return!0}_staggerEnemy(t,e){!t||t.state==="dead"||t.state==="gone"||t.state==="spawn"||(t.state="stagger",t.stateT=0,t.staggerT=e,t.poise=0,t.hitDone=!0,this._destroyTelegraph(t),t.char.setAnim("stagger",e,{}),t.def.boss&&(t.dashCd=Math.max(t.dashCd||0,1.4),t.cd=Math.max(t.cd||0,.5)),this.effects.sparksBurst(ae.set(t.pos.x,1.3,t.pos.z),16769184,10,1.1,{gravity:-4}))}_killEnemy(t,e={}){if(t.state==="dead"||t.state==="gone")return;const n=t.def;t.state="dead",t.stateT=0,t.deadT=0,t.hp=0,t.removed=!1,t.fallDir=Math.random()<.5?-1:1,t.nextAsh=.25,this._destroyTelegraph(t),this.kills+=1,this.combo+=1,this.comboT=2.7,this.maxCombo=Math.max(this.maxCombo,this.combo);const i=1+Math.min(30,Math.max(0,this.combo-1))*.05;this.score+=Math.round(n.score*i),this.player.resolve=Math.min(ue.maxResolve,this.player.resolve+(n.boss?25:5));const r=ae.set(t.pos.x,n.boss?1.8:1.25,t.pos.z);if(n.boss)this.audio.enemyDie(!0),this.effects.emberBurst(r,64,1.9,16747076),this.effects.ashBurst(t.pos,2759706,34,2.3),this.effects.sparksBurst(r,16765066,54,2,{gravity:-4}),this.effects.ring(t.pos,{color:16761466,from:.6,to:10,life:1.15,opacity:.95,double:!0,color2:16730658}),this.slowmoT=Math.max(this.slowmoT,.9),this.hitstopT=Math.max(this.hitstopT,.12),this.shake=Math.max(this.shake,1.3),this.ui.flash(.8,"#ffe4c8"),this.ui.announce("将軍、討ち取ったり<span><small>THE ASHEN SHOGUN IS SLAIN</small></span>",2.2),this._spawnPickup(t.pos,40,1.7);else{this.audio.enemyDie(n.kind==="brute");const a=n.kind==="brute";this.effects.ashBurst(t.pos,a?3810338:3155498,a?28:14,a?1.6:1),this.effects.emberBurst(r,a?26:12,a?1.25:.8,16742972),this.effects.sparksBurst(r,16752736,12,1),this.shake=Math.max(this.shake,a?.55:.24),this.hitstopT=Math.max(this.hitstopT,a?.08:.035),this.player.hp<ue.maxHp-5&&Math.random()<(a?.58:.25)&&this._spawnPickup(t.pos,a?22:12,1)}}_updateDeadVisual(t){const e=t.def.boss?2.7:1.3,n=ha(Pe(t.deadT/.52,0,1)),i=Math.max(0,t.deadT-.8)*(t.def.boss?.55:.8);t.char.root.rotation.set((t.fallDir||1)*-n*1.42,t.yaw,(t.fallDir||1)*n*.08),t.char.root.position.set(t.pos.x,t.pos.y-i,t.pos.z);const r=t.char.cfg.scale*(1-.12*Pe((t.deadT-(e-.5))/.5,0,1));if(t.char.root.scale.setScalar(r),t.deadT>t.nextAsh){t.nextAsh=t.deadT+(t.def.boss?.1:.18);const a=ae.set(t.pos.x,.45,t.pos.z);this.effects.ashBurst(a,2365980,t.def.boss?6:2,t.def.radius*.75)}t.deadT>=e&&!t.removed&&(t.removed=!0,t.state="gone",this.scene.remove(t.char.root))}_createTelegraph(t){this._destroyTelegraph(t);const e=t.def,n=e.boss?16725530:t.style==="shoot"?16756816:16736308,i=e.boss?16752752:16768174,r=new Ie({color:n,transparent:!0,opacity:.25,blending:ze,depthWrite:!1,side:Se}),a=new Ie({color:i,transparent:!0,opacity:.7,blending:ze,depthWrite:!1,side:Se}),o=new $t;o.position.set(t.pos.x,.055,t.pos.z),o.rotation.y=t.attackDir;let l="sector";if(t.style==="slam"){l="aoe";const c=t.slamRad||4.4,h=new te(new hi(c,48),r);h.rotation.x=Math.PI/2,o.add(h);const u=new te(new In(c-.18,c,64),a);u.rotation.x=Math.PI/2,u.position.y=.01,o.add(u)}else if(t.style==="dash"||t.style==="shoot"){l="lane";const c=t.style==="dash"?e.dashSpeed*e.strikeDur*.98:19,h=t.style==="dash"?e.radius*2+.6:.64,u=new te(new ke(h,c),r);u.rotation.x=Math.PI/2,u.position.z=c/2,o.add(u);for(const f of[-1,1]){const d=new te(new ke(.11,c),a);d.rotation.x=Math.PI/2,d.position.set(f*h*.5,.01,c/2),o.add(d)}}else{l="sector";const c=(e.hitArc??120)*Math.PI/180,h=e.hitRange??3.4,u=Math.PI/2-c/2,f=new te(new hi(h,32,u,c),r);f.rotation.x=Math.PI/2,o.add(f);const d=new te(new In(h-.16,h,32,1,u,c),a);d.rotation.x=Math.PI/2,d.position.y=.01,o.add(d)}this.scene.add(o),t.tele={group:o,mat:r,matEdge:a,kind:l,t:0}}_updateTelegraph(t){const e=t.tele;if(!e)return;let n,i=1;if(t.state==="windup"){const r=Pe(t.stateT/Math.max(.01,t.windupT),0,1);n=(.12+.3*r)*(.8+.2*Math.sin(this.envTime*30)),r>.86&&(n+=.14*(.5+.5*Math.sin(this.envTime*62))),i=.84+.16*sc(r),e.kind==="sector"&&(e.group.rotation.y=t.yaw)}else{const r=Pe(t.stateT/Math.max(.05,t.def.strikeDur),0,1);n=.4*(1-r)*(1-r)}e.mat.opacity=n,e.matEdge.opacity=Math.min(.95,n*3),e.group.scale.set(i,1,i)}_destroyTelegraph(t){const e=t.tele;e&&(this.scene.remove(e.group),e.group.traverse(n=>{n.geometry&&n.geometry.dispose()}),e.mat.dispose(),e.matEdge.dispose(),t.tele=null)}_updateEnemies(t){const e=this.player;for(let n=this.enemies.length-1;n>=0;n--){const i=this.enemies[n];if(i.state==="gone"){this.enemies.splice(n,1);continue}if(i.state==="dead"){i.deadT+=t,this._updateDeadVisual(i),i.removed&&this.enemies.splice(n,1);continue}if(i.stateT+=t,i.cd>0&&(i.cd=Math.max(0,i.cd-t)),i.dashCd>0&&(i.dashCd=Math.max(0,i.dashCd-t)),i.slamCd>0&&(i.slamCd=Math.max(0,i.slamCd-t)),Math.abs(i.knockX)>.02||Math.abs(i.knockZ)>.02){i.pos.x+=i.knockX*t,i.pos.z+=i.knockZ*t;const c=Math.exp(-t*7.5);i.knockX*=c,i.knockZ*=c,Xe(i.pos,17.4-.9)}if(i.state==="spawn"){const c=Pe(i.stateT/i.spawnDur,0,1),h=-2.05*(1-sc(c));i.char.root.position.set(i.pos.x,h,i.pos.z),i.char.root.rotation.set(0,i.yaw,0),i.char.idle(),i.char.update(t,0),i.spawnFxT-=t,i.spawnFxT<=0&&(i.spawnFxT=i.def.boss?.085:.14,ae.set(i.pos.x+Te(-.5,.5),Math.max(.05,h+.9),i.pos.z+Te(-.5,.5)),this.effects.ashBurst(ae,3812139,i.def.boss?5:2,i.def.radius*.85)),c>=1&&(i.state="chase",i.stateT=0,i.cd=.45+Math.random()*.45,i.char.root.position.set(i.pos.x,0,i.pos.z),this.effects.ring(i.pos,{color:i.def.boss?16726556:16738874,from:.4,to:i.def.radius*3.4,life:.55,opacity:.7}),this.effects.dustPuff(i.pos,i.def.boss?14:6,4206634,1.1),i.def.boss&&(this.shake=Math.max(this.shake,.5)));continue}const r=e.pos.x-i.pos.x,a=e.pos.z-i.pos.z,o=Math.hypot(r,a)||1e-4,l=Math.atan2(r,a);i.orbitT===void 0&&(i.orbitT=Te(2,5),i.orbit=Math.random()<.5?-1:1),i.orbitT-=t,i.orbitT<=0&&(i.orbitT=Te(2.6,5.5),i.orbit*=-1),i.moveSpeed=0,e.dead&&i.state==="chase"?(i.char.idle(),i.char.update(t,0)):i.state==="chase"||i.state==="idle"?i.moveSpeed=this._enemyChase(i,r,a,o,l,t):i.state==="windup"?this._enemyWindup(i,l,t):i.state==="strike"?this._enemyStrike(i,r,a,o,t):i.state==="recover"?(i.yaw+=us(i.yaw,l)*Math.min(1,t*2.5),i.char.update(t,0),i.state==="recover"&&i.stateT>=i.recoverT&&(i.state="chase",i.stateT=0,i.char.idle())):i.state==="stagger"&&(i.char.update(t,0),i.state==="stagger"&&i.stateT>=i.staggerT&&(i.state="chase",i.stateT=0,i.cd=Math.max(i.cd,.35),i.char.idle())),i.state!=="dead"&&i.state!=="gone"&&(i.char.root.position.set(i.pos.x,0,i.pos.z),i.char.root.rotation.set(0,i.yaw,0))}}_moveEnemy(t,e,n,i,r){let a=Math.hypot(e,n);if(a<1e-5)return;e/=a,n/=a;const o=Math.hypot(t.pos.x,t.pos.z)||.001;if(o>17.4-3.2){const l=(o-14.2)/3.2;e-=t.pos.x/o*l*1.8,n-=t.pos.z/o*l*1.8,a=Math.hypot(e,n)||1,e/=a,n/=a}t.pos.x+=e*i*r,t.pos.z+=n*i*r,Xe(t.pos,17.4-.95)}_canEnemyAttack(t){let e=0;for(const n of this.enemies)n===t||n.state==="dead"||n.state==="gone"||(n.state==="windup"||n.state==="strike")&&e++;return e>=2?!1:t.def.boss?e<2:!(e>=1&&this.enemies.some(n=>n!==t&&n.def.boss&&(n.state==="windup"||n.state==="strike")))}_enemyChase(t,e,n,i,r,a){const o=t.def;o.boss&&!t.enraged&&t.hp<=t.maxHp*.5&&(t.enraged=!0,t.char.flash(1.2),this.ui.announce("将軍、猛る<span><small>KUROGANE — SECOND BREATH</small></span>",1.9),this.effects.ring(t.pos,{color:16726556,from:.5,to:5.6,life:.75,opacity:.85,double:!0,color2:16761466}),this.effects.emberBurst(ae.set(t.pos.x,.8,t.pos.z),50,1.35,16734762),this.audio.telegraph(),this.shake=Math.max(this.shake,.5));const l=o.speed*(t.enraged?1.22:1),c=e/i,h=n/i;if(o.kind==="archer"){if(t.yaw+=us(t.yaw,r)*Math.min(1,a*7),i<7.2)return this._moveEnemy(t,-c,-h,l,a),l*.9;if(i>14.2)return this._moveEnemy(t,c,h,l,a),l*.9;const m=-h*t.orbit,v=c*t.orbit;return this._moveEnemy(t,m,v,l*.42,a),t.cd<=0&&i<=o.attackRange&&this._canEnemyAttack(t)&&(t.yaw=r,t.attackDir=r,this._beginEnemyAttack(t,"shoot",o.windup)),l*.42}if(t.cd<=0&&this._canEnemyAttack(t)){if(o.boss){if(i>5.7&&i<13.8&&t.dashCd<=0)return t.yaw=r,t.attackDir=r,t.dashCd=t.enraged?3.2:4.8,this._beginEnemyAttack(t,"dash",t.enraged?.78:.96),0;if(i<=o.attackRange+.35)return t.yaw=r,t.attackDir=r,i<=4.9&&t.slamCd<=0&&Math.random()<(t.enraged?.48:.32)?(t.slamRad=4.4,t.slamCd=t.enraged?3:4.2,this._beginEnemyAttack(t,"slam",t.enraged?.86:1.08)):this._beginEnemyAttack(t,"sweep",t.enraged?.68:.84),0}else if(i<=o.attackRange+.25){let m=o.style||"overhead";return o.styles&&(m=o.styles[Math.floor(Math.random()*o.styles.length)]),t.yaw=r,t.attackDir=r,this._beginEnemyAttack(t,m,o.windup),0}}t.yaw+=us(t.yaw,r)*Math.min(1,a*6.5);const u=o.attackRange*.86;if(i>u){const m=t.orbit*Pe((i-u)/4,0,1)*.32;return this._moveEnemy(t,c-h*m,h+c*m,l,a),l}const f=-h*t.orbit,d=c*t.orbit;return this._moveEnemy(t,f,d,l*.38,a),l*.38}_beginEnemyAttack(t,e,n){!t||t.state==="dead"||t.state==="gone"||(t.state="windup",t.stateT=0,t.windupT=Math.max(.22,n),t.style=e,t.hitDone=!1,e!=="dash"&&e!=="shoot"&&(t.attackDir=t.yaw),t.char.setAnim("windup",t.windupT,{style:e}),this._createTelegraph(t),this.audio.telegraph())}_enemyWindup(t,e,n){const i=t.style;i!=="dash"&&i!=="shoot"&&t.windupT-t.stateT>.16&&(t.yaw+=us(t.yaw,e)*Math.min(1,n*5.5),t.attackDir=t.yaw),this._updateTelegraph(t),t.char.update(n,0),!(t.state!=="windup"||t.stateT<t.windupT)&&(i==="shoot"?(t.yaw=t.attackDir,t.state="strike",t.stateT=0,t.hitDone=!0,this._destroyTelegraph(t),this._fireArrow(t),t.char.setAnim("strike",t.def.strikeDur,{style:"shoot",fromPose:nc(t.char.rig,t.char.B,"shoot")})):(t.attackDir=t.yaw,t.state="strike",t.stateT=0,t.hitDone=!1,t.char.setAnim("strike",t.def.strikeDur,{style:i,fromPose:nc(t.char.rig,t.char.B,i)}),i==="dash"?(t.yaw=t.attackDir,t.dashGhostT=0,this.audio.slam()):i==="slam"&&this.audio.slam()))}_enemyStrike(t,e,n,i,r){const a=t.def,o=t.style;if(t.yaw=t.attackDir,this._updateTelegraph(t),o==="dash"){const l=a.dashSpeed*(t.enraged?1.1:1);if(t.pos.x+=Math.sin(t.attackDir)*l*r,t.pos.z+=Math.cos(t.attackDir)*l*r,Xe(t.pos,17.4-.95),t.dashGhostT-=r,t.dashGhostT<=0&&(t.dashGhostT=.045,this.effects.ghost(t.char.visual,t.char.root,16726556,.26,.3),this.effects.dustPuff(t.pos,2,3811362,.7)),!t.hitDone&&!this.player.dead){const c=this.player.pos.x-t.pos.x,h=this.player.pos.z-t.pos.z;if(Math.hypot(c,h)<a.dashHit+ue.radius){const u=this._damagePlayer(a.dashDmg,t.pos,{attacker:t});if(u==="parry"){this._staggerEnemy(t,1.25),t.knockX-=Math.sin(t.attackDir)*26,t.knockZ-=Math.cos(t.attackDir)*26;return}u!=="dodge"&&(t.hitDone=!0,this.effects.sparksBurst(ae.set(this.player.pos.x,1.3,this.player.pos.z),16765066,18,1.4))}}t.char.update(r,7.5)}else{if(o!=="shoot"&&t.stateT<a.hitAt){const l=a.boss?1.9:a.kind==="brute"?1.2:1;t.pos.x+=Math.sin(t.yaw)*l*r,t.pos.z+=Math.cos(t.yaw)*l*r,Xe(t.pos,17.4-.95)}if(t.char.update(r,o==="shoot"?0:1.5),!t.hitDone&&o!=="shoot"&&t.stateT>=a.hitAt&&(t.hitDone=!0,this._resolveEnemyHit(t),t.state!=="strike"))return}t.state==="strike"&&t.stateT>=a.strikeDur&&(this._destroyTelegraph(t),t.state="recover",t.stateT=0,t.recoverT=a.recover*(t.enraged?.8:1),t.cd=Te(a.cdMin,a.cdMax)*(t.enraged?.66:1),t.char.idle(),o==="dash"&&(this.effects.ring(t.pos,{color:16730658,from:.4,to:3.6,life:.5,opacity:.7}),this.effects.dustPuff(t.pos,8,3811876,1),Math.hypot(this.player.pos.x-t.pos.x,this.player.pos.z-t.pos.z)<8&&(this.shake=Math.max(this.shake,.28))))}_resolveEnemyHit(t){const e=this.player,n=t.def,i=t.style;if(e.dead)return;if(i==="slam"){const d=t.slamRad||4.4,m=Math.hypot(e.pos.x-t.pos.x,e.pos.z-t.pos.z);this.audio.slam(),this.effects.ring(t.pos,{color:n.boss?16726562:16738874,from:.5,to:d*1.06,life:.55,opacity:.95,double:!0,color2:16765066}),this.effects.ring(t.pos,{color:16752720,from:.2,to:d*.62,life:.4,opacity:.7}),this.effects.dustPuff(t.pos,14,3812390,1.4),this.effects.sparksBurst(ae.set(t.pos.x,.28,t.pos.z),16752720,20,1.25,{gravity:-6}),this.shake=Math.max(this.shake,Pe(1-m/14,.22,.8)),this.hitstopT=Math.max(this.hitstopT,.035),!e.dead&&m<=d+ue.radius*.35&&this._damagePlayer(n.dmg+(n.boss?5:0),t.pos,{attacker:t})==="parry"&&(this._staggerEnemy(t,n.boss?1.15:1.4),t.knockX-=Math.sin(t.yaw)*18,t.knockZ-=Math.cos(t.yaw)*18);return}const r=e.pos.x-t.pos.x,a=e.pos.z-t.pos.z,o=Math.hypot(r,a)||1e-4,l=Math.sin(t.yaw),c=Math.cos(t.yaw),h=n.hitArc??120,u=Math.cos(h*Math.PI/360),f=(r*l+a*c)/o;if(o<=(n.hitRange??3.4)+ue.radius*.45&&(f>=u||o<n.radius+ue.radius*.8)){const d=this._damagePlayer(n.dmg+(t.enraged?4:0),t.pos,{attacker:t});d==="parry"?(this._staggerEnemy(t,n.boss?1.15:1.35),t.knockX-=Math.sin(t.yaw)*20,t.knockZ-=Math.cos(t.yaw)*20):d==="guard"&&(t.knockX-=Math.sin(t.yaw)*8,t.knockZ-=Math.cos(t.yaw)*8)}}_fireArrow(t){const e=this.arrowGeo.clone(!0),n=t.def,i=Math.sin(t.attackDir),r=Math.cos(t.attackDir),a=t.pos.x+i*.9,o=t.pos.z+r*.9;e.position.set(a,1.28,o),e.rotation.set(0,t.attackDir,0),this.scene.add(e),this.projectiles.push({mesh:e,x:a,z:o,dx:i,dz:r,speed:t.enraged?25:22.5,dmg:n.dmg,t:0,life:2.6,trailT:0}),this.audio.arrow()}_updateProjectiles(t){const e=this.player;for(let n=this.projectiles.length-1;n>=0;n--){const i=this.projectiles[n];i.t+=t,i.x+=i.dx*i.speed*t,i.z+=i.dz*i.speed*t,i.mesh.position.set(i.x,1.28,i.z),i.mesh.rotation.y=Math.atan2(i.dx,i.dz),i.trailT-=t,i.trailT<=0&&(i.trailT=.035,this.effects.sparks.spawn({x:i.x-i.dx*.6,y:1.28+Te(-.05,.05),z:i.z-i.dz*.6,vx:-i.dx*.6,vy:Te(.05,.3),vz:-i.dz*.6,color:16747080,s0:.12,s1:.01,life:.24,gravity:0,drag:1.5,alpha:.85}));let r=i.t>i.life||Math.hypot(i.x,i.z)>17.4+3;if(!r&&!e.dead){const a=e.pos.x-i.x,o=e.pos.z-i.z;if(Math.hypot(a,o)<.62){ae.set(i.x-i.dx*2.4,1.2,i.z-i.dz*2.4);const l=this._damagePlayer(i.dmg,ae);l!=="dodge"&&(r=!0,l==="parry"&&(this.effects.ring(ae.set(i.x,.8,i.z),{color:16769704,from:.2,to:1.8,life:.35,opacity:.85}),this.score+=50))}}r&&(this.scene.remove(i.mesh),this.projectiles.splice(n,1))}}_updatePickups(t){const e=this.player;for(let n=this.pickups.length-1;n>=0;n--){const i=this.pickups[n];i.t+=t;const r=Math.sin(i.t*3.4)*.14;i.mesh.position.set(i.x,1+r,i.z),i.mesh.rotation.y+=t*2.8,i.mesh.rotation.x=Math.sin(i.t*1.7)*.25;const a=1+Math.sin(i.t*5)*.07;i.mesh.scale.setScalar(i.scale*a);let o=i.t>i.life;if(!o&&!e.dead&&Math.hypot(e.pos.x-i.x,e.pos.z-i.z)<1.35&&e.hp<ue.maxHp){const c=Math.min(i.heal,ue.maxHp-e.hp);e.hp+=c,this.audio.heal(),this.ui.floatText(ae.set(e.pos.x,2.1,e.pos.z),"+"+Math.round(c),"heal"),this.effects.ring(e.pos,{color:16747122,from:.3,to:2.2,life:.45,opacity:.85}),this.effects.sparksBurst(ae.set(i.x,1,i.z),16756890,12,.8,{gravity:-3}),o=!0}o&&(this.scene.remove(i.mesh),this.pickups.splice(n,1))}}_separateBodies(t){const e=this.player,n=[];for(const i of this.enemies)i.state==="dead"||i.state==="gone"||i.state==="spawn"||n.push(i);for(let i=0;i<n.length;i++){const r=n[i];for(let a=i+1;a<n.length;a++){const o=n[a];let l=o.pos.x-r.pos.x,c=o.pos.z-r.pos.z,h=Math.hypot(l,c);const u=r.def.radius+o.def.radius+.22;if(h<u&&h>1e-4){l/=h,c/=h;const f=u-h,d=r.def.boss?.15:o.def.boss?.85:.5,m=1-d;r.pos.x-=l*f*d,r.pos.z-=c*f*d,o.pos.x+=l*f*m,o.pos.z+=c*f*m,Xe(r.pos,17.4-.95),Xe(o.pos,17.4-.95)}}}if(!e.dead)for(const i of n){if(e.state==="dodge")continue;let r=i.pos.x-e.pos.x,a=i.pos.z-e.pos.z,o=Math.hypot(r,a);const l=i.def.radius+ue.radius*.8;if(o<l&&o>1e-4){r/=o,a/=o;const c=l-o,h=i.def.boss?.3:.82;i.pos.x+=r*c*h,i.pos.z+=a*c*h,e.pos.x-=r*c*(1-h),e.pos.z-=a*c*(1-h),Xe(i.pos,17.4-.95),Xe(e.pos,17.4-.9)}}}}function iv(s){for(const t of Object.getOwnPropertyNames(rc.prototype))t!=="constructor"&&(s.prototype[t]=rc.prototype[t])}iv(rh);const ua=s=>document.getElementById(s);function ac(){const s=ua("loading"),t=new ch,e=new hh;let n=null,i=!1;const r=()=>{t.init(),t.resume(),i||(i=!0,t.setIntensity(n&&n.state!=="title"?n.wave&&n.wave.boss?"boss":"combat":"menu"))};window.addEventListener("pointerdown",r,{passive:!0}),window.addEventListener("keydown",r,{passive:!0}),window.addEventListener("touchstart",r,{passive:!0});try{n=new rh({canvas:ua("game-canvas"),audio:t,ui:e})}catch(h){if(console.error("Failed to start AKATSUKI",h),s){s.classList.remove("done");const u=s.querySelector("span");u&&(u.textContent="WEBGL UNAVAILABLE — ENABLE HARDWARE ACCELERATION AND RELOAD");const f=s.querySelector(".loading-mark");f&&(f.style.animation="none")}return}window.__AKATSUKI__=n;const a=(h,u)=>{const f=ua(h);f&&f.addEventListener("click",d=>{d.preventDefault(),u(d)})};a("btn-start",()=>{r(),t.uiClick(),n.beginRun()}),a("btn-how",()=>{r(),t.uiClick(),e.showScreen("how")});const o=()=>{t.uiBack(),e.showScreen(n.state==="paused"?"pause":"title")};a("btn-how-close",o),a("btn-how-ok",o),a("btn-sound-title",()=>{r(),n._toggleMute()}),a("btn-resume",()=>{t.uiClick(),n.resume()}),a("btn-restart-pause",()=>{t.uiClick(),n.restartRun()}),a("btn-quit",()=>{t.uiBack(),n.quitToTitle()}),a("btn-again",()=>{t.uiClick(),n.restartRun()}),a("btn-end-title",()=>{t.uiBack(),n.quitToTitle()}),window.addEventListener("keydown",h=>{h.code==="Escape"&&e.screen==="how"&&(h.preventDefault(),o())}),document.addEventListener("visibilitychange",()=>{document.hidden&&n.state==="playing"&&n.pause()});let l=0;const c=()=>{if(l+=1,l>=3){s&&s.classList.add("done");return}requestAnimationFrame(c)};requestAnimationFrame(c)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ac):ac();
