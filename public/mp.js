// CELLBOUND - modul multiplayer (mode kelas). Memakai variabel global dari index.html.
(()=>{
const EM=['👋','👍','🤔','🎉'];
const EM_EXPR=['happy','wink','surprised','love'];
const EXPR_ICO={happy:'😊',normal:'🙂',calm:'😌',wink:'😉',surprised:'😮',angry:'😠',sad:'😢',love:'😍',shy:'😳',cat:'😺',pout:'😤',sing:'🎤'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let WS=null,myId=null,myName='',qa=null,qLock=false,lastSec=-1,sendT=0,lx=1e9,lz=1e9,BOARD=[],myCol='#ff73f1',SPEC=false,WAIT_MODE=null,WAIT_ZONE={zone:0,readyCount:0,total:0,iAmReady:false},SPEC_STATE={mode:'lobby',zone:0,readyCount:0,total:0},followId=null;
const peers=new Map(),send=o=>{if(WS&&WS.readyState===1)WS.send(JSON.stringify(o))};
const ICO_BK=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></svg>`;
const spCss=document.createElement('style');spCss.textContent=`#spec-hud{position:fixed;left:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:20;display:none;background:var(--surface-glass-window,rgba(22,24,62,.82));border:1px solid var(--border-subtle,rgba(255,255,255,.15));border-radius:22px;padding:13px 15px;width:min(308px,90vw);backdrop-filter:blur(20px);font-size:13px;box-shadow:var(--shadow-float,0 14px 36px rgba(4,6,24,.46))}
#spec-hud .sp-top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px}#spec-hud .sp-top b{font-family:var(--font-display,system-ui);color:var(--accent-orchid,#ff73f1);font-size:12.5px;letter-spacing:.06em}
#spec-hud .sp-nav{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
#spec-hud .sp-ctrl{display:flex;flex-direction:column;gap:6px;padding:9px 10px;margin-bottom:10px;border-radius:14px;background:rgba(10,12,34,.52);border:1px solid rgba(255,168,240,.22)}
#spec-hud .sp-st{font-size:11.5px;font-weight:600;color:var(--accent-peach,#ffb37b);display:flex;align-items:center;gap:6px}
#spec-hud .sp-st i{width:7px;height:7px;border-radius:50%;background:var(--accent-orchid,#ff73f1);box-shadow:0 0 8px rgba(255,115,241,.85);flex-shrink:0}
#spec-hud .sp-row{display:flex;gap:5px;flex-wrap:wrap}
#spec-hud .sp-row button{flex:1;min-height:32px;padding:5px 8px;font-size:12px;border-radius:10px;justify-content:center}
#spec-hud .sp-primary{width:100%;min-height:36px;padding:7px 12px;font-size:13px;border-radius:11px;justify-content:center}
#spec-list{display:flex;flex-direction:column;gap:5px;max-height:30vh;overflow:auto}
.sp-item{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;padding:8px 11px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:var(--ink-primary,#faf8ff);cursor:pointer;text-align:left;font:600 12.5px var(--font-sans,system-ui);box-shadow:none}
.sp-item:hover{border-color:rgba(255,168,240,.45);background:rgba(255,255,255,.11);filter:none}.sp-item.on{background:rgba(255,115,241,.16);border-color:rgba(255,140,240,.6)}
#spec-bar{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:20;display:none;align-items:center;gap:8px;background:var(--surface-glass-window,rgba(22,24,62,.84));border:1px solid rgba(255,168,240,.38);border-radius:999px;padding:8px 16px;font-size:13px;backdrop-filter:blur(18px);max-width:94vw;box-shadow:var(--shadow-float,0 14px 36px rgba(4,6,24,.46))}
#spec-bar button{min-height:34px;padding:5px 12px;font-size:12.5px}
#mp-wait{position:fixed;top:calc(14px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:22;display:none;width:min(520px,92vw);background:var(--surface-glass-window,rgba(22,24,62,.86));border:1px solid rgba(255,168,240,.42);border-radius:22px;padding:12px 18px;text-align:center;backdrop-filter:blur(22px);box-shadow:0 18px 46px rgba(4,6,24,.55)}
#mp-wait .mw-badge{display:inline-flex;align-items:center;gap:6px;font-family:var(--font-display,system-ui);font-size:11.5px;font-weight:700;letter-spacing:.06em;color:var(--accent-peach,#ffb37b);margin-bottom:4px}
#mp-wait .mw-badge i{width:8px;height:8px;border-radius:50%;background:var(--accent-orchid,#ff73f1);box-shadow:0 0 10px rgba(255,115,241,.9)}
#mp-wait .mw-title{font-family:var(--font-display,system-ui);font-size:15.5px;font-weight:700;color:var(--ink-primary,#faf8ff);line-height:1.35}
#mp-wait .mw-sub{font-size:12.5px;color:var(--ink-secondary,#cdc6e6);margin-top:3px;line-height:1.4}
html.cb-mobile #mp-wait{top:calc(8px + env(safe-area-inset-top,0px));width:min(380px,54vw);padding:7px 12px;border-radius:16px;backdrop-filter:none}
html.cb-mobile #mp-wait .mw-title{font-size:12.5px}
html.cb-mobile #mp-wait .mw-sub{font-size:11px}
html.cb-mobile #mp-board{top:calc(52px + env(safe-area-inset-top,0px));right:calc(10px + env(safe-area-inset-right,0px));max-width:175px;padding:6px 8px;font-size:11px}
html.cb-mobile #mp-board b{font-size:10.5px}
html.cb-mobile #mp-board li{font-size:10.5px}
html.cb-mobile #emo{gap:4px}
html.cb-mobile #emo button{min-height:32px;padding:4px 8px;font-size:14px}
html.cb-mobile #spec-hud{left:calc(10px + env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));width:min(240px,42vw);padding:8px 10px;font-size:11.5px}
html.cb-mobile #spec-bar{bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:5px 10px;font-size:11.5px;gap:6px}`;document.head.appendChild(spCss);
const spHud=document.createElement('div');spHud.id='spec-hud';document.body.appendChild(spHud);
spHud.addEventListener('pointerdown',e=>e.stopPropagation());
const spBar=document.createElement('div');spBar.id='spec-bar';document.body.appendChild(spBar);
spBar.addEventListener('pointerdown',e=>e.stopPropagation());
const waitBanner=document.createElement('div');waitBanner.id='mp-wait';document.body.appendChild(waitBanner);
const bd=document.createElement('div');bd.id='mp-board';bd.className='hud';bd.style.cssText='left:auto;right:12px;display:none;max-width:215px';document.body.appendChild(bd);
const eb=document.createElement('div');eb.id='emo';eb.innerHTML=EM.map((e,i)=>`<button data-i="${i}">${e}</button>`).join('');document.body.appendChild(eb);
eb.onclick=e=>{const b=e.target.closest('button');if(b&&MP)send({t:'emo',i:+b.dataset.i})};
addEventListener('keydown',e=>{if(MP&&e.target.tagName!=='INPUT'&&/^[1-4]$/.test(e.key))send({t:'emo',i:+e.key-1})});
function mkLabel(name,color){const el=document.createElement('div');el.className='lbl';el.style.borderColor=color;el.style.color=color;const em=document.createElement('span');em.style.marginRight='4px';el.appendChild(em);el.appendChild(document.createTextNode(name));LBL.appendChild(el);return el}
function attachPeerAvatar(peer){
 if(!peer||!window.charPeer)return false;
 const av=window.charPeer(peer.color,peer.charId);
 if(!av)return false;
 if(peer.av&&peer.av.obj)peer.g.remove(peer.av.obj);
 if(peer.c){peer.g.remove(peer.c);peer.c=null}
 if(peer.r){peer.g.remove(peer.r);peer.r=null}
 peer.g.position.y=0;
 peer.g.add(av.obj);
 peer.av=av;
 peer.avCharId=av.charId||peer.charId||'cellcy-default';
 if(peer.expr&&av.setExpression)av.setExpression(peer.expr);
 return true;
}
function addPeer(p){if(peers.has(p.id))return;
 const g=new T.Group();g.position.set(p.x,0,p.z);S.add(g);
 const peer={g,av:null,avCharId:null,c:null,r:null,el:mkLabel(p.name,p.color),tx:p.x,tz:p.z,ph:Math.random()*6,expr:p.expr||'auto',color:p.color,charId:p.charId||'cellcy-default'};
 if(!attachPeerAvatar(peer)){// cadangan sementara sebelum model 3D selesai dimuat
  peer.c=new T.Mesh(new T.IcosahedronGeometry(.45,2),new T.MeshStandardMaterial({color:p.color,emissive:p.color,emissiveIntensity:.8}));peer.c.position.y=1.3;
  peer.r=new T.Mesh(new T.TorusGeometry(.8,.05,8,36),new T.MeshBasicMaterial({color:p.color}));peer.r.rotation.x=Math.PI/2;peer.r.position.y=1.3;g.add(peer.c,peer.r)}
 peers.set(p.id,peer)}
window.mpRefreshPeers=(onlyCharId)=>{
 for(const peer of peers.values()){
  if(!peer.av||(onlyCharId&&peer.charId===onlyCharId&&peer.avCharId!==onlyCharId)){
   attachPeerAvatar(peer);
  }
 }
};
function delPeer(id){const p=peers.get(id);if(!p)return;S.remove(p.g);p.el.remove();peers.delete(id)}
function emote(el,i){const s=el.firstChild;s.textContent=EM[i];clearTimeout(el._t);el._t=setTimeout(()=>s.textContent='',2500)}
function flashBadge(el,ico){if(!el||!ico)return;const s=el.firstChild;s.textContent=ico;clearTimeout(el._t);el._t=setTimeout(()=>s.textContent='',2200)}
const ZN_LABEL={1:'Zona 1 · The Explorer',2:'Zona 2 · The Protein Factory',3:'Zona 3 · Floor is Lava'};
function drawWaitUI(L){
 if(!WAIT_MODE||!MP||SPEC){waitBanner.style.display='none';if(!SPEC)spBar.style.display='none';return}
 const doneCnt=L.filter(x=>x.done||x.found>=IT.length).length;
 let badge='SPECTATOR · MENUNGGU GURU',title=`Menunggu guru menekan Mulai Game (${L.length} siswa bergabung)`,sub='Kamu bebas berjalan-jalan & memberi reaksi (emote 1–4 / ekspresi) sambil menunggu sesi dimulai.',actionHtml='';
 if(WAIT_MODE==='zone_wait'){
  const zn=WAIT_ZONE.zone||1,zLbl=ZN_LABEL[zn]||('Zona '+zn);
  badge=`MENUNGGU ZONA ${zn} · ${WAIT_ZONE.readyCount}/${WAIT_ZONE.total||L.length} SIAP`;
  if(WAIT_ZONE.iAmReady){
   title=`Kamu sudah siap di ${zLbl}!`;
   sub=`Menunggu seluruh siswa masuk (${WAIT_ZONE.readyCount}/${WAIT_ZONE.total||L.length}) atau guru melanjutkan. Bebas jalan-jalan & beri reaksi.`;
  }else{
   title=`Guru meminta semua siswa masuk ke ${zLbl}`;
   sub='Tekan tombol di bawah untuk bersiap masuk ke zona yang diminta.';
   actionHtml=`<div style="margin-top:8px"><button type="button" class="cb-btn cb-btn-sm" id="mp-ready-zone">Siap Masuk Zona ${zn}</button></div>`;
  }
 }else if(WAIT_MODE==='done'){
  badge='MISI SELESAI · MODE SPECTATOR';
  title=doneCnt>=L.length&&L.length>0?'Semua siswa telah selesai!':'Menunggu teman lain selesai atau guru melanjutkan…';
  sub=`Progres kelas: ${doneCnt}/${L.length} siswa selesai. Kamu bebas jalan-jalan, beri reaksi, atau pantau teman di bawah.`;
 }else if(WAIT_MODE==='quiz_wait'){
  badge='KUIS SEDANG BERLANGSUNG · SPECTATOR';
  title='Menunggu pertanyaan berikutnya atau instruksi guru…';
  sub='Kamu di Mode Spectator (bebas jalan-jalan & beri reaksi) sampai pertanyaan berikutnya dimulai.';
 }
 waitBanner.style.display='block';
 waitBanner.innerHTML=`<div class="mw-badge"><i></i><span>${badge} · ${esc(MP.code)}</span></div><div class="mw-title">${title}</div><div class="mw-sub">${sub}</div>${actionHtml}`;
 const rBtn=$('mp-ready-zone');
 if(rBtn){rBtn.onclick=()=>{WAIT_ZONE.iAmReady=true;send({t:'at_zone',zone:WAIT_ZONE.zone});drawWaitUI(L)}}
 if(followId!==null&&!peers.has(followId))followId=null;
 const cur=followId!==null?L.find(x=>x.id===followId):null;
 spBar.style.display='flex';
 spBar.innerHTML=`<button type="button" class="cb-nav-btn cb-nav-sm" id="sp-prev">◀ Teman</button><span style="white-space:nowrap">${cur?`Memantau <b style="color:${esc(cur.color)}">${esc(cur.name)}</b> · ${cur.found}/${IT.length} · ${cur.score} pts`:'<b>Bebas Berjalan</b> · Mode Spectator'}</span><button type="button" class="cb-nav-btn cb-nav-sm" id="sp-next">Teman ▶</button>${cur?'<button type="button" class="cb-nav-btn cb-nav-sm cb-nav-amber" id="sp-all">Karakterku</button>':''}`;
 $('sp-prev').onclick=()=>cycleFollow(-1);$('sp-next').onclick=()=>cycleFollow(1);
 if($('sp-all'))$('sp-all').onclick=()=>setFollow(null);
}
window.mpIsFreeSpec=()=>!SPEC&&!!WAIT_MODE&&followId===null;
window.mpIsWaiting=()=>!SPEC&&!!WAIT_MODE;
function enterWaitSpectator(mode){
 WAIT_MODE=mode;
 target=null;
 phase='spectate';
 $('act').classList.remove('is-visible');
 drawBoard();
}
function exitWaitSpectator(nextPhase='explore'){
 WAIT_MODE=null;
 followId=null;
 waitBanner.style.display='none';
 if(!SPEC)spBar.style.display='none';
 phase=nextPhase;
}
function drawBoard(){const L=BOARD.slice().sort((a,b)=>b.score-a.score||b.found-a.found);
 if(SPEC){drawSpecHud(L);return}
 bd.innerHTML=`<b>KELAS ${esc(MP.code)} · ${L.length} SISWA</b><ul style="columns:1">`+L.slice(0,8).map((p,i)=>`<li class="${p.id===myId?'ok':''}" style="opacity:1;${p.id===myId?'':'color:'+p.color}">${i+1}. ${esc(p.name)} ${p.done?'✓':''} · ${p.found}/${IT.length} · <b>${p.score}</b></li>`).join('')+'</ul>';
 if(WAIT_MODE)drawWaitUI(L);
}
function setFollow(id){followId=id;const L=BOARD.slice().sort((a,b)=>b.score-a.score||b.found-a.found);if(SPEC)drawSpecHud(L);else if(WAIT_MODE)drawWaitUI(L)}
function cycleFollow(dir){const ids=[...peers.keys()];if(!ids.length){setFollow(null);return}if(followId===null){setFollow(dir>0?ids[0]:ids[ids.length-1]);return}const idx=ids.indexOf(followId);setFollow(ids[(idx+dir+ids.length)%ids.length])}
function drawSpecHud(L){
 if(!SPEC||!MP)return;
 if(followId!==null&&!peers.has(followId))followId=null;
 spHud.style.display='block';
 const st=SPEC_STATE;
 const isQuiz=st.mode==='quiz';
 const isWaitZ=st.mode==='zone_wait';
 const stTxt=isQuiz
  ?'Kuis Cepat Sedang Berlangsung'
  :(isWaitZ
   ?`Menunggu Zona ${st.zone} (${st.readyCount}/${st.total||L.length} siap)`
   :(st.mode==='explore'||st.mode==='z2'||st.mode==='z3'
    ?`Game Aktif · Zona ${st.zone||(st.mode==='z2'?2:st.mode==='z3'?3:1)}`
    :'Ruang Tunggu · Menunggu Mulai Game'));
 spHud.innerHTML=`<div class="sp-top"><b>KENDALI 3D · ${esc(MP.code)}</b><span style="font-size:12px;color:var(--ink-secondary)">${L.length} siswa</span></div>
  <div class="sp-nav"><a class="cb-nav-btn cb-nav-sm is-back" href="/guru" data-nav-label="Membuka Ruang Kendali Guru…">${ICO_BK}<span>Dashboard</span></a><a class="cb-nav-btn cb-nav-sm is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BK}<span>Utama</span></a></div>
  <div class="sp-ctrl">
   <div class="sp-st"><i></i><span>${stTxt}</span></div>
   <button type="button" class="cb-btn sp-primary" id="sp-start-game">▶ Mulai Game</button>
   <div class="sp-row">
    <button type="button" class="cb-btn cb-btn-ghost" id="sp-z1">Zona 1</button>
    <button type="button" class="cb-btn cb-btn-ghost" id="sp-z2">Zona 2</button>
    <button type="button" class="cb-btn cb-btn-ghost" id="sp-z3">Zona 3</button>
   </div>
   ${isWaitZ?'<button type="button" class="cb-btn cb-btn-amber sp-primary" id="sp-force-go">Lanjut Sekarang</button>':''}
   <div class="sp-row">
    ${isQuiz
     ?'<button type="button" class="cb-btn cb-btn-amber" id="sp-stop-q">Hentikan Kuis</button>'
     :'<button type="button" class="cb-btn cb-btn-ghost" id="sp-start-q">Kuis Cepat</button>'}
    <button type="button" class="cb-btn cb-btn-ghost" id="sp-reset">Reset Skor</button>
    <button type="button" class="cb-btn cb-btn-ghost" id="sp-copy">Salin Link</button>
   </div>
  </div>
  <button type="button" class="sp-item${followId===null?' on':''}" data-fid="all" style="margin-bottom:6px"><span>Panorama Sel (Semua Siswa)</span></button>
  <div id="spec-list">${L.length?L.map(p=>`<button type="button" class="sp-item${followId===p.id?' on':''}" data-fid="${p.id}"><span style="color:${esc(p.color)}">${followId===p.id?'● ':''}${esc(p.name)}</span><span style="color:#8fb7c4;font-size:11px">${p.found}/${IT.length} · <b style="color:#e8fbff">${p.score}</b></span></button>`).join(''):'<div style="color:#8fb7c4;font-size:12px;padding:6px">Belum ada siswa masuk kelas.</div>'}</div>`;
 spHud.querySelectorAll('[data-fid]').forEach(btn=>btn.onclick=()=>setFollow(btn.dataset.fid==='all'?null:+btn.dataset.fid));
 const bStart=$('sp-start-game');if(bStart)bStart.onclick=()=>{send({t:'start_explore'});toast('Game dimulai untuk semua siswa.',false,2600)};
 const bZ1=$('sp-z1');if(bZ1)bZ1.onclick=()=>send({t:'set_zone',zone:1});
 const bZ2=$('sp-z2');if(bZ2)bZ2.onclick=()=>send({t:'set_zone',zone:2});
 const bZ3=$('sp-z3');if(bZ3)bZ3.onclick=()=>send({t:'set_zone',zone:3});
 const bForce=$('sp-force-go');if(bForce)bForce.onclick=()=>send({t:'force_zone_go'});
 const bSQ=$('sp-start-q');if(bSQ)bSQ.onclick=()=>send({t:'start'});
 const bStopQ=$('sp-stop-q');if(bStopQ)bStopQ.onclick=()=>send({t:'stop'});
 const bReset=$('sp-reset');if(bReset)bReset.onclick=()=>{send({t:'reset'});toast('Skor kuis di-reset.',false,2200)};
 const bCopy=$('sp-copy');if(bCopy)bCopy.onclick=()=>{const u=location.origin+'/?kode='+encodeURIComponent(MP.code);if(navigator.clipboard)navigator.clipboard.writeText(u);toast('Tautan kelas disalin: '+u,false,2600)};
 const cur=followId!==null?L.find(x=>x.id===followId):null;
 spBar.style.display='flex';
 spBar.innerHTML=`<button type="button" class="cb-nav-btn cb-nav-sm" id="sp-prev" title="Siswa sebelumnya">◀ Sebelumnya</button><span style="white-space:nowrap">${cur?`Mengikuti <b style="color:${esc(cur.color)}">${esc(cur.name)}</b> · ${cur.found}/${IT.length} · ${cur.score} pts`:'<b>Panorama Sel</b> (klik siswa untuk mengikuti)'}</span><button type="button" class="cb-nav-btn cb-nav-sm" id="sp-next" title="Siswa berikutnya">Berikutnya ▶</button>${cur?'<button type="button" class="cb-nav-btn cb-nav-sm cb-nav-amber" id="sp-all">Lepas</button>':''}`;
 $('sp-prev').onclick=()=>cycleFollow(-1);$('sp-next').onclick=()=>cycleFollow(1);
 if($('sp-all'))$('sp-all').onclick=()=>setFollow(null);
}
function spectateCard(msg){const qs=new URLSearchParams(location.search);const pre=(qs.get('kode')||sessionStorage.cbCode||'').toUpperCase();
 card(`<div class="card-head"><h2>Pantau Siswa di 3D</h2><span class="cb-badge">MODE SPECTATOR GURU</span></div><p>Masukkan kode kelas dari Dashboard Guru untuk melihat &amp; mengikuti pergerakan siswa secara langsung.</p>${msg?`<div class="fact" style="border-color:var(--state-danger);background:var(--state-danger-bg)"><span>${esc(msg)}</span></div>`:''}<input id="scd" placeholder="KODE KELAS" maxlength="6" style="text-transform:uppercase" value="${esc(pre)}"><div class="row"><a class="cb-nav-btn is-back" href="/guru" data-nav-label="Membuka Ruang Kendali Guru…">${ICO_BK}<span>Dashboard Guru</span></a><button id="sgo" style="margin-left:auto">Masuk Spectator</button></div><div class="cb-card-foot"><a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BK}<span>Layar Utama</span></a></div>`);
 $('sgo').onclick=()=>{const c=$('scd').value.trim().toUpperCase();if(!c){spectateCard('Isi kode kelas terlebih dahulu.');return}connectSpectator(c)}}
 let _leaving=false;addEventListener('beforeunload',()=>{_leaving=true});
 function connectSpectator(code,wantFollow=null){
 if(!/^https?:$/.test(location.protocol)){spectateCard('Mode spectator butuh server (npm start / npx wrangler dev).');return}
 const wsUrl=window.CB_WS_URL||new URLSearchParams(location.search).get('ws')||((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
 try{WS=new WebSocket(wsUrl)}catch(e){spectateCard('Tidak bisa terhubung ke server.');return}
 WS.onopen=()=>send({t:'spectate',code});
 WS.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}if(d.t==='spectating'&&wantFollow)followId=+wantFollow;onMsg(d)};
 WS.onerror=()=>{if(!MP)spectateCard('Tidak bisa terhubung ke server.')};
 WS.onclose=()=>{if(MP){MP=null;SPEC=false;spHud.style.display=spBar.style.display='none';if(!_leaving)toast('Koneksi terputus.',false,2800)}}}
function joinCard(msg){const qs=new URLSearchParams(location.search);
 card(`<div class="card-head"><h2>Gabung Kelas</h2><span class="cb-badge amber">MODE KELAS</span></div><p>Masukkan nama dan kode kelas dari guru.</p>${msg?`<div class="fact" style="border-color:var(--state-danger);background:var(--state-danger-bg)"><span>${esc(msg)}</span></div>`:''}<input id="nm" placeholder="Nama kamu" maxlength="16" value="${esc(myName)}"><input id="cd" placeholder="KODE KELAS" maxlength="6" style="text-transform:uppercase" value="${esc((qs.get('kode')||'').toUpperCase())}"><div class="row"><button class="cb-nav-btn is-back" id="bk" type="button">${ICO_BK}<span>Pilih Penjelajah</span></button><button id="jg" style="margin-left:auto">Gabung Kelas</button></div><div class="cb-card-foot"><a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…">${ICO_BK}<span>Layar Utama</span></a></div>`);
 $('bk').onclick=()=>{if(window.openCharMenu)window.openCharMenu(false);else location.reload()};
 $('jg').onclick=()=>{const n=$('nm').value.trim(),c=$('cd').value.trim();if(!n||!c){joinCard('Isi nama dan kode kelas.');return}myName=n;connect(n,c)}}
function connect(name,code){
 if(!/^https?:$/.test(location.protocol)){joinCard('Mode kelas butuh server. Jalankan: npm start atau npx wrangler dev, lalu buka alamat yang tampil.');return}
 const wsUrl=window.CB_WS_URL||new URLSearchParams(location.search).get('ws')||((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws');
 try{WS=new WebSocket(wsUrl)}catch(e){joinCard('Tidak bisa terhubung ke server.');return}
 WS.onopen=()=>{const ci=window.getActiveCharInfo?window.getActiveCharInfo():null;send({t:'join',name,code,charId:(ci&&ci.id)||'cellcy-default'})};
 WS.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}onMsg(d)};
 WS.onerror=()=>{if(!MP)joinCard('Tidak bisa terhubung ke server.')};
 WS.onclose=()=>{if(MP){MP=null;WAIT_MODE=null;waitBanner.style.display=spBar.style.display=bd.style.display=eb.style.display='none';if(!_leaving)toast('Koneksi kelas terputus.',false,2800)}}}
let me=null;
function onMsg(d){switch(d.t){
 case 'err':if(SPEC&&MP){toast(d.m,true,3600);break}SPEC||location.pathname==='/spectator'?spectateCard(d.m):joinCard(d.m);break;
 case 'spectating':SPEC=true;MP={code:d.code,spec:true};myId=null;BOARD=d.board;d.players.forEach(addPeer);
  SPEC_STATE={mode:d.mode||'lobby',zone:d.targetZone||(d.zoneStatus&&d.zoneStatus.zone)||0,readyCount:(d.zoneStatus&&d.zoneStatus.readyCount)||0,total:(d.zoneStatus&&d.zoneStatus.total)||BOARD.length};
  P.visible=false;$('hud').style.display='none';$('act').style.display='none';eb.style.display='none';bd.style.display='none';
  close();phase='spectate';drawBoard();
  toast('Kendali 3D Guru aktif untuk kelas '+d.code+'. Gunakan panel kiri untuk memulai game & pantau siswa.',false,4500);break;
 case 'joined':MP={code:d.code};myId=d.id;myCol=d.color;BOARD=d.board;d.players.forEach(addPeer);
  core.material.color.set(myCol);core.material.emissive.set(myCol);if(window.setPlayerColor)window.setPlayerColor(myCol);
  if(window.getCharExpression){const cur=window.getCharExpression();if(cur&&cur!=='auto')send({t:'expr',e:cur})}
  me=me||mkLabel(myName+' (kamu)',myCol);close();bd.style.display='block';eb.style.display='flex';
  if(d.mode==='lobby'){
   enterWaitSpectator('lobby');
   toast('Kamu masuk Mode Spectator kelas '+d.code+'. Bebas jalan-jalan & beri reaksi sambil menunggu guru memulai game!',false,4500);
  }else if(d.mode==='quiz'){
   enterWaitSpectator('quiz_wait');
   toast('Kuis sedang berlangsung. Kamu di Mode Spectator sampai pertanyaan berikutnya!',false,4200);
  }else if(d.mode==='zone_wait'){
   WAIT_ZONE={zone:d.targetZone||1,readyCount:0,total:BOARD.length,iAmReady:false};
   enterWaitSpectator('zone_wait');
   toast('Menunggu semua siswa siap di Zona '+(d.targetZone||1)+'.',false,4000);
  }else{
   exitWaitSpectator('explore');drawBoard();
   toast('Kamu masuk kelas '+d.code+'. Jelajahi sel bersama teman! Tombol 1-4 untuk emote.',false,4000);
  }
  break;
 case 'peer':addPeer(d);if(SPEC||WAIT_MODE)drawBoard();break;
 case 'left':delPeer(d.id);if(SPEC||WAIT_MODE)drawBoard();break;
 case 'snap':for(const[id,x,z]of d.p){const p=peers.get(id);if(p){p.tx=x;p.tz=z}}break;
 case 'board':BOARD=d.board;if(MP)drawBoard();break;
 case 'all_done':if(SPEC){toast(`Semua siswa selesai${d.zone?' di Zona '+d.zone:''}. Pilih zona berikutnya di panel kiri.`,false,4800);drawBoard();break}if(MP){toast('Semua siswa sudah selesai. Menunggu guru melanjutkan.',false,4500);if(WAIT_MODE)drawBoard()}break;
 case 'zone_wait':{
  if(SPEC){SPEC_STATE={mode:'zone_wait',zone:d.zone,readyCount:d.readyCount||0,total:d.total||BOARD.length};drawBoard();break}
  const sameZ=WAIT_ZONE.zone===d.zone&&WAIT_ZONE.iAmReady;
  WAIT_ZONE={zone:d.zone,readyCount:d.readyCount||0,total:d.total||BOARD.length,iAmReady:sameZ};
  if(window.z2isActive&&window.z2isActive()&&window.exitZone2Silent)window.exitZone2Silent();
  if(window.z3isActive&&window.z3isActive()&&window.exitZone3Silent)window.exitZone3Silent();
  if(window.closeFinalQuiz)window.closeFinalQuiz();
  close();
  enterWaitSpectator('zone_wait');
  break;
 }
 case 'zone_go':{
  if(SPEC){SPEC_STATE={mode:d.zone===1?'explore':d.zone===2?'z2':'z3',zone:d.zone,readyCount:0,total:BOARD.length};drawBoard();toast(`Zona ${d.zone} dimulai untuk semua siswa.`,false,3200);break}
  WAIT_ZONE={zone:d.zone,readyCount:0,total:0,iAmReady:true};
  close();
  exitWaitSpectator('explore');
  if(d.zone===1){
   if(window.z2isActive&&window.z2isActive()&&window.exitZone2Silent)window.exitZone2Silent();
   if(window.z3isActive&&window.z3isActive()&&window.exitZone3Silent)window.exitZone3Silent();
   toast('Memulai Zona 1 · The Explorer.',false,3500);
  }else if(d.zone===2){
   if(window.z3isActive&&window.z3isActive()&&window.exitZone3Silent)window.exitZone3Silent();
   if(window.startZone2)window.startZone2(true);
   toast('Memulai Zona 2 · The Protein Factory.',false,3500);
  }else if(d.zone===3){
   if(window.z2isActive&&window.z2isActive()&&window.exitZone2Silent)window.exitZone2Silent();
   if(window.startZone3)window.startZone3(true);
   toast('Memulai Zona 3 · Floor is Lava.',false,3500);
  }
  break;
 }
 case 'emote':{const p=d.id===myId?{el:me}:peers.get(d.id);if(p&&p.el)emote(p.el,d.i);if(d.id!==myId&&p&&p.av&&p.av.setExpression&&EM_EXPR[d.i])p.av.setExpression(EM_EXPR[d.i],2.5);break}
 case 'expr':{const p=peers.get(d.id);if(p){if(!d.d)p.expr=d.e;if(p.av&&p.av.setExpression)p.av.setExpression(d.e,d.d||0);if(EXPR_ICO[d.e])flashBadge(p.el,EXPR_ICO[d.e])}break}
 case 'char':{const p=peers.get(d.id);if(p&&d.charId){p.charId=d.charId;attachPeerAvatar(p)}break}
 case 'mode':
  if(SPEC){SPEC_STATE.mode=d.mode;drawBoard();break}
  if(d.mode==='explore'){if(window.z2isActive&&window.z2isActive()&&window.exitZone2Silent)window.exitZone2Silent();if(window.z3isActive&&window.z3isActive()&&window.exitZone3Silent)window.exitZone3Silent();close();exitWaitSpectator('explore');drawBoard();toast('Sesi eksplorasi dimulai. Jelajahi 13 organel bersama teman sekelas.',false,3800)}
  else if(d.mode==='quiz'){if(window.z2isActive&&window.z2isActive()&&window.exitZone2Silent)window.exitZone2Silent();if(window.z3isActive&&window.z3isActive()&&window.exitZone3Silent)window.exitZone3Silent();close();exitWaitSpectator('challenge');target=null;toast('Kuis dimulai. Klik organel yang benar.',false,3000)}
  break;
 case 'q':if(SPEC){SPEC_STATE.mode='quiz';qa={...d,t0:performance.now()};$('q').style.display='block';renderQ();drawBoard();break}if(window.z2isActive&&window.z2isActive()&&window.exitZone2Silent)window.exitZone2Silent();if(window.z3isActive&&window.z3isActive()&&window.exitZone3Silent)window.exitZone3Silent();close();exitWaitSpectator('challenge');if($('hud'))$('hud').classList.add('collapsed');qa={...d,t0:performance.now()};qLock=false;lastSec=-1;$('q').style.display='block';renderQ();$('toast').style.display='none';break;
 case 'ack':qLock=true;renderQ();break;
 case 'qres':{
  const hadQ=!!qa;
  if(qa)qa.over=true;
  qLock=true;
  const o=IT.find(x=>x.id===d.correct),g=d.gain?d.gain[myId]:undefined;
  BOARD=d.board;drawBoard();
  if(o)burst(o.pos,o.rr);
  if(SPEC){
   toast(`Jawaban benar: <b>${o?o.name:''}</b>`,false,3500);
  }else if(!WAIT_MODE&&hadQ){
   toast(g>0?`Benar! +${g} poin. Jawabannya: <b>${o?o.name:''}</b>`:`${g===0?'Salah':'Tidak menjawab'}. Jawaban benar: <b>${o?o.name:''}</b>`,!(g>0),3800);
  }
  if(qa){
   const tot=qa.n||d.n||'?';
   $('q').innerHTML=`<div class="q-head"><span class="q-num">PERTANYAAN ${(d.i|0)+1}/${tot}</span><span class="q-timer done">SELESAI</span></div><div class="q-text">${qa.text||''}</div>`;
  }
  break}
 case 'final':{qa=null;$('q').style.display='none';BOARD=d.board;if(SPEC){SPEC_STATE.mode='explore';drawBoard();toast('Kuis selesai. Lihat peringkat siswa di panel kiri.',false,5000);break}drawBoard();if(WAIT_MODE){drawBoard();break}phase='panel';
  const L=d.board.slice().sort((a,b)=>b.score-a.score),md=['1.','2.','3.'];
  card(`<div class="card-head"><h2>Papan Peringkat</h2><span class="cb-badge amber">KUIS SELESAI</span></div><div class="fact" style="max-height:46vh;overflow:auto;display:block">${L.map((p,i)=>`<div style="display:flex;justify-content:space-between;padding:5px 0;${p.id===myId?'font-weight:700;color:var(--acc)':''}"><span>${md[i]||i+1+'.'} ${esc(p.name)}</span><b class="cb-num">${p.score}</b></div>`).join('')}</div><div class="row"><button id="ok">Lanjut Menjelajah</button></div>`);
  $('ok').onclick=()=>{close();phase='explore'};break}
}}
function renderQ(){
 if(!qa)return;
 const elapsed=(performance.now()-qa.t0)/1000;
 const dur=Math.max(1,qa.dur||15);
 const left=Math.max(0,Math.ceil(dur-elapsed));
 const pct=Math.max(0,Math.min(100,((dur-elapsed)/dur)*100));
 const urgent=left<=5;
 $('q').innerHTML=`<div class="q-head"><span class="q-num">PERTANYAAN ${qa.i+1}/${qa.n}${qLock?' · TERKIRIM':''}</span><span class="q-timer${urgent?' urgent':''}">⏱ ${left}s</span></div><div class="q-text">${qa.text}</div><div class="q-bar"><i style="width:${pct.toFixed(1)}%"></i></div>`;
}
window.mpAnswer=id=>{if(!qa||qa.over||qLock)return;send({t:'ans',i:qa.i,id});const o=IT.find(x=>x.id===id);if(o)toast(`Jawaban terkirim: <b>${o.name}</b>`,false,2000)};
window.mpFound=id=>{send({t:'found',id});if(MP&&!SPEC&&typeof found==='number'&&found>=IT.length){setTimeout(()=>{if(MP&&!SPEC&&phase==='explore'){enterWaitSpectator('done');toast('Semua 13 organel ditemukan. Masuk Mode Spectator menunggu teman lain atau guru.',false,4500)}},900)}};
window.mpSyncScore=prog=>{if(!MP||!prog||!prog.scores)return;send({t:'sync_score',z1:prog.scores.z1||0,z2:prog.scores.z2||0,z3:prog.scores.z3||0,qf:prog.scores.qf||0})};
window.mpReportZoneScore=(zone,score)=>{if(!MP||SPEC)return;const k=zone===4?'qf':('z'+zone);send({t:'sync_score',[k]:score})};
window.mpZoneDone=(zone,score)=>{if(!MP||SPEC)return;send({t:'zone_done',zone,score});enterWaitSpectator('done');toast(zone===4?`Kuis Akhir selesai (${score}/100). Masuk Mode Spectator menunggu teman lain atau guru.`:`Zona ${zone} selesai. Masuk Mode Spectator menunggu teman lain atau guru.`,false,4200)};
window.mpSendExpr=(e,d=0)=>{if(MP)send(d>0?{t:'expr',e,d}:{t:'expr',e})};
window.mpSendChar=charId=>{if(MP&&!SPEC&&charId)send({t:'char',charId})};
window.mpTick=(dt,t)=>{if(!MP)return;
 for(const p of peers.values()){const k=Math.min(1,dt*10),mx=p.tx-p.g.position.x,mz=p.tz-p.g.position.z;
  p.g.position.x+=mx*k;p.g.position.z+=mz*k;
  if(!p.av&&window.charPeer)attachPeerAvatar(p);
  if(p.av)p.av.update(dt,t,Math.min(9,Math.hypot(mx,mz)/Math.max(dt,.016)),mx,mz);
  else if(p.r){p.g.position.y=1.3+Math.sin(t*2+p.ph)*.15;p.r.rotation.z=t}
  tmp.set(p.g.position.x,p.g.position.y+(window.CHAR_HEAD||1.5),p.g.position.z).project(C);p.el.style.display=tmp.z<1?'block':'none';p.el.style.transform=`translate(${(tmp.x*.5+.5)*innerWidth}px,${(-tmp.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`}
 if(me&&!SPEC){tmp.set(P.position.x,P.position.y+(window.CHAR_HEAD||1.5),P.position.z).project(C);me.style.display=tmp.z<1?'block':'none';me.style.transform=`translate(${(tmp.x*.5+.5)*innerWidth}px,${(-tmp.y*.5+.5)*innerHeight}px) translate(-50%,-50%)`}
 if(!SPEC){sendT+=dt;if(sendT>.1){sendT=0;const x=+P.position.x.toFixed(2),z=+P.position.z.toFixed(2);if(x!==lx||z!==lz){lx=x;lz=z;send({t:'pos',x,z})}}}
 if(qa&&!qa.over){const s=Math.ceil(qa.dur-(performance.now()-qa.t0)/1000);if(s!==lastSec){lastSec=s;renderQ()}}}
window.mpSpecCam=(dt,t,cp2,lookAt,camCtl)=>{if(!SPEC&&(!WAIT_MODE||followId===null))return false;
 const fp=followId!==null?peers.get(followId):null;
 if(fp){
  const activePitch=Math.max(.18,Math.min(1.25,camCtl.pitch));
  const dist=Math.max(8,Math.min(24,camCtl.dist*.85));
  const hD=Math.cos(activePitch)*dist,vD=Math.sin(activePitch)*dist;
  const sy=Math.sin(camCtl.yaw),cy=Math.cos(camCtl.yaw);
  cp2.set(fp.g.position.x+sy*hD,Math.max(2,2.4+vD),fp.g.position.z+cy*hD);
  lookAt.lerp(tmp.set(fp.g.position.x,2.6,fp.g.position.z),1-Math.exp(-dt*7));
 }else{
  const dist=Math.max(22,Math.min(44,camCtl.dist*1.6));
  const yaw=camCtl.yaw+t*.05;
  const pitch=Math.max(.35,Math.min(1.25,camCtl.pitch));
  cp2.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.max(12,Math.sin(pitch)*dist),Math.cos(yaw)*Math.cos(pitch)*dist);
  lookAt.lerp(tmp.set(0,1,0),1-Math.exp(-dt*4));
 }
 return true};
addEventListener('keydown',e=>{if(!SPEC)return;if(e.key==='ArrowRight')cycleFollow(1);else if(e.key==='ArrowLeft')cycleFollow(-1)});
window.openJoinMenu=()=>joinCard();
const jb=$('join');if(jb)jb.onclick=window.openJoinMenu;
const _qs=new URLSearchParams(location.search);
if(location.pathname==='/spectator'||_qs.get('go')==='spectate'){
 setTimeout(()=>{const c=(_qs.get('kode')||sessionStorage.cbCode||'').toUpperCase();const fl=_qs.get('follow');if(c)connectSpectator(c,fl);else spectateCard()},60);
}else if(_qs.get('kode')){const c=$('card');if(c)setTimeout(()=>{if(phase==='intro')joinCard()},50)}
})();
