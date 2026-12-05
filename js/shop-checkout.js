/* Checkout Fitur 2: /checkout.html?slug=...  -> RPC tpl_trx_create (wajib login). Butuh supa.js, shop.js. */
(function(){
var S=window.S,T=window.T,sb=S.sb,e=S.esc,$=function(i){return document.getElementById(i)};
var ERR={login_required:"Masuk dulu untuk melanjutkan.",not_for_sale:"Template ini tidak dijual atau sudah tidak tersedia.",already_owned:"Anda sudah memiliki lisensi template ini.",
 bad_request:"Data belum benar. Periksa isian Anda.",bad_email:"Format email belum benar.",bad_domain:"Domain belum benar. Contoh: kingnonton.blogspot.com atau namaku.com"};
function msg(er){var m=String(er&&(er.message||er)||""),k=/login_required|not_for_sale|already_owned|bad_request|bad_email|bad_domain/.exec(m);return k?ERR[k[0]]:"Terjadi kesalahan. Coba lagi."}
var root=$("co"),slug=S.q("slug")||"",prod=null,pay={};
function done(h){root.innerHTML=h}
function render(s){
  var hasBank=!!(pay.account_no&&pay.account_no.trim()),hasQ=!!(pay.qris_path&&pay.qris_path.trim()),any=hasBank||hasQ||!Object.keys(pay).length;
  done('<div class="sh-card"><h2 style="margin:0">'+e(prod.name)+'</h2><p class="tpl-meta" style="margin:4px 0 0">'+e(prod.tagline||"")+'</p></div>'
   +'<form class="sh-card sh-form" id="coF" novalidate><h2>Data pembeli</h2>'
   +'<label class="f">Nama lengkap<input type="text" name="name" required minlength="2" maxlength="80" autocomplete="name" value="'+e(window.__nick||"")+'"></label>'
   +'<label class="f">Email<input type="email" name="email" required maxlength="200" autocomplete="email" value="'+e(s.user.email||"")+'"><small>Dipakai untuk konfirmasi pesanan.</small></label>'
   +'<label class="f">Domain blog<input type="text" name="domain" required maxlength="253" inputmode="url" autocapitalize="off" placeholder="kingnonton.blogspot.com"><small>Lisensi hanya aktif di domain ini. Tulis tanpa https://.</small></label>'
   +'<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;font-size:14px;margin-bottom:6px">Pembayaran</legend><div class="sh-methods">'
   +'<label class="sh-m'+(hasBank||any?'':' off')+'"><input type="radio" name="method" value="bank_transfer" '+(hasBank||!hasQ?'checked':'')+(hasBank||any?'':' disabled')+'><span>Transfer bank<small>'+e(pay.bank_name||"")+'</small></span></label>'
   +'<label class="sh-m'+(hasQ||any?'':' off')+'"><input type="radio" name="method" value="qris" '+(!hasBank&&hasQ?'checked':'')+(hasQ||any?'':' disabled')+'><span>QRIS<small>Semua e-wallet &amp; m-banking</small></span></label></div></fieldset>'
   +'<div class="sh-card" style="margin:0"><h3>Ringkasan</h3><div class="sh-row sh-total"><span>Harga</span><b>'+S.rp(prod.price_idr)+'</b></div><p class="tpl-meta">Kode unik Rp1–499 ditambahkan di langkah berikutnya agar transfer mudah dicocokkan.</p></div>'
   +'<label class="sh-ck"><input type="checkbox" id="coAg"><span>Saya setuju dengan <a href="'+S.pre+'lisensi.html" target="_blank" rel="noopener">syarat lisensi &amp; refund</a>.</span></label>'
   +'<p class="sh-msg" id="coM" role="status"></p>'
   +'<button class="tpl-btn tpl-btn-pri cta-full" type="submit" id="coGo"'+(any?'':' disabled')+'>Pilih pembayaran</button>'+(any?'':'<p class="sh-msg err">Pembayaran belum dibuka. Coba lagi nanti.</p>')+'</form>');
  $("coF").onsubmit=function(ev){ev.preventDefault();var f=ev.target,m=$("coM"),b=$("coGo");
    if(!$("coAg").checked){m.className="sh-msg err";m.textContent="Centang persetujuan syarat lisensi dulu.";return}
    b.disabled=true;b.textContent="Membuat pesanan…";m.textContent="";
    sb.rpc("tpl_trx_create",{p_slug:slug,p_method:f.method.value,p_name:f.name.value,p_email:f.email.value,p_domain:f.domain.value}).then(function(r){
      if(r.error){m.className="sh-msg err";m.textContent=msg(r.error);b.disabled=false;b.textContent="Pilih pembayaran";return}
      location.href="/transaksi.html?id="+r.data})};
}
function start(){
  if(!slug)return done('<p>Template ini tidak tersedia untuk dibeli.</p><p><a class="tpl-btn" href="'+S.pre+'">Semua template</a></p>');
  S.product(slug).then(function(p){
    if(!p||!(p.price_idr>0))return done('<p>Template ini tidak tersedia untuk dibeli.</p><p><a class="tpl-btn" href="'+S.pre+'">Semua template</a></p>');
    prod=p;$("coTitle").textContent=p.name+" — "+S.rp(p.price_idr);
    return T.session().then(function(s){
      var after="/checkout.html?slug="+encodeURIComponent(slug);
      if(!s)return done('<div class="sh-card"><p>'+e(p.tagline||"")+'</p><p class="sh-count">'+S.rp(p.price_idr)+'</p><p><button class="tpl-btn tpl-btn-pri" id="coLogin" type="button">Masuk untuk membeli</button></p></div>'),$("coLogin").onclick=function(){S.loginTo(after)};
      return Promise.all([
        sb.from("tpl_licenses").select("id").eq("slug",slug).eq("status","active").eq("user_id",s.user.id).limit(1),
        sb.from("tpl_transactions").select("id").eq("slug",slug).eq("status","menunggu_pembayaran").eq("user_id",s.user.id).limit(1),
        sb.from("tpl_pay_settings").select("key,value"),
        sb.from("profiles").select("nickname").eq("id",s.user.id).maybeSingle()
      ]).then(function(r){
        if(r[0].data&&r[0].data.length)return done('<div class="sh-card sh-ok"><p>Anda sudah memiliki template ini.</p><p><a class="tpl-btn tpl-btn-pri" href="'+S.pre+'akun.html">Buka pembelian saya</a></p></div>');
        if(r[1].data&&r[1].data.length)return location.replace("/transaksi.html?id="+r[1].data[0].id);
        (r[2].data||[]).forEach(function(x){pay[x.key]=x.value});
        window.__nick=r[3].data&&r[3].data.nickname||"";render(s)})})
  }).catch(function(){done('<p>Terjadi kesalahan. Coba lagi.</p>')})}
start();
})();
