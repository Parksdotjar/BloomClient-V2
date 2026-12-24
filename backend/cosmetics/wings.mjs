import { ApiError, requireValue, uuid } from './assets.mjs';

const idPattern = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const revisionPattern = /^[a-f0-9]{64}$/;
const colorPattern = /^#[a-fA-F0-9]{6}$/;

// Included with the client. The Studio publication gate still applies, and a
// later revision must be reviewed separately. Never backfill or auto-equip.
const includedItems = [
  { category: 'hats', slot: 'hat', id: 'santa-hat', revision: '745f8a0faff928d448a582067a3056e4f33d0c77c97416021ed9f4f017677932' },
  { category: 'hats', slot: 'hat', id: 'mochi-cat-ears', revision: '66a235cd1b7580b3b81624aa103d7c66c7397461bab177a0140149a1a3b8d81d' },
  { category: 'wings', slot: 'back', id: 'mochi-tail', revision: '081c4bac3210f3bf13d81e3d258ae2b5af1ec4d8ba9cda5b033f08f54b2f0bde' },
];

function itemKey(value) {
  requireValue(value && typeof value.id === 'string' && idPattern.test(value.id), 'invalid_wing_id');
  requireValue(typeof value.revision === 'string' && revisionPattern.test(value.revision), 'invalid_wing_revision');
  return { id: value.id, revision: value.revision };
}

const auraBounds = {density:[10,100],size:[50,150],spread:[50,150],opacity:[10,100],speed:[50,200],sway:[0,200]};
function colors(value, hat, back, sparkles, aura) {
  if (aura) {
    const settings = value?.aura;
    requireValue(settings && typeof settings === 'object' && Object.keys(settings).length === 6 &&
      Object.keys(value).length === 3 && ['left','right'].every(k => typeof value[k] === 'string' && colorPattern.test(value[k])), 'invalid_aura');
    const normalized = {};
    for (const [key,[min,max]] of Object.entries(auraBounds)) {
      const n = settings[key];
      requireValue(Number.isInteger(n) && n >= min && n <= max && n % 5 === 0, 'invalid_aura');
      normalized[key] = n;
    }
    return {left:value.left.toLowerCase(), right:value.right.toLowerCase(), aura:normalized};
  }
  const keys = back ? ["left", "right", "trim", "rightOuter", "plunger"] : hat ? ["left", "right", "trim", "rightOuter"] : ['left', 'right', 'trim'];
  if (sparkles) keys.push('sparkle');
  requireValue(value && typeof value === 'object' && Object.keys(value).length === keys.length, 'invalid_wing_colors');
  requireValue(keys.every(key => typeof value[key] === 'string' && colorPattern.test(value[key])), 'invalid_wing_colors');
  return Object.fromEntries(keys.map(key => [key, value[key].toLowerCase()]));
}

// The two palette layouts coexist on older and newer clients. Keep them
// independent so saving on an old build cannot erase a custom sparkle color.
// ":" is outside the item ID alphabet, so the preference keys cannot collide.
function preferenceKey(id, defaults) {
  return defaults.sparkle ? id + ':sparkle' : id;
}

function configuredColors(row, defaults) {
  if (!row.owner) return null;
  if (defaults.sparkle && row.sparkleColors) return JSON.parse(row.sparkleColors);
  if (!row.configured) return null;
  const saved = JSON.parse(row.configured);
  if (!defaults.sparkle) return saved;
  // Only the legacy Yuletide revision used white as a placeholder.
  if (row.id === 'yuletide-wings') {
    for (const key of ['left', 'right', 'trim']) {
      if (saved[key] === '#ffffff') saved[key] = defaults[key];
    }
  }
  return { ...saved, sparkle: defaults.sparkle };
}

export class WingStorage {
  constructor(db, transaction, category = 'wings') {
    this.db = db;
    this.gifts = includedItems.filter(item => item.category === category);
    this.hat = category === 'hats';
    this.prefix = { wings: 'wing_', hats: 'hat_', buddies: 'buddy_', auras: 'aura_' }[category];
    if (!this.prefix) throw new Error('Unknown equipment category');
    this.transaction = transaction;
    const schema = (
      'CREATE TABLE IF NOT EXISTS wing_revisions (' +
      'id TEXT NOT NULL, revision TEXT NOT NULL, name TEXT NOT NULL, colors TEXT NOT NULL, ' +
      'published INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(id,revision)); ' +
      'CREATE TABLE IF NOT EXISTS wing_claims (uuid TEXT NOT NULL,id TEXT NOT NULL,PRIMARY KEY(uuid,id)); ' +
      'CREATE TABLE IF NOT EXISTS wing_colors (uuid TEXT NOT NULL,id TEXT NOT NULL,colors TEXT NOT NULL,PRIMARY KEY(uuid,id)); ' +
      'CREATE TABLE IF NOT EXISTS wing_equipment (' +
      'uuid TEXT PRIMARY KEY,id TEXT NOT NULL,revision TEXT NOT NULL,colors TEXT NOT NULL,' +
      'FOREIGN KEY(id,revision) REFERENCES wing_revisions(id,revision));'
    );
    db.exec(this.sql(schema));
  }

  sql(statement) {
    return statement.replaceAll('wing_', this.prefix);
  }

  prepare(statement) {
    return this.db.prepare(this.sql(statement));
  }

  available({id, revision}) {
    return !!this.prepare('SELECT 1 FROM wing_revisions WHERE id=? AND revision=? AND published=1').get(id, revision);
  }

  included(player, id, revision) {
    return !!player && this.gifts.some(item => item.id === id && item.revision === revision);
  }

  owns(player, id, revision) {
    if (this.included(player, id, revision) && this.available({ id, revision })) return true;
    return !!this.prepare('SELECT 1 FROM wing_claims WHERE uuid=? AND id=?').get(player, id);
  }

  stage(value) {
    const { id, revision } = itemKey(value);
    requireValue(typeof value.name === 'string' && !!value.name.trim() && value.name.length <= 120, 'invalid_wing_name');
    const gift = this.gifts.find(item => item.id === id && item.revision === revision);
    if (gift) requireValue((value.slot ?? (this.hat ? 'hat' : undefined)) === gift.slot, 'invalid_wing_slot');
    requireValue((this.prefix === 'aura_') === (value.slot === 'aura'), 'invalid_wing_slot');
    const sparkles = this.prefix === 'wing_' && value.slot === undefined && value.defaults?.sparkle !== undefined;
    const defaults = colors(value.defaults, this.hat, this.prefix === 'wing_' && value.slot === 'back', sparkles, this.prefix === 'aura_');
    const name = value.name.trim();
    return this.transaction(() => {
      const previous = this.prepare('SELECT * FROM wing_revisions WHERE id=? AND revision=?').get(id, revision);
      if (previous) {
        if (previous.name !== name || previous.colors !== JSON.stringify(defaults)) throw new ApiError(409, 'immutable_wing_revision');
        return { id, revision, published: !!previous.published };
      }
      this.prepare('INSERT INTO wing_revisions(id,revision,name,colors) VALUES(?,?,?,?)')
        .run(id, revision, name, JSON.stringify(defaults));
      return { id, revision, published: false };
    });
  }

  publish(value) {
    const { id, revision } = itemKey(value);
    const change = this.prepare('UPDATE wing_revisions SET published=1 WHERE id=? AND revision=?').run(id, revision);
    if (!change.changes) throw new ApiError(404, 'wing_draft_required');
    return { id, revision, published: true };
  }

  catalog(player, ownedOnly) {
    // Included items have no claim row. Scope saved colors directly to the
    // authenticated player and apply ownership before the catalog limit.
    const gifts = player ? this.gifts : [];
    const included = gifts.map(() => '(r.id=? AND r.revision=?)').join(' OR ') || '0';
    return this.prepare(
      'SELECT * FROM (SELECT r.*, (c.uuid IS NOT NULL OR ' + included + ') AS owner, p.colors AS configured, ' +
      's.colors AS sparkleColors ' +
      'FROM wing_revisions r LEFT JOIN wing_claims c ON c.id=r.id AND c.uuid=? ' +
      'LEFT JOIN wing_colors p ON p.id=r.id AND p.uuid=? ' +
      "LEFT JOIN wing_colors s ON s.id=r.id||':sparkle' AND s.uuid=? WHERE r.published=1) " +
      'WHERE (?=0 OR owner) ORDER BY name,revision LIMIT 1000'
    ).all(...gifts.flatMap(item => [item.id, item.revision]), player, player, player, +ownedOnly).map(row => {
      const defaults = JSON.parse(row.colors);
      const configured = configuredColors(row, defaults);
      return { id: row.id, revision: row.revision, name: row.name, defaults, owned: !!row.owner, configured };
    });
  }

  claim(player, value) {
    const key = itemKey(value);
    return this.transaction(() => {
      if (!this.available(key)) throw new ApiError(404, 'wing_unavailable');
      if (!this.included(player, key.id, key.revision)) {
        this.prepare('INSERT OR IGNORE INTO wing_claims VALUES(?,?)').run(player, key.id);
      }
      return key;
    });
  }

  equip(player, value) {
    if (value?.id === null) {
      this.prepare('DELETE FROM wing_equipment WHERE uuid=?').run(player);
      return null;
    }
    const key = itemKey(value);
    return this.transaction(() => {
      if (!this.available(key)) throw new ApiError(404, 'wing_unavailable');
      if (!this.owns(player, key.id, key.revision)) throw new ApiError(403, 'wing_not_owned');
      const revision = this.prepare('SELECT colors FROM wing_revisions WHERE id=? AND revision=?').get(key.id, key.revision);
      const defaults = JSON.parse(revision.colors);
      const selected = colors(value.colors, this.hat, Object.hasOwn(defaults, 'plunger'), Object.hasOwn(defaults, 'sparkle'), this.prefix === 'aura_');
      this.prepare('INSERT INTO wing_equipment VALUES(?,?,?,?) ON CONFLICT(uuid) DO UPDATE SET ' +
        'id=excluded.id,revision=excluded.revision,colors=excluded.colors')
        .run(player, key.id, key.revision, JSON.stringify(selected));
      this.prepare('INSERT INTO wing_colors VALUES(?,?,?) ON CONFLICT(uuid,id) DO UPDATE SET colors=excluded.colors')
        .run(player, preferenceKey(key.id, defaults), JSON.stringify(selected));
      return { ...key, colors: selected };
    });
  }

  equipped(player) {
    const row = this.prepare(
      'SELECT e.* FROM wing_equipment e JOIN wing_revisions r ON r.id=e.id AND r.revision=e.revision ' +
      'WHERE e.uuid=? AND r.published=1'
    ).get(player);
    return row ? { id: row.id, revision: row.revision, colors: JSON.parse(row.colors) } : null;
  }
}

export async function wingRequest(path, method, { store, request, url, json, response, owner, identity, readBody, limit }) {
  const category = /^\/v1\/(?:admin\/studio\/)?(wings|hats|buddies|auras)(?:\/|$)/.exec(path)?.[1];
  const wings = store[category];
  const playerPath = '/v1/' + category + '/';
  const studioPath = '/v1/admin/studio/' + category;
  if (!wings) throw new ApiError(503, 'wings_unavailable');
  let result;
  if (path === studioPath && method === 'PUT') {
    await owner(request);
    result = wings.stage(await readBody(request, 2048));
  } else if (path === studioPath + '/publish' && method === 'POST') {
    await owner(request);
    result = wings.publish(await readBody(request, 1024));
  } else if (path === playerPath + 'shop' && method === 'GET') {
    result = { items: wings.catalog(request.headers.authorization ? await identity(request) : null, false) };
  } else if (path === playerPath + 'locker' && method === 'GET') {
    const player = await identity(request);
    result = { items: wings.catalog(player, true), equipped: wings.equipped(player) };
  } else if (path === playerPath + 'claim' && method === 'POST') {
    const body = await readBody(request, 1024);
    const player = await identity(request);
    limit(category + '-claim:' + player, 30);
    result = wings.claim(player, body);
  } else if (path === playerPath + 'equipped' && method === 'PUT') {
    const body = await readBody(request, 2048);
    const player = await identity(request);
    limit(category + '-equip:' + player, 30);
    result = { equipped: wings.equip(player, body) };
  } else if (path === playerPath + 'equipped' && method === 'GET') {
    const players = [...new Set((url.searchParams.get('uuids') || '').split(',').map(uuid))];
    requireValue(players.length > 0 && players.length <= 100, 'invalid_batch');
    result = { items: players.flatMap(player => {
      const current = wings.equipped(player);
      return current ? [{ uuid: player, ...current }] : [];
    }) };
  } else throw new ApiError(404, 'not_found');
  json(response, 200, result);
}
