/* Tombol "Simpan PDF" di halaman rekap: memakai dialog cetak, pilih "Simpan sebagai PDF". */
(function(){
const HAL={kepsek:["dash","kguru","rekapkls","uasabs","bulanan"],guru:["hadir","nilai","uas","bulanan"],wali:["walidash","wsiswa","wcatat","uasabs","lapor"],siswa:["rekapsiswa"],ortu:["bulanan"],admin:["ringkasan","audit"]};
const css=document.createElement("style");
css.textContent='#pdfArea{display:none}@media print{body.pp{background:#fff!important}body.pp>*:not(#pdfArea){display:none!important}body.pp::before,body.pp::after{display:none!important}body.pp #pdfArea{display:block!important;visibility:visible!important;position:static!important;color:#000;font:11px/1.45 sans-serif}body.pp #pdfArea *{visibility:visible!important;color:#000!important;background:transparent!important;box-shadow:none!important;text-shadow:none!important;animation:none!important}#pdfArea table{width:100%;border-collapse:collapse;margin:6px 0}#pdfArea th,#pdfArea td{border:1px solid #666;padding:3px 5px;text-align:left}#pdfArea .tw{overflow:visible!important}#pdfArea .card{border:0!important;padding:0!important;margin:0 0 12px!important}#pdfArea tr{break-inside:avoid}#pdfArea h1{font-size:15px;margin:0}#pdfArea h2,#pdfArea h3{font-size:13px;margin:8px 0 4px}@page{margin:14mm}}';
document.head.appendChild(css);
function cetak(){
 const m=document.getElementById("main"),c=m.cloneNode(true);
 const asli=m.querySelectorAll("input,select,textarea");
 c.querySelectorAll("input,select,textarea").forEach((e,i)=>{const o=asli[i];if(e.closest("table")){const v=o.type==="checkbox"?(o.checked?"✓":""):o.tagName==="SELECT"?(o.selectedOptions[0]||{}).textContent:o.value;e.replaceWith(document.createTextNode(v||""))}});
 c.querySelectorAll("form,button,input,select,textarea,label,svg,img,.hero,.pdf-btn,.av").forEach(e=>e.remove());
 c.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));
 c.querySelectorAll("table").forEach(t=>{const h=[...t.querySelectorAll("thead th")],i=h.findIndex(x=>x.textContent.trim()==="Aksi");if(i>=0)t.querySelectorAll("tr").forEach(r=>{if(r.children.length===h.length)r.children[i].remove()})});
 const u=S.currentUser,judul=(tabs(u.role).find(t=>t.id===tab)||{}).label||"Rekap";
 let a=document.getElementById("pdfArea");if(!a){a=document.createElement("div");a.id="pdfArea";document.body.appendChild(a)}
 a.innerHTML='<h1>'+esc(S.sp.schoolName)+'</h1><h2>'+esc(judul)+(u.role==="wali"?" • Kelas "+esc(u.className):"")+'</h2><p>Dicetak '+esc(new Date().toLocaleString("id-ID",{dateStyle:"long",timeStyle:"short",timeZone:TZ}))+' oleh '+esc(u.name)+'</p>'+c.innerHTML+'<div style="margin-top:28px;width:45%;margin-left:auto">Mengetahui,<br>Kepala Sekolah<br><br><br><br><b>'+esc(principalName()||"........................")+'</b></div>';
 document.body.classList.remove("pc","pm");document.body.classList.add("pp");
 setTimeout(()=>window.print(),100);
}
window.addEventListener("afterprint",()=>document.body.classList.remove("pp"));
window.Pdf={cetak};
const _main=main;
main=function(){
 document.body.classList.remove("pp");
 _main();
 const u=S.currentUser;if(!u||!(HAL[u.role]||[]).includes(tab))return;
 const m=document.getElementById("main");if(m.querySelector(".pdf-btn"))return;
 const b='<div class="pdf-btn" style="margin-bottom:14px"><button class="bp sm" onclick="Pdf.cetak()">Simpan PDF</button></div>',h=m.querySelector(".hero");
 if(h)h.insertAdjacentHTML("afterend",b);else m.insertAdjacentHTML("afterbegin",b);
};
if(S.currentUser)render();
})();
