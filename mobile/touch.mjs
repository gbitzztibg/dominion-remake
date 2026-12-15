// Touch input adapter: keeps the existing desktop simulation and input handlers.
const canvas=document.querySelector('canvas');
const style=document.createElement('style');
style.textContent=`
#touch-controls{display:none}
@media (pointer:coarse),(max-width:760px){
body{font-size:14px} header,footer{padding:8px} main{display:flex;flex-direction:column;min-width:0}
canvas{width:100%;height:auto;max-height:none;object-fit:fill;touch-action:none;display:block}
aside{box-sizing:border-box;width:100%;padding:8px} #buttons{display:grid;grid-template-columns:1fr 1fr;gap:6px}
button{min-height:44px;margin:4px 0} #touch-controls{display:flex;flex-wrap:wrap;gap:6px;padding:8px;background:#29343a}
#touch-controls button{width:auto;flex:1 1 65px;padding:8px} #touch-controls button[aria-pressed=true]{background:#577c50;outline:2px solid #b7ff8c}
#touch-hint{flex-basis:100%;margin:0}
}
`;
document.head.append(style);
const viewport=document.createElement('meta');viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';if(!document.querySelector('meta[name=viewport]'))document.head.append(viewport);
const panel=document.createElement('section');panel.id='touch-controls';panel.setAttribute('aria-label','Touch battlefield controls');
const hint=document.createElement('p');hint.id='touch-hint';panel.append(hint);
let mode='select',active=null;
const modes={};
function setMode(m){mode=m;for(const [k,b] of Object.entries(modes))b.setAttribute('aria-pressed',String(k===m));hint.textContent={select:'Tap a friendly unit or drag a selection box. Then choose Move / Attack.',move:'Tap a destination or enemy to issue an order.',pan:'Drag to move the camera. Select or Move to return to orders.',place:'Tap the battlefield to place a completed building.'}[m]}
for(const [m,label] of Object.entries({select:'Select',move:'Move / Attack',pan:'Pan',place:'Place building'})){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>setMode(m);modes[m]=b;panel.append(b)}
function arrow(key){window.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))}
for(const [key,label] of Object.entries({ArrowLeft:'←',ArrowUp:'↑',ArrowDown:'↓',ArrowRight:'→'})){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label','Pan '+key.slice(5));b.onclick=()=>arrow(key);panel.append(b)}
canvas.after(panel);setMode('select');
function mouse(type,e){canvas.dispatchEvent(new MouseEvent(type,{clientX:e.clientX,clientY:e.clientY,button:type==='contextmenu'?2:0,bubbles:true,cancelable:true}))}
function intercept(e){if(e.pointerType!=='touch'&&e.pointerType!=='pen')return false;e.preventDefault();e.stopImmediatePropagation();return true}
canvas.addEventListener('pointerdown',e=>{if(!intercept(e)||active)return;active={id:e.pointerId,x:e.clientX,y:e.clientY,mode:mode};canvas.setPointerCapture(e.pointerId);if(mode==='select'||mode==='place'){mouse('pointerdown',e);mouse('pointermove',e)}},true);
canvas.addEventListener('pointermove',e=>{if(!intercept(e)||active?.id!==e.pointerId)return;if(active.mode==='pan'){let dx=e.clientX-active.x,dy=e.clientY-active.y;while(Math.abs(dx)>=24){arrow(dx>0?'ArrowLeft':'ArrowRight');active.x+=Math.sign(dx)*24;dx=e.clientX-active.x}while(Math.abs(dy)>=24){arrow(dy>0?'ArrowUp':'ArrowDown');active.y+=Math.sign(dy)*24;dy=e.clientY-active.y}}else if(active.mode==='select'||active.mode==='place')mouse('pointermove',e)},true);
canvas.addEventListener('pointerup',e=>{if(!intercept(e)||active?.id!==e.pointerId)return;const m=active.mode;active=null;if(m==='move')mouse('contextmenu',e);else if(m==='select'||m==='place'){mouse('pointermove',e);mouse('pointerup',e)}},true);
canvas.addEventListener('pointercancel',e=>{if(!intercept(e)||active?.id!==e.pointerId)return;active=null; // clear the desktop drag without issuing a battlefield command
canvas.dispatchEvent(new Event('touch-order-cancel'));},true);
