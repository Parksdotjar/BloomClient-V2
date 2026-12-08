/** Column-major WebGL matrices, multiplied as parent * local. Angles are radians. */
export type Mat4 = Float32Array;
export type Point3 = readonly [number, number, number];
export function mat4(): Mat4 { return identity(new Float32Array(16)); }
export function identity(out: Mat4) {
  out.fill(0);
  out[0] = out[5] = out[10] = out[15] = 1;
  return out;
}

export function multiply(out: Mat4, a: Mat4, b: Mat4) {
  // Cache the left columns so both operands can also serve as the destination.
  const a00=a[0], a01=a[1], a02=a[2], a03=a[3], a10=a[4], a11=a[5], a12=a[6], a13=a[7];
  const a20=a[8], a21=a[9], a22=a[10], a23=a[11], a30=a[12], a31=a[13], a32=a[14], a33=a[15];
  for (let c = 0; c < 16; c += 4) {
    const x=b[c], y=b[c+1], z=b[c+2], w=b[c+3];
    out[c]   = a00*x + a10*y + a20*z + a30*w;
    out[c+1] = a01*x + a11*y + a21*z + a31*w;
    out[c+2] = a02*x + a12*y + a22*z + a32*w;
    out[c+3] = a03*x + a13*y + a23*z + a33*w;
  }
  return out;
}

/** Translation followed by yaw (Y), pitch (X), roll (Z). */
export function transform(out: Mat4, x: number, y: number, z: number, pitch = 0, yaw = 0, roll = 0) {
  const cx=Math.cos(pitch), sx=Math.sin(pitch), cy=Math.cos(yaw), sy=Math.sin(yaw);
  const cz=Math.cos(roll), sz=Math.sin(roll);
  out[0]=cy*cz+sy*sx*sz; out[1]=cx*sz; out[2]=cy*sx*sz-sy*cz; out[3]=0;
  out[4]=sy*sx*cz-cy*sz; out[5]=cx*cz; out[6]=sy*sz+cy*sx*cz; out[7]=0;
  out[8]=sy*cx; out[9]=-sx; out[10]=cy*cx; out[11]=0;
  out[12]=x; out[13]=y; out[14]=z; out[15]=1;
  return out;
}

export function perspective(out: Mat4, verticalFov: number, aspect: number, near: number, far: number) {
  const f=1/Math.tan(verticalFov/2);
  out.fill(0);
  out[0]=f/aspect; out[5]=f; out[10]=(far+near)/(near-far); out[11]=-1; out[14]=2*far*near/(near-far);
  return out;
}

export function lookAt(out: Mat4, eye: ArrayLike<number>, target: ArrayLike<number>) {
  let zx=eye[0]-target[0], zy=eye[1]-target[1], zz=eye[2]-target[2];
  const distance=Math.hypot(zx,zy,zz);
  if (!distance) zz=1;
  else { zx/=distance; zy/=distance; zz/=distance; }
  const horizontal=Math.hypot(zz,zx);
  const xx=horizontal ? zz/horizontal : 1, xz=horizontal ? -zx/horizontal : 0;
  const yx=zy*xz, yy=zz*xx-zx*xz, yz=-zy*xx;
  out[0]=xx; out[1]=yx; out[2]=zx; out[3]=0;
  out[4]=0; out[5]=yy; out[6]=zy; out[7]=0;
  out[8]=xz; out[9]=yz; out[10]=zz; out[11]=0;
  out[12]=-(xx*eye[0]+xz*eye[2]);
  out[13]=-(yx*eye[0]+yy*eye[1]+yz*eye[2]);
  out[14]=-(zx*eye[0]+zy*eye[1]+zz*eye[2]); out[15]=1;
  return out;
}
