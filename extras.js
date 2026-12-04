/* Absensi QR SMPN 10 Maluku Tengah — fitur tambahan versi final (v5) */
(function(){
const VER="5.0";
const X=window.X={};
const ymd=d=>(d||new Date()).toLocaleDateString("sv-SE",{timeZone:TZ});
const today=()=>ymd();
const isP=s=>s==="Hadir"||s==="Terlambat"||s==="Dinas";
const stOf=e=>e?String(e).split("|")[0]:"";
const tmOf=e=>e?(String(e).split("|")[1]||""):"";
const cut=()=>(S.set&&S.set.cutoff)||"07:30";
const fmtLong=()=>new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:TZ});
const monthName=ym=>new Date(ym+"-15T00:00:00Z").toLocaleDateString("id-ID",{month:"long",year:"numeric",timeZone:"UTC"});
const standalone=()=>(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const csvCell=v=>{v=String(v==null?"":v);if(/^[=+@]|^-./.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
function dl(name,text,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

/* ---------- CSS tambahan ---------- */
const css=document.createElement("style");css.textContent=`
html{-webkit-tap-highlight-color:transparent}
body{overscroll-behavior-y:none}
.s-Alpa{background:#fecaca;color:#7f1d1d}
body[data-page=bulanan]{--a1:#0f766e;--a2:#14b8a6;--a3:#fde047}
body[data-page=cetak]{--a1:#4338ca;--a2:#818cf8;--a3:#fbbf24}
body[data-page=belum]{--a1:#b45309;--a2:#f59e0b;--a3:#38bdf8}
.pbar{height:9px;border-radius:99px;background:var(--bd);overflow:hidden;min-width:70px;flex:1}
.pbar i{display:block;height:100%;border-radius:99px}
.chipd{display:inline-flex;flex-direction:column;align-items:center;gap:3px;margin:0 6px 8px 0;font-size:11px}
.bdgs{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:10px}
.bdg{border-radius:18px;padding:12px;text-align:center;background:var(--card);border:1.5px solid var(--bd)}
.bdg b{display:block;font-size:30px;line-height:1.1}
.bdg span{display:block;font-weight:700;font-size:13px;margin-top:2px}
.bdg small{display:block;color:var(--mu);font-size:11px;margin-top:2px}
.bdg.off{filter:grayscale(1);opacity:.5}
.streak{font-family:var(--fd);font-size:34px;font-weight:700}
.stp{display:flex;gap:12px;align-items:flex-start;padding:8px 0}
.stp i{flex:0 0 30px;height:30px;border-radius:50%;background:var(--a1);color:#fff;font-style:normal;font-weight:700;display:flex;align-items:center;justify-content:center;font-family:var(--fd)}
#updBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));width:min(390px,92vw);z-index:90;background:#0d1f2a;color:#fff;padding:12px 14px;border-radius:14px;display:none;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 12px 24px rgba(0,0,0,.35)}
#updBar.show{display:flex}
#printArea{display:none}
@media print{
 @page{size:A4;margin:10mm}
 html,body{background:#fff!important}
 body{background-image:none!important;padding:0!important}
 body.pc>*:not(#printArea){display:none!important}
 body.pc #printArea{display:grid!important;grid-template-columns:repeat(2,1fr);gap:6mm}
 body.pm header.top,body.pm .side,body.pm footer,body.pm .toast,body.pm .noprint,body.pm #updBar{display:none!important}
 body.pm #appView{box-shadow:none!important;border-radius:0!important;background:#fff!important}
 body.pm .card{box-shadow:none!important;background:#fff!important}
 .pc2{border:1.5px solid #0284c7;border-radius:14px;overflow:hidden;break-inside:avoid;text-align:center;font-family:Nunito,Arial,sans-serif;color:#0d1f2a;background:#fff}
 .pc2 .pch{background:#0284c7!important;color:#fff;padding:8px;font-weight:800;font-size:13px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 .pc2 .pcb{padding:12px 8px}
 .pc2 .pq{display:inline-block;padding:6px;background:#fff}
 .pc2 .pcb b{display:block;font-size:15px;margin-top:6px}
 .pc2 .pcb small{color:#52687a;font-size:11px}
}`;
document.head.appendChild(css);

/* ---------- Template WA tambahan ---------- */
TPL.push({id:"belum",name:"Belum hadir (tanya orang tua)",text:H+"Ananda belum tercatat hadir di sekolah hari ini. Mohon konfirmasi keberadaan atau alasan ketidakhadiran ananda.\n\nTerima kasih.\n{guru}"});
TPL.push({id:"info",name:"Pengumuman sekolah (isi sendiri)",text:H+"Pengumuman dari sekolah:\n- \n\nTerima kasih atas perhatian Bapak/Ibu.\n{guru}"});
TPL.push({id:"rapat",name:"Undangan pertemuan orang tua",text:H+"Kami mengundang Bapak/Ibu untuk hadir pada pertemuan orang tua/wali murid.\nHari/tanggal: \nWaktu: \nTempat: \n\nTerima kasih.\n{guru}"});

/* ---------- Riwayat harian & pergantian hari ---------- */
function snap(){
 const d=S.day||today();S.hist=S.hist||{};const day=S.hist[d]=S.hist[d]||{};
 S.students.forEach(s=>{if(!s.deleted&&s.status)day[s.nis]=s.status+"|"+(s.time||"");else delete day[s.nis]});
 if(!Object.keys(day).length)delete S.hist[d];
}
function rollDay(){
 const t=today();
 if(!S.day){S.day=t;return}
 if(S.day===t)return;
 snap();
 const all=act(),pp=all.length?Math.round(all.filter(s=>isP(s.status)).length/all.length*100):0;
 S.trend=(S.trend||[]).slice(1,5).concat([pp,0]);
 S.students.forEach(s=>{if(!s.deleted){s.status="";s.time="-";s.note="Belum hadir";s.src="";s.out=""}});
 S.scans=[];S.day=t;X.rolled=true;
}
function seedHist(){
 if(S.hist)return;
 S.hist={};
 if(!(S.students.length===6&&S.students[0].nis==="2026001"&&S.set.demo!==false))return;
 const P=[["H","H","H","H"],["T","H","T","H"],["H","H","I","H"],["H","S","S","H"],["H","H","D","H"],["H","H","H","H"]];
 const M={H:"Hadir|07:08",T:"Terlambat|07:41",I:"Izin|07:10",S:"Sakit|07:15",D:"Dinas|07:05"};
 let d=new Date(today()+"T00:00:00Z"),got=0;const days=[];
 while(got<4){d=new Date(d.getTime()-864e5);const w=d.getUTCDay();if(w===0||w===6)continue;days.push(d.toISOString().slice(0,10));got++}
 days.reverse().forEach((ds,i)=>{S.hist[ds]={};S.students.forEach((s,k)=>{S.hist[ds][s.nis]=M[P[k][i]]})});
}
function trim(){
 if(S.wa.length>300)S.wa.length=300;
 if(S.scans.length>200)S.scans.length=200;
 if(S.audit.length>1000)S.audit.length=1000;
}
const _save=save;
save=function(){try{rollDay();snap();trim()}catch(e){console.error(e)}_save()};

/* ---------- Jam batas terlambat, scan lebih cerdas, suara ---------- */
let AC=null;
function beep(ok){
 if(S.set.sound===false)return;
 try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);o.type="sine";o.frequency.value=ok?880:220;g.gain.value=.15;o.start();o.stop(AC.currentTime+(ok?.12:.3))}catch(e){}
 try{if(navigator.vibrate)navigator.vibrate(ok?60:[80,60,80])}catch(e){}
}
applyScan=function(n,t,tm,q){
 const s=S.students.find(x=>x.nis===n);if(!s)return;const m=tm||now();
 if(t==="Kedatangan"){s.status=m>cut()?"Terlambat":"Hadir";s.time=m;s.src="scan";s.note=s.status==="Terlambat"?"Terlambat (scan "+m+")":"Tepat waktu"}
 else if(t==="Kepulangan"){s.out=m}
 pushWA(s,t,window._sx||undefined);
};
const _scan=scan;
scan=function(n,t,cam){
 const s=S.students.find(x=>x.nis===n&&!x.deleted);
 if(s&&t==="Kedatangan"&&s.src==="scan"){toast(s.name+" sudah tercatat datang pukul "+s.time+". Untuk mengubah, minta guru memakai Koreksi.");beep(false);return}
 const b=S.scans.length+S.queue.length;_scan(n,t,cam);
 beep(S.scans.length+S.queue.length>b);
};

/* ---------- Status Alpa ---------- */
$("cst").insertAdjacentHTML("beforeend","<option>Alpa</option>");
const _table=table;
table=function(edit){return _table(edit).replace(/(<option [^>]*>Dinas<\/option>)(<\/select>)/,"$1<option "+(fs==="Alpa"?"selected":"")+">Alpa</option>$2")};
const _overview=overview;
overview=function(){const n=scoped().filter(s=>s.status==="Alpa").length;return _overview().replace(/(Dinas \d+)(<\/p>)/,"$1 • Alpa "+n+"$2")};

/* ---------- Tab baru ---------- */
IC.bulanan=ic("chart","#0ea5e9");IC.cetak=ic("qr","#6366f1");IC.belum=ic("clock","#f59e0b");
const _tabs=tabs;
tabs=function(r){
 const b=_tabs(r);
 const ex={admin:[["bulanan","Rekap bulanan"],["cetak","Cetak kartu"]],kepsek:[["bulanan","Rekap bulanan"]],guru:[["belum","Belum hadir"],["bulanan","Rekap bulanan"]],ortu:[["bulanan","Rekap anak"]]}[r]||[];
 return b.slice(0,-1).concat(ex.map(x=>({id:x[0],label:x[1]})),b.slice(-1));
};

function calc(only){
 const ym=window._bm||today().slice(0,7);
 const days=Object.keys(S.hist||{}).filter(d=>d.startsWith(ym)).sort();
 const list=only?act().filter(s=>s.nis===only):scoped();
 const rows=list.map(s=>{
  const c={Hadir:0,Terlambat:0,Izin:0,Sakit:0,Dinas:0,Alpa:0};let tot=0;const seq=[];
  days.forEach(d=>{const st=stOf(S.hist[d][s.nis]);if(!st&&d===S.day){seq.push([d,""]);return}tot++;seq.push([d,st]);if(st&&c[st]!=null)c[st]++});
  const p=tot?Math.round((c.Hadir+c.Terlambat+c.Dinas)/tot*100):0;
  return{s,c,p,tot,seq};
 });
 return{ym,days,rows};
}
const pcol=p=>p>=90?"#16a34a":p>=75?"#f59e0b":"#dc2626";

function viewBulanan(){
 const r=S.currentUser.role,ch=r==="ortu"?(act().find(s=>s.nis===S.currentUser.nis)||act().find(s=>s.name===S.currentUser.childName)||act()[0]):null;
 const {ym,days,rows}=calc(ch&&ch.nis);
 const avg=rows.length?Math.round(rows.reduce((a,x)=>a+x.p,0)/rows.length):0;
 const low=rows.filter(x=>x.tot>0&&x.p<75);
 let h=hero("Rekap bulanan",r==="ortu"?"Riwayat kehadiran ananda sepanjang bulan.":"Persentase kehadiran tiap siswa. Siswa di bawah 75% ditandai agar cepat ditindaklanjuti.");
 h+='<div class="card noprint" style="margin-bottom:14px"><div class="row"><label style="flex:1;min-width:160px">Bulan<input type="month" value="'+ym+'" onchange="window._bm=this.value||null;main()"></label>'+(r!=="ortu"?'<button class="bp sm" onclick="X.csvB()">Unduh CSV</button>':'')+'<button class="bs sm" onclick="X.printM()">Cetak / PDF</button>'+(r==="guru"?'<button class="bs sm" onclick="X.share()">Bagikan ke WA</button>':'')+'</div></div>';
 h+='<div class="g4">'+stat(new Date(ym+"-15T00:00:00Z").toLocaleDateString("id-ID",{month:"short",year:"numeric",timeZone:"UTC"}),"Periode")+stat(days.length,"Hari tercatat")+(r==="ortu"?stat(rows[0]?rows[0].p+"%":"-","Kehadiran ananda"):stat(avg+"%","Rata-rata hadir")+stat(low.length,"Perlu perhatian (<75%)"))+'</div>';
 if(!days.length){h+='<div class="card"><p class="mu">Belum ada data kehadiran pada bulan ini.</p></div>';return h}
 if(ch&&rows[0]){
  h+='<div class="card"><h3>'+esc(ch.name)+'</h3><div style="margin:10px 0">'+rows[0].seq.map(x=>'<span class="chipd"><b>'+x[0].slice(8)+'</b>'+badge(x[1])+'</span>').join("")+'</div><p class="mu">Hadir '+rows[0].c.Hadir+' • Terlambat '+rows[0].c.Terlambat+' • Izin '+rows[0].c.Izin+' • Sakit '+rows[0].c.Sakit+' • Dinas '+rows[0].c.Dinas+' • Alpa '+rows[0].c.Alpa+'</p></div>';
  return h;
 }
 h+='<div class="card"><h3>Rekap '+esc(monthName(ym))+' • '+esc(S.sp.schoolName)+'</h3><div class="tw"><table><thead><tr><th>Siswa</th><th>H</th><th>T</th><th>I</th><th>S</th><th>D</th><th>A</th><th style="min-width:130px">Kehadiran</th></tr></thead><tbody>'+
  rows.map(x=>'<tr><td><div class="row" style="flex-wrap:nowrap;gap:8px">'+av(x.s.name)+'<div><b>'+esc(x.s.name)+'</b><div class="mu" style="font-size:11px">'+esc(x.s.cls)+'</div></div></div></td><td>'+x.c.Hadir+'</td><td>'+x.c.Terlambat+'</td><td>'+x.c.Izin+'</td><td>'+x.c.Sakit+'</td><td>'+x.c.Dinas+'</td><td>'+x.c.Alpa+'</td><td><div class="row" style="flex-wrap:nowrap;gap:8px"><div class="pbar"><i style="width:'+x.p+'%;background:'+pcol(x.p)+'"></i></div><b style="font-size:12px">'+x.p+'%</b></div></td></tr>').join("")+
  '</tbody></table></div><p class="mu" style="margin-top:8px">H hadir • T terlambat • I izin • S sakit • D dinas/lomba • A alpa. Persentase menghitung hadir, terlambat, dan dinas sebagai kehadiran.</p></div>';
 return h;
}
X.csvB=function(){
 const {ym,rows}=calc();
 const r=[["NIS","Nama","Kelas","Hadir","Terlambat","Izin","Sakit","Dinas","Alpa","Hari tercatat","Persen hadir"]].concat(rows.map(x=>[x.s.nis,x.s.name,x.s.cls,x.c.Hadir,x.c.Terlambat,x.c.Izin,x.c.Sakit,x.c.Dinas,x.c.Alpa,x.tot,x.p+"%"]));
 dl("rekap-bulanan-"+ym+".csv","﻿"+r.map(a=>a.map(csvCell).join(",")).join("\n"),"text/csv;charset=utf-8");toast("CSV rekap "+monthName(ym)+" diunduh.");
};
X.printM=function(){document.body.classList.remove("pc");document.body.classList.add("pm");setTimeout(()=>window.print(),150)};
window.addEventListener("afterprint",()=>document.body.classList.remove("pm","pc"));
X.share=function(){
 const a=scoped(),c=k=>a.filter(s=>s.status===k).length,bl=a.filter(s=>!s.status);
 const txt="*Rekap Kehadiran "+S.sp.schoolName+"*\nKelas: "+(S.currentUser.className||"Semua")+"\n"+fmtLong()+"\n\nHadir: "+c("Hadir")+"\nTerlambat: "+c("Terlambat")+"\nIzin: "+c("Izin")+"\nSakit: "+c("Sakit")+"\nDinas/Lomba: "+c("Dinas")+"\nAlpa: "+c("Alpa")+(bl.length?"\nBelum tercatat: "+bl.map(s=>s.name).join(", "):"")+"\n\nDikirim lewat "+S.sp.appName;
 window.open("https://wa.me/?text="+encodeURIComponent(txt),"_blank");
};

/* Guru: daftar belum hadir */
function viewBelum(){
 const a=scoped(),bl=a.filter(s=>!s.status);
 let h=hero("Siswa belum hadir","Siswa yang belum tercatat hari ini. Tandai langsung atau tanyakan ke orang tua lewat WhatsApp.");
 h+='<div class="g4">'+stat(bl.length,"Belum tercatat")+stat(a.filter(s=>isP(s.status)).length,"Sudah hadir")+stat(a.length,"Total siswa")+stat(cut(),"Batas terlambat")+'</div>';
 h+='<div class="card"><div class="row" style="margin-bottom:8px"><button class="bp sm" onclick="X.askAll()">Tanya semua orang tua</button><button class="bs sm" onclick="X.alpaAll()">Tandai semua Alpa</button><button class="bs sm" onclick="X.share()">Bagikan ringkasan ke WA</button></div>';
 h+=bl.length?bl.map(s=>'<div style="padding:10px 0;border-bottom:1px solid var(--bd)"><div class="row" style="flex-wrap:nowrap;gap:8px;margin-bottom:8px">'+av(s.name)+'<div><b>'+esc(s.name)+'</b><div class="mu" style="font-size:12px">NIS '+s.nis+' • '+esc(s.cls)+'</div></div></div><div class="row"><button class="bs sm" onclick="X.quick(\''+s.nis+'\',\'Hadir\')">Hadir</button><button class="bs sm" onclick="X.quick(\''+s.nis+'\',\'Izin\')">Izin</button><button class="bs sm" onclick="X.quick(\''+s.nis+'\',\'Sakit\')">Sakit</button><button class="bs sm" onclick="X.quick(\''+s.nis+'\',\'Alpa\')">Alpa</button><button class="bp sm" onclick="X.ask(\''+s.nis+'\')">Tanya ortu</button></div></div>').join(""):'<p class="mu">Semua siswa sudah tercatat. Kerja bagus!</p>';
 return h+'</div>';
}
X.quick=function(n,st){
 const s=S.students.find(x=>x.nis===n);if(!s)return;const o=s.status;
 s.status=st;s.time=now();s.note=st+" (ditandai guru)";s.src="guru";
 S.audit.unshift({time:stamp(),actor:S.currentUser.name,target:s.name+" ("+n+")",o:o||"Belum ada data",n:st,reason:"Ditandai dari daftar belum hadir"});
 pushWA(s,"Pembaruan guru",s.note);save();main();toast(s.name+" ditandai "+st+". Pesan WA masuk antrean.");
};
X.alpaAll=function(){
 const bl=scoped().filter(s=>!s.status);if(!bl.length){toast("Tidak ada siswa yang belum tercatat.");return}
 if(!confirm("Tandai "+bl.length+" siswa yang belum tercatat sebagai Alpa?"))return;
 bl.forEach(s=>{s.status="Alpa";s.time=now();s.note="Alpa (ditandai guru)";s.src="guru";S.audit.unshift({time:stamp(),actor:S.currentUser.name,target:s.name+" ("+s.nis+")",o:"Belum ada data",n:"Alpa",reason:"Tandai semua belum hadir sebagai alpa"});pushWA(s,"Pembaruan guru",s.note)});
 save();main();toast(bl.length+" siswa ditandai Alpa.");
};
X.ask=function(n){
 const s=S.students.find(x=>x.nis===n);if(!s)return;
 const w={time:now(),name:s.name,phone:s.wa,msg:tplFill(s,"belum"),sent:false};S.wa.unshift(w);save();openWA(w);main();
};
X.askAll=function(){
 const bl=scoped().filter(s=>!s.status);if(!bl.length){toast("Tidak ada siswa yang belum tercatat.");return}
 bl.forEach(s=>{const msg=tplFill(s,"belum");if(!S.wa.some(w=>w.sent===false&&w.name===s.name&&w.msg===msg))S.wa.unshift({time:now(),name:s.name,phone:s.wa,msg,sent:false})});
 save();if(gwOK())sendAllGW();else openAllTabs();
};

/* Admin: cetak kartu */
function viewCetak(){
 const cl=[...new Set(act().map(s=>s.cls))],sel=window._cc||"",n=act().filter(s=>!sel||s.cls===sel).length;
 return hero("Cetak kartu pelajar","Satu lembar A4 memuat 8 kartu QR. Cetak, potong, lalu laminating sebelum dibagikan ke siswa.")+'<div class="card"><div class="row"><select onchange="window._cc=this.value;main()"><option value="">Semua kelas</option>'+cl.map(c=>'<option '+(sel===c?"selected":"")+'>'+esc(c)+'</option>').join("")+'</select><button class="bp" onclick="X.printCards()">Cetak '+n+' kartu</button></div><p class="mu" style="margin-top:10px">Di dialog cetak, pilih "Simpan sebagai PDF" jika ingin berkas digital. Kartu yang dicetak otomatis ditandai sudah dibuat.</p></div>';
}
X.printCards=function(){
 if(S.currentUser.role!=="admin")return;
 const sel=window._cc||"",list=act().filter(s=>!sel||s.cls===sel);
 if(!list.length){toast("Belum ada siswa untuk dicetak.");return}
 list.forEach(s=>s.qr=true);save();
 let pa=$("printArea");if(!pa){pa=document.createElement("div");pa.id="printArea";document.body.appendChild(pa)}
 pa.innerHTML=list.map(s=>'<div class="pc2"><div class="pch">'+esc(S.sp.schoolName)+'<div style="font-weight:600;font-size:10px;opacity:.9">Kartu Pelajar Digital • TA '+esc(S.sp.year)+'</div></div><div class="pcb"><div class="pq" data-q="'+esc(s.qrCode||s.nis)+'"></div><b>'+esc(s.name)+'</b><small>NIS '+esc(s.nis)+' • Kelas '+esc(s.cls)+'</small>'+(principalName()?'<small style="display:block;margin-top:4px">Kepala Sekolah: '+esc(principalName())+'</small>':'')+'</div></div>').join("");
 pa.querySelectorAll("[data-q]").forEach(e=>{try{new QRCode(e,{text:"SMPN10MT|"+e.dataset.q,width:128,height:128})}catch(x){e.textContent="QR "+e.dataset.q}});
 document.body.classList.remove("pm");document.body.classList.add("pc");setTimeout(()=>window.print(),500);
};

/* ---------- main & siswa ---------- */
const _main=main;
main=function(){
 const r=S.currentUser.role;
 if((r==="siswa"||r==="ortu")&&tab!=="pengaturan"&&!act().length){$("main").innerHTML='<div class="card"><p class="mu">Belum ada data siswa. Hubungi administrator.</p></div>';return}
 if(tab==="bulanan"){document.body.setAttribute("data-page","bulanan");$("main").innerHTML=viewBulanan();return}
 if(tab==="cetak"&&r==="admin"){document.body.setAttribute("data-page","cetak");$("main").innerHTML=viewCetak();return}
 if(tab==="belum"&&r==="guru"){document.body.setAttribute("data-page","belum");$("main").innerHTML=viewBelum();return}
 _main();
 if(tab==="pengaturan")extraSettings();
};
function badgeData(nis){
 const dates=Object.keys(S.hist||{}).sort(),ym=today().slice(0,7);let streak=0;
 for(let i=dates.length-1;i>=0;i--){const st=stOf(S.hist[dates[i]][nis]);if(!st&&dates[i]===S.day)continue;if(st==="Hadir")streak++;else break}
 const c={Hadir:0,Terlambat:0,Izin:0,Sakit:0,Dinas:0,Alpa:0};let tot=0;
 dates.filter(d=>d.startsWith(ym)).forEach(d=>{const st=stOf(S.hist[d][nis]);if(!st&&d===S.day)return;tot++;if(st&&c[st]!=null)c[st]++});
 const p=tot?Math.round((c.Hadir+c.Terlambat+c.Dinas)/tot*100):0;
 return{streak,c,tot,p};
}
const _siswaView=siswaView;
siswaView=function(){
 let h=_siswaView();const me=act().find(s=>s.nis===S.currentUser.nis)||act()[0];if(!me)return h;
 const b=badgeData(me.nis),c=b.c;
 h=h.replace(/<div class="g4">(?:<div class="card stat">.*?<\/div>){4}<\/div>/,'<div class="g4">'+stat(c.Hadir,"Hadir tepat waktu (bulan ini)")+stat(c.Terlambat,"Terlambat")+stat(c.Izin+c.Sakit,"Izin / sakit")+stat(c.Dinas,"Dinas / lomba")+'</div>');
 const L=[
  ["🔥","Rajin","3 hari tepat waktu berturut-turut",b.streak>=3],
  ["🚀","Konsisten","7 hari tepat waktu berturut-turut",b.streak>=7],
  ["🏆","Juara Disiplin","10 hari tepat waktu berturut-turut",b.streak>=10],
  ["⭐","Bintang Kehadiran","Kehadiran bulan ini 95% atau lebih",b.tot>=3&&b.p>=95],
  ["⏰","Tepat Waktu","Tidak terlambat bulan ini",b.tot>=3&&c.Terlambat===0],
  ["🎯","Tanpa Alpa","Tidak ada alpa bulan ini",b.tot>=3&&c.Alpa===0]
 ];
 return h+'<div class="card" style="margin-top:16px"><h3>Semangat hadir</h3><div class="streak">🔥 '+b.streak+' hari</div><p class="mu">Hadir tepat waktu berturut-turut. Kehadiran bulan ini: <b>'+b.p+'%</b></p><div class="bdgs">'+L.map(x=>'<div class="bdg'+(x[3]?"":" off")+'"><b>'+x[0]+'</b><span>'+x[1]+'</span><small>'+x[2]+'</small></div>').join("")+'</div></div>';
};

/* ---------- Pengaturan tambahan ---------- */
function extraSettings(){
 const g=$("main").firstElementChild;if(!g)return;const r=S.currentUser.role;let h="";
 h+='<div class="card"><h3 style="margin-bottom:10px">Pasang di HP</h3><p class="mu" style="margin-bottom:10px">'+(standalone()?"Aplikasi sudah terpasang dan berjalan sebagai aplikasi sendiri.":"Pasang agar muncul di layar utama seperti aplikasi biasa, tanpa toko aplikasi, dan tetap bisa dibuka saat sinyal lemah.")+'</p>'+(standalone()?"":'<button class="bp" onclick="X.openPasang()">Lihat cara memasang</button> ')+'<a class="bs" style="display:inline-flex;align-items:center;padding:8px 14px;border-radius:10px;text-decoration:none;min-height:44px" href="panduan-instal.html" target="_blank" rel="noopener">Panduan bergambar</a></div>';
 h+='<div class="card"><h3 style="margin-bottom:10px">Ganti sandi saya</h3><form onsubmit="X.pw(event)" style="display:flex;flex-direction:column;gap:10px"><input id="pw0" type="password" placeholder="Sandi sekarang" autocomplete="current-password" required><input id="pw1" type="password" placeholder="Sandi baru (minimal 6 karakter)" autocomplete="new-password" required><input id="pw2" type="password" placeholder="Ulangi sandi baru" autocomplete="new-password" required><button class="bp">Simpan sandi</button></form></div>';
 if(r==="petugas"||r==="admin")h+='<div class="card"><h3 style="margin-bottom:10px">Pemindai</h3><label class="row" style="flex-wrap:nowrap"><input type="checkbox" style="width:auto" '+(S.set.sound===false?"":"checked")+' onchange="S.set.sound=this.checked;save();if(this.checked)X.beepTest()"> Bunyi dan getar saat scan berhasil</label></div>';
 if(r==="admin"){
  const lb=S.set.lastBackup?new Date(S.set.lastBackup).toLocaleString("id-ID",{timeZone:TZ}):"belum pernah";
  h+='<div class="card"><h3 style="margin-bottom:10px">Aturan jam masuk</h3><label>Siswa yang scan lewat jam ini dicatat Terlambat<input type="time" value="'+cut()+'" onchange="X.setCut(this.value)"></label></div>';
  h+='<div class="card"><h3 style="margin-bottom:10px">Cadangan & pemulihan data</h3><p class="mu" style="margin-bottom:10px">Semua data tersimpan di perangkat ini. Unduh cadangan secara berkala, atau untuk memindahkan data ke HP lain. Terakhir dicadangkan: <b>'+lb+'</b>. File berisi sandi pengguna, simpan dengan aman.</p><div class="row"><button class="bp" onclick="X.backup()">Unduh cadangan</button><label class="bs" style="display:inline-flex;align-items:center;padding:8px 14px;border-radius:10px;cursor:pointer;min-height:44px">Pulihkan dari file<input type="file" accept=".json,application/json" style="display:none" onchange="X.restore(event)"></label></div></div>';
  h+='<div class="card" style="border-color:var(--er)"><h3 style="margin-bottom:10px;color:var(--er)">Mulai data sekolah</h3><p class="mu" style="margin-bottom:10px">Menghapus semua data contoh (siswa, akun contoh, pesan, laporan, riwayat) dan mematikan tombol akses cepat. Hanya akun administrator Anda yang tersisa. Unduh cadangan dulu bila perlu.</p><button class="bs" style="color:var(--er)" onclick="X.startSchool()">Hapus data contoh dan mulai</button></div>';
 }
 g.insertAdjacentHTML("beforeend",h);
}
X.beepTest=()=>beep(true);
X.setCut=function(v){if(!/^\d{2}:\d{2}$/.test(v))return;S.set.cutoff=v;save();toast("Batas terlambat diatur ke "+v+" WIT.")};
X.pw=function(e){
 e.preventDefault();const u=S.users.find(x=>x.code===S.currentUser.code);
 if($("pw0").value!==u.pass){toast("Sandi sekarang tidak cocok.");return}
 if($("pw1").value.length<6){toast("Sandi baru minimal 6 karakter.");return}
 if($("pw1").value!==$("pw2").value){toast("Ulangi sandi baru dengan sama persis.");return}
 u.pass=$("pw1").value;save();e.target.reset();toast("Sandi berhasil diganti.");
};
X.backup=function(){
 const o=JSON.parse(JSON.stringify(S));delete o.currentUser;if(o.set)delete o.set.gw;
 S.set.lastBackup=Date.now();o.set.lastBackup=S.set.lastBackup;
 dl("cadangan-absensi-"+today()+".json",JSON.stringify({app:"absensi-qr-smpn10",ver:VER,saved:new Date().toISOString(),data:o}),"application/json");
 save();main();toast("Cadangan diunduh. Simpan file di tempat aman.");
};
X.restore=function(ev){
 const f=ev.target.files[0];if(!f)return;const rd=new FileReader();
 rd.onload=()=>{try{
  const j=JSON.parse(rd.result),d=j.data||j;
  if(!Array.isArray(d.users)||!Array.isArray(d.students))throw new Error("format");
  if(!confirm("Pulihkan data dari file ini? Seluruh data di perangkat ini akan diganti."))return;
  const code=S.currentUser.code,gw=S.set.gw,nS=Object.assign(structuredClone(D),d);
  nS.set=Object.assign({},D.set,d.set||{});if(gw)nS.set.gw=gw;nS.sp=Object.assign({},D.sp,d.sp||{});
  nS.currentUser=nS.users.find(u=>u.code===code&&u.active)||null;S=nS;save();
  if(!S.currentUser){logout();toast("Data dipulihkan. Silakan masuk lagi.");return}
  render();toast("Data berhasil dipulihkan.");
 }catch(e){toast("File cadangan tidak valid.")}};
 rd.readAsText(f);ev.target.value="";
};
X.startSchool=function(){
 if(S.currentUser.role!=="admin")return;
 if(!confirm("Semua data contoh akan dihapus permanen. Lanjutkan?"))return;
 if(prompt('Ketik MULAI (huruf besar) untuk memastikan:')!=="MULAI"){toast("Dibatalkan.");return}
 const pw=prompt("Buat kata sandi baru untuk akun administrator (minimal 6 karakter):");
 if(!pw||pw.trim().length<6){toast("Sandi minimal 6 karakter. Dibatalkan.");return}
 const adm=S.users.find(u=>u.code===S.currentUser.code);adm.pass=pw.trim();
 S.users=[adm];S.students=[];S.scans=[];S.wa=[];S.queue=[];S.reports=[];S.audit=[];S.hist={};S.trend=[0,0,0,0,0,0];S.set.demo=false;S.day=today();
 save();tab="ringkasan";render();toast("Data contoh dihapus. Mulai dengan menambah siswa dan guru.");
};

/* ---------- Pasang ke layar utama (PWA) ---------- */
let dp=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();dp=e});
window.addEventListener("appinstalled",()=>{dp=null;toast("Aplikasi terpasang di layar utama.");const b=$("instBtn");if(b)b.remove();const l=$("instLogin");if(l)l.remove()});
document.body.insertAdjacentHTML("beforeend",'<div id="pasang" class="mb"><div class="mx"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Pasang di HP</h2><button class="bs sm" onclick="closeM(\'pasang\')">Tutup</button></div><div id="pasangBody"></div></div></div><div id="updBar" role="status"><span>Versi baru siap dipakai.</span><button class="bp sm" id="updBtn">Muat ulang</button></div>');
$("pasang").addEventListener("click",e=>{if(e.target===$("pasang"))closeM("pasang")});
const stepsA=["Buka alamat aplikasi di <b>Chrome</b>.","Ketuk tombol menu <b>⋮</b> di pojok kanan atas.","Pilih <b>Instal aplikasi</b> (di sebagian HP tertulis <b>Tambahkan ke layar utama</b>).","Ketuk <b>Instal</b> pada kotak yang muncul.","Buka aplikasi dari ikon <b>Absensi QR</b> di layar utama."];
const stepsI=["Buka alamat aplikasi di <b>Safari</b> (bukan Chrome).","Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) di bagian bawah layar.","Gulir, lalu pilih <b>Tambah ke Layar Utama</b>.","Ketuk <b>Tambah</b> di pojok kanan atas.","Buka aplikasi dari ikon <b>Absensi QR</b> di layar utama."];
const olist=a=>a.map((t,i)=>'<div class="stp"><i>'+(i+1)+'</i><div>'+t+'</div></div>').join("");
X.openPasang=function(){
 const ios=isIOS();
 $("pasangBody").innerHTML=(dp?'<button class="bp" style="width:100%;margin-bottom:12px" onclick="X.install()">Pasang sekarang</button>':'')+
  '<div class="card" style="margin-bottom:10px"><b>'+(ios?"iPhone / iPad (Safari)":"HP Android (Chrome)")+'</b>'+olist(ios?stepsI:stepsA)+'</div>'+
  '<details class="card" style="margin-bottom:10px"><summary><b>'+(ios?"HP Android (Chrome)":"iPhone / iPad (Safari)")+'</b></summary>'+olist(ios?stepsA:stepsI)+'</details>'+
  '<a class="bp" style="display:flex;align-items:center;justify-content:center;text-decoration:none;padding:10px 18px;border-radius:10px" href="panduan-instal.html" target="_blank" rel="noopener">Buka panduan bergambar</a>'+
  '<p class="mu" style="margin-top:10px">Kamera pemindai hanya bisa dipakai bila alamat aplikasi diawali https://.</p>';
 openM("pasang");
};
X.install=async function(){
 if(!dp){X.openPasang();return}
 dp.prompt();try{const c=await dp.userChoice;if(c.outcome==="accepted")closeM("pasang")}catch(e){}dp=null;
};
(function(){
 if(!standalone()){
  const row=document.querySelectorAll("header.top .row")[1];
  if(row){const b=document.createElement("button");b.id="instBtn";b.className="bs sm";b.textContent="📲 Pasang";b.onclick=()=>dp?X.install():X.openPasang();row.insertBefore(b,row.firstChild)}
  $("quickWrap").insertAdjacentHTML("afterend",'<div id="instLogin" style="margin-top:14px;text-align:center"><button type="button" class="bs sm" style="background:rgba(255,255,255,.2);color:#fff;border-color:rgba(255,255,255,.6)" onclick="X.openPasang()">📲 Pasang di layar utama HP</button></div>');
 }
})();

/* ---------- Service worker & pembaruan ---------- */
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
 let wanted=false;
 navigator.serviceWorker.register("sw.js").then(reg=>{
  const offer=w=>{$("updBar").classList.add("show");$("updBtn").onclick=()=>{wanted=true;w.postMessage({type:"SKIP_WAITING"})}};
  if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
  reg.addEventListener("updatefound",()=>{const w=reg.installing;if(w)w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)offer(w)})});
  setInterval(()=>reg.update().catch(()=>{}),3600000);
 }).catch(()=>{});
 navigator.serviceWorker.addEventListener("controllerchange",()=>{if(wanted)location.reload()});
}

/* ---------- Koneksi nyata, kunci login, pengingat ---------- */
function netSync(on){
 S.set.conn=on?"online":"offline";
 if(on&&S.queue.length){const q=S.queue.slice();S.queue=[];q.forEach(x=>{S.scans.unshift({...x,synced:true});applyScan(x.nis,x.type,x.time,true)});toast(q.length+" data offline berhasil disinkronkan.")}
 save();if(S.currentUser)render();
}
window.addEventListener("online",()=>netSync(true));
window.addEventListener("offline",()=>netSync(false));
$("conn").title="Status koneksi. Ketuk untuk simulasi.";
let fails=0,lockUntil=0,reminded=false,deep=false;
const _login=login;
login=function(c,p){
 const t=Date.now();if(t<lockUntil){toast("Terlalu banyak percobaan. Coba lagi dalam "+Math.ceil((lockUntil-t)/1000)+" detik.");return}
 _login(c,p);
 if(S.currentUser){fails=0;reminded=false}
 else{fails++;if(fails>=5){lockUntil=Date.now()+60000;fails=0;toast("Terlalu banyak percobaan salah. Login dikunci 60 detik.")}}
};
function remind(){
 const u=S.currentUser;if(!u||u.role!=="admin")return;
 if(S.set.demo===false&&u.pass==="admin123"){toast("Sandi bawaan masih dipakai. Ganti di Pengaturan.");return}
 const lb=S.set.lastBackup;
 if(S.set.demo===false&&(!lb||Date.now()-lb>7*864e5))toast("Sudah lebih dari 7 hari tanpa cadangan. Unduh di Pengaturan.");
}
const _render=render;
render=function(){
 _render();
 if(!S.currentUser)return;
 if(!deep){deep=true;const p=new URLSearchParams(location.search).get("tab");if(p&&p!==tab&&tabs(S.currentUser.role).some(t=>t.id===p)){tab=p;_render()}}
 if(!reminded){reminded=true;setTimeout(remind,1200)}
};
const _brand=brand;
brand=function(){_brand();if(!S.sp.logo){const t='<img src="logo-sekolah.png" alt="Logo SMPN 10 Maluku Tengah" style="object-fit:contain;padding:2px">';["lLogo","hLogo"].forEach(i=>{const el=$(i);if(el&&el.querySelector("img")==null){el.innerHTML=t;el.style.background="#fff"}})}else["lLogo","hLogo"].forEach(i=>{const el=$(i);if(el)el.style.background=""});const f=$("foot");if(f&&f.textContent.indexOf("v"+VER)<0)f.textContent+=" • v"+VER+" Final"};
setInterval(()=>{if(S.day&&S.day!==today()){save();if(S.currentUser)render();if(X.rolled){X.rolled=false;toast("Hari baru: "+fmtLong()+". Kehadiran direset.")}}},60000);

/* ---------- Mulai ---------- */
if(!navigator.onLine)S.set.conn="offline";
rollDay();seedHist();snap();save();
if(X.rolled){X.rolled=false;setTimeout(()=>toast("Hari baru: "+fmtLong()+". Kehadiran direset."),600)}
if(S.currentUser)render();
})();
