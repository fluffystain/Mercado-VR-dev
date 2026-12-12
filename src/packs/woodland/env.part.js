/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
ENVS.woods={title:'THE WOODS',name:'Woodland walk',sub:'Blend in on a busy woodland walk.',lang:'en-GB',style:'woods',win:'BLENDED IN',
  sky:__PACKS.woodland.look.sky,
  bounds:[-34,34,-36,34],walk:{rects:[[-11,11,21,33.6]],circles:[[0,2,8],[18,-18,7.5]],segs:[[0,22,0,9,1.7],[5,-3,14,-13,1.7],[-5,-3,-15,-12,1.7],[-15,-12,-18,-24,1.7],[-18,-24,-18,-35.5,1.7],[18,-18,18,-35.5,1.7],[12,-19,-17,-21,1.7],[-9,23,-22,14,1.7],[-22,14,-20,-1,1.7],[-20,-1,-15,-12,1.7]]},
  start:{x:0,z:28},exit:{x0:-20.5,x1:-15.5,z0:-40,z1:-32.5},exitMarker:{x:-18,z:-33.5},exitLabel:'the north gate',npcExits:[{x:-18,z:-35},{x:18,z:-35},{x:0,z:33.2}],
  patrol:[[0,24],[0,10],[0,2],[9,-8],[12.5,-11.5],[18,-24],[0,-20],[-16,-20],[-17,-10],[-21,6],[-14,19]],lookSpot:null,exitPost:{x0:-19.5,x1:-16.5,z0:-30,z1:-27,yaw:0},
  items:{coffee:['a coffee','coffee','Coffee and tea!'],sausageroll:['a sausage roll','a sausage roll','Sausage rolls, fresh out!'],icecream:['an ice cream','an ice cream','Ice creams!'],eggs:['free-range eggs','eggs',''],
   honey:['a jar of honey','honey','Local honey!'],map:['a trail map','a trail map',''],duckfood:['a bag of duck food','duck food','Duck food, pound a bag!']},
  generic:['Lovely day for it!','What can I get you?','Morning!','Enjoy your walk!'],ask:['Anything for you?','Just the one?','Anything else?'],startBuy:['What can I get you?','Right you are.','Coming up.'],thanks:['Cheers!','Enjoy your walk!','Thanks, bye now.'],
  alerts:['Hey! What are you doing?','Excuse me!','Ranger, over here!','Bit odd, that one…'],
  cop:{name:'park ranger',investigate:'Everything alright?',stop:'Hello there. Mind if I ask what you\'re up to?',release:'Right. Enjoy your walk.'},bark:'Woof!',
  runTol:1.3,offPath:true,crowd:{shoppers:13,joggers:4,dogWalkers:5,talk:[[2.5,7.5]]},birds:{kind:'duck',x:18,z:-18,r0:0,r1:2.8,n:7},strayDog:false,fountain:false,audio:'birds',
  job:'Your contact waits past <b>the north gate</b> at the far end of the woods. Pick up the <b>3 things on your list</b> along the way like any other day-tripper, then leave through the gate.',
  runNote:'Joggers are normal here, so running is fine. Leaving the paths is not.',note:'A woodland country park with trails, a café and a duck pond. Joggers make running normal, but stay on the paths.'};
