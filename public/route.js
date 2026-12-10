// Routing dari beranda: /play?go=zona1|zona2|join&kode=..&nama=..
// Catatan: go=zona1 tetap menampilkan menu Pilih Karakter terlebih dulu sebelum masuk eksplorasi.
(()=>{const q=new URLSearchParams(location.search),go=q.get('go'),$=i=>document.getElementById(i);
const c=$('card');if(c&&!c.querySelector('a[href="/"]'))c.insertAdjacentHTML('beforeend','<div class="cb-card-foot"><a class="cb-nav-btn is-back" href="/" data-nav-label="Kembali ke Layar Utama…"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></svg><span>Layar Utama</span></a></div>');
setTimeout(()=>{
 if(go==='zona2'){const b=$('z2s');b&&b.click()}
 else if(go==='join'&&q.get('kode')&&q.get('nama')){const j=$('join');if(j)j.click();const nm=$('nm'),cd=$('cd'),jg=$('jg');if(nm&&cd&&jg){nm.value=q.get('nama').slice(0,16);cd.value=q.get('kode').toUpperCase().slice(0,6);jg.click()}}
},80)})();
