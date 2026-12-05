/* Halaman pesanan Fitur 2: /transaksi.html?id=...  (tabel tpl_transactions). Butuh supa.js, shop.js. */
(function(){
var S=window.S,T=window.T,sb=S.sb,e=S.esc,$=function(i){return document.getElementById(i)};
var ST={menunggu_pembayaran:"Menunggu pembayaran",sudah_bayar:"Sudah dibayar",selesai:"Selesai",ditolak:"Ditolak"};
var root=$("od"),id=S.q("id")||"",o=null,pay={},uid=null,poll=null,timer=null;
function bad(m){root.innerHTML='<p>'+m+'</p><p><a class="tpl-btn" href="'+S.pre+'akun.html">Pembelian saya</a></p>'}
function badge(){var c={sudah_bayar:"ok",selesai:"ok",menunggu_pembayaran:"warn"}[o.status]||"err",t=ST[o.status];if(o.status==="menunggu_pembayaran"&&o.proof_path)t="Bukti diterima, sedang dicek";return'<span class="sh-badge '+c+'">'+t+'</span>'}
function copyRow(label,val,big,raw){return'<div class="sh-copy'+(big?' big':'')+'"><div><small>'+label+'</small><b>'+e(val)+'</b></div><button type="button" data-copy="'+e(raw||val)+'">Salin</button></div>'}
function summary(){return'<div class="sh-card"><div class="sh-row"><span>No. pesanan</span><b>'+e(o.trx_no)+'</b></div><div class="sh-row"><span>Produk</span><b>'+e(o.product_name)+'</b></div>'
 +'<div class="sh-row"><span>Domain</span><b>'+e(o.domain)+'</b></div><div class="sh-row"><span>Dipesan</span><b>'+S.date(o.created_at,true)+'</b></div>'
 +'<div class="sh-row"><span>Cara bayar</span><b>'+(o.method==="qris"?"QRIS":"Transfer bank")+'</b></div><div class="sh-row"><span>Harga</span><b>'+S.rp(o.price_idr)+'</b></div>'
 +'<div class="sh-row"><span>Kode unik</span><b>+ '+o.unique_code+'</b></div><div class="sh-row sh-total"><span>Total</span><b>'+S.rp(o.total_idr)+'</b></div></div>'}
function payBox(){
  var h='<div class="sh-card"><h2>Jumlah yang harus ditransfer</h2>'+copyRow("Total",S.rp(o.total_idr),true,String(o.total_idr))+'<p class="tpl-meta">Transfer persis sesuai jumlah, termasuk kode unik ('+o.unique_code+').</p>';
  var hasBank=pay.account_no&&pay.account_no.trim();
  if(o.method==="bank_transfer")h+=hasBank?'<div class="sh-pay">'+copyRow("Bank",pay.bank_name||"-")+copyRow("Nomor rekening",pay.account_no)+copyRow("Atas nama",pay.account_name||"-")+'</div>':'<p class="sh-msg err">Rekening belum diatur. Hubungi kami lewat WhatsApp.</p>';
  else h+=pay.qris_path?'<p>Pindai QRIS lalu masukkan nominal yang persis sama.</p><img class="sh-qr" id="qrImg" alt="QRIS" width="260" height="260">':'<p class="sh-msg err">QRIS belum diatur. Hubungi kami lewat WhatsApp.</p>';
  if(pay.instructions)h+='<p class="tpl-meta">'+e(pay.instructions)+'</p>';
  var n=(pay.whatsapp||"").replace(/\D/g,"");
  if(n)h+='<p class="tpl-cta" style="margin-top:12px"><a class="tpl-btn" target="_blank" rel="noopener" href="https://wa.me/'+n+'?text='+encodeURIComponent("Halo, saya ingin konfirmasi pesanan "+o.trx_no)+'">Chat WhatsApp</a></p>';
  return h+'</div>'}
function uploadBox(){return'<form class="sh-card sh-form" id="upF"><h3>'+(o.proof_path?"Ganti bukti bayar":"Unggah bukti bayar")+'</h3><label class="f"><input type="file" id="upFile" accept="image/jpeg,image/png,image/webp,application/pdf" required><small>JPG, PNG, WebP atau PDF, maks 3 MB.</small></label><p class="sh-msg" id="upM" role="status"></p><button class="tpl-btn tpl-btn-pri cta-full" type="submit" id="upB">Kirim bukti</button></form>'}
function paidBox(){
  var h='<div class="sh-card sh-ok"><h2>'+(o.status==="selesai"?"Pesanan selesai. Terima kasih!":"Pembayaran dikonfirmasi. Terima kasih!")+'</h2>'
   +'<p class="tpl-meta">Kunci lisensi (aktif hanya untuk domain <b>'+e(o.domain)+'</b>)</p><p class="sh-key">'+e(o.license_key||"-")+'</p>'
   +(o.license_key?'<p><button class="tpl-btn" type="button" data-copy="'+e(o.license_key)+'">Salin kunci</button></p>':'')
   +'<p class="tpl-meta">Pasang kunci ini di widget Kunci Lisensi pada template (atau isi LICENSE_KEY di XML), lalu unggah XML ke blog Anda.</p></div>';
  h+='<div class="sh-card"><h3>Unduh template</h3>'+(o.latest_version
   ?'<p class="tpl-cta"><button class="tpl-btn tpl-btn-pri" type="button" data-dl data-slug="'+e(o.slug)+'" data-ver="'+e(o.latest_version)+'">Unduh v'+e(o.latest_version)+' (terbaru)</button></p>'
   :'<p class="sh-msg err">Versi template belum diterbitkan. Hubungi kami bila terus begini.</p>')+'</div>';
  return h}
function draw(){
  clearInterval(timer);clearInterval(poll);
  var h='<p>'+badge()+'</p>';
  if(o.status==="menunggu_pembayaran")h+=(o.proof_path?'<p>Bukti sudah kami terima dan sedang dicek. Halaman ini diperbarui otomatis.</p>':'')+summary()+payBox()+uploadBox();
  else if(o.status==="ditolak")h+='<p>Pesanan ini ditolak.</p>'+(o.admin_note?'<div class="sh-card"><b>Catatan admin:</b> '+e(o.admin_note)+'</div>':'')+summary()+'<p><a class="tpl-btn" href="/checkout.html?slug='+encodeURIComponent(o.slug)+'">Pesan lagi</a></p>';
  else h+=paidBox()+summary();
  root.innerHTML=h+'<p style="margin-top:20px"><a href="'+S.pre+'akun.html">Pembelian saya</a></p>';
  bind()}
function bind(){
  var qr=$("qrImg");if(qr&&pay.qris_path)sb.storage.from("templates").createSignedUrl(pay.qris_path,3600).then(function(r){if(r.data)qr.src=r.data.signedUrl});
  var f=$("upF");if(f)f.onsubmit=function(ev){ev.preventDefault();var file=$("upFile").files[0],m=$("upM"),b=$("upB");m.className="sh-msg";
    if(!file||file.size>3145728||!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(file.type)){m.className="sh-msg err";m.textContent="Pilih berkas JPG, PNG, WebP, atau PDF maksimal 3 MB.";return}
    b.disabled=true;m.textContent="Mengunggah…";
    var ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","application/pdf":"pdf"}[file.type],path=uid+"/"+o.trx_no+"-"+Date.now()+"."+ext;
    sb.storage.from("tpl-proofs").upload(path,file,{contentType:file.type}).then(function(r){if(r.error)throw r.error;return sb.rpc("tpl_trx_submit_proof",{p_trx:o.id,p_path:path})}).then(function(r){if(r.error)throw r.error;load()})
    .catch(function(){m.className="sh-msg err";m.textContent="Gagal mengunggah. Coba lagi.";b.disabled=false})};
  if(o.status==="menunggu_pembayaran"&&o.proof_path)poll=setInterval(function(){sb.rpc("tpl_trx_mine").then(function(r){var x=(r.data||[]).filter(function(z){return z.id===o.id})[0];if(x&&x.status!==o.status)load()})},30000)}
function load(){
  return sb.rpc("tpl_trx_mine").then(function(r){
    var x=(r.data||[]).filter(function(z){return z.id===id})[0];
    if(r.error||!x)return bad("Pesanan tidak ditemukan.");
    // harga & kode unik ada di tabel; tpl_trx_mine hanya memberi ringkasan
    return sb.from("tpl_transactions").select("price_idr,unique_code").eq("id",id).maybeSingle().then(function(d){
      o=Object.assign({},x,d.data||{price_idr:x.total_idr,unique_code:0});draw()})})}
if(!/^[0-9a-f-]{36}$/i.test(id))bad("Pesanan tidak ditemukan.");
else T.session().then(function(s){
  if(!s){root.innerHTML='<p><button class="tpl-btn tpl-btn-pri" id="odLogin" type="button">Masuk untuk melihat pesanan ini</button></p>';$("odLogin").onclick=function(){S.loginTo("/transaksi.html?id="+id)};return}
  uid=s.user.id;
  return sb.from("tpl_pay_settings").select("key,value").then(function(r){(r.data||[]).forEach(function(x){pay[x.key]=x.value})}).then(load)});
})();
