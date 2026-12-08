import type { Point3 } from "./math";

export type SkinVariant = "classic" | "slim";
export type BodyPart = "head" | "torso" | "leftArm" | "rightArm" | "leftLeg" | "rightLeg";
export type MeshGeometry = { vertices: Float32Array; indices: Uint16Array };
export type SkinMesh = MeshGeometry & { part: BodyPart; layer: "base" | "outer" };
type AtlasPoint = readonly [number, number];
export type AtlasRect = readonly [number, number, number, number];
export type BoxFace = "west" | "front" | "east" | "back" | "top" | "bottom";

// Coordinates are in image pixels, from the top left. The first four faces wrap
// horizontally around the box. The unfolded lid and sole fill the strip above.
export function boxAtlas([u,v]: AtlasPoint, [w,h,d]: Point3): Record<BoxFace, AtlasRect> {
  return {
    west: [u,v+d,d,h], front: [u+d,v+d,w,h],
    east: [u+d+w,v+d,d,h], back: [u+2*d+w,v+d,w,h],
    top: [u+d,v,w,d], bottom: [u+d+w,v,w,d],
  };
}

// Three signed axes per face: outward normal, right in the face, up in the face.
const frames: ReadonlyArray<readonly [BoxFace, Point3, Point3, Point3]> = [
  ["front",  [0,0,1],  [1,0,0],  [0,1,0]],
  ["back",   [0,0,-1], [-1,0,0], [0,1,0]],
  ["west",   [-1,0,0], [0,0,1],  [0,1,0]],
  ["east",   [1,0,0],  [0,0,-1], [0,1,0]],
  ["top",    [0,1,0],  [1,0,0],  [0,0,-1]],
  ["bottom", [0,-1,0], [1,0,0],  [0,0,1]],
];
const corners = [[-1,1],[-1,-1],[1,-1],[1,1]] as const;

export function boxMesh(center: Point3, dimensions: Point3, origin: AtlasPoint, uvSize: Point3,
  atlasWidth = 64, atlasHeight = 64, mirror = false): MeshGeometry {
  const atlas=boxAtlas(origin,uvSize), vertices=new Float32Array(24*8), indices=new Uint16Array(36);
  let faceIndex=0, i=0;
  for (const [name, normal, right, up] of frames) {
    const [u,v,w,h]=atlas[name];
    for (const [cx,cy] of corners) {
      for (let axis=0; axis<3; axis++) {
        const sign=normal[axis] + cx*right[axis] + cy*up[axis];
        vertices[i++] = center[axis] + sign * dimensions[axis]/2 * (mirror && axis===0 ? -1 : 1);
      }
      vertices[i++]=normal[0]*(mirror ? -1 : 1); vertices[i++]=normal[1]; vertices[i++]=normal[2];
      vertices[i++]=(u + (cx>0 ? w : 0))/atlasWidth;
      const bottomOfRect = name==="bottom" ? cy>0 : cy<0;
      vertices[i++]=(v + (bottomOfRect ? h : 0))/atlasHeight;
    }
    const first=faceIndex*4;
    indices.set(mirror ? [first,first+2,first+1,first,first+3,first+2] : [first,first+1,first+2,first,first+2,first+3],faceIndex*6);
    faceIndex++;
  }
  return { vertices,indices };
}

export type SkinBox = {part:BodyPart; size:Point3; center:Point3; base:AtlasPoint; outer:AtlasPoint};
export function skinLayout(variant: SkinVariant): SkinBox[] {
  const width=variant==="slim" ? 3 : 4;
  const armCenter=(width-2)/2;
  return [
    {part:"head", size:[8,8,8], center:[0,4,0], base:[0,0], outer:[32,0]},
    {part:"torso", size:[8,12,4], center:[0,0,0], base:[16,16], outer:[16,32]},
    {part:"rightArm", size:[width,12,4], center:[-armCenter,-4,0], base:[40,16], outer:[40,32]},
    {part:"leftArm", size:[width,12,4], center:[armCenter,-4,0], base:[32,48], outer:[48,48]},
    {part:"rightLeg", size:[4,12,4], center:[0,-6,0], base:[0,16], outer:[0,32]},
    {part:"leftLeg", size:[4,12,4], center:[0,-6,0], base:[16,48], outer:[0,48]},
  ];
}

const variants = new Map<SkinVariant, readonly SkinMesh[]>();
export function skinMeshes(variant: SkinVariant): readonly SkinMesh[] {
  const cached=variants.get(variant);
  if (cached) return cached;
  const meshes: SkinMesh[]=[];
  for (const part of skinLayout(variant)) {
    const inflation=part.part==="head" ? 1 : .5;
    const outer:Point3=[part.size[0]+inflation,part.size[1]+inflation,part.size[2]+inflation];
    meshes.push({part:part.part,layer:"base",...boxMesh(part.center,part.size,part.base,part.size)});
    meshes.push({part:part.part,layer:"outer",...boxMesh(part.center,outer,part.outer,part.size)});
  }
  variants.set(variant,meshes);
  return meshes;
}
