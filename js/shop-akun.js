/* Akun pembeli: /akun.html */
(function(){
var S=window.S,T=window.T,sb=S.sb,en=S.en,e=S.esc,$=function(i){return document.getElementById(i)};
var L=en?{login:"Log in to see your purchases",lic:"My licenses",ord:"Order history",none:"You have no licenses yet.",nord:"No orders yet.",browse:"Browse templates",
 key:"License key",copy:"Copy",dl:"Download",latest:"latest",open:"Open",revoked:"Revoked",st:{pending:"Awaiting payment",paid:"Paid",cancelled:"Cancelled",expired:"Expired",refunded:"Refunded"},proof:"Proof sent",hist:"Recent downloads",since:"Since"}
 :{login:"Masuk untuk melihat pembelian Anda",lic:"Lisensi saya",ord:"Riwayat pesanan",none:"Belum ada lisensi.",nord:"Belum ada pesanan.",browse:"Lihat template",
 key:"Kunci lisensi",copy:"Salin",dl:"Unduh",latest:"terbaru",open:"Buka",revoked:"Dicabut",st:{pending:"Menunggu pembayaran",paid:"Lunas",cancelled:"Dibatalkan",expired:"Kedaluwarsa",refunded:"Dikembalikan"},proof:"Bukti terkirim",hist:"Unduhan terakhir",since:"Sejak"};
var root=$("ak");
function vsort(a){return a.slice().sort(function(x,y){return y.version.localeCompare(x.version,undefined,{numeric:true})})}
T.session().then(function(s){
  if(!s){root.innerHTML='<p><button class="tpl-btn tpl-btn-pri" id="akLogin" type="button">'+L.login+'</button></p>';$("akLogin").onclick=function(){S.loginTo(S.pre+"akun.html")};return}
  return Promise.all([
    sb.from("tpl_licenses").select("*").eq("user_id",s.user.id).order("created_at",{ascending:false}),
    sb.from("tpl_orders").select("id,order_no,product_name,slug,total_idr,status,proof_path,created_at").eq("user_id",s.user.id).order("created_at",{ascending:false}).limit(50),
    sb.from("tpl_versions").select("slug,version,release_date"),
    sb.from("tpl_products").select("slug,name")
  ]).then(function(r){
    var lic=r[0].data||[],ord=r[1].data||[],vers=r[2].data||[],names={};(r[3].data||[]).forEach(function(p){names[p.slug]=p.name});
    var h='<div class="sh-card"><p class="tpl-meta" style="margin:0">'+e(s.user.email||"")+'</p></div><h2>'+L.lic+'</h2>';
    h+=lic.length?'<div class="sh-list">'+lic.map(function(l){
      var v=vsort(vers.filter(function(x){return x.slug===l.slug})),on=l.status==="active";
      return'<div class="sh-item"><h3>'+e(names[l.slug]||l.slug)+' '+(on?'':'<span class="sh-badge err">'+L.revoked+'</span>')+'</h3><p class="meta">'+L.since+' '+S.date(l.created_at)+'</p>'
       +'<div class="sh-copy" style="margin-top:10px"><div><small>'+L.key+'</small><b>'+e(l.license_key)+'</b></div><button type="button" data-copy="'+e(l.license_key)+'">'+L.copy+'</button></div>'
       +(on?'<p class="tpl-cta">'+v.map(function(x,i){return'<button class="tpl-btn'+(i===0?' tpl-btn-pri':'')+'" type="button" data-dl data-slug="'+e(l.slug)+'" data-ver="'+e(x.version)+'">'+L.dl+' v'+e(x.version)+(i===0?' ('+L.latest+')':'')+'</button>'}).join("")+'</p>':'')+'</div>'}).join("")+'</div>'
      :'<p class="sh-empty">'+L.none+'</p><p><a class="tpl-btn" href="'+S.pre+'">'+L.browse+'</a></p>';
    h+='<h2>'+L.ord+'</h2>';
    h+=ord.length?'<div class="sh-list">'+ord.map(function(o){var c={paid:"ok",pending:"warn"}[o.status]||"err";
      return'<div class="sh-item"><h3>'+e(o.product_name)+' <span class="sh-badge '+c+'">'+L.st[o.status]+'</span>'+(o.status==="pending"&&o.proof_path?' <span class="sh-badge">'+L.proof+'</span>':'')+'</h3><p class="meta">'+e(o.order_no)+' · '+S.rp(o.total_idr)+' · '+S.date(o.created_at)+'</p><p class="tpl-cta"><a class="tpl-btn" href="'+S.pre+'pesanan.html?id='+o.id+'">'+L.open+'</a></p></div>'}).join("")+'</div>':'<p class="sh-empty">'+L.nord+'</p>';
    root.innerHTML=h})});
})();
