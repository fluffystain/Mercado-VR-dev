/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
ENVS.suburb={title:'SHŌTENGAI',name:'Japanese suburb',sub:'Blend in on a quiet Japanese shopping street.',lang:'ja-JP',style:'jp',win:'BLENDED IN',
  sky:__PACKS.japan.look.sky,
  bounds:[-31.5,31.5,-33.5,33.5],walk:{rects:[[-5,5,-33,33],[-31,31,-3,3],[5,12.6,13,19]]},
  start:{x:0,z:28},exit:{x0:28.5,x1:40,z0:-3,z1:3},exitMarker:{x:30,z:0},exitLabel:'the lane to the station (east)',npcExits:[{x:0,z:32.6},{x:0,z:-32.6},{x:-30.6,z:0},{x:30.6,z:0}],
  patrol:[[-1,-27.5],[-2.5,-5],[-2.5,10],[-2.5,26],[2.5,26],[2.5,10],[2.5,-5],[1,-27.5],[-20,0],[20,0]],lookSpot:{x:9.6,z:16,yaw:Math.PI/2,r:2.2,w:1.2},exitPost:{x0:21,x1:25,z0:-2.4,z1:2.4,yaw:-Math.PI/2},
  items:{onigiri:['おにぎり onigiri','rice balls','いらっしゃいませ！'],melonpan:['メロンパン melon-pan','sweet bun','焼きたてです！'],tofu:['豆腐 tofu','tofu','お豆腐いかがですか'],flowers:['花 hana','flowers','いらっしゃいませ'],
   mikan:['みかん mikan','mandarins','甘いみかんですよ'],taiyaki:['たい焼き taiyaki','fish-shaped cake','たい焼き、焼きたて！'],coffeecan:['缶コーヒー kan-kōhī','canned coffee',''],greentea:['お茶 ocha','bottled green tea','']},
  generic:['いらっしゃいませ！','どうぞご覧ください','ありがとうございます'],ask:['いかがですか？','おいくつですか？'],startBuy:['はい、どうぞ','いくつにしますか？'],thanks:['ありがとうございました！','またどうぞ'],
  alerts:['ちょっと、あの人…','すみません！','おまわりさん！','なんだろう、あの人…'],
  cop:{name:'police officer',investigate:'どうしましたか？',stop:'すみません、ちょっとよろしいですか？',release:'はい、ご協力ありがとうございます。'},bark:'ワン！ワン！',
  runTol:0,offPath:false,crowd:{shoppers:24,joggers:0,dogWalkers:1,talk:[[-3,-17],[2.6,21]]},birds:null,strayDog:false,fountain:false,audio:'street',
  job:'Your contact waits down <b>the lane to the station</b>, east of the junction. Buy the <b>3 things on your list</b> like any other local, then head down that lane.',
  runNote:'Walk calmly. It\'s a quiet neighbourhood and nobody runs.',note:'A quiet Japanese shōtengai (shopping street) with vending machines, a shrine and lots of overhead wires.'};
