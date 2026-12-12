/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
ENVS.city={title:'HIGH STREET',name:'London high street',sub:'Blend in on a busy London market street.',lang:'en-GB',style:'uk',win:'BLENDED IN',
  sky:__PACKS.london.look.sky,
  bounds:[-31.5,31.5,-33.5,33.5],walk:{rects:[[-8.5,8.5,-33,33],[-31,31,-4,4]]},
  start:{x:0,z:28},exit:{x0:28.5,x1:40,z0:-4,z1:4},exitMarker:{x:30,z:0},exitLabel:'the side street to the east',npcExits:[{x:0,z:32.6},{x:0,z:-32.6},{x:-30.6,z:0},{x:30.6,z:0}],
  patrol:[[-5,-28],[-5,-6],[-5,6],[-5,28],[5,28],[5,6],[5,-6],[5,-28],[-22,0],[22,0]],lookSpot:null,exitPost:{x0:22,x1:26,z0:-3.3,z1:3.3,yaw:-Math.PI/2},
  items:{apples:['a bag of apples','apples','Lovely apples, two for a quid!'],oranges:['a bowl of oranges','oranges','Oranges, pound a bowl!'],tulips:['a bunch of tulips','flowers','Tulips, fiver a bunch!'],cheese:['a wedge of cheddar','cheese','Try a bit of cheddar!'],
   sourdough:['a sourdough loaf','bread','Fresh sourdough!'],pasty:['a hot pasty','a pasty','Hot pasties!'],doughnut:['doughnuts','doughnuts','Fresh doughnuts, still warm!'],vinyl:['a second-hand record','a record','Records! Have a dig!'],
   coffee:['a flat white','coffee','Coffees here!'],paper:['a newspaper','a newspaper','Paper! Get your paper!']},
  generic:['Come and have a look!','What can I get you?','Lovely stuff, this!','Two for a fiver!','Alright, love?','Have a taste!'],
  ask:['Anything you fancy?','Want a bag?','How many, love?','Anything else?'],startBuy:['What can I get you?','How many?','Right you are.','Course.'],thanks:['Cheers!','Ta, love.','There you go.','Have a good one!'],
  alerts:['Oi! What\'s he up to?','Excuse me?!','Officer, that one there!','Bit dodgy, that…'],
  cop:{name:'police',investigate:'Everything alright here?',stop:'Afternoon. Mind telling me what you\'re up to?',release:'Alright. On your way.'},bark:'Woof! Woof!',
  runTol:.2,offPath:false,crowd:{shoppers:32,joggers:0,dogWalkers:1,talk:[[-6,-9],[6,9],[-18,1.5]]},birds:{kind:'pigeon',x:0,z:0,r0:1,r1:6,n:10},strayDog:false,fountain:false,audio:'city',
  job:'Your contact waits down <b>the side street to the east</b>, off the market. Buy the <b>3 things on your list</b> like any other shopper, then slip away down that street.',
  runNote:'Walk with the flow. People hurry here, but nobody sprints.',note:'An overcast London high street with a street market. Busy, and everyone is in a hurry.'};
