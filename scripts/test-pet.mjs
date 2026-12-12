// El dibujante usa únicamente rectángulos y traslaciones enteras.
// Recorre las poses sin navegador y detecta recortes, píxeles fraccionarios y NaN.
import assert from 'node:assert/strict'
import { draw, pose, FPS } from '../experiments/pet/src/sprite.js'

const actions = ['idle','wave','walk','love','grumpy','eat','code','sleep','kick','swing','fly','land','present','soar']
const stack = []
let x = 0, y = 0, rects = 0, frame
const canvas = {
  clearRect() { rects = 0 },
  save() { stack.push([x,y]) },
  restore() { [x,y] = stack.pop() },
  translate(a,b) { x += a; y += b },
  fillRect(a,b,w,h) {
    const left = x+a, top = y+b
    assert.ok([left,top,w,h].every(Number.isInteger), frame)
    assert.ok(left >= 0 && left+w <= 80 && top >= 0 && top+h <= 98, frame)
    rects++
  }
}
let count = 0
for (const name of actions) {
  for (let i=0; i<4*FPS; i++) {
    const age = i/FPS
    frame = name+' #'+i
    draw(canvas,pose(name,age,age+.3,(i%3)-1))
    assert.ok(rects > 0,frame)
    assert.equal(stack.length,0,frame)
    count++
  }
}
assert.equal(pose('code',0,0).lid,0)
assert.equal(pose('code',1,1).lid,1)
assert.equal(pose('sleep',1,1).eyes,'shut')
assert.equal(pose('land',.5,.5).squash,0)
console.log('✓ '+count+' fotogramas de Morfi dentro del lienzo')
