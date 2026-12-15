$('keep').onclick=()=>openSaveMenu()
const stages=['Opening day','Indie expo','Arcade night','Grand final']
const patches=[
  [
    ['tour','moon','Twilight tour','Remix the map with gems'],
    ['rush','star','Star rush','+2 on every 4th pickup'],
    ['time','clock','Encore','Six more seconds to play']
  ],
  [
    ['turbo','speed','Turbo mode','Faster movement and crops'],
    ['frost','gem','Frost festival','Remix the map with hearts'],
    ['lucky','coin','Lucky start','+1 on your first 5 pickups']
  ],
  [
    ['streak','heart','Hot streak','+1 for pickups within 2s'],
    ['tourFinal','city','Neon nights','Remix the map with coins'],
    ['overtime','clock','Time warp','+1s per 3 pickups, up to 8s']
  ]
]
const field=[
  ['ghost','Lantern Lane',[126,101,132,120]],
  ['ship','Orbit Express',[92,135,105,126]],
  ['slime','Jelly Garden',[110,93,103,112]],
  ['dino','Fossil Falls',[77,119,123,128]]
]

function enterCup(build){
  let seed=0
  for(const char of build.title+build.hero+build.kind)seed=(seed*31+char.charCodeAt(0))>>>0
  return {seed,rounds:[],choice:0,pitch:pitchFor(build)}
}
function roundGoal(build,index){
  const targets={farm:[16,4],puzzle:[30,9],rpg:[12,3],survival:[10,2]}
  const [start,rise]=targets[build.kind]||[12,2]
  return start+index*rise
}
function promotions(target){
  return [
    ['play','Post a clip',15,0],
    ['sound','Go live',32,target],
    ['speed','Score challenge',50,Math.ceil(target*1.4)]
  ]
}
function requestIndex(cup,index){
  return Math.floor(cup.seed/Math.pow(3,index))%3
}
function updated(build,choice){
  const i=build.updates.length
  const [id]=patches[i][choice]
  const next={...build,updates:[...build.updates,id]}
  const scenery={tour:['dusk','gem'],frost:['ice','heart'],tourFinal:['city','coin']}[id]
  if(scenery){
    next.layout=(build.layout+i+1)%5
    if(zones.indexOf(build.zone)<5)next.zone=scenery[0]
    next.item=scenery[1]
  }
  return next
}
function fansFor(build,result,choice){
  const i=build.cup.rounds.length
  const [,campaign,reward,goal]=promotions(result.target)[choice]
  const promo=result.score>=goal?reward:0
  const demo=20+Math.round(64*Math.min(1.5,result.score/result.target))
  const trend=i>0&&build.updates[i-1]===patches[i-1][requestIndex(build.cup,i-1)][0]?20:0
  const pitch=build.cup.pitch
  const audience=pitch?Math.round(demo*pitch.factor*eventOf(build).boost):demo
  const extra=pitch?pitch.ads+pitch.studio+pitch.sequel:0
  return {demo,promo,trend,audience,extra,campaign,score:result.score,goal:result.target,gain:audience+promo+trend+extra}
}
function completeRound(build,result){
  if(build.cup.rounds.length>=stages.length||build.updates.length!==build.cup.rounds.length)return build
  const report=fansFor(build,result,build.cup.choice)
  const cup={...build.cup,choice:0,rounds:[...build.cup.rounds,report]}
  return {...build,cup,final:result,best:Math.max(result.score,build.best)}
}
function ladder(build){
  const {rounds,seed}=build.cup
  const rivals=field.slice()
  if(build.event>=2)rivals.push(['bot','Midnight Club',[170,146,160,144]])
  if(build.event>=3)rivals.push(['bunny','Sky Garden',[165,147,178,180]])
  const rows=rivals.map(([sprite,name,gains],i)=>{
    const tally=gains.slice(0,rounds.length).map((fans,j)=>fans+((seed>>>(2*i+4*j))%17)-8)
    return {sprite,name,fans:Math.round(tally.reduce((a,b)=>a+b,0)*eventOf(build).difficulty),gain:Math.round((tally.at(-1)||0)*eventOf(build).difficulty)}
  })
  rows.unshift({sprite:build.hero,name:build.title,player:true,fans:rounds.reduce((sum,r)=>sum+r.gain,0),gain:rounds.at(-1)?.gain||0})
  rows.sort((a,b)=>b.fans-a.fans)
  rows.forEach(row=>{row.rank=1+rows.filter(r=>r.fans>row.fans).length})
  return rows
}
function showStandings(build){
  const rows=ladder(build)
  const mine=rows.find(row=>row.player)
  const n=build.cup.rounds.length
  $('standings').replaceChildren()
  for(const row of rows){
    const li=document.createElement('li')
    if(row.player)li.className='mine'
    const name=document.createElement('span')
    name.className='studioName'
    name.textContent=row.name
    name.title=row.name
    const rank=document.createElement('b')
    rank.textContent=n?'#'+row.rank:'-'
    const gain=document.createElement('small')
    gain.textContent=n?'+'+row.gain:''
    const fans=document.createElement('strong')
    fans.textContent=row.fans
    li.style.setProperty('--share',row.fans/Math.max(1,rows[0].fans)*100+'%')
    li.append(rank,icon(row.sprite),name,gain,fans)
    $('standings').append(li)
  }
  const last=build.cup.rounds.at(-1)
  if(last){
    const position=mine.rank===1?'Leading the jam!':(rows[0].fans-mine.fans)+' behind first.'
    const result=document.createElement('em')
    result.textContent='Round '+n+'  +'+last.gain+' fans!'
    const detail=document.createElement('div')
    detail.textContent=last.score+'/'+last.goal+' points earned '+(last.audience??last.demo)+' fans. '+last.campaign+' +'+last.promo+'.'+
      (last.trend?' Request +20.':'')+(last.extra?' Boosts +'+last.extra+'.':'')
    $('report').replaceChildren(result,' '+position,detail)
  }else{
    $('report').innerHTML='<em>Win the most fans!</em><div>Play four demos against simulated rivals. Pick a promotion before each round and ship updates in between.</div>'
  }
  return mine
}
function cupPreview(build){
  draft=cartridge($('demo'),build,false,kit,audio)
  refreshPreview()
}
function renderCup(){
  const {rounds}=state.cup
  const n=rounds.length
  const finished=n===stages.length
  const patching=!finished&&n>state.updates.length
  const target=roundGoal(state,n)
  const i=Math.min(stages.length-1,n)
  const me=showStandings(state)
  $('jamName').textContent=eventOf(state).name
  $('jam').setAttribute('aria-label',eventOf(state).name)
  renderPayout()
  const toggle=$('rankToggle')
  const result=career.games[state.receipt-1]
  function rankings(open){
    toggle.setAttribute('aria-expanded',String(open))
    const summary=result?cash(result.money)+'  /  +'+result.fame+' fame':me.fans+' fans'
    toggle.textContent=open?'Back to game':(n?'#'+me.rank+'  /  '+summary+'  /  ':'')+'View rankings'
  }
  rankings(false)
  $('boardPanel').scrollTop=0
  toggle.onclick=()=>{
    rankings(toggle.getAttribute('aria-expanded')!=='true')
    $('studio').scrollTop=0
    refreshPreview()
  }
  $('back').hidden=n!==0||!!state.cup.practice
  $('stage').textContent=finished?'Final standings':'Round '+(i+1)+' / 4'
  $('entryTitle').textContent=state.title
  $('keep').hidden=finished
  $('version').textContent='v1.'+state.updates.length+'  /  '+nameOf(state.kind)
  $('jamFeedback').hidden=true
  $('strategies').replaceChildren()
  function action(sprite,title,description,select){
    const button=document.createElement('button')
    button.className='frame strategy'
    const copy=document.createElement('span')
    const label=document.createElement('b')
    label.textContent=title
    copy.append(label)
    if(description){
      const detail=document.createElement('small')
      detail.textContent=description
      copy.append(detail)
    }
    button.append(icon(sprite),copy,icon('chevron','tail'))
    button.onclick=select
    $('strategies').append(button)
    return button
  }
  if(!patching)cupPreview(state)
  if(finished){
    $('aim').textContent=me.fans+' fans  /  Best '+state.best
    $('stageTitle').textContent=me.rank===1?'#1  Jam champion!':'Finished #'+me.rank+' of '+$('standings').children.length
    action('play','Play again','Try your final build',()=>launch(false))
    action('gem','Save game','Install, copy a link or export',()=>openSaveMenu())
    action('cup','Rematch','Practice without rewards',()=>{
      state={...historyStack.at(-1),day:8,updates:[],cup:{...state.cup,practice:true,rounds:[],choice:0},best:state.best}
      remember();render()
    })
    $('proceed').textContent='Next season'
    $('proceed').onclick=restart
    return
  }
  $('aim').textContent=stages[i]+'  /  Goal '+target
  $('stageTitle').textContent=patching?'Pick an update':'Promote your game'
  if(patching){
    const request=document.createElement('span')
    request.textContent='Fan request +20'
    request.className='request'
    $('stageTitle').append(request)
  }
  const options=patching?patches[n-1]:promotions(target)
  const wanted=requestIndex(state.cup,Math.max(0,n-1))
  const select=index=>{
    state.cup.choice=index
    remember()
    audio.play('tap')
    highlight()
  }
  function highlight(){
    const selected=state.cup.choice
    for(const [index,b] of [...$('strategies').children].entries()){
      b.setAttribute('aria-pressed',String(selected===index))
    }
    if(patching)cupPreview(updated(state,selected))
  }
  options.forEach((option,index)=>{
    if(patching){
      const [id,sprite,label,subtitle]=option
      const description=id==='turbo'?({farm:'Crops grow 30% faster',puzzle:'Extra point per group',rpg:'Act 25% faster'}[state.kind]||'Move 25% faster'):subtitle
      const card=action(sprite,label,description,()=>select(index))
      if(wanted===index)card.querySelector('b').append(icon('heart','favorite'))
    }else{
      const [sprite,label,gain,goal]=option
      action(sprite,label,'+'+gain+' fans '+(goal?'if you score '+goal+' or more':'guaranteed'),()=>select(index))
    }
  })
  highlight()
  $('proceed').textContent=patching?'Release v1.'+n:'Play round '+(n+1)
  $('proceed').onclick=()=>{
    if(patching){
      state=updated(state,state.cup.choice)
      state.cup.choice=0
      remember();render()
      audio.play('type')
    }else launch(false)
  }
}
