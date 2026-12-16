import * as T from 'three'

// Bake colored studio strips into a local reflection map during initialization.
export function studioEnvironment(renderer:T.WebGLRenderer):T.WebGLRenderTarget {
  const studio = new T.Scene()
  studio.background = new T.Color(0x101326)
  const panels:[number,number,number,number,number,number][] = [
    [0x65efff,-3,1,2,1.5,7],[0xaa70ff,3,.4,1,2.8,6],[0xffffff,.4,4,-1,6,.8],
    [0x528cff,-1,-2,-3,3,1.5],[0xf5f7ff,1.7,.3,4,.23,5]
  ]
  for (const [color,x,y,z,w,h] of panels) {
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(3.5),side:T.DoubleSide}))
    mesh.position.set(x,y,z); mesh.lookAt(0,0,0); studio.add(mesh)
  }
  const generator=new T.PMREMGenerator(renderer)
  const map=generator.fromScene(studio,.035,.1,30)
  generator.dispose()
  studio.children.forEach(child => {const mesh=child as T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>; mesh.geometry.dispose();mesh.material.dispose()})
  return map
}
