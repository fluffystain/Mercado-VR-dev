/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- quality ---------------- */
const isMobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&innerWidth<1100);
const isQuest=/OculusBrowser|Quest/i.test(navigator.userAgent);
const QUALITY={vr:{pr:1,shadow:1024,post:false,bloom:false,ao:false,csd:0,tex:512,note:'Tuned for Meta Quest 3: lighter shadows, no post-processing. Use this in the headset.'},low:{pr:1,shadow:1024,post:false,bloom:false,ao:false,csd:0,tex:256,note:'Fastest. Shadows from buildings only, no post-processing.'},
 medium:{pr:1.5,shadow:2048,post:true,bloom:false,ao:false,csd:12,tex:512,note:'Good for most phones. Sharp shadows, people cast shadows nearby, colour grading.'},
 high:{pr:2,shadow:2048,post:true,bloom:true,ao:false,csd:28,tex:512,note:'Full resolution, bloom and long-range shadows. Recent phones and laptops.'},
 ultra:{pr:2,shadow:4096,post:true,bloom:true,ao:true,csd:60,tex:512,note:'Adds ambient occlusion and 4K shadow maps. Desktop GPUs.'}};
let qName='medium';try{qName=localStorage.getItem('mercadoQ')||'';}catch(e){}
if(!QUALITY[qName])qName=isQuest?'vr':isMobile?'medium':'high';
let Q=QUALITY[qName];
