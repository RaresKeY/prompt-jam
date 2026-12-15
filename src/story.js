const catalog={
  puzzle:['gem','Puzzle',/puzz|match|cluster/],
  survival:['meteor','Survival',/surviv|dodge rain/],
  rpg:['shield','RPG',/rpg|role.?play|quest/],
  cyber:['city','Cyberpunk',/cyber|synthwave/],
  castle:['block','Fantasy',/fantasy|castle|medieval|kingdom/],
  reef:['rain','Underwater',/underwater|sea\b|ocean|reef|coral/],
  haunt:['ghost','Horror',/horror|haunt|grave|scary/],
  prism:['gem','Prism',/prism|three colo/],
  chain:['star','Chain',/chain|link/],
  power:['star','Power',/power|strong/],
  mend:['heart','Healing',/heal|mend/],
  platform:['block','Platformer',/platform|jump|hop|climb|run|parkour|side.scroll|adventure/],
  racer:['ship','Space Racer',/space|rocket|pilot|fly|flight|ship|alien|galax|planet|starship|\brac|driv|meteor|asteroid|dodge|car\b/],
  farm:['crop','Cozy Farm',/farm|harvest|plant|gard|grow|crop|veg|cozy|cosy|seed|apple|carrot|fruit|flower/],
  cat:['cat','Mochi Cat',/\bcats?\b|kitten|kitty|mochi|meow|feline/],
  dino:['dino','Tiny Rex',/dino|rex|dragon|lizard|reptile/],
  ghost:['ghost','Boo',/\bboo\b|ghost|spirit|phantom|spooky|haunt/],
  bot:['bot','Bit Bot',/bot|robo|cyborg|machine|\bai\b|android|computer/],
  slime:['slime','Jelly',/slime|gel|jelly|blob|goo|frog/],
  bunny:['bunny','Honey Bun',/rabbit|bunn|hare|hop/],
  day:['sun','Sunny Vale',/day|sunny|grass|valley|hills|forest|woods|jungle|green|garden/],
  city:['city','Neon City',/cyber|cit(y|ies)|urban|neon|buildings|future|town|arcade/],
  night:['moon','Moon Bay',/night|moon|purple|dark|spooky|gloom|starry|space/],
  dusk:['sun','Sunset',/sunset|dusk|warm|orange|pink|evening|autumn|fire/],
  ice:['moon','Frost Peak',/ice|winter|frozen|snow|blue|frost|cold/],
  star:['star','stars',/stars?|light/],heart:['heart','hearts',/heart|love/],
  gem:['gem','gems',/gem|diamond|jewel|crystal/],coin:['coin','coins',/coin|money|gold|treasure/],
  crop:['crop','turnips',/turnip|radish|vegeta|crop|fruit/],
  jump:['jump','Double Jump',/jump|leap|higher|fly|bounce/],
  shield:['shield','Shield',/shield|safe|protect|armor|block/],
  magnet:['magnet','Loot Magnet',/magnet|loot|attract|pull|collect|reach/],
  rain:['rain','Rain Cloud',/rain|water|cloud|storm|auto/],
  speed:['speed','Fast Growth',/fast|quicker|speed|growth|grow/],
  clock:['clock','8 More Secs',/time|seconds?|secs|clock|longer|extra/],
  gold:['star','Bonus Loot',/bonus|gold|double|points|score|reward/],
}
const heroes=['cat','dino','ghost','bot','slime','bunny']
const zones=['city','dusk','ice','night','day','cyber','castle','reef','haunt']
const loot=['gem','coin','heart','crop','star']
const powers={platform:['jump','magnet','clock'],racer:['shield','magnet','clock'],farm:['rain','speed','clock'],
  puzzle:['prism','chain','clock'],survival:['shield','magnet','clock'],rpg:['power','mend','clock']}
const nameOf=id=>catalog[id][1]
function initial(){
  return {day:1,layout:0,mechanic:'',art:'',kind:'platform',hero:'cat',zone:'day',item:'star',perks:[],wish:'',title:'',test:null,final:null,best:0}
}
let state=initial(),historyStack=[],draft=null,showing=false
const SAVE='promptJam/v1'
function findWord(list,text){
  return list.find(id=>text.includes(nameOf(id).toLowerCase()))||
    list.find(id=>text.split(/\W+/).includes(id))||
    list.find(id=>catalog[id][2].test(text))
}
function parse(s,text){
  const words=text.toLowerCase(), changes={}
  if(s.day===1){
    const kind=findWord(['puzzle','survival','rpg','farm','racer','platform'],words)||'platform'
    Object.assign(changes,{kind,hero:kind==='racer'?'bot':kind==='farm'?'bunny':'cat',zone:kind==='racer'?'night':'day',item:kind==='farm'?'crop':'star'})
    if(sourceGame()&&kind===s.kind)Object.assign(changes,{hero:s.hero,zone:s.zone,item:s.item,wish:s.wish})
  }
  const opts=powers[changes.kind||s.kind]
  const choices=s.day===6?[...opts,'gold'].filter(id=>!s.perks.includes(id)):opts
  for(const [field,options] of Object.entries({hero:heroes,zone:[...zones.slice(5),...zones.slice(0,5)],item:loot,wish:choices})){
    const id=findWord(options,words)
    if(id)changes[field]=id
  }
  if(s.day===5&&/shuffle|remix|new level|rearrange|layout/.test(words))changes.layout=(s.layout+1)%5
  return changes
}
function prioritise(favorite,defaults){
  return [...new Set([favorite,...defaults].filter(Boolean))].slice(0,3)
}
function remember(){
  try{
    localStorage.setItem(SAVE,JSON.stringify({state,historyStack,career,planning}))
    storageError=false
  }catch{storageError=true}
  $('saveWarning').hidden=!storageError
}
function commit(changes){
  historyStack.push(state)
  state={...state,...changes,day:state.day+1}
  remember()
  render()
}
function goBack(){
  if(inspecting){$('office').click();return}
  if(!planning&&state.day===1){restart();return}
  if(!historyStack.length||state.cup?.rounds.length||state.cup?.practice)return
  state=historyStack.pop()
  audio.play('tap')
  remember()
  render()
}
function restart(){
  planning=true;inspecting=false;tab='Jams';notice='';officeDraft=''
  state=initial();historyStack=[]
  remember();render()
}
$('back').onclick=goBack
function next(changes){
  const updated={...state,...changes}
  if(state.day===4||state.day===6){
    if(!changes.wish)return
    updated.perks=[...state.perks,changes.wish]
    updated.wish=''
  }
  if(state.day===6)updated.title=sourceGame()?sequelTitle(sourceGame().build.title):makeName(updated)
  audio.play('type')
  commit(updated)
}
function sequelTitle(title){
  const suffix=/ (II|III|IV|V|VI|VII|VIII|IX|X)$/
  const numbers=['','II','III','IV','V','VI','VII','VIII','IX','X']
  const next=numbers[numbers.indexOf(title.match(suffix)?.[1]||'')+1]||'XI'
  return title.replace(suffix,'').slice(0,19).replace(/[\uD800-\uDBFF]$/,'')+' '+next
}
function makeName(s){
  const names={
    platform:['Pocket','Super','Sky','Bounce','Lucky','Pixel'],
    racer:['Cosmic','Turbo','Orbit','Hyper','Rocket','Galaxy'],
    farm:['Little','Sprout','Cozy','Happy','Harvest','Pocket'],
    puzzle:['Neon','Blush','Snow','Lunar','Green'],survival:['Pulse','Red','Frost','Dark','Wild'],
    rpg:['Chrome','Dawn','Ice','Moon','Leaf']
  }
  const end={platform:'Hop',racer:'Rush',farm:'Acres',puzzle:'Pop',survival:'Escape',rpg:'Quest'}
  const prefix=names[s.kind][zones.indexOf(s.zone)]||({cyber:'Laser',castle:'Royal',reef:'Ocean',haunt:'Ghost'})[s.zone]
  return prefix+' '+({cat:'Cat',ghost:'Boo',dino:'Rex',bunny:'Bun',slime:'Jelly',bot:'Bot'}[s.hero])+' '+end[s.kind]
}
function launch(trial){
  showing=true
  $('studio').hidden=true
  document.activeElement?.blur()
  const playingRound=state.day===8&&state.cup.rounds.length<stages.length
  const build=playingRound?{...state,goal:roundGoal(state,state.cup.rounds.length)}:state
  playArcade($('arcade'),build,trial,kit,audio,(result)=>{
    showing=false
    $('studio').hidden=false
    updateAudio()
    if(trial)commit({test:result})
    else{
      state=playingRound?completeRound(state,result):{...state,best:Math.max(state.best,result.score)}
      remember()
      render()
      if(playingRound)celebrate()
    }
  },()=>{
    showing=false;$('studio').hidden=false
    updateAudio()
    render()
  })
}
function choices(items){
  $('actions').replaceChildren()
  items.forEach(([picture,label,run,changes])=>{
    const button=document.createElement('button')
    button.className='frame tile'
    const image=document.createElement('span')
    image.className='icon'
    image.append(icon(picture))
    const text=document.createElement('span')
    text.textContent=label
    button.append(image,text,icon('chevron','chev'))
    button.onclick=run
    if(changes&&state.day>1){
      button.onpointerenter=button.onfocus=()=>preview({...state,...changes})
      button.onpointerleave=button.onblur=()=>preview(state)
    }
    $('actions').append(button)
  })
}
function options(ids,field){
  choices(ids.map(id=>{
    const changes=field==='kind'?parse(state,nameOf(id)):{[field]:id}
    return [catalog[id][0],nameOf(id),()=>next(changes),changes]
  }))
}
function preview(build){
  $('screen').hidden=build.day===1||build.day===8
  $('blink').hidden=!$('screen').hidden
  draft=$('screen').hidden?null:cartridge($('screen'),build,false,kit,audio)
  refreshPreview()
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let previewTimer
function refreshPreview(){
  clearTimeout(previewTimer)
  if(!draft||showing||document.hidden||document.querySelector('dialog[open]'))return
  if(state.day===8&&!$('demo').offsetWidth)return
  draft.paint(true,performance.now()/1000)
  if(!reduceMotion.matches)previewTimer=setTimeout(refreshPreview,60)
}
new ResizeObserver(()=>{if(state.day===8)refreshPreview()}).observe($('demo'))
reduceMotion.addEventListener('change',refreshPreview)
document.addEventListener('visibilitychange',refreshPreview)
document.addEventListener('close',refreshPreview,true)
function announce(message){
  $('response').textContent=message
  $('response').hidden=false
}
function submit(e){
  e.preventDefault()
  const day=state.day
  const text=$('idea').value.trim()
  if(day===7){
    state.title=text||makeName(state)
    remember()
    commit({cup:enterCup(state),updates:[]})
    audio.play('happy')
    return
  }
  const prompts={
    1:'Try “a ghost jumping for gems” or “a cat farm in the snow”.',
    2:'Try cat, robot, slime, bunny, ghost or dinosaur.',
    3:'Try sunny hills, neon city, sunset, snow or moonlight.',
    4:'Try one of the abilities above.',
    5:'Try a hero, setting, ability or item, like “a robot collecting hearts”.',
    6:'Try a different upgrade from the three above.'
  }
  if(!text)return announce(prompts[day])
  const changes=parse(state,text)
  const locked=[changes.kind,changes.zone].find(id=>id&&!trained(id))
  if(locked)return announce('Train '+nameOf(locked)+' in the Lab before joining a jam.')
  if(day===5){
    if(changes.wish){changes.perks=[changes.wish];changes.wish=''}
    const edits=Object.keys(changes).filter(k=>['hero','zone','item','perks','layout'].includes(k))
    if(!edits.length)return announce(prompts[5])
    state={...state,...changes}
    remember();render()
    announce('Updated the build with '+edits.map(k=>k==='layout'?'a new level':nameOf(k==='perks'?changes[k][0]:changes[k])).join(', ')+'.')
    audio.play('type')
    return
  }
  const key={1:'kind',2:'hero',3:'zone',4:'wish',6:'wish'}[day]
  if(!changes[key])return announce(prompts[day])
  next(changes)
}
$('prompt').onsubmit=submit
function render(){
  const {day,kind,hero,zone,item,perks,test}=state
  document.activeElement?.blur()
  settle()
  const hub=planning||inspecting
  const competition=day===8&&!hub
  $('studio').classList.toggle('atDesk',hub)
  $('desk').hidden=!hub
  $('office').hidden=planning
  $('office').textContent=inspecting?'Return':'Studio'
  $('wallet').hidden=!hub
  $('options').hidden=true
  drawRoom()
  $('studio').classList.toggle('competition',competition)
  $('jam').hidden=!competition
  $('date').hidden=competition||hub
  $('dialog').hidden=competition||hub
  if(hub||competition){
    draft=null
    clearTimeout(previewTimer)
  }
  if(hub){
    $('deskBody').scrollTop=0
    $('back').hidden=true
    $('screen').hidden=true
    $('blink').hidden=false
    renderDesk()
    return
  }
  $('screen').hidden=true
  $('blink').hidden=false
  if(competition){
    renderCup()
    $('studio').scrollTop=0
    return
  }
  $('day').textContent=day
  $('back').hidden=false
  $('response').hidden=true
  $('sendText').textContent=day===7?'Enter jam':day===5?'Edit':'Send'
  const input=$('idea')
  input.maxLength=day===7?24:96
  input.value=day===7?state.title:''
  input.setAttribute('aria-label',day===7?'Name your game':'Prompt Byte')
  $('dialog').dataset.day=day
  let dialogue='',hint=''
  const genre=nameOf(kind)
  if(day===1){
    const theme=themeFor(state.event)
    dialogue='<strong>'+eventOf(state).name+'</strong> loves <em>'+nameOf(theme)+'</em>! '+(sourceGame()?'Let’s make a sequel.':'What should we build in 7 days?')
    hint='Or type your own game idea...'
    options(prioritise(sourceGame()?kind:'',genres.filter(trained)),'kind')
    showPickerButton('kind')
  }else if(day===2){
    dialogue='I started a <strong>'+genre+'</strong>! Who should '+({racer:'pilot our ship',farm:'tend our farm',platform:'hop across these islands',puzzle:'clear the board',survival:'dodge the meteors',rpg:'lead our quest'}[kind])+'?'
    hint='Or try a robot, slime, bunny...'
    options(prioritise(hero,['cat','dino','ghost']),'hero')
  }else if(day===3){
    dialogue='<em>'+nameOf(hero)+'</em> is in! Pick a theme. <strong>'+nameOf(themeFor(state.event))+'</strong> earns a jam bonus.'
    hint='Or try a snowy peak, sunset...'
    options(prioritise(zone,[themeFor(state.event),...trends().slice(0,2),'day','city','night'].filter(trained)),'zone')
    showPickerButton('zone')
  }else if(day===4){
    dialogue='<strong>'+nameOf(zone)+'</strong> has <em>'+market(kind,zone,state.event).factor.toFixed(2)+'x</em> appeal. Pick a power for '+nameOf(hero)+'.'
    hint='Or prompt me to add an ability...'
    options(prioritise(state.wish,powers[kind]),'wish')
  }else if(day===5){
    dialogue='First build ready! '+({farm:'Harvest crops',puzzle:'Clear groups',survival:'Avoid meteors',rpg:'Win duels'}[kind]||'Collect '+nameOf(item))+' for <strong>6 points</strong>. Want to test it?'
    hint='Or edit the build, e.g. “swap to gems”'
    const tweak=changes=>{
      state={...state,...changes}
      remember();render()
      audio.play('tap')
    }
    const layout=(state.layout+1)%5
    const nextItem=loot[(loot.indexOf(item)+1)%loot.length]
    choices([['play','Playtest',()=>launch(true)],['shuffle','Remix level',()=>tweak({layout})],
      [catalog[nextItem][0],'Swap loot',()=>tweak({item:nextItem})]])
  }else if(day===6){
    const feedback=test.score>=test.target?'You beat the test!':test.hits?'Those meteors hurt.':'Let’s make it easier!'
    dialogue='<em>'+test.score+' / '+test.target+' points.</em> '+feedback+' Pick one more upgrade.'
    const upgrades=powers[kind].filter(k=>!perks.includes(k)).concat('gold')
    hint='Bonus Loot doubles every third pickup.'
    options(prioritise(test.score>=test.target?'gold':test.hits&&upgrades.includes('shield')?'shield':upgrades[0],upgrades),'wish')
  }else if(day===7){
    dialogue='Name your game for <em>'+eventOf(state).name+'</em>! <strong>'+market(kind,zone,state.event).factor.toFixed(2)+'x appeal</strong> over 4 rounds.'
    hint='Name your game...'
    const summary=document.createElement('div')
    summary.className='summary'
    for(const id of [hero,zone,...perks]){
      const cell=document.createElement('span')
      cell.append(icon(catalog[id][0]),nameOf(id))
      summary.append(cell)
    }
    $('actions').replaceChildren(summary)
  }
  const shortHints=['','Or type your idea...','Or type a hero...','Or type a world...','Or type a power...','Try “add hearts”','Or type an upgrade...']
  const resizeHint=()=>{input.placeholder=innerWidth<560?shortHints[day]||hint:hint}
  resizeHint()
  globalThis.onresize=resizeHint
  $('story').innerHTML=dialogue
  preview(state)
}
function celebrate(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const container=document.createElement('div')
  container.id='confetti'
  for(let i=0;i<80;i++){
    const dot=document.createElement('i')
    dot.style.left=(Math.random()*100-4)+'%'
    dot.style.backgroundColor=['#ffdd67','#ff8abb','#69fdd7','#ad8dfd'][i%4]
    dot.style.animationDelay=Math.random()*1.3+'s'
    dot.style.animationDuration=1.5+Math.random()*1.25+'s'
    container.append(dot)
  }
  $('studio').append(container)
  setTimeout(()=>container.remove(),4200)
}
function savedHTML(build=state){
  const config=JSON.stringify(baseGame(build)).replaceAll('<','\\u003c')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My Prompt Jam game</title><style>${document.querySelector('style').textContent}</style>
    <body><main id="arcade"></main><script>
    'use strict'
    ${artKit}
    ${soundKit}
    ${bindFullscreen}
    ${cartridge}
    ${playArcade}
    const build=${config}
    document.title=build.title
    playArcade(document.getElementById('arcade'),build,false,artKit(),soundKit())
    <\/script></body></html>`
}
function saveGame(build){
  const url=URL.createObjectURL(new Blob([savedHTML(build)],{type:'text/html'}))
  const link=document.createElement('a')
  link.download=(build.title.replace(/[^\w -]/g,'').trim()||'My Game')+'.html'
  link.href=url
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),20000)
  $('jamFeedback').hidden=false
  $('jamFeedback').textContent='HTML export requested. Open the file in a computer browser.'
  audio.play('happy')
}
$('exportGame').prepend(icon('download'))
$('dismissSave').onclick=()=>$('saveMenu').close()
$('studioInstall').onclick=()=>{
  $('saveMenu').close()
  $('help').click()
  $('installBox').scrollIntoView({block:'center'})
}
$('openExport').onclick=()=>{
  $('guide').close()
  $('openError').hidden=true
  $('importMenu').showModal()
}
$('cancelImport').onclick=()=>$('importMenu').close()
$('chooseFile').onclick=()=>$('gameFile').click()
$('gameFile').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try{
    const url=file.size<=512*1024&&exportURL(await file.text())
    if(url){location.assign(url.href);return}
  }catch{ /* The picker can lose access to a file. */ }
  $('openError').textContent='Choose an HTML game exported from Prompt Jam.'
  $('openError').hidden=false
}
globalThis.addEventListener('keydown',e=>{
  if(showing||document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  if(planning||inspecting){
    if(!$('pager').hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
      e.preventDefault()
      $(e.key==='ArrowRight'?'nextPage':'prevPage').click()
    }
    if(e.key==='Escape'&&inspecting)goBack()
    if(e.key.toLowerCase()==='m')$('sound').click()
    if(e.key==='?')$('help').click()
    return
  }
  if(e.target===$('idea')){
    if(e.key==='Escape')e.target.blur()
    return
  }
  if(state.day===8&&$('rankToggle').offsetWidth&&$('rankToggle').getAttribute('aria-expanded')==='true'){
    if(e.key==='Escape')$('rankToggle').click()
    return
  }
  if(state.day===8&&/^[123]$/.test(e.key)){
    $('strategies').children[Number(e.key)-1]?.click()
    return
  }
  if(e.key==='Enter'&&state.day===8&&e.target.tagName!=='BUTTON'&&state.cup.rounds.length<stages.length){
    e.preventDefault()
    $('proceed').click()
    return
  }
  if(e.key==='Escape'&&!document.fullscreenElement)goBack()
  else if(e.key==='?'||e.key.toLowerCase()==='h')$('help').click()
  else if(e.key.toLowerCase()==='m')$('sound').click()
  else if(/^[123]$/.test(e.key))$('actions').querySelectorAll('button')[Number(e.key)-1]?.click()
  else if(e.key==='Enter'&&state.day===7&&e.target.tagName!=='BUTTON')$('prompt').requestSubmit()
})
function startStudio(){
  try{
    const saved=JSON.parse(localStorage.getItem(SAVE))
    if(saved&&saved.historyStack.length===saved.state.day-1&&saved.state.day<=8){
      state=saved.state;historyStack=saved.historyStack
      career={...makeCareer(),...saved.career}
      planning=saved.planning??(state.day===1)
      if(!planning){
        state.event??=0
        historyStack.forEach(s=>s.event??=0)
      }
      if(state.day===8&&!state.cup){
        const previous={...state,cup:enterCup(state),updates:[]}
        state=completeRound(previous,state.final)
        remember()
      }
    }
  }catch{ /* Local storage is optional. */ }
  render()
}
const pageURL=new URL(location.href)
const release=readGameURL(pageURL)
setupApp(release)
if(release){
  showing=true
  $('studio').hidden=true
  playArcade($('arcade'),release,false,kit,audio)
  const back=document.createElement('button')
  back.id='toStudio'
  back.textContent='Back to Prompt Jam'
  back.onclick=()=>location.assign(location.pathname)
  $('arcade').querySelector('.cabinet').append($('installBox'),back)
}else{
  startStudio()
  if(pageURL.searchParams.has('play')||pageURL.searchParams.has('open')){
    $('importMenu').showModal()
    if(pageURL.searchParams.has('play')){
      $('openError').textContent='This game link is incomplete. Copy it again or open a saved file.'
      $('openError').hidden=false
    }
    // Keep the import link intact when an in-app browser hands it off to Safari.
    $('importMenu').addEventListener('close',()=>history.replaceState(null,'',location.pathname),{once:true})
  }
}
