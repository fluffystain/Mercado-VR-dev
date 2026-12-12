/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* sprites */
function spriteMat(draw){const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.SpriteMaterial({map:t,fog:false,toneMapped:false});}
const qMat=spriteMat(g=>{g.font='bold 54px Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle='#000';g.strokeText('?',32,34);g.fillStyle='#ffd21a';g.fillText('?',32,34);});
const exMat=spriteMat(g=>{g.font='bold 54px Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=6;g.strokeStyle='#000';g.strokeText('!',32,34);g.fillStyle='#ff3b1a';g.fillText('!',32,34);});
const tagMat=spriteMat(g=>{g.fillStyle='#4fe3ff';g.strokeStyle='#002830';g.lineWidth=5;g.beginPath();g.moveTo(32,6);g.lineTo(56,32);g.lineTo(32,58);g.lineTo(8,32);g.closePath();g.fill();g.stroke();});
const bubCache=new Map();
function bubbleMat(text){if(bubCache.has(text))return bubCache.get(text);const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');let fs=44;const f=()=>`600 ${fs}px Rubik, Arial, sans-serif`;g.font=f();while(g.measureText(text).width>460&&fs>18){fs--;g.font=f();}
 g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.roundRect?g.roundRect(8,8,496,80,20):g.rect(8,8,496,80);g.fill();g.beginPath();g.moveTo(236,86);g.lineTo(256,108);g.lineTo(276,86);g.fill();
 g.fillStyle='#161616';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,49);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.SpriteMaterial({map:t,fog:false,toneMapped:false});bubCache.set(text,m);return m;}
