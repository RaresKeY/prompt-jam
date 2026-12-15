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
      restart();beginJam(0)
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
    restart();beginJam(0)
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
    $('rankToggle').click()
    assert($('rankToggle').getAttribute('aria-expanded')==='true','Open mobile rankings')
    $('rankToggle').click()
    assert($('rankToggle').getAttribute('aria-expanded')==='false','Return to release')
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
    assert(career.games.length===1&&career.games[0].build.title==='Ice Patrol','Archive after the final')
    const first=career.games[0]
    const balance=career.money
    assert(balance===160+first.money&&career.fame===first.fame,'Credit release exactly once')
    const oldURL=gameURL(first.build)
    assert(readGameURL(oldURL).kind==='racer'&&oldURL.search.startsWith('?play=1'),'Legacy URL compatibility')
    assert(market('racer','ice').fatigue===40&&market('racer','ice').innovation===0,'Recent hit fatigue')
    assert(market('racer','ice').influence===12,'A hit influences demand')
    assert(market('farm','castle').synergy>0&&market('puzzle','day').innovation>0,'Pairing and discovery bonuses')
    assert(trends(1)[0]!==trends(2)[0]&&market('farm','day',0).themeBonus===0,'Season rotation')
    career=makeCareer()
    restart()
    assert(!$('desk').hidden&&planning&&daysLeft()===3&&career.money===160,'Starting resources')
    beginJam(2)
    assert(planning&&document.querySelectorAll('.eventCard:disabled').length===1,'Fame gates')
    assert(!train('rpg')&&career.money===160,'Cannot overdraw')
    changeTab('Lab')
    document.querySelector('[data-lesson=cyber]').click()
    assert(trained('cyber')&&!train('cyber')&&daysLeft()===2&&career.money===60,'Research cost and permanence')
    changeTab('Jams')
    document.querySelector('.eventCard').click()
    assert(!planning&&!train('weather'),'Research locked during jam')
    type('a fantasy rpg')
    assert(state.day===1&&!$('response').hidden,'Prompt respects research')
    type('a cyberpunk racer')
    assert(state.kind==='racer'&&state.zone==='cyber','Researched prompt')
    pick(0);pick(0);pick(0)
    commit({test:result(0,6)})
    pick(0);type('Cloud Route')
    function endSeason(score){
      for(let i=0;i<4;i++){
        state=completeRound(state,result(score,roundGoal(state,i)))
        render()
        if(i<3)$('proceed').click()
      }
    }
    endSeason(0)
    const loss=career.games[0]
    assert(loss.rank===5&&loss.money>=150&&loss.fame>0&&career.grant,'Last place pays and unlocks aid')
    assert(loss.build.zone==='cyber'&&loss.build.updates.length===3,'Updates preserve learned theme')
    const grant=lesson(career.grant)
    assert(price(grant)===grant[4]-75&&daysLeft()===3,'Research grant and renewed days')
    render();settle()
    assert(career.money===60+loss.money&&career.games.length===1,'Render cannot duplicate payout')
    strategy(2);goBack()
    assert(state.day===8&&state.cup.practice,'Practice cannot enter a ranked jam')
    endSeason(30)
    assert(career.games.length===1,'Practice does not pay')
    $('proceed').click()
    changeTab('Library')
    const snapshot=JSON.stringify(career)
    document.querySelector('.libraryActions button').click()
    assert(showing&&$('headline').textContent==='Cloud Route','Play from library')
    $('leave').click()
    assert(!showing&&JSON.stringify(career)===snapshot,'Library replay preserves career')
    document.querySelector('.libraryActions button:last-child').click()
    assert(career.sequel===1&&tab==='Jams','Plan sequel')
    beginJam(1)
    pick(0);pick(0);pick(0);pick(0)
    commit({test:result(7,6)});pick(0)
    assert(state.kind==='racer'&&state.title==='Cloud Route II','Sequel inherits concept')
    type('Cloud Route II')
    assert(state.cup.pitch.sequel===15,'Sequel fans')
    endSeason(80)
    assert(career.games[1].parent===1&&!career.sequel&&career.games[0].build.title==='Cloud Route','Library lineage')
    restart()
    career.money=6000;career.fame=170
    assert(train('rpg')&&!train('weather')&&daysLeft()===0,'Prep day limit')
    assert(buyGear('cpu')&&daysLeft()===1&&!buyGear('cpu'),'Hardware upgrade')
    assert(train('weather')&&career.art==='weather','Equipped art')
    assert(buyGear('server')&&price(lesson('puzzle'))===135,'Hardware discount')
    assert(buyGear('sign')&&buyGear('booth'),'Studio equipment')
    changeTab('Studio')
    document.querySelector('.offer button').click()
    assert(career.ads,'Ad reservation')
    for(let i=0;i<5&&document.querySelectorAll('.offers')[1].hidden;i++)$('nextPage').click()
    assert(!document.querySelectorAll('.offers')[1].hidden,'Page to sponsors')
    document.querySelectorAll('.offers')[1].children[1].lastChild.click()
    assert(career.sponsor===1,'Sponsor contract')
    beginJam(3)
    $('options').click()
    $('pickList').lastChild.click()
    assert(state.kind==='rpg','Genre picker')
    pick(0)
    $('options').click()
    $('pickList').lastChild.click()
    assert(state.zone==='cyber','Theme picker')
    pick(0);commit({test:result(12,6)});pick(0);type('Pulse Quest')
    assert(ladder(state).length===7&&state.cup.pitch.art===5,'Elite competitors and art appeal')
    assert(fansFor(state,result(10),0).extra===75,'Campaign and gear fan bonuses')
    endSeason(80)
    assert(!career.ads&&career.games[2].sponsor.includes('120'),'Sponsor payout and ad expiration')
    const snapshotSave=JSON.parse(localStorage.getItem(SAVE))
    assert(snapshotSave.career.games.length===3&&snapshotSave.state.receipt===3,'Save financial and gameplay state together')
    assert(!savedHTML().includes('Cloud Route')&&!savedHTML().includes('sponsor'),'Portable exports omit career')
    for(const [kind,zone,mechanic,art] of [['puzzle','haunt','craft','particles'],['survival','reef','combo','weather'],['rpg','castle','procedural','aurora']]){
      const version={...initial(),kind,zone,mechanic,art,perks:[powers[kind][0],'gold'],updates:['rush','lucky','streak'],title:'Tiny Test'}
      const link=gameURL(version)
      const shared=readGameURL(link)
      assert(shared.zone===zone&&shared.kind===kind&&shared.art===art&&shared.mechanic===mechanic&&shared.updates[2]==='streak','Career game URL '+kind)
      assert(exportURL(savedHTML(version)).href===link.href,'Career file '+kind)
      play(shared).paint(true,2)
    }
    const puzzleTiles=[]
    const puzzle=play({kind:'puzzle',perks:['prism']},false,{draw(_c,id,x,y){
      if(x>=80&&x<=240&&x%40===0&&y>=40&&y<=160&&y%40===0&&['gem','star','heart'].includes(id))puzzleTiles[(y/40-1)*5+x/40-2]=id
    }})
    for(let i=0;i<19;i++){
      puzzle.paint()
      const j=puzzleTiles.findIndex((v,j)=>puzzleTiles[j+5]===v||(j%5!==4&&puzzleTiles[j+1]===v))
      assert(j>=0,'A match remains available')
      puzzle.tap(80+j%5*40,40+Math.floor(j/5)*40)
      step(puzzle,1)
    }
    const rpg=play({kind:'rpg',perks:['power']})
    for(let i=0;i<30;i++){rpg.tap(i%3===2?156:40,160);step(rpg,1)}
    let desiredX=0,nearest=0
    const survival=play({kind:'survival',perks:['magnet']},false,{draw(_c,id,x,y){
      if(id==='star'&&y>nearest&&y<=173){nearest=y;desiredX=x}
    }})
    for(let i=0;i<300;i++){
      nearest=0;survival.paint();survival.tap(desiredX,170);step(survival,.1)
    }
    for(const [kind,game] of Object.entries({survival,rpg,puzzle})){
      scores.push([kind,game.stats.score,game.stats.hits])
      assert(game.stats.score>=roundGoal({kind},3),'Reach the final target in '+kind+': '+game.stats.score)
    }
    for(const mechanic of ['craft','combo']){
      const game=play({kind:'farm',perks:['rain'],mechanic})
      for(const pos of plots)game.tap(...pos)
      step(game,3.4)
      for(const pos of plots)game.tap(...pos)
      assert(game.stats.score===7,'Scoring mechanic '+mechanic)
    }
    restart()
    const oldAppeal=market('rpg','castle').factor
    const oldMoney=career.money
    const fee=tuition('rpg')
    assert(specialize('rpg')&&daysLeft()===2&&career.money===oldMoney-fee,'Mastery consumes money and days')
    assert(Math.abs(market('rpg','castle').factor-oldAppeal-.04)<.001,'Specialist appeal')
    assert(!specialize('survival')&&tuition('rpg')>fee,'Research prerequisite and escalating cost')
    for(let i=0;i<5;i++)career.games.push({...career.games[2],goals:4})
    assert(skillEstimate('rpg')>skillEstimate('racer'),'Byte learns from demo results')
    assert(bestPitch(0).expected>0&&knowsMarket(),'Prediction from the local library')
    const framing=()=>JSON.stringify($('scene').getBoundingClientRect())
    const roomView=framing()
    changeTab('Library')
    const releases=()=>document.querySelectorAll('.record')
    assert(releases().length>0&&releases().length<=2&&!$('pager').hidden,'Render only the current library page')
    $('nextPage').click()
    const libraryPage=$('pageCount').textContent
    changeTab('Market')
    assert(framing()===roomView&&$('prevPage').disabled,'Fixed room and independent Market page')
    changeTab('Library')
    assert($('pageCount').textContent===libraryPage&&!$('prevPage').disabled,'Remember library position')
    $('prevPage').click()
    assert($('prevPage').disabled,'Stop at newest releases')
    beginJam(0);pick(0)
    $('idea').value='unfinished idea'
    $('office').click();$('office').click()
    assert($('idea').value==='unfinished idea'&&framing()===roomView,'Keep draft and room on studio return')
    const previousSave=localStorage.getItem(SAVE)
    const previousSound=localStorage.getItem('jamSound')
    $('help').click();$('resetCareer').click()
    assert($('careerConfirm').open&&document.activeElement===$('cancelCareer'),'Cancel has initial focus')
    $('cancelCareer').click()
    assert(!$('careerConfirm').open&&$('guide').open&&localStorage.getItem(SAVE)===previousSave&&state.day===2,'Cancel preserves progress')
    $('resetCareer').click();$('eraseCareer').click()
    const clean=JSON.parse(localStorage.getItem(SAVE))
    assert(planning&&!inspecting&&state.day===1&&!historyStack.length&&!$('guide').open&&!$('careerConfirm').open,'Reset returns to jam selection')
    assert(JSON.stringify(clean.career)===JSON.stringify(makeCareer())&&clean.planning&&!clean.historyStack.length,'Persist fresh career')
    assert(localStorage.getItem('jamSound')===previousSound,'Preserve preferences')
    $('help').click()
    assert(!$('resetCareer').hidden&&$('reset').hidden,'Career reset available between jams')
    $('close').click()
    return JSON.stringify({passed:true,checks,scores})
  }catch(error){return JSON.stringify({error:error.message,stack:error.stack,checks})}
})()
