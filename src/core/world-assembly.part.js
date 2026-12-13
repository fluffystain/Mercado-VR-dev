/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
await prog(56,'Building '+E.name.toLowerCase()+'…');
({mercado:buildMercado,city:buildCity,woods:buildWoods,suburb:buildSuburb,town:buildTown})[ENV_ID]();
initParticles();
await prog(70,'Merging geometry…');
__flushMxCloth();flushStatic();
sightObs=obstacles.filter(o=>o.sight);ogBuild();
__devLayoutCapture();   // Phase 0: layout checksum for parity tests
