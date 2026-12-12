/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* Model slots (Phase 1). Each slot wraps a procedural builder. While no pack supplies a model
   for the slot, __slot returns the builder unchanged, so the world is identical to the live game.
   When a model is supplied, the builder still runs (collision, navigation and random numbers are
   untouched) but its geometry is suppressed and the model is placed at the same spot. */
bench=__slot('bench',bench,{x:0,z:1,ry:2});
picnic=__slot('picnic',picnic,{x:0,z:1});
broadTree=__slot('tree.broadleaf',broadTree,{x:0,z:1,s:2});
conifer=__slot('tree.conifer',conifer,{x:0,z:1,s:2});
car=__slot('car',car,{x:0,z:1,ry:2});
lampPost=__slot(a=>'lamp.'+(a[2]||'default'),lampPost,{x:0,z:1});
utilPole=__slot('pole.utility',utilPole,{x:0,z:1});
bike=__slot('bike',bike,{x:0,z:1,ry:2});
stall=__slot(a=>'stall.'+((a[4]&&a[4].style)||'market'),stall,{x:0,z:1,ry:2});
