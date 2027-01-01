/* Ulasan pembeli template. Pasang setelah supabase.js, config.js, app.js. */
(function(){
"use strict";
var slug=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
var host=document.querySelector("main");
if(!host||!slug||!window.T||!window.T.sb)return;
var sb=window.T.sb;
var en=document.documentElement.lang==="en";
function t(id,e){return en?e:id}
function el(tag,text,cls){var n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function stars(n){var r=Math.round(n);return "★★★★★".slice(0,r)+"☆☆☆☆☆".slice(0,5-r)}
var css=el("style",".rv{max-width:720px;margin:32px auto;padding:0 16px}.rv-card{border:1px solid rgba(128,128,128,.3);border-radius:14px;padding:14px;margin:10px 0;overflow-wrap:anywhere}.rv-s{color:#e8a100;letter-spacing:2px}.rv input,.rv select,.rv textarea{width:100%;box-sizing:border-box;margin:6px 0;padding:10px;border-radius:10px;border:1px solid rgba(128,128,128,.4);background:transparent;color:inherit;font:inherit}.rv option{color:#111}.rv button{padding:10px 18px;margin:6px 8px 0 0;border:0;border-radius:10px;background:#0f5c46;color:#fff;font:inherit;cursor:pointer}");
document.head.appendChild(css);
var box=el("section",null,"rv");host.appendChild(box);

function card(r){var c=el("div",null,"rv-card");c.appendChild(el("div",stars(r.rating),"rv-s"));c.appendChild(el("strong",r.name));c.appendChild(el("p",r.body));return c}

function seo(d){
  [].forEach.call(document.querySelectorAll('script[type="application/ld+json"]'),function(s){
    try{var root=JSON.parse(s.textContent),j=(root["@graph"]||[root]).filter(function(x){return x["@type"]==="Product"||x["@type"]==="SoftwareApplication"})[0];if(!j)return;
      if(d.count>0){
        j.aggregateRating={"@type":"AggregateRating",ratingValue:d.average,reviewCount:d.count,bestRating:5,worstRating:1};
        j.review=d.items.slice(0,5).map(function(r){return{"@type":"Review",author:{"@type":"Person",name:r.name},datePublished:r.created_at.slice(0,10),reviewBody:r.body,reviewRating:{"@type":"Rating",ratingValue:r.rating,bestRating:5,worstRating:1}}});
      }else{delete j.aggregateRating;delete j.review}
      s.textContent=JSON.stringify(root);
    }catch(e){}
  });
}

function form(mine){
  var f=el("div",null,"rv-card");
  f.appendChild(el("strong",mine?t("Ubah ulasanmu","Edit your review"):t("Tulis ulasan","Write a review")));
  if(mine&&mine.status!=="approved")f.appendChild(el("p",mine.status==="pending"?t("Ulasanmu menunggu moderasi.","Your review is awaiting moderation."):t("Ulasanmu belum bisa ditampilkan. Silakan perbaiki.","Your review was not published. Please revise it.")));
  var sel=el("select");[5,4,3,2,1].forEach(function(n){var o=el("option",stars(n)+" ("+n+")");o.value=n;sel.appendChild(o)});
  var nm=el("input");nm.maxLength=40;nm.placeholder=t("Nama yang ditampilkan","Display name");
  var bd=el("textarea");bd.maxLength=800;bd.rows=4;bd.placeholder=t("Pengalamanmu memakai template ini (min. 10 huruf)","Your experience with this template (min. 10 characters)");
  if(mine){sel.value=mine.rating;nm.value=mine.name;bd.value=mine.body}
  sel.setAttribute("aria-label",t("Bintang","Stars"));
  var b=el("button",t("Kirim","Submit")),m=el("p");m.setAttribute("role","status");
  b.onclick=function(){
    if(nm.value.trim().length<2||bd.value.trim().length<10){m.textContent=t("Isi nama (min. 2) dan ulasan (min. 10 huruf).","Enter a name (min. 2) and a review (min. 10 characters).");return}
    b.disabled=true;
    sb.rpc("tpl_review_submit",{p_slug:slug,p_rating:+sel.value,p_name:nm.value,p_body:bd.value}).then(function(r){
      if(r.error){b.disabled=false;m.textContent=t("Gagal mengirim. Coba lagi.","Could not submit. Try again.");return}
      load();
    });
  };
  [sel,nm,bd,b,m].forEach(function(x){f.appendChild(x)});return f;
}

function admin(p){
  var c=card(p);
  [[true,"Setujui"],[false,"Tolak"]].forEach(function(a){
    var b=el("button",a[1]);
    b.onclick=function(){b.disabled=true;sb.rpc("tpl_review_moderate",{p_id:p.id,p_ok:a[0],p_seen:p.updated_at}).then(function(r){if(r.error)alert("Gagal, memuat ulang ulasan.");load()})};
    c.appendChild(b);
  });
  return c;
}

var seq=0;
function load(){
  var my=++seq;
  sb.rpc("tpl_review_page",{p_slug:slug}).then(function(r){
    if(my!==seq)return;
    if(r.error||!r.data){box.textContent=t("Ulasan belum bisa dimuat.","Reviews could not be loaded.");return}
    var d=r.data;box.textContent="";
    box.appendChild(el("h2",t("Ulasan pembeli","Buyer reviews")));
    if(d.count>0){var h=el("p");h.appendChild(el("span",stars(d.average),"rv-s"));h.appendChild(document.createTextNode(" "+d.average+" / 5 · "+d.count+t(" ulasan"," reviews")));box.appendChild(h)}
    else box.appendChild(el("p",t("Belum ada ulasan.","No reviews yet.")));
    d.items.forEach(function(x){box.appendChild(card(x))});
    if(d.can_review)box.appendChild(form(d.mine));
    else{var p=el("p",t("Ulasan hanya untuk pembeli. ","Only buyers can review. ")),a=el("a",t("Masuk","Sign in"));a.href=(en?"/en":"")+"/login.html";sb.auth.getSession().then(function(s){if(!s.data.session)p.appendChild(a)});box.appendChild(p)}
    if(d.pending.length){box.appendChild(el("h3","Menunggu moderasi (admin)"));d.pending.forEach(function(x){box.appendChild(admin(x))})}
    seo(d);
  });
}
load();
sb.auth.onAuthStateChange(function(e){if(e==="SIGNED_IN"||e==="SIGNED_OUT")setTimeout(load,0)});
})();
