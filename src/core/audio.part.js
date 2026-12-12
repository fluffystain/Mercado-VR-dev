/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- audio ---------------- */
let AC=null,master=null,audioOn=true,voice=null,speakCD=0;
function pickVoice(){const vs=speechSynthesis.getVoices(),pre=E.lang.split('-')[0];voice=vs.find(v=>v.lang.replace('_','-')===E.lang)||vs.find(v=>v.lang.toLowerCase().startsWith(pre))||null;}
function speak(text,pitch=1){if(!audioOn||!('speechSynthesis' in window)||speakCD>0)return;speakCD=5;try{const u=new SpeechSynthesisUtterance(text.replace(/[¡!¿?]/g,' '));u.lang=E.lang;if(voice)u.voice=voice;u.rate=1.05;u.pitch=pitch;u.volume=.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
function initAudio(){if(AC||!audioOn)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.9;master.connect(AC.destination);
 ambInit();
 if(ENV_ID==='mercado'){bell();setInterval(()=>{if(playing)bell();},50000);}
 }catch(e){console.warn(e);}
 if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice;}}
function tone(f,t0,dur,vol,type='sine'){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(master);o.start(t0);o.stop(t0+dur+.05);}
function bell(){if(!AC)return;const t=AC.currentTime;for(let k=0;k<3;k++)[1,2.01,2.74,4.1,5.43].forEach((p,i)=>tone(196*p,t+k*1.6,3.5/(i*.5+1),.1/(i+1)));}
function chirp(){if(!AC)return;const t=AC.currentTime,base=2000+Math.random()*2500,n=2+Math.floor(Math.random()*4);for(let k=0;k<n;k++){const o=AC.createOscillator(),g=AC.createGain(),st=t+k*.12;o.frequency.setValueAtTime(base,st);o.frequency.exponentialRampToValueAtTime(base*(.7+Math.random()*.8),st+.09);g.gain.setValueAtTime(.0001,st);g.gain.exponentialRampToValueAtTime(.04,st+.01);g.gain.exponentialRampToValueAtTime(.0001,st+.1);o.connect(g).connect(master);o.start(st);o.stop(st+.12);}}
function sting(){if(!AC)return;const t=AC.currentTime;tone(330,t,.25,.15,'square');tone(247,t+.18,.35,.15,'square');}
function bark(){if(!AC)return;const t=AC.currentTime;tone(420,t,.12,.18,'sawtooth');tone(380,t+.22,.12,.18,'sawtooth');}
function chime(){haptic(.8,90);if(!AC)return;const t=AC.currentTime;tone(660,t,.25,.12);tone(990,t+.12,.35,.1);}
