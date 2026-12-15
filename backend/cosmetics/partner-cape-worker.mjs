import {parentPort, workerData} from 'node:worker_threads';
import {ApiError, validateCape} from './assets.mjs';

try {
  const data = JSON.parse(Buffer.from(workerData.buffer,workerData.byteOffset,workerData.byteLength).toString('utf8'));
  if (!data || Array.isArray(data) || typeof data !== 'object' || data.animation != null || data.atlas != null)
    throw new ApiError(400,'Expected a static partner cape');
  const {expectedAccountId,expectedVersion,requiresCode,shopListed,featured} = data;
  if (expectedAccountId !== undefined && typeof expectedAccountId !== 'string')
    throw new ApiError(400,'Invalid account');
  if (!Number.isSafeInteger(expectedVersion) || ![requiresCode,shopListed,featured].every(v=>typeof v==='boolean'))
    throw new ApiError(400,'Invalid cape settings');
  const cape = validateCape(data);
  parentPort.postMessage({cape,input:{expectedAccountId,expectedVersion,requiresCode,shopListed,featured}});
} catch (error) {
  parentPort.postMessage({error:error instanceof ApiError ? error.message : 'invalid_cape'});
}
