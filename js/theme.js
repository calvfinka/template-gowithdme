/* Tema terang/gelap. Dimuat di <head> supaya tidak berkedip. Pilihan diingat; awalnya selalu terang. */
(function(){
  var K="gwm-theme",root=document.documentElement,pref=null;
  try{pref=localStorage.getItem(K)}catch(e){}
  var tm=document.querySelector('meta[name="theme-color"]');
  function set(t,save){root.setAttribute("data-theme",t);root.style.colorScheme=t;if(tm)tm.setAttribute("content",t==="dark"?"#161618":"#ffffff");if(save){try{localStorage.setItem(K,t)}catch(e){}}}
  set(pref==="dark"||pref==="light"?pref:"light");
  /* Kunjungan pertama selalu TERANG: tidak mengikuti pengaturan gelap/terang HP. Hanya pilihan manual (tombol tema) yang diingat. */
  /* anti-kedip: bagian yang diganti JS disembunyikan sampai siap (css/docs.css); pengaman 2,5 dtk bila data lambat/gagal */
  root.classList.add("gwm-w-acc","gwm-w-shop");
  window.gwmReveal=function(k){root.classList.remove("gwm-w-"+k)};
  setTimeout(function(){window.gwmReveal("acc");window.gwmReveal("shop")},2500);
  document.addEventListener("DOMContentLoaded",function(){
    if(!window.T)window.gwmReveal("acc");   /* halaman tanpa tombol akun / skrip gagal dimuat */
    if(!window.S)window.gwmReveal("shop");  /* halaman tanpa kartu/tombol dinamis */
    [].forEach.call(document.querySelectorAll("#theme,#mmTheme"),function(b){
      b.addEventListener("click",function(){set(root.getAttribute("data-theme")==="dark"?"light":"dark",true)});
    });
  });
})();
