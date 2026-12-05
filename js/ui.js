/* Menu HP, tombol tema, dan pencarian halaman (gaya docs). Tidak menyentuh login/unduhan. */
(function(){
var d=document,r=d.documentElement,$=function(i){return d.getElementById(i)},en=/^en/.test(r.lang),b=en?"/en/":"/";
$("menuBtn").onclick=function(){this.setAttribute("aria-expanded",d.body.classList.toggle("nav-open"))};
d.addEventListener("click",function(e){if(!e.target.closest(".nav,#menuBtn"))d.body.classList.remove("nav-open")});
$("themeBtn").onclick=function(){var t=r.getAttribute("data-theme")==="dark"?"light":"dark";r.setAttribute("data-theme",t);try{localStorage.setItem("gwm-theme",t)}catch(e){}};
var P=[[b,en?"All templates":"Semua template","template blogger gratis free unduh download"],[b+"gwm-majalah.html","GWM Magazine","majalah magazine detail demo pasang install fitur"],[b+"akun.html",en?"My purchases":"Pembelian saya","license lisensi pesanan order akun account beli buy invoice"],[b+"cara-pasang.html",en?"How to install":"Cara pasang","cara pasang install tutorial panduan kunci lisensi blogger pulihkan restore install tutorial guide how to license key blogger restore"],[b+"lisensi.html",en?"License & refunds":"Lisensi & refund","refund syarat terms lisensi license"],[b+"patch.html",en?"Patch notes":"Versi lama dan patch notes","versi version changelog update"]];
var dlg=$("sd"),q=$("sq"),out=$("sres");
function draw(){var k=q.value.trim().toLowerCase(),h=P.filter(function(p){return(p[1]+" "+p[2]).toLowerCase().indexOf(k)>-1});
  out.innerHTML=h.length?h.map(function(p){return'<a href="'+p[0]+'"><b>'+p[1]+'</b></a>'}).join(""):'<div class="sp-none">'+(en?"No match. Try another word.":"Tidak ketemu. Coba kata lain.")+'</div>'}
function open(){q.value="";draw();dlg.showModal();q.focus()}
[].forEach.call(d.querySelectorAll("[data-search]"),function(x){x.onclick=open});
q.oninput=draw;
q.onkeydown=function(e){var a=out.querySelector("a");if(e.key==="Enter"&&a)location.href=a.href};
dlg.onclick=function(e){if(e.target===dlg)dlg.close()};
d.addEventListener("keydown",function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(!dlg.open)open()}});
})();
