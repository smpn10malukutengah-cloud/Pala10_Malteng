/* Absensi per jam pelajaran oleh guru mapel. Menyimpan absensi sekaligus mencatat kehadiran guru. */
(function(){
const K="absensi_pel_v1",STS=["Hadir","Izin","Sakit","Alpa"];
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
let R=J(K,[]);
const simpanLokal=()=>{try{localStorage.setItem(K,JSON.stringify(R));return true}catch(e){toast("Memori HP penuh. Absensi belum tersimpan.");return false}};
let f={cls:"",jam:"1",mapel:null,tgl:"",rows:{},materi:""},bulan="",info="";

/* ---- server ---- */
async function sinkron(){
 const c=J("absensi_server_v1",{}),kunci=c.sekolah||c.admin;
 if(!c.url||!kunci){info="HP ini belum terhubung ke server. Absensi tersimpan di HP ini saja.";return false}
 if(!navigator.onLine){info="Tidak ada internet. Akan dikirim saat tersambung.";return false}
 const post=async o=>{try{const r=await fetch(c.url,{method:"POST",body:JSON.stringify(Object.assign({kunci},o))});return await r.json()}catch(e){return null}};
 const gagal=j=>{info=!j?"Server tidak bisa dihubungi.":j.pesan==="Perintah tidak dikenal."?"Server masih versi lama. Perbarui kode Apps Script.":j.pesan;return false};
 const antre=R.filter(x=>!x.terkirim).map(x=>Object.assign({},x));
 if(antre.length){
  const j=await post({aksi:"pel_kirim",data:antre});if(!j||!j.ok)return gagal(j);
  antre.forEach(a=>{const x=R.find(y=>y.id===a.id);if(x&&x.ubah===a.ubah)x.terkirim=true});simpanLokal();
 }
 const j=await post({aksi:"pel_ambil",bulan:bulan||todayS().slice(0,7)});if(!j||!j.ok)return gagal(j);
 j.data.forEach(d=>{const i=R.findIndex(y=>y.id===d.id),v=Object.assign({},d,{terkirim:true});if(i<0)R.push(v);else if(R[i].terkirim||R[i].ubah<d.ubah)R[i]=v});
 simpanLokal();info="Tersambung ke server. Diperbarui "+now()+".";return true;
}
let sibuk=false;
async function segarkan(){
 if(sibuk||!S.currentUser||!["guru","admin","kepsek"].includes(S.currentUser.role))return;
 sibuk=true;try{await sinkron()}finally{sibuk=false}
 const e=document.activeElement;
 if((tab==="mengajar"||tab==="kguru")&&!(e&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)))main();
}

/* ---- guru ---- */
const kelasGuru=()=>{const u=S.currentUser,L=u.levels&&u.levels.length?u.levels:null;
 return [...new Set(act().filter(s=>!L||!lvOf(s.cls)||L.includes(lvOf(s.cls))).map(s=>s.cls))].sort()};
const idRec=()=>[S.currentUser.code,f.tgl,wlK(f.cls),f.jam].join("|");
function muat(){const x=R.find(y=>y.id===idRec());f.rows=x?Object.assign({},x.rows):{};f.materi=x?x.materi||"":""}
function set(k,v){f[k]=v;if(k!=="mapel"&&k!=="materi"){muat();main()}}
function tandai(n,v){f.rows[n]=v;main()}
const siswaKelas=()=>act().filter(s=>wlK(s.cls)===wlK(f.cls)).sort((a,b)=>a.name.localeCompare(b.name));
function semua(){siswaKelas().forEach(s=>{if(!f.rows[s.nis])f.rows[s.nis]="Hadir"});main()}
function simpan(){
 if(f.tgl!==todayS()){toast("Tanggal sudah berganti. Periksa ulang.");main();return}
 const u=S.currentUser,a=siswaKelas(),mapel=(f.mapel||"").trim();
 if(!mapel){toast("Isi mata pelajaran dulu.");return}
 const kosong=a.filter(s=>!f.rows[s.nis]).length;
 if(!a.length||kosong){toast(kosong+" siswa belum ditandai.");return}
 const id=idRec(),i=R.findIndex(y=>y.id===id),lama=R[i];
 const x={id,tgl:f.tgl,jam:lama?lama.jam:now(),jamKe:f.jam,cls:f.cls,mapel,materi:f.materi.trim(),guru:u.code,gname:u.name,
  rows:a.map(s=>[s.nis,s.name,f.rows[s.nis]]).reduce((o,r)=>(o[r[0]]=r[2],o),{}),ubah:new Date().toISOString(),terkirim:false};
 if(i<0)R.push(x);else R[i]=x;
 if(!simpanLokal())return;
 toast("Absensi tersimpan. Kehadiran Anda tercatat.");main();segarkan();
}
const hitung=x=>STS.map(k=>k+" "+Object.values(x.rows).filter(v=>v===k).length).join(" • ");
const kartu=(x,guru)=>'<div style="padding:10px 0;border-bottom:1px solid var(--bd)"><b>'+(guru?esc(x.gname)+" • ":"")+esc(x.cls)+" • jam ke-"+esc(x.jamKe)+'</b><div class="mu">'+esc(x.tgl)+" • disimpan "+esc(x.jam)+" • "+esc(x.mapel)+(x.materi?" • "+esc(x.materi):"")+'</div><div style="font-size:13px">'+hitung(x)+(x.terkirim?"":' • <b>belum terkirim</b>')+'</div></div>';
function viewGuru(){
 const u=S.currentUser,K2=kelasGuru();
 if(f.tgl!==todayS()||f.guru!==u.code){f={cls:"",jam:"1",mapel:u.subject||"",tgl:todayS(),rows:{},materi:"",guru:u.code}}
 if(!K2.includes(f.cls)){f.cls=K2[0]||"";muat()}
 const a=siswaKelas(),ada=R.some(y=>y.id===idRec()),mine=R.filter(x=>x.guru===u.code).sort((p,q)=>q.ubah.localeCompare(p.ubah)).slice(0,10);
 const opt=(l,v)=>l.map(o=>'<option'+(String(o)===String(v)?" selected":"")+'>'+esc(o)+'</option>').join("");
 return hero("Absen mengajar","Isi setiap masuk kelas. Kehadiran Anda ikut tercatat.")+
 (K2.length?'<div class="card" style="margin-bottom:14px;display:flex;flex-direction:column;gap:10px">'+
 '<div><b>Tanggal: '+esc(f.tgl)+'</b></div>'+
'<label>Kelas<select onchange="Pel.set(\'cls\',this.value)">'+opt(K2,f.cls)+'</select></label>'+
 '<label>Jam pelajaran ke<select onchange="Pel.set(\'jam\',this.value)">'+opt([1,2,3,4,5,6,7,8,9,10],f.jam)+'</select></label>'+
 '<label>Mata pelajaran<input value="'+esc(f.mapel)+'" oninput="Pel.set(\'mapel\',this.value)"></label>'+
 '<label>Materi (boleh kosong)<input value="'+esc(f.materi)+'" oninput="Pel.set(\'materi\',this.value)"></label></div>'+
 '<div class="card" style="margin-bottom:14px"><button class="bs sm" onclick="Pel.semua()">Tandai sisanya hadir</button>'+
 a.map((s,i)=>'<div style="padding:10px 0;border-bottom:1px solid var(--bd)"><b>'+esc(s.name)+'</b><div class="row" style="margin-top:6px">'+STS.map(k=>'<button class="'+(f.rows[s.nis]===k?"bp":"bs")+' sm" aria-pressed="'+(f.rows[s.nis]===k)+'" onclick="Pel.tandai(siswaPel['+i+'],\''+k+'\')">'+k+'</button>').join("")+'</div></div>').join("")+
 '<button class="bp" style="margin-top:12px;width:100%" onclick="Pel.simpan()">'+(ada?"Simpan perubahan":"Simpan absensi")+'</button></div>'
 :'<div class="card" style="margin-bottom:14px"><p>Belum ada data siswa untuk tingkat yang Anda ajar.</p></div>')+
 '<div class="card"><h3>Pertemuan saya</h3><p class="mu">'+esc(info)+'</p>'+(mine.map(x=>kartu(x)).join("")||'<p class="mu">Belum ada.</p>')+'</div>';
}

/* ---- admin & kepala sekolah ---- */
const bulanIni=()=>R.filter(x=>x.tgl.slice(0,7)===bulan).sort((p,q)=>(q.tgl+q.jam).localeCompare(p.tgl+p.jam));
function viewRekap(){
 if(!bulan)bulan=todayS().slice(0,7);
 const L=bulanIni(),per={};L.forEach(x=>{const p=per[x.guru]=per[x.guru]||{n:x.gname,j:0,h:new Set()};p.j++;p.h.add(x.tgl)});
 return hero("Kehadiran guru","Tercatat saat guru menyimpan absensi kelas.")+
 '<div class="card" style="margin-bottom:14px"><label>Bulan<input type="month" value="'+bulan+'" onchange="Pel.bulan(this.value)"></label><p class="mu" style="margin:8px 0">'+esc(info)+'</p><div class="row"><button class="bs sm" onclick="Pel.segarkan()">Muat ulang</button><button class="bs sm" onclick="Pel.csv()">Unduh CSV</button></div></div>'+
 '<div class="card" style="margin-bottom:14px"><h3>Ringkasan per guru</h3>'+(Object.values(per).map(p=>'<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><b>'+esc(p.n)+'</b><div class="mu">'+p.h.size+' hari • '+p.j+' pertemuan</div></div>').join("")||'<p class="mu">Belum ada data bulan ini.</p>')+'</div>'+
 '<div class="card"><h3>Rincian</h3>'+L.slice(0,200).map(x=>kartu(x,true)).join("")+'</div>';
}
function csv(){
 const L=bulanIni();if(!L.length){toast("Belum ada data bulan ini.");return}
 const n=(x,k)=>Object.values(x.rows).filter(v=>v===k).length,aman=t=>/^[=+\-@]/.test(t||"")?"'"+t:t||"";
 dlCsv("kehadiran-guru-"+bulan+".csv",[S.sp.schoolName,"KEHADIRAN GURU MATA PELAJARAN","Bulan: "+bulan],[["Tanggal","Disimpan","Guru","Kelas","Jam ke","Mapel","Materi","Hadir","Izin","Sakit","Alpa"]].concat(L.map(x=>[x.tgl,x.jam,aman(x.gname),aman(x.cls),x.jamKe,aman(x.mapel),aman(x.materi),n(x,"Hadir"),n(x,"Izin"),n(x,"Sakit"),n(x,"Alpa")])),{role:"Kepala Sekolah",name:S.sp.principal||"",id:""},{role:"Administrator",name:"",id:""});
}

window.Pel={set,semua,simpan,segarkan,csv,tandai,bulan:v=>{bulan=v||todayS().slice(0,7);main();segarkan()}};
const _tabs=tabs;
tabs=function(r){const t=_tabs(r).slice();
 if(r==="guru")t.unshift({id:"mengajar",label:"Absen mengajar"});
 if(r==="admin"||r==="kepsek")t.splice(1,0,{id:"kguru",label:"Kehadiran guru"});
 return t};
IC.mengajar=ic("check","#16a34a");IC.kguru=ic("users","#0d9488");
const _main=main;
main=function(){
 _main();
 const r=S.currentUser&&S.currentUser.role,m=document.getElementById("main");
 if(r==="guru"&&tab==="mengajar"){m.innerHTML=viewGuru();window.siswaPel=siswaKelas().map(s=>s.nis)}
 else if((r==="admin"||r==="kepsek")&&tab==="kguru")m.innerHTML=viewRekap();
};
const _go=go;
go=function(t){_go(t);if(t==="mengajar"||t==="kguru")segarkan()};
window.addEventListener("online",segarkan);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)segarkan()});
setInterval(segarkan,60000);
if(S.currentUser){render();segarkan()}
})();
