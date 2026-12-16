import * as T from 'three'
import { topology } from './agentTopology'

export class AttentionLattice {
  readonly group = new T.Group()
  private readonly pulse = { value: 0 }

  constructor() {
    const width = topology.deckWidth
    const deck = new T.PlaneGeometry(width, width)
    const thickness = .062
    const sidewalls = new T.BoxGeometry(width, width, thickness)
    // Keep the four side faces. The attention shader supplies the top face.
    sidewalls.setDrawRange(0, 24)
    const tiles: number[] = []
    for (let i = 0; i <= 8; i++) {
      const p = width * (i / 8 - .5)
      tiles.push(p, -width/2, .012, p, width/2, .012, -width/2, p, .012, width/2, p, .012)
    }
    const grid = new T.BufferGeometry()
    grid.setAttribute('position', new T.Float32BufferAttribute(tiles, 3))
    for (let layer = 0; layer < topology.layers; layer++) {
      const plate = new T.Group()
      plate.rotation.x = -Math.PI / 2
      plate.position.y = -.23 - layer * topology.spacing
      const tint = new T.Color(layer % 2 ? '#8b5cf6' : '#00f0ff')
      const lower = layer > 0
      const film = new T.ShaderMaterial({
        uniforms: { time: this.pulse, tint: {value:tint}, layer: {value:layer} },
        transparent:true, depthWrite:false, side:T.DoubleSide,
        vertexShader: `varying vec2 cell; void main() {cell=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `
        uniform vec3 tint; uniform float layer,time; varying vec2 cell;
        void main(){
          vec2 index=floor(min(cell,.9999)*8.);
          float score=pow(.5+.5*sin(index.x*2.7+index.y*2.1+layer*2.3),4.);
          float attention=exp(-7.*abs(cell.x-cell.y+.16*sin(time*.65+layer)));
          vec2 tile=abs(fract(cell*8.)-.5);
          float inset=1.-smoothstep(.36,.49,max(tile.x,tile.y));
          float lower=step(.5,layer);
          float edge=min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y));
          float rim=(1.-smoothstep(.004,.024,edge))*lower;
          vec3 color=mix(vec3(.043,.075,.14),tint,.23+score*.58+lower*.10);
          gl_FragColor=vec4(mix(color,tint,rim*.77),.19+lower*.065+inset*(.19*score+.17*attention)+rim*.24);
          #include <colorspace_fragment>
        }`
      })
      plate.add(new T.Mesh(deck, film),
        new T.LineSegments(grid, new T.LineBasicMaterial({color:tint, transparent:true, opacity:lower ? .42 : .29, depthWrite:false})),
        new T.LineSegments(new T.EdgesGeometry(deck), new T.LineBasicMaterial({color:tint, transparent:true, opacity:.76, depthWrite:false})))
      if (lower) {
        const sides = new T.Mesh(sidewalls, new T.MeshBasicMaterial({
          color:tint, transparent:true, opacity:.43, depthWrite:false
        }))
        sides.position.z = -thickness / 2
        plate.add(sides)
      }
      this.group.add(plate)
    }
    this.group.rotation.y = Math.PI / 4
  }

  update(time:number) { this.pulse.value = time }
}
