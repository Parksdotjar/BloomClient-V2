import {crc32, deflateSync, inflateSync} from 'node:zlib';

// Accept bounded RGB scanlines, never an uploaded image container, filename or metadata.
// Only the server writes PNG headers and chunks for the admin viewer.
function chunk(type, data) {
  const block=Buffer.alloc(data.length+12);
  block.writeUInt32BE(data.length);
  block.write(type,4,4,'ascii');
  data.copy(block,8);
  block.writeUInt32BE(crc32(block.subarray(4,-4)),block.length-4);
  return block;
}
export function reportPng({width,height,pixels}) {
  const length=height*(1+3*width);
  const compressed=Buffer.from(pixels,'base64');
  if (compressed.length>192*1024 || compressed.toString('base64')!==pixels) throw Error();
  const {buffer,engine}=inflateSync(compressed,{maxOutputLength:length,info:true});
  if (buffer.length!==length || engine.bytesWritten!==compressed.length) throw Error();
  for(let offset=0;offset<length;offset+=1+3*width)if(buffer[offset]!==0)throw Error();
  const header=Buffer.alloc(13);
  header.writeUInt32BE(width);header.writeUInt32BE(height,4);
  header[8]=8;header[9]=2;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(buffer)),chunk('IEND',Buffer.alloc(0))]);
}
