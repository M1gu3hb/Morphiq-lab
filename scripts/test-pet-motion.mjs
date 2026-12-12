import assert from 'node:assert/strict'
import { Maze } from '../experiments/pet/src/maze.js'
import { motionSensor } from '../experiments/pet/src/tilt.js'

// Ensayar ambos ejes y la pérdida de eventos sin depender de un teléfono.
let now=1000
globalThis.window = new EventTarget()
globalThis.document = {hidden:false}
globalThis.screen = {orientation:{angle:0}}
globalThis.performance = {now:()=>now}
window.DeviceMotionEvent = {requestPermission:async()=> 'granted'}
const sensor = motionSensor(()=>{})
function sample(x,y,z) {
  for(let i=0;i<16;i++) {
    now += 17
    const e = new Event('devicemotion')
    e.accelerationIncludingGravity={x,y,z}
    window.dispatchEvent(e)
  }
}
await sensor.toggle()
sample(4,7,6)
assert.ok(sensor.lean<-.7)
now += 600
assert.equal(sensor.lean,0)
sample(-4,7,6)
assert.ok(sensor.lean>.7)
sensor.release()
assert.equal(sensor.lean,0)
sample(0,7,6)
assert.equal(sensor.lean,0)
screen.orientation.angle=90
assert.equal(sensor.lean,0)
screen.orientation.angle=0
await sensor.labyrinth(true)
sample(0,7,7)
assert.equal(sensor.pitch,0)
sample(-3,9,3)
assert.ok(sensor.pitch>.6 && sensor.lean>.45)
sample(4,3,9)
assert.ok(sensor.pitch<-.6 && sensor.lean<-.6)
const maze = new Maze(sensor)
maze.advance(.008)
assert.ok(maze.x<.5 && maze.y<.34)
maze.reset()
sample(0,7,7)
for(let i=0;i<416;i++) maze.advance(1/120)
assert.equal(maze.score,3)
maze.drag={x:0,y:1}
maze.rows[0].gap=maze.x
maze.rows[0].type=1
maze.rows[0].y=maze.y-.054
maze.rows[0].collected=false
maze.advance(.008)
assert.ok(maze.shield>4)
await sensor.labyrinth(false)
console.log('✓ Movimiento, giro de pantalla, recuperación y laberinto')
