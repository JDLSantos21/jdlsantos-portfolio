// Offline preparation of canonical, textured avatar geometry and its GPU skin.
import fs from 'node:fs/promises';
import { NodeIO, Accessor } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsUnlit } from '@gltf-transform/extensions';
import { weld, simplify, prune, dedup, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { Matrix4, Vector3, Matrix3 } from 'three';
import sharp from 'sharp';
import { smoothstep } from '../src/lib/portrait.ts';

const input=process.argv[2];
const output=process.argv[3]||'public/assets/models/jose-avatar.glb';
const hand=process.argv.includes('--hand');
const profileIndex=process.argv.indexOf('--profile');
const profile=profileIndex>=0?JSON.parse(await fs.readFile(process.argv[profileIndex+1],'utf8')):null;
if(!input)throw Error('Usage: node scripts/rig-avatar.mjs textured-canonical.glb output.glb [--profile profile.json] [--hand]');
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(input);
const unlit=profile?.lighting==='baked'?doc.createExtension(KHRMaterialsUnlit):null;
await MeshoptSimplifier.ready;
await doc.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:hand ? .25 : .18,error:.001}),dedup(),prune());
const root=doc.getRoot(),buffer=root.listBuffers()[0];
const nodes=root.listNodes().filter(node=>node.getMesh());
const low=new Vector3(Infinity,Infinity,Infinity),high=new Vector3(-Infinity,-Infinity,-Infinity);
const point=new Vector3(),normal=new Vector3();
for(const node of nodes){
 const matrix=new Matrix4().fromArray(node.getWorldMatrix());
 const normalMatrix=new Matrix3().getNormalMatrix(matrix);
 for(const primitive of node.getMesh().listPrimitives()){
  const position=primitive.getAttribute('POSITION'),normals=primitive.getAttribute('NORMAL');
  for(let i=0;i<position.getCount();i++){
   point.fromArray(position.getElement(i,[])).applyMatrix4(matrix);position.setElement(i,point.toArray());low.min(point);high.max(point);
   if(normals){normal.fromArray(normals.getElement(i,[])).applyNormalMatrix(normalMatrix);normals.setElement(i,normal.toArray());}
  }
 }
}
root.listNodes().forEach(node=>node.setMatrix(new Matrix4().toArray()));
const height=high.y-low.y,centerX=(low.x+high.x)/2,centerZ=(low.z+high.z)/2;
const body=doc.createNode(hand?'HandRoot':'Body');
const neck=!hand&&profile?.neckPivot!==undefined?doc.createNode('Neck').setTranslation([0,profile.neckPivot,profile.headDepth??0]):null;
const joint=doc.createNode(hand?'GreetingWrist':'Head').setTranslation([0,hand ? .47 : (profile?.headPivot ?? .36)-(neck?profile.neckPivot:0),neck?0:profile?.headDepth??0]);
if(neck){body.addChild(neck);neck.addChild(joint);}else body.addChild(joint);
const bones=neck?[body,neck,joint]:[body,joint];
const matrices=new Float32Array(16*bones.length);
bones.forEach((bone,index)=>matrices.set(new Matrix4().fromArray(bone.getWorldMatrix()).invert().toArray(),16*index));
const bind=doc.createAccessor('BindMatrices',buffer).setType(Accessor.Type.MAT4).setArray(matrices);
const skin=doc.createSkin(hand?'WristRig':'NeckRig').setSkeleton(body).setInverseBindMatrices(bind);
bones.forEach(bone=>skin.addJoint(bone));
let vertices=0,triangles=0;
for(const node of nodes){
 node.setSkin(skin);
 for(const primitive of node.getMesh().listPrimitives()){
  const position=primitive.getAttribute('POSITION'),count=position.getCount();vertices+=count;triangles+=primitive.getIndices().getCount()/3;
  const indices=new Uint8Array(count*4),weights=new Float32Array(count*4);
  for(let i=0;i<count;i++){
   point.fromArray(position.getElement(i,[]));const y=(point.y-low.y)/height,x=(point.x-centerX)/height;
   position.setElement(i,[x,y,(point.z-centerZ)/height]);
   let weight=hand?smoothstep(.43,.55,y):smoothstep(.34,.46,y);
   if (profile && !hand && !neck) {
    const central=1-smoothstep(...profile.shoulderMask,Math.abs(x));
    const neck=smoothstep(...profile.neckBlend,y);
    const face=smoothstep(...profile.fullHeadBlend,y);
    weight=neck*central+face*(1-central);
   }
   if(neck){
    const face=smoothstep(...profile.fullHeadBlend,y);
    const neckWeight=(1-face)*smoothstep(...profile.neckBlend,y)*(1-smoothstep(...profile.shoulderMask,Math.abs(x)));
    indices.set([0,1,2,0],i*4);weights.set([1-face-neckWeight,neckWeight,face,0],i*4);
   }else{
    indices.set([0,1,0,0],i*4);weights.set([1-weight,weight,0,0],i*4);
   }
  }
  primitive.setAttribute('JOINTS_0',doc.createAccessor('Joints',buffer).setType(Accessor.Type.VEC4).setArray(indices));
  primitive.setAttribute('WEIGHTS_0',doc.createAccessor('Weights',buffer).setType(Accessor.Type.VEC4).setArray(weights));
  primitive.getMaterial().setMetallicFactor(0).setRoughnessFactor(.9).setDoubleSided(false);
  if(unlit)primitive.getMaterial().setExtension('KHR_materials_unlit',unlit.createUnlit());
 }
}
root.listScenes().forEach(scene=>scene.addChild(body));
await doc.transform(textureCompress({encoder:sharp,targetFormat:'webp',resize:[2048,2048],quality:90}),prune(),dedup());
await MeshoptEncoder.ready;
await doc.transform(meshopt({encoder:MeshoptEncoder,level:'high'}));
await fs.mkdir('public/assets/models',{recursive:true});
await io.write(output,doc);
console.log(JSON.stringify({output,vertices,triangles,bytes:(await fs.stat(output)).size,hand}));
