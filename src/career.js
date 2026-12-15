const circuits=[
  {name:'Sunset Jam',sprite:'sun',fame:0,purse:150,difficulty:.96,boost:1},
  {name:'Moonlight Jam',sprite:'moon',fame:0,purse:210,difficulty:1.19,boost:1.14},
  {name:'Neon Expo',sprite:'city',fame:45,purse:360,difficulty:1.42,boost:1.35},
  {name:'World Cup',sprite:'cup',fame:160,purse:640,difficulty:1.7,boost:1.65}
]
const lessons=[
  ['cyber','Themes','city','Cyberpunk',100,1,'Glowing towers and neon signs. Great for racing.'],
  ['castle','Themes','block','Fantasy',110,1,'A medieval castle. Farmers love this one.'],
  ['reef','Themes','rain','Underwater',130,2,'Fish, coral and bubbles. Try survival.'],
  ['haunt','Themes','ghost','Horror',140,2,'Ghosts haunt the graveyard. Try puzzles.'],
  ['puzzle','Genres','gem','Puzzle',180,2,'Clear clusters of matching gems.'],
  ['survival','Genres','meteor','Survival',200,2,'Dodge falling meteors and chase loot.'],
  ['rpg','Genres','shield','RPG',320,3,'Read a rival’s moves and level up.'],
  ['combo','Mechanics','heart','Combos',160,2,'Score again within 1.5s for +1.'],
  ['craft','Mechanics','gem','Crafting',220,2,'Forge every 4 pickups into a gem worth +3.'],
  ['procedural','Mechanics','shuffle','Procedural levels',260,3,'Generate a level each play. +2 on the first pickup.'],
  ['weather','Art','rain','Weather',100,1,'Falling snow and rain. +5% fan appeal.'],
  ['particles','Art','sparkle','Stardust',180,2,'Glowing trails and sparks. +8% fan appeal.'],
  ['aurora','Art','moon','Northern lights',280,2,'Animated sky ribbons. +12% fan appeal.'],
  ['scout','Byte','face','Market scout',140,1,'Byte finds your top pairing for each jam.'],
  ['forecast','Byte','calendar','Trend forecast',230,2,'See next season’s hot themes before training.']
]
const hardware=[
  ['cpu','bot','Fast workstation',340,'An extra training day every season.'],
  ['sign','star','Neon sign',450,'A brighter desk draws 15 fans per round.'],
  ['server','city','Render farm',700,'Training costs 25% less.'],
  ['booth','sound','Streaming booth',950,'Your ad campaign attracts twice as many fans.']
]
const contracts=[
  ['No sponsor',0,'No obligations.'],
  ['Mint Soda',25,'Earn $120 for a top-three finish.'],
  ['Orbit Radio',90,'Earn 18 fame for meeting three demo goals.']
]
const combos={
  city:['puzzle','racer'],dusk:['platform','survival'],ice:['survival','racer'],night:['racer','rpg'],
  day:['farm','platform'],cyber:['racer','puzzle'],castle:['farm','rpg'],reef:['survival','platform'],haunt:['puzzle','rpg']
}
const makeCareer=()=>({money:160,fame:0,spent:0,known:[],gear:[],games:[],grant:'',mastery:{},sponsor:0,ads:false,mechanic:'',art:'',sequel:0})
let career=makeCareer(),planning=true,inspecting=false,tab='Jams',study='Themes',notice='',storageError=false
const level=()=>career.fame>=160?2:career.fame>=45?1:0
const studioName=()=>['Bedroom studio','Indie studio','World studio'][level()]
const season=()=>career.games.length+1
const hasGear=id=>career.gear.includes(id)
const daysLeft=()=>3+Number(hasGear('cpu'))-career.spent
const lesson=id=>lessons.find(x=>x[0]===id)
const trained=id=>!lesson(id)||career.known.includes(id)
const price=entry=>Math.max(0,Math.ceil(entry[4]*(hasGear('server')?.75:1))-(career.grant===entry[0]?75:0))
const knowsMarket=()=>trained('scout')||career.games.length>=4
const canPredict=()=>trained('forecast')||career.games.length>=10
const byteLevel=()=>1+Number(knowsMarket())+Number(canPredict())+Math.floor(career.games.length/6)
const equipped=()=>[career.mechanic,career.art].filter(Boolean).map(id=>lesson(id)[3]).join(' + ')
const sourceGame=()=>career.games[career.sequel-1]
const eventOf=build=>circuits[build.event||0]
const cash=n=>'$'+n.toLocaleString('en-US')
function lessonSlot(group){
  return group==='Mechanics'?'mechanic':group==='Art'?'art':null
}
function train(id){
  const entry=lesson(id)
  if(!planning||!entry||trained(id)||daysLeft()<entry[5]||career.money<price(entry))return false
  career.money-=price(entry)
  career.spent+=entry[5]
  career.known.push(id)
  if(career.grant===id)career.grant=''
  const slot=lessonSlot(entry[1])
  if(slot)career[slot]=id
  remember()
  return true
}
function buyGear(id){
  const entry=hardware.find(x=>x[0]===id)
  if(!planning||!entry||hasGear(id)||career.money<entry[3])return false
  career.money-=entry[3]
  career.gear.push(id)
  remember()
  return true
}
const mastery=kind=>career.mastery[kind]||0
const tuition=kind=>Math.ceil(450*(1+mastery(kind))*(hasGear('server')?.75:1))
function specialize(kind){
  if(!planning||level()<2||!genres.includes(kind)||!trained(kind)||mastery(kind)>=5||
     career.money<tuition(kind)||daysLeft()<2)return false
  career.money-=tuition(kind)
  career.spent+=2
  career.mastery[kind]=mastery(kind)+1
  remember()
  return true
}
function trends(n=season()){
  const cycle=['day','cyber','night','castle','ice','reef','city','haunt','dusk']
  const hot=cycle[(n-1)%cycle.length]
  return [hot,cycle[(n+2)%cycle.length],cycle[(n+5)%cycle.length]]
}
function themeFor(event,n=season()){
  const order=[['day','city','night','dusk','ice'],['city','ice','day','night','dusk'],
    ['cyber','reef','haunt','castle'],['haunt','cyber','castle','reef']][event]
  return order[(n-1)%order.length]
}
function market(kind,zone,event=null){
  const [hot,rising,cold]=trends()
  const past=career.games
  const repeats=past.slice(-3).filter(g=>g.theme===zone).length
  const same=g=>g.theme===zone&&g.build.kind===kind
  const hit=past.at(-1)
  const hype=zone===hot?35:zone===rising?20:zone===cold?-18:0
  const influence=hit?.rank===1&&hit.theme===zone?12:0
  const fatigue=18*repeats+(hit&&same(hit)?22:0)
  const fit=combos[zone].indexOf(kind)
  const synergy=fit===0?30:fit===1?18:0
  const innovation=past.some(same)?0:synergy?10:17
  const themeBonus=event!=null&&themeFor(event)===zone?22:0
  const art=({weather:5,particles:8,aurora:12})[career.art]||0
  const expertise=4*mastery(kind)
  const factor=Math.max(50,100+hype+influence-fatigue+synergy+innovation+themeBonus+art+expertise)/100
  return {factor,hype,influence,fatigue,synergy,innovation,themeBonus,art,expertise}
}
function forecast(kind,zone,event=null){
  const m=market(kind,zone,event)
  const parts=[[m.hype,'hype'],[m.influence,'last hit'],[-m.fatigue,'fatigue'],[m.synergy,'synergy'],
    [m.innovation,'discovery'],[m.themeBonus,'jam theme'],[m.art,'art'],[m.expertise,'mastery']]
  return parts.filter(([v])=>v).map(([v,label])=>label+' '+(v>0?'+':'')+v+'%').join('  /  ')||'Steady demand'
}
function skillEstimate(kind){
  if(career.games.length<6)return 1
  // Two neutral results keep a single excellent or poor debut from dominating advice.
  const recent=career.games.filter(game=>game.build.kind===kind).slice(-5)
  return 1+recent.reduce((sum,g)=>sum+(g.goals-2)*.12,0)/(recent.length+2)
}
function bestPitch(event=null){
  return genres.filter(trained).flatMap(kind=>{
    const skill=skillEstimate(kind)
    return zones.filter(trained).map(zone=>{
      const factor=market(kind,zone,event).factor
      return {kind,zone,factor,expected:factor*skill}
    })
  }).sort((a,b)=>b.expected-a.expected)[0]
}
function pitchFor(build){
  const marketInfo=market(build.kind,build.zone,build.event)
  return {...marketInfo,theme:build.zone,reason:forecast(build.kind,build.zone,build.event),
    ads:career.ads?(hasGear('booth')?60:30):0,studio:hasGear('sign')?15:0,
    sequel:career.sequel?15:0,sponsor:career.sponsor}
}
function baseGame(build){
  const {kind,hero,zone,item,layout,perks,title,updates=[],art='',mechanic=''}=build
  return {kind,hero,zone,item,layout,perks,title,updates,art,mechanic}
}
function beginJam(event){
  if(!planning||!Number.isInteger(event)||!circuits[event]||career.fame<circuits[event].fame)return
  planning=false;inspecting=false;notice=''
  const parent=sourceGame()
  state={...initial(),event,art:career.art,mechanic:career.mechanic}
  if(parent){
    const {kind,hero,item,layout,perks}=parent.build
    Object.assign(state,{kind,hero,zone:parent.theme,item,layout:(layout+1)%5,wish:perks[0]})
  }
  historyStack=[]
  remember();render();audio.play('happy')
}
function rateRelease(build){
  const {rounds,pitch}=build.cup
  const {fans,rank}=ladder(build).find(row=>row.player)
  const goals=rounds.filter(r=>r.score>=r.goal).length
  const trophy=rank===1?120:rank<=3?50:0
  const event=eventOf(build)
  const sponsor=pitch?.sponsor||0
  const paid=sponsor===1&&rank<=3?120:0,rep=sponsor===2&&goals>=3?18:0
  const money=event.purse+Math.round(fans*.48)+trophy+paid
  const fame=8+Math.round(fans/45)+(rank===1?14:rank<=3?6:0)+rep
  const stars=Math.min(5,1+Math.ceil(goals*.7)+(rank<=3?1:0)+(rank===1?1:0))
  const theme=pitch?.theme||historyStack.at(-1)?.zone||build.zone
  const review=pitch?.fatigue>=35?'We’ve seen this setting a lot lately.':
    goals===4?'Every demo hit the mark. I’d play a sequel!':rank===1?'The crowd favorite from opening night to the finals.':
    pitch?.synergy?nameOf(theme)+' and '+nameOf(build.kind)+' really click.':
    goals>=2?'The updates kept me coming back.':'A brave debut. A little more playtesting would help.'
  return {build:baseGame(build),theme,event:build.event||0,parent:career.sequel,rank,fans,money,fame,stars,review,goals,
    sponsor:paid?'Mint Soda +$120':rep?'Orbit Radio +18 fame':sponsor?'Sponsor goal missed':''}
}
function settle(){
  if(state.day!==8||state.cup.rounds.length!==4||state.receipt||state.cup.practice)return
  const game=rateRelease(state)
  const before=career.fame
  career.games.push(game)
  deskPages.delete('Library')
  career.money+=game.money
  career.fame+=game.fame
  game.unlocks=[...circuits.map(x=>[x.name,x.fame]),...contracts].filter(([,gate])=>before<gate&&career.fame>=gate).map(([name])=>name)
  career.grant=''
  if(game.rank>=4){
    const choices=lessons.filter(e=>!trained(e[0])&&e[1]!=='Byte'&&price(e)<=game.money+75)
    const grant=choices.find(e=>e[0]===trends()[0])||choices[0]
    if(grant){
      career.grant=grant[0]
      game.unlocks.push('$75 off '+grant[3])
    }
  }
  if(before<160&&career.fame>=160)game.unlocks.push('Genre mastery')
  career.spent=0;career.ads=false;career.sequel=0
  state.receipt=career.games.length
  remember()
}
