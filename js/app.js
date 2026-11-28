(function(){
var C=window.TPL_CONFIG,sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
var T={sb:sb,C:C};
T.$=function(s,r){return(r||document).querySelector(s)};
T.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
T.date=function(d){try{return new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}};
T.q=function(k){return new URLSearchParams(location.search).get(k)};
T.here=function(){return location.pathname.split('/').pop()+location.search};
T.safeNext=function(n){return n&&/^[A-Za-z0-9_.\-]+\.html(\?[\w=&.%\-]*)?$/.test(n)?n:'index.html'};
T.session=function(){return sb.auth.getSession().then(function(r){return r.data.session})};
T.header=function(){
  var h=document.getElementById('hdr');if(!h)return;
  h.innerHTML='<header class="top"><div class="wrap"><a class="logo" href="index.html"><img src="assets/favicon.svg" alt="" width="26" height="26"><span>GoWith<b>DME</b> Template</span></a><nav class="main"><a class="l" href="index.html">Template</a><a class="l" href="patch.html">Patch notes</a><a class="l opt" href="'+T.esc(C.BLOG_SITE)+'">Blog</a><span id="au"></span></nav></div></header>';
  T.session().then(paint);sb.auth.onAuthStateChange(function(_e,s){paint(s)});
  function paint(s){var a=document.getElementById('au');if(!a)return;
    if(s){a.innerHTML='<button class="btn sm" type="button">Keluar</button>';a.firstChild.onclick=function(){sb.auth.signOut().then(function(){location.reload()})}}
    else a.innerHTML='<a class="btn p sm" href="login.html?next='+encodeURIComponent(T.here())+'">Masuk</a>'}
};
T.footer=function(){var f=document.getElementById('ftr');if(f)f.innerHTML='<footer><div class="wrap"><span>© 2026 GoWithDME</span><span><a href="'+T.esc(C.MAIN_SITE)+'">gowithdme.com</a> · <a href="'+T.esc(C.BLOG_SITE)+'">blog</a> · <a href="'+T.esc(C.MAIN_SITE)+'/id/terms">Syarat</a> · <a href="'+T.esc(C.MAIN_SITE)+'/id/privacy">Privasi</a></span></div></footer>'};
T.latest=function(vs){return(vs||[]).filter(function(v){return v.is_latest})[0]||(vs||[])[0]};
T.download=function(v,btn){
  return T.session().then(function(s){
    if(!s){location.href='login.html?next='+encodeURIComponent('t.html?s='+encodeURIComponent(v.slug)+'&dl='+v.id);return}
    if(btn)btn.disabled=true;
    return sb.rpc('tpl_download',{p_version:v.id}).then(function(r){
      if(r.error)throw r.error;
      return sb.storage.from('templates').createSignedUrl(r.data,120,{download:true})
    }).then(function(r){
      if(r.error)throw r.error;
      var a=document.createElement('a');a.href=r.data.signedUrl;a.download='';document.body.appendChild(a);a.click();a.remove()
    }).catch(function(e){alert('Gagal mengunduh: '+(e.message||e))}).then(function(){if(btn)btn.disabled=false})
  })
};
window.T=T;
})();
