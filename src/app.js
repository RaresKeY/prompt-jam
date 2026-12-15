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

function setupApp(){
  const install=$('install')
  const note=$('installNote')
  const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone
  if(location.protocol==='file:'){
    note.textContent='Open the hosted game to install the app.'
    return
  }
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>{
      navigator.serviceWorker.ready.then(()=>{$('offline').textContent='Ready offline'})
    }).catch(()=>{$('offline').textContent='Offline storage unavailable'})
  }
  const done=()=>{
    install.hidden=true
    note.textContent='Prompt Jam is installed.'
  }
  if(installed){done();return}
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
