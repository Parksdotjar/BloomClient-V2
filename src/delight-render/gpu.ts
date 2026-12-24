/** Interleaved xyz, unit normal, top-left-origin UV, with counterclockwise outward faces. */
export type Geometry = { vertices: Float32Array; indices?: Uint16Array | Uint32Array };
export type Surface = {
  geometry: Geometry;
  matrix: Float32Array;
  texture: TexImageSource;
  layer: "opaque" | "cutout" | "outer";
  doubleSided?: boolean;
  opacity?: number;
  packed?: boolean;
  tint?: Float32Array;
  uvTransform?: Float32Array;
  textureVersion?: number;
  translucent?: boolean;
  visible?: boolean;
};

const vertex = `#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec2 uv;
uniform mat4 model, camera;
uniform vec4 atlas;
out vec2 pixel;
out vec3 normal;
void main(){
  gl_Position = camera * model * vec4(p,1.);
  normal = transpose(inverse(mat3(model))) * n;
  pixel = uv * atlas.xy + atlas.zw;
}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D artwork;
uniform vec3 tint, light;
uniform vec2 intensity;
uniform float opacity;
uniform int pass, packedColor;
in vec2 pixel;
in vec3 normal;
out vec4 color;
vec3 linearize(vec3 x){return mix(x / 12.92, pow((x + .055) / 1.055,vec3(2.4)),greaterThan(x,vec3(.04045)));}
vec3 encode(vec3 x){return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,greaterThan(x,vec3(.0031308)));}
void main(){
  vec4 texel=texture(artwork,pixel);
  if(pass==4){if(texel.a<.1) discard; color=vec4(texel.rgb*tint,texel.a*opacity); return;}
  if(pass==1 && texel.a<(packedColor==1?.1:.5)) discard;
  if(pass==2 && texel.a<.999) discard;
  if(pass==3 && (texel.a<=0. || texel.a>=.999)) discard;
  vec3 n=normalize(normal) * (gl_FrontFacing?1.:-1.);
  vec3 pigment=texel.rgb*tint;
  if(packedColor==1) {
    float daylight=.4+.6*(max(0.,dot(n,normalize(vec3(.2,1.,-.7))))+max(0.,dot(n,normalize(vec3(-.2,1.,.7)))));
    pigment *= min(1.,daylight);
  } else {
    pigment=encode(linearize(pigment)*max(0.,intensity.x+intensity.y*max(0.,dot(n,light))));
  }
  color=vec4(pigment,pass==3?texel.a:1.);
}`;

type BufferSet = {
  vao: WebGLVertexArrayObject;
  vertex: WebGLBuffer;
  index: WebGLBuffer | null;
  count: number;
  indexBytes: number;
};
type Texture = { handle: WebGLTexture; version?: number };
type Draw = { mesh: Surface; buffers: BufferSet; image: Texture };
type Triangle = { draw: Draw; first: number; x: number; y: number; z: number; depth: number };
const white = new Float32Array([1, 1, 1]),
  full = new Float32Array([1, 1, 0, 0]);

function allocate<T>(value: T | null) {
  if (!value) throw new Error("WebGL could not allocate a preview resource");
  return value;
}
function link(gl: WebGL2RenderingContext) {
  const program = allocate(gl.createProgram());
  const shaders: WebGLShader[] = [];
  try {
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = allocate(gl.createShader(kind));
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) || "Preview shader compilation failed");
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) || "Preview shader linking failed");
    return program;
  } catch (e) {
    gl.deleteProgram(program);
    throw e;
  } finally {
    for (const shader of shaders) gl.deleteShader(shader);
  }
}

/** Owns the single program and only the current selection's textures, VAOs and buffers. */
export function createGpu(gl: WebGL2RenderingContext) {
  const program = link(gl),
    at = (name: string) => allocate(gl.getUniformLocation(program, name));
  const camera = at("camera"),
    model = at("model"),
    atlas = at("atlas"),
    tint = at("tint"),
    light = at("light");
  const intensity = at("intensity"),
    pass = at("pass"),
    opacity = at("opacity"),
    packed = at("packedColor");
  const buffers = new Map<Float32Array, BufferSet>(),
    textures = new Map<TexImageSource, Texture>();
  let draws: Draw[] = [],
    blended: Triangle[] = [];
  gl.useProgram(program);
  gl.uniform1i(at("artwork"), 0);
  gl.clearColor(0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.activeTexture(gl.TEXTURE0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function freeBuffer(b: BufferSet) {
    gl.deleteVertexArray(b.vao);
    gl.deleteBuffer(b.vertex);
    gl.deleteBuffer(b.index);
  }
  function geometry(g: Geometry) {
    let b = buffers.get(g.vertices);
    if (b) return b;
    const vao = allocate(gl.createVertexArray()),
      vertex = allocate(gl.createBuffer());
    let index: WebGLBuffer | null = null;
    try {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertex);
      gl.bufferData(gl.ARRAY_BUFFER, g.vertices, gl.STATIC_DRAW);
      for (const [attribute, length, offset] of [
        [0, 3, 0],
        [1, 3, 12],
        [2, 2, 24],
      ]) {
        gl.enableVertexAttribArray(attribute);
        gl.vertexAttribPointer(attribute, length, gl.FLOAT, false, 32, offset);
      }
      if (g.indices) {
        index = allocate(gl.createBuffer());
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.indices, gl.STATIC_DRAW);
      }
      b = {
        vao,
        vertex,
        index,
        count: g.indices?.length ?? g.vertices.length / 8,
        indexBytes: g.indices?.BYTES_PER_ELEMENT ?? 0,
      };
      buffers.set(g.vertices, b);
      return b;
    } catch (e) {
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(vertex);
      gl.deleteBuffer(index);
      throw e;
    } finally {
      gl.bindVertexArray(null);
    }
  }
  function texture(mesh: Surface) {
    let entry = textures.get(mesh.texture);
    if (!entry) {
      const handle = allocate(gl.createTexture());
      gl.bindTexture(gl.TEXTURE_2D, handle);
      try {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, mesh.texture);
      } catch (e) {
        gl.deleteTexture(handle);
        throw e;
      }
      entry = { handle, version: mesh.textureVersion };
      textures.set(mesh.texture, entry);
    }
    return entry;
  }
  function select(meshes: readonly Surface[]) {
    const newDraws: Draw[] = [],
      triangles: Triangle[] = [];
    const keepBuffers = new Set<Float32Array>(),
      keepTextures = new Set<TexImageSource>();
    for (const mesh of meshes) {
      keepBuffers.add(mesh.geometry.vertices);
      keepTextures.add(mesh.texture);
      const draw = { mesh, buffers: geometry(mesh.geometry), image: texture(mesh) };
      newDraws.push(draw);
      if (mesh.layer !== "outer" || mesh.translucent === false) continue;
      const { vertices, indices } = mesh.geometry;
      for (let i = 0; i < draw.buffers.count; i += 3) {
        const a = (indices?.[i] ?? i) * 8,
          b = (indices?.[i + 1] ?? i + 1) * 8,
          c = (indices?.[i + 2] ?? i + 2) * 8;
        triangles.push({
          draw,
          first: i,
          x: (vertices[a] + vertices[b] + vertices[c]) / 3,
          y: (vertices[a + 1] + vertices[b + 1] + vertices[c + 1]) / 3,
          z: (vertices[a + 2] + vertices[b + 2] + vertices[c + 2]) / 3,
          depth: 0,
        });
      }
    }
    draws = newDraws;
    blended = triangles;
    for (const [key, b] of buffers)
      if (!keepBuffers.has(key)) {
        freeBuffer(b);
        buffers.delete(key);
      }
    for (const [key, t] of textures)
      if (!keepTextures.has(key)) {
        gl.deleteTexture(t.handle);
        textures.delete(key);
      }
  }
  // Only reuse bindings inside one render. Textures and matrices may mutate between frames.
  let previous: Draw | undefined, previousPass = -1;
  function drawPart(d: Draw, kind: number, first: number, count: number) {
    const { mesh, buffers: b, image } = d;
    const last = previous?.mesh;
    if (previous?.buffers !== b) gl.bindVertexArray(b.vao);
    if (previous?.image !== image) gl.bindTexture(gl.TEXTURE_2D, image.handle);
    if (mesh.textureVersion !== undefined && image.version !== mesh.textureVersion) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, mesh.texture);
      image.version = mesh.textureVersion;
    }
    if (!last || last.doubleSided !== mesh.doubleSided) {
      if (mesh.doubleSided) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
    }
    if (last?.matrix !== mesh.matrix) gl.uniformMatrix4fv(model, false, mesh.matrix);
    if (!last || last.uvTransform !== mesh.uvTransform) gl.uniform4fv(atlas, mesh.uvTransform ?? full);
    if (!last || last.tint !== mesh.tint) gl.uniform3fv(tint, mesh.tint ?? white);
    if (kind === 4) gl.uniform1f(opacity, mesh.opacity ?? 1);
    if (!last || previousPass !== kind) gl.uniform1i(pass, kind);
    if (!last || last.packed !== mesh.packed) gl.uniform1i(packed, mesh.packed ? 1 : 0);
    previous = d;
    previousPass = kind;
    if (b.index)
      gl.drawElements(
        gl.TRIANGLES,
        count,
        b.indexBytes === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
        first * b.indexBytes,
      );
    else gl.drawArrays(gl.TRIANGLES, first, count);
  }
  function render(
    vp: Float32Array,
    eyeDirection: Float32Array,
    key: Float32Array,
    ambient: number,
    directional: number,
  ) {
    previous = undefined;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.useProgram(program);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(camera, false, vp);
    gl.uniform3fv(light, key);
    gl.uniform2f(intensity, ambient, directional);
    // Depth-writing passes establish visibility before translucent pixels are composited.
    for (const d of draws)
      if (d.mesh.visible !== false && d.mesh.opacity === undefined)
        drawPart(d, d.mesh.layer === "opaque" ? 0 : d.mesh.layer === "cutout" ? 1 : 2, 0, d.buffers.count);
    if (draws.some(d => d.mesh.opacity !== undefined)) {
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      for (const d of draws) if (d.mesh.opacity !== undefined && d.mesh.visible !== false)
        drawPart(d, 4, 0, d.buffers.count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    if (blended.length) {
      for (const t of blended) {
        const m = t.draw.mesh.matrix;
        t.depth =
          (m[0] * t.x + m[4] * t.y + m[8] * t.z + m[12]) * eyeDirection[0] +
          (m[1] * t.x + m[5] * t.y + m[9] * t.z + m[13]) * eyeDirection[1] +
          (m[2] * t.x + m[6] * t.y + m[10] * t.z + m[14]) * eyeDirection[2];
      }
      blended.sort((a, b) => a.depth - b.depth);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      for (const t of blended) if (t.draw.mesh.visible !== false) drawPart(t.draw, 3, t.first, 3);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    previous = undefined;
    gl.bindVertexArray(null);
  }
  function dispose() {
    gl.bindVertexArray(null);
    gl.useProgram(null);
    for (const b of buffers.values()) freeBuffer(b);
    for (const t of textures.values()) gl.deleteTexture(t.handle);
    buffers.clear();
    textures.clear();
    draws = [];
    blended = [];
    gl.deleteProgram(program);
  }
  function resources() {
    let geometryBytes = 0,
      textureBytes = 0;
    for (const [vertices, b] of buffers) geometryBytes += vertices.byteLength + b.indexBytes * b.count;
    for (const source of textures.keys()) {
      const width =
        "naturalWidth" in source
          ? source.naturalWidth
          : "videoWidth" in source
            ? source.videoWidth
            : "displayWidth" in source
              ? source.displayWidth
              : source.width;
      const height =
        "naturalHeight" in source
          ? source.naturalHeight
          : "videoHeight" in source
            ? source.videoHeight
            : "displayHeight" in source
              ? source.displayHeight
              : source.height;
      textureBytes += width * height * 4;
    }
    return { programs: 1, geometries: buffers.size, textures: textures.size, geometryBytes, textureBytes };
  }
  return { select, render, dispose, resources };
}
