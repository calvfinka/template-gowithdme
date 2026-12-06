/* Supabase HANYA untuk: cek login, catat download (RPC tpl_download), dan tombol akun di topbar. Daftar template statis. */
(function(){
var C=window.TPL_CONFIG,sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
var en=/^en/i.test(document.documentElement.lang||"");
var L=en?{wait:"Preparing…",fail:"Download failed: ",login:"Log in",out:"Log out",note:"Free. Log in to download."}
        :{wait:"Menyiapkan…",fail:"Gagal mengunduh: ",login:"Masuk",out:"Keluar",note:"Gratis. Wajib masuk untuk mengunduh."};
var T=window.T={sb:sb,en:en,L:L};
T.q=function(k){return new URLSearchParams(location.search).get(k)};
T.safeNext=function(n){return n&&/^\/[A-Za-z0-9_.\-\/]*(\?[\w=&.%@\-]*)?$/.test(n)&&n.indexOf("//")!==0?n:(en?"/en/":"/")};
T.session=function(){return sb.auth.getSession().then(function(r){return r.data.session})};
T.loginUrl=function(next){return "/login.html?next="+encodeURIComponent(next)};
T.download=function(btn){
  var slug=btn.dataset.slug,ver=btn.dataset.ver,self=location.pathname;
  return T.session().then(function(s){
    if(!s){location.href=T.loginUrl(self+"?dl="+slug+"@"+ver);return}
    var old=btn.textContent;btn.disabled=true;btn.textContent=L.wait;
    return sb.rpc("tpl_get_download",{p_slug:slug,p_version:ver}).then(function(r){
      if(r.error&&/PGRST202|tpl_get_download/.test((r.error.code||"")+" "+(r.error.message||""))){   // SQL penjualan belum dijalankan: cara lama
        return sb.rpc("tpl_download",{p_slug:slug,p_version:ver}).then(function(r2){if(r2.error)throw r2.error;return{bucket:"templates",path:r2.data}})}
      if(r.error)throw r.error;return r.data
    }).then(function(f){
      return sb.storage.from(f.bucket).createSignedUrl(f.path,120,{download:true})
    }).then(function(r){
      if(r.error)throw r.error;
      var a=document.createElement("a");a.href=r.data.signedUrl;a.download="";document.body.appendChild(a);a.click();a.remove()
    }).catch(function(e){if(/purchase_required/.test(e&&e.message||"")){location.href=(en?"/en/":"/")+"beli.html?slug="+encodeURIComponent(slug);return}alert(L.fail+(e.message||e))}).then(function(){btn.disabled=false;btn.textContent=old})
  })
};
function boot(){
  /* delegasi: tombol yang dibuat dari data Supabase ikut berfungsi */
  document.addEventListener("click",function(e){var b=e.target.closest("[data-dl]");if(b&&!b.disabled)T.download(b)});
  // balik dari login (atau datang dari tombol di gowithdme.com): download langsung jalan
  var dl=T.q("dl");
  if(dl){history.replaceState(null,"",location.pathname);
    (window.TPL_READY||Promise.resolve()).then(function(){var p=dl.split("@"),b=[].filter.call(document.querySelectorAll("[data-dl]"),function(x){return x.dataset.slug===p[0]&&x.dataset.ver===p[1]})[0];
    if(b)T.download(b)})}
  // tombol akun di topbar
  T.session().then(function(s){
    [].forEach.call(document.querySelectorAll("#tbAccBtn,.mm-login"),function(a){
      var span=a.querySelector("span");
      if(s){a.setAttribute("href","#");if(span)span.textContent=L.out;else a.lastChild.textContent=L.out;
        a.addEventListener("click",function(e){e.preventDefault();sb.auth.signOut().then(function(){location.reload()})})}
      else a.setAttribute("href",T.loginUrl(location.pathname+location.search.replace(/[?&]dl=[^&]*/,"")))});window.gwmReveal&&window.gwmReveal("acc")})
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
