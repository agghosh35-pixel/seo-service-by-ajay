var __API_BASE=(location.hostname.endsWith('.pages.dev')?'':'https://seo-service-by-ajay.vercel.app');
/* Admin CMS part 1/2 (helpers, dashboard, editors, Rank Math SEO) */
"use strict";
/* ================= helpers ================= */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function arr(v){return Array.isArray(v)?v:[];}
function obj(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{};}
function slugify(s){return String(s||"").toLowerCase().trim().replace(/['’]/g,"").replace(/[^a-z0-9\u0980-\u09FF]+/g,"-").replace(/^-+|-+$/g,"").slice(0,120);}
function stripHtml(h){return String(h||"").replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/\s+/g," ").trim();}
function wordsOf(t){t=stripHtml(t);return t?t.split(/\s+/).filter(Boolean):[];}
function fmtDate(v){if(!v)return "—";var d=new Date(v);return isNaN(d)?String(v):d.toLocaleString();}
function fmtSize(n){n=+n||0;if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";return (n/1048576).toFixed(2)+" MB";}
function debounce(fn,ms){var t;return function(){var a=arguments,c=this;clearTimeout(t);t=setTimeout(function(){fn.apply(c,a);},ms||250);};}
function download(name,content,type){var b=new Blob([content],{type:type||"application/json"});var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);}
var SITE="https://seo-service-by-ajay.vercel.app";
function mediaUrl(id,filename){return "https://seo-service-by-ajay.vercel.app/media/"+encodeURIComponent(id)+(filename?"/"+encodeURIComponent(filename):"");}
function imgSrc(v){if(!v)return "";v=String(v);var m=v.match(/action=media-file&(?:amp;)?id=([^&\s"']+)/);if(m)return mediaUrl(decodeURIComponent(m[1]));if(/^https?:\/\//i.test(v)||v.charAt(0)==="/"||v.indexOf("data:")===0)return v;return mediaUrl(v);}

/* ================= i18n ================= */
var LANG="en";try{LANG=localStorage.getItem("cms-lang")||"en";}catch(e){}
var I18N={
en:{dashboard:"Dashboard",pages:"Pages",posts:"Posts",categories:"Categories",tags:"Tags",services:"Services",industries:"Industries",media:"Media",doctors:"Doctors",leads:"Leads & Forms",comments:"Comments",menus:"Menus",appearance:"Appearance",seo:"SEO (Rank Math)",users:"Users",settings:"Settings",tools:"Tools",profile:"Profile",viewSite:"View Site",logout:"Logout",login:"Login",username:"Username",password:"Password",setup:"Set up admin account",setupNote:"First-time setup: choose a strong password (min 8 characters). Username: admin.",loginNote:"Sign in to manage the website.",welcome:"Welcome back",save:"Save",saved:"Saved",saving:"Saving…",delete:"Delete",edit:"Edit",preview:"Preview",addNew:"Add New",search:"Search…",allStatus:"All statuses",allLang:"All languages",bulkApply:"Apply",publish:"Publish",draft:"Draft",scheduled:"Scheduled",status:"Status",title:"Title",slug:"Slug",language:"Language",date:"Date",actions:"Actions",seoScore:"SEO Score",cancel:"Cancel",confirm:"Confirm",upload:"Upload",quickActions:"Quick actions",recentActivity:"Recent activity",pendingItems:"Needs attention",newPage:"New Page",newPost:"New Post",newService:"New Service",uploadMedia:"Upload media",noItems:"No items found.",perPage:"per page",prev:"Prev",next:"Next",selected:"selected",areYouSure:"Are you sure?",cannotUndo:"This cannot be undone.",excerpt:"Excerpt",featuredImage:"Featured image",chooseImage:"Choose / upload image",removeImage:"Remove image",template:"Template",author:"Author name",order:"Order",content:"Content",included:"What's included (one per line)",faq:"FAQ",addFaq:"Add FAQ",question:"Question",answer:"Answer",intro:"Intro",who:"Who it's for",problem:"The problem",name:"Name",description:"Description",parent:"Parent",none:"None",autosaveDraft:"Draft auto-saved in this browser",restoreDraft:"A newer local draft exists.",restore:"Restore",discard:"Discard",viewAll:"View all"},
bn:{dashboard:"ড্যাশবোর্ড",pages:"পেজ",posts:"পোস্ট",categories:"ক্যাটাগরি",tags:"ট্যাগ",services:"সার্ভিস",industries:"ইন্ডাস্ট্রি",media:"মিডিয়া",doctors:"ডাক্তার",leads:"লিড ও ফর্ম",comments:"কমেন্ট",menus:"মেনু",appearance:"অ্যাপিয়ারেন্স",seo:"SEO (Rank Math)",users:"ইউজার",settings:"সেটিংস",tools:"টুলস",profile:"প্রোফাইল",viewSite:"সাইট দেখুন",logout:"লগআউট",login:"লগইন",username:"ইউজারনেম",password:"পাসওয়ার্ড",setup:"অ্যাডমিন অ্যাকাউন্ট সেটআপ",setupNote:"প্রথমবার সেটআপ: শক্তিশালী পাসওয়ার্ড দিন (কমপক্ষে ৮ অক্ষর)। ইউজারনেম: admin।",loginNote:"ওয়েবসাইট পরিচালনা করতে লগইন করুন।",welcome:"স্বাগতম",save:"সেভ করুন",saved:"সেভ হয়েছে",saving:"সেভ হচ্ছে…",delete:"ডিলিট",edit:"এডিট",preview:"প্রিভিউ",addNew:"নতুন যোগ করুন",search:"খুঁজুন…",allStatus:"সব স্ট্যাটাস",allLang:"সব ভাষা",bulkApply:"প্রয়োগ করুন",publish:"প্রকাশিত",draft:"ড্রাফট",scheduled:"শিডিউল",status:"স্ট্যাটাস",title:"শিরোনাম",slug:"স্লাগ",language:"ভাষা",date:"তারিখ",actions:"অ্যাকশন",seoScore:"SEO স্কোর",cancel:"বাতিল",confirm:"নিশ্চিত করুন",upload:"আপলোড",quickActions:"দ্রুত অ্যাকশন",recentActivity:"সাম্প্রতিক কার্যকলাপ",pendingItems:"মনোযোগ প্রয়োজন",newPage:"নতুন পেজ",newPost:"নতুন পোস্ট",newService:"নতুন সার্ভিস",uploadMedia:"মিডিয়া আপলোড",noItems:"কোনো আইটেম পাওয়া যায়নি।",perPage:"প্রতি পেজে",prev:"আগের",next:"পরের",selected:"নির্বাচিত",areYouSure:"আপনি কি নিশ্চিত?",cannotUndo:"এটি ফেরানো যাবে না।",excerpt:"সারসংক্ষেপ",featuredImage:"ফিচার্ড ছবি",chooseImage:"ছবি বেছে নিন / আপলোড",removeImage:"ছবি সরান",template:"টেমপ্লেট",author:"লেখকের নাম",order:"ক্রম",content:"কনটেন্ট",included:"যা যা অন্তর্ভুক্ত (প্রতি লাইনে একটি)",faq:"সাধারণ প্রশ্ন (FAQ)",addFaq:"FAQ যোগ করুন",question:"প্রশ্ন",answer:"উত্তর",intro:"ভূমিকা",who:"কার জন্য",problem:"সমস্যা",name:"নাম",description:"বিবরণ",parent:"প্যারেন্ট",none:"নেই",autosaveDraft:"ড্রাফট এই ব্রাউজারে অটো-সেভ হয়েছে",restoreDraft:"নতুন একটি লোকাল ড্রাফট আছে।",restore:"ফিরিয়ে আনুন",discard:"বাদ দিন",viewAll:"সব দেখুন"}};
function t(k){return (I18N[LANG]&&I18N[LANG][k])||I18N.en[k]||k;}
function setLang(l){LANG=l;try{localStorage.setItem("cms-lang",l);}catch(e){}render();}

/* ================= API ================= */
function api(action,body){
  var opts={method:body!==undefined?"POST":"GET",headers:{},credentials:"same-origin"};
  if(body!==undefined){opts.headers["Content-Type"]="application/json";opts.headers["X-CMS"]="1";opts.body=JSON.stringify(body||{});}
  return fetch(__API_BASE+"/api/app?action="+encodeURIComponent(action),opts).then(function(r){
    return r.text().then(function(txt){var j={};try{j=txt?JSON.parse(txt):{};}catch(e){j={error:txt};}
      if(!r.ok)throw new Error(j.error||("Request failed ("+r.status+")"));return j;});
  });
}

/* ================= toast / modal / confirm ================= */
function toast(msg,kind){var box=$("#toasts");if(!box)return;var d=document.createElement("div");d.className="toast "+(kind||"");d.textContent=msg;box.appendChild(d);setTimeout(function(){d.style.opacity="0";setTimeout(function(){d.remove();},300);},4200);}
function openModal(html,wide){var root=$("#modal-root");root.innerHTML='<div class="modal-back" role="dialog" aria-modal="true"><div class="modal'+(wide?" wide":"")+'">'+html+"</div></div>";
  $(".modal-back",root).addEventListener("mousedown",function(e){if(e.target===e.currentTarget)closeModal();});return $(".modal",root);}
function closeModal(){$("#modal-root").innerHTML="";}
function confirmDlg(message){return new Promise(function(res){var m=openModal("<h2>"+esc(t("areYouSure"))+"</h2><p>"+esc(message)+"</p><p class='mut small'>"+esc(t("cannotUndo"))+"</p><div class='actions'><button class='btn ghost' data-x='0'>"+esc(t("cancel"))+"</button><button class='btn danger' data-x='1'>"+esc(t("confirm"))+"</button></div>");
  $$("[data-x]",m).forEach(function(b){b.onclick=function(){closeModal();res(b.dataset.x==="1");};});});}
function busy(btn,on,label){if(!btn)return;if(on){btn.dataset.orig=btn.innerHTML;btn.disabled=true;btn.innerHTML='<span class="spinner"></span> '+esc(label||t("saving"));}
  else{btn.disabled=false;if(btn.dataset.orig)btn.innerHTML=btn.dataset.orig;}}

/* ================= SEO score engine (Rank Math-style) =================
   ctx: {title, slug, body(html), excerpt, featuredImage, featuredImageAlt,
         imageAlts:[], seo:{...}, usedKeywords:[], h1, titleIsH1}
   h1 = explicit H1 field; titleIsH1 = template renders title/name as the
   H1 (posts/services/industries), so any body H1 is an extra duplicate.
   Pages render the body H1 (or h1 field / title fallback) as the one H1.
   Returns {score:0-100, checks:[{id,pass,label,tip,weight}]} — EN + BN. */
var SEO_STOP_WORDS=["a","an","the","and","or","of","to","in","on","for","with","by","at","from","is","are","was","were","be","been","how","what","why","when","where","which","who","this","that","it","its","as","into","your","you","our","we","i","my","me","do","does","can","will","should","ekti","ebong","o","er","te","theke","jonno","kivabe","ki","keno"];
function decodeAttr(v){return String(v==null?"":v).replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&amp;/gi,"&");}
function imgAttr(tag,name){var m=String(tag).match(new RegExp("\\b"+name+"\\s*=\\s*\"([^\"]*)\"","i"))||String(tag).match(new RegExp("\\b"+name+"\\s*=\\s*'([^']*)'","i"))||String(tag).match(new RegExp("\\b"+name+"\\s*=\\s*([^\\s\"'=<>`]+)","i"));return m?decodeAttr(m[1]):"";}
function imageFilename(src,media){
  if(media&&media.filename)return String(media.filename);
  src=String(src||"");
  var idm=src.match(/[?&]id=([^&]+)/);if(idm&&typeof O!=="undefined"&&O){var rec=arr(O.media).find(function(x){return x.id===decodeURIComponent(idm[1]);});if(rec&&rec.filename)return rec.filename;}
  var cleanSrc=src.split(/[?#]/)[0];var seg=cleanSrc.split("/").filter(Boolean).pop()||"";
  try{seg=decodeURIComponent(seg);}catch(e){}
  return seg||"image";
}
function humanizeFilename(fn){
  var base=String(fn||"").replace(/\.[a-z0-9]{2,5}$/i,"").replace(/[-_]+/g," ").replace(/\s+/g," ").trim();
  if(!base||/^(img|image|photo|pic|dsc|media|untitled|screenshot)[\s\d]*$/i.test(base)||/^media[\s-]/i.test(base))return "";
  return base.charAt(0).toUpperCase()+base.slice(1);
}
/* Pure: list images in an HTML string (content + optional featured). */
function parseImagesFromHtml(html,featured){
  var out=[];
  if(featured&&featured.src)out.push({src:featured.src,alt:featured.alt||"",title:featured.title||"",
    caption:featured.caption||"",filename:imageFilename(featured.src,featured.media),
    size:featured.size||(featured.media&&featured.media.size)||0,
    width:featured.width||0,height:featured.height||0,featured:true});
  var tags=String(html||"").match(/<img\b[^>]*>/gi)||[];
  tags.forEach(function(tag){
    var src=imgAttr(tag,"src");
    out.push({src:src,alt:imgAttr(tag,"alt"),title:imgAttr(tag,"title"),caption:"",
      filename:imageFilename(src),size:0,
      width:+imgAttr(tag,"width")||0,height:+imgAttr(tag,"height")||0,featured:false});
  });
  return out;
}
/* Pure: warnings for a slug. Returns [{id,level:'warn'|'error',en,bn}] */
function urlWarnings(slug,kw,opts){
  opts=opts||{};var out=[];var raw=String(slug||"");var norm=slugify(raw);
  var bn=LANG==="bn";
  function push(id,level,en,bnTxt){out.push({id:id,level:level,msg:bn?bnTxt:en});}
  if(!opts.isHome&&!norm)push("empty","error","URL slug is empty — it will be generated from the title.","URL স্লাগ খালি — টাইটেল থেকে তৈরি হবে।");
  if(norm.length>75)push("long","warn","URL is long ("+norm.length+" chars) — keep the slug under 75 characters.","URL লম্বা ("+norm.length+" অক্ষর) — স্লাগ ৭৫ অক্ষরের নিচে রাখুন।");
  if(raw&&raw!==norm)push("format","warn","Slug will be cleaned to \""+norm+"\" (lowercase, hyphens only).","স্লাগ পরিষ্কার হয়ে \""+norm+"\" হবে (ছোট হাতের, শুধু হাইফেন)।");
  var stops=norm.split("-").filter(function(w){return SEO_STOP_WORDS.indexOf(w)>-1;});
  if(stops.length)push("stop","warn","Stop word(s) in URL: "+stops.join(", ")+" — removing them makes the URL shorter.","URL-এ স্টপ ওয়ার্ড আছে: "+stops.join(", ")+" — সরালে URL ছোট হবে।");
  if(/\d/.test(norm))push("numbers","warn","URL contains numbers — avoid dates/numbers unless they are essential.","URL-এ সংখ্যা আছে — জরুরি না হলে তারিখ/সংখ্যা এড়ান।");
  if(kw&&norm&&norm.indexOf(slugify(kw))===-1)push("kw","warn","Focus keyword is not in the URL slug.","ফোকাস কিওয়ার্ড URL স্লাগে নেই।");
  if(opts.duplicate)push("duplicate","error",opts.duplicateNote||"This slug is already used by another item.","এই স্লাগ অন্য আইটেমে ইতিমধ্যে ব্যবহৃত।");
  if(opts.originalSlug&&norm&&norm!==slugify(opts.originalSlug)&&!opts.isHome)
    push("changed","warn","Slug changed — saving creates a 301 redirect from the old URL to the new URL.","স্লাগ বদলেছে — সেভ করলে পুরনো URL থেকে নতুন URL-এ 301 redirect তৈরি হবে।");
  return out;
}
function seoScore(ctx){
  ctx=ctx||{};var seo=obj(ctx.seo);
  var kw=String(seo.focusKeyword||"").trim().toLowerCase();
  var title=String(ctx.title||""),seoTitle=String(seo.metaTitle||title||"");
  var metaDesc=String(seo.metaDescription||ctx.excerpt||"");
  var slug=String(ctx.slug||"").toLowerCase();
  var bodyHtml=String(ctx.body||""),bodyText=stripHtml(bodyHtml);
  var words=wordsOf(bodyText),wc=words.length;
  var low=bodyText.toLowerCase();
  var intro=words.slice(0,100).join(" ").toLowerCase();
  var headings=[];bodyHtml.replace(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi,function(m,g){headings.push(stripHtml(g).toLowerCase());return m;});
  var bodyH1s=[];bodyHtml.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi,function(m,g){bodyH1s.push(stripHtml(g));return m;});
  var explicitH1=String(ctx.h1||"").trim();
  var effectiveH1=explicitH1||bodyH1s[0]||(ctx.titleIsH1?title:"");
  var totalH1=ctx.titleIsH1?1+bodyH1s.length:Math.max(1,bodyH1s.length);
  var h1Len=Array.from(effectiveH1).length;
  var imgTags=bodyHtml.match(/<img\b[^>]*>/gi)||[];
  /* ctx.images (from the Image SEO section) carries media size/dimensions;
     otherwise parse the body HTML + featured image. */
  var images=Array.isArray(ctx.images)?ctx.images:parseImagesFromHtml(bodyHtml,
    ctx.featuredImage?{src:ctx.featuredImage,alt:ctx.featuredImageAlt||"",
      title:ctx.featuredImageTitle||"",caption:ctx.featuredImageCaption||""}:null);
  var alts=images.map(function(im){return String(im.alt||"");});
  arr(ctx.imageAlts).forEach(function(a){alts.push(String(a));});
  var missingAlt=images.filter(function(im){return !String(im.alt||"").trim();}).length;
  var oversized=images.filter(function(im){return (+im.size||0)>500*1024||(+im.width||0)>2400;}).length;
  var links=[];bodyHtml.replace(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>/gi,function(m,href){links.push({href:href,tag:m});return m;});
  var internal=links.filter(function(l){return /^(\/|#)/.test(l.href)||l.href.indexOf("seo-service-by-ajay")>-1;});
  var external=links.filter(function(l){return /^https?:\/\//i.test(l.href)&&l.href.indexOf("seo-service-by-ajay")===-1;});
  var extDofollow=external.filter(function(l){return !/rel\s*=\s*["'][^"']*nofollow/i.test(l.tag);});
  var kwCount=0,density=0;
  if(kw&&wc){var idx=0;while(true){var p=low.indexOf(kw,idx);if(p<0)break;kwCount++;idx=p+kw.length;}
    density=(kwCount/wc)*100;}
  var paras=bodyHtml.split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>/i).map(stripHtml).filter(Boolean);
  if(!paras.length&&bodyText)paras=[bodyText];
  var longParas=paras.filter(function(p){return wordsOf(p).length>150;}).length;
  var sentences=bodyText.split(/[.!?।]+/).map(function(s){return s.trim();}).filter(Boolean);
  var longSent=sentences.filter(function(s){return wordsOf(s).length>25;}).length;
  var transitions=["however","therefore","because","also","first","second","finally","for example","in addition","moreover","meanwhile","তবে","কারণ","তাই","এছাড়া","প্রথমে","অবশেষে","উদাহরণস্বরূপ","অন্যদিকে","ফলে"];
  var transCount=transitions.filter(function(w){return low.indexOf(w)>-1;}).length;
  var hasVideo=/<iframe|<video|youtube\.com|youtu\.be|vimeo/i.test(bodyHtml);
  var hasToc=/table of contents|সূচিপত্র|id\s*=\s*["']toc/i.test(bodyHtml)||headings.length>=3;
  var used=arr(ctx.usedKeywords).map(function(k){return String(k).trim().toLowerCase();});
  var kwSlug=slugify(kw);
  var C=[];
  function add(id,pass,w,en,bn,tipEn,tipBn){C.push({id:id,pass:!!pass,weight:w,label:LANG==="bn"?bn:en,tip:LANG==="bn"?tipBn:tipEn});}
  add("kw-set",!!kw,4,"Focus keyword is set","ফোকাস কিওয়ার্ড দেওয়া আছে","Add the main keyword people search for.","মানুষ যে কিওয়ার্ড খোঁজে সেটি দিন।");
  add("kw-title",kw&&seoTitle.toLowerCase().indexOf(kw)>-1,9,"Focus keyword in SEO title","SEO টাইটেলে ফোকাস কিওয়ার্ড আছে","Put the focus keyword near the start of the SEO title.","SEO টাইটেলের শুরুতে ফোকাস কিওয়ার্ড রাখুন।");
  add("kw-meta",kw&&metaDesc.toLowerCase().indexOf(kw)>-1,7,"Focus keyword in meta description","মেটা ডেসক্রিপশনে ফোকাস কিওয়ার্ড আছে","Use the focus keyword naturally in the meta description.","মেটা ডেসক্রিপশনে স্বাভাবিকভাবে কিওয়ার্ড ব্যবহার করুন।");
  var kwWords=kw.split(/\s+/).filter(Boolean);
  var slugHit=kwWords.length?kwWords.filter(function(w){return slug.indexOf(slugify(w))>-1;}).length/kwWords.length:0;
  add("kw-slug",kw&&(slug.indexOf(kwSlug)>-1||slugHit>=0.6),7,"Focus keyword in URL slug","URL স্লাগে ফোকাস কিওয়ার্ড আছে","Keep the slug short and include the keyword.","স্লাগ ছোট রাখুন এবং কিওয়ার্ড রাখুন।");
  var slugNorm=slugify(slug);
  var slugStops=slugNorm.split("-").filter(function(w){return SEO_STOP_WORDS.indexOf(w)>-1;});
  add("url-length",!!ctx.isHome||(slugNorm.length>=3&&slugNorm.length<=75),3,"URL slug length: "+slugNorm.length+" chars (3–75)","URL স্লাগের দৈর্ঘ্য: "+slugNorm.length+" অক্ষর (৩–৭৫)","Keep the URL short and descriptive — under 75 characters.","URL ছোট ও বর্ণনামূলক রাখুন — ৭৫ অক্ষরের নিচে।");
  add("url-clean",!!ctx.isHome||(slugNorm&&slug===slugNorm&&!slugStops.length&&!/\d/.test(slugNorm)),3,"URL is clean (lowercase hyphens, no stop words/numbers)"+(slugStops.length?": stop words "+slugStops.join(", "):"")+( /\d/.test(slugNorm)?", contains numbers":""),"URL পরিষ্কার (ছোট হাতের হাইফেন, স্টপ ওয়ার্ড/সংখ্যা নেই)"+(slugStops.length?": স্টপ ওয়ার্ড "+slugStops.join(", "):"")+( /\d/.test(slugNorm)?", সংখ্যা আছে":""),"Use lowercase words separated by hyphens; drop stop words (the, and, of…) and numbers/dates.","ছোট হাতের শব্দ হাইফেন দিয়ে জুড়ুন; স্টপ ওয়ার্ড (the, and, of…) ও সংখ্যা/তারিখ বাদ দিন।");
  add("url-unique",!ctx.duplicateSlug,4,"URL slug is unique (not used by another item)","URL স্লাগ অনন্য (অন্য আইটেমে ব্যবহৃত নয়)","This slug already exists — choose a different slug so URLs don't clash.","এই স্লাগ ইতিমধ্যে আছে — URL সংঘর্ষ এড়াতে আলাদা স্লাগ বেছে নিন।");
  add("kw-intro",kw&&intro.indexOf(kw)>-1,8,"Focus keyword in introduction (first 100 words)","ভূমিকায় ফোকাস কিওয়ার্ড আছে (প্রথম ১০০ শব্দ)","Mention the keyword in the first paragraph.","প্রথম অনুচ্ছেদে কিওয়ার্ড উল্লেখ করুন।");
  add("kw-heading",kw&&headings.some(function(h){return h.indexOf(kw)>-1;}),6,"Focus keyword in a subheading (H2/H3)","সাবহেডিংয়ে (H2/H3) ফোকাস কিওয়ার্ড আছে","Use the keyword (or a close variant) in one H2/H3.","একটি H2/H3-তে কিওয়ার্ড বা কাছাকাছি রূপ ব্যবহার করুন।");
  add("h1-present",!!(explicitH1||bodyH1s.length||ctx.titleIsH1),6,"H1 heading present"+(effectiveH1?": \""+effectiveH1.slice(0,60)+"\"":""),"H1 হেডিং আছে"+(effectiveH1?": \""+effectiveH1.slice(0,60)+"\"":""),"Set the H1 heading field, or add one H1 in the content. The page title is the H1 by default on posts/services.","H1 হেডিং ফিল্ড দিন, অথবা কনটেন্টে একটি H1 যোগ করুন। পোস্ট/সার্ভিসে ডিফল্টভাবে টাইটেলই H1।");
  add("kw-h1",kw&&effectiveH1.toLowerCase().indexOf(kw)>-1,7,"Focus keyword in H1 heading","H1 হেডিংয়ে ফোকাস কিওয়ার্ড আছে","Put the focus keyword in the H1 heading (separate from the SEO title).","H1 হেডিংয়ে ফোকাস কিওয়ার্ড রাখুন (SEO টাইটেল থেকে আলাদা)।");
  add("h1-single",totalH1===1,6,"Exactly one H1 on the page ("+totalH1+" found)","পেজে ঠিক একটি H1 আছে ("+totalH1+"টি পাওয়া গেছে)",ctx.titleIsH1?"The title is already the H1 — demote extra H1s in the content to H2.":"Keep one H1 and demote the extra H1s in the content to H2.",ctx.titleIsH1?"টাইটেলই ইতিমধ্যে H1 — কনটেন্টের অতিরিক্ত H1 গুলো H2 করুন।":"একটি H1 রাখুন, কনটেন্টের অতিরিক্ত H1 গুলো H2 করুন।");
  add("h1-length",h1Len>=20&&h1Len<=70,3,"H1 length: "+h1Len+" chars (20–70)","H1-এর দৈর্ঘ্য: "+h1Len+" অক্ষর (২০–৭০)","Aim for a clear H1 of 20–70 characters.","২০–৭০ অক্ষরের পরিষ্কার H1 লিখুন।");
  add("featured-image",!!ctx.featuredImage,4,"Featured image is set","ফিচার্ড ছবি দেওয়া আছে","Set a featured image (recommended 1200×630) — it appears in Google search/Google Images, cards and social sharing — not on the page itself.","ফিচার্ড ছবি দিন (প্রস্তাবিত ১২০০×৬৩০) — Google সার্চ/Google Images, কার্ড ও সোশ্যাল শেয়ারে দেখা যাবে — পেজে নয়।");
  add("featured-alt-kw",kw&&String(ctx.featuredImageAlt||"").toLowerCase().indexOf(kw)>-1,4,"Focus keyword in featured image alt text","ফিচার্ড ছবির alt টেক্সটে ফোকাস কিওয়ার্ড আছে","Describe the featured image with the focus keyword in its alt text.","ফিচার্ড ছবির alt টেক্সটে কিওয়ার্ডসহ বর্ণনা দিন।");
  add("kw-alt",kw&&alts.some(function(a){return String(a).toLowerCase().indexOf(kw)>-1;}),5,"Focus keyword in an image alt text","ছবির alt টেক্সটে ফোকাস কিওয়ার্ড আছে","Describe one image with the keyword in its alt text.","একটি ছবির alt টেক্সটে কিওয়ার্ডসহ বর্ণনা দিন।");
  add("kw-density",kw&&density>=0.5&&density<=2.5,7,"Keyword density "+density.toFixed(2)+"% (ideal 0.5–2.5%)","কিওয়ার্ড ডেনসিটি "+density.toFixed(2)+"% (আদর্শ ০.৫–২.৫%)","Use the keyword naturally — not too little, never stuffed.","স্বাভাবিকভাবে কিওয়ার্ড ব্যবহার করুন — বেশি ঠাসবেন না।");
  add("kw-unique",!kw||used.indexOf(kw)===-1,3,"Focus keyword not used on another page","ফোকাস কিওয়ার্ড অন্য পেজে ব্যবহৃত হয়নি","This keyword is already targeted elsewhere — pages may compete (cannibalization).","এই কিওয়ার্ড অন্য পেজেও আছে — পেজগুলো প্রতিযোগিতা করতে পারে।");
  add("content-length",wc>=600,8,"Content length: "+wc+" words (aim 600+)","কনটেন্টের দৈর্ঘ্য: "+wc+" শব্দ (লক্ষ্য ৬০০+)","Longer, complete content usually ranks better. Add helpful sections/FAQ.","সম্পূর্ণ ও বিস্তারিত কনটেন্ট ভালো র‍্যাংক করে। সহায়ক অংশ/FAQ যোগ করুন।");
  add("title-length",seoTitle.length>=30&&seoTitle.length<=60,5,"SEO title length: "+seoTitle.length+" chars (30–60)","SEO টাইটেলের দৈর্ঘ্য: "+seoTitle.length+" অক্ষর (৩০–৬০)","Keep titles 30–60 characters so Google doesn't cut them.","টাইটেল ৩০–৬০ অক্ষরে রাখুন যাতে Google কেটে না দেয়।");
  add("meta-length",metaDesc.length>=120&&metaDesc.length<=160,5,"Meta description length: "+metaDesc.length+" chars (120–160)","মেটা ডেসক্রিপশনের দৈর্ঘ্য: "+metaDesc.length+" অক্ষর (১২০–১৬০)","Write 120–160 characters with a reason to click.","ক্লিকের কারণসহ ১২০–১৬০ অক্ষরে লিখুন।");
  add("internal-links",internal.length>=1,5,"Internal links: "+internal.length,"ইন্টারনাল লিংক: "+internal.length,"Link to a related service/page on this site.","এই সাইটের সম্পর্কিত সার্ভিস/পেজে লিংক দিন।");
  add("external-links",external.length>=1,3,"External links: "+external.length+" ("+extDofollow.length+" dofollow)","এক্সটারনাল লিংক: "+external.length+" ("+extDofollow.length+" dofollow)","Link to a trusted source; dofollow passes trust, nofollow doesn't.","বিশ্বস্ত সূত্রে লিংক দিন; dofollow আস্থা পাস করে, nofollow করে না।");
  add("images",images.length>=1,4,"Images present: "+images.length,"ছবি আছে: "+images.length,"Add at least one relevant image with alt text — use the Image SEO tab.","alt টেক্সটসহ অন্তত একটি প্রাসঙ্গিক ছবি যোগ করুন — Image SEO ট্যাব ব্যবহার করুন।");
  add("images-alt-all",images.length>=1&&missingAlt===0,7,"All images have alt text ("+(images.length-missingAlt)+"/"+images.length+")"+(missingAlt?": "+missingAlt+" missing":""),"সব ছবির alt টেক্সট আছে ("+(images.length-missingAlt)+"/"+images.length+")"+(missingAlt?": "+missingAlt+"টি নেই":""),"Open the Image SEO tab and write alt text for every image — it helps Google Images and accessibility.","Image SEO ট্যাব খুলে প্রতিটি ছবির alt টেক্সট লিখুন — Google Images ও অ্যাক্সেসিবিলিটির জন্য জরুরি।");
  var fileKw=kw&&images.some(function(im){return slugify(String(im.filename||"").replace(/\.[a-z0-9]+$/i,"")).indexOf(kwSlug)>-1;});
  add("image-filename-kw",!!fileKw,2,"Focus keyword in an image filename","ছবির ফাইলের নামে ফোকাস কিওয়ার্ড আছে","Rename the image file with the keyword before uploading (e.g. local-seo-dhaka.jpg). Warning only.","আপলোডের আগে কিওয়ার্ড দিয়ে ছবির ফাইলের নাম দিন (যেমন local-seo-dhaka.jpg)। শুধু সতর্কতা।");
  add("image-size",oversized===0,2,"No oversized images"+(oversized?": "+oversized+" over 500 KB / 2400px":" (max 500 KB each)"),"বড় সাইজের ছবি নেই"+(oversized?": "+oversized+"টি 500 KB / 2400px-এর বেশি":" (প্রতিটি সর্বোচ্চ 500 KB)"),"Compress large images (WebP, under 500 KB) so the page loads fast.","বড় ছবি কমপ্রেস করুন (WebP, 500 KB-এর নিচে) যাতে পেজ দ্রুত লোড হয়।");
  add("video",hasVideo,2,"Video / embed present (optional)","ভিডিও / এমবেড আছে (ঐচ্ছিক)","A helpful video can increase time on page.","সহায়ক ভিডিও পেজে থাকার সময় বাড়াতে পারে।");
  add("toc",hasToc,2,"Table of contents / clear heading structure (optional)","সূচিপত্র / পরিষ্কার হেডিং কাঠামো (ঐচ্ছিক)","Use 3+ H2/H3 headings or add a table of contents.","৩+ H2/H3 হেডিং ব্যবহার করুন বা সূচিপত্র যোগ করুন।");
  add("para-length",paras.length>0&&longParas===0,3,"Paragraph length OK (none over 150 words)","অনুচ্ছেদের দৈর্ঘ্য ঠিক আছে (১৫০ শব্দের বেশি নয়)","Break long paragraphs into short, readable ones.","বড় অনুচ্ছেদ ছোট ছোট করে ভাগ করুন।");
  add("sentence-length",sentences.length>0&&longSent/Math.max(1,sentences.length)<=0.25,3,"Sentence length OK (mostly ≤25 words)","বাক্যের দৈর্ঘ্য ঠিক আছে (বেশিরভাগ ≤২৫ শব্দ)","Shorter sentences are easier to read.","ছোট বাক্য পড়তে সহজ।");
  add("subheadings",headings.length>=2,3,"Subheading distribution: "+headings.length+" H2/H3","সাবহেডিং: "+headings.length+"টি H2/H3","Split content with H2/H3 every ~300 words.","প্রতি ~৩০০ শব্দে H2/H3 দিয়ে ভাগ করুন।");
  add("transitions",transCount>=2,2,"Transition words used ("+transCount+")","সংযোগ শব্দ ব্যবহৃত হয়েছে ("+transCount+")","Words like however/therefore/তবে/কারণ improve flow.","তবে/কারণ/however-এর মতো শব্দ লেখার প্রবাহ বাড়ায়।");
  var totalW=C.reduce(function(s,c){return s+c.weight;},0);
  var got=C.reduce(function(s,c){return s+(c.pass?c.weight:0);},0);
  return {score:Math.round(got/totalW*100),checks:C,words:wc,density:+density.toFixed(2),
    imageCount:images.length,missingAlt:missingAlt};
}
function scoreClass(s){return s>=80?"good":(s>=50?"mid":"bad");}
function scoreColor(s){return s>=80?"#12805c":(s>=50?"#d9a521":"#c0392b");}
function scoreBadge(s){return '<span class="score-badge '+scoreClass(s)+'" title="'+esc(t("seoScore"))+'">'+s+"/100</span>";}
if(typeof window!=="undefined")window.__seoScore=seoScore;
if(typeof module!=="undefined"&&module.exports)module.exports={seoScore:seoScore,slugify:slugify,
  parseImagesFromHtml:parseImagesFromHtml,urlWarnings:urlWarnings,humanizeFilename:humanizeFilename};
/* NOTE: no top-level return here — classic browser scripts throw "Illegal return statement". */

/* ================= state & routing ================= */
var O=null,USER=null,READONLY=false,ROUTE={name:"dashboard",id:null,extra:null};
var NAV=[
 {k:"dashboard",ico:"▦"},{k:"pages",ico:"▤"},{k:"posts",ico:"✎"},{k:"categories",ico:"🗂"},{k:"tags",ico:"🏷"},
 {k:"services",ico:"★"},{k:"industries",ico:"🏢"},{k:"media",ico:"🖼"},{k:"doctors",ico:"⚕"},{k:"leads",ico:"✉"},
 {k:"comments",ico:"💬"},{k:"menus",ico:"☰"},{k:"appearance",ico:"🎨"},{k:"seo",ico:"◎"},{k:"users",ico:"👥"},
 {k:"settings",ico:"⚙"},{k:"tools",ico:"🛠"},{k:"profile",ico:"👤"}];
function canSee(k){var role=(USER&&USER.role)||"administrator";
  if(role==="author")return ["dashboard","posts","media","profile"].indexOf(k)>-1;
  if(role==="editor")return ["users","settings","appearance","tools"].indexOf(k)===-1;
  return true;}
function go(name,id,extra){ROUTE={name:name,id:id||null,extra:extra||null};
  try{history.replaceState(null,"","#/"+name+(id?"/"+encodeURIComponent(id):""));}catch(e){}
  render();window.scrollTo(0,0);}
function pendingComments(){return arr(O&&O.comments).filter(function(c){return c.status==="pending";}).length;}
function langToggle(){return '<span class="lang-toggle" role="group" aria-label="Admin language"><button data-lang="en" class="'+(LANG==="en"?"on":"")+'">EN</button><button data-lang="bn" class="'+(LANG==="bn"?"on":"")+'">বাংলা</button></span>';}
function bindLangToggle(root){$$("[data-lang]",root||document).forEach(function(b){b.onclick=function(){setLang(b.dataset.lang);};});}

function readOnlyBanner(){return READONLY?'<div class="alert warn" role="alert" style="margin:14px 18px 0">⚠️ Storage quota suspended — read-only mode. Edits will not save until storage is restored.</div>':"";}
function render(){
  var app=$("#app");if(!USER){renderLogin(app);return;}
  var nav=NAV.filter(function(n){return canSee(n.k);}).map(function(n){
    var badge=n.k==="comments"&&pendingComments()?'<span class="badge">'+pendingComments()+"</span>":"";
    var active=ROUTE.name===n.k||(ROUTE.name==="editor"&&ROUTE.extra===n.k);
    return '<a href="#/'+n.k+'" data-nav="'+n.k+'" class="'+(active?"on":"")+'"><span class="ico" aria-hidden="true">'+n.ico+"</span>"+esc(t(n.k))+badge+"</a>";}).join("");
  app.innerHTML='<div class="shell">'
   +'<aside class="sidebar" id="sidebar"><div class="brand"><img src="https://seo-service-by-ajay.vercel.app/assets/logo.png" alt="SEO Service By Ajay logo"><div><b>SEO Service By Ajay</b><small>Admin CMS</small></div></div>'
   +'<nav class="side-nav" aria-label="Admin">'+nav
   +'<a href="/" target="_blank" rel="noopener"><span class="ico">↗</span>'+esc(t("viewSite"))+"</a>"
   +'<a href="#" id="nav-logout"><span class="ico">⏻</span>'+esc(t("logout"))+"</a></nav>"
   +'<div class="side-foot"><div class="who">'+esc(USER.displayName||USER.username)+'</div><div class="role">'+esc(USER.role||"")+" · "+esc(USER.username)+"</div></div></aside>"
   +'<div class="main"><div class="topbar"><button class="hamburger" id="hamburger" aria-label="Menu">☰</button><h1 id="page-title"></h1>'
   +'<div class="spacer">'+langToggle()+'<a class="btn ghost sm" href="/" target="_blank" rel="noopener">↗ '+esc(t("viewSite"))+"</a></div></div>"
   +readOnlyBanner()+'<div class="content" id="view"><p class="mut"><span class="spinner dark"></span> Loading…</p></div></div></div>';
  bindLangToggle(app);
  $$("[data-nav]",app).forEach(function(a){a.onclick=function(e){e.preventDefault();go(a.dataset.nav);};});
  $("#nav-logout").onclick=function(e){e.preventDefault();api("logout",{}).then(function(){USER=null;O=null;render();}).catch(function(err){toast(err.message,"err");});};
  $("#hamburger").onclick=function(){$("#sidebar").classList.toggle("open");};
  renderView();
}
function setTitle(txt){var el=$("#page-title");if(el)el.textContent=txt;document.title=txt+" | Admin CMS";}
function renderView(){
  var v=$("#view");if(!v)return;var name=ROUTE.name;
  if(!canSee(name)&&name!=="editor"){v.innerHTML='<div class="alert warn">You do not have permission to view this section.</div>';setTitle("—");return;}
  var map={dashboard:viewDashboard,pages:function(){viewList("pages");},posts:function(){viewList("posts");},
    categories:function(){viewTaxonomy("categories");},tags:function(){viewTaxonomy("tags");},
    services:function(){viewList("services");},industries:function(){viewList("industries");},
    media:viewMedia,doctors:viewDoctors,leads:viewLeads,comments:viewComments,menus:viewMenus,
    appearance:viewAppearance,seo:viewSeoDash,users:viewUsers,settings:viewSettings,tools:viewTools,profile:viewProfile,
    editor:function(){viewEditor(ROUTE.extra,ROUTE.id);}};
  (map[name]||viewDashboard)(v);
}
function refresh(then){return api("overview",{}).then(function(d){O=d;READONLY=!!d.readOnly;if(d.user)USER=d.user;if(then)then();else render();})
  .catch(function(e){if(/login|auth|session/i.test(e.message)){USER=null;render();}else toast(e.message,"err");});}

/* ================= login ================= */
var SETUP=false;
function renderLogin(app){
  app.innerHTML='<div class="login-wrap"><form class="login-card" id="login-form">'
   +'<div style="text-align:right;margin-bottom:6px">'+langToggle()+"</div>"
   +'<div class="brand"><img src="https://seo-service-by-ajay.vercel.app/assets/logo.png" alt="SEO Service By Ajay logo"><div><div class="sub">SEO Service By Ajay</div><h1>'+esc(SETUP?t("setup"):t("login"))+"</h1></div></div>"
    +(READONLY?'<div class="alert warn" role="alert">⚠️ Storage quota suspended — read-only mode. Edits will not save until storage is restored.</div>':"")
   +'<p class="mut small">'+esc(SETUP?t("setupNote"):t("loginNote"))+"</p>"
   +'<label for="li-user">'+esc(t("username"))+'</label><input id="li-user" type="text" autocomplete="username" value="admin" '+(SETUP?"readonly":"")+">"
   +'<label for="li-pass">'+esc(t("password"))+'</label><input id="li-pass" type="password" autocomplete="'+(SETUP?"new-password":"current-password")+'" required>'
   +(SETUP?'<label for="li-pass2">'+esc(t("password"))+' (again)</label><input id="li-pass2" type="password" autocomplete="new-password" required>':"")
   +'<div id="li-err" class="err-text small" role="alert" style="margin-top:10px"></div>'
   +'<button class="btn gold" id="li-btn" type="submit">'+esc(SETUP?t("setup"):t("login"))+"</button></form></div>";
  bindLangToggle(app);
  $("#login-form").onsubmit=function(e){e.preventDefault();var btn=$("#li-btn"),err=$("#li-err");err.textContent="";
    var pw=$("#li-pass").value;
    if(SETUP&&pw!==$("#li-pass2").value){err.textContent=LANG==="bn"?"পাসওয়ার্ড দুটি মিলছে না।":"Passwords do not match.";return;}
    busy(btn,true);
    var req=SETUP?api("setup",{password:pw}):api("login",{username:$("#li-user").value.trim()||"admin",password:pw});
    req.then(function(r){if(r&&r.readOnly)READONLY=true;return refresh(function(){go("dashboard");toast(t("welcome")+"!","ok");});})
      .catch(function(ex){busy(btn,false);err.textContent=ex.message;});};
  setTimeout(function(){var p=$("#li-pass");if(p)p.focus();},50);
}

/* ================= dashboard ================= */
function statCard(n,label,gold,route){return '<div class="stat'+(gold?" gold":"")+'"><div class="n">'+n+'</div><div class="l">'+esc(label)+"</div>"
  +(route?'<p style="margin:8px 0 0"><a href="#/'+route+'" data-go="'+route+'">'+esc(t("viewAll"))+" →</a></p>":"")+"</div>";}
function viewDashboard(v){
  setTitle(t("dashboard"));
  var c=obj(O.counts);
  var cnt=function(k,fallback){return c[k]!=null?c[k]:fallback;};
  var pendDocs=arr(O.doctors).filter(function(d){return d.status==="pending";}).length;
  var expDocs=arr(O.doctors).filter(function(d){return d.expired;}).length;
  var soonDocs=arr(O.doctors).filter(function(d){return d.expiringSoon;}).length;
  var newLeads=arr(O.leads).filter(function(l){return !l.status||l.status==="new"||l.status==="pending";}).length;
  var alerts="";
  if(pendingComments())alerts+='<div class="alert warn">💬 '+pendingComments()+" "+(LANG==="bn"?"টি কমেন্ট অনুমোদনের অপেক্ষায়।":"comments waiting for approval.")+' <a href="#/comments" data-go="comments">'+esc(t("comments"))+" →</a></div>";
  if(pendDocs)alerts+='<div class="alert warn">⚕ '+pendDocs+" "+(LANG==="bn"?"জন ডাক্তার অনুমোদনের অপেক্ষায়।":"doctor profiles pending approval.")+' <a href="#/doctors" data-go="doctors">'+esc(t("doctors"))+" →</a></div>";
  if(soonDocs)alerts+='<div class="alert warn">⏳ '+soonDocs+" "+(LANG==="bn"?"জন ডাক্তারের লিস্টিং ৭ দিনের মধ্যে মেয়াদ শেষ হবে।":"doctor listings expire within 7 days.")+' <a href="#/doctors" data-go="doctors">'+esc(t("doctors"))+" →</a></div>";
  if(expDocs)alerts+='<div class="alert err">⌛ '+expDocs+" "+(LANG==="bn"?"জন ডাক্তারের লিস্টিংয়ের মেয়াদ শেষ — রিনিউ না করলে পাবলিক প্রোফাইল লুকানো আছে।":"doctor listings expired — public profiles hidden until renewed.")+' <a href="#/doctors" data-go="doctors">'+esc(t("doctors"))+" →</a></div>";
  if(newLeads)alerts+='<div class="alert info">✉ '+newLeads+" "+(LANG==="bn"?"টি নতুন লিড এসেছে।":"new audit leads.")+' <a href="#/leads" data-go="leads">'+esc(t("leads"))+" →</a></div>";
  var acts=arr(O.activity).slice(0,12).map(function(a){return "<li><b>"+esc(a.user||"")+"</b> "+esc(a.action||"")+" <span class='mut'>"+esc(a.detail||"")+"</span><br><span class='mut small'>"+esc(fmtDate(a.at))+"</span></li>";}).join("")||'<li class="mut">'+esc(t("noItems"))+"</li>";
  v.innerHTML="<h2 style='color:var(--navy);margin-top:0'>"+esc(t("welcome"))+", "+esc(USER.displayName||USER.username)+" 👋</h2>"+alerts
   +'<div class="grid c4">'
   +statCard(cnt("pages",arr(O.pages).length),t("pages"),false,"pages")
   +statCard(cnt("posts",arr(O.posts).length),t("posts"),true,"posts")
   +statCard(cnt("services",arr(O.services).length),t("services"),false,"services")
   +statCard(cnt("media",arr(O.media).length),t("media"),true,"media")
   +statCard(cnt("doctors",arr(O.doctors).length),t("doctors"),false,"doctors")
   +statCard(cnt("leads",arr(O.leads).length),t("leads"),true,"leads")
   +statCard(cnt("comments",arr(O.comments).length),t("comments"),false,"comments")
   +statCard(cnt("users",arr(O.users).length),t("users"),true,"users")
   +"</div>"
   +'<div class="grid c2" style="margin-top:18px"><div class="card"><h3>'+esc(t("quickActions"))+'</h3><p style="display:flex;gap:9px;flex-wrap:wrap">'
   +'<button class="btn" data-new="pages">+ '+esc(t("newPage"))+'</button><button class="btn gold" data-new="posts">+ '+esc(t("newPost"))+'</button>'
   +'<button class="btn ghost" data-new="services">+ '+esc(t("newService"))+'</button><button class="btn ghost" data-go="media">🖼 '+esc(t("uploadMedia"))+"</button></p>"
   +'<h3>'+esc(t("pendingItems"))+'</h3><dl class="kv"><dt>'+esc(t("comments"))+"</dt><dd>"+pendingComments()+" pending</dd><dt>"+esc(t("doctors"))+"</dt><dd>"+pendDocs+" pending</dd><dt>"+esc(t("leads"))+"</dt><dd>"+newLeads+" new</dd></dl></div>"
   +'<div class="card"><h3>'+esc(t("recentActivity"))+'</h3><ul class="activity">'+acts+"</ul></div></div>";
  $$("[data-go]",v).forEach(function(a){a.onclick=function(e){e.preventDefault();go(a.dataset.go);};});
  $$("[data-new]",v).forEach(function(b){b.onclick=function(){go("editor",null,b.dataset.new);};});
}

/* ================= generic list views ================= */
var LIST_STATE={};
function entityTitle(kind,e){if(kind==="services"||kind==="industries")return obj(e.en).name||obj(e.bn).name||e.slug||"";return e.title||e.name||e.slug||"";}
function entitySeo(kind,e,lang){if(kind==="services"||kind==="industries")return obj(lang==="bn"?e.seoBn:e.seoEn);return obj(e.seo);}
function entityBodyLang(kind,e,lg){var d=obj(e[lg||"en"]);return [d.intro,d.who,d.problem].concat(arr(d.included)).join("\n")+"\n"+(d.body||"");}
function entityBody(kind,e){if(kind==="services"||kind==="industries")return entityBodyLang(kind,e,"en");return e.body||"";}
function entityH1(kind,e,lg){if(kind==="services"||kind==="industries")return obj(e[lg||"en"]).h1||"";return e.h1||"";}
function entityScore(kind,e){var seo=entitySeo(kind,e);return seoScore({title:entityTitle(kind,e),slug:e.slug,body:entityBody(kind,e),excerpt:e.excerpt,featuredImage:e.featuredImage,featuredImageAlt:e.featuredImageAlt,h1:entityH1(kind,e),titleIsH1:kind!=="pages",seo:seo}).score;}
function publicUrl(kind,e){
  if(kind==="pages"){
    var p=String(e.path||"").replace(/^\/+|\/+$/g,"");
    if(e.lang==="bn")p=p.replace(/^bn\//,"");
    if(!p)return e.lang==="bn"?"/bn":"/";
    return "/"+(e.lang==="bn"?"bn/":"")+p;
  }
  if(kind==="posts")return (e.lang==="bn"?"/bn":"")+"/blog/"+(e.slug||"");
  if(kind==="services")return "/services/"+(e.slug||"");
  if(kind==="industries")return "/industries/"+(e.slug||"");
  return "/";}
var LIST_CFG={
 pages:{save:"page-save",del:"page-delete",bulk:"page-bulk"},
 posts:{save:"post-save",del:"post-delete",bulk:"post-bulk"},
 services:{save:"service-save",del:"service-delete",bulk:null},
 industries:{save:"industry-save",del:"industry-delete",bulk:null}};
function viewList(kind){
  setTitle(t(kind));
  var v=$("#view");var st=LIST_STATE[kind]||(LIST_STATE[kind]={q:"",status:"",lang:"",page:1,per:10,sel:{}});
  var all=arr(O[kind]);
  var filtered=all.filter(function(e){
    if(st.status&&(e.status||"publish")!==st.status)return false;
    if(st.lang&&e.lang&&e.lang!==st.lang)return false;
    if(st.q){var hay=(entityTitle(kind,e)+" "+(e.slug||"")).toLowerCase();if(hay.indexOf(st.q.toLowerCase())<0)return false;}
    return true;});
  var pages=Math.max(1,Math.ceil(filtered.length/st.per));if(st.page>pages)st.page=pages;
  var rows=filtered.slice((st.page-1)*st.per,st.page*st.per);
  var selCount=Object.keys(st.sel).filter(function(k){return st.sel[k];}).length;
  var body=rows.map(function(e){
    var sc=entityScore(kind,e);
    return "<tr><td><input type='checkbox' data-sel='"+esc(e.id)+"' "+(st.sel[e.id]?"checked":"")+" aria-label='Select'></td>"
     +"<td><b>"+esc(entityTitle(kind,e)||"(untitled)")+"</b>"+(e.builtin?' <span class="pill lang">built-in</span>':"")
     +"<br><span class='mut small'>/"+esc(e.slug||"")+"</span></td>"
     +(kind==="pages"||kind==="posts"?"<td><span class='pill lang'>"+esc(e.lang||"en")+"</span></td>":"")
     +"<td><span class='pill "+esc(e.status||"publish")+"'>"+esc(e.status||"publish")+"</span></td>"
     +"<td>"+scoreBadge(sc)+"</td>"
     +(kind==="posts"?"<td class='small'>"+esc(fmtDate(e.publishAt||e.createdAt))+"</td>":"")
     +"<td style='white-space:nowrap'><button class='btn ghost sm' data-edit='"+esc(e.id)+"'>"+esc(t("edit"))+"</button> "
     +"<a class='btn ghost sm' href='"+esc(publicUrl(kind,e))+"?preview=1' target='_blank' rel='noopener'>"+esc(t("preview"))+"</a> "
     +"<button class='btn danger sm' data-del='"+esc(e.id)+"'>"+esc(t("delete"))+"</button></td></tr>";}).join("");
  v.innerHTML='<div class="toolbar"><button class="btn gold" id="add-new">+ '+esc(t("addNew"))+'</button>'
   +'<span class="grow"></span><input type="search" id="f-q" placeholder="'+esc(t("search"))+'" value="'+esc(st.q)+'" aria-label="Search">'
   +'<select id="f-status" aria-label="Status"><option value="">'+esc(t("allStatus"))+'</option>'
   +["publish","draft","scheduled","pending"].map(function(s){return '<option value="'+s+'"'+(st.status===s?" selected":"")+">"+s+"</option>";}).join("")+"</select>"
   +((kind==="pages"||kind==="posts")?'<select id="f-lang" aria-label="Language"><option value="">'+esc(t("allLang"))+'</option><option value="en"'+(st.lang==="en"?" selected":"")+'>English</option><option value="bn"'+(st.lang==="bn"?" selected":"")+">বাংলা</option></select>":"")
   +"</div>"
   +'<div class="toolbar"><select id="bulk-op" aria-label="Bulk action"><option value="">Bulk actions</option><option value="publish">'+esc(t("publish"))+'</option><option value="draft">'+esc(t("draft"))+'</option><option value="delete">'+esc(t("delete"))+'</option></select>'
   +'<button class="btn ghost sm" id="bulk-go">'+esc(t("bulkApply"))+'</button><span class="mut small" id="sel-count">'+selCount+" "+esc(t("selected"))+"</span></div>"
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th><input type="checkbox" id="sel-all" aria-label="Select all"></th><th>'+esc(t("title"))+"</th>"
   +((kind==="pages"||kind==="posts")?"<th>"+esc(t("language"))+"</th>":"")+"<th>"+esc(t("status"))+"</th><th>"+esc(t("seoScore"))+"</th>"
   +(kind==="posts"?"<th>"+esc(t("date"))+"</th>":"")+"<th>"+esc(t("actions"))+"</th></tr></thead><tbody>"
   +(body||'<tr><td colspan="8" class="mut">'+esc(t("noItems"))+"</td></tr>")+"</tbody></table></div>"
   +'<div class="pager"><span class="mut small">'+filtered.length+" items · "+esc(t("perPage"))+'</span><select id="f-per" aria-label="Per page">'
   +[10,25,50].map(function(n){return '<option value="'+n+'"'+(st.per===n?" selected":"")+">"+n+"</option>";}).join("")+"</select>"
   +'<button class="btn ghost sm" id="pg-prev" '+(st.page<=1?"disabled":"")+">"+esc(t("prev"))+'</button><span class="small">'+st.page+" / "+pages+'</span><button class="btn ghost sm" id="pg-next" '+(st.page>=pages?"disabled":"")+">"+esc(t("next"))+"</button></div>";
  $("#add-new").onclick=function(){go("editor",null,kind);};
  $("#f-q").oninput=debounce(function(e){st.q=e.target.value;st.page=1;viewList(kind);var i=$("#f-q");i.focus();i.setSelectionRange(i.value.length,i.value.length);},300);
  $("#f-status").onchange=function(e){st.status=e.target.value;st.page=1;viewList(kind);};
  var fl=$("#f-lang");if(fl)fl.onchange=function(e){st.lang=e.target.value;st.page=1;viewList(kind);};
  $("#f-per").onchange=function(e){st.per=+e.target.value;st.page=1;viewList(kind);};
  $("#pg-prev").onclick=function(){st.page--;viewList(kind);};
  $("#pg-next").onclick=function(){st.page++;viewList(kind);};
  $$("[data-sel]",v).forEach(function(cb){cb.onchange=function(){st.sel[cb.dataset.sel]=cb.checked;$("#sel-count").textContent=Object.keys(st.sel).filter(function(k){return st.sel[k];}).length+" "+t("selected");};});
  $("#sel-all").onchange=function(e){rows.forEach(function(r){st.sel[r.id]=e.target.checked;});viewList(kind);};
  $$("[data-edit]",v).forEach(function(b){b.onclick=function(){go("editor",b.dataset.edit,kind);};});
  $$("[data-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(!ok)return;
    api(LIST_CFG[kind].del,{id:b.dataset.del}).then(function(){toast(t("delete")+" ✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $("#bulk-go").onclick=function(){var op=$("#bulk-op").value;var ids=Object.keys(st.sel).filter(function(k){return st.sel[k];});
    if(!op||!ids.length){toast(LANG==="bn"?"অ্যাকশন ও আইটেম বেছে নিন":"Choose an action and items first","err");return;}
    confirmDlg(op+" → "+ids.length+" items?").then(function(ok){if(!ok)return;
      var done=function(){st.sel={};toast("✓","ok");refresh();};
      if(LIST_CFG[kind].bulk){api(LIST_CFG[kind].bulk,{ids:ids,op:op}).then(done).catch(function(e){toast(e.message,"err");});}
      else{ /* services/industries: no bulk endpoint in contract — loop save/delete */
        var chain=Promise.resolve();
        ids.forEach(function(id){chain=chain.then(function(){
          if(op==="delete")return api(LIST_CFG[kind].del,{id:id});
          var e=arr(O[kind]).find(function(x){return x.id===id;});if(!e)return null;
          var copy=JSON.parse(JSON.stringify(e));copy.status=op;return api(LIST_CFG[kind].save,copy);});});
        chain.then(done).catch(function(e){toast(e.message,"err");refresh();});}});};
}

/* ================= taxonomy (categories / tags) ================= */
function viewTaxonomy(kind){
  setTitle(t(kind));var v=$("#view");
  var singular=kind==="categories"?"category":"tag";
  var items=arr(O[kind]);
  var countFor=function(it){return arr(O.posts).filter(function(p){return arr(p[kind]).indexOf(it.id)>-1||arr(p[kind]).indexOf(it.slug)>-1||arr(p[kind]).indexOf(it.name)>-1;}).length;};
  v.innerHTML='<div class="grid c2"><div class="card"><h3>'+esc(t("addNew"))+'</h3>'
   +'<label>'+esc(t("name"))+' *</label><input type="text" id="tax-name">'
   +'<label>'+esc(t("slug"))+'</label><input type="text" id="tax-slug" placeholder="auto">'
   +'<label>'+esc(t("description"))+'</label><textarea id="tax-desc"></textarea>'
   +(kind==="categories"?'<label>'+esc(t("parent"))+'</label><select id="tax-parent"><option value="">'+esc(t("none"))+"</option>"+items.map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.name)+"</option>";}).join("")+"</select>":"")
   +'<p><button class="btn gold" id="tax-add">'+esc(t("addNew"))+"</button></p></div>"
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th>'+esc(t("name"))+"</th><th>"+esc(t("slug"))+"</th><th>Posts</th><th>"+esc(t("actions"))+"</th></tr></thead><tbody>"
   +(items.map(function(it){return "<tr><td><b>"+esc(it.name)+"</b>"+(it.description?"<br><span class='mut small'>"+esc(it.description)+"</span>":"")+"</td><td>"+esc(it.slug||"")+"</td><td>"+countFor(it)+"</td>"
     +"<td style='white-space:nowrap'><button class='btn ghost sm' data-tax-edit='"+esc(it.id)+"'>"+esc(t("edit"))+"</button> <button class='btn danger sm' data-tax-del='"+esc(it.id)+"'>"+esc(t("delete"))+"</button></td></tr>";}).join("")
     ||'<tr><td colspan="4" class="mut">'+esc(t("noItems"))+"</td></tr>")
   +"</tbody></table></div></div>";
  $("#tax-name").oninput=function(e){var s=$("#tax-slug");if(!s.dataset.touched)s.value=slugify(e.target.value);};
  $("#tax-slug").oninput=function(e){e.target.dataset.touched="1";};
  $("#tax-add").onclick=function(){var name=$("#tax-name").value.trim();if(!name){toast("Name required","err");return;}
    var payload={name:name,slug:$("#tax-slug").value.trim()||slugify(name),description:$("#tax-desc").value.trim()};
    if(kind==="categories")payload.parent=$("#tax-parent").value||null;
    api(singular+"-save",payload).then(function(){toast(t("saved")+" ✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};
  $$("[data-tax-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)
    api(singular+"-delete",{id:b.dataset.taxDel}).then(function(){toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $$("[data-tax-edit]",v).forEach(function(b){b.onclick=function(){var it=items.find(function(x){return x.id===b.dataset.taxEdit;});if(!it)return;
    var m=openModal("<h2>"+esc(t("edit"))+" — "+esc(it.name)+"</h2><label>"+esc(t("name"))+"</label><input type='text' id='te-name' value='"+esc(it.name)+"'>"
     +"<label>"+esc(t("slug"))+"</label><input type='text' id='te-slug' value='"+esc(it.slug||"")+"'>"
     +"<label>"+esc(t("description"))+"</label><textarea id='te-desc'>"+esc(it.description||"")+"</textarea>"
     +"<div class='actions'><button class='btn ghost' id='te-cancel'>"+esc(t("cancel"))+"</button><button class='btn' id='te-save'>"+esc(t("save"))+"</button></div>");
    $("#te-cancel",m).onclick=closeModal;
    $("#te-save",m).onclick=function(){var payload={id:it.id,name:$("#te-name",m).value.trim(),slug:$("#te-slug",m).value.trim(),description:$("#te-desc",m).value.trim()};
      if(kind==="categories")payload.parent=it.parent||null;
      api(singular+"-save",payload).then(function(){closeModal();toast(t("saved")+" ✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};};});
}

/* ================= rich text editor ================= */
function rteHtml(id,value){
  var btns=[["bold","<b>B</b>","Bold"],["italic","<i>I</i>","Italic"],["underline","<u>U</u>","Underline"],
   ["strike","<s>S</s>","Strikethrough"],
   ["ul","• List","Bullet list"],["ol","1. List","Numbered list"],["quote","❝","Blockquote"],
   ["align-left","⇤","Align left"],["align-center","↔","Align center"],["align-right","⇥","Align right"],["align-justify","☰","Justify"],
   ["link","🔗","Insert link"],["image","🖼","Insert image from media"],
   ["undo","↩","Undo"],["redo","↪","Redo"],["source","&lt;/&gt; HTML","HTML source"]];
  var heading='<select data-rte-heading aria-label="Heading / হেডিং" title="Heading">'
   +'<option value="">Heading</option><option value="p">Paragraph</option>'
   +[1,2,3,4,5,6].map(function(n){return '<option value="h'+n+'">H'+n+'</option>';}).join("")+"</select>";
  var color='<label class="rte-color" title="Text color / লেখার রঙ">A<input type="color" data-rte-color value="#0b63ce" aria-label="Text color"></label>';
  var size='<select data-rte-size aria-label="Font size / ফন্ট সাইজ" title="Font size"><option value="">Font size</option>'
   +[12,14,16,18,20,24,28,32,40].map(function(n){return '<option value="'+n+'">'+n+'px</option>';}).join("")+"</select>";
  var builder='<button type="button" data-cmd="builder" class="rte-builder-btn" title="Open Elementor Builder">🧱 Elementor Builder</button>';
  return '<div class="rte-wrap" data-rte="'+id+'"><div class="rte-bar" role="toolbar" aria-label="Formatting">'
   +heading
   +btns.map(function(b){return '<button type="button" data-cmd="'+b[0]+'" title="'+b[2]+'" aria-label="'+b[2]+'">'+b[1]+"</button>";}).join("")
   +color+size+builder
   +'</div><div class="rte" id="'+id+'" contenteditable="true" role="textbox" aria-multiline="true" aria-label="'+esc(t("content"))+'">'+(value||"")+"</div>"
   +'<textarea class="rte-source mono" id="'+id+'-source" style="display:none" aria-label="HTML source"></textarea>'
   +'<div class="wordcount" id="'+id+'-wc"></div></div>';
}
function currentFeaturedImage(){
  var g=function(id){var el=$("#"+id);return el?el.value.trim():"";};
  return {url:g("ed-feat"),alt:g("ed-feat-alt"),title:g("ed-feat-title"),caption:g("ed-feat-caption")};
}
function builderMediaUrl(item){
  if(!item)return "";
  if(typeof item==="string")return imgSrc(item);
  return item.url||mediaUrl(item.id,item.filename);
}
function refreshOverviewSilent(){return refresh(function(){});}
function openBuilderForField(id,opts,onChange){
  opts=opts||{};
  if(typeof window==="undefined"||typeof window.openElementorBuilder!=="function"){
    toast(LANG==="bn"?"Elementor Builder এখনো লোড হয়নি — পেজ রিলোড করুন":"Elementor Builder is not loaded yet — reload the page","err");return;}
  window.openElementorBuilder({
    fieldId:id,
    html:rteValue(id),
    lang:opts.lang||LANG,
    title:(typeof opts.titleFn==="function"?opts.titleFn():opts.title)||"",
    media:arr(O&&O.media),
    mediaUrl:builderMediaUrl,
    pickMedia:function(cb){pickMedia(function(item){
      cb(Object.assign({},item,{url:mediaUrl(item.id,item.filename)}));});},
    featuredImage:currentFeaturedImage(),
    templates:arr(O&&O.templates),
    saveTemplate:function(name,html,builder){
      return api("template-save",{name:name,html:html,builder:builder}).then(function(resp){
        if(O&&resp.templates)O.templates=resp.templates;
        return refreshOverviewSilent().then(function(){return resp.template||resp;});});},
    deleteTemplate:function(tplId){
      return api("template-delete",{id:tplId}).then(function(resp){
        if(O&&resp.templates)O.templates=resp.templates;
        return refreshOverviewSilent().then(function(){return resp;});});},
    onApply:function(html,builderJson){
      rteSet(id,html);
      window.__builderData=window.__builderData||{};
      window.__builderData[id]=builderJson;
      if(onChange)onChange();}
  });
}
function applyFontSize(px){
  var sel=window.getSelection();
  if(!sel||!sel.rangeCount||sel.isCollapsed){
    toast(LANG==="bn"?"আগে লেখা সিলেক্ট করুন":"Select some text first","err");return false;}
  var range=sel.getRangeAt(0);
  var span=document.createElement("span");span.style.fontSize=px+"px";
  try{range.surroundContents(span);}
  catch(e){span.appendChild(range.extractContents());range.insertNode(span);}
  sel.removeAllRanges();var r=document.createRange();r.selectNodeContents(span);sel.addRange(r);
  return true;
}
function rteValue(id){var src=$("#"+id+"-source");if(src&&src.style.display!=="none")return src.value;var el=$("#"+id);return el?el.innerHTML:"";}
function rteSet(id,html){var el=$("#"+id);if(el)el.innerHTML=html||"";var src=$("#"+id+"-source");if(src)src.value=html||"";updateWordCount(id);}
function updateWordCount(id){var el=$("#"+id+"-wc");if(el)el.textContent=wordsOf(rteValue(id)).length+" words";}
function bindRte(id,onChange,opts){
  var wrap=document.querySelector('[data-rte="'+id+'"]');if(!wrap)return;
  var ed=$("#"+id),src=$("#"+id+"-source");
  var changed=debounce(function(){updateWordCount(id);if(onChange)onChange();},200);
  ed.addEventListener("input",changed);src.addEventListener("input",changed);
  var headingSel=$("[data-rte-heading]",wrap);
  if(headingSel)headingSel.onchange=function(){
    if(!headingSel.value)return;
    if(src.style.display!=="none"){toast("Switch back from HTML source first","err");headingSel.value="";return;}
    ed.focus();document.execCommand("formatBlock",false,headingSel.value);
    headingSel.value="";changed();};
  var colorIn=$("[data-rte-color]",wrap);
  if(colorIn)colorIn.onchange=function(){
    if(src.style.display!=="none"){toast("Switch back from HTML source first","err");return;}
    ed.focus();document.execCommand("styleWithCSS",false,true);
    document.execCommand("foreColor",false,colorIn.value);changed();};
  var sizeSel=$("[data-rte-size]",wrap);
  if(sizeSel)sizeSel.onchange=function(){
    if(!sizeSel.value)return;
    if(src.style.display!=="none"){toast("Switch back from HTML source first","err");sizeSel.value="";return;}
    ed.focus();if(applyFontSize(+sizeSel.value))changed();sizeSel.value="";};
  $$("[data-cmd]",wrap).forEach(function(b){b.onclick=function(e){e.preventDefault();var cmd=b.dataset.cmd;
    if(cmd==="builder"){openBuilderForField(id,opts,changed);return;}
    if(cmd==="source"){var showSrc=src.style.display==="none";
      if(showSrc){src.value=ed.innerHTML;src.style.display="block";ed.style.display="none";}
      else{ed.innerHTML=src.value;src.style.display="none";ed.style.display="block";}
      changed();return;}
    if(src.style.display!=="none"){toast("Switch back from HTML source first","err");return;}
    ed.focus();
    if(cmd==="bold")document.execCommand("bold");
    else if(cmd==="italic")document.execCommand("italic");
    else if(cmd==="underline")document.execCommand("underline");
    else if(cmd==="strike")document.execCommand("strikeThrough");
    else if(cmd.indexOf("align-")===0){document.execCommand("styleWithCSS",false,true);
      document.execCommand({ "align-left":"justifyLeft","align-center":"justifyCenter",
        "align-right":"justifyRight","align-justify":"justifyFull" }[cmd]);}
    else if(cmd==="ul")document.execCommand("insertUnorderedList");
    else if(cmd==="ol")document.execCommand("insertOrderedList");
    else if(cmd==="quote")document.execCommand("formatBlock",false,"blockquote");
    else if(cmd==="undo")document.execCommand("undo");
    else if(cmd==="redo")document.execCommand("redo");
    else if(cmd==="link"){var url=prompt("Link URL (https://… or /internal-page):","https://");
      if(url){var internal=/^\//.test(url);var nofollow=!internal&&confirm("Add rel=\"nofollow\" to this external link? (OK = nofollow, Cancel = dofollow)");
        document.execCommand("insertHTML",false,'<a href="'+esc(url)+'"'+(internal?"":' target="_blank" rel="noopener'+(nofollow?" nofollow":"")+'"')+">"+esc(window.getSelection().toString()||url)+"</a>");}}
    else if(cmd==="image"){pickMedia(function(item){ed.focus();
        document.execCommand("insertHTML",false,'<p><img src="'+esc(mediaUrl(item.id,item.filename))+'" alt="'+esc(item.alt||item.title||"")+'"></p>');changed();});return;}
    changed();};});
  updateWordCount(id);
}

/* ================= media picker / upload ================= */
function uploadFiles(files,done){
  var list=Array.prototype.slice.call(files||[]);if(!list.length)return;
  var chain=Promise.resolve(),last=null;
  list.forEach(function(f){chain=chain.then(function(){return new Promise(function(res,rej){
    if(f.size>8*1024*1024){toast(f.name+": file too large (max 8 MB)","err");return res();}
    var r=new FileReader();r.onload=function(){
      api("media-upload",{filename:f.name,dataUrl:r.result,alt:"",title:f.name.replace(/\.[^.]+$/,""),caption:""})
        .then(function(resp){last=resp;res();}).catch(rej);};
    r.onerror=rej;r.readAsDataURL(f);});});});
  chain.then(function(){toast(t("upload")+" ✓","ok");
    refresh(function(){if(done)done(last);else render();});})
    .catch(function(e){toast(e.message,"err");});
}
function pickMedia(cb){
  var items=arr(O.media);
  var m=openModal("<h2>🖼 "+esc(t("media"))+"</h2>"
   +'<div class="dropzone" id="pick-drop">'+(LANG==="bn"?"ছবি এখানে ছেড়ে দিন বা ক্লিক করে আপলোড করুন":"Drop images here or click to upload")+'<input type="file" id="pick-file" accept="image/*" multiple hidden></div>'
   +'<input type="search" id="pick-q" placeholder="'+esc(t("search"))+'" aria-label="Search media"><div style="height:12px"></div>'
   +'<div class="media-grid" id="pick-grid"></div><div class="actions"><button class="btn ghost" id="pick-cancel">'+esc(t("cancel"))+"</button></div>",true);
  function draw(q){var list=arr(O.media).filter(function(x){return !q||(x.filename+" "+(x.alt||"")+" "+(x.title||"")).toLowerCase().indexOf(q.toLowerCase())>-1;});
    $("#pick-grid",m).innerHTML=list.map(function(x){return '<div class="media-item" data-pick="'+esc(x.id)+'" tabindex="0" role="button" aria-label="'+esc(x.filename)+'"><div class="thumb"><img src="'+esc(mediaUrl(x.id,x.filename))+'" alt="'+esc(x.alt||"")+'" loading="lazy"></div><div class="meta"><b>'+esc(x.filename)+"</b>"+esc(fmtSize(x.size))+"</div></div>";}).join("")
      ||'<p class="mut">'+esc(t("noItems"))+"</p>";
    $$("[data-pick]",m).forEach(function(el){el.onclick=function(){var item=arr(O.media).find(function(x){return x.id===el.dataset.pick;});closeModal();if(item)cb(item);};});}
  draw("");
  $("#pick-q",m).oninput=debounce(function(e){draw(e.target.value);},200);
  $("#pick-cancel",m).onclick=closeModal;
  var dz=$("#pick-drop",m),fi=$("#pick-file",m);
  dz.onclick=function(){fi.click();};
  fi.onchange=function(){uploadFiles(fi.files,function(){draw("");});};
  dz.ondragover=function(e){e.preventDefault();dz.classList.add("drag");};
  dz.ondragleave=function(){dz.classList.remove("drag");};
  dz.ondrop=function(e){e.preventDefault();dz.classList.remove("drag");uploadFiles(e.dataTransfer.files,function(){draw("");});};
}
function featuredImageHtml(prefix,value){
  return '<div class="feat-img" id="'+prefix+'-feat-box">'
   +(value?'<img src="'+esc(imgSrc(value))+'" alt="">':'<p class="mut small">'+esc(t("featuredImage"))+" — "+esc(t("none"))+"</p>")
   +'<input type="hidden" id="'+prefix+'-feat" value="'+esc(value||"")+'">'
   +'<p style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0 0"><button type="button" class="btn ghost sm" id="'+prefix+'-feat-pick">'+esc(t("chooseImage"))+"</button>"
   +(value?'<button type="button" class="btn danger sm" id="'+prefix+'-feat-del">'+esc(t("removeImage"))+"</button>":"")+"</p></div>";
}
function bindFeatured(prefix,onChange){
  var pick=$("#"+prefix+"-feat-pick");if(pick)pick.onclick=function(){pickMedia(function(item){
    $("#"+prefix+"-feat").value=mediaUrl(item.id,item.filename);
    var box=$("#"+prefix+"-feat-box");box.outerHTML=featuredImageHtml(prefix,mediaUrl(item.id,item.filename));bindFeatured(prefix,onChange);if(onChange)onChange();});};
  var del=$("#"+prefix+"-feat-del");if(del)del.onclick=function(){
    var box=$("#"+prefix+"-feat-box");box.outerHTML=featuredImageHtml(prefix,"");bindFeatured(prefix,onChange);if(onChange)onChange();};
}

/* ================= featured image panel (every editor) ================= */
function featuredPanelHtml(prefix,e){
  e=e||{};var bn=LANG==="bn";var value=e.featuredImage||"";
  return '<div class="card featured-panel" id="'+prefix+'-feat-panel"><h3>🖼 '+esc(t("featuredImage"))+"</h3>"
   +'<div class="feat-img" id="'+prefix+'-feat-preview">'
   +(value?'<img src="'+esc(imgSrc(value))+'" alt="'+esc(e.featuredImageAlt||"")+'">'
          :'<p class="mut small">'+(bn?"কোনো ফিচার্ড ছবি নেই":"No featured image set")+"</p>")+"</div>"
   +'<input type="hidden" id="'+prefix+'-feat" value="'+esc(value)+'">'
   +'<p class="mut small">'+(bn?"প্রস্তাবিত সাইজ: ১২০০×৬৩০ (সোশ্যাল শেয়ারিংয়ের জন্য সেরা)":"Recommended size: 1200×630 (best for social sharing)")+"</p>"
   +'<p class="mut small">🔍 '+(bn?"এই ছবি Google সার্চ/Google Images, শেয়ার প্রিভিউ ও কার্ডে দেখা যাবে — পেজে নিজে দেখা যাবে না। Sitemap + alt টেক্সট দিয়ে Google-এ ইনডেক্স হবে।":"This image appears in Google search/Google Images, share previews and cards, not on the page itself. It is indexable in Google via the image sitemap + alt text.")+"</p>"
   +'<p style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">'
   +'<button type="button" class="btn ghost sm" id="'+prefix+'-feat-pick">'
   +(value?(bn?"ছবি বদলান":"Replace image"):(bn?"ফিচার্ড ছবি সেট করুন":"Set featured image"))+"</button>"
   +'<button type="button" class="btn ghost sm" id="'+prefix+'-feat-upload">'+(bn?"নতুন আপলোড":"Upload new")+"</button>"
   +'<input type="file" id="'+prefix+'-feat-file" accept="image/*" hidden>'
   +(value?'<button type="button" class="btn danger sm" id="'+prefix+'-feat-del">'+esc(t("removeImage"))+"</button>":"")
   +"</p>"
   +'<label for="'+prefix+'-feat-alt">Alt text <span class="hint">(SEO)</span></label>'
   +'<input type="text" id="'+prefix+'-feat-alt" value="'+esc(e.featuredImageAlt||"")+'">'
   +'<label for="'+prefix+'-feat-title">'+esc(t("title"))+'</label>'
   +'<input type="text" id="'+prefix+'-feat-title" value="'+esc(e.featuredImageTitle||"")+'">'
   +'<label for="'+prefix+'-feat-caption">Caption</label>'
   +'<input type="text" id="'+prefix+'-feat-caption" value="'+esc(e.featuredImageCaption||"")+'">'
   +'<label class="check"><input type="checkbox" id="'+prefix+'-feat-show" '
   +(e.showFeaturedImage===true?"checked":"")+"> "
   +(bn?"পেজে দেখান (ডিফল্ট বন্ধ — ফিচার্ড ছবি শুধু সার্চ/শেয়ারের জন্য)":"Show on page (default off — featured image is for search/share only)")
   +' <span class="hint">'+(bn?"(বন্ধ থাকলেও Google সার্চ/OG/কার্ডে ব্যবহৃত হবে)":"(still used for Google search/OG/cards when off)")+"</span></label></div>";
}
function bindFeaturedPanel(prefix,onChange){
  var panel=$("#"+prefix+"-feat-panel");if(!panel)return;
  function setImage(url,item){
    $("#"+prefix+"-feat").value=url||"";
    var prev=$("#"+prefix+"-feat-preview");
    prev.innerHTML=url?'<img src="'+esc(imgSrc(url))+'" alt="">'
      :'<p class="mut small">'+(LANG==="bn"?"কোনো ফিচার্ড ছবি নেই":"No featured image set")+"</p>";
    if(item){ // fill alt/title/caption from media only when still empty
      [["alt","alt"],["title","title"],["caption","caption"]].forEach(function(pair){
        var el=$("#"+prefix+"-feat-"+pair[0]);
        if(el&&!el.value&&item[pair[1]])el.value=item[pair[1]];});}
    var pick=$("#"+prefix+"-feat-pick");
    if(pick)pick.textContent=url?(LANG==="bn"?"ছবি বদলান":"Replace image")
      :(LANG==="bn"?"ফিচার্ড ছবি সেট করুন":"Set featured image");
    if(onChange)onChange();
  }
  $("#"+prefix+"-feat-pick").onclick=function(){
    pickMedia(function(item){setImage(mediaUrl(item.id,item.filename),item);});};
  var fileIn=$("#"+prefix+"-feat-file");
  $("#"+prefix+"-feat-upload").onclick=function(){fileIn.click();};
  fileIn.onchange=function(){
    if(!fileIn.files||!fileIn.files.length)return;
    uploadFiles(fileIn.files,function(last){
      if(last)setImage(mediaUrl(last.id,last.filename),last);});};
  var del=$("#"+prefix+"-feat-del");
  if(del)del.onclick=function(){setImage("",null);del.remove();};
  ["alt","title","caption","show"].forEach(function(k){
    var el=$("#"+prefix+"-feat-"+k);
    if(el){el.addEventListener("input",function(){if(onChange)onChange();});
      el.addEventListener("change",function(){if(onChange)onChange();});}});
}
function collectFeatured(prefix){
  var g=function(id){var el=$("#"+prefix+"-"+id);return el?el.value.trim():"";};
  var show=$("#"+prefix+"-feat-show");
  return {featuredImage:g("feat"),featuredImageAlt:g("feat-alt"),
    featuredImageTitle:g("feat-title"),featuredImageCaption:g("feat-caption"),
    showFeaturedImage:show?show.checked:false};
}
/* Rank Math panel + URL/Image sections: dist/assets/admin1c.js (loads next) */
