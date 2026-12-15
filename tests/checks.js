(()=>{
  let checks=0
  function assert(test,message){
    if(!test)throw new Error(message)
    checks++
  }
  try{
    if(audio.on)audio.mute()
    const silent={play(){}}
    const canvas=document.createElement('canvas')
    canvas.width=320
    canvas.height=200
    function step(game,seconds){
      for(let i=0;i<Math.round(seconds*120);i++)game.step(1/120)
    }
    function play(changes,trial=false,graphics=kit){
      return cartridge(canvas,{...initial(),...changes},trial,graphics,silent)
    }
    function type(text){
      $('idea').value=text
      $('prompt').requestSubmit()
    }
    const pick=i=>$('actions').querySelectorAll('button')[i].click()
    for(const [index,kind] of ['platform','racer','farm'].entries()){
      restart()
      pick(index)
      assert(state.kind===kind,'Genre button '+kind)
      for(let i=0;i<3;i++)pick(0)
      for(let i=0;i<5;i++){
        assert(state.layout===i,'Remix level '+kind)
        const game=play(state)
        step(game,3)
        game.paint()
        pick(1)
      }
      const old=state.item
      pick(2)
      assert(state.item!==old,'Swap loot '+kind)
      pick(0)
      assert(!$('arcade').hidden&&$('studio').hidden,'Playtest '+kind)
      $('go').click()
      $('pause').click()
      assert($('go').textContent==='Resume','Pause '+kind)
      $('go').click()
      assert($('cover').hidden,'Resume '+kind)
      $('pause').click()
      $('leave').click()
      assert(!$('studio').hidden&&$('arcade').hidden&&state.day===5,'Back to studio '+kind)
    }
    restart()
    type('a ghost flying through a neon city to collect hearts')
    assert(state.hero==='ghost'&&state.zone==='city'&&state.kind==='racer'&&state.item==='heart','Compound prompt')
    type('please use a robot')
    type('at a snowy peak')
    type('shield')
    assert(state.perks[0]==='shield'&&state.hero==='bot'&&state.zone==='ice','Prompt steps')
    type('swap to gems')
    assert(state.item==='gem','Prompt edits')
    goBack()
    assert(state.day===4&&state.perks.length===0,'Rewind')
    type('shield')
    commit({test:{hits:1,score:1,target:6}})
    type('Bonus Loot')
    assert(state.perks.join()==='shield,gold','Upgrade prompt')
    goBack()
    type('8 More Secs')
    assert(state.perks.join()==='shield,clock','Clock prompt')
    type('Ice Patrol')
    assert(state.day===8&&!$('jam').hidden&&state.title==='Ice Patrol','Enter competition')
    $('keep').click()
    assert($('saveMenu').open&&$('saveTitle').textContent===state.title,'Save opens options first')
    dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
    assert(state.day===8,'Save menu shields the jam from shortcuts')
    $('dismissSave').click()
    assert(!$('saveMenu').open,'Close save menu')
    assert($('standings').children.length===5&&state.cup.rounds.length===0,'Launch roster')
    goBack()
    assert(state.day===7&&$('idea').value==='Ice Patrol','Edit before posting')
    type('Ice Patrol')
    const result=(score,target=12)=>({score,target,hits:0})
    const ratings=[0,1,2].map(choice=>fansFor(state,result(12),choice))
    assert(ratings.map(row=>row.promo).join()==='15,32,0','Promotion requirements')
    assert(fansFor(state,result(17),2).promo===50,'Score challenge at threshold')
    assert(fansFor(state,result(1000),1).demo===116,'Demo fans capped')
    const strategy=i=>$('strategies').children[i].click()
    strategy(2)
    $('proceed').click()
    assert($('go').textContent==='Round 1'&&$('hint').textContent.includes('17 points'),'Jam target')
    $('leave').click()
    assert(state.cup.choice===2&&state.cup.rounds.length===0,'Exit cancels the demo')
    function runTimedRound(){
      const original=globalThis.requestAnimationFrame
      let pending
      try{
        globalThis.requestAnimationFrame=cb=>{pending=cb;return 0}
        $('proceed').click()
        $('go').click()
        const start=performance.now()
        for(let tick=1;tick<=210&&showing;tick++)pending(start+tick*250)
        assert(!showing&&$('arcade').hidden,'Timed round completion')
      }finally{globalThis.requestAnimationFrame=original}
    }
    runTimedRound()
    assert(state.cup.rounds.length===1&&state.cup.rounds[0].promo===0,'Missed bonus')
    goBack()
    assert(state.day===8,'Published rankings cannot be rewound')
    assert(completeRound(state,result(5))===state,'One score per release')
    for(let i=1;i<4;i++){
      assert($('proceed').textContent==='Release v1.'+i,'Version '+i)
      const wanted=requestIndex(state.cup,i-1)
      strategy(wanted)
      $('proceed').click()
      assert(state.updates.length===i&&state.updates[i-1]===patches[i-1][wanted][0],'Update persists')
      const target=roundGoal(state,i)
      strategy(2)
      const next=completeRound(state,result(40,target))
      assert(next.cup.rounds.at(-1).trend===20&&next.cup.rounds.at(-1).promo===50,'Round bonuses')
      state=next
      remember()
      render()
    }
    const winner=ladder(state)[0]
    assert(winner.player&&winner.fans===state.cup.rounds.reduce((sum,row)=>sum+row.gain,0),'Champion and totals')
    assert(completeRound(state,result(30))===state,'Closed standings')
    assert(JSON.parse(localStorage.getItem(SAVE)).state.cup.rounds.length===4,'Persistent competition')
    assert(!savedHTML().includes('"rounds":')&&savedHTML().includes('"updates":'),'Export keeps game rules only')
    strategy(1)
    assert($('saveMenu').open&&$('saveVersion').textContent.startsWith('v1.3'),'Save final version')
    $('dismissSave').click()
    const url=gameURL(state)
    assert(url.search.match(/^\?play=\d+$/)&&decodeURIComponent(url.hash.slice(1))===state.title,'Only fixed options in query')
    const build=readGameURL(url)
    assert(!build.cup&&!build.best&&!build.test&&build.updates.join()===state.updates.join(),'Share only released game')
    assert(exportURL(savedHTML()).href===url.href,'Recover exported game')
    const legacy={...state,updates:undefined}
    const oldFile='\n    const build='+JSON.stringify(legacy)+'\n    document.title=build.title'
    assert(exportURL(oldFile).href===gameURL(legacy).href,'Open pre-jam exports without history')
    assert(!exportURL('<html>Example</html>')&&!exportURL(oldFile.replace('racer','unknown')),'Reject unrecognized files')
    url.hash=''
    assert(readGameURL(url).title===makeName(state),'Play after title fragment is removed')
    for(const bad of ['','1','10000000','10000031','19999313','100000123','100000120001']){
      url.searchParams.set('play',bad)
      assert(!readGameURL(url),'Reject invalid game code '+bad)
    }
    for(const kind of genres){
      for(let i=0;i<5;i++){
        let version={...initial(),kind,hero:heroes[i],zone:zones[i],item:loot[i],layout:i,
          perks:[powers[kind][i%3],'gold'],updates:[],title:'Glacé #1 🌙 <3 %'}
        for(let j=0;j<=3;j++){
          const decoded=readGameURL(gameURL(version))
          assert(Object.keys(decoded).every(k=>JSON.stringify(decoded[k])===JSON.stringify(version[k])),
            'Restore '+kind+' layout '+i+' update '+j)
          if(j<3)version=updated(version,(j+i)%3)
        }
      }
    }
    strategy(0)
    assert($('go').textContent==='Play!','Free play after finals')
    $('leave').click()
    strategy(2)
    assert(state.cup.rounds.length===0&&!state.updates.length&&state.kind==='racer','Rematch')
    for(const kind of ['platform','racer','farm']){
      let build={...initial(),kind,updates:[]}
      for(let i=0;i<3;i++){
        build=updated(build,[0,1,1][i])
        play(build).paint()
        assert(build.layout!==0||i===2,'Level remix '+kind)
      }
    }
    const bonusFarm=play({kind:'farm',perks:['rain'],updates:['rush','lucky','streak']})
    const plots=[[95,84],[160,84],[225,84],[95,126]]
    for(const pos of plots)bonusFarm.tap(...pos)
    step(bonusFarm,3.4)
    for(const pos of plots)bonusFarm.tap(...pos)
    assert(bonusFarm.stats.score===13,'Stacked bonuses')
    const turboFarm=play({kind:'farm',perks:['rain'],updates:['time','turbo','overtime']})
    assert(turboFarm.duration===36,'Encore')
    for(const pos of plots)turboFarm.tap(...pos)
    step(turboFarm,2.4)
    for(const pos of plots)turboFarm.tap(...pos)
    assert(turboFarm.stats.score===4&&turboFarm.stats.seconds===35,'Faster growth and overtime')
    const plot=play({kind:'farm',perks:['rain','gold']})
    for(let i=0;i<3;i++)plot.tap(95+i*65,84)
    step(plot,3.4)
    for(let i=0;i<3;i++)plot.tap(95+i*65,84)
    assert(plot.stats.score===4,'Rain, growth and gold')
    const manual=play({kind:'farm',perks:['speed']})
    for(let i=0;i<2;i++){manual.input('space',true);manual.input('space',false)}
    step(manual,1.3)
    manual.input('space',true)
    assert(manual.stats.score===1,'Manual farming')
    const platform=play({perks:['magnet','jump']})
    platform.input('left',true)
    platform.input('space',true)
    step(platform,.8)
    assert(platform.stats.score===1,'Platform pickup')
    const scores=[]
    for(const kind of ['platform','farm','racer']){
      let nextY=96
      const tracker={draw(_ctx,id,x,y){if(id==='star'&&x>=62&&x<=131)nextY=y}}
      const game=play({kind,perks:[kind==='farm'?'rain':'magnet','gold']},false,tracker)
      for(let i=0;i<300;i++){
        if(kind==='farm'&&i%40===0)for(let x=95;x<=225;x+=65)for(let y=84;y<=168;y+=42)game.tap(x,y)
        if(kind==='platform'){
          if(i%11===0){game.input('space',true);game.input('space',false)}
          if(i===0||i%40===30){game.input('left',false);game.input('right',true)}
          if(i%40===10){game.input('right',false);game.input('left',true)}
        }
        if(kind==='racer'){game.paint();game.tap(62,nextY)}
        step(game,.1)
      }
      scores.push([kind,game.stats.score,game.stats.hits])
      assert(game.stats.score>=game.target,'Gold medal can be won in '+kind+' '+JSON.stringify(scores))
    }
    const flight=play({kind:'racer',perks:['clock']},true)
    step(flight,3)
    assert(flight.stats.score>=1&&flight.stats.seconds===25,'Flight and time extension')
    step(flight,25.1)
    assert(flight.stats.seconds===0,'Timeout')
    restart()
    return JSON.stringify({passed:true,checks,scores})
  }catch(error){return JSON.stringify({error:error.message,stack:error.stack,checks})}
})()
