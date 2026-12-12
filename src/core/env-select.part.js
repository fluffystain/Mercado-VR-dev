/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
let ENV_ID=decodeURIComponent((location.hash||'').slice(1));
if(!ENVS[ENV_ID]){try{ENV_ID=localStorage.getItem('mercadoEnv')||'';}catch(e){ENV_ID='';}}
if(!ENVS[ENV_ID])ENV_ID='mercado';
const E=ENVS[ENV_ID];const ITEMS=E.items,GENERIC=E.generic;
document.querySelector('#loading .lt').textContent=E.title;
