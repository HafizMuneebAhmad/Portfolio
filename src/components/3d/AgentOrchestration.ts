import * as T from 'three'
import { agents, topology } from './agentTopology'
import { AttentionLattice } from './AttentionLattice'
import { sceneSettings as settings } from './settings'

export class AgentOrchestration {
  readonly group = new T.Group()
  private readonly ring = new T.Group()
  private readonly lattice = new AttentionLattice()
  private readonly hub: T.Mesh
  private readonly nodes: T.Group[] = []
  private readonly packets: T.Mesh[] = []
  private readonly clock = { value: 0 }
  private readonly links: T.LineSegments

  constructor() {
    const count = agents.length
    const material = new T.MeshPhysicalMaterial({
      color: '#c5ecff', roughness: .22, metalness: .43, clearcoat: 1, envMapIntensity: 1.45
    })
    const shell = new T.IcosahedronGeometry(.31, 0)
    this.hub = new T.Mesh(shell, material)
    this.hub.position.y = topology.ringHeight
    this.hub.add(new T.LineSegments(new T.EdgesGeometry(shell),
      new T.LineBasicMaterial({ color: '#abf5ff', transparent: true, opacity: .8 })))

    const path = new T.ShaderMaterial({
      uniforms: { time: this.clock },
      vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vUv; uniform float time;
      void main(){
        vec3 tint=mix(vec3(0.,.88,1.),vec3(.46,.14,1.),.5+.5*cos(vUv.x*6.283));
        float flow=pow(.5+.5*cos(vUv.x*37.699-time*2.5),6.);
        gl_FragColor=vec4(tint*(.62+flow*.91),1.);
        #include <colorspace_fragment>
      }`
    })
    const rail = new T.Mesh(new T.TorusGeometry(topology.radius, .016, 6, 160), path)
    rail.rotation.x = Math.PI / 2
    this.ring.add(rail)
    const outer = new T.Mesh(new T.TorusGeometry(topology.radius + .15,.006,4,120),
      new T.MeshBasicMaterial({color:'#7770df',transparent:true,opacity:.55}))
    outer.rotation.x = Math.PI / 2
    this.ring.add(outer)

    const nodeGeometry = new T.OctahedronGeometry(.16)
    const packetGeometry = new T.SphereGeometry(.032, 8, 6)
    const packetMaterial = new T.MeshBasicMaterial({color:'#d9ffff'})
    const positions = new T.BufferAttribute(new Float32Array(count * 12), 3)
    positions.setUsage(T.DynamicDrawUsage)
    const lines = new T.BufferGeometry()
    lines.setAttribute('position',positions)
    this.links = new T.LineSegments(lines, new T.LineBasicMaterial({
      color:'#83adff', transparent:true,opacity:.45,depthWrite:false
    }))
    this.links.frustumCulled = false

    for (const agent of agents) {
      const node = new T.Group()
      const surface = material.clone()
      surface.color.set(agent.hue)
      surface.emissive.set(agent.hue)
      surface.emissiveIntensity = .48
      node.add(new T.Mesh(nodeGeometry, surface))
      const marker = new T.Mesh(new T.TorusGeometry(.235,.009,6,52),new T.MeshBasicMaterial({color:agent.hue}))
      marker.rotation.x = Math.PI / 2
      node.add(marker)
      const packet = new T.Mesh(packetGeometry, packetMaterial)
      this.nodes.push(node)
      this.packets.push(packet)
      this.ring.add(node, packet)
    }
    this.ring.position.y = topology.ringHeight
    this.ring.add(this.links)
    this.group.add(this.lattice.group, this.hub, this.ring)
  }

  update(time: number, x: number, y: number) {
    this.clock.value = time
    this.group.rotation.set(.24 + y * .065, -.18 + x * .11, -.08)
    this.hub.rotation.set(time*.22 + .26, time*.3, .3)
    const link = this.links.geometry.getAttribute('position')
    agents.forEach((agent, i) => {
      const phase = agent.angle + time * settings.orbitSpeed
      const px = Math.cos(phase) * topology.radius
      const pz = Math.sin(phase) * topology.radius
      this.nodes[i].position.set(px,0,pz)
      this.nodes[i].rotation.y = -phase
      this.packets[i].position.set(px * (.16+(time*.42+i*.217)% .82),.035,pz * (.16+(time*.42+i*.217)% .82))
      const offset = i * 4
      link.setXYZ(offset,0,0,0)
      link.setXYZ(offset+1,px,0,pz)
      link.setXYZ(offset+2,px,0,pz)
      link.setXYZ(offset+3,px*.73,-.89,pz*.73)
    })
    link.needsUpdate = true
    this.lattice.update(time)
  }

  nodePositions() { return this.nodes }
}
