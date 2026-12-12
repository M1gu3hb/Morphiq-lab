import {clamp} from './sprite.js'

// Los mismos pasillos, premios y colisiones de MazeRun en Android.
export class Maze {
  rows = Array.from({length:6},()=>({}))
  constructor(sensor) {
    this.sensor = sensor
    this.reset()
  }
  reset() {
    this.x = .5
    this.y = .34
    this.aspect = 1
    this.rx = .064
    this.ry = .032
    this.vx = this.vy = this.ice = this.shield = this.score = this.index = 0
    this.lane = 1
    this.rows.forEach((row,i)=>this.place(row,-i*.246))
  }
  place(row,y) {
    if (this.index) this.lane = this.lane===1?(Math.random()<.5?0:2):1
    const post = this.lane===0?.71:this.lane===2?.29:Math.random()<.5?.18:.82
    const type = this.index%6===1?1:this.index%6===4?2:0
    Object.assign(row,{y,gap:.215+.285*this.lane,post,type,collected:false,passed:false})
    this.index++
  }
  walls(r,paint) {
    const gap = Math.max(.082,Math.min(.161,.155/this.aspect))
    const pillar = Math.min(.018,.013/this.aspect)
    paint(0,r.gap-gap,r.y-.0105,r.y+.0105)
    paint(r.gap+gap,1,r.y-.0105,r.y+.0105)
    paint(r.post-pillar,r.post+pillar,r.y,r.y+.096)
  }
  wall = (l,r,t,b) => {
    const dx = clamp(this.x,l,r)-this.x, dy = clamp(this.y,t,b)-this.y
    if (Math.abs(dx)>=this.rx || Math.abs(dy)>=this.ry) return
    if (this.rx-Math.abs(dx)<this.ry-Math.abs(dy) && dx!==0) {
      this.x = dx>0?l-this.rx:r+this.rx
      this.vx = 0
    } else {
      this.y = this.y<(t+b)/2?t-this.ry:b+this.ry
      this.vy = 0
    }
  }
  advance(dt) {
    this.shield = Math.max(0,this.shield-dt)
    this.ice = Math.max(0,this.ice-dt)
    const speed = clamp(.81/this.aspect,.39,.94)
    this.vx += (clamp(this.drag?.x??this.sensor.lean,-1,1)*speed-this.vx)*dt*9
    this.vy += (clamp(this.drag?.y??this.sensor.pitch,-1,1)*.57-this.vy)*dt*9
    this.x = clamp(this.x+this.vx*dt,this.rx,1-this.rx)
    this.y = clamp(this.y+this.vy*dt,.11,1-this.ry)
    const scroll = Math.min(.215,.119+this.score*.0018)*(this.ice>0?.44:1)*dt
    for (const r of this.rows) {
      r.y += scroll
      if (r.y>1.16) this.place(r,r.y-this.rows.length*.246)
      if (!r.collected && Math.abs(this.x-r.gap)<this.rx+.032 && Math.abs(this.y-r.y-.054)<this.ry+.018) {
        r.collected = true
        if (r.type===1) this.shield = 4.5
        else if (r.type===2) this.ice = 5
        else this.score+=2
      }
      if (!this.shield) this.walls(r,this.wall)
      if (!r.passed && r.y>this.y+this.ry+.0105) { this.score++; r.passed = true }
    }
    return this.y>1-this.ry
  }
  draw(c,w,h,dpr) {
    this.aspect = w/h
    this.rx = Math.min(.064,.038*h/w)
    this.ry = Math.min(.038,.064*w/h)
    const rail = (l,r,t,b)=>{
      const x=l*w, y=t*h, width=(r-l)*w, height=(b-t)*h
      c.fillStyle='#191139'
      c.fillRect(x-2,y-2,width+4,height+4)
      c.fillStyle=this.ice?'#107fae':'#6536bc'
      c.fillRect(x,y,width,height)
      c.fillStyle=this.ice?'#adffff':'#ecadff'
      c.fillRect(x,y,width,4*dpr)
      c.fillStyle='#39edff'
      for (let i=6*dpr;i<width-4*dpr;i+=16*dpr) c.fillRect(x+i,y+height-5*dpr,3*dpr,3*dpr)
    }
    for (const r of this.rows) {
      this.walls(r,rail)
      if (r.collected) continue
      const size = Math.min(w*.036,h*.022)
      c.save()
      c.translate(r.gap*w,(r.y+.054)*h)
      c.rotate(Math.PI/4)
      c.fillStyle='#201841'
      c.fillRect(-size-2,-size-2,2*size+4,2*size+4)
      c.fillStyle=['#ffc939','#31ffc4','#64d6ff'][r.type]
      c.fillRect(-size,-size,2*size,2*size)
      c.rotate(-Math.PI/4)
      c.fillStyle='#252048'
      c.font='bold '+size*1.5+'px sans-serif'
      c.textAlign='center'
      c.fillText(['+','S','❄'][r.type],0,size*.48)
      c.restore()
    }
    if (this.shield) {
      c.fillStyle='#31ffc466'
      c.beginPath()
      c.arc(this.x*w,this.y*h,Math.min(w*.12,h*.068),0,Math.PI*2)
      c.fill()
    }
    c.fillStyle='#ff386d'
    c.fillRect(0,h-5*dpr,w,5*dpr)
  }
}
