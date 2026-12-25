(function(){
"use strict";
var lang=document.documentElement.lang==="bn"?"bn":"en";
var T={en:{sending:"Sending…",err:"Something went wrong. Please try WhatsApp instead.",auditOk:"Thank you! Your free SEO audit request is saved. We will review your website and contact you. For a faster reply, message us on WhatsApp:",docOk:"Thank you! Your profile is saved as Pending. Approval is given within 24 hours after review. First month is completely free. For any need, WhatsApp +8801939413702:",corrOk:"Thank you. Your correction/removal request is saved for admin review.",noDoc:"No doctor profiles are listed yet. Are you a doctor? List your profile — first month free, approval within 24 hours.",noMatch:"No approved doctor matches your search yet. Try a different area or specialty.",call:"Call / Appointment",featured:"Featured (Sponsored)",verified:"Verified",noBlog:"Articles are being prepared. Please check back soon.",read:"Read article",commentOk:"Thank you! Your comment is saved and will appear after admin approval."},
bn:{sending:"পাঠানো হচ্ছে…",err:"কিছু সমস্যা হয়েছে। অনুগ্রহ করে WhatsApp-এ যোগাযোগ করুন।",auditOk:"ধন্যবাদ! আপনার ফ্রি SEO অডিটের অনুরোধ সেভ হয়েছে। আমরা ওয়েবসাইট দেখে যোগাযোগ করব। দ্রুত উত্তরের জন্য WhatsApp-এ মেসেজ করুন:",docOk:"ধন্যবাদ! আপনার প্রোফাইল Pending হিসেবে সেভ হয়েছে। যাচাইয়ের পর ২৪ ঘণ্টার মধ্যে অনুমোদন দেওয়া হবে। প্রথম মাস সম্পূর্ণ ফ্রি। যেকোনো প্রয়োজনে WhatsApp +8801939413702:",corrOk:"ধন্যবাদ। আপনার সংশোধন/অপসারণের অনুরোধ অ্যাডমিন পর্যালোচনার জন্য সেভ হয়েছে।",noDoc:"এখনো কোনো ডাক্তারের প্রোফাইল তালিকাভুক্ত হয়নি। আপনি কি ডাক্তার? প্রোফাইল জমা দিন — প্রথম মাস ফ্রি, ২৪ ঘণ্টার মধ্যে অনুমোদন।",noMatch:"আপনার খোঁজের সঙ্গে মেলে এমন অনুমোদিত ডাক্তার এখনো নেই। অন্য এলাকা বা বিশেষজ্ঞ দিয়ে চেষ্টা করুন।",call:"কল / অ্যাপয়েন্টমেন্ট",featured:"Featured (Sponsored)",verified:"Verified",noBlog:"আর্টিকেল প্রস্তুত হচ্ছে। শীঘ্রই আবার দেখুন।",read:"আর্টিকেল পড়ুন",commentOk:"ধন্যবাদ! আপনার মন্তব্য সেভ হয়েছে, অ্যাডমিন অনুমোদনের পর প্রকাশ করা হবে।"}}[lang];
var burger=document.querySelector(".burger"),nav=document.querySelector("nav.main");
if(burger&&nav)burger.addEventListener("click",function(){nav.classList.toggle("open");burger.setAttribute("aria-expanded",nav.classList.contains("open"))});
// Dropdown sub-menus: tap/click toggles on touch + small screens (hover handles desktop via CSS)
document.querySelectorAll("nav.main .has-children > a").forEach(function(a){
 a.addEventListener("click",function(e){
  if(window.matchMedia("(hover: none), (max-width: 820px)").matches){
   var item=a.parentElement;
   if(!item.classList.contains("open")){e.preventDefault();
    document.querySelectorAll("nav.main .has-children.open").forEach(function(o){o.classList.remove("open");var l=o.querySelector("a");if(l)l.setAttribute("aria-expanded","false")});
    item.classList.add("open");a.setAttribute("aria-expanded","true");}
  }
 });
});
document.addEventListener("click",function(e){
 if(!e.target.closest("nav.main .has-children"))
  document.querySelectorAll("nav.main .has-children.open").forEach(function(o){o.classList.remove("open");var l=o.querySelector("a");if(l)l.setAttribute("aria-expanded","false")});
});
// GA4 / GSC from settings (SSR already injects both — never duplicate)
fetch("https://seo-service-by-ajay.vercel.app/api/app?action=settings-public").then(function(r){return r.json()}).then(function(s){
 if(s.gsc&&!document.querySelector('meta[name="google-site-verification"]')){var m=document.createElement("meta");m.name="google-site-verification";m.content=s.gsc;document.head.appendChild(m);}
 if(s.ga4&&!window.__gaLoaded&&/^G-[A-Z0-9]+$/i.test(s.ga4)){window.__gaLoaded=true;var sc=document.createElement("script");sc.async=true;sc.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(s.ga4);document.head.appendChild(sc);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",s.ga4);}
}).catch(function(){});
var WA_ICON='<svg class="social-icon" width="18" height="18" viewBox="0 0 24 24" role="img" aria-label="WhatsApp"><title>WhatsApp</title><path fill="#25D366" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"/></svg>';
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function handleForm(id,action,okText,extra){
 var f=document.getElementById(id);if(!f)return;
 f.addEventListener("submit",function(e){e.preventDefault();
  var btn=f.querySelector("button[type=submit]"),msg=f.querySelector(".msg");
  var data={};new FormData(f).forEach(function(v,k){if(k!=="photo")data[k]=v});
  data.lang=lang;if(extra)extra(data,f);
  function send(){btn.disabled=true;btn.textContent=T.sending;
   fetch("https://seo-service-by-ajay.vercel.app/api/app?action="+action,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
   .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
   .then(function(x){btn.disabled=false;
     if(x.ok){msg.className="msg ok";msg.innerHTML=esc(okText)+' <a href="https://wa.me/8801939413702" target="_blank" rel="noopener">WhatsApp +8801939413702</a>';f.reset();}
     else{msg.className="msg err";msg.textContent=(x.j&&x.j.error)||T.err;}})
   .catch(function(){btn.disabled=false;msg.className="msg err";msg.textContent=T.err;});}
  var file=f.querySelector("input[type=file]");
  if(file&&file.files&&file.files[0]){var rd=new FileReader();rd.onload=function(){data.photoData=rd.result;data.photoName=file.files[0].name;send()};rd.readAsDataURL(file.files[0]);}
  else send();
 });
}
handleForm("audit-form","submit-audit",T.auditOk);
handleForm("doctor-form","submit-doctor",T.docOk);
handleForm("correction-form","submit-correction",T.corrOk);
// Blog comment form (SSR-rendered on post pages; held for admin approval)
var cform=document.getElementById("comment-form");
if(cform){
 cform.addEventListener("submit",function(e){e.preventDefault();
  var btn=cform.querySelector("button[type=submit]"),msg=cform.querySelector(".msg");
  var data={postId:cform.dataset.postId||"",lang:lang};
  new FormData(cform).forEach(function(v,k){data[k]=v});
  btn.disabled=true;btn.textContent=T.sending;
  fetch("https://seo-service-by-ajay.vercel.app/api/app?action=submit-comment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
  .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
  .then(function(x){btn.disabled=false;
   if(x.ok){msg.className="msg ok";msg.textContent=T.commentOk;cform.reset();}
   else{msg.className="msg err";msg.textContent=(x.j&&x.j.error)||T.err;}})
  .catch(function(){btn.disabled=false;msg.className="msg err";msg.textContent=T.err;});
 });
}
// Doctors directory
var dwrap=document.getElementById("doctor-results");
if(dwrap){
 var sel={country:document.getElementById("f-country"),district:document.getElementById("f-district"),area:document.getElementById("f-area"),specialty:document.getElementById("f-specialty"),q:document.getElementById("f-q")};
 function fill(el,vals){if(!el)return;var cur=el.value;el.innerHTML='<option value="">'+esc(el.dataset.all||"All")+"</option>"+vals.map(function(v){return'<option value="'+esc(v)+'">'+esc(v)+"</option>"}).join("");el.value=cur;}
 function load(){
  var p=new URLSearchParams();Object.keys(sel).forEach(function(k){if(sel[k]&&sel[k].value)p.set(k,sel[k].value)});
  fetch("https://seo-service-by-ajay.vercel.app/api/app?action=doctors&"+p.toString()).then(function(r){return r.json()}).then(function(d){
   fill(sel.country,d.options.countries);fill(sel.district,d.options.districts);fill(sel.area,d.options.areas);fill(sel.specialty,d.options.specialties);
   if(!d.doctors.length){dwrap.innerHTML='<div class="empty"><p>'+esc(d.total===0?T.noDoc:T.noMatch)+'</p><p><a class="btn" href="'+(lang==="bn"?"/bn":"")+'https://seo-service-by-ajay.vercel.app/doctors/list-your-profile">'+(lang==="bn"?"প্রোফাইল জমা দিন":"List Your Profile")+"</a></p></div>";return;}
   dwrap.innerHTML='<div class="grid">'+d.doctors.map(function(x){
    var url=(lang==="bn"?"https://seo-service-by-ajay.vercel.app/bn/doctors/":"https://seo-service-by-ajay.vercel.app/doctors/")+x.slug;
    return '<article class="card doc-card">'+(x.hasPhoto?'<img src="https://seo-service-by-ajay.vercel.app/api/app?action=photo&id='+x.id+'" alt="'+esc(x.name)+'" width="96" height="96" loading="lazy">':"")+
    "<h3><a href=\""+url+'">'+esc(x.name)+"</a></h3>"+
    (x.featured?'<span class="badge gold">'+T.featured+"</span>":"")+(x.verified?'<span class="badge ver">✓ '+T.verified+"</span>":"")+
    "<p>"+esc(x.degree)+"<br><strong>"+esc(x.specialty)+"</strong><br>"+esc(x.chamber)+", "+esc(x.area)+", "+esc(x.district)+"</p>"+
    '<p><a class="btn blue" href="tel:'+esc(x.phone)+'">'+T.call+"</a> "+(x.whatsapp?'<a class="btn ghost wa-btn" href="https://wa.me/'+esc(String(x.whatsapp).replace(/[^\d]/g,""))+'" target="_blank" rel="noopener">'+WA_ICON+" WhatsApp</a> ":"")+'<a class="more" href="'+url+'">'+(lang==="bn"?"প্রোফাইল দেখুন":"View profile")+" →</a></p></article>";
   }).join("")+"</div>";
  }).catch(function(){dwrap.innerHTML='<div class="empty">'+esc(T.err)+"</div>"});
 }
 Object.keys(sel).forEach(function(k){if(sel[k])sel[k].addEventListener(sel[k].tagName==="INPUT"?"input":"change",load)});
 load();
}
// Blog list (SSR fills #blog-results with data-ssr — only fetch as fallback)
var bwrap=document.getElementById("blog-results");
if(bwrap&&!bwrap.hasAttribute("data-ssr")&&!bwrap.querySelector(".card,.empty")){
 fetch("https://seo-service-by-ajay.vercel.app/api/app?action=blog-list&lang="+lang).then(function(r){return r.json()}).then(function(d){
  if(!d.posts.length){bwrap.innerHTML='<div class="empty">'+esc(T.noBlog)+"</div>";return;}
  bwrap.innerHTML='<div class="grid">'+d.posts.map(function(p){
   return '<article class="card"><h3><a href="'+(lang==="bn"?"https://seo-service-by-ajay.vercel.app/bn/blog/":"https://seo-service-by-ajay.vercel.app/blog/")+p.slug+'">'+esc(p.title)+"</a></h3><p>"+esc(p.excerpt)+'</p><a class="more" href="'+(lang==="bn"?"https://seo-service-by-ajay.vercel.app/bn/blog/":"https://seo-service-by-ajay.vercel.app/blog/")+p.slug+'">'+T.read+" →</a></article>";
  }).join("")+"</div>";
 }).catch(function(){bwrap.innerHTML='<div class="empty">'+esc(T.noBlog)+"</div>"});
}

// Elementor widgets: carousel scroll, counter animation, scroll animations
document.querySelectorAll("[data-el-scroll]").forEach(function(btn){
 btn.addEventListener("click",function(){
  var wrap=btn.closest(".el-carousel")||btn.parentElement;
  var track=wrap?wrap.querySelector(".el-carousel-track"):null;
  if(track)track.scrollBy({left:(+btn.getAttribute("data-el-scroll")||1)*track.clientWidth*0.9,behavior:"smooth"});
 });
});
if("IntersectionObserver" in window){
 var io=new IntersectionObserver(function(entries){
  entries.forEach(function(en){
   if(!en.isIntersecting)return;
   var el=en.target;el.classList.add("el-inview");io.unobserve(el);
   if(el.hasAttribute("data-count")){
    var target=parseFloat(el.getAttribute("data-count"))||0;
    var suffix=el.getAttribute("data-suffix")||"";
    var start=null;
    var step=function(ts){if(!start)start=ts;var p=Math.min(1,(ts-start)/1200);
     el.textContent=Math.round(target*p).toLocaleString()+suffix;
     if(p<1)requestAnimationFrame(step);};
    requestAnimationFrame(step);
   }
  });
 },{threshold:0.2});
 document.querySelectorAll(".el-anim-fade,.el-anim-slide,.el-anim-zoom,[data-count]").forEach(function(el){io.observe(el);});
}else{
 document.querySelectorAll(".el-anim-fade,.el-anim-slide,.el-anim-zoom").forEach(function(el){el.classList.add("el-inview");});
}
})();
