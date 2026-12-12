/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- VR (Meta Quest) ---------------- */
const mapC2=document.createElement('canvas');mapC2.width=mapC2.height=512;const mapTex2=new THREE.CanvasTexture(mapC2);mapTex2.colorSpace=THREE.SRGBColorSpace;
const mapPanel=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:mapTex2,depthTest:false,depthWrite:false,fog:false,toneMapped:false,transparent:true}));mapPanel.position.set(0,.03,-.72);mapPanel.renderOrder=1000;mapPanel.visible=false;camera.add(mapPanel);
function drawMapPanel(){drawBigMapTo(mapC2.getContext('2d'),512);mapTex2.needsUpdate=true;}
const vigTex=ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,26,64,64,64);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const vig3d=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),new THREE.MeshBasicMaterial({map:vigTex,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));vig3d.position.z=-.3;vig3d.renderOrder=997;vig3d.visible=false;camera.add(vig3d);
let vrPaused=false,vrEndArm=false,vrTurnFlash=0;const btnPrev={};
function vrPanel(lines,color='#ffc93c'){const g=hudG;g.clearRect(0,0,512,200);g.fillStyle='rgba(0,0,0,.82)';g.fillRect(0,0,512,200);g.fillStyle=color;g.fillRect(0,0,5,200);g.font='bold 24px Oswald, Arial, sans-serif';g.fillText(lines[0],16,32);g.font='17px Rubik, Arial, sans-serif';g.fillStyle='#fff';lines.slice(1).forEach((l,i)=>g.fillText(l,16,62+i*26));hudTex.needsUpdate=true;}
function vrPause(){if(!playing)return;playing=false;vrPaused=true;vrEndArm=false;drawPausePanel();}
function drawPausePanel(){vrPanel(['PAUSED','A or trigger: resume',peekAllowed()?'X: check progress (costs 5 points)':'Progress checks are off in this mode','B: end run and see results'+(vrEndArm?' (press B again to confirm)':''),'Y: back to the game']);}
function vrResume(){vrPaused=false;vrEndArm=false;if(!ended)playing=true;}
function vrPeek(){if(!peekAllowed())return;peeks++;const sc=computeScores(),done=list.filter(i=>i.done).length;vrPanel(['PROGRESS (−5)',`Tasks/items: ${done} of 3 · Blending ${sc.blend}/100 (${rating(sc.blend)})`,svSel!=='none'?(team.length?`Tags: ${sc.hits} right, ${sc.falses} wrong · ${TEAMS[svLevel].name}`:`Tags: ${sc.falses} wrong · nobody is following you`):'No surveillance team this run',`Checks used: ${peeks}`,'A: resume · Y: pause menu'],'#4fe3ff');}
function xrPress(h,bi){if(ended){renderer.xr.getSession()?.end();location.reload();return;}
 if(h==='left'&&bi===5){if(vrPaused)vrResume();else vrPause();return;}
 if(vrPaused){if(h==='left'&&bi===4)vrPeek();else if(h==='right'&&bi===5){if(vrEndArm){vrPaused=false;endGame(true);}else{vrEndArm=true;drawPausePanel();}}else if(h==='right'&&bi===4)vrResume();return;}
 if(h==='left'&&bi===4){mapPanel.visible=!mapPanel.visible;if(mapPanel.visible)drawMapPanel();}
 else if(h==='right'&&bi===4)tryBuy();else if(h==='right'&&bi===5)toggleTag();}
function xrButtons(){const se=renderer.xr.getSession();if(!se)return;for(const src of se.inputSources){const gp=src.gamepad;if(!gp||!gp.buttons)continue;for(const bi of[4,5]){const b=gp.buttons[bi],pr=!!(b&&b.pressed),k=src.handedness+bi;if(pr&&!btnPrev[k])xrPress(src.handedness,bi);btnPrev[k]=pr;}}}
let mapPanelT=0;
function xrFrame(dt){xrButtons();vig3d.visible=true;vrTurnFlash=Math.max(0,vrTurnFlash-dt*3);vig3d.material.opacity=Math.min(.85,clamp(player.speed/2.2,0,1)*.6+vrTurnFlash);
 if(mapPanel.visible){mapPanelT-=dt;if(mapPanelT<=0){mapPanelT=.5;drawMapPanel();}}
 for(const c of ctrls)if(c.userData.ray)c.userData.ray.material.color.set(tagTarget||photoTarget()?0x4fe3ff:buyTarget()?0x8be36b:0xffc93c);}
