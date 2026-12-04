/* Sinkron sederhana: admin mengirim akun & data siswa, HP lain mengambilnya. */
(function(){
const K="absensi_server_v1";
const baca=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const tulis=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
const INDUK=["nis","name","cls","wa","qrCode","deleted","narr"];

function tanya(label,lama){const v=prompt(label,lama||"");return v==null?null:v.trim()}
function atur(jenis){
 const c=baca();
 const url=c.url||tanya("Tempel alamat server (berakhiran /exec):");
 if(!url)return null;
 if(!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)){toast("Alamat server tidak valid.");return null}
 const kunci=c[jenis]||tanya(jenis==="admin"?"Kunci ADMIN server:":"Kunci SEKOLAH server:");
 if(!kunci)return null;
 return{url,kunci};
}
async function panggil(jenis,aksi,data){
 const a=atur(jenis);if(!a)return null;
 toast("Menghubungi server...");
 let j;
 try{
  const r=await fetch(a.url,{method:"POST",body:JSON.stringify({aksi,kunci:a.kunci,data})});
  j=await r.json();
 }catch(e){toast("Server tidak bisa dihubungi. Periksa internet dan alamat server.");return null}
 if(!j.ok){toast(j.pesan||"Ditolak server.");return null}
 const c=baca();c.url=a.url;c[jenis]=a.kunci;tulis(c);
 return j;
}
const induk=()=>({users:S.users,sp:S.sp,cutoff:S.set.cutoff||"",students:S.students.map(s=>{const o={};INDUK.forEach(k=>{if(s[k]!==undefined)o[k]=s[k]});return o})});
const sah=d=>d&&Array.isArray(d.users)&&d.users.length&&Array.isArray(d.students);
async function diam(url,aksi,kunci,data){
 try{const r=await fetch(url,{method:"POST",body:JSON.stringify({aksi,kunci,data})});return await r.json()}catch(e){return null}
}
function terapkan(d){
 const lama=new Map(S.students.map(s=>[s.nis,s]));
 S.students=d.students.map(s=>Object.assign({status:"",time:"-",note:"Belum hadir"},lama.get(s.nis),s));
 S.users=d.users;S.sp=Object.assign({},S.sp,d.sp);if(d.cutoff)S.set.cutoff=d.cutoff;S.set.demo=false;
 const masuk=!!S.currentUser;
 if(masuk)S.currentUser=S.users.find(u=>u.code===S.currentUser.code&&u.active)||null;
 save();
 if(S.currentUser)render();else if(masuk){logout();toast("Kode akses diubah admin. Silakan masuk dengan kode baru.")}
 const c=baca();c.waktu=d.waktu;tulis(c);
}
const mengetik=()=>{const e=document.activeElement;return !!e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)||!!document.querySelector(".mb.open")};
let sibuk=false;
/* HP admin mengirim sendiri; HP lain mengambil sendiri. HP admin tidak pernah mengambil otomatis. */
async function otomatis(){
 const c=baca();if(sibuk||!c.url||!navigator.onLine)return;
 sibuk=true;
 try{
  if(c.admin){
   if(!S.currentUser||S.currentUser.role!=="admin"||!act().length)return;
   const data=induk(),sidik=JSON.stringify(data);if(sidik===c.terkirim)return;
   const j=await diam(c.url,"kirim",c.admin,data);
   if(j&&j.ok){const n=baca();if(n.admin){n.terkirim=sidik;tulis(n);toast("Perubahan terkirim ke server.")}}
  }else if(c.sekolah){
   const j=await diam(c.url,"ambil",c.sekolah);
   if(!j||!j.ok||!sah(j.data)||j.data.waktu===baca().waktu||!baca().sekolah||mengetik())return;
   terapkan(j.data);toast("Data terbaru dari server sudah diterapkan.");
  }
 }finally{sibuk=false}
}
async function kirim(){
 if(!S.currentUser||S.currentUser.role!=="admin")return;
 if(!confirm("Kirim akun dan data siswa di HP ini ke server? Data di server akan diganti."))return;
 const data=induk(),sidik=JSON.stringify(data);
 if(await panggil("admin","kirim",data)){const c=baca();c.terkirim=sidik;tulis(c);toast("Data terkirim. Selanjutnya perubahan dikirim otomatis.")}
}
async function ambil(){
 const j=await panggil("sekolah","ambil");if(!j)return;
 const d=j.data;
 if(!sah(d)){toast("Data server tidak lengkap.");return}
 if(!confirm("Ambil akun dan data siswa terbaru? Akun dan daftar siswa di HP ini akan diganti. Absensi, nilai, dan catatan tidak dihapus."))return;
 terapkan(d);
 toast("Data terbaru sudah diambil.");
}
function lupa(){if(confirm("Hapus alamat dan kunci server dari HP ini?")){tulis({});toast("Pengaturan server dihapus.")}}
window.Server={kirim,ambil,lupa,otomatis};
let tunda=0;
const _save=save;
save=function(){_save();if(baca().admin){clearTimeout(tunda);tunda=setTimeout(otomatis,3000)}};
window.addEventListener("online",otomatis);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)otomatis()});
setInterval(otomatis,60000);
setTimeout(otomatis,800);

const q=document.getElementById("quickWrap");
q.insertAdjacentHTML("afterend",'<div style="margin-top:14px;text-align:center"><button type="button" class="bs sm" onclick="Server.ambil()">Ambil data dari server</button></div>');
const _main=main;
main=function(){
 _main();
 if(tab!=="pengaturan")return;
 const g=document.getElementById("main").firstElementChild;if(!g)return;
 g.insertAdjacentHTML("afterbegin",'<div class="card"><h3 style="margin-bottom:10px">Server sekolah</h3><p class="mu" style="margin-bottom:10px">Menyamakan akun, kode, dan data siswa antar HP. Absensi, nilai, dan catatan belum ikut tersinkron.</p><div class="row">'+(S.currentUser.role==="admin"?'<button class="bp sm" onclick="Server.kirim()">Kirim ke server</button>':'')+'<button class="bs sm" onclick="Server.ambil()">Ambil dari server</button><button class="bs sm" onclick="Server.lupa()">Hapus kunci di HP ini</button></div></div>');
};
if(S.currentUser)render();
})();
