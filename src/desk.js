const sections=[['Jams','cup'],['Market','star'],['Lab','bot'],['Studio','city'],['Library','play']]
let marketKind='platform'
function node(tag,cls='',text=''){
  const el=document.createElement(tag)
  el.className=cls
  if(text!=='')el.textContent=text
  return el
}
const box=(cls,...children)=>{
  const div=node('div',cls)
  div.append(...children)
  return div
}
function button(label,run,cls='deskButton',sprite){
  const b=node('button','frame '+cls)
  if(sprite)b.append(icon(sprite))
  b.append(label)
  b.onclick=run
  return b
}
function drawRoom(){
  const c=$('decor').getContext('2d')
  c.clearRect(0,0,540,240)
  const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  const frame=(x,y,w,h)=>{
    rect(x-1,y-1,w+2,h+2,'#170f2b')
    rect(x,y,w,h,'#9871ac')
    rect(x+1,y+1,w-2,h-2,'#33254d')
  }
  if(level()||hasGear('sign')){
    const glow=level()===2?'#ffcd56':'#6affef'
    for(const x of [190,343]){
      rect(x,82,2,39,glow)
      for(let j=0;j<4;j++)rect(x,82+10*j,2,2,'#444171')
    }
    rect(205,147,122,1,glow)
    if(hasGear('sign')){
      frame(234,28,66,8)
      for(let i=0;i<20;i++)rect(237+i*3,30,2,4,i%3?'#74ffdb':'#ff79bf')
    }
  }
  if(hasGear('cpu')||hasGear('server')){
    rect(153,154,33,3,'#201535')
    rect(155,146,4,9,'#362451');rect(180,146,4,9,'#362451')
    frame(154,103,30,48)
    for(let i=0;i<2;i++){
      const y=116+i*20
      rect(158,y-9,22,18,'#18172e')
      for(let j=0;j<16;j++)rect(168+Math.round(7*Math.cos(j*.393)),y-1+Math.round(7*Math.sin(j*.393)),2,2,hasGear('server')?'#ff81ec':'#52f0fd')
      kit.draw(c,'sparkle',169,y,10)
    }
  }
  if(level()){
    frame(347,115,25,4)
    kit.draw(c,'cup',359,104,23)
    if(level()===2){
      kit.draw(c,'star',267,20,20)
      for(let x=213;x<=321;x+=18)kit.draw(c,'sparkle',x,25,7)
    }
  }
  if(hasGear('booth')){
    frame(369,58,51,32)
    for(let i=0;i<10;i++)rect(375+i*4,84-(i*7%16),2,1+i*7%16,'#55eac9')
    kit.draw(c,'sound',382,68,11)
  }
  $('balance').replaceChildren(icon('coin'),cash(career.money))
  $('fame').replaceChildren(icon('star'),career.fame+' fame')
}
function panorama(index){
  const canvas=node('canvas','panorama')
  canvas.width=160;canvas.height=48
  const p=canvas.getContext('2d')
  const [top,bottom,glow,far,close,water]=[
    ['#8a3888','#ffac54','#fff995','#b14966','#492654','#ff8073'],
    ['#242171','#9b6bfc','#a2fffe','#5848bb','#252651','#7768f0'],
    ['#321675','#fa48ae','#5dffe7','#833a9f','#21174d','#d657d1'],
    ['#0e305a','#42dfcf','#ffec7c','#2b87ae','#262354','#5a94d6']
  ][index]
  const rect=(x,y,w,h,color)=>{p.fillStyle=color;p.fillRect(x|0,y|0,w,h)}
  const sky=p.createLinearGradient(0,0,0,34)
  sky.addColorStop(0,top);sky.addColorStop(1,bottom)
  rect(0,0,160,40,sky)
  for(let i=0;i<37;i++)rect(i*43%160,i*i*7%26,1,1,'#fffae4aa')
  function orb(x,y,r,color){
    for(let dy=-r;dy<=r;dy++){
      const d=Math.round(Math.sqrt(r*r-dy*dy))
      rect(x-d,y+dy,d*2,1,color)
    }
  }
  orb(80,23,21,'#fff6a922');orb(80,23,17,'#fffbaa22')
  orb(80,23,14,glow)
  if(index===1)orb(86,18,12,'#5240a8')
  for(let i=0;i<8;i++){
    const x=(i*41+8)%153,y=11+i*13%21
    rect(x,y,21,1,'#fff1c150');rect(x+5,y-2,10,2,'#fff1c14e')
  }
  for(let k=0;k<2;k++)for(let i=0;i<82;i++){
    const x=2*i,y=32-Math.abs(x-80)*.14+Math.sin(i*.38)*3+Math.sin(i*.71)*1.8
    if(index===2){
      if(i%3===0){
        const h=Math.floor(y-10+(i*11%13)+k*6)
        rect(x,h,6,36-h,k?close:far)
        rect(x+2,h-3,1,4,close)
        for(let l=h+2;l<34;l+=3)rect(x+2,l,2,1,l%2?glow:bottom)
      }
    }else{
      rect(x,y+k*5,2,16,k?close:far)
      if(i%4===0&&Math.abs(x-80)>32){
        for(let j=0;j<7;j++)rect(x-(j>>1),y-6+j+k*4,1+(j>>1)*2,2,k?close:far)
      }
    }
  }
  rect(0,36,160,12,water)
  for(let i=0;i<68;i++)rect(i*53%160,36+i*7%12,2+i%9,1,i%3?far:glow)
  for(let i=0;i<7;i++)rect(59+i*7%30,36+i*2,19-i,1,glow)
  for(let j=0;j<12;j++){
    rect(0,36+j,16+j*3,1,close);rect(146-j*4,36+j,20+j*4,1,close)
  }
  for(const [x,y] of [[37,12],[113,19],[121,9]])kit.draw(p,'sparkle',x,y,5)
  return canvas
}
const deskPages=new Map()
const compact=matchMedia('(max-width:800px) and (orientation:portrait)')
const shortDesk=matchMedia('(max-height:540px) and (orientation:landscape)')
const pageKey=()=>tab==='Lab'?study:tab
function pageIndex(count){
  const key=pageKey()
  const index=Math.min(deskPages.get(key)||0,count-1)
  deskPages.set(key,index)
  $('pager').hidden=count<=1
  $('pageCount').textContent=(index+1)+' / '+count
  for(const [id,delta] of [['prevPage',-1],['nextPage',1]]){
    const target=index+delta
    $(id).disabled=target<0||target>=count
    $(id).onclick=()=>{
      deskPages.set(key,target)
      notice=''
      renderDesk()
      audio.play('tap')
      if($(id).disabled)$(delta===1?'prevPage':'nextPage').focus({preventScroll:true})
    }
  }
  return index
}
function pageLists(main){
  const size=compact.matches||shortDesk.matches?2:4
  const pages=[]
  for(const list of main.querySelectorAll('.offers,.trends')){
    const rows=[...list.children]
    const heading=list.previousElementSibling?.tagName==='H3'?list.previousElementSibling:null
    for(let i=0;i<rows.length;i+=size)pages.push({list,heading,rows:rows.slice(i,i+size)})
    list.hidden=true
    if(heading)heading.hidden=true
  }
  const extras=main.querySelector('.advice')
  if(extras){pages.push({list:extras});extras.hidden=true}
  if(!pages.length)return
  const {list,heading,rows}=pages[pageIndex(pages.length)]
  list.hidden=false
  if(rows)list.replaceChildren(...rows)
  if(heading)heading.hidden=false
}
for(const query of [compact,shortDesk])query.addEventListener('change',()=>{
  if(!$('desk').hidden)renderDesk()
})
function changeTab(next){
  tab=next;notice=''
  if(tab==='Lab'&&career.grant)study=lesson(career.grant)[1]
  audio.play('tap')
  renderDesk()
  $('deskBody').scrollTop=0
}
function updateDesk(text){
  notice=text
  remember();drawRoom();renderDesk();audio.play('happy')
}
function renderDesk(){
  const main=$('workspace')
  const active=!planning
  $('desk').dataset.tab=tab
  if(!$('tabs').childElementCount){
    for(const [key,sprite] of sections)$('tabs').append(button(key,()=>changeTab(key),'tab',sprite))
  }
  for(const [i,b] of [...$('tabs').children].entries())b.setAttribute('aria-pressed',String(tab===sections[i][0]))
  $('pager').hidden=true
  $('deskBody').scrollTop=0
  const titles={Jams:active?'Current jam':'Choose a jam',Market:'Market trends',Lab:'Train Byte',Studio:studioName(),Library:'Game library'}
  const title=node('h2','',titles[tab])
  const meta=node('span','meta',active?eventOf(state).name:'Season '+season()+'  /  '+daysLeft()+' prep day'+(daysLeft()===1?'':'s'))
  $('deskHead').replaceChildren(title,meta)
  $('bulletin').hidden=!notice
  $('bulletin').textContent=notice
  main.replaceChildren()
  ;({Jams:jamDesk,Market:marketDesk,Lab:labDesk,Studio:studioDesk,Library:libraryDesk})[tab](main)
  pageLists(main)
}
let officeDraft=''
$('office').onclick=()=>{
  if(!inspecting)officeDraft=$('idea').value
  inspecting=!inspecting
  if(inspecting){tab=state.receipt?'Library':'Market';marketKind=state.kind;notice=''}
  render()
  if(!inspecting&&state.day<8)$('idea').value=officeDraft
}
function tip(text){
  return box('coach',icon('face'),node('span','',text))
}
function jamDesk(main){
  if(!planning){
    main.append(tip('Your jam is saved. Training opens again between jams.'),
      button('Return to '+eventOf(state).name,()=>goBack(),'deskButton gold'))
    return
  }
  const parent=sourceGame()
  if(parent){
    main.append(box('line',node('strong','','Sequel to '+parent.build.title+'  /  +15 fans per round'),
      button('Cancel sequel',()=>{career.sequel=0;updateDesk('')})))
  }
  const grid=box('jamList')
  circuits.forEach((event,i)=>{
    const locked=career.fame<event.fame
    if(i===3&&career.fame<45)return
    const theme=themeFor(i)
    const card=button('',()=>beginJam(i),'eventCard')
    const copy=box('eventCopy',node('b','',event.name),
      node('span','',nameOf(theme)+(trained(theme)?' +22%':' / Lab')),node('small','',cash(event.purse)+' base  /  '+['Easy','Normal','Hard','Elite'][i]))
    const action=box('join',locked?icon('lock'):icon('play'),locked?event.fame+' fame':'Join jam')
    card.disabled=locked
    card.append(panorama(i),copy,action)
    grid.append(card)
  })
  main.append(grid)
  const hit=career.games.reduce((best,g)=>!best||g.fans>best.fans?g:best,null)
  const best=knowsMarket()?bestPitch(0):null
  const advice=knowsMarket()?'Try '+nameOf(best.zone)+' + '+nameOf(best.kind)+' at Sunset Jam for '+best.factor.toFixed(2)+'x appeal.':
    'I’m Byte! Train me in the Lab or join a free jam. Every finish pays!'
  const memory=hit?'“'+hit.build.title+'” drew '+hit.fans+' fans. ':''
  const grant=lesson(career.grant)
  const counsel=grant?'I found a $75 grant for '+grant[3]+' in the Lab. Use it this season!':advice
  main.append(tip((hit&&career.games.length>=2?memory:'')+counsel))
  if(equipped()||career.ads||career.sponsor)main.append(node('p','loadout',[equipped(),career.ads?'Ads on':'',career.sponsor?contracts[career.sponsor][0]:''].filter(Boolean).join('  /  ')))
}
function selector(labels,selected,change){
  return box('selector',...labels.map(label=>{
    const b=button(label,()=>change(label),'chip')
    b.setAttribute('aria-pressed',String(selected===label))
    return b
  }))
}
function marketDesk(main){
  const list=genres.filter(trained)
  const event=planning||state.receipt?null:state.event
  const [hot,rising]=trends()
  main.append(tip(nameOf(hot)+' is hot (+35%). '+nameOf(rising)+' is rising (+20%).'+
    (canPredict()?' Next up is '+nameOf(trends(season()+1)[0])+'.':' Train Forecast to see next season.')))
  main.append(selector(list.map(nameOf),nameOf(marketKind),label=>{
    marketKind=list.find(id=>nameOf(id)===label);deskPages.delete(tab);renderDesk()
  }))
  const rows=box('trends')
  const sorted=zones.map(zone=>({zone,...market(marketKind,zone,event)})).sort((a,b)=>b.factor-a.factor)
  for(const m of sorted){
    const row=box('trend',icon(catalog[m.zone][0]),box('details',
      node('b','',nameOf(m.zone)+(trained(m.zone)?'':'  /  Lab')),node('small','',forecast(marketKind,m.zone,event))),
      node('strong',m.factor<1?'tired':'',m.factor.toFixed(2)+'x'))
    rows.append(row)
  }
  main.append(rows)
  if(!knowsMarket())return
  const advice=box('advice')
  main.append(advice)
  if(career.games.length>=6){
    const games=career.games.filter(g=>g.build.kind===marketKind).slice(-5)
    if(games.length)advice.append(tip('I remember '+games.reduce((sum,g)=>sum+g.goals,0)+' goals met in your last '+(games.length*4)+' '+nameOf(marketKind)+' demos. I use that record when choosing a pitch.'))
  }
  for(const [i,e] of circuits.entries()){
    if(e.fame>career.fame)continue
    const pick=bestPitch(i)
    advice.append(node('p','loadout',e.name+'  /  '+nameOf(pick.kind)+' + '+nameOf(pick.zone)+'  /  '+pick.factor.toFixed(2)+'x'))
  }
}
function offer(sprite,title,description,label,run,disabled,selected=false){
  const choice=button(label,run,'deskButton'+(selected?' equipped':''))
  choice.disabled=disabled
  return box('offer',icon(sprite),box('details',node('b','',title),node('small','',description)),choice)
}
function labDesk(main){
  main.append(selector(['Themes','Genres','Mechanics','Art','Byte'],study,s=>{study=s;notice='';renderDesk()}))
  if(!notice&&!shortDesk.matches&&innerHeight>=710)main.append(tip(planning?'Byte Lv. '+byteLevel()+'  /  Training spends prep days instantly. Unlocks last forever.':'Training resumes after the final. Your loadout is fixed for this jam.'))
  const list=box('offers')
  for(const entry of lessons.filter(x=>x[1]===study)){
    const [id,group,sprite,title,,days,desc]=entry
    const slot=lessonSlot(group)
    const owned=trained(id)||(id==='scout'&&knowsMarket())||(id==='forecast'&&canPredict())
    const on=slot&&career[slot]===id
    const label=owned?(slot?(on?'Equipped':'Equip'):'Learned'):cash(price(entry))+' / '+days+'d'
    const disabled=!planning||(owned?!slot:career.money<price(entry)||daysLeft()<days)
    const row=offer(sprite,title,(career.grant===id?'$75 grant applied! ':'')+desc,label,()=>{
      if(owned&&slot){
        career[slot]=on?'':id
        updateDesk(title+(on?' removed.':' equipped.'))
      }else if(train(id))updateDesk(title+(slot?' learned and equipped!':' unlocked!')+'  '+daysLeft()+' prep days left.')
    },disabled,on)
    row.lastChild.dataset.lesson=id
    list.append(row)
  }
  main.append(list)
  if(study==='Genres'){
    if(level()===2){
      main.append(node('h3','','Mastery  /  +4% per level'))
      const ranks=box('offers')
      for(const kind of genres.filter(trained)){
        const rank=mastery(kind)
        const cost=tuition(kind)
        ranks.append(offer(catalog[kind][0],nameOf(kind),'Lv. '+rank+'  /  +'+4*rank+'% appeal',
          rank===5?'Max':cash(cost)+' / 2d',()=>{
            if(specialize(kind))updateDesk(nameOf(kind)+' mastery reached Lv. '+mastery(kind)+'!')
          },!planning||daysLeft()<2||career.money<cost||rank===5))
      }
      main.append(ranks)
    }else main.append(node('p','loadout','Genre mastery unlocks at 160 fame.'))
  }

}
function studioDesk(main){
  const sold=career.games.reduce((a,g)=>a+g.money,0)
  if(!notice)main.append(tip('Byte Lv. '+byteLevel()+'  /  '+career.games.length+(career.games.length===1?' release':' releases')+'  /  '+cash(sold)+' lifetime revenue. '+
    (level()===2?'You’re on the world stage!':'Next studio at '+(level()?160:45)+' fame.')))
  const list=box('offers')
  list.append(offer('sound','Ad campaign','+'+(hasGear('booth')?60:30)+' fans each round for one season.',career.ads?'Booked':'$95',()=>{
    if(planning&&!career.ads&&career.money>=95){
      career.money-=95;career.ads=true;updateDesk('Ad campaign booked for your next jam.')
    }
  },!planning||career.ads||career.money<95))
  for(const [id,sprite,name,cost,desc] of hardware){
    list.append(offer(sprite,name,desc,hasGear(id)?'Owned':cash(cost),()=>{
      if(buyGear(id))updateDesk(name+' installed!')
    },!planning||hasGear(id)||career.money<cost))
  }
  main.append(list,node('h3','','Sponsors'))
  const sponsors=box('offers')
  contracts.forEach(([name,gate,desc],i)=>{
    const locked=career.fame<gate
    sponsors.append(offer('star',name,desc,locked?gate+' fame':i===career.sponsor?'Selected':'Sign',()=>{
      career.sponsor=i;updateDesk('Sponsor choice saved.')
    },locked||!planning||career.sponsor===i,career.sponsor===i))
  })
  main.append(sponsors)
}
function libraryDesk(main){
  if(!career.games.length){
    main.append(tip('Finish your first four-round jam to keep your game here. You can play it, share it or start a sequel.'))
    return
  }
  main.append(node('p','loadout',career.games.length+(career.games.length===1?' release':' releases')+'  /  '+cash(career.games.reduce((sum,g)=>sum+g.money,0))+' lifetime revenue'))
  const list=box('releases')
  const size=compact.matches||shortDesk.matches?1:2
  const end=career.games.length-pageIndex(Math.ceil(career.games.length/size))*size
  for(let i=end-1;i>=Math.max(0,end-size);i--){
    const game=career.games[i]
    const b=game.build
    const preview=node('canvas','cartridge')
    preview.width=320;preview.height=200
    cartridge(preview,b,false,kit,audio).paint(true,1)
    const details=box('details',node('b','',b.title),node('small','',circuits[game.event].name+' #'+game.rank+'  /  '+nameOf(game.theme)+' + '+nameOf(b.kind)),
      node('strong','',game.fans+' fans  /  '+cash(game.money)+'  /  +'+game.fame+' fame'))
    const review=node('p','review',game.stars+'/5  “'+game.review+'”')
    if(game.parent)details.append(node('small','','Sequel to '+career.games[game.parent-1].build.title))
    const actions=box('libraryActions',button('Play',()=>playFromLibrary(b),'deskButton gold'),
      button('Save',()=>openSaveMenu(b)))
    if(planning||state.receipt)actions.append(button('Sequel',()=>{
      career.sequel=i+1
      restart()
    }))
    list.append(box('record',preview,details,review,actions))
  }
  main.append(list)
}
function playFromLibrary(build){
  showing=true
  $('studio').hidden=true
  const leave=()=>{showing=false;$('studio').hidden=false;updateAudio()}
  playArcade($('arcade'),build,false,kit,audio,leave,leave)
}
function renderPayout(){
  const area=$('payout')
  const {pitch,practice}=state.cup
  const result=career.games[state.receipt-1]
  area.replaceChildren()
  if(practice)area.append(node('em','','Practice  /  No career rewards'))
  else if(result){
    area.append(node('strong','',cash(result.money)+' earned  /  +'+result.fame+' fame'),
      node('div','',result.stars+'/5  “'+result.review+'”'))
    if(result.sponsor)area.append(node('em','',result.sponsor))
    if(result.unlocks.length)area.append(node('div','unlocks','Unlocked '+result.unlocks.join(' + ')))
  }else if(pitch){
    area.append(node('strong','',nameOf(pitch.theme)+'  /  '+pitch.factor.toFixed(2)+'x appeal'),
      node('div','',pitch.reason))
    const extra=pitch.ads+pitch.studio+pitch.sequel
    if(extra)area.append(node('em','','+'+extra+' fans each round from boosts'))
  }
  area.hidden=!area.childNodes.length
}
function showPickerButton(field){
  const theme=field==='zone'
  const list=(theme?zones:genres).filter(trained)
  $('options').textContent=theme?'All themes':'All genres'
  $('options').hidden=list.length<=3
  $('options').onclick=()=>{
    $('pickTitle').textContent=theme?'Choose a theme':'Choose a genre'
    $('pickHint').textContent=theme?'Appeal includes the jam bonus.':'Train Byte in the Lab to learn more genres.'
    $('pickList').replaceChildren(...list.map(id=>{
      const changes=theme?{zone:id}:parse(state,nameOf(id))
      return button(nameOf(id)+(theme?'  '+market(state.kind,id,state.event).factor.toFixed(2)+'x':''),()=>{
        $('picker').close();next(changes)
      },'deskButton',catalog[id][0])
    }))
    $('picker').showModal()
  }
}
$('pickCancel').onclick=()=>$('picker').close()
