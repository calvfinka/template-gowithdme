/* Katalog otomatis: kartu beranda dan halaman produk.html?slug=... dibaca dari tabel tpl_products. */
(function(){
var T=window.T;if(!T)return;
var en=T.en,pre=en?"/en/":"/";
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n}
function link(c,href,x){var a=el("a",c,x);a.href=href;return a}
function safe(u){return /^(https:\/\/|\/(?!\/))/.test(u||"")?u:""}
function rp(n){return "Rp"+Number(n).toLocaleString("id-ID")}
function page(p){return p.slug==="gwm-drama"?pre+"gwm-drama.html":pre+"produk.html?slug="+encodeURIComponent(p.slug)}
function picture(p){var i=el("img");i.src=safe(p.image_url);i.alt=p.name;i.loading="lazy";i.style.cssText="width:100%;height:auto;border-radius:10px";return i}
function buyText(p){return p.price_idr>0?(en?"Buy ":"Beli ")+rp(p.price_idr):(en?"View":"Lihat")}
function buyUrl(p){return p.price_idr>0?pre+"beli.html?slug="+encodeURIComponent(p.slug):page(p)}
function card(p){
  var c=el("div","tpl-card card");c.setAttribute("data-product",p.slug);
  if(safe(p.image_url)){var a=link("",page(p));a.appendChild(picture(p));c.appendChild(a)}
  c.appendChild(el("h3","",p.name));c.appendChild(el("p","",p.tagline));
  var m=el("p","tpl-cta");m.appendChild(link("tpl-btn tpl-btn-pri",buyUrl(p),buyText(p)));m.appendChild(link("tpl-btn",page(p),en?"View details":"Lihat detail"));c.appendChild(m);
  return c}
function list(rows){
  var g=document.querySelector(".tpl-list");if(!g)return;
  /* kartu statis yang produknya belum aktif: jangan tawarkan tombol Beli */
  [].forEach.call(g.querySelectorAll("[data-product]"),function(old){
    if(rows.some(function(p){return p.slug===old.getAttribute("data-product")}))return;
    var b=old.querySelector(".tpl-btn-pri");if(b){b.textContent=en?"Coming soon":"Segera hadir";b.removeAttribute("href");b.setAttribute("aria-disabled","true");b.style.opacity=".55"}
  });
  rows.forEach(function(p){
    if(p.slug==="gwm-majalah")return;
    var old=g.querySelector('[data-product="'+p.slug+'"]');
    if(!old)return g.appendChild(card(p));
    var b=old.querySelector(".tpl-btn-pri");if(b){b.textContent=buyText(p);b.href=buyUrl(p)}
    old.querySelector("h3").textContent=p.name;
    var img=old.querySelector("img");if(img&&safe(p.image_url))img.src=p.image_url;
  })}
function detail(box,rows){
  var p=rows.filter(function(x){return x.slug===T.q("slug")})[0];
  box.textContent="";
  if(!p)return box.appendChild(el("p","sh-empty",en?"Template not found.":"Template tidak ditemukan."));
  document.title=p.name+" | GoWithDME Template";
  var h=el("header","tpl-hero");h.appendChild(el("h1","",p.name));h.appendChild(el("p","tpl-lead",p.description||p.tagline));
  var buy=el("div");buy.setAttribute("data-buybox",p.slug);h.appendChild(buy);
  if(safe(p.demo_url)){var d=link("tpl-btn",p.demo_url,en?"View demo":"Lihat Demo");d.target="_blank";d.rel="noopener";h.appendChild(d)}
  box.appendChild(h);
  if(safe(p.image_url)){var s=el("section"),w=el("div");w.style.maxWidth="420px";w.appendChild(picture(p));s.appendChild(el("h2","",en?"Preview":"Pratinjau"));s.appendChild(w);box.appendChild(s)}
  var f=String(p.features||"").split("\n").map(function(x){return x.trim()}).filter(Boolean);
  if(f.length){var s2=el("section"),u=el("ul");s2.appendChild(el("h2","",en?"Features":"Fitur"));f.forEach(function(x){u.appendChild(el("li","",x))});s2.appendChild(u);box.appendChild(s2)}
}
/* shop.js menunggu TPL_READY, jadi kotak beli dibuat dulu */
var prev=window.TPL_READY;
var mine=T.sb.from("tpl_products").select("*").eq("is_active",true).order("sort").order("created_at").then(function(r){
  var box=document.getElementById("produk");
  if(r.error){if(box)box.textContent=en?"Failed to load. Reload the page.":"Gagal memuat. Muat ulang halaman.";return}
  if(box)detail(box,r.data);else list(r.data);
},function(){});
window.TPL_READY=Promise.all([prev,mine]);
})();
