const prefix='prompt-jam:'+self.registration.scope+':'
const cacheName=prefix+'97e06a037f56553c'
const files=["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png", "maskable-512.png"]
const url=path=>new URL(path,self.registration.scope).href
const home=url('index.html')

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    await cache.addAll(files.map(path=>new Request(url(path),{cache:'reload'})))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const path=new URL(request.url)
  path.search=''
  path.hash=''
  const key=path.href===url('./')?home:path.href
  if(!files.some(file=>url(file)===key))return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    if(request.mode==='navigate'){
      try{
        const response=await fetch(request,{cache:'no-cache'})
        if(response.ok)return response
      }catch{ /* The installed build is playable offline. */ }
    }
    return await cache.match(key)||fetch(request)
  })())
})
