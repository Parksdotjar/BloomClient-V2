export async function cosmeticsAccess(call, profileId, profileName) {
  const challenge = await call('/v1/cosmetics/auth/challenge','POST',{profileId});
  const challengeBody = challenge.body ?? challenge.data;
  if (challenge.status !== 201 || typeof challengeBody?.serverId !== 'string') throw new Error('Cosmetics challenge failed');
  const exchange = await call('/v1/cosmetics/auth/session','POST',{serverId:challengeBody.serverId,profileName});
  const exchangeBody = exchange.body ?? exchange.data;
  if (exchange.status !== 201 || typeof exchangeBody?.token !== 'string') throw new Error('Cosmetics proof exchange failed');
  return exchangeBody.token;
}
