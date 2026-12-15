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
