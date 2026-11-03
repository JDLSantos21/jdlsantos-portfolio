import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
import {Matrix4,Vector3} from 'three';

const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const avatar=await io.read('public/assets/models/jose-avatar.glb');

test('the shipping avatar contains real textured geometry and an articulated head',()=>{
 for(const [doc,joint] of [[avatar,'Head']]){
  assert.ok(doc.getRoot().listSkins().some(skin=>skin.listJoints().some(node=>node.getName()===joint)));
  assert.ok(doc.getRoot().listTextures().every(texture=>texture.getImage().length>1000));
  const triangles=doc.getRoot().listMeshes().flatMap(mesh=>mesh.listPrimitives()).reduce((sum,p)=>sum+p.getIndices().getCount()/3,0);
  assert.ok(triangles>5000);
 }
});
test('all compressed vertex skin weights decode to a normalized blend',()=>{
 for(const doc of [avatar])for(const mesh of doc.getRoot().listMeshes())for(const primitive of mesh.listPrimitives()){
  const weights=primitive.getAttribute('WEIGHTS_0'),joints=primitive.getAttribute('JOINTS_0');
  assert.equal(weights.getCount(),primitive.getAttribute('POSITION').getCount());
  for(let i=0;i<weights.getCount();i++){
   const w=weights.getElement(i,[]),j=joints.getElement(i,[]);
   assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-1)<.008);
   assert.ok(j.every(index=>index===0||index===1));
  }
 }
});
test('the actual avatar keeps the torso fixed while assigning the upper face to the head joint',()=>{
 let torso=0,face=0,minZ=Infinity,maxZ=-Infinity;
 const point=new Vector3(),skinned=new Vector3(),transformed=new Vector3();
 for(const node of avatar.getRoot().listNodes().filter(node=>node.getMesh())){
  const skin=node.getSkin(),bones=skin.listJoints();
  const headIndex=bones.findIndex(joint=>joint.getName()==='Head');
  const transforms=bones.map((joint,index)=>new Matrix4().fromArray(joint.getWorldMatrix()).multiply(new Matrix4().fromArray(skin.getInverseBindMatrices().getElement(index,[]))));
  for(const primitive of node.getMesh().listPrimitives()){
   const positions=primitive.getAttribute('POSITION'),weights=primitive.getAttribute('WEIGHTS_0'),joints=primitive.getAttribute('JOINTS_0');
   for(let i=0;i<positions.getCount();i++){
    point.fromArray(positions.getElement(i,[]));skinned.set(0,0,0);
    const w=weights.getElement(i,[]),j=joints.getElement(i,[]);let headWeight=0;
    for(let slot=0;slot<4;slot++){transformed.copy(point).applyMatrix4(transforms[j[slot]]).multiplyScalar(w[slot]);skinned.add(transformed);if(j[slot]===headIndex)headWeight+=w[slot];}
    minZ=Math.min(minZ,skinned.z);maxZ=Math.max(maxZ,skinned.z);
    if(skinned.y<.2){assert.ok(headWeight<.01);torso++;}
    if(skinned.y>.65){assert.ok(headWeight>.99);face++;}
   }
  }
 }
 assert.ok(torso>100&&face>100);assert.ok(maxZ-minZ>.2,'The avatar must have actual volume, not a textured plane');
});
