import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
import {Matrix4,Vector3,Quaternion,Euler} from 'three';
import {HEAD_LIMITS,NECK_TURN_SHARE} from '../src/lib/portrait.ts';

const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const avatar=await io.read('public/assets/models/jose-avatar.glb');
const rigProfile=JSON.parse(await fs.readFile('docs/assets/avatar-rig.json','utf8'));

test('the shipping avatar contains real textured geometry and an articulated head',()=>{
 for(const [doc,joint] of [[avatar,'Head']]){
  assert.ok(doc.getRoot().listSkins().some(skin=>skin.listJoints().some(node=>node.getName()===joint)));
  assert.ok(doc.getRoot().listSkins().some(skin=>skin.listJoints().some(node=>node.getName()==='Neck')));
  assert.ok(doc.getRoot().listTextures().every(texture=>texture.getImage().length>1000));
  assert.ok(doc.getRoot().listMaterials().every(material=>material.getExtension('KHR_materials_unlit')),'Preserve the illustration shading without a second lighting pass');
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
   assert.ok(j.every(index=>index>=0&&index<3));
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
    const w=weights.getElement(i,[]),j=joints.getElement(i,[]);let headWeight=0,movingWeight=0;
    for(let slot=0;slot<4;slot++){transformed.copy(point).applyMatrix4(transforms[j[slot]]).multiplyScalar(w[slot]);skinned.add(transformed);if(j[slot]===headIndex)headWeight+=w[slot];if(j[slot]!==0)movingWeight+=w[slot];}
    minZ=Math.min(minZ,skinned.z);maxZ=Math.max(maxZ,skinned.z);
    if(skinned.y<rigProfile.neckBlend[0]){assert.ok(movingWeight<.01);torso++;}
    if(Math.abs(skinned.x)>rigProfile.shoulderMask[1]&&skinned.y<rigProfile.fullHeadBlend[0])assert.ok(movingWeight<.01);
    if(skinned.y>rigProfile.fullHeadBlend[1]+.01){assert.ok(headWeight>.99);face++;}
   }
  }
 }
 assert.ok(torso>100&&face>100);assert.ok(maxZ-minZ>.2,'The avatar must have actual volume, not a textured plane');
});

test('extreme head turns preserve shoulder anchors, a rigid face and a continuous neck',()=>{
 const root=avatar.getRoot();
 const head=root.listNodes().find(node=>node.getName()==='Head');
 const neck=root.listNodes().find(node=>node.getName()==='Neck');
 assert.equal(head.getParentNode(),neck);
 const originalHead=head.getRotation(),originalNeck=neck.getRotation();
 const point=new Vector3(),transformed=new Vector3();
 function skinPoints(node,primitive){
  const skin=node.getSkin();
  const matrices=skin.listJoints().map((joint,index)=>new Matrix4().fromArray(joint.getWorldMatrix()).multiply(new Matrix4().fromArray(skin.getInverseBindMatrices().getElement(index,[]))));
  const positions=primitive.getAttribute('POSITION'),weights=primitive.getAttribute('WEIGHTS_0'),joints=primitive.getAttribute('JOINTS_0');
  return Array.from({length:positions.getCount()},(_,index)=>{
   point.fromArray(positions.getElement(index,[]));const result=new Vector3();
   const w=weights.getElement(index,[]),j=joints.getElement(index,[]);
   for(let slot=0;slot<4;slot++)result.add(transformed.copy(point).applyMatrix4(matrices[j[slot]]).multiplyScalar(w[slot]));
   return result;
  });
 }
 const primitives=root.listNodes().filter(node=>node.getMesh()).flatMap(node=>node.getMesh().listPrimitives().map(primitive=>({node,primitive,rest:skinPoints(node,primitive)})));
 let checked=0;
 try{
  for(const [pitchDirection,yawDirection] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
   const yaw=HEAD_LIMITS.yaw*yawDirection;
   const rotation=new Quaternion().setFromEuler(new Euler(HEAD_LIMITS.pitch*pitchDirection,yaw,-yaw*.045,'YXZ'));
   neck.setRotation(new Quaternion().slerp(rotation,NECK_TURN_SHARE).toArray());
   head.setRotation(new Quaternion().slerp(rotation,1-NECK_TURN_SHARE).toArray());
   for(const {node,primitive,rest} of primitives){
    const posed=skinPoints(node,primitive);
    rest.forEach((position,index)=>{
     if(position.y<rigProfile.neckBlend[0])assert.ok(position.distanceTo(posed[index])<.00001,'Lower torso must stay anchored');
    });
    const indices=primitive.getIndices().getArray();
    for(let i=0;i<indices.length;i+=3)for(let edge=0;edge<3;edge++){
     const a=indices[i+edge],b=indices[i+(edge+1)%3];
     const length=rest[a].distanceTo(rest[b]);if(length<.001)continue;
     const ratio=posed[a].distanceTo(posed[b])/length;
     if(rest[a].y>rigProfile.fullHeadBlend[1]+.01&&rest[b].y>rigProfile.fullHeadBlend[1]+.01)assert.ok(Math.abs(ratio-1)<.001,'The entire face, including the jaw, must not stretch');
     // The central cervical surface; lateral shirt collars can fold with the turn.
     if(rest[a].y>.18&&rest[a].y<.43&&rest[b].y>.18&&rest[b].y<.43&&Math.abs(rest[a].x)<.18&&Math.abs(rest[b].x)<.18){
      assert.ok(ratio>.5&&ratio<1.5,`Neck edge distortion: ${ratio}; ${rest[a].toArray()} -> ${rest[b].toArray()}`);checked++;
     }
    }
   }
  }
 }finally{head.setRotation(originalHead);neck.setRotation(originalNeck);}
 assert.ok(checked>500,'Check the actual decoded neck surface');
});
