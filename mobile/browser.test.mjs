import { chromium, devices } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try {
 for(const profile of ['Pixel 7','iPhone 13']){
  const context=await browser.newContext({...devices[profile],defaultBrowserType:'chromium'});
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/');
  await page.waitForURL(/\/dashboard\/index\.html(?:\?.*)?$/);
  const nav=page.getByRole('navigation',{name:'Game navigation'});
  await nav.getByRole('button',{name:'Fullscreen',exact:true}).waitFor();
  await nav.getByRole('button',{name:'Fullscreen',exact:true}).tap();
  await page.waitForFunction(()=>!!document.fullscreenElement);
  await nav.getByRole('button',{name:'Exit fullscreen',exact:true}).tap();
  await page.waitForFunction(()=>!document.fullscreenElement);
  await nav.getByRole('link',{name:'Launch game',exact:true}).tap();
  await page.waitForURL(/\/client\/index\.html(?:\?.*)?$/);
  await nav.getByRole('button',{name:'Fullscreen',exact:true}).tap();
  await page.waitForFunction(()=>!!document.fullscreenElement);
  await nav.getByRole('button',{name:'Exit fullscreen',exact:true}).tap();
  await page.waitForFunction(()=>!document.fullscreenElement);
  await page.waitForFunction(()=>typeof window.battle==='function');
  await page.locator('#touch-controls').waitFor({state:'visible'});
  const canvas=page.locator('canvas');
  async function tap(x,y){await canvas.scrollIntoViewIfNeeded();const b=await canvas.boundingBox();await page.touchscreen.tap(b.x+x*b.width/960,b.y+y*b.height/640)}
  await tap(180,390);
  await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('1 selected'));
  await page.getByRole('button',{name:'Move / Attack',exact:true}).tap();
  await tap(420,400);
  await page.waitForFunction(()=>battle().units[0].goal?.x>400);
  await page.getByRole('button',{name:'Pan Right',exact:true}).tap();
  await page.getByRole('button',{name:'Pan Left',exact:true}).tap();
  await page.getByRole('button',{name:'Select',exact:true}).tap();
  await page.getByRole('button',{name:'Train infantry',exact:false}).tap();
  await page.waitForFunction(()=>!!battle().recruit);
  await page.getByRole('button',{name:/^link —/}).tap();
  await page.waitForFunction(()=>battle().queue?.left===0);
  await page.getByRole('button',{name:'Place building',exact:true}).tap();
  await tap(310,140);
  await page.waitForFunction(()=>battle().buildings.length===6);
  assert.deepEqual(errors,[]);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
  await nav.getByRole('link',{name:'Development dashboard',exact:true}).tap();
  await page.waitForURL(/\/dashboard\/index\.html(?:\?.*)?$/);
  assert.deepEqual(errors,[]);
  console.log(profile+': dashboard startup, fullscreen entry/exit and return navigation passed');
  await context.close();
  console.log(profile+': touch selection, movement, camera button, recruitment and construction passed');
 }
} finally {await browser.close()}
