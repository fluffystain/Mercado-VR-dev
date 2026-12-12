/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */

const $=id=>document.getElementById(id);
function showErr(m){const l=$('loading');if(l){l.style.display='flex';$('loadTxt').textContent='Something went wrong: '+m;}else{const t=$('toast');t.textContent='Error: '+m;t.style.opacity=1;}}
addEventListener('error',e=>showErr(e.message||'unknown error'));
addEventListener('unhandledrejection',e=>showErr((e.reason&&e.reason.message)||String(e.reason)));
const tick=()=>new Promise(r=>setTimeout(r,0));
async function prog(p,t){$('loadF').style.width=p+'%';$('loadTxt').textContent=t;await tick();}
await prog(4,'Starting up…');
