/* Alat bersama halaman penjualan: format rupiah, pesan galat dua bahasa, akses produk/lisensi, dan
   pembaruan tombol Unduh -> Beli di halaman daftar/detail. Butuh supa.js (window.T) lebih dulu. */
(function(){
var T=window.T,sb=T.sb,en=T.en;
var S=window.S={sb:sb,en:en};
var TXT={
 id:{buy:"Beli",buyNow:"Beli sekarang",dl:"Unduh",dlFree:"Unduh Gratis",owned:"Lisensi aktif",soon:"Segera hadir",
  perks:["Lisensi seumur hidup","Pembaruan versi gratis","Pembayaran transfer bank / QRIS","Unduh langsung setelah dikonfirmasi"],
  e_login_required:"Masuk dulu untuk melanjutkan.",e_not_for_sale:"Template ini tidak dijual atau sudah tidak tersedia.",e_already_owned:"Anda sudah memiliki lisensi template ini.",
  e_coupon_invalid:"Kode kupon tidak ditemukan.",e_coupon_expired:"Kupon sudah kedaluwarsa.",e_coupon_used_up:"Kuota kupon sudah habis.",
  e_bad_request:"Data belum benar. Periksa isian Anda.",e_order_not_found:"Pesanan tidak ditemukan atau statusnya sudah berubah.",
  e_purchase_required:"Template ini berbayar. Beli dulu untuk mengunduh.",e_file_not_found:"Berkas belum tersedia. Hubungi kami bila terus begini.",e_order_refunded:"Pesanan ini sudah dikembalikan dananya.",
  e_generic:"Terjadi kesalahan. Coba lagi."},
 en:{buy:"Buy",buyNow:"Buy now",dl:"Download",dlFree:"Download Free",owned:"Licensed",soon:"Coming soon",
  perks:["Lifetime license","Free version updates","Bank transfer / QRIS payment","Download right after confirmation"],
  e_login_required:"Please log in to continue.",e_not_for_sale:"This template is not for sale or no longer available.",e_already_owned:"You already own a license for this template.",
  e_coupon_invalid:"Coupon code not found.",e_coupon_expired:"This coupon has expired.",e_coupon_used_up:"This coupon has been fully used.",
  e_bad_request:"Some details are not valid. Please check the form.",e_order_not_found:"Order not found or its status has changed.",
  e_purchase_required:"This template is paid. Buy it first to download.",e_file_not_found:"The file is not available yet. Contact us if this continues.",e_order_refunded:"This order has been refunded.",
  e_generic:"Something went wrong. Please try again."}
}[en?"en":"id"];
S.t=TXT;
S.pre=en?"/en/":"/";
S.esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
S.rp=function(n){return "Rp"+Number(n||0).toLocaleString("id-ID")};
S.date=function(t,time){if(!t)return"";var d=new Date(t);
  return d.toLocaleString(en?"en-GB":"id-ID",time?{timeZone:"Asia/Jakarta",day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"}:{timeZone:"Asia/Jakarta",day:"numeric",month:"long",year:"numeric"})+(time?" WIB":"")};
S.err=function(e){var m=String(e&&(e.message||e.error_description)||e||"");
  var k=/login_required|not_for_sale|already_owned|coupon_invalid|coupon_expired|coupon_used_up|bad_request|order_not_found|purchase_required|file_not_found|order_refunded/.exec(m);
  if(k)return TXT["e_"+k[0]];
  if(/failed to fetch|network/i.test(m))return en?"Connection problem. Check your internet and try again.":"Koneksi bermasalah. Periksa internet lalu coba lagi.";
  if(/jwt|expired|not authenticated/i.test(m))return en?"Session ended. Please log in again.":"Sesi berakhir. Silakan masuk kembali.";
  if(/storage|mime|size|payload/i.test(m))return en?"Upload failed. Use a JPG, PNG, WebP or PDF under 3 MB.":"Unggahan gagal. Pakai JPG, PNG, WebP atau PDF di bawah 3 MB.";
  return TXT.e_generic};
S.copy=function(text,btn){
  function ok(){if(!btn)return;var o=btn.textContent;btn.textContent=en?"Copied":"Tersalin";setTimeout(function(){btn.textContent=o},1400)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok,function(){fallback()});else fallback();
  function fallback(){var a=document.createElement("textarea");a.value=text;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();try{document.execCommand("copy");ok()}catch(e){}a.remove()}
};
document.addEventListener("click",function(e){var b=e.target.closest("[data-copy]");if(b){e.preventDefault();S.copy(b.dataset.copy,b)}});
S.q=T.q;
S.loginTo=function(next){location.href=T.loginUrl(next)};
/* produk publik (harga) */
var prodP=null;
S.products=function(){
  if(!prodP)prodP=sb.from("tpl_products").select("slug,name,tagline,price_idr,compare_price_idr,is_active").eq("is_active",true).then(function(r){return r.error?[]:(r.data||[])},function(){return[]});
  return prodP};
S.product=function(slug){return S.products().then(function(l){return l.filter(function(p){return p.slug===slug})[0]||null})};
/* slug -> true bila sesi ini punya lisensi aktif */
S.owned=function(){
  return T.session().then(function(s){if(!s)return{};
    return sb.from("tpl_licenses").select("slug").eq("status","active").eq("user_id",s.user.id).then(function(r){var o={};(r.data||[]).forEach(function(x){o[x.slug]=1});return o},function(){return{}})})};
S.latest=function(slug){
  return sb.from("tpl_versions").select("version").eq("slug",slug).order("release_date",{ascending:false}).limit(5).then(function(r){
    var v=(r.data||[]).slice().sort(function(a,b){return b.version.localeCompare(a.version,undefined,{numeric:true})})[0];return v?v.version:null},function(){return null})};
S.buyUrl=function(slug){return "/checkout.html?slug="+encodeURIComponent(slug)};

/* Tombol di daftar/detail: produk berbayar yang belum dimiliki -> tombol Beli */
function enhanceButtons(){
  var btns=[].slice.call(document.querySelectorAll("[data-dl][data-slug]"));if(!btns.length)return;
  Promise.all([S.products(),S.owned()]).then(function(r){
    var prods={};r[0].forEach(function(p){prods[p.slug]=p});
    btns.forEach(function(b){var p=prods[b.dataset.slug];if(!p||!(p.price_idr>0))return;
      if(r[1][p.slug]){if(/gratis|free/i.test(b.textContent))b.textContent=TXT.dl;return}
      var a=document.createElement("a");a.className=b.className;a.href=S.buyUrl(p.slug);a.textContent=TXT.buy+" "+S.rp(p.price_idr);b.replaceWith(a)});
    [].forEach.call(document.querySelectorAll(".tpl-card .tpl-meta"),function(m){
      var c=m.closest(".tpl-card"),btn=c&&c.querySelector("[data-slug],a[href*='beli.html']");var slug=btn&&(btn.dataset.slug||(/slug=([a-z0-9-]+)/.exec(btn.href)||[])[1]);
      var p=slug&&prods[slug];if(p&&p.price_idr>0&&!/Rp\d/.test(m.textContent))m.textContent=m.textContent+" · "+S.rp(p.price_idr);
      if(p&&c.hasAttribute("data-product"))S.latest(slug).then(function(v){if(v)m.textContent=m.textContent.replace(/^v[\d.]+/,"v"+v)})});
  })}
/* Kotak beli untuk halaman detail produk berbayar: <div data-buybox="slug"></div> */
function buyboxes(){
  [].forEach.call(document.querySelectorAll("[data-buybox]"),function(el){
    var slug=el.dataset.buybox;
    Promise.all([S.product(slug),S.owned()]).then(function(r){var p=r[0];
      if(!p){el.innerHTML='<div class="buybox"><p class="bb-soon">'+TXT.soon+'</p></div>';return}
      var free=!(p.price_idr>0),own=!!r[1][slug],h='<div class="buybox">';
      if(!free)h+='<div class="bb-price">'+(p.compare_price_idr>p.price_idr?'<s>'+S.rp(p.compare_price_idr)+'</s>':'')+'<b>'+S.rp(p.price_idr)+'</b></div>';
      else h+='<div class="bb-price"><b>'+(en?"Free":"Gratis")+'</b></div>';
      if(!free)h+='<ul class="bb-perks">'+TXT.perks.map(function(x){return'<li>'+x+'</li>'}).join("")+'</ul>';
      if(free||own)h+='<button class="tpl-btn tpl-btn-pri cta-full" type="button" data-dl data-slug="'+S.esc(slug)+'" data-ver="">'+(free?TXT.dlFree:TXT.dl)+'</button>'+(own?'<p class="bb-note">'+TXT.owned+' · <a href="'+S.pre+'akun.html">'+(en?"My purchases":"Pembelian saya")+'</a></p>':'');
      else h+='<a class="tpl-btn tpl-btn-pri cta-full" href="'+S.buyUrl(slug)+'">'+TXT.buyNow+'</a><p class="bb-note">'+(en?"Log in is required at checkout.":"Perlu masuk akun saat checkout.")+'</p>';
      el.innerHTML=h+'</div>';
      if(free||own)S.latest(slug).then(function(v){var b=el.querySelector("[data-dl]");if(b&&v)b.dataset.ver=v;else if(b)b.disabled=true})
    })})}
function boot(){var rev=function(){setTimeout(function(){window.gwmReveal&&window.gwmReveal("shop")},30)};
  (window.TPL_READY||Promise.resolve()).then(function(){enhanceButtons();buyboxes();return Promise.all([S.products(),S.owned()])}).then(rev,rev)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
