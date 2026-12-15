function bindFullscreen(button,kit,signal){
  const root=document.documentElement
  const enabled=document.fullscreenEnabled??document.webkitFullscreenEnabled
  const current=()=>document.fullscreenElement||document.webkitFullscreenElement
  function sync(){
    const full=!!current()
    const img=kit.get(full?'shrink':'expand')
    const pic=document.createElement('canvas')
    pic.width=img.width;pic.height=img.height
    pic.getContext('2d').drawImage(img,0,0)
    button.replaceChildren(pic)
    button.title=full?'Exit fullscreen (F)':'Enter fullscreen (F)'
    button.setAttribute('aria-label',button.title)
    button.setAttribute('aria-pressed',String(full))
  }
  if(!enabled){button.hidden=true;return}
  button.onclick=async()=>{
    try{
      if(current())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
      else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
    }catch{
      const notice=document.createElement('div')
      notice.className='fullscreen-notice'
      notice.setAttribute('role','status')
      notice.textContent='Fullscreen is unavailable in this browser window.'
      document.body.append(notice)
      setTimeout(()=>notice.remove(),3300)
    }
  }
  const opts=signal?{signal}:{}
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,sync,opts)
  document.addEventListener('keydown',e=>{
    if(e.code==='KeyF'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&button.offsetWidth&&
       !e.target.isContentEditable&&e.target.tagName!=='INPUT'&&!document.querySelector('dialog[open]')){
      e.preventDefault()
      button.click()
    }
  },opts)
  sync()
}

const onIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const standalone=matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
const hosted=location.protocol!=='file:'
const safariSteps='In Safari, tap Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add.'

// Version 1 links use stable option numbers. Only the fragment contains free text.
const genres=['platform','racer','farm','puzzle','survival','rpg']
const engines=['','combo','craft','procedural']
const effects=['','weather','particles','aurora']
function gameURL(build){
  const {kind,hero,zone,item,layout,perks,updates=[],title}=build
  if(typeof title!=='string'||!title.trim()||title.length>24||!Number.isInteger(layout)||layout<0||layout>4||
     !genres.includes(kind)||!Array.isArray(perks)||perks.length!==2||!Array.isArray(updates))return null
  const skills=powers[kind].concat('gold')
  const digits=[1,genres.indexOf(kind),heroes.indexOf(hero),zones.indexOf(zone),loot.indexOf(item),
    layout,...perks.map(p=>skills.indexOf(p)),...updates.map((p,i)=>patches[i]?.findIndex(x=>x[0]===p)??-1)]
  if(build.art||build.mechanic||genres.indexOf(kind)>2||zones.indexOf(zone)>4){
    digits[0]=2
    digits.splice(8,0,engines.indexOf(build.mechanic||''),effects.indexOf(build.art||''))
  }
  const url=new URL(location.pathname,location.href)
  url.searchParams.set('play',digits.join(''))
  url.hash=encodeURIComponent(title)
  return readGameURL(url)?url:null
}
function readGameURL(url){
  const code=url.searchParams.get('play')
  const v2=/^2[0-5][0-5][0-8][0-4][0-4][0-2][0-3][0-3][0-3][0-2]{0,3}$/.test(code)
  if((!v2&&!/^1[0-2][0-5][0-4][0-4][0-4][0-2][0-3][0-2]{0,3}$/.test(code))||code[6]===code[7])return null
  const [,genre,hero,zone,item,layout,a,b,...ids]=Array.from(code,Number)
  const kind=genres[genre],skills=powers[kind].concat('gold')
  const extra=v2?{mechanic:engines[ids.shift()],art:effects[ids.shift()]}:{}
  const build={...extra,kind,hero:heroes[hero],zone:zones[zone],item:loot[item],layout,
    perks:[skills[a],skills[b]],updates:ids.map((n,i)=>patches[i][n][0])}
  try{build.title=url.hash?decodeURIComponent(url.hash.slice(1)):makeName(build)}catch{return null}
  return build.title.trim()&&build.title.length<=24?build:null
}
function exportURL(text){
  // Read only the JSON literal from an exported cartridge, never its scripts or markup.
  const data=text.match(/\n\s*const build=(\{[^\n]*\})\s+document\.title=build\.title/)
  if(!data)return null
  try{return gameURL(JSON.parse(data[1]))}catch{return null}
}
function openSaveMenu(build=state){
  const url=gameURL(build)
  $('exportGame').onclick=()=>{$('saveMenu').close();saveGame(build)}
  $('saveHero').replaceChildren(icon(build.hero))
  $('saveTitle').textContent=build.title
  $('saveVersion').textContent='v1.'+build.updates.length+'  /  '+nameOf(build.kind)
  $('manualCopy').hidden=$('copyStatus').hidden=true
  $('gameLinks').hidden=!hosted||!url
  $('studioInstall').hidden=!hosted||standalone
  $('saveHint').textContent=onIOS?
    'Open the game page in Safari, then tap Share → Add to Home Screen. In another app? Copy the link into Safari.':
    'Open this version on its own page, then use your browser’s install menu. On iPhone, copy the link into Safari.'
  $('openGame').onclick=()=>location.assign(url.href)
  $('copyGame').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(url.href)
      $('copyStatus').textContent='Game link copied!'
    }catch{
      const input=$('manualCopy')
      input.value=url.href
      input.hidden=false
      input.focus()
      input.select()
      $('copyStatus').textContent='Copy the selected link.'
    }
    $('copyStatus').hidden=false
  }
  $('saveMenu').showModal()
}
function setupApp(build){
  const install=$('install')
  const note=$('installNote')
  const appName=build?build.title:'Prompt Jam'
  if(build){
    document.title=appName
    document.querySelector('[name="apple-mobile-web-app-title"]').content=appName
    const manifest=/*APP_MANIFEST*/{}
    const url=gameURL(build)
    manifest.name=manifest.short_name=appName
    manifest.start_url=url.href
    url.hash=''
    manifest.id=url.href
    manifest.scope=new URL('./',url).href
    manifest.description='Play '+appName+' from Prompt Jam.'
    for(const icon of manifest.icons)icon.src=new URL(icon.src,url).href
    $('manifest').href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify(manifest))
    $('installTitle').textContent='Add to Home Screen'
  }else $('manifest').href='./manifest.webmanifest'
  if(!hosted){
    note.textContent='Open the hosted game to install the app.'
    return
  }
  note.textContent=onIOS?safariSteps:'Choose Install or Add to Home Screen in your browser menu. On iPhone, use Share in Safari.'
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>{
      navigator.serviceWorker.ready.then(()=>{$('offline').textContent='Ready offline'})
    }).catch(()=>{$('offline').textContent='Offline storage unavailable'})
  }
  const done=()=>{
    install.hidden=true
    note.textContent=appName+' is installed.'
    if(build)$('installBox').hidden=true
  }
  if(standalone){done();return}
  globalThis.addEventListener('appinstalled',done)
  globalThis.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault()
    install.hidden=false
    install.onclick=async()=>{
      install.hidden=true
      try{
        await event.prompt()
        if((await event.userChoice).outcome==='accepted')done()
      }catch{ /* The browser menu remains available. */ }
    }
  })
}
