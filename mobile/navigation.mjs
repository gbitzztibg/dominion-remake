const bar=document.createElement('nav');
bar.setAttribute('aria-label','Game navigation');
bar.style.cssText='display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:#202b32;color:white;align-items:center';
const button=document.createElement('button');
button.type='button';button.style.cssText='min-height:44px;padding:8px 16px;cursor:pointer';
const status=document.createElement('span');status.setAttribute('role','status');
const root=document.documentElement;
function current(){return document.fullscreenElement||document.webkitFullscreenElement}
function sync(){button.textContent=current()?'Exit fullscreen':'Fullscreen';button.setAttribute('aria-pressed',String(!!current()))}
button.onclick=async()=>{try{if(current()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document)}else{const enter=root.requestFullscreen||root.webkitRequestFullscreen;if(!enter)throw Error('unsupported');await enter.call(root)}status.textContent='';sync()}catch{status.textContent='Fullscreen is unavailable in this browser. Try opening the game in your main browser.'}};
document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);sync();
bar.append(button);
const inDashboard=location.pathname.includes('/dashboard/');
const link=document.createElement('a');link.href=inDashboard?'../client/index.html':'../dashboard/index.html';link.textContent=inDashboard?'Launch game':'Development dashboard';link.style.cssText='color:#fff;background:#386a39;border:1px solid #8cbe80;border-radius:6px;padding:12px 20px;display:inline-block;font-weight:bold;text-decoration:none';link.href+='?v='+encodeURIComponent(new URL(import.meta.url).searchParams.get('v')||'latest');
bar.append(link,status);document.body.prepend(bar);
