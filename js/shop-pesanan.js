/* Detail pesanan: /pesanan.html?id=... */
(function(){
var S=window.S,T=window.T,sb=S.sb,en=S.en,e=S.esc,$=function(i){return document.getElementById(i)};
var L=en?{h:"Your order",nf:"Order not found.",all:"My purchases",login:"Log in to view this order",
 st:{pending:"Awaiting payment",pendingP:"Payment being verified",paid:"Paid",cancelled:"Cancelled",expired:"Expired",refunded:"Refunded"},
 s1:"Order created",s2:"Pay & upload proof",s3:"We verify (max 1×24h)",s4:"Download your template",
 total:"Amount to transfer",exact:"Transfer the exact amount including the unique code.",unique:"unique code",deadline:"Pay before",left:"left",
 bank:"Bank",acc:"Account number",an:"Account name",copy:"Copy",qr:"Scan the QRIS below and enter the exact amount.",nopay:"Payment details are not set yet. Please contact us on WhatsApp.",
 up:"Upload payment proof",upb:"Send proof",upr:"Replace proof",upn:"JPG, PNG, WebP or PDF, max 3 MB.",uping:"Uploading…",upok:"Proof received. We will confirm soon.",
 wait:"We received your proof and are checking it. This page updates automatically.",cancel:"Cancel order",cq:"Cancel this order?",wa:"Chat on WhatsApp",
 ok:"Payment confirmed. Thank you!",lic:"License key",dl:"Download",ver:"Version",latest:"latest",how:"Installation guide",
 exp:"This order expired because no payment proof was received. Already paid? Upload your proof below and we will check it.",can:"This order was cancelled.",ref:"This order was refunded and the license was revoked.",
 note:"Note from admin",again:"Order again",od:"Order",ordered:"Ordered",item:"Item",method:"Method",bt:"Bank transfer",qris:"QRIS",pr:"Price",disc:"Discount",
 bad:"Choose a JPG, PNG, WebP or PDF file up to 3 MB."}
 :{h:"Pesanan Anda",nf:"Pesanan tidak ditemukan.",all:"Pembelian saya",login:"Masuk untuk melihat pesanan ini",
 st:{pending:"Menunggu pembayaran",pendingP:"Pembayaran sedang dicek",paid:"Lunas",cancelled:"Dibatalkan",expired:"Kedaluwarsa",refunded:"Dikembalikan"},
 s1:"Pesanan dibuat",s2:"Bayar & unggah bukti",s3:"Kami cek (maks 1×24 jam)",s4:"Unduh template",
 total:"Jumlah yang harus ditransfer",exact:"Transfer persis sesuai jumlah, termasuk kode unik.",unique:"kode unik",deadline:"Bayar sebelum",left:"lagi",
 bank:"Bank",acc:"Nomor rekening",an:"Atas nama",copy:"Salin",qr:"Pindai QRIS di bawah lalu masukkan nominal yang persis sama.",nopay:"Rekening belum diatur. Silakan hubungi kami lewat WhatsApp.",
 up:"Unggah bukti bayar",upb:"Kirim bukti",upr:"Ganti bukti",upn:"JPG, PNG, WebP atau PDF, maks 3 MB.",uping:"Mengunggah…",upok:"Bukti diterima. Segera kami konfirmasi.",
 wait:"Bukti sudah kami terima dan sedang dicek. Halaman ini diperbarui otomatis.",cancel:"Batalkan pesanan",cq:"Batalkan pesanan ini?",wa:"Chat WhatsApp",
 ok:"Pembayaran dikonfirmasi. Terima kasih!",lic:"Kunci lisensi",dl:"Unduh",ver:"Versi",latest:"terbaru",how:"Panduan pemasangan",
 exp:"Pesanan kedaluwarsa karena belum ada bukti bayar. Sudah terlanjur bayar? Unggah buktinya di bawah, nanti kami cek.",can:"Pesanan ini dibatalkan.",ref:"Pesanan ini dikembalikan dananya dan lisensi dicabut.",
 note:"Catatan admin",again:"Pesan lagi",od:"Pesanan",ordered:"Dipesan",item:"Produk",method:"Cara bayar",bt:"Transfer bank",qris:"QRIS",pr:"Harga",disc:"Potongan",
 bad:"Pilih berkas JPG, PNG, WebP, atau PDF maksimal 3 MB."};
var root=$("od"),id=S.q("id")||"",o=null,pay={},timer=null,poll=null,uid=null;
function clear(){clearInterval(timer);clearInterval(poll)}
function stBadge(){var k=o.status==="pending"&&o.proof_path?"pendingP":o.status,c={paid:"ok",pending:"warn",pendingP:"warn"}[k]||"err";return'<span class="sh-badge '+c+'">'+L.st[k]+'</span>'}
function steps(){var s=o.status==="paid"?4:(o.proof_path?3:2);
  return'<ol class="sh-steps">'+[L.s1,L.s2,L.s3,L.s4].map(function(t,i){return'<li class="'+(i+1<s?'done':i+1===s?'on':'')+'">'+t+'</li>'}).join("")+'</ol>'}
function copyRow(label,val,big,raw){return'<div class="sh-copy'+(big?' big':'')+'"><div><small>'+label+'</small><b>'+e(val)+'</b></div><button type="button" data-copy="'+e(raw||val)+'">'+L.copy+'</button></div>'}
function summary(){return'<div class="sh-card"><div class="sh-row"><span>'+L.od+'</span><b>'+e(o.order_no)+'</b></div><div class="sh-row"><span>'+L.item+'</span><b>'+e(o.product_name)+'</b></div><div class="sh-row"><span>'+L.ordered+'</span><b>'+S.date(o.created_at,true)+'</b></div>'
  +'<div class="sh-row"><span>'+L.method+'</span><b>'+(o.method==="qris"?L.qris:L.bt)+'</b></div><div class="sh-row"><span>'+L.pr+'</span><b>'+S.rp(o.price_idr)+'</b></div>'
  +(o.discount_idr?'<div class="sh-row"><span>'+L.disc+(o.coupon_code?' ('+e(o.coupon_code)+')':'')+'</span><b>− '+S.rp(o.discount_idr)+'</b></div>':'')
  +'<div class="sh-row"><span>'+L.unique+'</span><b>+ '+o.unique_code+'</b></div><div class="sh-row sh-total"><span>Total</span><b>'+S.rp(o.total_idr)+'</b></div></div>'}
function waLink(){var n=(pay.whatsapp||"").replace(/\D/g,"");return n?'<a class="tpl-btn" target="_blank" rel="noopener" href="https://wa.me/'+n+'?text='+encodeURIComponent((en?"Hello, I'd like to confirm order ":"Halo, saya ingin konfirmasi pesanan ")+o.order_no)+'">'+L.wa+'</a>':''}
function uploadBox(){return'<form class="sh-card sh-form" id="upF"><h3>'+(o.proof_path?L.upr:L.up)+'</h3><label class="f"><input type="file" id="upFile" accept="image/jpeg,image/png,image/webp,application/pdf" required><small>'+L.upn+'</small></label><p class="sh-msg" id="upM" role="status"></p><button class="tpl-btn tpl-btn-pri cta-full" type="submit" id="upB">'+L.upb+'</button></form>'}
function payBox(){
  var h='<div class="sh-card"><h2>'+L.total+'</h2>'+copyRow(L.total,S.rp(o.total_idr),true,String(o.total_idr))+'<p class="tpl-meta">'+L.exact+' ('+L.unique+' '+o.unique_code+')</p>';
  if(o.status==="pending"&&!o.proof_path)h+='<p class="tpl-meta">'+L.deadline+' <b>'+S.date(o.expires_at,true)+'</b> · <b class="sh-count" id="cd"></b> '+L.left+'</p>';
  var hasBank=pay.account_no&&pay.account_no.trim();
  if(o.method==="bank_transfer"){
    h+=hasBank?'<div class="sh-pay">'+copyRow(L.bank,pay.bank_name||"-")+copyRow(L.acc,pay.account_no)+copyRow(L.an,pay.account_name||"-")+'</div>':'<p class="sh-msg err">'+L.nopay+'</p>'}
  else h+=pay.qris_path?'<p>'+L.qr+'</p><img class="sh-qr" id="qrImg" alt="QRIS" width="260" height="260">':'<p class="sh-msg err">'+L.nopay+'</p>';
  if(pay.instructions)h+='<p class="tpl-meta">'+e(pay.instructions)+'</p>';
  return h+'<p class="tpl-cta" style="margin-top:12px">'+waLink()+'</p></div>'}
function paidBox(lic,vers){
  var h='<div class="sh-card sh-ok"><h2>'+L.ok+'</h2>'+(lic?'<p class="tpl-meta">'+L.lic+'</p><p class="sh-key">'+e(lic.license_key)+'</p><p><button class="tpl-btn" type="button" data-copy="'+e(lic.license_key)+'">'+L.copy+'</button></p>':'')+'</div>';
  h+='<div class="sh-card"><h3>'+L.dl+'</h3><div class="sh-list">'+vers.map(function(v,i){return'<div class="sh-item"><h3>'+L.ver+' '+e(v.version)+(i===0?' <span class="sh-badge ok">'+L.latest+'</span>':'')+'</h3><p class="meta">'+S.date(v.release_date)+'</p><p class="tpl-cta"><button class="tpl-btn tpl-btn-pri" type="button" data-dl data-slug="'+e(o.slug)+'" data-ver="'+e(v.version)+'">'+L.dl+' v'+e(v.version)+'</button></p></div>'}).join("")+'</div></div>';
  return h}
function draw(){
  clear();var h='<p>'+stBadge()+'</p>'+summary();
  if(o.status==="pending"){h+=steps()+payBox()+uploadBox();if(o.proof_path)h='<p>'+stBadge()+'</p><p>'+L.wait+'</p>'+steps()+summary()+payBox()+uploadBox();
    h+='<p><button class="tpl-btn" type="button" id="cxl">'+L.cancel+'</button></p>'}
  else if(o.status==="expired")h+='<p>'+L.exp+'</p>'+payBox()+uploadBox()+'<p><a class="tpl-btn" href="'+S.buyUrl(o.slug)+'">'+L.again+'</a></p>';
  else if(o.status==="cancelled")h+='<p>'+L.can+'</p>'+(o.admin_note?'<div class="sh-card"><b>'+L.note+':</b> '+e(o.admin_note)+'</div>':'')+'<p><a class="tpl-btn" href="'+S.buyUrl(o.slug)+'">'+L.again+'</a></p>';
  else if(o.status==="refunded")h+='<p>'+L.ref+'</p>'+(o.admin_note?'<div class="sh-card"><b>'+L.note+':</b> '+e(o.admin_note)+'</div>':'');
  else if(o.status==="paid"){root.innerHTML=h+'<p class="sh-msg">…</p>';
    return Promise.all([sb.from("tpl_licenses").select("license_key").eq("order_id",o.id).maybeSingle(),sb.from("tpl_versions").select("version,release_date").eq("slug",o.slug)]).then(function(r){
      var v=(r[1].data||[]).slice().sort(function(a,b){return b.version.localeCompare(a.version,undefined,{numeric:true})});
      root.innerHTML='<p>'+stBadge()+'</p>'+paidBox(r[0].data,v)+summary()+'<p><a href="'+S.pre+'akun.html">'+L.all+'</a></p>'})}
  root.innerHTML=h+'<p style="margin-top:20px"><a href="'+S.pre+'akun.html">'+L.all+'</a></p>';
  bind()}
function bind(){
  var qr=$("qrImg");if(qr&&pay.qris_path)sb.storage.from("templates").createSignedUrl(pay.qris_path,3600).then(function(r){if(r.data)qr.src=r.data.signedUrl});
  var cd=$("cd");if(cd){var t=function(){var ms=new Date(o.expires_at)-Date.now();if(ms<=0){location.reload();return}var s=Math.floor(ms/1000);cd.textContent=[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(function(x){return String(x).padStart(2,"0")}).join(":")};t();timer=setInterval(t,1000)}
  var cx=$("cxl");if(cx)cx.onclick=function(){if(!confirm(L.cq))return;cx.disabled=true;sb.rpc("tpl_cancel_order",{p_order:o.id}).then(function(r){if(r.error){alert(S.err(r.error));cx.disabled=false;return}load()})};
  var f=$("upF");if(f)f.onsubmit=function(ev){ev.preventDefault();var file=$("upFile").files[0],m=$("upM"),b=$("upB");m.className="sh-msg";
    if(!file||file.size>3145728||!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(file.type)){m.className="sh-msg err";m.textContent=L.bad;return}
    b.disabled=true;m.textContent=L.uping;
    var ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","application/pdf":"pdf"}[file.type],path=uid+"/"+o.order_no+"-"+Date.now()+"."+ext;
    sb.storage.from("tpl-proofs").upload(path,file,{contentType:file.type}).then(function(r){if(r.error)throw r.error;return sb.rpc("tpl_submit_proof",{p_order:o.id,p_path:path})}).then(function(r){if(r.error)throw r.error;load()})
    .catch(function(er){m.className="sh-msg err";m.textContent=S.err(er);b.disabled=false})};
  if(o.status==="pending"&&o.proof_path)poll=setInterval(function(){sb.from("tpl_orders").select("status").eq("id",o.id).single().then(function(r){if(r.data&&r.data.status!==o.status)load()})},30000)}
function load(){
  return sb.from("tpl_orders").select("*").eq("id",id).maybeSingle().then(function(r){
    if(r.error||!r.data){root.innerHTML='<p>'+L.nf+'</p><p><a class="tpl-btn" href="'+S.pre+'akun.html">'+L.all+'</a></p>';return}
    o=r.data;draw()})}
if(!/^[0-9a-f-]{36}$/i.test(id))root.innerHTML='<p>'+L.nf+'</p>';
else T.session().then(function(s){
  if(!s){root.innerHTML='<p><button class="tpl-btn tpl-btn-pri" id="odLogin" type="button">'+L.login+'</button></p>';$("odLogin").onclick=function(){S.loginTo(S.pre+"pesanan.html?id="+id)};return}
  uid=s.user.id;
  return sb.from("tpl_pay_settings").select("key,value").then(function(r){(r.data||[]).forEach(function(x){pay[x.key]=x.value})}).then(load)});
})();
