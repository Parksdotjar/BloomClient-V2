import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';

export class ApiError extends Error {
  constructor(status, code) { super(code); this.status = status; }
}
export const requireValue = (condition, code = 'invalid_request') => {
  if (!condition) throw new ApiError(400, code);
};
export function uuid(value) {
  const compact = typeof value === 'string' ? value.replaceAll('-', '').toLowerCase() : '';
  requireValue(/^[a-f0-9]{32}$/.test(compact), 'invalid_uuid');
  return compact;
}
const crcTable = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = (n & 1) ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Restrict exports to non-interlaced 8-bit RGB/RGBA PNGs. Validate the decoded
// allocation and every chunk before native clients ever decode these assets.
export function validatePng(bytes, maxBytes = 8 * 1024 * 1024) {
  requireValue(Buffer.isBuffer(bytes) && bytes.length <= maxBytes && bytes.length >= 45, 'invalid_png_size');
  requireValue(bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])), 'invalid_png');
  let offset = 8, header, ended = false, idatEnded = false;
  const compressed = [];
  while (offset < bytes.length) {
    requireValue(offset + 12 <= bytes.length, 'truncated_png');
    const length = bytes.readUInt32BE(offset);
    requireValue(length <= maxBytes && offset + 12 + length <= bytes.length, 'truncated_png');
    const type = bytes.toString('ascii', offset + 4, offset + 8);
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    requireValue(crc32(bytes.subarray(offset + 4, offset + 8 + length)) === bytes.readUInt32BE(offset + 8 + length), 'png_checksum');
    requireValue(header || type === 'IHDR', 'png_header_missing');
    if (type === 'IHDR') {
      requireValue(!header && length === 13, 'invalid_png_header');
      const width = data.readUInt32BE(0), height = data.readUInt32BE(4);
      requireValue(width > 0 && height > 0 && width <= 4096 && height <= 4096, 'png_dimensions');
      requireValue(data[8] === 8 && [2,6].includes(data[9]) && data[10] === 0 && data[11] === 0 && data[12] === 0, 'unsupported_png_encoding');
      header = { width, height, channels: data[9] === 6 ? 4 : 3 };
    } else if (type === 'IDAT') {
      requireValue(!idatEnded, 'noncontiguous_png_data');
      compressed.push(data);
    } else if (type === 'IEND') {
      requireValue(length === 0 && compressed.length > 0, 'invalid_png_end');
      ended = true;
    } else {
      requireValue(type[0] === type[0].toLowerCase() || type === 'PLTE', 'unknown_png_chunk');
      if (compressed.length) idatEnded = true;
    }
    offset += length + 12;
    if (ended) break;
  }
  requireValue(ended && offset === bytes.length, 'invalid_png_end');
  const row = header.width * header.channels + 1;
  let decoded;
  try { decoded = inflateSync(Buffer.concat(compressed), { maxOutputLength: row * header.height }); }
  catch { throw new ApiError(400, 'invalid_png_data'); }
  requireValue(decoded.length === row * header.height, 'invalid_png_data');
  for (let y = 0; y < header.height; y++) requireValue(decoded[y * row] <= 4, 'invalid_png_filter');
  return { width: header.width, height: header.height, sha256: createHash('sha256').update(bytes).digest('hex') };
}

export function decodeAsset(value, maxBytes) {
  // A repeated capture group over a 4K PNG can exhaust V8's regexp stack.
  requireValue(typeof value === 'string' && value.length % 4 === 0 && value.length <= Math.ceil(maxBytes / 3) * 4 && /^[A-Za-z0-9+/]*={0,2}$/.test(value), 'invalid_base64');
  return Buffer.from(value, 'base64');
}
export function validateCape(input) {
  requireValue(typeof input?.name === 'string' && input.name.trim().length >= 1 && input.name.trim().length <= 64, 'invalid_name');
  const texture = decodeAsset(input.texture, 40 * 1024 * 1024);
  const still = validatePng(texture, 40 * 1024 * 1024);
  requireValue(still.width === still.height * 2 && still.width >= 64 && still.width <= 4096 && still.width % 64 === 0, 'invalid_cape_dimensions');
  let elytra = null, elytraInfo = null;
  if (input.elytra != null) {
    elytra = decodeAsset(input.elytra, 40 * 1024 * 1024);
    elytraInfo = validatePng(elytra, 40 * 1024 * 1024);
    requireValue(elytraInfo.width === elytraInfo.height * 2 && elytraInfo.width >= 64 && elytraInfo.width <= 4096 && elytraInfo.width % 64 === 0, 'invalid_elytra_dimensions');
  }
  let atlas, animation = null;
  requireValue((input.animation == null) === (input.atlas == null), 'invalid_animation');
  if (input.animation != null) {
    const a = input.animation;
    for (const key of ['frameCount','columns','rows','frameWidth','frameHeight']) requireValue(Number.isInteger(a[key]) && a[key] > 0, 'invalid_animation');
    requireValue(a.frameWidth <= 2048 && a.frameCount <= 120 && a.columns * a.rows >= a.frameCount && a.frameWidth === still.width && a.frameHeight === still.height, 'invalid_animation');
    requireValue(Number.isFinite(a.fps) && a.fps >= 1 && a.fps <= 30 && typeof a.loop === 'boolean', 'invalid_animation');
    requireValue(a.frameWidth * a.frameHeight * a.frameCount * 4 <= 32 * 1024 * 1024, 'animation_memory_limit');
    atlas = decodeAsset(input.atlas, 32 * 1024 * 1024);
    const info = validatePng(atlas, 32 * 1024 * 1024);
    requireValue(info.width <= 4096 && info.height <= 4096 && info.width * info.height <= 8388608 && info.width === a.columns * a.frameWidth && info.height === a.rows * a.frameHeight, 'atlas_dimensions');
    animation = { frameCount:a.frameCount, columns:a.columns, rows:a.rows, frameWidth:a.frameWidth, frameHeight:a.frameHeight, fps:a.fps, loop:a.loop, sha256:info.sha256 };
  }
  let detail=null;
  if(input.detail!=null){
    requireValue(animation && animation.frameCount>=2,'invalid_cape_detail');
    detail=decodeAsset(input.detail,32*1024*1024);
    validateDetail(detail,animation);
  }else requireValue(input.animation?.detailWidth==null,'missing_cape_detail');
  return { name: input.name.trim(), detail, texture, elytra, atlas, animation, width: still.width, height: still.height, sha256: still.sha256,
    elytraWidth: elytraInfo?.width || null, elytraHeight: elytraInfo?.height || null, elytraSha256: elytraInfo?.sha256 || null };
}
// DCH1: big-endian width, height and count (u16), then length-prefixed
// independent still frames (u32). A zero length holds the last frame.
function validateDetail(bytes,animation) {
  const check=ok=>requireValue(ok,'invalid_cape_detail');
  check(bytes.length>=10 && bytes.length<=32*1024*1024 && bytes.toString('ascii',0,4)==='DCH1');
  const w=bytes.readUInt16BE(4), h=bytes.readUInt16BE(6), count=bytes.readUInt16BE(8);
  check([160,200,240,320,480,640,960,1280].includes(w)&&h*5===w*8&&count===animation.frameCount);
  let pos=10;
  for(let i=0;i<count;i++){
    check(pos+4<=bytes.length);
    const n=bytes.readUInt32BE(pos);pos+=4;
    if(!n){check(i>0);continue;}
    check(n>=24&&n<=12*1024*1024&&pos+n<=bytes.length);
    const frame=bytes.subarray(pos,pos+n);pos+=n;
    if(frame[0]===137){
      check(frame.readUInt32BE(16)===w&&frame.readUInt32BE(20)===h);
      validatePng(frame,12*1024*1024);
      continue;
    }
    // Chromium canvas exports a single baseline, 8-bit, three-component JPEG.
    check(frame.readUInt16BE(0)===0xffd8&&frame.readUInt16BE(n-2)===0xffd9);
    let cursor=2,dimensions=false,scan=false,quant=false,huffman=false;
    while(cursor+4<n){
      const marker=frame.readUInt16BE(cursor),length=frame.readUInt16BE(cursor+2);
      check(length>=2&&cursor+2+length<=n-2);
      if(marker===0xffc0){
        check(!dimensions&&length===17&&frame[cursor+4]===8&&frame[cursor+9]===3&&
          frame.readUInt16BE(cursor+5)===h&&frame.readUInt16BE(cursor+7)===w);
        dimensions=true;
      }else if(marker===0xffda){
        check(dimensions&&length===12&&quant&&huffman);
        cursor+=length+2;
        check(cursor<n-2);
        while(cursor<n-2){
          if(frame[cursor++]===255)check(frame[cursor++]===0);
        }
        scan=true;break;
      }else if(marker===0xffdb)quant=true;
      else if(marker===0xffc4)huffman=true;
      else check((marker===0xffe0&&length===16)||(marker===0xffe2&&length<=4096&&frame.toString('ascii',cursor+4,cursor+15)==='ICC_PROFILE'));
      cursor+=length+2;
    }
    check(scan&&cursor===n-2);
  }
  check(pos===bytes.length);
  Object.assign(animation,{detailWidth:w,detailHeight:h,detailBytes:bytes.length,
    detailHash:createHash('sha256').update(bytes).digest('hex')});
}
