/* Halaman masuk interaktif: sapaan & jam, pilihan peran, peringatan Caps Lock, ingat kode, tanda salah. */
(function(){
const $id=i=>document.getElementById(i),form=$id("loginForm"),id=$id("lid"),pw=$id("lpw"),K="absensi_kode_v1";
if(!form)return;
const css=document.createElement("style");
css.textContent=`
.li-sapa{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.92);color:#1e1b4b;margin-bottom:12px}
.li-sapa b{font-size:16px}.li-jam{font-variant-numeric:tabular-nums;font-weight:800;white-space:nowrap}
.li-peran{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px}
.li-peran button{min-height:62px;border-radius:14px;border:2px solid transparent;background:rgba(255,255,255,.92);color:#1e1b4b;font:600 12px/1.3 inherit;cursor:pointer;transition:transform .15s}
.li-peran button span{display:block;font-size:22px}.li-peran button:active{transform:scale(.94)}
.li-peran button[aria-pressed=true]{border-color:#f59e0b;background:#fef3c7;transform:translateY(-2px)}
.li-tip{border-radius:12px;padding:8px 12px;background:rgba(255,255,255,.92);color:#1e1b4b;font-size:13px;margin-bottom:12px}
.li-pesan{border-radius:12px;padding:8px 12px;font-size:13px;font-weight:600;background:#fee2e2;color:#991b1b}
.li-ingat{display:flex;align-items:center;gap:8px;font-size:13px}.li-ingat input{width:18px;height:18px;margin:0}
#loginForm.li-tutup,.li-peran.li-tutup,.li-ganti.li-tutup{display:none!important}
.li-ganti{align-self:flex-start;margin-bottom:10px}
@keyframes liGoyang{20%,60%{transform:translateX(-9px)}40%,80%{transform:translateX(9px)}}
.li-salah{animation:liGoyang .4s}
@media (prefers-reduced-motion:reduce){.li-salah{animation:none}.li-peran button{transition:none}}`;
document.head.appendChild(css);
const P=[["👩‍🏫","Guru","GRU-02","Isi absensi di menu Absen mengajar setiap masuk kelas."],["🧑‍🤝‍🧑","Wali kelas","WLI-01","Pantau kelas Anda dan hubungi orang tua."],["🏫","Kepala sekolah","KEP-01","Lihat rekap dan simpan sebagai PDF."],["📷","Petugas QR","PTG-01","Pindai kartu siswa saat datang dan pulang."],["🎒","Siswa / Ortu","SIS-1001","Lihat rekap kehadiran."],["🛠️","Admin","ADM-01","Kelola data siswa dan akun."]];
form.insertAdjacentHTML("beforebegin",'<div class="li-sapa"><b id="liSapa"></b><span class="li-jam" id="liJam"></span></div><div class="li-peran" role="group" aria-label="Saya masuk sebagai">'+P.map((p,i)=>'<button type="button" aria-pressed="false" data-i="'+i+'"><span aria-hidden="true">'+p[0]+'</span>'+p[1]+'</button>').join("")+'</div><div class="li-tip" id="liTip" aria-live="polite"></div><button type="button" class="bs sm li-ganti li-tutup" id="liGanti">← Ganti peran</button>');
const tombol=form.querySelector('[data-l="btn"]');
tombol.insertAdjacentHTML("beforebegin",'<label class="li-ingat"><input type="checkbox" id="liIngat">Ingat kode akses di HP ini</label><div class="li-pesan" id="liPesan" role="alert" hidden></div>');
const peran=document.querySelector(".li-peran");
/* kode akses & sandi baru muncul setelah peran dipilih */
function tampil(i){
 const p=i==null?null:P[i];
 form.classList.toggle("li-tutup",!p);peran.classList.toggle("li-tutup",!!p);$id("liGanti").classList.toggle("li-tutup",!p);
 $id("liTip").textContent=p?p[0]+" Masuk sebagai "+p[1]+". "+p[3]:"Pilih dulu: Anda masuk sebagai apa?";
 if(p){id.placeholder="Contoh: "+p[2];(id.value?pw:id).focus()}
}
$id("liGanti").addEventListener("click",()=>{pw.value="";$id("liPesan").hidden=true;if(id.value!==baca())id.value=baca();tampil(null)});
peran.addEventListener("click",e=>{const b=e.target.closest("button");if(b)tampil(+b.dataset.i)});
function jam(){const d=new Date(),h=+d.toLocaleString("en-GB",{hour:"2-digit",hourCycle:"h23",timeZone:TZ});
 $id("liSapa").textContent=(h<11?"Selamat pagi":h<15?"Selamat siang":h<18?"Selamat sore":"Selamat malam")+" 👋";
 $id("liJam").textContent=d.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:TZ}).replace(/\./g,":")}
jam();setInterval(jam,1000);
const baca=()=>{try{return localStorage.getItem(K)||""}catch(e){return""}};
if(baca()){id.value=baca();$id("liIngat").checked=true}
const pesan=t=>{const e=$id("liPesan");e.textContent=t;e.hidden=!t};
pw.addEventListener("keyup",e=>{if(e.getModifierState)pesan(e.getModifierState("CapsLock")?"Caps Lock sedang aktif.":"")});
[id,pw].forEach(x=>x.addEventListener("input",()=>pesan("")));
/* jalan sebelum penangan asli: simpan isian, lalu periksa hasilnya sesudahnya */
form.addEventListener("submit",()=>{const kode=id.value.trim(),ingat=$id("liIngat").checked;
 setTimeout(()=>{
  if(S.currentUser){try{ingat?localStorage.setItem(K,kode):localStorage.removeItem(K)}catch(e){}pesan("");pw.value="";return}
  pesan("Belum berhasil masuk. Periksa kode akses dan sandi.");
  const k=document.querySelector("#loginView .lc");k.classList.remove("li-salah");void k.offsetWidth;k.classList.add("li-salah");
 },80)},true);
const _logout=logout;
logout=function(){_logout();pw.value="";id.value=baca();tampil(null)};
tampil(null);
})();
