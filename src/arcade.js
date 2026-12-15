function cartridge(canvas, build, trial, kit, audio) {
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingEnabled=false
  const {kind,hero,zone,item,perks,mechanic,art}=build
  const remix=mechanic==='procedural'
  const roll=max=>Math.floor(Math.random()*max)
  const layout=remix?roll(5):build.layout||0
  const puzzle=kind==='puzzle',dodge=kind==='survival',quest=kind==='rpg'
  const perk=id=>perks.includes(id)
  const patch=id=>build.updates?.includes(id)
  const turbo=patch('turbo')?1.25:1
  const growTime=(perk('speed')?1.2:3.3)*(patch('turbo')?.7:1)
  const farm=kind==='farm', sky=kind==='racer'
  const color={
    cyber:['#160d4c','#be357f','#6ffff0','#ee66c7','#752887','#451d6e','#191637','#65faf2','#24a9b5','#244480','#38257a','#19153b'],
    castle:['#8150c2','#ffddb5','#fff5a2','#f8bebe','#b98ab6','#935696','#433665','#ffdf77','#b57652','#8a4344','#904754','#582d57'],
    reef:['#45d9de','#0d3a80','#adfff4','#71dddb','#2fafa7','#246992','#163569','#fff299','#51d3ba','#218996','#416d8a','#22375f'],
    haunt:['#1c163b','#ab5789','#fd9f42','#6f569f','#5b3878','#453063','#231d47','#befb9d','#4c9e78','#285e5d','#51436d','#241939'],
    day:['#478de6','#affbff','#fff3b1','#fffafa','#9ad7d9','#53bcb9','#378c94','#c1ef57','#67b64c','#346342','#aa624a','#763e42'],
    night:['#302060','#bd6fc1','#fff1bb','#d99fdc','#935fa5','#614984','#39376b','#72dfda','#3d9db3','#424581','#655086','#382d57'],
    city:['#18144b','#ff6586','#ffdb62','#865abe','#593990','#362570','#1d1b53','#ff98d6','#ae56cf','#563f92','#4c3778','#302257'],
    dusk:['#a458b1','#ffbc78','#ffffbd','#ffccb5','#da7e97','#a5537e','#6c4274','#ffcb55','#d98444','#913d46','#a74951','#662e45'],
    ice:['#335fcc','#d6ffff','#e8fafa','#fff','#b7ddf0','#7ca8df','#4c63a7','#fff','#a0e3ff','#548cd2','#6e7abe','#444f9c']
  }[zone]
  const [high,low,light,cloud,far,mid,near,grass,leaf,edge,dirt,shadow]=color
  const W=320,H=200, target=trial?6:(build.goal||12)
  const duration=(trial?20:30)+(perk('clock')?8:0)+(patch('time')?6:0)
  const rect=(x,y,w,h,c)=>{
    ctx.fillStyle=c
    ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))
  }
  const draw=(name,x,y,w,flip)=>kit.draw(ctx,name,x,y,w,flip)
  const disk=(x,y,r,c)=>{
    for(let i=-r;i<=r;i++){
      const span=Math.round(Math.sqrt(r*r-i*i))
      rect(x-span,y+i,1+2*span,1,c)
    }
  }
  const wrap=(v,m)=>(v%m+m)%m
  function scenery(t){
    const gradient=ctx.createLinearGradient(0,0,0,sky?225:149)
    gradient.addColorStop(0,high);gradient.addColorStop(1,low)
    rect(0,0,W,H,gradient)
    if(zone!=='day'||sky)for(let i=0;i<69;i++){
      const x=wrap(31*i*i+99*i-(sky?(i%4+1)*t*2:0),W)
      const y=(7*i*i+19*i+10)%171
      rect(x,y,1,1,'#fffae5')
      if(Math.sin(t*2+i)>0.88)draw('sparkle',x,y,4)
    }
    const sx=sky?224-layout*32:farm?202:249
    disk(sx,farm?25:42,22,'#fff9a51f')
    disk(sx,farm?25:42,19,'#fff9a52a')
    disk(sx,farm?25:42,16,light)
    if(zone==='night'||sky){
      disk(sx-6,farm?19:36,4,'#c27ab848')
      disk(sx+6,farm?27:44,2,'#c27ab864')
      disk(sx+1,farm?34:51,3,'#c27ab843')
    }
    if(sky){
      for(let j=0;j<20;j++){
        const d=(j-10)*.22
        const x=sx+Math.cos(d)*30,y=42+Math.sin(d)*4-Math.cos(d)*11
        rect(x,y,3,2,'#fce5d2')
      }
    }
    if(art==='aurora'){
      for(let x=0;x<320;x+=2){
        const y=14+Math.sin(x*.041+t*.9)*9+Math.cos(x*.02-t)*7
        rect(x,y-10,2,20,'#76ffc333');rect(x,y+5,2,6,'#54ffdb77');rect(x,y+11,2,2,'#eeaff594')
      }
    }
    if(zone!=='reef'&&(!sky||zone==='day'||zone==='ice'))for(let i=0;i<6;i++){
      const x=wrap(i*64+25-t*(3+i%3),393)-36
      const y=12+(i*61)%64
      rect(x,y,47,3,cloud);rect(x+7,y-4,31,5,cloud);rect(x+13,y-8,16,5,cloud)
      rect(x+15,y-10,10,3,cloud);rect(x+51,y,5,1,cloud)
      rect(x+8,y+3,43,1,'#ffffff51')
    }
    if(zone==='city'||zone==='cyber'){
      for(let n=0;n<3;n++) for(let i=0;i<22;i++){
        const x=wrap(i*18+13*n-(sky?t*(n+1)*4:0),396)-30
        const y=(sky?97:farm?9:56)+n*(farm?10:22)+(i*71+n*13)%(farm?26:47)
        const c=[far,mid,near][n]
        rect(x,y,17,150,c);rect(x+3,y-3,10,3,c)
        if((i+n)%3===0){rect(x+8,y-16,1,14,c);rect(x+8,y-16,1,1,light)}
        for(let a=0;a<3;a++)for(let b=0;b<14;b++) if((i*3+a+b*b+n)%7<2)rect(x+2+a*5,y+4+b*6,2,2,(a+i)%2?'#fd98a6':'#76bfff')
      }
    }else{
      for(let j=0;j<3;j++){
        for(let i=0;i<9;i++){
          const x=wrap(i*60+23*j-(sky?t*(j+1)*5:0),540)-90
          const y=(sky?121:farm?14:67)+j*(farm?11:28)+((i*23+14*j)%(farm?18:39))
          const c=[far,mid,near][j]
          for(let k=0;k<51;k++){
            const wide=Math.floor(Math.sqrt(k)*6+k*.35)
            rect(x-wide,y+k*2,wide*2+2,2,c)
            if(k<11&&j===0)rect(x-wide,y+k*2,wide+3,2,'#ffffff39')
          }
        }
      }
      if(!sky){
        for(let i=0;i<26;i++){
          const x=i*13,y=141-(i*7)%28
          rect(x,y,3,48,near)
          for(let a=0;a<3;a++)for(let b=0;b<5;b++)rect(x-b*2-a,y+b*3+a*8,4*b+4+2*a,3,near)
        }
      }
    }
    if(zone==='castle'){
      const h=farm?17:66
      for(const x of [44,66,92,116,137]){
        const y=h+(x%3)*7
        rect(x,y,20,86,'#fcafac');rect(x+13,y,8,90,'#955384')
        for(let j=0;j<12;j++)rect(x+10-j,y-22+j*2,j*2+2,2,'#673677')
        rect(x+10,y-27,1,7,near);rect(x+11,y-27,8,4,'#ff4968')
        for(let j=0;j<4;j++)rect(x+7,y+6+j*14,4,8,'#743676')
      }
    }
    if(zone==='haunt'){
      const y=farm?28:118
      for(let j=0;j<11;j++){
        const x=j*31
        rect(x,y+4,18,31,near);rect(x+4,y,10,5,near)
        rect(x+8,y+7,2,12,mid);rect(x+5,y+10,8,2,mid)
      }
      for(let j=0;j<4;j++)draw('ghost',45+j*75,y*.56+Math.cos(t*2+j)*6,13)
    }
    if(zone==='reef'){
      for(let j=0;j<10;j++){
        const x=wrap(j*57+t*(8+j),350)-16,y=10+j*19%131
        rect(x-5,y,8,5,j%2?'#ff8b89':'#ffd363');rect(x-9,y-1,4,7,'#ffb762');rect(x,y+1,2,2,near)
        disk(j*31,Math.floor(wrap(143-j*17-t*12,154)),2,'#affffcb0')
        for(let k=0;k<8;k++)rect(j*37+Math.sin(k+j+t)*4,163-k*5,4,7,'#ee7989')
      }
    }
    if(zone==='cyber')for(let j=0;j<9;j++){
      const x=j*43,y=(farm?16:sky?100:64)+j*13%19
      rect(x,y,20,13,'#16122c');rect(x,y,19,2,j%2?grass:cloud)
      for(let k=0;k<4;k++)rect(x+2+k*4,y+4,2,3+((k+j)%5),light)
    }
    if(art==='weather')for(let i=0;i<42;i++){
      const x=wrap(i*29-t*14,W),y=wrap(i*57+t*(zone==='ice'?25:76),H)
      rect(x,y,zone==='ice'?2:1,zone==='ice'?2:5,'#dcf6ff99')
    }
    if(art==='particles')for(let i=0;i<24;i++)draw('sparkle',wrap(77*i+Math.sin(i+t)*4,W),wrap(21*i-t*13,H),3+i%5)
    if(sky){
      rect(0,0,320,200,'#28164229')
      for(let i=0;i<20;i++)rect(wrap(71*i-t*(20+i),323),((43*i+10)%197),3,1,'#ffe9fa9a')
    }
  }
  function turf(x,y,w,h){
    rect(x-1,y-1,w+2,h+2,'#271d42');rect(x,y,w,h,shadow)
    rect(x,y,w,h-3,dirt)
    for(let i=2;i<w-3;i+=4){
      const size=2+wrap(i*i+5*i,7)
      rect(x+i,y+4,3,size,shadow)
      if(i%3)rect(x+i,y+6,2,2,'#ffd6808f')
      rect(x+i,y+1,4,2+size/2,edge)
    }
    rect(x-1,y,w+2,4,leaf);rect(x,y,w,2,grass)
    for(let i=2;i<w-2;i+=5){
      rect(x+i,y+1,3,1+(i%3),grass)
      if(i%3===0)rect(x+i,y-1,2,1,grass)
      if(i%7===0){
        rect(x+i,y-4,1,4,leaf)
        rect(x+i-1,y-5,3,2,i%2?'#ff8b93':'#fff9be')
      }
    }
  }
  let time=0,score=0,n=0,hits=0,selected=4,invincible=0,shield=perk('shield')
  let lastCatch=-10,extraTime=0
  const sparks=[], keys=new Set()
  const player={x:156,y:171,vy:0,flip:false,air:0}
  const layouts=[
    [30,210,120,21,215,116], [8,173,81,48,184,121],
    [52,230,149,67,211,149], [14,223,105,6,166,81], [60,182,117,43,176,99]
  ]
  const level=remix?layouts[layout].map(x=>Math.max(4,Math.min(238,x+roll(21)-10))):layouts[layout]
  const ledges=[[0,180,320],...level.map((x,i)=>[x,[143,143,109,75,75,43][i],i===5?90:78])]
  const shifts=remix?Array.from({length:3},()=>roll(47)-23):[[0,0,0],[-13,21,-13],[23,-11,23],[-15,0,22],[22,0,-15]][layout]
  const tokens=ledges.slice(1).map(([x,y,w],i)=>({x:x+w/2,y:y-14,ready:0,idx:i}))
  tokens.push({x:40,y:165,ready:0},{x:269,y:165,ready:0})
  const cells=Array.from({length:9},(_,i)=>({x:160+(i%3-1)*65+shifts[Math.floor(i/3)],y:84+(Math.floor(i/3))*42,stage:0,wait:0}))
  const objects=[]
  const gold=()=>perk('gold')&&(n+1)%3===0
  function burst(x,y,c,size=10){
    for(let j=0;j<size;j++)sparks.push({x,y,vx:Math.cos(j*2.7)*44,vy:-30+Math.sin(j*2.7)*37,dur:.45,c})
  }
  function award(x,y){
    let points=gold()?2:1
    n++
    if(mechanic==='combo'&&time-lastCatch<=1.5)points++
    if(mechanic==='procedural'&&n===1)points+=2
    if(mechanic==='craft'&&n%4===0){points+=3;burst(x,y,'#85defd',24)}
    if(patch('rush')&&n%4===0)points+=2
    if(patch('lucky')&&n<=5)points++
    if(patch('streak')&&time-lastCatch<=2)points++
    if(patch('overtime')&&n%3===0)extraTime=Math.min(8,extraTime+1)
    lastCatch=time
    score+=points
    burst(x,y,points>1?'#6affe1':'#fff96b',points>1?17:10)
    audio.play('collect')
  }
  function plant(i){
    const c=cells[i]
    if(!c) return
    selected=i
    switch(c.stage){
      case 0:
        c.stage=perk('rain')?2:1
        c.wait=growTime
        audio.play('plant');burst(c.x,c.y,'#aafa39',5)
        break
      case 1:c.stage=2;audio.play('water');burst(c.x,c.y,'#88faff');break
      case 3:c.stage=0;award(c.x,c.y);break
    }
  }
  const tiles=[item,...['gem','heart','coin','star'].filter(id=>id!==item)].slice(0,perk('prism')?3:4)
  let seed=remix?1+roll(2147483645):324+layout*177
  const nextTile=()=>{
    seed=(seed*16807)%2147483647
    return seed%tiles.length
  }
  const grid=Array.from({length:20},nextTile)
  grid[1]=grid[0]
  let cursor=0,cool=0,life=8,enemy=5,stage=1,turn=0,charge=0
  const phase=remix?Array.from({length:7},()=>roll(3)):[]
  const danger=()=>((turn+layout+(phase[stage%7]||0))%3===2)
  function clearGroup(i){
    if(cool>0||i<0||i>=20)return
    cursor=i
    const group=new Set([i])
    for(const j of group){
      for(const k of [j-5,j+5,j-1,j+1]){
        if(Math.abs(k%5-j%5)>1||grid[k]!==grid[i])continue
        group.add(k)
      }
    }
    if(group.size<2){audio.play('tap');return}
    const x=80+i%5*40,y=40+Math.floor(i/5)*40
    award(x,y)
    score+=group.size-1+(perk('chain')&&group.size>2?2:0)+(patch('turbo')?1:0)
    for(let x=0;x<5;x++){
      const left=[]
      for(let j=x;j<20;j+=5)if(!group.has(j))left.push(grid[j])
      for(let j=x+15;j>=0;j-=5)grid[j]=left.length?left.pop():nextTile()
    }
    if(!grid.some((v,j)=>grid[j+5]===v||(j%5!==4&&grid[j+1]===v)))grid[1]=grid[0]
    cool=.18
  }
  function duel(action){
    if(cool>0)return
    cool=.48/turbo
    if(action===0){
      enemy-=2+Number(perk('power'))+charge
      charge=0
      burst(238,100,'#ffe074')
    }else if(action===1){
      charge=Math.min(6,charge+(danger()?5:2))
      audio.play('tap')
    }else{
      life=Math.min(8,life+(perk('mend')?7:4))
      audio.play('plant')
    }
    if(enemy<=0){
      award(230,81)
      score+=2
      stage++
      enemy=5+Math.min(stage-1,5)
      life=Math.min(8,life+2)
    }else if(action!==1){
      life-=danger()?5:1
      if(life<=0){
        life=8;hits++;score=Math.max(0,score-2);cool=1.2
        audio.play('hit');burst(68,95,'#fd7978')
      }
    }
    turn++
  }
  function label(msg,x,y,color='#fff9de'){
    ctx.font='bold 12px Jam, monospace'
    ctx.textAlign='center'
    ctx.fillStyle=color
    ctx.fillText(msg,x,y)
  }
  function input(key,down){
    if(!down){keys.delete(key);return}
    if(keys.has(key))return
    keys.add(key)
    if(puzzle){
      if(key==='space')clearGroup(cursor)
      else cursor=wrap(cursor+({left:-1,right:1,up:-5,down:5}[key]||0),20)
    }else if(quest){
      const action=['left','up','right'].indexOf(key)
      if(action>=0||key==='space')duel(Math.max(0,action))
    }else if(dodge)return
    else if(farm){
      if(key==='space')plant(selected)
      if(key==='left'||key==='right')selected=selected-selected%3+wrap(selected%3+(key==='right'?1:-1),3)
      if(key==='up'||key==='down')selected=wrap(selected+(key==='up'?-3:3),9)
    }else if(!sky&&(key==='space'||key==='up')&&player.air<(perk('jump')?2:1)){
      player.vy=-170;player.air++
      burst(player.x,player.y+7,'#ebebff',5)
      audio.play('jump')
    }
  }
  function tap(x,y){
    if(puzzle){
      if(x>=60&&x<260&&y>=20&&y<180)clearGroup(Math.floor((y-20)/40)*5+Math.floor((x-60)/40))
    }else if(quest){
      if(y>142)duel(Math.min(2,Math.floor(x/107)))
    }else if(dodge)player.x=Math.max(12,Math.min(308,x))
    else if(farm){
      const i=cells.findIndex(c=>Math.abs(c.x-x)<31&&Math.abs(c.y-y)<21)
      if(i>=0)plant(i)
    } else if(!sky) {input('space',true);input('space',false)}
    else player.y=Math.max(14,Math.min(186,y))
  }
  let spawn=.32
  const lanes=remix?Array.from({length:38},()=>roll(5)-2):[0,-1,1,2,1,-1,0,-2,-1,1,0,-2,2,1,-1,0,1,-1,2,1,0]
  if(sky){player.y=96;player.x=62}
  function step(dt){
    time+=dt
    for(let j=sparks.length-1;j>=0;j--){
      const q=sparks[j]
      q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=112*dt;q.dur-=dt
      if(q.dur<0)sparks.splice(j,1)
    }
    cool=Math.max(0,cool-dt)
    if(puzzle||quest)return
    if(dodge){
      player.x=Math.max(12,Math.min(308,player.x+(keys.has('right')-keys.has('left'))*179*turbo*dt))
      invincible-=dt;spawn-=dt
      if(spawn<=0){
        const i=Math.floor(time/.85)+layout*3
        const x=160+lanes[i%lanes.length]*56
        objects.push({x,y:-10,bad:false},{x:wrap(x+70,288)+16,y:-10,bad:true})
        if(i%2)objects.push({x:wrap(x+155,288)+16,y:-38,bad:true})
        spawn+=.85
      }
      for(let i=objects.length-1;i>=0;i--){
        const v=objects[i]
        v.y+=dt*(88+time*1.6)
        if(v.y>215){objects.splice(i,1);continue}
        if(Math.hypot(v.x-player.x,v.y-172)>(v.bad?16:perk('magnet')?38:20))continue
        objects.splice(i,1)
        if(!v.bad)award(v.x,172)
        else if(invincible<=0){
          if(!shield){hits++;score=Math.max(0,score-2)}
          invincible=1;shield=false;burst(v.x,172,'#ff8480');audio.play('hit')
        }
      }
    }else if(farm){
      for(const c of cells)if(c.stage===2&&(c.wait-=dt)<=0){c.stage=3;burst(c.x,c.y,'#ffe461',4)}
    }else if(sky){
      player.y=Math.min(186,Math.max(14,player.y+(keys.has('down')-keys.has('up'))*155*turbo*dt))
      invincible-=dt;spawn-=dt
      if(spawn<=0){
        const index=Math.floor(time/.94)+layout*4
        const y=98+lanes[index%lanes.length]*37
        objects.push({x:330,y,bad:false})
        objects.push({x:330,y:24+wrap(y-24+74,185),bad:true})
        if(index%2===1)objects.push({x:378,y:24+wrap(y-24+111,185),bad:true})
        spawn+=.94
      }
      for(let i=objects.length-1;i>=0;i--){
        const obj=objects[i]
        obj.x-=dt*(109+time*1.35)
        if(obj.x<-15){objects.splice(i,1);continue}
        const d=Math.hypot(obj.x-player.x,obj.y-player.y)
        if(d<(obj.bad?16:perk('magnet')?39:19)){
          objects.splice(i,1)
          if(!obj.bad)award(obj.x,obj.y)
          else if(invincible<=0){
            if(!shield){hits++;score=Math.max(0,score-1)}
            shield=false;invincible=1
            burst(obj.x,obj.y,'#ff9186');audio.play('hit')
          }
        }
      }
    }else{
      const vx=keys.has('right')-keys.has('left')
      player.x=Math.max(8,Math.min(312,player.x+vx*115*turbo*dt))
      if(vx)player.flip=vx<0
      const bottom=player.y+9
      player.vy+=291*dt
      player.y+=player.vy*dt
      if(player.vy>=0)for(const [x,y,width] of ledges){
        if(bottom<=y+.01&&player.y+9>=y&&player.x>x-4&&player.x<x+width+4){
          player.y=y-9;player.vy=0;player.air=0
        }
      }
      if(player.y<9){player.y=9;player.vy=0}
      for(const v of tokens)if(time>=v.ready&&Math.hypot(v.x-player.x,v.y-player.y)<(perk('magnet')?29:15)){
        award(v.x,v.y)
        v.ready=time+6
      }
    }
  }
  function paint(idle=false,t=time){
    scenery(t)
    if(puzzle){
      rect(57,17,206,166,'#1b103ce0')
      for(let i=0;i<20;i++){
        const x=80+i%5*40,y=40+Math.floor(i/5)*40
        rect(x-19,y-19,38,38,cursor===i?'#ffe671':'#776395')
        rect(x-17,y-17,34,34,'#322352')
        draw(tiles[grid[i]],x,y,25)
      }
      draw(hero,29,116+Math.sin(t*4)*3,34)
    }else if(quest){
      turf(0,124,320,78)
      rect(9,8,302,43,'#1a1438ec')
      label('HP '+life+'/8',48,25)
      label('Lv. '+stage,160,25,'#ffe863')
      label('Rival '+enemy,265,25)
      rect(18,33,life*8,6,'#70ffbe');rect(232,33,enemy*7,6,'#ff709a')
      label(danger()?'Guard now!':'Charge +'+charge,160,43,danger()?'#ff8b89':'#afeeff')
      draw(hero,70+cool*26,101,46)
      draw(['slime','ghost','bot','dino'][(stage-1+layout)%4],246,99+Math.sin(t*4)*3,47,true)
      draw(item,160,88+Math.sin(t*3)*6,19)
      ;['Cast','Guard','Heal'].forEach((a,i)=>{
        rect(7+i*104,146,97,46,'#201839')
        rect(10+i*104,149,91,40,cool>0?'#372c50':danger()&&i===1?'#658731':'#5c408e')
        label(a,55+i*104,173)
      })
    }else if(dodge){
      turf(0,183,320,17)
      const list=idle?[{x:160,y:94},{x:87,y:66,bad:true},{x:225,y:32,bad:true},{x:42,y:124}]:objects
      for(const v of list)draw(v.bad?'meteor':item,v.x,v.y,v.bad?24:17)
      if(shield)disk(player.x|0,170,18,'#95fff56f')
      if(invincible<=0||Math.floor(t*14)%2)draw(hero,player.x,171,24)
    }else if(farm){
      turf(0,51,320,150)
      rect(0,55,320,148,leaf)
      for(let j=0;j<129;j++){
        const x=(j*59+j*j*17)%321,y=60+(j*31+j*j*6)%147
        rect(x,y,2,2,grass);rect(x+2,y-2,1,2,grass)
        if((x<53||x>266)&&j%3===2){rect(x,y-3,4,3,'#fffade');rect(x+1,y-4,2,4,'#ffba39')}
      }
      for(let i=0;i<20;i++){
        rect(i*16,44,16,3,'#683843');rect(i*16,44,16,1,'#f1bc73')
        rect(i*16,39,5,14,'#713e46');rect(i*16,39,4,12,'#efad6e')
        rect(i*16,39,4,2,'#ffdb85')
      }
      for(const [x,y] of [[15,68],[300,86],[23,166],[284,147],[296,181]]){
        disk(x,y+7,9,edge);disk(x-4,y,8,edge);disk(x+5,y,8,edge)
        disk(x,y-5,9,leaf);disk(x-4,y-2,7,grass);disk(x+6,y-3,6,grass)
        rect(x-5,y-3,4,4,'#ff8480');rect(x+5,y+2,4,4,'#ed6f72')
        rect(x-5,y-4,2,2,'#ffefcc');rect(x+6,y+1,2,2,'#fffdae')
      }
      draw(hero,28,102+Math.sin(t*3)*2,29)
      if(perk('rain'))draw('rain',160,25+Math.sin(t*2)*2,32)
      cells.forEach(({x,y,stage,wait},i)=>{
        if(idle)stage=[3,2,1,2,3,3,3,1,2][i]
        const wet=stage>=2
        if(selected===i&&!idle)rect(x-31,y-20,62,40,'#fffaad')
        rect(x-29,y-18,58,36,'#653346');rect(x-27,y-16,54,30,wet?'#884742':'#c57442')
        for(let j=0;j<12;j++)rect(x-23+(j*13)%45,y-12+(j*9)%25,4,2,wet?'#643545':'#9e5639')
        if(stage===0){
          rect(x-5,y-2,11,3,'#ffca85');rect(x-1,y-6,3,11,'#ffca85')
        }
        if(stage===1)draw('rain',x,y,21)
        if(stage===2){
          rect(x-1,y-2,2,9,'#94ec69');rect(x-7,y-4,6,5,'#c9ff6f');rect(x+1,y-6,6,6,'#82e967')
          rect(x-12,y+9,24,3,'#4e2837');rect(x-12,y+9,24*(1-wait/growTime),3,'#9bffec')
        }
        if(stage===3){
          draw(item,x,y-1+Math.sin(t*5+i),29)
          draw('sparkle',x+14,y-7,5)
        }
      })
    }else if(sky){
      const y=idle?97+Math.sin(t*3)*12:player.y
      const list=idle?[{x:147,y:75+layout*15},{x:213,y:103-layout*16},{x:275,y:65+layout*12},
        {x:172,y:layout<2?134:45,bad:true},{x:242,y:149,bad:true}]:objects
      for(const v of list)draw(v.bad?'meteor':item,v.x,v.y,v.bad?23:17)
      if(invincible<=0||Math.floor(t*14)%2){
        if(shield){disk(62,Math.round(y),22,'#b3fffc67');disk(62,Math.round(y),20,'#72faff40')}
        const x=player.x
        rect(x-27,y,20,6,'#ed5c39');rect(x-23,y,17+Math.sin(t*30)*4,4,'#ffd741')
        rect(x-18,y+2,34,10,'#322044');rect(x-13,y+1,32,7,'#fff6df')
        rect(x-17,y+2,10,5,'#ed5457');rect(x-9,y+7,17,3,'#83acf3')
        rect(x+15,y+3,8,4,'#f45c69')
        draw(hero,x,y-5,20)
      }
    }else{
      for(const [x,y,w] of ledges)turf(x,y,w,y===180?23:10)
      tokens.forEach((v,i)=>{
        if(v.ready<=time||idle)draw(item,v.x,v.y+Math.sin(t*3+i)*1.8,14)
      })
      const py=idle?98-Math.max(0,Math.sin(t*2.5))*28:player.y
      const walking=keys.has('left')||keys.has('right')
      draw(hero,player.x,py-(walking&&player.air===0?Math.abs(Math.sin(t*17))*2:0),19,player.flip)
    }
    if(mechanic==='craft'){
      rect(4,4,36,13,'#1b143bd4');draw('gem',11,10,10)
      for(let i=0;i<4;i++)rect(18+i*5,8,4,5,i<n%4?'#4ef7f9':'#7268a6')
    }
    for(const s of sparks)rect(s.x,s.y,s.dur*6,s.dur*6,s.c)
  }
  return {input,tap,paint,step,target,duration,keys,get stats(){
    return {score,hits,seconds:Math.max(0,Math.ceil(duration+extraTime-time-1e-8)),bonus:gold(),target}
  }}
}

function playArcade(panel,build,trial,kit,audio,onFinish,onExit){
  const events=new AbortController()
  const listen=(el,event,run)=>el.addEventListener(event,run,{signal:events.signal})
  const get=id=>panel.querySelector('#'+id)
  const farm=build.kind==='farm',sky=build.kind==='racer'
  const own=!!onExit
  panel.hidden=false
  panel.innerHTML=`
    <div class="cabinet">
      <div class="counter">
        <h2 id="ttl"></h2>
        <span class="meter" id="score"></span>
        <span class="meter" id="timer"></span>
        <button id="gameFull" class="frame" aria-label="Fullscreen"></button>
        <button id="sfx" class="frame" aria-label="Toggle audio"></button>
        <button id="pause" class="frame" aria-label="Pause">II</button>
      </div>
      <div class="viewport">
        <canvas id="board" width="320" height="200"></canvas>
        <div id="cover">
          <div class="brief frame">
            <h2 id="headline"></h2>
            <p id="mission"></p>
            <p id="hint"></p>
            <div class="row"><button id="leave" class="frame tile">Studio</button>
            <button id="go" class="frame gold">Play!</button></div>
          </div>
        </div>
      </div>
      <div class="controls" id="ctrl"></div>
      <div id="tips"></div>
    </div>`
  const canvas=get('board'), ctrl=get('ctrl')
  const title=trial?'First playtest':build.title
  get('ttl').textContent=title
  const mount=(id,sprite)=>{
    const image=kit.get(sprite), c=document.createElement('canvas')
    c.width=image.width;c.height=image.height
    c.getContext('2d').drawImage(image,0,0)
    get(id).replaceChildren(c)
  }
  bindFullscreen(get('gameFull'),kit,events.signal)
  mount('sfx',audio.on?'sound':'mute')
  listen(get('sfx'),'click',()=>{audio.mute();mount('sfx',audio.on?'sound':'mute')})
  const mission=build.kind==='puzzle'?'Tap connected groups of two or more matching tiles. Larger groups score more.':
    build.kind==='survival'?'Catch the loot! Dodge falling meteors or lose two points.':
    build.kind==='rpg'?'Cast to defeat each rival. Guard heavy hits to power your next cast. Heal before your HP runs out.':
    farm?
    'Tap a plot to plant.'+(build.perks.includes('rain')?' Rain waters it.':' Tap the cloud to water.')+' Tap ripe crops to harvest.':
    sky?'Steer up and down to collect the loot. Each meteor hit costs one point.':
    'Jump up through platforms and grab the loot. It grows back after 6 seconds!'
  const hint=build.kind==='puzzle'?'Tap a group or use arrows and Space':
    build.kind==='survival'?'Drag or use left / right':
    build.kind==='rpg'?'Tap a move or use Left, Up, Right':
    farm?'Tap plots or use arrows and Space':sky?'Drag to fly or use up / down':'Arrows or A / D to move. Space to jump'
  const perkLabels={prism:'3 colors',chain:'+2 for groups of 3+',power:'+1 cast power',mend:'+7 healing',jump:'Double jump',speed:'Fast growth',rain:'Auto water',clock:'+8 seconds',shield:'Block first hit',magnet:'Item magnet',gold:'Every third pickup scores double'}
  const patchLabels={tour:'Twilight tour',rush:'4th pickup +2',time:'+6s',turbo:'Turbo',frost:'Frost festival',lucky:'First 5 +1',streak:'2s combos',tourFinal:'Neon nights',overtime:'Time warp'}
  const cues=[...build.perks.map(id=>perkLabels[id]),...(build.updates||[]).map(id=>patchLabels[id])].join('  +  ')
  const modeName={combo:'Quick combos +1',craft:'Craft 4 into +3',procedural:'New layout +2',aurora:'Northern lights',weather:'Weather',particles:'Stardust'}
  get('tips').textContent=[cues,modeName[build.mechanic],modeName[build.art]].filter(Boolean).join('  +  ')
  const direct=farm||['puzzle','rpg'].includes(build.kind)
  const buttons=direct?[]:build.kind==='survival'?[['left','Left'],['right','Right']]:sky?[['up','Up'],['down','Down']]:[['left','Left'],['right','Right'],['space','Jump']]
  if(direct)ctrl.textContent=hint
  const code={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'space'}
  let game, mode, frame=0, prev=0
  const status=()=>{
    const {score,seconds,target,bonus}=game.stats
    get('score').textContent=score+' / '+target+(bonus?' x2':'')
    get('timer').textContent=seconds+'s'
    get('timer').classList.toggle('urgent',seconds<=5)
  }
  function stop(){
    cancelAnimationFrame(frame);events.abort()
    panel.hidden=true;panel.replaceChildren()
  }
  function cover(headline,words,detail,label){
    get('pause').disabled=true
    get('cover').hidden=false
    get('headline').textContent=headline
    get('mission').textContent=words
    get('hint').textContent=detail
    get('leave').hidden=!own
    get('leave').textContent=build.cup?'Jam':'Studio'
    get('go').textContent=label
    game.keys.clear()
  }
  function prep(){
    game=cartridge(canvas,build,trial,kit,audio)
    mode='intro'
    game.paint()
    status()
    const round=build.cup?.rounds.length
    const promo=build.goal&&build.cup.choice>0?' Bonus at '+(build.cup.choice===2?Math.ceil(game.target*1.4):game.target)+' points.':''
    cover(title,mission,hint+'. Aim for '+game.target+' points in '+game.duration+'s.'+promo,trial?'Test build':build.goal?'Round '+(round+1):'Play!')
  }
  function play(){
    if(mode==='ended'){
      if(own){const results=game.stats;stop();onFinish(results);return}
      prep()
    }
    get('cover').hidden=true
    get('pause').disabled=false
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
    audio.play('go')
    mode='play'
    prev=performance.now()
    frame=requestAnimationFrame(loop)
  }
  function pause(){
    if(mode!=='play')return
    cancelAnimationFrame(frame)
    mode='paused'
    cover('Paused',mission,hint,'Resume')
  }
  function loop(now){
    if(mode!=='play')return
    let dt=Math.min(.25,(now-prev)/1000)
    prev=now
    while(dt>0){
      const size=Math.min(dt,1/80)
      game.step(size)
      dt-=size
    }
    game.paint();status()
    if(game.stats.seconds>0){frame=requestAnimationFrame(loop);return}
    mode='ended'
    const {score,target}=game.stats
    audio.play(score>=target?'happy':'tap')
    if(own){stop();onFinish(game.stats);return}
    cover(score>=target?'Target reached!':"Time's up!",score+' points out of a target of '+target+'.',score>=target?'Try to beat your score!':'One more run?','Play again')
  }
  for(const [key,text] of buttons){
    const button=document.createElement('button')
    button.className='frame tile'
    button.textContent=text
    button.tabIndex=-1
    listen(button,'pointerdown',e=>{
      if(mode!=='play')return
      e.preventDefault();button.setPointerCapture(e.pointerId)
      game.input(key,true)
    })
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(button,ev,()=>game.input(key,false))
    ctrl.append(button)
  }
  function point(e){
    if(mode!=='play')return
    const box=canvas.getBoundingClientRect()
    game.tap((e.clientX-box.x)*320/box.width,(e.clientY-box.y)*200/box.height)
  }
  listen(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);point(e)})
  listen(canvas,'pointermove',e=>{if((sky||build.kind==='survival')&&canvas.hasPointerCapture(e.pointerId))point(e)})
  listen(get('go'),'click',play)
  listen(get('leave'),'click',()=>{stop();onExit()})
  listen(get('pause'),'click',pause)
  listen(document,'visibilitychange',()=>{if(document.hidden)pause()})
  listen(globalThis,'blur',pause)
  listen(globalThis,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.key==='Escape'&&document.fullscreenElement)return
    if(e.key==='Escape'||e.code==='KeyP'){
      if(!e.repeat){if(mode==='play')pause();else if(mode==='paused')play();else if(own){stop();onExit()}}
      return
    }
    if(mode!=='play'){
      if((e.key==='Enter'||e.code==='Space')&&!e.repeat&&e.target.tagName!=='BUTTON'){
        e.preventDefault();play()
      }
      return
    }
    if(code[e.code]){e.preventDefault();game.input(code[e.code],true)}
  })
  listen(globalThis,'keyup',e=>{if(code[e.code])game.input(code[e.code],false)})
  prep()
}
