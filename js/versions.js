/* Baca daftar versi dari tabel tpl_versions. Bila gagal atau kosong, HTML statis (v10.2) tetap tampil apa adanya. */
(function(){
var C=window.TPL_CONFIG,SLUG="gwm-majalah",en=/^en/i.test(document.documentElement.lang||"");
var url=C.SUPABASE_URL+"/rest/v1/tpl_versions?select=version,release_date,changelog,file_path,is_latest&slug=eq."+SLUG;
function el(tag,text,cls){var e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function date(d){return new Date(d+"T00:00:00").toLocaleDateString(en?"en-GB":"id-ID",{day:"numeric",month:"long",year:"numeric"})}
function items(t){var u=el("ul");String(t||"").split("\n").forEach(function(x){x=x.replace(/^\s*[-*]\s*/,"").trim();if(x)u.appendChild(el("li",x))});return u}
function button(v,label){var b=el("button",label,"tpl-btn tpl-btn-pri");b.type="button";b.setAttribute("data-dl","");b.dataset.slug=SLUG;b.dataset.ver=v;return b}
function render(rows){
  rows.sort(function(a,b){return String(b.release_date).localeCompare(a.release_date)||b.version.localeCompare(a.version,undefined,{numeric:true})});
  var top=rows.filter(function(r){return r.is_latest})[0]||rows[0];
  var line=(en?"Version ":"Versi ")+top.version+(en?" · XML file · released ":" · berkas XML · dirilis ")+date(top.release_date);
  document.querySelectorAll(".tpl-card .tpl-meta").forEach(function(p){var c=p.closest(".tpl-card"),own=c&&c.getAttribute("data-product");if(own&&own!==SLUG)return;p.textContent="v"+top.version+" · "+date(top.release_date)});
  document.querySelectorAll("[data-dl]").forEach(function(b){if(b.dataset.slug&&b.dataset.slug!==SLUG)return;b.dataset.ver=top.version});
  var note=document.getElementById("dlnote");
  if(note&&note.nextElementSibling)note.nextElementSibling.textContent=line;
  var chg=document.querySelector(".tpl-chg");
  if(chg){var list=el("ul");rows.forEach(function(r){var li=el("li");li.appendChild(el("b",r.version));li.appendChild(items(r.changelog));list.appendChild(li)});chg.querySelector("ul").replaceWith(list)}
  var first=document.querySelector(".tpl-ver");
  if(first){
    var box=first.parentNode,have={};
    var nodes=rows.map(function(r){have["v"+r.version.replace(/\./g,"-")]=1;
      var s=el("section","","tpl-ver"),h=el("h2","v"+r.version+" ");s.id="v"+r.version.replace(/\./g,"-");
      h.appendChild(el("small",date(r.release_date)));s.appendChild(h);s.appendChild(items(r.changelog));
      var p=el("p","","tpl-cta");p.appendChild(button(r.version,(en?"Download v":"Unduh v")+r.version));s.appendChild(p);return s});
    /* riwayat arsip lama (10.1, 10) yang tidak ada di tabel tetap ditampilkan */
    box.querySelectorAll(".tpl-ver").forEach(function(s){if(!have[s.id]&&!s.querySelector("[data-dl]"))nodes.push(s);s.remove()});
    nodes.forEach(function(n){box.appendChild(n)});
  }
}
function start(){
  var ctl=window.AbortController?new AbortController():null;
  if(ctl)setTimeout(function(){ctl.abort()},5000);
  return fetch(url,{headers:{apikey:C.SUPABASE_ANON_KEY},signal:ctl?ctl.signal:undefined})
    .then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
    .then(function(rows){if(rows.length)render(rows)}).catch(function(e){console.warn("tpl_versions:",e)});
}
window.TPL_READY=new Promise(function(done){
  function go(){start().then(done,done)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
});
})();
