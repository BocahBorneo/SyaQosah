/* Syahadah & Munaqosah — logika frontend. SPA tanpa reload; data dari GAS lewat js/api.js */
const BOOT=(()=>{try{return JSON.parse(localStorage.getItem('sm_pub'))||{}}catch(e){return {}}})();
var terakhirSync=0;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEC=['Tarakan Tengah','Tarakan Barat','Tarakan Timur','Tarakan Utara'];
const S={tok:null,user:null,vers:{},cfg:BOOT.cfg||{},prog:'Semua',page:1,pend:0,lim:{bayar:50,absen:100,nilai:80,rekap:100},ab:{},dr:{},at:'p',sel:null,sisi:'d',asisi:'d',ks:null,asel:null,achk:new Set(),nl:[],nmc:{},d:{peserta:[],pembayaran:[],kategori:[],soal:[],jadwal:BOOT.jadwal||[],nilai:[],absensi:[],absensip:[],panitia:[],sertifikat:[],dokumen:[]}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={g(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},r(k){try{localStorage.removeItem(k)}catch(e){}}};
function toast(m,t){const e=document.createElement('div');e.className='toast '+(t||'');e.textContent=m;$('#toasts').append(e);setTimeout(()=>e.remove(),3800)}
function busy(b,on){if(!b)return;if(on){b.dataset.t=b.textContent;b.disabled=true;b.textContent='Memproses…'}else{b.disabled=false;b.textContent=b.dataset.t||b.textContent}}
const galat=(f,m)=>{const e=f.querySelector('.err');if(e)e.textContent=m||''};
const ini=n=>String(n||'?').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const tgl=s=>{try{return new Date(s+'T00:00:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(e){return s}};
const ADM=['dash','peserta','bayar','absen','nilai','soal','rekap','asert','dok','notif','atur'],TTL={dok:'Dokumen',notif:'Notifikasi',soal:'Soal & Kisi-kisi',rekap:'Rekap Hasil Ujian',asert:'Sertifikat',atur:'Pengaturan Panitia',dash:'Dashboard Admin',peserta:'Pendaftaran',bayar:'Pembayaran',absen:'Absensi',nilai:'Input Nilai'};
const RN={dash:rDash,peserta:rPeserta,jadwal:rJadwal,bayar:rBayar,absen:rAbsen,nilai:rNilai,rekap:rRekap,asert:rAsert,atur:rAtur,soal:rSoal,dok:rDok,notif:rNotif,ceknilai:rCek,sertifikat:()=>{S.sertTry=0;rSertP()}};
const ROLE={panitia:'Panitia Pusat',admin_kecamatan:'Admin Kecamatan',munaqist:'Munaqist',peserta:'Peserta'};
const ACC={panitia:['dash','peserta','bayar','absen','nilai','soal','rekap','asert','dok','notif','atur'],admin_kecamatan:['dash','peserta','bayar','absen','nilai','rekap'],munaqist:['nilai']};
const isAdm=()=>S.user&&!!ACC[S.user.role];

/* ── Navigasi instan ── */
function go(id){
  if((id==='ceknilai'||id==='sertifikat')&&!S.user)id='login';
  if(ADM.includes(id)&&!(isAdm()&&ACC[S.user.role].includes(id)))id=isAdm()?ACC[S.user.role][0]:'beranda';
  const a=ADM.includes(id);$('#pub').hidden=a;$('#pubv').hidden=a;$('#shell').hidden=!a;
  $$('.view').forEach(v=>v.hidden=v.id!=='v-'+id);
  $$('[data-go]').forEach(e=>e.classList.toggle('on',e.dataset.go===id));
  if(a){$('#ttl').textContent=TTL[id];$('#prog').hidden=false}
  (RN[id]||(()=>{}))();
  $('#side').classList.remove('open');scrollTo(0,0);
}

/* ── Cache lokal & data ── */
const simpanCache=()=>ls.s('sm_cache',{user:S.user,vers:S.vers,d:{peserta:S.d.peserta,pembayaran:S.d.pembayaran,kategori:S.d.kategori,soal:S.d.soal,jadwal:S.d.jadwal,nilai:S.d.nilai,absensi:S.d.absensi,absensip:S.d.absensip,panitia:S.d.panitia,sertifikat:S.d.sertifikat,dokumen:S.d.dokumen}});
function terapkan(b){S.user=b.user;S.vers=b.vers;Object.assign(S.d,b.d);Object.assign(S.cfg,b.cfg);simpanCache();terakhirSync=Date.now();tampilUser()}
function tampilUser(){
  const u=S.user;$('#authbtns').hidden=!!u;$('#userbtns').hidden=!u;if(!u)return;
  $('#pn').textContent=u.nama.split(' ')[0];$('#toAdm').hidden=!isAdm();$('#un').textContent=u.nama;$('#ur').textContent=ROLE[u.role]||u.role;$('#uav').textContent=ini(u.nama);
  fillKec();$$('.side nav a').forEach(a=>a.hidden=!(ACC[u.role]||[]).includes(a.dataset.go));$('#atk').hidden=u.role!=='panitia';
  ['#ak','#bk'].forEach(s=>{const a=u.role==='admin_kecamatan';$(s).disabled=a;if(a)$(s).value=u.kec});
}
function rUlang(){const v=$$('.view').find(x=>!x.hidden);if(v)(RN[v.id.slice(2)]||(()=>{}))()}
function masuk(){tampilUser();go(isAdm()?ACC[S.user.role][0]:S.user.role==='peserta'?'ceknilai':'beranda')}
function keluar(){S.tok=null;S.user=null;S.vers={};S.d.peserta=[];S.d.pembayaran=[];S.d.nilai=[];S.d.absensi=[];S.d.absensip=[];S.d.panitia=[];S.d.sertifikat=[];S.d.dokumen=[];S.ntf=null;S.dok=null;S.ab={};S.dr={};S.sel=null;ls.r('sm_tok');ls.r('sm_cache');tampilUser();go('beranda')}

/* ── Halaman publik ── */
function rBeranda(){$('#hl').textContent=(S.cfg.lembaga||'LPPTKA BKPRMI Kota Tarakan');$('#qt').textContent=S.cfg.kutipan?'“'+S.cfg.kutipan+'”':''}
function rJadwal(){
  const f=$('#fjd').value,L=S.d.jadwal.filter(j=>!f||j.Jenis===f).sort((a,b)=>String(b.Tanggal).localeCompare(a.Tanggal));
  const c={'Berlangsung':'live','Akan Datang':'in','Selesai':''};
  $('#jd').innerHTML=L.length?L.map(j=>`<div class="card jd"><div><b>${esc(j.Judul)}</b><small><span><i class="bi bi-calendar3"></i> ${esc(tgl(j.Tanggal))} | ${esc(j.Waktu)} WITA</span><span><i class="bi bi-geo-alt"></i> ${esc(j.Lokasi)}</span></small></div><span class="pill ${c[j.Status]||''}">${esc(j.Status)}</span></div>`).join(''):'<div class="card empty" style="margin-top:14px"><i class="bi bi-calendar3" style="font-size:28px"></i><p>Belum ada jadwal</p></div>';
}

/* ── Dashboard ── */
const pl=()=>S.d.peserta.filter(p=>S.prog==='Semua'||p.Jenis===S.prog);
const byr=()=>{const m={};S.d.pembayaran.forEach(b=>m[b.PesertaID]=b.Status);return m};
const stp=s=>`<span class="pill ${s==='Lunas'?'ok':s==='Menunggu'?'in':'wn'}">${esc(s||'Belum Bayar')}</span>`;
function rDash(){
  const P=pl(),B=byr(),lun=P.filter(p=>B[p.ID]==='Lunas').length,n=P.length,ids=new Set(P.map(p=>p.ID)),hd=S.d.absensi.filter(a=>a.Tanggal===hariIni()&&a.Hadir==='TRUE'&&ids.has(a.PesertaID)).length,nl=S.d.nilai.filter(r=>ids.has(r.PesertaID)&&hitung(pj(r.Data)).lengkap).length;
  $('#kpi').innerHTML=[['Total Peserta',n,'Terdaftar periode aktif','bi-people'],['Sudah Bayar',lun,n?(lun/n*100).toFixed(1)+'% lunas administrasi':'Belum ada data','bi-cash-coin'],['Hadir Hari Ini',hd,'Check-in lokasi ujian','bi-person-check'],['Nilai Masuk',nl,n?(nl/n*100).toFixed(1)+'% nilai lengkap':'Belum ada data','bi-journal-check']]
   .map(k=>`<div class="card kpi"><div class="row-b"><span>${k[0]}</span><span class="ic"><i class="bi ${k[3]}"></i></span></div><b>${k[1]}</b><small>${k[2]}</small></div>`).join('');
  const c=KEC.map(k=>[k,P.filter(p=>p.Kecamatan===k).length]),mx=Math.max(1,...c.map(x=>x[1]));
  $('#bars').innerHTML=c.map((x,i)=>`<div class="bar"><em>${x[1]}</em><i style="height:${x[1]/mx*100}%;opacity:${1-i*.2}"></i><span>${x[0]}</span></div>`).join('');
  const pc=n?lun/n*100:0;$('#donut').style.setProperty('--p',pc);$('#donut b').textContent=Math.round(pc)+'%';
  $('#lg').innerHTML=`<span><i style="background:var(--em)"></i>Lunas (${lun})</span><span><i style="background:var(--head);border:1px solid var(--bd)"></i>Belum Bayar (${n-lun})</span>`;
  $('#recent').innerHTML=P.length?P.slice(-4).reverse().map(p=>`<tr><td data-l="Nama"><b>${esc(p.Nama)}</b></td><td data-l="Kecamatan">${esc(p.Kecamatan)}</td><td data-l="Status">${stp(B[p.ID])}</td></tr>`).join(''):'<tr><td colspan="3" class="empty">Belum ada pendaftar.</td></tr>';
}

/* ── Data Peserta ── */
const can=p=>S.user&&(S.user.role==='panitia'||(S.user.role==='admin_kecamatan'&&p.Kecamatan===S.user.kec));
function rPeserta(){
  const q=($('#q').value||'').toLowerCase().trim(),fk=$('#fk').value,fj=$('#fj').value,B=byr();
  const L=pl().filter(p=>(!fk||p.Kecamatan===fk)&&(!fj||p.Jenis===fj)&&(!q||[p.Nama,p.NKU,p.NoPeserta,p.NamaUnit].join(' ').toLowerCase().includes(q)));
  const n=Math.max(1,Math.ceil(L.length/10));S.page=Math.min(S.page,n);const R=L.slice((S.page-1)*10,S.page*10);
  $('#tb').innerHTML=R.length?R.map(p=>`<tr><td data-l="No. Peserta"><b class="mono">${esc(p.NoPeserta)}</b></td><td data-l="Nama">${esc(p.Nama)}</td><td data-l="NKU" class="mono">${esc(p.NKU)}</td><td data-l="Unit">${esc(p.NamaUnit)}</td><td data-l="Kecamatan">${esc(p.Kecamatan)}</td><td data-l="Status">${stp(B[p.ID])}</td><td data-l="Aksi"><button class="btn sm" data-act="detail" data-id="${esc(p.ID)}">Detail</button> ${can(p)?`<button class="btn sm" data-act="edit" data-id="${esc(p.ID)}">Edit</button> `:''}${S.user.role==='panitia'?`<button class="btn sm dng" data-act="hapus" data-id="${esc(p.ID)}">Hapus</button>`:''}</td></tr>`).join(''):'<tr><td colspan="7" class="empty">Belum ada data peserta.</td></tr>';
  const pg=[];for(let i=1;i<=n;i++)if(i===1||i===n||Math.abs(i-S.page)<=1)pg.push(i);
  $('#pg').innerHTML=`<small>Menampilkan ${L.length?(S.page-1)*10+1:0}–${Math.min(S.page*10,L.length)} dari ${L.length} hasil</small><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-pg="${S.page-1}" ${S.page<2?'disabled':''} aria-label="Sebelumnya">‹</button>${pg.map(i=>`<button data-pg="${i}" class="${i===S.page?'on':''}">${i}</button>`).join('')}<button data-pg="${S.page+1}" ${S.page>=n?'disabled':''} aria-label="Berikutnya">›</button></div>`;
}
const F=(w,l,n,t,x)=>`<label class="f ${w}">${l}<input name="${n}" type="${t}" ${x||''}></label>`;
const fPes=()=>`<div class="seg2 full" role="radiogroup" aria-label="Jenis peserta"><label><input type="radio" name="Jenis" value="Munaqosah" checked><span>Munaqosah (Santri)</span></label><label><input type="radio" name="Jenis" value="Syahadah"><span>Syahadah (Ustadz/ah)</span></label></div>
${F('full','Nama Lengkap','Nama','text','required maxlength=100 autocomplete=name placeholder="Sesuai akta kelahiran"')}
${F('','Nomor Peserta','NoPeserta','text','required maxlength=30 pattern="[A-Za-z0-9._/\\-]+" placeholder="Contoh: 2025-00142"')}
${F('','NKU (Nomor Keanggotaan Unit)','NKU','text','required maxlength=30')}
${F('','Nama Unit','NamaUnit','text','required maxlength=80 placeholder="Contoh: TPA Al-Ikhlas"')}
<label class="f">Kecamatan<select name="Kecamatan" required><option value="">Pilih Kecamatan</option>${KEC.map(k=>`<option>${k}</option>`).join('')}</select></label>
${F('','Tanggal Lahir','TglLahir','date','required')}
<div class="f">Jenis Kelamin<div class="seg2"><label><input type="radio" name="JK" value="Laki-laki" checked><span>Laki-laki</span></label><label><input type="radio" name="JK" value="Perempuan"><span>Perempuan</span></label></div></div>
${F('full','Nomor Telepon','Telepon','tel','required maxlength=16 inputmode=tel placeholder="081234567890"')}
<label class="f full">Alamat<textarea name="Alamat" required maxlength="250" rows="3" placeholder="Alamat lengkap tempat tinggal"></textarea></label>
<div class="f full ortu">${F('','Nama Orang Tua (khusus santri)','NamaOrtu','text','maxlength=100 placeholder="Nama ayah atau ibu"')}</div>`;
function ortu(f){const m=f.elements.Jenis.value==='Munaqosah',o=f.querySelector('.ortu');o.hidden=!m;f.elements.NamaOrtu.required=m}
const buka=s=>{$(s).hidden=false;const i=$(s).querySelector('input:not([type=hidden]),button');if(i)i.focus()},tutup=()=>{$$('.mo').forEach(m=>m.hidden=true);$('#mcy').textContent='Hapus'};
function bukaForm(id){
  const f=$('#fp'),p=id?S.d.peserta.find(x=>x.ID===id):{Jenis:S.prog==='Syahadah'?'Syahadah':'Munaqosah',Kecamatan:S.user.role==='admin_kecamatan'?S.user.kec:'',JK:'Laki-laki'};
  f.reset();galat(f,'');['ID','NoPeserta','Nama','NKU','NamaUnit','Kecamatan','TglLahir','Telepon','Alamat','NamaOrtu'].forEach(k=>f.elements[k].value=p[k]||'');
  f.elements.Jenis.value=p.Jenis;f.elements.JK.value=p.JK||'Laki-laki';f.elements.Kecamatan.disabled=S.user.role==='admin_kecamatan';
  $('#mpt').textContent=id?'Edit Peserta':'Tambah Peserta';ortu(f);buka('#mp');
}
function simpanPeserta(d){
  const snap=[JSON.stringify(S.d.peserta),JSON.stringify(S.d.pembayaran)],baru=!d.ID,tmp='tmp'+Date.now();
  if(baru){S.d.peserta.push({...d,ID:tmp,CreatedAt:new Date().toISOString()});S.d.pembayaran.push({ID:'tb'+tmp,PesertaID:tmp,Status:'Belum Bayar'})}
  else S.d.peserta=S.d.peserta.map(p=>p.ID===d.ID?{...p,...d}:p);
  tutup();rPeserta();rDash();S.pend++;                       // optimistic: UI langsung berubah, server menyusul
  api('apiSavePeserta',S.tok,d).then(r=>{
    const i=S.d.peserta.findIndex(p=>p.ID===(baru?tmp:d.ID));if(i>=0)S.d.peserta[i]=r.peserta;else S.d.peserta.push(r.peserta);
    if(r.pembayaran){S.d.pembayaran=S.d.pembayaran.filter(b=>b.PesertaID!==tmp);S.d.pembayaran.push(r.pembayaran)}
    simpanCache();rPeserta();rDash();toast('Data peserta tersimpan.');
  }).catch(e=>{S.d.peserta=JSON.parse(snap[0]);S.d.pembayaran=JSON.parse(snap[1]);rPeserta();rDash();toast(e.message,'err');if(!baru)bukaForm(d.ID)})
   .finally(()=>S.pend--);
}
function hapus(id){
  const p=S.d.peserta.find(x=>x.ID===id);if(!p)return;
  $('#mct').textContent=`Hapus ${p.Nama}? Data pembayaran, nilai, dan akun peserta ikut terhapus.`;buka('#mc');
  $('#mcy').onclick=()=>{
    tutup();const snap=[JSON.stringify(S.d.peserta),JSON.stringify(S.d.pembayaran)];
    S.d.peserta=S.d.peserta.filter(x=>x.ID!==id);S.d.pembayaran=S.d.pembayaran.filter(b=>b.PesertaID!==id);rPeserta();rDash();S.pend++;
    api('apiHapusPeserta',S.tok,[id]).then(r=>{simpanCache();toast('Peserta dihapus.')})
     .catch(e=>{S.d.peserta=JSON.parse(snap[0]);S.d.pembayaran=JSON.parse(snap[1]);rPeserta();rDash();toast(e.message,'err')}).finally(()=>S.pend--);
  };
}

/* ── Event delegation (satu listener untuk semua tombol) ── */
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
  const pg=e.target.closest('[data-pg]');if(pg&&!pg.disabled){S.page=+pg.dataset.pg;rPeserta();return}
  const p=e.target.closest('#prog [data-p]');if(p){S.prog=p.dataset.p;$$('#prog button').forEach(b=>b.classList.toggle('on',b===p));S.page=1;rUlang();return}
  const tb=e.target.closest('#atab [data-t]');if(tb){S.at=tb.dataset.t;$$('#atab button').forEach(b=>b.classList.toggle('on',b===tb));$('#ak').closest('label').hidden=$('#am').closest('label').hidden=S.at==='k';rAbsen();return}
  if(e.target.classList.contains('mo')){tutup();return}
  const a=e.target.closest('[data-act]');if(!a)return;const id=a.dataset.id;
  ({tema(){const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;ls.s('sm_theme',t)},
    menu(){$('#side').classList.toggle('open')},keluar(){if(S.tok)api('apiLogout',S.tok).catch(()=>{});keluar()},
    tambah(){bukaForm()},edit(){bukaForm(id)},hapus(){hapus(id)},tutup,catat(){bukaBayar(id)},lunas(){const b=PM()[id]||{};simpanBayar({pid:id,status:'Lunas',jumlah:b.Jumlah||S.cfg.biaya||0,tanggal:hariIni(),catatan:b.Catatan||''})},lagi(){S.lim[a.dataset.l]+=100;rUlang()},semua(){absList().forEach(i=>S.ab[S.at+'|'+$('#at').value+'|'+i.id]=true);rAbsen();clearTimeout(S.ast);S.ast=setTimeout(simpanAbsen,2500)},simpanabsen(){clearTimeout(S.ast);simpanAbsen()},pilih(){if(Object.keys(S.dr).length)simpanNilai(id);else{S.sel=id;S.dr={};rNilai(true);$('#nform').scrollIntoView({block:'start'})}},nsimpan(){simpanNilai()},nlanjut(){simpanNilai('__n')},sisi(){S.sisi=a.dataset.v;rSertP()},asisi(){S.asisi=a.dataset.v;rAsert()},apilih(){S.asel=id;rAsert()},cetakp(){cetakPeserta()},cetaka(){if(S.asel)cetakAdmin([S.asel])},cetakpil(){cetakAdmin([...S.achk])},pasang(){pasangPWA()},notifmuat(){S.ntf=null;muatNotif()},notiftes(){notifTes(a)},terbitsert(){terbitSert()},unduhdok(){unduhDok(id)},tarikdok(){tarikDok(id)},simpanpin(){simpanPin(a)},buattpl(){buatTpl(a)},export(){exportRekap()},detail(){detail(id)},impor(){const f=$('#fi');f.reset();galat(f,'');$('#ires').innerHTML='';buka('#mi')},tambahjadwal(){bukaJadwal()},editjadwal(){bukaJadwal(id)},hapusjadwal(){hapusJadwal(id)},pks(){S.ks=id;rSoal()},addbutir(){$('#brs').insertAdjacentHTML('beforeend',brHTML({}))},delbutir(){a.closest('.br').remove()},simpanks(){simpanKS(a)},tambahuser(){bukaUser()},edituser(){bukaUser(id)},resetuser(){bukaUser(id,true)}}[a.dataset.act]||(()=>{}))();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
let tm;$('#q').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{S.page=1;rPeserta()},200)});   // debounce, filter lokal
['#fk','#fj'].forEach(s=>$(s).addEventListener('change',()=>{S.page=1;rPeserta()}));$('#fjd').addEventListener('change',rJadwal);
document.addEventListener('change',e=>{if(e.target.name==='Jenis')ortu(e.target.form)});

/* ── Form: login, daftar, peserta ── */
$('#fl').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]');galat(f,'');
  if(!f.ident.value.trim()||!f.pw.value){galat(f,'Isi nomor peserta/email dan kata sandi.');return}
  busy(b,1);
  api('apiLogin',f.ident.value,f.pw.value).then(r=>{S.tok=r.token;ls.s('sm_tok',S.tok);terapkan(r.boot);f.reset();masuk();toast('Selamat datang, '+S.user.nama.split(' ')[0]+'.')})
   .catch(x=>galat(f,x.message)).finally(()=>busy(b,0));
});
$('#fd').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]');galat(f,'');
  if(!f.checkValidity()){f.reportValidity();return}
  if(f.pw.value!==f.pw2.value){galat(f,'Kata sandi dan ulangannya tidak sama.');return}
  busy(b,1);const d=Object.fromEntries(new FormData(f));
  api('apiRegister',d).then(r=>{f.reset();ortu(f);go('login');$('#fl').ident.value=r.noPeserta;toast('Pendaftaran berhasil. Silakan masuk.')})
   .catch(x=>galat(f,x.message)).finally(()=>busy(b,0));
});
$('#fp').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f));if(f.elements.Kecamatan.disabled)d.Kecamatan=S.user.kec;if(d.Jenis!=='Munaqosah')d.NamaOrtu='';
  simpanPeserta(d);
});

/* ── Tahap 2: Pembayaran, Absensi, Input Nilai ── */
const rp=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const hariIni=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const pj=s=>{try{return JSON.parse(s||'{}')}catch(e){return {}}};
const PM=()=>{const m={};S.d.pembayaran.forEach(b=>m[b.PesertaID]=b);return m};
function fillKec(){const o='<option value="">Semua Kecamatan</option>'+KEC.map(k=>`<option>${k}</option>`).join('');$$('#fk,.kf').forEach(s=>{if(s.options.length<2)s.innerHTML=o})}
function hitung(d){ // identik dengan hitung_ di server; server tetap sumber kebenaran
  let tot=0,ok=true,lengkap=true;const cat={};
  [...S.d.kategori].sort((a,b)=>a.Urut-b.Urut).forEach(k=>{
    const ss=S.d.soal.filter(x=>x.KategoriID===k.ID);let jm=0;
    ss.forEach(x=>{const v=d[x.ID];if(v===undefined||v==='')lengkap=false;jm+=Number(v)||0});
    let n=k.Metode==='rata'?(ss.length?jm/ss.length:0):jm;n=Math.min(+k.NilaiMaks,Math.round(n*100)/100);cat[k.ID]=n;tot+=n;if(n<+(k.MinLulus||0))ok=false});
  const K=S.d.kategori.length,rata=K?Math.round(tot/K*100)/100:0;
  return{cat,total:Math.round(tot*100)/100,rata,lulus:ok&&lengkap&&rata>=+(S.cfg.batasLulus||70),lengkap};
}

/* Pembayaran */
function rBayar(){
  const q=($('#bq').value||'').toLowerCase().trim(),k=$('#bk').value,st=$('#bs').value,B=PM(),can=S.user.role==='panitia',lim=S.lim.bayar;
  const L=pl().filter(p=>B[p.ID]&&(!k||p.Kecamatan===k)&&(!st||B[p.ID].Status===st)&&(!q||(p.Nama+' '+p.NoPeserta).toLowerCase().includes(q)));
  $('#bt').innerHTML=L.length?L.slice(0,lim).map(p=>{const b=B[p.ID];return `<tr><td data-l="Nama"><b>${esc(p.Nama)}</b><br><small class="mono mut">${esc(p.NoPeserta)}</small></td><td data-l="Kecamatan">${esc(p.Kecamatan)}</td><td data-l="Jumlah" class="mono">${rp(b.Jumlah)}</td><td data-l="Status">${stp(b.Status)}</td><td data-l="Aksi">${can?(b.Status!=='Lunas'?`<button class="btn sm pri" data-act="lunas" data-id="${esc(p.ID)}">Lunas</button> `:'')+`<button class="btn sm" data-act="catat" data-id="${esc(p.ID)}">Catat</button>`:'<small class="mut">Hanya panitia</small>'}</td></tr>`}).join(''):'<tr><td colspan="5" class="empty">Tidak ada data pembayaran.</td></tr>';
  $('#bg').innerHTML=`<small>Menampilkan ${Math.min(lim,L.length)} dari ${L.length} data</small>${L.length>lim?'<button class="btn sm" data-act="lagi" data-l="bayar">Tampilkan lebih banyak</button>':''}`;
}
function bukaBayar(pid){
  const p=S.d.peserta.find(x=>x.ID===pid),b=PM()[pid]||{},f=$('#fb2'),E=f.elements;f.reset();galat(f,'');
  E.pid.value=pid;E.status.value=b.Status||'Belum Bayar';E.jumlah.value=b.Jumlah||S.cfg.biaya||150000;E.tanggal.value=b.Tanggal||'';E.catatan.value=b.Catatan||'';
  $('#mbn').textContent=p?p.Nama+' • '+p.NoPeserta:'';buka('#mb');
}
function simpanBayar(d){
  const snap=JSON.stringify(S.d.pembayaran),i=S.d.pembayaran.findIndex(b=>b.PesertaID===d.pid);
  const row={...(S.d.pembayaran[i]||{PesertaID:d.pid}),Jumlah:d.jumlah,Status:d.status,Tanggal:d.tanggal,Catatan:d.catatan};
  if(i>=0)S.d.pembayaran[i]=row;else S.d.pembayaran.push(row);
  tutup();rBayar();rDash();S.pend++;                                   // optimistic
  api('apiSavePembayaran',S.tok,d).then(r=>{const j=S.d.pembayaran.findIndex(b=>b.PesertaID===d.pid);if(j>=0)S.d.pembayaran[j]=r.row;simpanCache();toast('Pembayaran tersimpan.')})
   .catch(e=>{S.d.pembayaran=JSON.parse(snap);rBayar();rDash();toast(e.message,'err')}).finally(()=>S.pend--);
}

/* Absensi */
function absList(){
  const q=($('#aq').value||'').toLowerCase().trim(),k=$('#ak').value;
  const I=S.at==='k'?S.d.panitia.filter(u=>u.Aktif!=='FALSE').map(u=>({id:u.ID,nama:u.Nama,sub:ROLE[u.Role]||u.Role})):pl().filter(p=>!k||p.Kecamatan===k).map(p=>({id:p.ID,nama:p.Nama,sub:p.Kecamatan,no:p.NoPeserta}));
  return I.filter(i=>!q||(i.nama+' '+(i.no||'')).toLowerCase().includes(q));
}
function rAbsen(){
  if(!$('#at').value)$('#at').value=hariIni();
  const tg=$('#at').value,k=S.at==='k',src=k?S.d.absensip:S.d.absensi,idf=k?'UserID':'PesertaID',sv={};
  src.forEach(r=>{if(r.Tanggal===tg)sv[r[idf]]=r});
  const I=absList(),val=i=>{const d=S.ab[S.at+'|'+tg+'|'+i.id];return d!==undefined?d:!!(sv[i.id]&&sv[i.id].Hadir==='TRUE')};
  $('#asum').textContent=`Hadir ${I.filter(val).length} dari ${I.length}`;
  $('#ab').innerHTML=I.slice(0,S.lim.absen).map(i=>{const r=sv[i.id],v=val(i);return `<tr><td data-l="Nama"><b>${esc(i.nama)}</b>${i.no?`<br><small class="mono mut">${esc(i.no)}</small>`:''}</td><td data-l="${k?'Peran':'Kecamatan'}">${esc(i.sub)}</td><td data-l="Hadir"><input type="checkbox" class="ab" data-ab="${esc(i.id)}" ${v?'checked':''} aria-label="Hadir: ${esc(i.nama)}"></td><td data-l="Waktu" class="mono">${r&&r.Waktu&&v?new Date(r.Waktu).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'—'}</td><td data-l="Metode">${r&&!k?esc(r.Metode||'—'):'—'}</td></tr>`}).join('')||'<tr><td colspan="5" class="empty">Tidak ada data.</td></tr>';
  $('#ag').innerHTML=I.length>S.lim.absen?`<small>Menampilkan ${S.lim.absen} dari ${I.length}</small><button class="btn sm" data-act="lagi" data-l="absen">Tampilkan lebih banyak</button>`:'';
}
function simpanAbsen(){
  const tg=$('#at').value,k=S.at==='k',pre=S.at+'|'+tg+'|',rows=Object.keys(S.ab).filter(x=>x.startsWith(pre)).map(x=>({id:x.slice(pre.length),hadir:S.ab[x]}));
  if(!rows.length){return}
  const b=$('#asv');busy(b,1);S.pend++;
  api('apiSaveAbsensi',S.tok,S.at,tg,$('#am').value,rows).then(r=>{
    const arr=k?S.d.absensip:S.d.absensi,idf=k?'UserID':'PesertaID';
    r.rows.forEach(n=>{const i=arr.findIndex(a=>a.Tanggal===n.Tanggal&&a[idf]===n[idf]);if(i>=0)arr[i]=n;else arr.push(n)});
    rows.forEach(x=>delete S.ab[pre+x.id]);simpanCache();rAbsen();rDash();toast(rows.length+' data absensi tersimpan.');
  }).catch(e=>toast(e.message,'err')).finally(()=>{S.pend--;busy(b,0)});
}

/* Input Nilai */
function nm(){const m={};S.d.nilai.forEach(r=>{m[r.PesertaID]={r,d:pj(r.Data)}});return m}
function rNilai(force){
  S.nmc=nm();const q=($('#nq').value||'').toLowerCase().trim(),k=$('#nk').value,lim=S.lim.nilai;
  const L=pl().filter(p=>(!k||p.Kecamatan===k)&&(!q||(p.Nama+' '+p.NoPeserta).toLowerCase().includes(q)));S.nl=L;
  $('#nlist').innerHTML=`<div class="row-b" style="padding:14px 16px;border-bottom:1px solid var(--bd)"><b>Daftar Peserta</b><span class="pill">${L.length} peserta</span></div>`+
   (L.slice(0,lim).map(p=>{const e=S.nmc[p.ID],h=e?hitung(e.d):null;return `<button class="pi ${p.ID===S.sel?'on':''}" data-act="pilih" data-id="${esc(p.ID)}"><span><b>${esc(p.Nama)}</b><br><small class="mut mono">${esc(p.NoPeserta)} • ${esc(p.Kecamatan)}</small></span><span class="pill ${h&&h.lengkap?'ok':h?'wn':''}">${h?(h.lengkap?'Sudah dinilai':'Sebagian'):'Belum dinilai'}</span></button>`}).join('')||'<p class="empty">Tidak ada peserta.</p>')+
   (L.length>lim?'<div style="padding:12px;text-align:center"><button class="btn sm" data-act="lagi" data-l="nilai">Tampilkan lebih banyak</button></div>':'');
  if(force===true||!$('#nform').contains(document.activeElement))rForm();   // jangan ganggu pengetikan
}
function rForm(){
  const p=S.d.peserta.find(x=>x.ID===S.sel),el=$('#nform');
  if(!p){el.innerHTML='<p class="empty">Pilih peserta dari daftar untuk menginput nilai.</p>';return}
  const e=S.nmc[p.ID],d={...(e?e.d:{}),...S.dr};
  el.innerHTML=`<small class="mut">PESERTA TERPILIH</small><h2>${esc(p.Nama)}</h2><p class="mut mono">${esc(p.NoPeserta)} • ${esc(p.Kecamatan)} • ${esc(p.Jenis)}</p>`+
   [...S.d.kategori].sort((a,b)=>a.Urut-b.Urut).map(k=>{const ss=S.d.soal.filter(x=>x.KategoriID===k.ID).sort((a,b)=>a.Urut-b.Urut);
    return `<div class="kc" data-k="${esc(k.ID)}"><header><span>${esc(k.Nama)}</span><small class="mut">${ss.length} ${k.Metode==='rata'?'aspek, dirata-rata':'komponen, dijumlah'}</small></header><div class="grid3">${ss.map(x=>`<label class="f">${esc(x.Judul)} <small class="mut">(maks ${x.SkorMaks})</small><input type="number" inputmode="decimal" min="0" max="${x.SkorMaks}" step="0.5" data-s="${esc(x.ID)}" value="${d[x.ID]===undefined?'':d[x.ID]}"></label>`).join('')}</div><footer><span>${k.Metode==='rata'?'Rata-rata':'Jumlah'}${+k.MinLulus?` <small class="mut">(min lulus ${k.MinLulus})</small>`:''}</span><b class="mono kv"></b></footer></div>`}).join('')+
   `<div class="card" style="margin-top:16px;background:var(--soft);display:flex;gap:28px;flex-wrap:wrap" id="ntot"></div><div class="bar-act"><button class="btn" data-act="nsimpan">Simpan Nilai</button><button class="btn pri" data-act="nlanjut">Simpan &amp; Lanjut</button></div>`;
  hitungForm(d);
}
function hitungForm(d){
  const h=hitung(d);
  $$('#nform .kc').forEach(c=>{const k=S.d.kategori.find(x=>x.ID===c.dataset.k);c.querySelector('.kv').textContent=h.cat[k.ID].toFixed(2)+' / '+k.NilaiMaks});
  $('#ntot').innerHTML=`<div><small class="mut">Total Nilai</small><br><b style="font-size:26px" class="mono">${h.total.toFixed(2)}</b></div><div><small class="mut">Rata-rata</small><br><b style="font-size:26px" class="mono">${h.rata.toFixed(2)}</b></div><div><small class="mut">Status</small><br>${h.lengkap?`<span class="pill ${h.lulus?'ok':'wn'}">${h.lulus?'LULUS':'TIDAK LULUS'}</span>`:'<span class="pill">Belum lengkap</span>'}</div>`;
}
function nextBelum(pid){const L=S.nl||[],i=L.findIndex(p=>p.ID===pid);for(let j=1;j<L.length;j++){const p=L[(i+j)%L.length],e=S.nmc[p.ID];if(!(e&&hitung(e.d).lengkap))return p.ID}return null}
function simpanNilai(next){
  const pid=S.sel;if(!pid)return;const dr={...S.dr};
  if(!Object.keys(dr).length){
    if(next==='__n'){const n=nextBelum(pid);if(n){S.sel=n;rNilai(true)}else toast('Semua peserta di daftar sudah dinilai.','info')}else toast('Tidak ada perubahan.','info');return}
  const e=S.nmc[pid],snap=JSON.stringify(S.d.nilai),d={...(e?e.d:{}),...dr};Object.keys(d).forEach(k=>{if(d[k]==='')delete d[k]});
  const h=hitung(d),row={...(e?e.r:{ID:'tn'+Date.now(),PesertaID:pid}),Data:JSON.stringify(d),Total:h.total,Rata:h.rata,Lulus:h.lulus?'TRUE':'FALSE'};
  const i=S.d.nilai.findIndex(r=>r.PesertaID===pid);if(i>=0)S.d.nilai[i]=row;else S.d.nilai.push(row);
  S.dr={};S.nmc=nm();S.sel=next==='__n'?(nextBelum(pid)||pid):(next||pid);                  // optimistic: UI pindah seketika
  rNilai(true);rDash();toast('Nilai tersimpan.');S.pend++;
  api('apiSaveNilai',S.tok,pid,dr).then(r=>{const j=S.d.nilai.findIndex(x=>x.PesertaID===pid);if(j>=0)S.d.nilai[j]=r.row;simpanCache();rNilai()})
   .catch(x=>{S.d.nilai=JSON.parse(snap);S.dr=dr;S.sel=pid;rNilai(true);toast(x.message,'err')}).finally(()=>S.pend--);
}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.s===undefined)return;
  const v=t.value===''?'':Math.max(0,Math.min(+t.max,+t.value));S.dr[t.dataset.s]=v;const m=S.nmc[S.sel];hitungForm({...(m?m.d:{}),...S.dr})});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.ab!==undefined){S.ab[S.at+'|'+$('#at').value+'|'+t.dataset.ab]=t.checked;rAbsen();const x=document.querySelector('[data-ab="'+t.dataset.ab+'"]');if(x)x.focus();clearTimeout(S.ast);S.ast=setTimeout(simpanAbsen,2500)}
  else if(t.dataset.s!==undefined&&t.value!==''){t.value=Math.max(0,Math.min(+t.max,+t.value))}});
$('#fb2').addEventListener('submit',e=>{e.preventDefault();const f=e.target,E=f.elements;if(!f.checkValidity()){f.reportValidity();return}
  simpanBayar({pid:E.pid.value,status:E.status.value,jumlah:+E.jumlah.value,tanggal:E.tanggal.value,catatan:E.catatan.value})});
[['#bq','input',rBayar],['#bk','change',rBayar],['#bs','change',rBayar],['#nq','input',rNilai],['#nk','change',rNilai],['#at','change',rAbsen],['#ak','change',rAbsen],['#aq','input',rAbsen]]
  .forEach(([s,ev,f])=>$(s).addEventListener(ev,()=>{S.lim.bayar=50;S.lim.absen=100;S.lim.nilai=80;f()}));

/* ── Tahap 3: Cek Nilai, Sertifikat, Rekap, Pengaturan, Lupa Sandi ── */
const pred=r=>r>=90?'Mumtaz':r>=80?'Jayyid Jiddan':r>=70?'Jayyid':'Maqbul';
const SRT=()=>{const m={};S.d.sertifikat.forEach(c=>m[c.PesertaID]=c);return m};
function mergeRows(k,rows){rows.forEach(x=>{const i=S.d[k].findIndex(y=>y.PesertaID===x.PesertaID);if(i>=0)S.d[k][i]=x;else S.d[k].push(x)})}
function certHTML(p,h,no,both,sisi){
  const c=S.cfg,th=String(no||'').split('/').pop(),yr=/^\d{4}$/.test(th)?th:new Date().getFullYear();
  const act=(p.Jenis==='Syahadah'?'Syahadah Ustadz/Ustadzah ':'Munaqosah Santri ')+(c.lembaga||'LPPTKA BKPRMI Kota Tarakan')+' Tahun '+yr;
  const depan=`<div class="cert"><div class="cin"><small>${esc((c.lembaga||'LPPTKA BKPRMI Kota Tarakan').toUpperCase())}</small><h2 class="ct">SERTIFIKAT</h2><p>Diberikan kepada:</p><h3 class="cn">${esc(p.Nama)}</h3><p>${esc(p.NamaUnit)} — ${esc(p.Kecamatan)}</p><p>Telah mengikuti dan dinyatakan lulus dalam kegiatan:</p><b class="ca">${esc(act)}</b><p class="cp">Predikat: <b>${pred(h.rata)} (${h.rata.toFixed(2)})</b></p><div class="cf"><div><small>Nomor Sertifikat</small><b>${esc(no||'—')}</b></div><div class="cs"><small>${esc(c.jabatan||'Ketua LPPTKA BKPRMI Kota Tarakan')}</small><div class="sg"></div><b>${esc(c.ketua||'(Nama Pejabat)')}</b></div></div></div></div>`;
  const K=[...S.d.kategori].sort((a,b)=>a.Urut-b.Urut);
  const bel=`<div class="cert"><div class="cin"><h3>TRANSKRIP NILAI</h3><p>${esc(p.Nama)} • ${esc(p.NoPeserta)}</p><table class="ctb"><tr><th>No</th><th>Materi</th><th>Nilai</th></tr>${K.map((k,i)=>`<tr><td>${i+1}</td><td>${esc(k.Nama)}</td><td>${h.cat[k.ID].toFixed(2)}</td></tr>`).join('')}<tr><th colspan="2">Total Nilai</th><th>${h.total.toFixed(2)}</th></tr><tr><th colspan="2">Rata-rata</th><th>${h.rata.toFixed(2)}</th></tr></table></div></div>`;
  return both?depan+bel:(sisi==='b'?bel:depan);
}
const cetakHTML=h=>{$('#pa').innerHTML=h;setTimeout(()=>window.print(),60)};

/* Cek Nilai (peserta) */
function rCek(){
  const p=S.d.peserta[0],c=$('#cbody');if(!c)return;
  if(!p){c.innerHTML='<div class="card empty">Data peserta tidak ditemukan.</div>';return}
  const e=nm()[p.ID],K=[...S.d.kategori].sort((a,b)=>a.Urut-b.Urut);
  $('#cinfo').textContent='Hasil ujian '+(p.Jenis==='Syahadah'?'syahadah':'munaqosah')+' '+(S.cfg.lembaga||'');
  const strip=`<div class="card" style="background:var(--soft);display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:16px">${[['Nama',p.Nama],['Nomor Peserta',p.NoPeserta],['Unit',p.NamaUnit],['Kecamatan',p.Kecamatan]].map(x=>`<div><small class="mut">${x[0]}</small><br><b>${esc(x[1])}</b></div>`).join('')}</div>`;
  if(!e){c.innerHTML=strip+'<div class="card empty" style="margin-top:20px">Nilai Anda belum tersedia. Silakan cek kembali setelah penilaian selesai.</div>';return}
  const h=hitung(e.d),st=!h.lengkap?'<span class="pill">Belum lengkap</span>':h.lulus?'<span class="pill ok">LULUS</span>':'<span class="pill wn">TIDAK LULUS</span>';
  c.innerHTML=strip+`<div class="k3"><div class="card kpi"><span>Total Nilai</span><b>${h.total.toFixed(2)}</b></div><div class="card kpi"><span>Rata-rata</span><b>${h.rata.toFixed(2)}</b></div><div class="card kpi"><span>Status</span><div>${st}</div></div></div>
  <div class="tw"><table class="tbl"><thead><tr><th>Kategori</th><th>Nilai</th><th>Nilai Maksimal</th><th>Keterangan</th></tr></thead><tbody>${K.map(k=>{const n=h.cat[k.ID],m=+k.MinLulus;return `<tr><td data-l="Kategori">${esc(k.Nama)}</td><td data-l="Nilai" class="mono"><b>${n.toFixed(2)}</b></td><td data-l="Maks" class="mono">${esc(k.NilaiMaks)}</td><td data-l="Keterangan">${m?(n>=m?'Lulus (Min. '+m+')':'Belum lulus (Min. '+m+')'):Math.round(n/k.NilaiMaks*100)+'% dari maksimal'}</td></tr>`}).join('')}</tbody></table></div>
  ${h.lengkap&&h.lulus?'<p style="margin-top:20px"><button class="btn pri" data-go="sertifikat"><i class="bi bi-patch-check"></i>Lihat Sertifikat</button></p>':''}`;
}

/* Sertifikat (peserta) */
function rSertP(){
  const p=S.d.peserta[0],el=$('#sbody');$('#sd').classList.toggle('on',S.sisi==='d');$('#sb').classList.toggle('on',S.sisi==='b');
  if(!p){el.innerHTML='<div class="card empty">Data peserta tidak ditemukan.</div>';return}
  const e=nm()[p.ID],h=e?hitung(e.d):null;
  if(!h||!h.lengkap||!h.lulus){el.innerHTML='<div class="card empty">Sertifikat tersedia setelah semua nilai terisi dan Anda dinyatakan lulus.</div>';return}
  const c=SRT()[p.ID];
  if(!c){
    if(S.sertTry){el.innerHTML='<div class="card empty">Nomor sertifikat belum dapat diterbitkan. Hubungi panitia.</div>';return}
    el.innerHTML='<div class="card"><div class="sk" style="height:260px"></div></div>';
    if(!S.sertBusy){S.sertBusy=1;S.sertTry=1;api('apiSertifikat',S.tok,[]).then(r=>{mergeRows('sertifikat',r.rows);simpanCache()}).catch(x=>toast(x.message,'err')).finally(()=>{S.sertBusy=0;rSertP()})}return}
  el.innerHTML=certHTML(p,h,c.Nomor,false,S.sisi)+'<div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap">'+btnDok(p.ID,false)+'<button class="btn" data-act="cetakp"><i class="bi bi-printer"></i>Cetak / Simpan PDF</button></div>';
}
function cetakPeserta(){const p=S.d.peserta[0],e=nm()[p.ID],c=SRT()[p.ID];if(p&&e&&c)cetakHTML(certHTML(p,hitung(e.d),c.Nomor,true))}

/* Sertifikat (panitia) */
function rAsert(){
  const N=nm(),C=SRT(),L=pl().filter(p=>{const e=N[p.ID];if(!e)return false;const h=hitung(e.d);return h.lengkap&&h.lulus});
  $('#asd').classList.toggle('on',S.asisi==='d');$('#asb').classList.toggle('on',S.asisi==='b');
  $('#alist').innerHTML=`<div class="row-b" style="padding:14px 16px;border-bottom:1px solid var(--bd);gap:8px"><b>Lulus: ${L.length}</b><button class="btn sm pri" data-act="cetakpil">Cetak Terpilih (${S.achk.size})</button></div>`+
   (L.slice(0,200).map(p=>{const c=C[p.ID];return `<div class="pi ${p.ID===S.asel?'on':''}"><input type="checkbox" class="ab" data-ck="${esc(p.ID)}" ${S.achk.has(p.ID)?'checked':''} aria-label="Pilih ${esc(p.Nama)}"><button class="lk" data-act="apilih" data-id="${esc(p.ID)}"><b>${esc(p.Nama)}</b><br><small class="mut mono">${esc(c?c.Nomor:p.NoPeserta)}</small></button><span class="pill ${c?(c.Status==='Dicetak'?'':'wn'):'in'}">${c?(c.Status==='Dicetak'?'Sudah Dicetak':'Siap Cetak'):'Belum bernomor'}</span></div>`}).join('')||'<p class="empty">Belum ada peserta yang lulus.</p>');
  const p=S.d.peserta.find(x=>x.ID===S.asel);
  if(!p||!N[p.ID]){$('#aprev').innerHTML='<p class="empty">Pilih peserta untuk melihat pratinjau.</p>';return}
  const c=C[p.ID];
  $('#aprev').innerHTML=certHTML(p,hitung(N[p.ID].d),c?c.Nomor:'(diterbitkan saat dicetak)',false,S.asisi)+'<div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap">'+btnDok(p.ID,true)+'<button class="btn pri" data-act="cetaka"><i class="bi bi-printer"></i>Cetak</button></div>';
}
function cetakAdmin(ids){
  if(!ids.length){toast('Pilih peserta dulu.','info');return}
  toast('Menyiapkan sertifikat…','info');S.pend++;
  api('apiSertifikat',S.tok,ids).then(r=>{
    mergeRows('sertifikat',r.rows);const C=SRT(),N=nm(),P={};S.d.peserta.forEach(p=>P[p.ID]=p);
    const html=ids.filter(i=>C[i]&&N[i]&&P[i]).map(i=>certHTML(P[i],hitung(N[i].d),C[i].Nomor,true)).join('');
    if(!html){toast('Tidak ada sertifikat yang dapat dicetak (belum lulus).','err');return}
    cetakHTML(html);
    return api('apiMarkCetak',S.tok,ids).then(r2=>{mergeRows('sertifikat',r2.rows);simpanCache();rAsert()});
  }).catch(e=>toast(e.message,'err')).finally(()=>S.pend--);
}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.ck===undefined)return;t.checked?S.achk.add(t.dataset.ck):S.achk.delete(t.dataset.ck);$$('[data-act=cetakpil]').forEach(b=>b.textContent='Cetak Terpilih ('+S.achk.size+')')});

/* Rekap */
function rekapRows(){
  const N=nm(),k=$('#rk').value,st=$('#rs').value,q=($('#rq').value||'').toLowerCase().trim();
  return pl().filter(p=>(!k||p.Kecamatan===k)&&(!q||(p.Nama+' '+p.NoPeserta).toLowerCase().includes(q))).map(p=>{const e=N[p.ID],h=e?hitung(e.d):null;return{p,h,s:!h||!h.lengkap?'Belum lengkap':h.lulus?'Lulus':'Tidak Lulus'}})
   .filter(r=>!st||r.s===st).sort((a,b)=>(b.h?b.h.rata:-1)-(a.h?a.h.rata:-1));
}
function rRekap(){
  const R=rekapRows(),K=[...S.d.kategori].sort((a,b)=>a.Urut-b.Urut),lim=S.lim.rekap;
  $('#rh').innerHTML=`<tr><th>No</th><th>Nama</th><th>Kecamatan</th>${K.map(k=>`<th title="${esc(k.Nama)}">${esc(k.Nama.replace(/^Hafalan /,'').split(' ')[0])}</th>`).join('')}<th>Total</th><th>Rata-rata</th><th>Status</th></tr>`;
  $('#rt').innerHTML=R.length?R.slice(0,lim).map((r,i)=>`<tr><td data-l="No">${i+1}</td><td data-l="Nama"><b>${esc(r.p.Nama)}</b></td><td data-l="Kecamatan">${esc(r.p.Kecamatan)}</td>${K.map(k=>`<td data-l="${esc(k.Nama)}" class="mono">${r.h?r.h.cat[k.ID].toFixed(1):'—'}</td>`).join('')}<td data-l="Total" class="mono"><b>${r.h?r.h.total.toFixed(2):'—'}</b></td><td data-l="Rata-rata" class="mono"><b>${r.h?r.h.rata.toFixed(2):'—'}</b></td><td data-l="Status"><span class="pill ${r.s==='Lulus'?'ok':r.s==='Tidak Lulus'?'wn':''}">${r.s}</span></td></tr>`).join(''):`<tr><td colspan="${K.length+6}" class="empty">Belum ada data nilai.</td></tr>`;
  $('#rg').innerHTML=`<small>Menampilkan ${Math.min(lim,R.length)} dari ${R.length} peserta</small>${R.length>lim?'<button class="btn sm" data-act="lagi" data-l="rekap">Tampilkan lebih banyak</button>':''}`;
  const c=KEC.map(k=>{const x=R.filter(r=>r.p.Kecamatan===k&&r.h&&r.h.lengkap);return[k,x.length?x.reduce((s,r)=>s+r.h.rata,0)/x.length:0]});
  $('#rbars').innerHTML=c.map((x,i)=>`<div class="bar"><em>${x[1].toFixed(1)}</em><i style="height:${x[1]}%;opacity:${1-i*.2}"></i><span>${x[0]}</span></div>`).join('');
}
function exportRekap(){
  const R=rekapRows(),K=[...S.d.kategori].sort((a,b)=>a.Urut-b.Urut),safe=v=>String(v).replace(/^[=+\-@]/,"'$&");
  const rows=[['No','No. Peserta','Nama','Kecamatan','Jenis',...K.map(k=>k.Nama),'Total','Rata-rata','Status'],...R.map((r,i)=>[i+1,safe(r.p.NoPeserta),safe(r.p.Nama),r.p.Kecamatan,r.p.Jenis,...K.map(k=>r.h?r.h.cat[k.ID]:''),r.h?r.h.total:'',r.h?r.h.rata:'',r.s])];
  const go=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),'Rekap');XLSX.writeFile(wb,'Rekap_Nilai.xlsx')};
  if(window.XLSX){go();return}
  toast('Menyiapkan file Excel…','info');const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';sc.onload=go;sc.onerror=()=>toast('Gagal memuat pustaka Excel.','err');document.head.append(sc);
}
[['#rq','input'],['#rk','change'],['#rs','change']].forEach(([s,ev])=>$(s).addEventListener(ev,()=>{S.lim.rekap=100;rRekap()}));

/* Pengaturan & akun */
function rAtur(){rJt();
  const f=$('#fcfg').elements;['lembaga','ketua','jabatan','biaya','batasLulus','kutipan'].forEach(k=>{if(document.activeElement!==f[k])f[k].value=S.cfg[k]||''});
  $('#ut').innerHTML=S.d.panitia.map(u=>`<tr><td data-l="Nama"><b>${esc(u.Nama)}</b></td><td data-l="Email">${esc(u.Email)}</td><td data-l="Peran">${esc(ROLE[u.Role]||u.Role)}</td><td data-l="Kecamatan">${esc(u.Kecamatan)}</td><td data-l="Status"><span class="pill ${u.Aktif==='FALSE'?'':'ok'}">${u.Aktif==='FALSE'?'Nonaktif':'Aktif'}</span></td><td data-l="Aksi"><button class="btn sm" data-act="edituser" data-id="${esc(u.ID)}">Edit</button> <button class="btn sm" data-act="resetuser" data-id="${esc(u.ID)}">Reset Sandi</button></td></tr>`).join('')||'<tr><td colspan="6" class="empty">Belum ada akun.</td></tr>';
}
$('#fcfg').addEventListener('submit',e=>{e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]'),d={};galat(f,'');
  ['lembaga','ketua','jabatan','biaya','batasLulus','kutipan'].forEach(k=>d[k]=f.elements[k].value);busy(b,1);
  api('apiSavePengaturan',S.tok,d).then(c=>{Object.assign(S.cfg,c);rBeranda();rAtur();toast('Pengaturan tersimpan.')}).catch(x=>galat(f,x.message)).finally(()=>busy(b,0))});
$('#fu').elements.Kecamatan.innerHTML='<option>Semua</option>'+KEC.map(k=>`<option>${k}</option>`).join('');
function bukaUser(id,reset){
  const u=id?S.d.panitia.find(x=>x.ID===id):{Role:'munaqist',Kecamatan:'Semua',Aktif:'TRUE'},f=$('#fu'),E=f.elements;f.reset();galat(f,'');
  E.ID.value=id||'';E.Nama.value=u.Nama||'';E.Email.value=u.Email||'';E.Role.value=u.Role;E.Kecamatan.value=u.Kecamatan;E.Aktif.checked=u.Aktif!=='FALSE';E.rst.checked=!!reset;
  $('#mut').textContent=id?(reset?'Reset Sandi Akun':'Edit Akun'):'Tambah Akun';$('#ufields').hidden=false;$('#upw').hidden=true;$('#ufoot').hidden=false;buka('#mu');
}
$('#fu').addEventListener('submit',e=>{e.preventDefault();const f=e.target,E=f.elements,b=f.querySelector('[type=submit]');galat(f,'');if(!f.checkValidity()){f.reportValidity();return}
  busy(b,1);api('apiSaveUser',S.tok,{ID:E.ID.value,Nama:E.Nama.value,Email:E.Email.value,Role:E.Role.value,Kecamatan:E.Kecamatan.value,Aktif:E.Aktif.checked,reset:E.rst.checked})
   .then(r=>{const i=S.d.panitia.findIndex(x=>x.ID===r.user.ID);if(i>=0)S.d.panitia[i]=r.user;else S.d.panitia.push(r.user);simpanCache();rAtur();
     if(r.pw){$('#ufields').hidden=true;$('#ufoot').hidden=true;$('#upw').hidden=false;$('#upn').textContent=r.user.Nama;$('#upv').textContent=r.pw}else{tutup();toast('Akun tersimpan.')}})
   .catch(x=>galat(f,x.message)).finally(()=>busy(b,0))});

/* Lupa kata sandi */
$('#fo').addEventListener('submit',e=>{e.preventDefault();const f=e.target,E=f.elements,b=f.querySelector('[type=submit]');galat(f,'');
  if(!f.em.checkValidity()||!f.em.value){galat(f,'Isi email yang valid.');return}
  busy(b,1);
  (S.l2?api('apiLupaKonfirmasi',f.em.value,E.kode.value,E.pw.value).then(()=>{S.l2=false;f.reset();$('#lupa2').hidden=true;go('login');toast('Kata sandi diperbarui. Silakan masuk.')})
       :api('apiLupaMinta',f.em.value).then(()=>{S.l2=true;$('#lupa2').hidden=false;toast('Jika email terdaftar, kode telah dikirim.','info')}))
   .catch(x=>galat(f,x.message)).finally(()=>{busy(b,0);b.textContent=S.l2?'Simpan Kata Sandi':'Kirim Kode'})});

/* ── Tahap 4: Detail peserta, Import, Jadwal, Soal & Kisi-kisi ── */
function detail(id){
  const p=S.d.peserta.find(x=>x.ID===id);if(!p)return;const b=PM()[id]||{},N=nm()[id],h=N?hitung(N.d):null,hd=S.d.absensi.filter(a=>a.PesertaID===id&&a.Hadir==='TRUE').length;
  const rows=[['No. Peserta',p.NoPeserta],['NKU',p.NKU],['Unit',p.NamaUnit],['Kecamatan',p.Kecamatan],['Jenis',p.Jenis],['Tanggal Lahir',p.TglLahir?tgl(p.TglLahir):''],['Jenis Kelamin',p.JK],['Telepon',p.Telepon],['Alamat',p.Alamat],['Nama Orang Tua',p.NamaOrtu]].filter(r=>r[1]);
  $('#mdt').textContent=p.Nama;
  $('#mdb').innerHTML=`<div style="display:grid;grid-template-columns:140px 1fr;gap:8px 16px;margin:12px 0">${rows.map(r=>`<small class="mut">${r[0]}</small><span>${esc(r[1])}</span>`).join('')}</div><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0"><span>Pembayaran: ${stp(b.Status)}</span><span class="pill">Hadir ${hd}×</span>${h?(h.lengkap?`<span class="pill ${h.lulus?'ok':'wn'}">${h.lulus?'LULUS':'TIDAK LULUS'} • rata-rata ${h.rata.toFixed(2)}</span>`:'<span class="pill">Nilai belum lengkap</span>'):'<span class="pill">Belum dinilai</span>'}</div>`;
  buka('#md');
}

/* Import peserta (CSV) */
const csv=t=>{const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];
  if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
  else if(x==='"')q=true;else if(x===','||x===';'||x==='\t'){r.push(c);c=''}
  else if(x==='\n'||x==='\r'){if(x==='\r'&&t[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}else c+=x}
  if(c!==''||r.length){r.push(c);R.push(r)}return R.filter(r=>r.some(v=>v.trim()))};
function normRow(h,r){
  const o={};h.forEach((k,i)=>o[k]=(r[i]||'').trim());
  const m=/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(o.TglLahir||'');if(m)o.TglLahir=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
  o.JK=/^p/i.test(o.JK)?'Perempuan':/^l/i.test(o.JK)?'Laki-laki':'';o.Jenis=/^s/i.test(o.Jenis)?'Syahadah':/^m/i.test(o.Jenis)?'Munaqosah':'';
  const K=KEC.find(x=>x.toLowerCase()===(o.Kecamatan||'').toLowerCase());if(K)o.Kecamatan=K;return o;
}
$('#fcsv').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#fi').elements.isi.value=String(r.result)};r.readAsText(f)});
$('#fi').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]');galat(f,'');
  const R=csv(f.elements.isi.value||'');if(R.length<2){galat(f,'Isi CSV kosong atau tidak ada baris data.');return}
  const h=R[0].map(x=>x.trim().replace(/^\uFEFF/,'')),miss=['NoPeserta','Nama','NKU','NamaUnit','Kecamatan','TglLahir','Telepon','Alamat'].filter(k=>!h.includes(k));
  if(miss.length){galat(f,'Kolom wajib tidak ada: '+miss.join(', '));return}
  const rows=R.slice(1).map(r=>normRow(h,r));if(rows.length>300){galat(f,'Maksimal 300 baris per import.');return}
  busy(b,1);
  api('apiImportPeserta',S.tok,rows).then(r=>{
    S.d.peserta=S.d.peserta.concat(r.peserta);S.d.pembayaran=S.d.pembayaran.concat(r.pembayaran);simpanCache();rPeserta();rDash();
    $('#ires').innerHTML=`<p><b>${r.peserta.length}</b> peserta berhasil diimpor${r.gagal.length?`, <b>${r.gagal.length}</b> gagal:`:'.'}</p>`+r.gagal.slice(0,15).map(x=>`<small class="mut" style="display:block">Baris ${x.baris}: ${esc(x.pesan)}</small>`).join('');
    if(!r.gagal.length)toast('Import selesai.');
  }).catch(x=>galat(f,x.message)).finally(()=>busy(b,0));
});

/* Jadwal */
function rJt(){
  const c={'Berlangsung':'live','Akan Datang':'in','Selesai':''};
  $('#jt').innerHTML=[...S.d.jadwal].sort((a,b)=>String(b.Tanggal).localeCompare(a.Tanggal)).map(j=>`<tr><td data-l="Kegiatan"><b>${esc(j.Judul)}</b></td><td data-l="Waktu">${esc(tgl(j.Tanggal))} ${esc(j.Waktu)}</td><td data-l="Lokasi">${esc(j.Lokasi)}</td><td data-l="Status"><span class="pill ${c[j.Status]||''}">${esc(j.Status)}</span></td><td data-l="Aksi"><button class="btn sm" data-act="editjadwal" data-id="${esc(j.ID)}">Edit</button> <button class="btn sm dng" data-act="hapusjadwal" data-id="${esc(j.ID)}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="5" class="empty">Belum ada jadwal.</td></tr>';
}
function bukaJadwal(id){
  const j=id?S.d.jadwal.find(x=>x.ID===id):{Jenis:'Munaqosah',Status:'Akan Datang',Waktu:'08:00'},f=$('#fjw'),E=f.elements;f.reset();galat(f,'');
  ['ID','Judul','Tanggal','Waktu','Lokasi','Jenis','Status'].forEach(k=>E[k].value=j[k]||'');$('#mjt').textContent=id?'Edit Jadwal':'Tambah Jadwal';buka('#mjw');
}
$('#fjw').addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]');galat(f,'');if(!f.checkValidity()){f.reportValidity();return}
  busy(b,1);api('apiSaveJadwal',S.tok,Object.fromEntries(new FormData(f))).then(r=>{
    const i=S.d.jadwal.findIndex(x=>x.ID===r.row.ID);if(i>=0)S.d.jadwal[i]=r.row;else S.d.jadwal.push(r.row);simpanCache();rJt();rJadwal();tutup();toast('Jadwal tersimpan.')
  }).catch(x=>galat(f,x.message)).finally(()=>busy(b,0));
});
function hapusJadwal(id){
  const j=S.d.jadwal.find(x=>x.ID===id);if(!j)return;$('#mct').textContent='Hapus jadwal "'+j.Judul+'"?';buka('#mc');
  $('#mcy').onclick=()=>{tutup();const snap=JSON.stringify(S.d.jadwal);S.d.jadwal=S.d.jadwal.filter(x=>x.ID!==id);rJt();rJadwal();
    api('apiHapusJadwal',S.tok,id).then(()=>{simpanCache();toast('Jadwal dihapus.')}).catch(e=>{S.d.jadwal=JSON.parse(snap);rJt();rJadwal();toast(e.message,'err')})};
}

/* Soal & Kisi-kisi */
const brHTML=x=>`<div class="br kc" data-id="${esc(x.ID||'')}" style="padding:12px;display:grid;grid-template-columns:2fr 1fr auto;gap:10px;align-items:end"><label class="f">Judul butir<input name="j" maxlength="60" value="${esc(x.Judul||'')}"></label><label class="f">Skor maks<input name="m" type="number" min="1" max="100" value="${esc(x.SkorMaks||'')}"></label><button class="btn sm dng" data-act="delbutir" aria-label="Hapus butir"><i class="bi bi-trash"></i></button><label class="f" style="grid-column:1/-1">Teks soal / indikator<textarea name="t" rows="2" maxlength="300">${esc(x.Teks||'')}</textarea></label></div>`;
function rSoal(){
  const K=[...S.d.kategori].sort((a,b)=>a.Urut-b.Urut);if(!S.ks||!K.some(k=>k.ID===S.ks))S.ks=K[0]&&K[0].ID;
  $('#klist').innerHTML='<div class="row-b" style="padding:14px 16px;border-bottom:1px solid var(--bd)"><b>Kategori Materi</b><span class="pill">'+K.length+'</span></div>'+K.map(k=>`<button class="pi ${k.ID===S.ks?'on':''}" data-act="pks" data-id="${esc(k.ID)}"><b>${esc(k.Nama)}</b><small class="mut">maks ${esc(k.NilaiMaks)}</small></button>`).join('');
  const k=K.find(x=>x.ID===S.ks),el=$('#sform');if(!k){el.innerHTML='<p class="empty">Belum ada kategori.</p>';return}
  const ss=S.d.soal.filter(x=>x.KategoriID===k.ID).sort((a,b)=>a.Urut-b.Urut);
  el.innerHTML=`<h2>${esc(k.Nama)}</h2><div class="grid" style="margin:14px 0"><label class="f">Metode nilai<select name="Metode"><option value="jumlah" ${k.Metode==='jumlah'?'selected':''}>Jumlah butir</option><option value="rata" ${k.Metode==='rata'?'selected':''}>Rata-rata butir</option></select></label><label class="f">Nilai maksimal<input name="NilaiMaks" type="number" min="1" max="100" value="${esc(k.NilaiMaks)}"></label><label class="f">Minimal lulus (0 = tanpa batas)<input name="MinLulus" type="number" min="0" max="100" value="${esc(k.MinLulus||0)}"></label><label class="f full">Kisi-kisi<textarea name="KisiKisi" rows="3" maxlength="1000">${esc(k.KisiKisi||'')}</textarea></label></div><h3>Butir penilaian</h3><div id="brs">${ss.map(brHTML).join('')}</div><div style="margin-top:12px"><button class="btn" data-act="addbutir"><i class="bi bi-plus-lg"></i>Tambah Butir</button></div><div class="err" role="alert"></div><div class="bar-act"><small class="mut" style="margin-right:auto">Mengubah butir setelah ada nilai dapat mengubah hasil peserta.</small><button class="btn pri" data-act="simpanks">Simpan Perubahan</button></div>`;
}
function simpanKS(b){
  const f=$('#sform'),E=n=>f.querySelector('[name='+n+']');
  const d={ID:S.ks,Metode:E('Metode').value,NilaiMaks:E('NilaiMaks').value,MinLulus:E('MinLulus').value,KisiKisi:E('KisiKisi').value,soal:$$('#brs .br').map(r=>({ID:r.dataset.id,Judul:r.querySelector('[name=j]').value,SkorMaks:r.querySelector('[name=m]').value,Teks:r.querySelector('[name=t]').value}))};
  galat(f,'');busy(b,1);
  api('apiSaveKategori',S.tok,d).then(r=>{const i=S.d.kategori.findIndex(k=>k.ID===S.ks);S.d.kategori[i]=r.kategori;S.d.soal=S.d.soal.filter(x=>x.KategoriID!==S.ks).concat(r.soal);simpanCache();rSoal();toast('Kategori tersimpan.')})
   .catch(x=>galat(f,x.message)).finally(()=>busy(b,0));
}

/* Data publik (jadwal & pengaturan) diambil lewat GET; tampilan awal dari cache browser */
function muatPublik(){apiGet('pubBoot').then(d=>{ls.s('sm_pub',d);Object.assign(S.cfg,d.cfg||{});S.d.jadwal=d.jadwal||[];rBeranda();rJadwal()}).catch(()=>{})}
/* PWA: pasang ke layar utama + service worker */
let tundaPWA=null;
const tombolPWA=v=>$$('.pwa-btn').forEach(b=>b.hidden=!v);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();tundaPWA=e;tombolPWA(true)});
addEventListener('appinstalled',()=>{tundaPWA=null;tombolPWA(false);toast('Aplikasi terpasang di perangkat Anda.')});
function pasangPWA(){if(!tundaPWA)return;tundaPWA.prompt();tundaPWA.userChoice.finally(()=>{tundaPWA=null;tombolPWA(false)})}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

/* Jajak adaptif: 1×/menit saat aktif, 1×/5 menit saat diam; berhenti jika tab tersembunyi; segar saat tab dibuka lagi */
let tJajak=null,terakhirAksi=Date.now();
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{terakhirAksi=Date.now()},{passive:true}));
function jadwalkanJajak(){clearTimeout(tJajak);tJajak=setTimeout(jajak,Date.now()-terakhirAksi>180000?300000:60000)}
function jajak(){
  if(S.tok&&!document.hidden&&!S.pend)api('apiResume',S.tok,S.vers).then(b=>{const ch=Object.keys(b.d).length;terapkan(b);if(ch)rUlang()}).catch(()=>{}).finally(jadwalkanJajak);
  else jadwalkanJajak();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.tok&&Date.now()-terakhirSync>30000)jajak()});
/* ── Tahap 5: Notifikasi WhatsApp, Dokumen resmi, Verifikasi publik ── */
const dokSert=pid=>S.d.dokumen.find(x=>x.Jenis==='sertifikat'&&x.PesertaID===pid&&x.Status==='TERBIT');
function btnDok(pid,admin){const d=dokSert(pid);
  if(d)return `<button class="btn" data-act="unduhdok" data-id="${esc(d.ID)}"><i class="bi bi-file-earmark-pdf"></i>Unduh PDF Resmi</button>`;
  return admin?'<button class="btn" data-act="terbitsert"><i class="bi bi-file-earmark-pdf"></i>Terbitkan PDF Resmi</button>':''}
function simpanBerkas(nama,b64){const u=atob(b64),a=new Uint8Array(u.length);for(let i=0;i<u.length;i++)a[i]=u.charCodeAt(i);
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([a],{type:'application/pdf'}));l.download=nama;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(l.href),4000)}
function mintaPin(cb){const f=$('#fpin');f.reset();galat(f,'');S.pinCb=cb;buka('#mpin');f.elements.pin.focus()}
$('#fpin').addEventListener('submit',e=>{e.preventDefault();const f=e.target,p=f.elements.pin.value;if(!/^\d{6}$/.test(p)){galat(f,'PIN terdiri dari 6 angka.');return}const cb=S.pinCb;tutup();if(cb)cb(p)});
function unduhDok(id){toast('Mengunduh dokumen…','info');api('apiDocUnduh',S.tok,id).then(r=>simpanBerkas(r.nama,r.b64)).catch(e=>toast(e.message,'err'))}
function tambahDok(d){const i=S.d.dokumen.findIndex(x=>x.ID===d.ID);if(i>=0)S.d.dokumen[i]=d;else S.d.dokumen.push(d);simpanCache()}
function terbitSert(){
  if(!S.asel){toast('Pilih peserta terlebih dahulu.','info');return}
  mintaPin(pin=>{toast('Membuat PDF resmi… (±10 detik)','info');S.pend++;
    api('apiDocTerbit',S.tok,{jenis:'sertifikat',pesertaId:S.asel,pin}).then(r=>{tambahDok(r.dok);rAsert();toast('PDF resmi terbit: '+r.dok.Nomor)}).catch(e=>toast(e.message,'err')).finally(()=>S.pend--)});
}
function tarikDok(id){const d=S.d.dokumen.find(x=>x.ID===id);if(!d)return;
  $('#mct').textContent='Tarik dokumen '+d.Nomor+'? Dokumen tidak lagi sah saat diverifikasi.';buka('#mc');$('#mcy').textContent='Tarik';
  $('#mcy').onclick=()=>{tutup();mintaPin(pin=>api('apiDocTarik',S.tok,{id,pin,alasan:'Ditarik panitia'}).then(r=>{tambahDok(r.dok);rDok();toast('Dokumen ditarik.')}).catch(e=>toast(e.message,'err')))}}

/* Verifikasi publik: dibuka dari QR pada dokumen (?v=KODE) */
function cekVerifikasi(){
  const k=new URLSearchParams(location.search).get('v');if(!k)return;go('verif');const el=$('#vbody');el.innerHTML='<div class="sk" style="height:140px"></div>';
  apiGet('verifikasi',{kode:k}).then(r=>{
    const ok=r.valid,baris=[['Nomor',r.nomor],['Jenis',r.jenis==='surat'?'Surat resmi':'Sertifikat'],['Penerima',r.penerima],['Perihal',r.perihal],['Tanggal terbit',r.terbit],['Sidik dokumen (SHA-256, awal)',r.hash]].filter(x=>x[1]);
    el.innerHTML=`<div class="card" style="background:${ok?'var(--ok)':'var(--wn)'};color:${ok?'var(--okt)':'var(--wnt)'};text-align:center;font-weight:700">${ok?'DOKUMEN SAH':r.status==='DITARIK'?'DOKUMEN TELAH DITARIK':'DOKUMEN TIDAK DITEMUKAN'}</div>`+
      (r.nomor?`<div style="display:grid;grid-template-columns:150px 1fr;gap:8px 12px;margin-top:16px">${baris.map(x=>`<small class="mut">${x[0]}</small><span class="mono">${esc(x[1])}</span>`).join('')}</div>`:'<p class="mut" style="margin-top:12px">Kode tidak cocok dengan dokumen mana pun yang diterbitkan.</p>');
  }).catch(e=>{el.innerHTML='<p class="err">'+esc(e.message)+'</p>'});
}

/* Notifikasi WhatsApp */
function rNotif(){if(S.ntf)tampilNotif();else muatNotif()}
function muatNotif(){api('apiNotifStatus',S.tok).then(r=>{S.ntf=r;tampilNotif()}).catch(e=>toast(e.message,'err'))}
function tampilNotif(){
  const r=S.ntf,f=$('#fnt').elements,hidup=r.aktif&&r.tokenAda;
  $('#nst').className='pill '+(hidup?'ok':'wn');$('#nst').textContent=hidup?'Aktif':'Nonaktif';
  if(document.activeElement!==f.token)f.token.value='';f.aktif.checked=r.aktif;$('#ntk').textContent=r.tokenAda?'(tersimpan: '+r.tokenMasked+')':'(belum diisi)';
  $('#nmx').innerHTML='<b>Kejadian yang mengirim WhatsApp</b>'+Object.keys(r.events).map(k=>`<label class="f" style="flex-direction:row;align-items:center;margin-top:8px"><input type="checkbox" class="ab" data-ev="${esc(k)}" ${r.matriks[k]?'checked':''}> ${esc(r.events[k])}</label>`).join('');
  $('#ntq').innerHTML=r.terakhir.map(x=>`<tr><td data-l="Waktu" class="mono">${esc(String(x.waktu).replace('T',' ').slice(0,16))}</td><td data-l="Tujuan" class="mono">${esc(x.tujuan)}</td><td data-l="Kejadian">${esc(x.event)}</td><td data-l="Status"><span class="pill ${x.status==='Terkirim'?'ok':x.status==='Gagal'?'wn':'in'}">${esc(x.status)}</span></td><td data-l="Respon">${esc(x.respon||'—')}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">Belum ada pesan.</td></tr>';
}
function notifTes(b){busy(b,1);api('apiNotifTes',S.tok,$('#tno').value).then(r=>toast(r.respon,r.ok?'':'err')).catch(e=>toast(e.message,'err')).finally(()=>busy(b,0))}
$('#fnt').addEventListener('submit',e=>{e.preventDefault();const f=e.target,b=f.querySelector('[type=submit]'),m={};galat(f,'');$$('#nmx [data-ev]').forEach(c=>m[c.dataset.ev]=c.checked);
  busy(b,1);api('apiSaveNotif',S.tok,{aktif:f.elements.aktif.checked,token:f.elements.token.value.trim(),matriks:m}).then(()=>{f.elements.token.value='';toast('Pengaturan notifikasi tersimpan.');S.ntf=null;muatNotif()}).catch(x=>galat(f,x.message)).finally(()=>busy(b,0))});
$('#fbl').addEventListener('submit',e=>{e.preventDefault();const f=e.target,E=f.elements;galat(f,'');
  if(E.pesan.value.trim().length<5){galat(f,'Tulis pesan minimal 5 karakter.');return}
  const B=byr(),n=S.d.peserta.filter(p=>(!E.kec.value||p.Kecamatan===E.kec.value)&&(!E.jenis.value||p.Jenis===E.jenis.value)&&(!E.bayar.value||(B[p.ID]||'Belum Bayar')===E.bayar.value)&&/\d{9,}/.test(String(p.Telepon||'').replace(/\D/g,''))).length;
  if(!n){galat(f,'Tidak ada penerima yang cocok.');return}
  $('#mct').textContent='Kirim pengumuman ke sekitar '+n+' penerima? Pesan dikirim bertahap dengan jeda 3–8 detik per pesan.';buka('#mc');$('#mcy').textContent='Kirim';
  $('#mcy').onclick=()=>{tutup();api('apiBlast',S.tok,{kec:E.kec.value,jenis:E.jenis.value,bayar:E.bayar.value,pesan:E.pesan.value}).then(r=>{toast(r.total+' pesan masuk antrean.');E.pesan.value='';S.ntf=null;muatNotif()}).catch(x=>galat(f,x.message))}});

/* Dokumen resmi */
function rDok(){if(S.dok)tampilDok();else muatDok()}
function muatDok(){api('apiDocStatus',S.tok).then(r=>{S.dok=r;tampilDok()}).catch(e=>toast(e.message,'err'))}
function tampilDok(){
  const r=S.dok,f=$('#fdi').elements;
  if(!document.activeElement||document.activeElement.form!==$('#fdi'))['alamat','kota','appUrl','nip'].forEach(k=>f[k].value=r[k]||'');
  $('#dlg').textContent=r.logoAda?'✓ terunggah':'belum ada';$('#dtt').textContent=r.ttdAda?'✓ terunggah':'belum ada';$('#dpn').textContent=r.pinAda?'✓ sudah diatur':'belum diatur';$('#plam').hidden=!r.pinAda;
  $('#dtp').textContent=r.tplSertifikat&&r.tplSurat?'Template sertifikat dan surat sudah ada di Google Drive (folder Berkas → Template). Desain ulang langsung di Google Docs dari akun pemilik proyek; penanda {{...}} jangan dihapus.':'Template belum lengkap. Tekan tombol di bawah untuk membuatnya otomatis.';
  const D=[...S.d.dokumen].sort((a,b)=>String(b.Dibuat).localeCompare(String(a.Dibuat)));
  $('#dkt').innerHTML=D.map(x=>`<tr><td data-l="Nomor" class="mono"><b>${esc(x.Nomor)}</b></td><td data-l="Jenis">${esc(x.Jenis)}</td><td data-l="Penerima">${esc(x.Penerima)}${x.Jenis==='surat'&&x.Perihal?'<br><small class="mut">'+esc(x.Perihal)+'</small>':''}</td><td data-l="Terbit">${esc(String(x.Dibuat).slice(0,10))}</td><td data-l="Status"><span class="pill ${x.Status==='TERBIT'?'ok':'wn'}">${esc(x.Status)}</span></td><td data-l="Aksi">${x.Status==='TERBIT'?`<button class="btn sm" data-act="unduhdok" data-id="${esc(x.ID)}">Unduh</button> <button class="btn sm dng" data-act="tarikdok" data-id="${esc(x.ID)}">Tarik</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">Belum ada dokumen terbit.</td></tr>';
}
$('#fdi').addEventListener('submit',e=>{e.preventDefault();const f=e.target,E=f.elements,b=f.querySelector('[type=submit]');galat(f,'');busy(b,1);
  api('apiSavePengaturan',S.tok,{alamat:E.alamat.value,kota:E.kota.value,appUrl:E.appUrl.value.trim(),nip:E.nip.value}).then(c=>{Object.assign(S.cfg,c);toast('Identitas dokumen tersimpan.');S.dok=null;muatDok()}).catch(x=>galat(f,x.message)).finally(()=>busy(b,0))});
const gambarKecil=(file,maks)=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(file);
  im.onload=()=>{const k=Math.min(1,maks/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/png').split(',')[1])};
  im.onerror=()=>no(new Error('Berkas gambar tidak dapat dibaca.'));im.src=u});
[['#flg','logo'],['#ftt','ttd']].forEach(([s,j])=>$(s).addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;
  gambarKecil(f,600).then(b=>api('apiUnggahAset',S.tok,j,'image/png',b)).then(()=>{toast('Gambar tersimpan.');S.dok=null;muatDok()}).catch(x=>toast(x.message,'err')).finally(()=>{e.target.value=''})}));
function simpanPin(b){const pb=$('#pbaru').value,pl=$('#plama').value;busy(b,1);
  api('apiAturPin',S.tok,{pinBaru:pb,pinLama:pl}).then(()=>{toast('PIN tersimpan.');$('#pbaru').value='';$('#plama').value='';S.dok=null;muatDok()}).catch(e=>toast(e.message,'err')).finally(()=>busy(b,0))}
function buatTpl(b){busy(b,1);toast('Membuat template di Google Drive…','info');api('apiDocTemplateBawaan',S.tok).then(r=>{toast(r.dibuat.length?'Template dibuat.':'Template sudah lengkap.');S.dok=null;muatDok()}).catch(e=>toast(e.message,'err')).finally(()=>busy(b,0))}
$('#fsr').addEventListener('submit',e=>{e.preventDefault();const f=e.target,E=f.elements;galat(f,'');if(!f.checkValidity()){f.reportValidity();return}
  const d={jenis:'surat',perihal:E.perihal.value,tujuan:E.tujuan.value,lampiran:E.lampiran.value,isi:E.isi.value};
  mintaPin(pin=>{d.pin=pin;toast('Membuat surat… (±10 detik)','info');S.pend++;
    api('apiDocTerbit',S.tok,d).then(r=>{tambahDok(r.dok);f.reset();rDok();toast('Surat terbit: '+r.dok.Nomor);unduhDok(r.dok.ID)}).catch(x=>galat(f,x.message)).finally(()=>S.pend--)})});

/* ── Inisialisasi: render dari data yang sudah disuntik server, lalu pulihkan sesi dari cache ── */
(function(){
  document.documentElement.dataset.theme=ls.g('sm_theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
  $('#dfields').innerHTML=fPes();$('#pfields').innerHTML=fPes();ortu($('#fd'));
  rBeranda();rJadwal();muatPublik();
  const t=ls.g('sm_tok'),c=ls.g('sm_cache');
  if(t&&c&&c.user){S.tok=t;S.user=c.user;S.vers=c.vers||{};Object.assign(S.d,c.d);masuk()}else go('beranda');   // tampil instan dari cache
  if(t)api('apiResume',t,S.vers).then(b=>{terapkan(b);rUlang()}).catch(e=>{if(/Sesi/.test(e.message)){keluar();toast('Sesi berakhir. Silakan masuk lagi.','info')}});
  jadwalkanJajak();cekVerifikasi();
})();
