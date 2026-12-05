/* Checkout: /beli.html?slug=... */
(function(){
var S=window.S,T=window.T,sb=S.sb,en=S.en,e=S.esc,$=function(i){return document.getElementById(i)};
var L=en?{login:"Log in to buy",title:"Checkout",none:"This template is not available for purchase.",back:"All templates",owned:"You already own this template.",mine:"Go to my purchases",
 name:"Full name",blog:"Your blog address (optional)",blogh:"Where you will install the template, e.g. myblog.blogspot.com",coupon:"Coupon code (optional)",apply:"Apply",
 method:"Payment method",bank:"Bank transfer",qris:"QRIS",nopay:"Payment is not open yet. Please check back soon.",agree:"I agree to the",lic:"license & refund terms",
 sum:"Summary",price:"Price",disc:"Coupon discount",total:"Total (before unique code)",note:"A small unique code (Rp1–499) is added at the next step so we can match your transfer.",
 go:"Create order",wait:"Creating order…",bad:"Please agree to the license terms.",okc:"Coupon applied: "}
 :{login:"Masuk untuk membeli",title:"Checkout",none:"Template ini tidak tersedia untuk dibeli.",back:"Semua template",owned:"Anda sudah memiliki template ini.",mine:"Buka pembelian saya",
 name:"Nama lengkap",blog:"Alamat blog Anda (opsional)",blogh:"Tempat template akan dipasang, mis. blogku.blogspot.com",coupon:"Kode kupon (opsional)",apply:"Pakai",
 method:"Cara bayar",bank:"Transfer bank",qris:"QRIS",nopay:"Pembayaran belum dibuka. Coba lagi sebentar lagi.",agree:"Saya setuju dengan",lic:"syarat lisensi & refund",
 sum:"Ringkasan",price:"Harga",disc:"Potongan kupon",total:"Total (sebelum kode unik)",note:"Kode unik kecil (Rp1–499) ditambahkan di langkah berikutnya agar transfer Anda mudah dicocokkan.",
 go:"Buat pesanan",wait:"Membuat pesanan…",bad:"Centang persetujuan syarat lisensi dulu.",okc:"Kupon dipakai: "};
var root=$("co"),slug=S.q("slug")||"",prod=null,disc=0,code="",pay={};
function done(h){root.innerHTML=h}
function render(){
  var after=S.pre+"beli.html?slug="+encodeURIComponent(slug);
  var hasBank=!!(pay.account_no&&pay.account_no.trim()),hasQ=!!(pay.qris_path&&pay.qris_path.trim()),any=hasBank||hasQ||!Object.keys(pay).length;
  done('<div class="sh-card"><h2 style="margin:0">'+e(prod.name)+'</h2><p class="tpl-meta" style="margin:4px 0 0">'+e(prod.tagline||"")+'</p></div>'
   +'<form class="sh-card sh-form" id="coF"><h2>'+L.title+'</h2>'
   +'<label class="f">'+L.name+'<input type="text" name="name" required minlength="2" maxlength="80" autocomplete="name" value="'+e(window.__nick||"")+'"></label>'
   +'<label class="f">'+L.blog+'<input type="text" name="blog" maxlength="200" inputmode="url" autocomplete="url"><small>'+L.blogh+'</small></label>'
   +'<div class="f"><span style="font-weight:700;font-size:14px">'+L.coupon+'</span><div class="sh-coupon"><input type="text" id="coCode" maxlength="24" autocapitalize="characters" autocomplete="off" style="height:46px;padding:0 14px;border:1px solid var(--line);border-radius:11px;background:var(--side);color:var(--ink);font:16px var(--f);text-transform:uppercase"><button type="button" class="tpl-btn" id="coApply">'+L.apply+'</button></div><p class="sh-msg" id="coCm"></p></div>'
   +'<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:700;font-size:14px;margin-bottom:6px">'+L.method+'</legend><div class="sh-methods">'
   +'<label class="sh-m'+(hasBank||any?'':' off')+'"><input type="radio" name="method" value="bank_transfer" '+(hasBank||!hasQ?'checked':'')+(hasBank||any?'':' disabled')+'><span>'+L.bank+'<small>'+e(pay.bank_name||"")+'</small></span></label>'
   +'<label class="sh-m'+(hasQ||any?'':' off')+'"><input type="radio" name="method" value="qris" '+(!hasBank&&hasQ?'checked':'')+(hasQ||any?'':' disabled')+'><span>'+L.qris+'<small>'+(en?"All e-wallets & mobile banking":"Semua e-wallet & m-banking")+'</small></span></label></div></fieldset>'
   +'<div class="sh-card" style="margin:0"><h3>'+L.sum+'</h3><div class="sh-row"><span>'+L.price+'</span><b>'+S.rp(prod.price_idr)+'</b></div><div class="sh-row" id="coDr" hidden><span>'+L.disc+'</span><b id="coD"></b></div><div class="sh-row sh-total"><span>'+L.total+'</span><b id="coT">'+S.rp(prod.price_idr)+'</b></div><p class="tpl-meta" style="margin:8px 0 0">'+L.note+'</p></div>'
   +'<label class="sh-ck"><input type="checkbox" id="coAg"><span>'+L.agree+' <a href="'+S.pre+'lisensi.html" target="_blank" rel="noopener">'+L.lic+'</a>.</span></label>'
   +'<p class="sh-msg" id="coM" role="status"></p>'
   +'<button class="tpl-btn tpl-btn-pri cta-full" type="submit" id="coGo"'+(any?'':' disabled')+'>'+L.go+'</button>'+(any?'':'<p class="sh-msg err">'+L.nopay+'</p>')+'</form>');
  $("coApply").onclick=function(){
    var c=$("coCode").value.trim().toUpperCase(),m=$("coCm");if(!c){disc=0;code="";upd();m.textContent="";return}
    m.className="sh-msg";m.textContent="…";
    sb.rpc("tpl_validate_coupon",{p_code:c,p_slug:slug}).then(function(r){
      if(r.error){disc=0;code="";upd();m.className="sh-msg err";m.textContent=S.err(r.error);return}
      disc=r.data||0;code=c;upd();m.className="sh-msg ok";m.textContent=L.okc+c})};
  function upd(){$("coDr").hidden=!disc;$("coD").textContent="− "+S.rp(disc);$("coT").textContent=S.rp(prod.price_idr-disc)}
  $("coF").onsubmit=function(ev){ev.preventDefault();var f=ev.target,m=$("coM"),b=$("coGo");
    if(!$("coAg").checked){m.className="sh-msg err";m.textContent=L.bad;return}
    b.disabled=true;b.textContent=L.wait;m.textContent="";
    sb.rpc("tpl_create_order",{p_slug:slug,p_method:f.method.value,p_name:f.name.value,p_blog:f.blog.value,p_coupon:code}).then(function(r){
      if(r.error){m.className="sh-msg err";m.textContent=S.err(r.error);b.disabled=false;b.textContent=L.go;return}
      location.href=S.pre+"pesanan.html?id="+r.data})};
}
function start(){
  if(!slug)return done('<p>'+L.none+'</p><p><a class="tpl-btn" href="'+S.pre+'">'+L.back+'</a></p>');
  S.product(slug).then(function(p){
    if(!p||!(p.price_idr>0))return done('<p>'+L.none+'</p><p><a class="tpl-btn" href="'+S.pre+'">'+L.back+'</a></p>');
    prod=p;$("coTitle").textContent=p.name+" — "+S.rp(p.price_idr);
    return T.session().then(function(s){
      var after=S.pre+"beli.html?slug="+encodeURIComponent(slug);
      if(!s)return done('<div class="sh-card"><p>'+e(p.tagline||"")+'</p><p class="sh-count">'+S.rp(p.price_idr)+'</p><p><button class="tpl-btn tpl-btn-pri" id="coLogin" type="button">'+L.login+'</button></p></div>'),$("coLogin").onclick=function(){S.loginTo(after)};
      return Promise.all([
        sb.from("tpl_licenses").select("id").eq("slug",slug).eq("status","active").eq("user_id",s.user.id).limit(1),
        sb.from("tpl_orders").select("id").eq("slug",slug).eq("status","pending").eq("user_id",s.user.id).limit(1),
        sb.from("tpl_pay_settings").select("key,value"),
        sb.from("profiles").select("nickname").eq("id",s.user.id).maybeSingle()
      ]).then(function(r){
        if(r[0].data&&r[0].data.length)return done('<div class="sh-card sh-ok"><p>'+L.owned+'</p><p><a class="tpl-btn tpl-btn-pri" href="'+S.pre+'akun.html">'+L.mine+'</a></p></div>');
        if(r[1].data&&r[1].data.length)return location.replace(S.pre+"pesanan.html?id="+r[1].data[0].id);
        (r[2].data||[]).forEach(function(x){pay[x.key]=x.value});
        window.__nick=r[3].data&&r[3].data.nickname||"";render()})})
  }).catch(function(){done('<p>'+S.t.e_generic+'</p>')})}
start();
})();
