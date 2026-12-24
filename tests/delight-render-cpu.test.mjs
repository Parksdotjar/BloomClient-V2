import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import { Matrix3, Matrix4, Vector3 } from "three";
import { SkinObject } from "skinview3d/libs/model.js";
import { CharacterMotionClock } from "../src/services/character-motion.ts";

// Load the same TypeScript modules that Vite resolves for the launcher.
const bundle=await build({stdin:{contents:`
  export * from "./src/delight-render/geometry";
  export * from "./src/delight-render/rig";
  export * from "./src/delight-render/skin";
  export * from "./src/delight-render/math";
`,resolveDir:process.cwd()},bundle:true,write:false,format:"esm",platform:"node"});
const {skinMeshes,boxMesh,createRig,normalizeSkinPixels,mat4,transform,multiply,perspective,lookAt}=
  await import("data:text/javascript;base64,"+Buffer.from(bundle.outputFiles[0].contents).toString("base64"));
const close=(a,b,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,`${a} ≠ ${b}`);
const vec=(m,x,y,z)=>new Vector3(x,y,z).applyMatrix4(new Matrix4().fromArray(m));
const local=(parent,pos)=>pos.clone().applyMatrix4(new Matrix4().fromArray(parent).invert());

function compatibilityVertexKey(point, normal){
  return [...point.toArray(),...normal.toArray()].map(n=>Math.round(n*1000)).join(",");
}
for (const variant of ["classic","slim"]) {
  test(variant+" mesh preserves the installed official UV convention and box proportions for all 12 layers",()=>{
    const reference=new SkinObject();
    reference.modelType=variant==="slim"?"slim":"default";
    reference.updateMatrixWorld(true);
    const meshes=skinMeshes(variant);
    assert.equal(meshes,skinMeshes(variant));
    assert.equal(meshes.length,12);
    for(const mesh of meshes){
      const part=reference[mesh.part==="torso"?"body":mesh.part];
      const old=mesh.layer==="base"?part.innerLayer:part.outerLayer;
      const geometry=old.geometry.attributes;
      const toPart=part.matrixWorld.clone().invert().multiply(old.matrixWorld);
      const normalToPart=new Matrix3().getNormalMatrix(toPart);
      const expected=new Map();
      for(let i=0;i<geometry.position.count;i++){
        const position=new Vector3().fromBufferAttribute(geometry.position,i).applyMatrix4(toPart);
        const normal=new Vector3().fromBufferAttribute(geometry.normal,i).applyNormalMatrix(normalToPart);
        expected.set(compatibilityVertexKey(position,normal),[geometry.uv.getX(i),1-geometry.uv.getY(i)]);
      }
      for(let i=0;i<mesh.vertices.length;i+=8){
        const p=new Vector3().fromArray(mesh.vertices,i), n=new Vector3().fromArray(mesh.vertices,i+3);
        const uv=expected.get(compatibilityVertexKey(p,n));
        assert.ok(uv,mesh.part+" "+mesh.layer+" vertex missing");
        close(mesh.vertices[i+6],uv[0]); close(mesh.vertices[i+7],uv[1]);
      }
    }
  });
}

test("cube triangles face outward, including a reflected cosmetic with asymmetric UV bounds",()=>{
  for(const mirrored of [false,true]){
    const {vertices,indices}=boxMesh([2,1,-4],[3,8,4],[11,7],[3,8,4],64,32,mirrored);
    for(let k=0;k<indices.length;k+=3){
      const a=new Vector3().fromArray(vertices,8*indices[k]);
      const b=new Vector3().fromArray(vertices,8*indices[k+1]);
      const c=new Vector3().fromArray(vertices,8*indices[k+2]);
      const n=new Vector3().fromArray(vertices,8*indices[k]+3);
      close(b.sub(a).cross(c.sub(a)).normalize().dot(n),1);
    }
  }
});

test("connected breathing moves the neck, shoulders, torso anchors and pelvis exactly once without lifting feet",()=>{
  const rig=createRig(), m=rig.matrices, clock=new CharacterMotionClock("normal",false,444);
  const legs=[...m.leftLeg,...m.rightLeg];
  const pointers=Object.values(m);
  let low=Infinity, high=-Infinity;
  for(let t=0;t<=450000;t+=80){
    const {pose,gesture}=clock.update(t,0);
    rig.update(pose);
    if(gesture===null){
      low=Math.min(low,m.upper[13]); high=Math.max(high,m.upper[13]);
    }
    for(const [name,y,z] of [["head",12,0],["leftArm",10,0],["rightArm",10,0],["cape",12,-2],["elytra",12,-2],["back",7,-2]]){
      const bind=local(m.upper,vec(m[name],0,0,0));
      close(bind.y,y);close(bind.z,z);
    }
    const hat=local(m.head,vec(m.hat,0,0,0));
    close(hat.x,0);close(hat.y,7.375);close(hat.z,0);
    // Breathing has both hands beside the torso. Gesture contact is checked
    // separately with the real three-dimensional arm and chest geometry.
    if(gesture===null){
      for(const x of [-4,0,4]) for(const z of [-2,2]){
        const hip=vec(m.torso,x,-6,z);assert.ok(hip.y<=12.00001);
        assert.ok(hip.y>10.65);
      }
      for(const side of [1,-1]){
        const arm=side===1?m.leftArm:m.rightArm;
        const elbowAngle=side===1?pose.leftArmZ:pose.rightArmZ;
        // Solid contact is independent of transparency in the sleeve/jacket overlay.
        for(const variant of ["classic","slim"]){
          const width=variant==="classic"?4:3;
          const armCenter=side*((width-2)/2);
          for(const y of [4.9,5.6]) for(const z of [-1.2,1.2]){
            const skinPoint=local(arm,vec(m.torso,side*3.96,y,z));
            assert.ok(Math.abs(skinPoint.x-armCenter)<=width/2 && Math.abs(skinPoint.y+4)<=6 && Math.abs(skinPoint.z)<=2);
          }
          const wrist=local(m.torso,vec(arm,armCenter-side*width/2,-10,0));assert.ok(side*wrist.x>=4);
          assert.ok(side*elbowAngle>0);
        }
      }
    }
    assert.deepEqual([...m.leftLeg,...m.rightLeg],legs);
    for(let i=0;i<pointers.length;i++)assert.equal(Object.values(m)[i],pointers[i]);
  }
  close(high-low,.78,.002);
  const peak=clock.update(451120,0).pose;
  rig.update(peak);
  const prior=Object.values(m).map(matrix=>matrix.slice());
  for(let i=0;i<600;i++)rig.update(peak);
  prior.forEach((matrix,i)=>assert.deepEqual(Object.values(m)[i],matrix));
  const isolated={...peak,headPitch:0,headYaw:0,headRoll:0,shoulderLift:.78};
  rig.update(isolated);
  const headLocal=new Matrix4().fromArray(m.upper).invert().multiply(new Matrix4().fromArray(m.head));
  close(Math.asin(-headLocal.elements[9])*180/Math.PI,-1.2,.001);
});

test("legacy opposite limbs mirror the correct faces and convert the HD sheet without losing texels",()=>{
  for(const scale of [1,2]){
    const width=64*scale,height=32*scale,raw=new Uint8ClampedArray(width*height*4);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++)raw.set([x,y,77,255],4*(y*width+x));
    raw[3]=0;
    const {pixels,variant}=normalizeSkinPixels(raw,width,height);
    assert.equal(variant,"classic");assert.equal(pixels.length,4*width*width);
    for(const [dx,dy,sx,sy] of [[36,52,47,20],[32,52,51,20],[44,52,55,20],[20,52,7,20],[24,52,3,20]]){
      const offset=4*(dy*scale*width+dx*scale);
      assert.deepEqual([...pixels.slice(offset,offset+4)],[sx*scale+scale-1,sy*scale,77,255]);
    }
  }
});

test("base opacity, outer cutout/blend, legacy flat imports and explicit model selection remain distinct",()=>{
  const raw=new Uint8ClampedArray(64*64*4);
  const idx=(x,y)=>4*(y*64+x);
  raw.set([42,15,88,21],idx(8,8));
  raw.set([20,44,74,127],idx(40,8));
  raw[idx(20,36)+3]=255;
  const modern=normalizeSkinPixels(raw,64,64,"classic");
  assert.deepEqual([...modern.blended],["head"]);
  assert.equal(modern.variant,"classic");assert.equal(raw[idx(8,8)+3],255);
  assert.equal(raw[idx(40,8)+3],127);assert.ok(modern.hasOverlay && modern.translucent);
  const blank=new Uint8ClampedArray(64*64*4);
  assert.equal(normalizeSkinPixels(blank,64,64).variant,"slim");
  assert.equal(normalizeSkinPixels(new Uint8ClampedArray(64*64*4),64,64,"classic").variant,"classic");
  const full=new Uint8ClampedArray(64*64*4).fill(133);
  for(let i=3;i<full.length;i+=4)full[i]=255;
  const flat=normalizeSkinPixels(full,64,64);
  assert.equal(flat.variant,"classic");assert.equal(flat.hasOverlay,false);assert.equal(flat.translucent,false);
  assert.equal(flat.pixels[idx(40,8)+3],0);assert.equal(flat.pixels[idx(8,8)+3],255);
  assert.throws(()=>normalizeSkinPixels(blank,63,63));
});

test("view, projection and aliasing are independent of character matrices",()=>{
  const a=transform(mat4(),2,4,-9,.3,-1,.44), b=transform(mat4(),-7,-2,33,.7,.6,-2);
  const reference=new Matrix4().fromArray(a).multiply(new Matrix4().fromArray(b));
  const expected=multiply(mat4(),a,b);
  expected.forEach((v,i)=>close(v,reference.elements[i]));
  assert.deepEqual(multiply(a,a,b),expected);
  const view=lookAt(mat4(),[2,9,49],[0,15,0]);
  const origin=vec(view,2,9,49);
  close(origin.length(),0);
  assert.ok(vec(view,0,15,0).z<0);
  const proj=perspective(mat4(),Math.PI/2,1.5,.1,100);
  close(vec(proj,0,0,-.1).z,-1);close(vec(proj,0,0,-100).z,1);
});
