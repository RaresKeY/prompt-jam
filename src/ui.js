const $ = id=>document.getElementById(id)
const kit=artKit()
function icon(id,className=''){
  const img=kit.get(id), c=document.createElement('canvas')
  c.width=img.width; c.height=img.height
  c.className=className
  c.setAttribute('aria-hidden','true')
  c.getContext('2d').drawImage(img,0,0)
  return c
}

function drawLogo(){
  const patterns=[
    ["########.","#########","###...###","###...###","#########","########.","###......","###......","###......","###......"],
    ["##.###","######","####..","###...","###...","###...","###..."],
    [".######.","########","###..###","###..###","###..###","########",".######."],
    ["#####.###..","##########.","###.###.###","###.###.###","###.###.###","###.###.###","###.###.###"],
    ["#######.","########","###..###","###..###","###..###","########","#######.","###.....","###.....","###....."],
    ["..###..","..###..","#######","#######","..###..","..###..","..###..","..#####","...####"],
    ["...######","...######","......###","......###","......###","......###","###...###","###...###","#########",".#######."],
    [".######.","########",".....###",".#######","###..###","########",".#######"],
    ["#####.###..","##########.","###.###.###","###.###.###","###.###.###","###.###.###","###.###.###"]
  ]
  const logo=$('logo'), pen=logo.getContext('2d')
  const marks=[]
  let x=9
  patterns.forEach((rows,k)=>{
    if(k===6)x+=4
    rows.forEach((r,j)=>{
      const y=j+([0,6].includes(k)?5:k===5?6:8)
      for(let i=0;i<r.length;i++) if(r[i]==='#')marks.push([x+i+Math.floor((16-y)/5),y,k])
    })
    x+=rows[0].length+2
  })
  logo.width=x+12;logo.height=22
  function fill(color,w,offset){
    pen.fillStyle=color
    marks.forEach(([u,v])=>pen.fillRect(u-w,v-w+offset,2*w+1,2*w+1))
  }
  fill('#1d0f32',2,2);fill('#1d0f32',2,0);fill('#8b4562',1,1);fill('#231133',1,0)
  marks.forEach(([u,v,k])=>{
    pen.fillStyle=k<6?(v<12?'#fff9e6':v<14?'#ffecd3':'#ffb093'):(v<11?'#ffe767':v<14?'#ffc448':'#ff9142')
    pen.fillRect(u,v,1,1)
  })
  for(const [u,v,w] of [[4,7,9],[x+5,10,11],[x+1,3,5],[x-3,18,4],[5,15,4]]){
    kit.draw(pen,'sparkle',u,v,w)
  }
}
function resizeRoom(){
  const area=$('room').getBoundingClientRect()
  const w=Math.max(area.width,area.height*2.15)
  const h=Math.min(w/2.25,area.height*1.20)
  $('scene').style.width=w+'px'
  $('scene').style.height=Math.max(h,area.height*1.07,w/3.15)+'px'
}
new ResizeObserver(resizeRoom).observe($('room'))
resizeRoom()
drawLogo()
bindFullscreen($('fullscreen'),kit)
$('trophy').append(icon('cup'))
$('fanIcon').append(icon('heart'))
for(const [id,sprite] of Object.entries({byte:'face',calendar:'calendar',help:'help',back:'prev',arrow:'arrow',terminal:'terminal'})){
  $(id).append(icon(sprite))
}
for(let i=0;i<29;i++){
  const m=document.createElement('i')
  m.style.left=(i%2?7+(i*7.7)%27:65+(i*11.7)%34)+'%'
  m.style.top=25+(i*41)%63+'%'
  m.style.animationDelay=(i*1.45-48)+'s'
  $('motes').append(m)
}
$('pet').onclick=()=>{
  const heart=icon('heart')
  $('pet').replaceChildren(heart)
  setTimeout(()=>heart.remove(),1120)
  audio.play('cat')
}
const audio=soundKit()
function updateAudio(){
  $('sound').replaceChildren(icon(audio.on?'sound':'mute'))
  $('sound').title=audio.on?'Mute sound':'Enable sound'
  $('sound').setAttribute('aria-label',$('sound').title)
}
updateAudio()
$('sound').onclick=()=>{audio.mute();updateAudio()}
$('help').onclick=()=>{
  audio.play('tap')
  $('reset').hidden=state.day===1
  $('reset').textContent='Restart jam'
  $('guide').showModal()
  $('guide').scrollTop=0
}
$('resetCareer').onclick=()=>{
  $('resetError').hidden=true
  $('careerConfirm').showModal()
}
$('cancelCareer').onclick=()=>$('careerConfirm').close()
$('eraseCareer').onclick=()=>{
  if(!$('careerConfirm').open)return
  try{localStorage.removeItem(SAVE)}catch{
    $('resetError').hidden=false
    return
  }
  $('careerConfirm').close()
  $('guide').close()
  career=makeCareer()
  study='Themes';marketKind='platform'
  restart()
  $('idea').value=''
}
$('close').onclick=()=>$('guide').close()
$('reset').onclick=()=>{
  if ($('reset').textContent==='Restart jam') {$('reset').textContent='Confirm reset';return}
  $('guide').close()
  restart()
}
function soundKit(){
  let ctx,on=true
  try {on=localStorage.getItem('jamSound')!=='no'} catch {on=true}
  const tunes={tap:[440,660],type:[392,523,659],happy:[392,523,659,784,1047],cat:[660,880,785],collect:[880,1320],jump:[330,495],hit:[185,123],plant:[280,350],water:[659,587],go:[330,440,660]}
  function play(event){
    if (!on||!globalThis.AudioContext) return
    try {
      if(!ctx)ctx=new AudioContext()
      if(ctx.state==='suspended')ctx.resume()
      tunes[event].forEach((freq,i)=>{
        const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+i*(event==='happy'?.115:.06)
        osc.frequency.value=freq
        osc.type='triangle'
        gain.gain.setValueAtTime(0,t)
        gain.gain.linearRampToValueAtTime(.072,t+.009)
        gain.gain.exponentialRampToValueAtTime(.0001,t+.21)
        osc.connect(gain);gain.connect(ctx.destination)
        osc.start(t);osc.stop(t+.22)
      })
    }catch{ctx=null}
  }
  return {play,get on(){return on},mute(){
    on=!on
    try{localStorage.setItem('jamSound',on?'yes':'no')}catch{ /* Storage can be disabled for local files. */ }
    play('tap')
  }}
}
