// Real cosmetic assets and React UI with an isolated native account fixture.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
const page = await browser.newPage({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36", viewport: { width: 1440, height: 1000 } });
await page.exposeFunction('capturePickerView', async () => (await page.screenshot()).toString('base64'));
const url = process.env.BLOOM_TEST_URL || 'http://localhost:1420';
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.route('**/*', route => route.request().url().startsWith(url) || route.request().url().startsWith('data:') ? route.continue() : route.abort());
const mochi = process.argv.find(arg => ['--mochi-cat-ears', '--mochi-tail'].includes(arg))?.slice(2);
const back = mochi === 'mochi-tail' || process.argv.includes('--back');
const helmet = process.argv.includes('--helmet');
const mushroom = helmet || process.argv.includes('--mushroom');
const flip = process.argv.includes('--flip-waffle');
const nimbus = process.argv.includes('--nimbus');
const buddy = nimbus || flip || process.argv.includes('--buddy');
const category = buddy ? 'Buddies' : mushroom || mochi === 'mochi-cat-ears' ? 'Hats' : back ? 'Back' : 'Wings';
const entries = JSON.parse(await readFile(new URL('../public/delight-wings/catalog.json', import.meta.url), 'utf8')).entries;
const secondHat = mushroom && entries.find(item => item.id === 'bunny-ears');
const offer = entries.find(item => mochi ? item.id === mochi : buddy ? item.id === (nimbus ? 'nimbus' : flip ? 'flip-waffle' : 'pip-penguin') : mushroom ? item.id === 'mushroom-cap' : back ? item.id === 'green-syringe' : !item.slot);
await page.addInitScript(({offer,secondHat}) => {
  const profile = {id:'wing-ui-account',name:'Wing Check'};
  localStorage.setItem('bloom-profile',JSON.stringify(profile));
  localStorage.setItem('bloom-onboarding-complete-v1','complete');
  localStorage.setItem('bloom-settings',JSON.stringify({theme:'oled',animations:true,buttonPressDuration:0}));
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#be91b5';ctx.fillRect(0,0,64,64);
  const skin={id:'current',name:'Current skin',texture:canvas.toDataURL(),variant:'classic'};
  const state=window.wingUi={owned:false,equipped:null,calls:[]};
  window.__delightPreviewProbe = {
    lifecycle(canvas, event) {
      if (canvas.closest('.wing-detail')) state.lifecycle = event;
    },
    frame(canvas, sample) {
      if (!canvas.closest('.wing-detail')) return;
      state.frames = (state.frames ?? 0) + 1;
      state.lastFrame = { paused: sample.paused, pose: { ...sample.pose }, cosmeticTime: sample.cosmeticTime };
    },
  };
  let next=1;
  window.__TAURI_EVENT_PLUGIN_INTERNALS__={unregisterListener(){}};
  window.__TAURI_INTERNALS__={
    metadata:{currentWindow:{label:'main'},currentWebview:{label:'main'}},
    transformCallback(){return next++},unregisterCallback(){},convertFileSrc(path){return path},
    async invoke(command,args){
      state.calls.push({command,args});
      if(command==="capture_picker_view")return window.capturePickerView();
      if (command === 'get_hat_preferences') return { hidden: state.hidden ?? ['mushroom-cap', 'santa-hat'] };
      if (command === 'set_hat_preference') {
        if (args.accountId !== profile.id) throw new Error('Wrong profile');
        if (state.failSave) { state.failSave = false; throw new Error('Could not save helmet settings.'); }
        const hidden = new Set(state.hidden ?? ['mushroom-cap', 'santa-hat']);
        if (args.hide) hidden.add(args.hatId); else hidden.delete(args.hatId);
        state.hidden = Array.from(hidden);
        return;
      }
      if(command==='cosmetics_request'){
        const api = offer.slot === 'buddy' ? '/v1/buddies/' : offer.slot === 'hat' ? '/v1/hats/' : '/v1/wings/';
        if(args.path===api+'claim'){state.owned=true;return {id:offer.id,revision:offer.revision}}
        if(args.path===api+'equipped'){
          if (state.hold) await new Promise(resolve=>state.resume=resolve);
          if (state.rejectNext) {state.rejectNext=false;throw Error('Test equip failed');}
          state.equipped=args.body.id===null?null:args.body;
          return {equipped:state.equipped};
        }
        if(args.path.startsWith(api))return {items:args.path.endsWith('/shop')||state.owned?[{...offer,owned:state.owned,configured:state.equipped?.id===offer.id?state.equipped.colors:null},...(secondHat && state.owned?[{...secondHat,owned:true}]:[])]:[],equipped:state.equipped};
        if(args.path==='/v1/cosmetics/me')return {capeId:null,badgeVisible:true};
        return {items:[]};
      }
      if(command==='list_minecraft_accounts')return {activeId:profile.id,accounts:[profile]};
      if(command==='get_saved_minecraft_profile')return profile;
      if(command==='get_minecraft_wardrobe')return {currentSkin:skin,capes:[],skins:[]};
      if(command==='get_minecraft_skin')return skin.texture;
      if(command==='get_minecraft_launch_status')return {state:'idle',progress:0,message:''};
      if(command==='get_minecraft_process_running')return false;
      if(['list_instances','list_instance_folders','list_pack_channel_memberships','reconcile_cosmetics'].includes(command))return [];
      if(command==='plugin:event|listen')return next++;
      if(command==='plugin:app|version')return 'test';
      return null;
    }
  };
},{offer,secondHat});
const tab=name=>page.getByRole('navigation',{name:'Locker categories'}).getByRole('button',{name,exact:true}).click();
try {
  await page.goto(url, {waitUntil:'domcontentloaded', timeout:90000});
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('button',{name:'Locker',exact:true}).click();
  if (mochi) {
    await page.evaluate(() => { window.wingUi.owned = true; });
    await tab(category);
    const wear = page.getByRole('button', { name: 'Wear ' + offer.name, exact: true });
    await wear.click();
    await page.waitForFunction(id => window.wingUi.equipped?.id === id, mochi);
    await page.locator('.wing-detail canvas[data-ready="true"]').waitFor();
    const labels = back ? ['fur', 'bow', 'stripes', 'tip base', 'tip'] : ['fur', 'inner ears', 'shading', 'tufts'];
    assert.equal(await page.locator('.wing-color').count(), labels.length);
    assert.deepEqual(await page.evaluate(() => window.wingUi.equipped.colors), offer.defaults);
    await mkdir('logs/wings-ui', {recursive: true});
    await page.locator('.locker-workspace').screenshot({ path: 'logs/wings-ui/' + mochi + '.png' });
    for (const [index, label] of labels.entries()) {
      const key = Object.keys(offer.defaults)[index];
      await page.getByRole('button', {name:'Choose ' + label + ' color', exact:true}).click();
      await page.getByRole('textbox', {name:'Hex color'}).fill('#18265d');
      await page.getByRole('button', {name: 'Apply color', exact:true}).click();
      await page.waitForFunction(key => window.wingUi.equipped.colors[key] === '#18265d', key);
    }
    await page.getByRole('button', {name:'Restore default colors'}).click();
    await page.getByRole('button', {name:'Save colors'}).click();
    await page.waitForFunction(() => window.wingUi.equipped.colors.left !== '#18265d');
    assert.deepEqual(await page.evaluate(() => window.wingUi.equipped.colors), offer.defaults);
    await page.getByRole('button', {name:'Unequip', exact:true}).click();
    await page.waitForFunction(() => !window.wingUi.equipped);
    await wear.click();
    await page.waitForFunction(id => window.wingUi.equipped?.id === id, mochi);
    assert.equal(await page.evaluate(() => window.wingUi.calls.some(call => call.args?.path?.endsWith('/claim'))), false);
    assert.deepEqual(errors, []);
    console.log(mochi, 'Locker equip, color edits, restore and re-equip passed without a claim');
  } else if (helmet) {
    await page.evaluate(() => { window.wingUi.owned = true; });
    await tab('Hats');
    const changeHat = async name => page.getByRole('button', { name: 'Wear ' + name, exact: true }).click();
    const toggle = name => page.getByRole('button', { name: 'Hide helmet with ' + name, exact: true });
    const pressed = async (name, on) => page.getByRole('button', { name: 'Hide helmet with ' + name, pressed: on }).waitFor({timeout: 5000});
    const writes = () => page.evaluate(() => window.wingUi.calls.filter(c => c.command === 'cosmetics_request' && c.args.method !== 'GET').length);
    await changeHat(offer.name);
    await pressed(offer.name, true);
    await page.locator('.wing-detail canvas[data-ready="true"]').waitFor();
    const before = await writes();
    await toggle(offer.name).press('Space');
    await pressed(offer.name, false);
    assert.equal(await writes(), before);
    await changeHat(secondHat.name);
    await pressed(secondHat.name, false);
    await toggle(secondHat.name).click();
    await pressed(secondHat.name, true);
    await tab('Wings');
    assert.equal(await page.locator('.hat-helmet').count(), 0);
    await tab('Hats');
    await pressed(secondHat.name, true);
    await changeHat(offer.name);
    await pressed(offer.name, false);
    await page.evaluate(() => { window.wingUi.failSave = true; });
    await toggle(offer.name).click();
    await page.getByText('Could not save helmet settings.', {exact: false}).first().waitFor({timeout:5000});
    await pressed(offer.name, false);
    for (const [width,height] of [[1440,950],[960,680]]) {
      await page.setViewportSize({width,height});
      await toggle(offer.name).scrollIntoViewIfNeeded();
      assert.ok(await page.locator('.wing-detail .hat-helmet').evaluate(row => row.scrollWidth <= row.clientWidth + 1));
    }
    assert.deepEqual(errors, []);
    console.log('Per-hat defaults, keyboard, isolation, remount, rollback and narrow layout passed.');
  } else {
  await tab('Shop');
  await page.getByRole('group',{name:'Shop categories'}).getByRole('button',{name:category,exact:true}).click();
  await page.getByRole('button',{name:'Preview '+offer.name,exact:true}).click();
  await page.getByRole('button',{name:'Add to Locker',exact:true}).click();
  const openLocker = page.getByRole('button', { name: 'In Locker', exact: true });
  assert.ok(await openLocker.evaluate(button => {
    const row = button.getBoundingClientRect();
    const label = button.querySelector('span').getBoundingClientRect();
    const arrow = button.querySelector('svg:last-child').getBoundingClientRect();
    const centerX = bounds => bounds.left + bounds.width / 2;
    const centerY = bounds => bounds.top + bounds.height / 2;
    return Math.abs(centerX(label) - centerX(row)) <= 1 &&
      Math.abs(centerY(arrow) - centerY(row)) <= 1 &&
      Math.abs(row.right - arrow.right - 13) <= 1;
  }), 'In Locker centers its label and anchors the arrow to the right edge');
  await openLocker.click();
  await page.locator('.wing-detail canvas[data-ready="true"][data-skin="true"]').waitFor();
  const card=page.locator('.wing-card-preview canvas[data-ready="true"]');
  await card.first().waitFor();
  await page.waitForFunction(() => {
    const cards = Array.from(document.querySelectorAll('.wing-card-preview canvas'));
    return cards.length && cards.every(canvas => {
      const ctx = canvas.getContext('2d');
      return ctx && ctx.getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 0);
    });
  });
  assert.equal(await page.locator('.wing-card img,.wing-card svg').count(),0);
  const detail = page.locator('.wing-detail canvas');
  const writeCount = () => page.evaluate(() => window.wingUi.calls.filter(call =>
    call.command === 'cosmetics_request' && call.args.method !== 'GET').length);
  if (nimbus) {
    assert.deepEqual(offer.defaults,{left:'#80deff',right:'#fffbef',trim:'#598fe8'});
    await mkdir('logs/wings-ui',{recursive:true});
    await page.locator('.locker-workspace').screenshot({path:'logs/wings-ui/nimbus.png'});
  }
  const initialWrites = await writeCount();
  const stillCard = await card.first().evaluate(canvas => canvas.toDataURL());
  await page.getByRole('button', {name:'Pause preview', exact:true}).click();
  await page.waitForFunction(() => window.wingUi.lastFrame?.paused);
  const frozen = await page.evaluate(() => window.wingUi.lastFrame);
  const pausedFrameCount = await page.evaluate(() => window.wingUi.frames);
  await page.waitForTimeout(230);
  assert.equal(await page.evaluate(() => window.wingUi.frames), pausedFrameCount, 'paused viewer has no recurring frames');
  const beforeZoom = await detail.screenshot();
  await detail.hover();
  await page.mouse.wheel(0, -420);
  await page.waitForTimeout(120);
  assert.ok(!beforeZoom.equals(await detail.screenshot()), 'wheel zoom changes the worn preview');
  const bounds = await detail.boundingBox();
  await page.mouse.move(bounds.x + bounds.width*.4, bounds.y + bounds.height*.5);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width*.8, bounds.y + bounds.height*.5, {steps:8});
  await page.mouse.up();
  await page.waitForTimeout(200);
  assert.deepEqual(await page.evaluate(() => window.wingUi.lastFrame), frozen, 'orbit and zoom keep pose and cosmetic frame frozen');
  assert.equal(await card.first().evaluate(canvas => canvas.toDataURL()), stillCard, 'gallery thumbnail remains still');
  const restoreContext = await detail.evaluate(canvas => {
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    const extension = gl?.getExtension('WEBGL_lose_context');
    if (!extension) return false;
    window.wingUi.restore = () => extension.restoreContext();
    extension.loseContext();
    return true;
  });
  if (restoreContext) {
    await page.waitForFunction(() => window.wingUi.lifecycle === 'suspended');
    const stopped = await page.evaluate(() => window.wingUi.frames);
    await page.waitForTimeout(120);
    assert.equal(await page.evaluate(() => window.wingUi.frames), stopped);
    await page.evaluate(() => window.wingUi.restore());
    await page.waitForFunction(count => window.wingUi.lifecycle === 'active' && window.wingUi.frames > count, stopped);
    assert.deepEqual(await page.evaluate(() => window.wingUi.lastFrame), frozen, 'restored context retains pause, pose and cosmetic frame');
  }
  assert.equal(await writeCount(), initialWrites, 'view manipulation never writes equipment or ownership');
  await page.getByRole('button', {name:'Resume preview', exact:true}).click();
  await page.waitForFunction(time => window.wingUi.lastFrame?.cosmeticTime > time, frozen.cosmeticTime);
  const wear = page.getByRole('button',{name:'Wear ' + offer.name,exact:true});
  await wear.click();
  await page.waitForFunction(()=>window.wingUi.equipped?.id);
  assert.equal(await wear.getAttribute('aria-description'),'Equipped');
  assert.equal(await page.locator('.desktop-island-notice-preview').count(),0,'claim and equip stay quiet');
  assert.equal(await page.locator('.wing-detail img').count(),0);
  if (mushroom) {
    const bunny = page.getByRole('button',{name:'Wear Bunny Ears',exact:true});
    await page.getByRole('button', {name:'Pause preview', exact:true}).click();
    await page.waitForFunction(() => window.wingUi.lastFrame?.paused);
    const heldOnSwap = await page.evaluate(() => window.wingUi.lastFrame);
    await page.evaluate(()=>{window.savedCanvas=document.querySelector('.wing-detail canvas');window.wingUi.hold=true});
    await bunny.click();
    assert.equal(await bunny.getAttribute('aria-description'),'Equipped');
    assert.equal(await wear.getAttribute('aria-description'),null);
    assert.ok(await page.evaluate(()=>window.savedCanvas===document.querySelector('.wing-detail canvas')));
    assert.equal(await page.locator('.wing-detail img').count(),0);
    await page.evaluate(()=>{window.wingUi.hold=false;window.wingUi.rejectNext=true;window.wingUi.resume()});
    await page.waitForFunction(()=>document.querySelector('[aria-label="Wear Mushroom Cap"]').getAttribute('aria-description')==='Equipped');
    await page.locator('.desktop-island-notice-preview').filter({hasText:'Test equip failed'}).waitFor();
    await bunny.click();
    await page.waitForFunction(()=>window.wingUi.equipped?.id==='bunny-ears');
    await wear.click();
    await page.waitForFunction(()=>window.wingUi.equipped?.id==='mushroom-cap');
    await page.getByRole('button', {name:'Resume preview', exact:true}).click();
    await page.waitForFunction(time => window.wingUi.lastFrame.cosmeticTime > time, heldOnSwap.cosmeticTime);
    assert.deepEqual(offer.defaults,{left:'#9b2a22',right:'#f3dcb5',trim:'#b43929',rightOuter:'#a17d59'});
    for (const color of Object.values(offer.defaults)) assert.ok((await page.locator('.wing-colors').innerText()).toLowerCase().includes(color));
  }
  const labels = nimbus ? ['sky','belly','fins'] : flip ? ['golden waffle','maple syrup','butter'] : buddy ? ['scarf','wool','feet'] : mushroom ? ['crown','spores','brim','stem'] : back ? ['needle tip','nozzle','casing','liquid','plunger'] : ['left wing'];
  if (flip) {
    assert.deepEqual(offer.defaults,{left:'#ffbc4e',right:'#d65c1b',trim:'#fff182'});
    await mkdir('logs/wings-ui',{recursive:true});
    await page.locator('.locker-workspace').screenshot({path:'logs/wings-ui/flip-waffle.png'});
  }
  const picker = page.getByRole('button',{name:'Choose '+labels[0]+' color',exact:true});
  await picker.click();
  const field = page.getByRole('slider',{name:'Saturation and brightness'});
  await page.evaluate(()=>{window.wingUi.hold=true});
  await field.click({position:{x:51,y:29}});
  await page.waitForFunction(()=>typeof window.wingUi.resume==='function');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+z');
  await page.evaluate(()=>{window.wingUi.hold=false;window.wingUi.resume()});
  await page.waitForFunction(()=>!document.querySelector('.wing-colors').disabled);
  assert.equal(await page.evaluate(()=>window.wingUi.equipped.colors.left),offer.defaults.left);
  await picker.click();
  await page.getByRole('textbox',{name:'Hex color'}).fill('#18265d');
  await page.locator('.locker-detail-copy').click();
  await page.waitForFunction(()=>window.wingUi.equipped.colors.left==='#18265d');
  await picker.click();
  const pipette = page.getByRole('button',{name:'Pick a color from the screen'});
  await pipette.click();
  const overlay = page.locator('.launcher-eyedropper');
  await overlay.locator('.eyedropper-frame').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('textbox',{name:'Hex color'}).waitFor();
  assert.equal(await page.getByRole('textbox',{name:'Hex color'}).inputValue(),'#18265D','Escape cancels sampling only');
  await pipette.click();
  await overlay.locator('.eyedropper-frame').waitFor();
  const target = await page.evaluate(() => {
    const image = document.querySelector('.eyedropper-frame');
    const preview = document.querySelector('.wing-detail canvas').getBoundingClientRect();
    const bounds = image.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    for(let y=Math.ceil(preview.top+preview.height*.12);y<preview.bottom-1;y++){
      for(let x=Math.ceil(preview.left+preview.width*.33);x<preview.left+preview.width*.67;x++){
        const i=4*(Math.floor(y*canvas.height/bounds.height)*canvas.width+Math.floor(x*canvas.width/bounds.width));
        const [r,g,b]=pixels.subarray(i,i+3);
        if(r>g+15 && b>g+12 && r>=b) return {x,y,hex:'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('')};
      }
    }
    throw Error('No skin-colored pixel in the player preview');
  });
  await page.mouse.move(target.x,target.y);
  assert.equal(await overlay.evaluate(el=>getComputedStyle(el).cursor),'crosshair');
  assert.equal(await overlay.locator('canvas').evaluate(el=>Array.from(el.getContext('2d').getImageData(5,5,1,1).data).slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('')),target.hex.slice(1));
  await page.mouse.click(target.x,target.y);
  await page.waitForFunction(hex=>window.wingUi.equipped.colors.left===hex,target.hex);
  assert.equal(await page.getByRole('textbox',{name:'Hex color'}).inputValue(),target.hex.toUpperCase());
  if (!mushroom) assert.equal(await page.locator('.desktop-island-notice-preview').count(),0,'color changes and undo stay quiet');
  await page.locator('.locker-detail-copy').click();
  assert.equal(await page.getByRole('textbox',{name:'Hex color'}).count(),0,'only a subsequent click dismisses the picker');
  await page.keyboard.press('Control+z');
  await page.waitForFunction(()=>window.wingUi.equipped.colors.left==='#18265d');
  for (const label of labels) {
    await page.getByRole('button',{name:'Choose ' + label + ' color',exact:true}).click();
  await page.getByRole('textbox',{name:'Hex color',exact:true}).fill('#123456');
  await page.getByRole('button',{name:'Apply color',exact:true}).click();
  }
  await page.waitForFunction(()=>window.wingUi.equipped?.colors.left==='#123456');
  if (back || mushroom || buddy) {
    assert.deepEqual(await page.evaluate(()=>Object.values(window.wingUi.equipped.colors)),Array(labels.length).fill('#123456'));
    await page.getByRole('button',{name:'Restore default colors'}).click();
    await page.getByRole('button',{name:'Save colors',exact:true}).click();
    assert.deepEqual(await page.evaluate(()=>window.wingUi.equipped.colors),offer.defaults);
  }
  await tab('Equipped look');
  const character=page.locator('.locker-detail .wing-preview canvas[data-ready="true"][data-skin="true"]');
  await character.waitFor();
  const size=await character.boundingBox();
  assert.ok(size.width>150&&size.height>200,'Character preview reserves visible space');
  assert.ok((await page.locator('.look-slots').innerText()).includes(offer.name));
  await mkdir('logs/wings-ui',{recursive:true});
  await page.locator('.locker-workspace').screenshot({path:'logs/wings-ui/equipped-look.png'});
  await tab(category);
  await page.getByRole('button',{name:'Unequip',exact:true}).click();
  await page.waitForFunction(()=>window.wingUi.equipped===null);
  await tab('Equipped look');
  const skinCanvas=page.locator('.cape-preview canvas');
  await skinCanvas.waitFor();
  const plain=await skinCanvas.boundingBox();
  assert.ok(plain.height > 200 && Math.abs(plain.width / plain.height - 32 / 43) < .015,
    'Removing the worn model keeps the full-height portrait canvas');
  assert.equal(await page.locator('.locker-detail .wing-preview').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Wings UI passed: Shop claim, cosmetic-only cards, skin loading, equip, persisted color, Equipped look dimensions and unequip fallback.');
  }
} catch (error) {
  console.error({ errors, visible: (await page.locator('body').innerText()).slice(0, 1200) });
  throw error;
} finally { await browser.close(); }
