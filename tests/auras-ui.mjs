import {build,preview} from 'vite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const entries=JSON.parse(readFileSync('public/delight-wings/catalog.json')).entries
const outDir = 'qa-auras'
await build({logLevel:'error',build:{outDir,copyPublicDir:false,minify:false,rollupOptions:{input:'tests/auras.html'}}})
const server=await preview({build:{outDir},preview:{host:'127.0.0.1',port:15774,strictPort:true}})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
for(const mode of ['launcher','client']){
 const page=await browser.newPage({viewport:{width:1200,height:800}})
 page.setDefaultTimeout(40000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))})
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:15774/')?r.continue():r.abort())
 await page.route('**/delight-wings/*',r=>r.fulfill({path:'public/delight-wings/'+new URL(r.request().url()).pathname.split('/').at(-1)}))
 await page.addInitScript(({entries,texture})=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d');ctx.fillStyle='#b18163';ctx.fillRect(0,0,64,64)
  const skin={texture:texture || canvas.toDataURL(),variant:'slim',name:'Test',id:'fixture'}
  const wear=window.wear={}
  const offers=entries.map(e=>({...e,owned:e.id!=='waffle-flurry'}))
  window.__TAURI_INTERNALS__={invoke:async(cmd,args)=>{
   if(cmd==='get_minecraft_wardrobe')return {skins:[],capes:[],currentSkin:skin}
   if(cmd==='get_minecraft_skin')return skin.texture
   if(cmd!=='cosmetics_request')return null
   const [,v,kind,action]=args.path.split('/')
   if(kind==='capes')return {items:[{id:'one',name:'Test cloak',textureUrl:skin.texture,owned:true}]}
   if(kind==='cosmetics')return {capeId:null}
   const items=offers.filter(o=>({hat:'hats',buddy:'buddies',aura:'auras'}[o.slot]??'wings')===kind)
   if(action==='claim'){items.find(x=>x.id===args.body.id).owned=true;return args.body}
   if(action==='equipped')wear[kind]=args.body.id?args.body:null
   if(!(kind in wear)&&kind!=='auras'&&items.length)wear[kind]={id:items[0].id,revision:items[0].revision,colors:items[0].defaults}
   return {items:items.filter(e=>action==='shop'||e.owned),equipped:wear[kind]??null}
  }}
 },{entries,texture:process.env.AURA_SKIN ? "data:image/png;base64,"+readFileSync(process.env.AURA_SKIN).toString("base64"):null})
 try{
 await page.goto('http://127.0.0.1:15774/tests/auras.html?'+mode)
 await page.locator('.store-category[aria-label=Auras]').waitFor()
 assert.deepEqual(await page.locator('.store-category h3').allTextContents(),['Cloaks','Wings','Back','Hats','Buddies','Auras'])
 await page.screenshot({path:mode+'-rows.png'})
 await page.locator('.store-filters button').filter({hasText:'Auras'}).click()
 await page.waitForTimeout(450)
 assert.equal(await page.locator('.store-owned').count(),1)
 await page.screenshot({path:mode+'-shop.png'})
 await page.locator('[data-collection-id="waffle-flurry"] .store-card-open').click()
 await page.getByRole('button',{name:'Add to Locker',exact:true}).click()
 await page.getByRole('button',{name:'In Locker',exact:true}).click()
 const sliders=page.locator('.aura-controls input')
 await sliders.first().waitFor()
 assert.equal(await sliders.count(),6)
 await page.waitForTimeout(900)
 await page.screenshot({path:mode+'-settings.png'})
 await sliders.first().press('ArrowLeft')
 if(await page.getByText('Equip',{exact:true}).count())await page.getByText('Equip',{exact:true}).click()
 else await page.getByText('Save settings',{exact:true}).click()
 await page.waitForFunction(()=>window.wear.auras?.colors.aura.density===95)
 await page.getByText('Equipped',{exact:true}).first().waitFor()
 await page.evaluate(()=>window.select('Equipped look'))
 await page.locator('[data-slot="Auras"]').waitFor()
 assert.match(await page.locator('[data-slot="Auras"]').innerText(),/Waffle Flurry/)
 await page.locator('.equipped-workspace canvas[data-ready=true]').first().waitFor()
 await page.waitForTimeout(900)
 await page.screenshot({path:mode+'-equipped.png'})
 for (const width of [1200, 660]) {
   await page.setViewportSize({width,height:800})
   const rect = selector => page.locator(selector).boundingBox()
   const player = await rect('.equipped-workspace > .locker-detail')
   const slot = name => rect('[data-slot="'+name+'"]')
   const hat = await slot('Hats'), skin = await slot('Skins')
   for (const box of [hat,skin]) assert.ok(Math.abs(box.x+box.width/2-player.x-player.width/2)<1)
   assert.ok(hat.y+hat.height<=player.y && skin.y>=player.y+player.height)
   for (const bank of [['Buddies','Back','Wings'],['Cloaks','Minecraft capes','Auras']]) {
     let bottom=0
     for(const name of bank) {
       const box=await slot(name)
       assert.ok(box.y>=bottom && (bank[0]==='Buddies'?box.x+box.width<=player.x:box.x>=player.x+player.width))
       bottom=box.y+box.height
     }
   }
 }
 await page.setViewportSize({width:1200,height:800})
 await page.locator('[data-slot="Auras"]').click()
 await page.getByRole('button',{name:'Wear Snow Aura'}).click()
 await page.waitForFunction(()=>window.wear.auras?.id==='snow-aura')
 await page.getByRole('button',{name:'Unequip',exact:true}).click()
 await page.waitForFunction(()=>window.wear.auras===null)
 assert.deepEqual(errors,[])
 console.log(mode,'passed')
 }catch(e){console.log((await page.locator('body').innerText()).slice(-480));await page.screenshot({path:'failed.png'});throw e}
 await page.close()
}
}finally{await browser.close();server.httpServer.closeAllConnections();server.httpServer.close()}
