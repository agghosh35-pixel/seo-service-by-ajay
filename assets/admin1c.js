/* Admin CMS part 1c (Rank Math SEO panel, URL + Image/Alt sections) — loads after admin.js, before admin1b.js */
/* ================= Rank Math SEO panel ================= */
var SCHEMA_TYPES=["WebPage","Article","BlogPosting","Service","LocalBusiness","MedicalBusiness","FAQPage","HowTo","Product","Person","Organization"];
function defaultSeo(){return {metaTitle:"",metaDescription:"",focusKeyword:"",secondaryKeywords:"",ogTitle:"",ogDescription:"",ogImage:"",
  canonical:"",robots:{index:true,follow:true,noarchive:false,nosnippet:false,maxSnippet:""},schemaType:"WebPage",breadcrumbTitle:"",faq:[]};}
function seoPanelHtml(prefix,seo,urlPath){
  seo=Object.assign(defaultSeo(),obj(seo));seo.robots=Object.assign(defaultSeo().robots,obj(seo.robots));
  var r=seo.robots;
  function cc(id,max){return '<div class="charcount" id="'+prefix+"-"+id+'-cc"></div>';}
  return '<div class="card seo-panel" id="'+prefix+'-seo-panel"><div class="seo-head">'
   +'<div class="score-ring"><svg width="76" height="76"><circle cx="38" cy="38" r="32" fill="none" stroke="#e6edf8" stroke-width="8"/><circle id="'+prefix+'-ring" cx="38" cy="38" r="32" fill="none" stroke="#c0392b" stroke-width="8" stroke-linecap="round" stroke-dasharray="201" stroke-dashoffset="201"/></svg><div class="num"><span id="'+prefix+'-score">0</span><small>/ 100 SEO</small></div></div>'
   +'<div><h3 style="margin:0">◎ Rank Math SEO</h3><p class="mut small" style="margin:4px 0 0">'+(LANG==="bn"?"ফোকাস কিওয়ার্ড দিন, চেকলিস্ট সবুজ করুন।":"Set a focus keyword and turn the checklist green.")+'</p><span id="'+prefix+'-score-badge"></span></div></div>'
   +'<div class="seo-tabs" role="tablist"><button type="button" data-seotab="general" class="on">General</button><button type="button" data-seotab="url">🔗 URL</button><button type="button" data-seotab="images">🖼 Image SEO <span class="seo-tab-badge" id="'+prefix+'-img-badge" style="display:none"></span></button><button type="button" data-seotab="advanced">Advanced</button><button type="button" data-seotab="social">Social</button></div>'
   /* General */
   +'<div data-seopane="general">'
   +'<label for="'+prefix+'-fk">Focus keyword / ফোকাস কিওয়ার্ড</label><input type="text" id="'+prefix+'-fk" class="seo-watch" value="'+esc(seo.focusKeyword)+'" placeholder="e.g. local seo service bangladesh">'
   +'<div id="'+prefix+'-kw-warn"></div>'
   +'<label for="'+prefix+'-sk">Secondary / related keywords <span class="hint">(comma separated)</span></label><input type="text" id="'+prefix+'-sk" class="seo-watch" value="'+esc(seo.secondaryKeywords)+'">'
   +'<label for="'+prefix+'-mt">SEO title</label><input type="text" id="'+prefix+'-mt" class="seo-watch" value="'+esc(seo.metaTitle)+'">'+cc("mt")
   +'<label for="'+prefix+'-md">Meta description</label><textarea id="'+prefix+'-md" class="seo-watch" rows="3">'+esc(seo.metaDescription)+"</textarea>"+cc("md")
   +'<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><b class="small">SERP preview</b><span class="lang-toggle"><button type="button" data-serp="desktop" class="on">Desktop</button><button type="button" data-serp="mobile">Mobile</button></span></div>'
   +'<div class="serp" id="'+prefix+'-serp"><div class="site"><img src="https://seo-service-by-ajay.vercel.app/assets/logo.png" alt=""><div><div>SEO Service By Ajay</div><div class="url" id="'+prefix+'-serp-url">'+esc(SITE+(urlPath||"/"))+'</div></div></div><div class="ttl" id="'+prefix+'-serp-title"></div><div class="desc" id="'+prefix+'-serp-desc"></div></div>'
   +'<ul class="checklist" id="'+prefix+'-checklist"></ul></div>'
   /* URL / Permalink */
   +'<div data-seopane="url" style="display:none">'
   +'<h4 class="seo-sec-title">🔗 URL / Permalink <span class="hint">/ URL সেকশন</span></h4>'
   +'<label for="'+prefix+'-url-slug">'+(LANG==="bn"?"URL স্লাগ (permalink)":"URL slug (permalink)")+'</label>'
   +'<input type="text" id="'+prefix+'-url-slug" class="mono" autocomplete="off" spellcheck="false" placeholder="e.g. local-seo-dhaka">'
   +'<label for="'+prefix+'-url-full">'+(LANG==="bn"?"সম্পূর্ণ URL":"Full URL")+'</label>'
   +'<div class="url-full-row"><input type="text" id="'+prefix+'-url-full" class="mono" readonly value="'+esc(SITE+(urlPath||"/"))+'">'
   +'<button type="button" class="btn ghost sm" id="'+prefix+'-url-copy">📋 '+(LANG==="bn"?"কপি":"Copy URL")+'</button>'
   +'<a class="btn ghost sm" id="'+prefix+'-url-view" href="'+esc(urlPath||"/")+'" target="_blank" rel="noopener">↗ '+(LANG==="bn"?"পেজ দেখুন":"View page")+"</a></div>"
   +'<div id="'+prefix+'-url-warnings"></div>'
   +'<p class="mut small">'+(LANG==="bn"?"স্লাগে ফোকাস কিওয়ার্ড রাখুন, ছোট রাখুন, স্টপ ওয়ার্ড (the, and, of) ও সংখ্যা এড়ান। স্লাগ বদলালে পুরনো URL থেকে 301 redirect অটো তৈরি হবে।":"Put the focus keyword in the slug, keep it short, avoid stop words (the, and, of) and numbers. Changing the slug auto-creates a 301 redirect from the old URL.")+"</p></div>"
   /* Image SEO / Alt text */
   +'<div data-seopane="images" style="display:none">'
   +'<h4 class="seo-sec-title">🖼 Image SEO / Alt Text <span class="hint">/ ছবি ও alt টেক্সট</span></h4>'
   +'<div id="'+prefix+'-img-summary"></div>'
   +'<p class="mut small">🔍 '+(LANG==="bn"?"ফিচার্ড ছবি পেজে দেখা যাবে না — শুধু Google সার্চ/Google Images ও শেয়ারে। Image sitemap + alt টেক্সট দিয়ে Google-এ ইনডেক্স হবে; alt-এ ফোকাস কিওয়ার্ড রাখুন।":"The featured image is not shown on the page — only in Google search/Google Images and shares. It is indexable in Google via the image sitemap + alt text; put the focus keyword in its alt.")+"</p>"
   +'<p style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">'
   +'<button type="button" class="btn ghost sm" id="'+prefix+'-img-add">+ '+(LANG==="bn"?"ছবি যোগ করুন (আপলোড / মিডিয়া)":"Add image (upload / media library)")+"</button>"
   +'<button type="button" class="btn ghost sm" id="'+prefix+'-img-bulk">✨ '+(LANG==="bn"?"খালি alt অটো-ফিল করুন":"Bulk fill missing alt text")+"</button></p>"
   +'<div id="'+prefix+'-img-list"></div>'
   +'<p class="mut small">'+(LANG==="bn"?"প্রতিটি ছবির alt টেক্সট লিখুন — ফিচার্ড ছবিসহ। alt বদলালে কনটেন্ট ও বিল্ডার উইজেটে অটো সেভ হবে (পেজ সেভ করলেই লাইভ)।":"Write alt text for every image, including the featured image. Alt edits sync into the content and builder widgets; they go live when you save.")+"</p></div>"
   /* Advanced */
   +'<div data-seopane="advanced" style="display:none">'
   +'<label for="'+prefix+'-canonical">Canonical URL <span class="hint">(blank = this page)</span></label><input type="url" id="'+prefix+'-canonical" class="seo-watch" value="'+esc(seo.canonical)+'" placeholder="https://…">'
   +'<label for="'+prefix+'-crumb">Breadcrumb title</label><input type="text" id="'+prefix+'-crumb" class="seo-watch" value="'+esc(seo.breadcrumbTitle)+'">'
   +'<label for="'+prefix+'-schema">Schema type</label><select id="'+prefix+'-schema" class="seo-watch">'
   +SCHEMA_TYPES.map(function(s){return '<option value="'+s+'"'+(seo.schemaType===s?" selected":"")+">"+s+"</option>";}).join("")+"</select>"
   +'<h4 style="color:var(--navy)">Robots meta</h4>'
   +[["index","Index (allow Google to index)",r.index],["follow","Follow links",r.follow],["noarchive","Noarchive",r.noarchive],["nosnippet","Nosnippet",r.nosnippet]]
     .map(function(x){return '<label class="check"><input type="checkbox" id="'+prefix+"-robots-"+x[0]+'" class="seo-watch" '+(x[2]?"checked":"")+"> "+x[1]+"</label>";}).join("")
   +'<label for="'+prefix+'-maxsnippet">Max snippet <span class="hint">(-1 = unlimited, blank = default)</span></label><input type="number" id="'+prefix+'-maxsnippet" class="seo-watch" value="'+esc(r.maxSnippet)+'">'
   +'<h4 style="color:var(--navy)">FAQ schema builder</h4><div id="'+prefix+'-seo-faq"></div>'
   +'<button type="button" class="btn ghost sm" id="'+prefix+'-seo-faq-add">+ '+esc(t("addFaq"))+"</button></div>"
   /* Social */
   +'<div data-seopane="social" style="display:none">'
   +'<label for="'+prefix+'-ogt">OG / Facebook title</label><input type="text" id="'+prefix+'-ogt" class="seo-watch" value="'+esc(seo.ogTitle)+'">'
   +'<label for="'+prefix+'-ogd">OG description</label><textarea id="'+prefix+'-ogd" class="seo-watch" rows="3">'+esc(seo.ogDescription)+"</textarea>"
   +'<label>OG image</label>'+featuredImageHtml(prefix+"-og",seo.ogImage)
   +'<div class="social-card"><img id="'+prefix+'-og-img" src="'+esc(imgSrc(seo.ogImage)||"https://seo-service-by-ajay.vercel.app/assets/logo.png")+'" alt=""><div class="meta"><div class="dom">seo-service-by-ajay.vercel.app</div><div class="ttl" id="'+prefix+'-og-ttl"></div><div class="small mut" id="'+prefix+'-og-desc"></div></div></div>'
   +'<p class="mut small">Facebook / Twitter (summary_large_image) preview — falls back to SEO title, meta description and featured image.</p></div>'
   +"</div>";
}
function collectSeo(prefix){
  var g=function(id){var el=$("#"+prefix+"-"+id);return el?el.value.trim():"";};
  var ck=function(id){var el=$("#"+prefix+"-robots-"+id);return el?el.checked:false;};
  var faq=$$("#"+prefix+"-seo-faq .faq-row").map(function(row){
    return {q:$(".faq-q",row).value.trim(),a:$(".faq-a",row).value.trim()};}).filter(function(f){return f.q||f.a;});
  var ogEl=$("#"+prefix+"-og-feat");
  return {metaTitle:g("mt"),metaDescription:g("md"),focusKeyword:g("fk"),secondaryKeywords:g("sk"),
    ogTitle:g("ogt"),ogDescription:g("ogd"),ogImage:ogEl?ogEl.value:"",canonical:g("canonical"),
    robots:{index:ck("index"),follow:ck("follow"),noarchive:ck("noarchive"),nosnippet:ck("nosnippet"),maxSnippet:g("maxsnippet")},
    schemaType:g("schema")||"WebPage",breadcrumbTitle:g("crumb"),faq:faq};
}
function faqRowHtml(q,a){return '<div class="faq-row"><label>'+esc(t("question"))+'</label><input type="text" class="faq-q seo-watch" value="'+esc(q||"")+'">'
  +'<label>'+esc(t("answer"))+'</label><textarea class="faq-a seo-watch" rows="2">'+esc(a||"")+'</textarea>'
  +'<p style="margin:8px 0 0"><button type="button" class="btn danger sm faq-del">'+esc(t("delete"))+"</button></p></div>";}
function bindFaqRows(container,onChange){$$(".faq-del",container).forEach(function(b){b.onclick=function(){b.closest(".faq-row").remove();if(onChange)onChange();};});}
function usedFocusKeywords(exceptKind,exceptId){
  var out=[];
  ["pages","posts"].forEach(function(k){arr(O[k]).forEach(function(e){if(k===exceptKind&&e.id===exceptId)return;
    var fk=obj(e.seo).focusKeyword;if(fk)out.push(fk);});});
  ["services","industries"].forEach(function(k){arr(O[k]).forEach(function(e){if(k===exceptKind&&e.id===exceptId)return;
    [obj(e.seoEn).focusKeyword,obj(e.seoBn).focusKeyword].forEach(function(fk){if(fk)out.push(fk);});});});
  return out;
}
/* ================= SEO URL + Image/Alt sections ================= */
var SEO_PANEL_STATE={};
function duplicateSlugFor(kind,exceptId,slug,lang){
  var norm=slugify(slug);if(!norm||!O)return false;
  return arr(O[kind]).some(function(e){
    if(e.id===exceptId)return false;
    if((kind==="pages"||kind==="posts")&&lang&&(e.lang||"en")!==lang)return false;
    return slugify(e.slug||"")===norm;});
}
function seoB64Enc(o){var bytes=new TextEncoder().encode(JSON.stringify(o)),bin="";
  bytes.forEach(function(b){bin+=String.fromCharCode(b);});return btoa(bin);}
function seoB64Dec(s){try{var bin=atob(String(s||"")),bytes=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));}catch(e){return null;}}
function mediaForSrc(src){
  src=String(src||"");if(!O)return null;
  var m=src.match(/[?&]id=([^&]+)/)||src.match(/^\/media\/([^/]+)/);
  if(m){var idv=m[1];try{idv=decodeURIComponent(idv);}catch(e){}
    var rec=arr(O.media).find(function(x){return x.id===idv;});if(rec)return rec;}
  return arr(O.media).find(function(x){return x.url&&x.url===src;})||null;
}
/* Collect every image the SEO panel must list: featured + all RTE/builder
   images (live DOM, or HTML-source textarea when that mode is open). */
function collectSeoImages(ctx){
  var items=[];
  if(ctx.featuredImage){
    var fm=mediaForSrc(ctx.featuredImage);
    items.push({key:"featured",featured:true,src:ctx.featuredImage,
      alt:ctx.featuredImageAlt||"",title:ctx.featuredImageTitle||"",
      caption:ctx.featuredImageCaption||"",media:fm,
      filename:imageFilename(ctx.featuredImage,fm),
      size:fm?fm.size||0:0,width:fm?fm.width||0:0,height:fm?fm.height||0:0});
  }
  arr(ctx.rteIds).forEach(function(rid){
    var srcEl=$("#"+rid+"-source"),ed=$("#"+rid);
    var sourceMode=!!(srcEl&&srcEl.style.display!=="none");
    var root=ed;
    if(sourceMode){root=document.createElement("div");root.innerHTML=srcEl.value;}
    if(!root)return;
    var seenSrc={};
    $$("img",root).forEach(function(img,idx){
      var src=img.getAttribute("src")||"";
      var occ=seenSrc[src]||0;seenSrc[src]=occ+1;
      var fig=img.closest?img.closest("figure"):null;
      var cap=fig?fig.querySelector("figcaption"):null;
      var widget=img.closest?img.closest("[data-el='widget']"):null;
      var media=mediaForSrc(src);
      items.push({key:rid+"#"+idx,rteId:rid,index:idx,occurrence:occ,sourceMode:sourceMode,
        src:src,alt:img.getAttribute("alt")||"",title:img.getAttribute("title")||"",
        caption:cap?cap.textContent.trim():"",media:media,
        filename:imageFilename(src,media),size:media?media.size||0:0,
        width:+img.getAttribute("width")||(media?media.width:0)||img.naturalWidth||0,
        height:+img.getAttribute("height")||(media?media.height:0)||img.naturalHeight||0,
        builderType:widget?widget.getAttribute("data-el-type")||"":""});
    });
  });
  if(!arr(ctx.rteIds).length&&ctx.body){
    parseImagesFromHtml(ctx.body,null).forEach(function(im,i){
      im.key="body#"+i;im.index=i;im.media=mediaForSrc(im.src);
      if(im.media){im.filename=im.media.filename||im.filename;im.size=im.media.size||0;}
      items.push(im);});
  }
  return items;
}
/* Update builder JSON (window.__builderData[field]) so reopening the
   Elementor builder does not revert an alt/title/caption edit. */
function syncBuilderJson(fieldId,src,occurrence,field,value){
  if(typeof window==="undefined"||!window.__builderData)return;
  var data=window.__builderData[fieldId];if(!data||typeof data!=="object")return;
  var seen=0,done=false;
  (function walk(node){
    if(done||!node||typeof node!=="object")return;
    if(Array.isArray(node)){node.forEach(walk);return;}
    var nodeSrc=node.src||(node.mediaId?mediaUrl(node.mediaId):"");
    if(nodeSrc&&nodeSrc===src&&("alt" in node||"caption" in node||"title" in node)){
      if(seen===occurrence){node[field]=value;done=true;return;}
      seen++;
    }
    Object.keys(node).forEach(function(k){walk(node[k]);});
  })(data);
}
/* Update data-el-settings on the builder widget wrapping this img. */
function syncWidgetSettings(img,src,occurrenceInWidget,field,value){
  var widget=img.closest?img.closest("[data-el-settings]"):null;
  if(!widget)return;
  var meta=seoB64Dec(widget.getAttribute("data-el-settings"));
  if(!meta||!meta.c)return;
  var c=meta.c,changed=false;
  if(Array.isArray(c.images)){
    var seen=0;
    c.images.forEach(function(im){
      var s=im.src||(im.id||im.mediaId?mediaUrl(im.id||im.mediaId):"");
      if(s===src){if(seen===occurrenceInWidget){im[field]=value;changed=true;}seen++;}
    });
  }else if("alt" in c||"caption" in c||"title" in c){c[field]=value;changed=true;}
  if(changed)widget.setAttribute("data-el-settings",seoB64Enc(meta));
}
function setImgCaption(img,value){
  var fig=img.closest?img.closest("figure"):null;
  if(!fig&&value){
    fig=document.createElement("figure");fig.className="el-figure";
    var anchor=(img.parentNode&&img.parentNode.tagName==="A")?img.parentNode:img;
    anchor.parentNode.insertBefore(fig,anchor);fig.appendChild(anchor);
  }
  if(!fig)return;
  var cap=fig.querySelector("figcaption");
  if(value){if(!cap){cap=document.createElement("figcaption");fig.appendChild(cap);}cap.textContent=value;}
  else if(cap)cap.remove();
}
/* Apply one alt/title/caption edit to featured panel, live DOM or HTML
   source, builder widget settings and builder JSON. */
function applySeoImageField(item,field,value){
  if(item.featured){
    var el=$("#ed-feat-"+field);
    if(el){el.value=value;el.dispatchEvent(new Event("input",{bubbles:true}));
      el.dispatchEvent(new Event("change",{bubbles:true}));}
    item[field]=value;return;
  }
  if(!item.rteId)return;
  var srcEl=$("#"+item.rteId+"-source");
  var sourceMode=!!(srcEl&&srcEl.style.display!=="none");
  var root,img;
  if(sourceMode){
    root=document.createElement("div");root.innerHTML=srcEl.value;
    img=$$("img",root)[item.index];if(!img)return;
  }else{
    var ed=$("#"+item.rteId);if(!ed)return;
    img=$$("img",ed)[item.index];if(!img)return;
  }
  if(field==="caption")setImgCaption(img,value);
  else if(value)img.setAttribute(field,value);
  else if(field==="title")img.removeAttribute("title");
  else img.setAttribute("alt","");
  /* occurrence of this src inside its own widget (gallery/carousel) */
  var widget=img.closest?img.closest("[data-el='widget']"):null,occW=0;
  if(widget){var seen=0;$$("img",widget).forEach(function(x){
    if((x.getAttribute("src")||"")===item.src){if(x===img)occW=seen;seen++;}});}
  syncWidgetSettings(img,item.src,occW,field,value);
  syncBuilderJson(item.rteId,item.src,item.occurrence||0,field,value);
  if(sourceMode){
    srcEl.value=root.innerHTML;
    srcEl.dispatchEvent(new Event("input",{bubbles:true}));
  }
  item[field]=value;
}
function seoImageSuggestion(item,kw,title){
  if(item.media&&(item.media.alt||item.media.title))
    return item.media.alt||item.media.title;
  var human=humanizeFilename(item.filename);
  if(human)return human;
  if(kw)return kw.charAt(0).toUpperCase()+kw.slice(1);
  return title||"";
}
function renderSeoUrlSection(prefix,ctx,seo,exceptKind,exceptId){
  var slugIn=$("#"+prefix+"-url-slug");if(!slugIn)return;
  var bn=LANG==="bn";
  if(document.activeElement!==slugIn)slugIn.value=ctx.slug||"";
  slugIn.disabled=!!ctx.isHome;
  var norm=slugify(ctx.slug||"");
  var path=ctx.urlPath||"/";
  if(ctx.isHome)path=(ctx.lang==="bn"||/^\/bn(\/|$)/.test(path))?"/bn":"/";
  else if(norm){
    var segs=path.split("/").filter(Boolean);
    if(segs.length)segs[segs.length-1]=norm;else segs=[norm];
    path="/"+segs.join("/");
  }
  var full=SITE+path;
  var fullIn=$("#"+prefix+"-url-full");if(fullIn)fullIn.value=full;
  var view=$("#"+prefix+"-url-view");if(view)view.href=path;
  var dup=ctx.duplicateSlug!=null?ctx.duplicateSlug
    :duplicateSlugFor(exceptKind,exceptId,ctx.slug,ctx.lang);
  var warns=urlWarnings(ctx.slug,seo.focusKeyword,{
    isHome:ctx.isHome,duplicate:dup,originalSlug:ctx.originalSlug,
    duplicateNote:exceptKind==="pages"
      ?(bn?"এই স্লাগ/পাথ অন্য পেজে আছে — সেভ করলে সংঘর্ষ হবে, আলাদা স্লাগ দিন।":"This slug/path already exists on another page — saving will clash; choose a different slug.")
      :(bn?"এই স্লাগ অন্য আইটেমে আছে — সেভ করলে সার্ভার অটো -2 যোগ করবে।":"This slug is already used — the server will auto-add -2 on save.")});
  var box=$("#"+prefix+"-url-warnings");
  if(box)box.innerHTML=ctx.isHome
    ?'<div class="alert info" style="margin-top:10px">🏠 '+(bn?"এটি হোম পেজ — URL সবসময় "+esc(path)+" থাকবে, স্লাগ বদলানো যাবে না।":"This is the home page — its URL always stays "+esc(path)+"; the slug is locked.")+"</div>"
    :warns.map(function(w){
      return '<div class="alert '+(w.level==="error"?"err":"warn")+'" style="margin-top:8px">'
        +(w.level==="error"?"⛔ ":"⚠ ")+esc(w.msg)+"</div>";}).join("")
      ||'<div class="alert ok" style="margin-top:10px">✓ '+(bn?"URL ঠিক আছে — ছোট, পরিষ্কার ও অনন্য।":"URL looks good — short, clean and unique.")+"</div>";
  return {path:path,full:full,duplicate:dup,warnings:warns};
}
function renderSeoImageSection(prefix,ctx,seo,items,onEdited,force){
  var list=$("#"+prefix+"-img-list");if(!list)return;
  var bn=LANG==="bn";
  var missing=items.filter(function(im){return !String(im.alt||"").trim();}).length;
  var badge=$("#"+prefix+"-img-badge");
  if(badge){badge.style.display=missing?"inline-flex":"none";badge.textContent=missing;}
  var summary=$("#"+prefix+"-img-summary");
  if(summary)summary.innerHTML=items.length
    ?'<div class="alert '+(missing?"err":"ok")+'">'+(missing
      ?"⚠ "+missing+" "+(bn?"টি ছবির alt টেক্সট নেই (মোট "+items.length+"টি) — লাল ঘরগুলো পূরণ করুন।":"image(s) missing alt text (of "+items.length+") — fill the red fields.")
      :"✓ "+(bn?"সব "+items.length+"টি ছবির alt টেক্সট আছে।":"All "+items.length+" image(s) have alt text."))+"</div>"
    :'<div class="alert warn">'+(bn?"কোনো ছবি নেই — ফিচার্ড ছবি সেট করুন বা উপরের বাটনে কনটেন্টে ছবি যোগ করুন।":"No images yet — set a featured image or add one to the content with the button above.")+"</div>";
  /* Re-render the cards only when the image set changes, so typing in an
     alt field never loses focus. */
  var sig=items.map(function(im){return im.key+"|"+im.src;}).join(";;")+"#"+(seo.focusKeyword||"");
  var st=SEO_PANEL_STATE[prefix]||(SEO_PANEL_STATE[prefix]={});
  st.items=items;
  if(!force&&st.imgSig===sig){
    /* keep missing-alt highlighting in sync without re-rendering */
    $$("[data-img-alt]",list).forEach(function(inp){
      var it=items[+inp.dataset.imgAlt];
      if(it)inp.classList.toggle("alt-missing",!String(it.alt||"").trim());});
    return;
  }
  st.imgSig=sig;
  var kw=String(seo.focusKeyword||"").trim();
  list.innerHTML=items.map(function(im,i){
    var meta=[];
    meta.push(im.featured?(bn?"⭐ ফিচার্ড ছবি":"⭐ Featured image")
      :(im.builderType?(bn?"🧱 বিল্ডার: ":"🧱 Builder: ")+im.builderType:(bn?"কনটেন্ট ছবি":"Content image")));
    if(im.size)meta.push(fmtSize(im.size)+(im.size>500*1024?" ⚠":""));
    if(im.width&&im.height)meta.push(im.width+"×"+im.height+"px");
    var kwBtn=kw?'<button type="button" class="btn ghost sm" data-img-kw="'+i+'">🎯 '
      +(bn?"alt-এ কিওয়ার্ড ব্যবহার করুন":"Use focus keyword in alt")+"</button>":"";
    return '<div class="seo-img-card'+(String(im.alt||"").trim()?"":" missing")+'">'
     +'<div class="seo-img-thumb"><img src="'+esc(imgSrc(im.src))+'" alt="" loading="lazy"></div>'
     +'<div class="seo-img-fields"><div class="seo-img-name" title="'+esc(im.src)+'">'+esc(im.filename)+"</div>"
     +'<div class="mut small">'+esc(meta.join(" · "))+"</div>"
     +'<label>Alt text '+(String(im.alt||"").trim()?"":'<span class="err-text">('+(bn?"নেই":"missing")+")</span>")
     +'<input type="text" data-img-alt="'+i+'" class="'+(String(im.alt||"").trim()?"":"alt-missing")
     +'" value="'+esc(im.alt||"")+'" placeholder="'+esc(seoImageSuggestion(im,kw,ctx.title)||(bn?"ছবির বর্ণনা লিখুন":"Describe this image"))+'"></label>'
     +'<label>Title<input type="text" data-img-title="'+i+'" value="'+esc(im.title||"")+'"></label>'
     +'<label>Caption<input type="text" data-img-caption="'+i+'" value="'+esc(im.caption||"")+'"></label>'
     +(kwBtn?'<p style="margin:8px 0 0">'+kwBtn+"</p>":"")
     +"</div></div>";
  }).join("");
  ["alt","title","caption"].forEach(function(field){
    $$("[data-img-"+field+"]",list).forEach(function(inp){
      inp.addEventListener("input",function(){
        var it=(SEO_PANEL_STATE[prefix].items||[])[+inp.dataset["img"+field.charAt(0).toUpperCase()+field.slice(1)]];
        if(!it)return;
        applySeoImageField(it,field,inp.value);
        if(field==="alt")inp.classList.toggle("alt-missing",!inp.value.trim());
        if(onEdited)onEdited();
      });
    });
  });
  $$("[data-img-kw]",list).forEach(function(btn){
    btn.onclick=function(){
      var i=+btn.dataset.imgKw,it=(SEO_PANEL_STATE[prefix].items||[])[i];if(!it||!kw)return;
      var suggestion=String(it.alt||"").trim()
        ?(it.alt.toLowerCase().indexOf(kw.toLowerCase())>-1?it.alt:it.alt.replace(/\s+$/,"")+" — "+kw)
        :kw.charAt(0).toUpperCase()+kw.slice(1);
      applySeoImageField(it,"alt",suggestion);
      var inp=$('[data-img-alt="'+i+'"]',list);
      if(inp){inp.value=suggestion;inp.classList.remove("alt-missing");inp.focus();}
      if(onEdited)onEdited();
    };
  });
}

/* getCtx() must return {title,slug,body,excerpt,featuredImage,
   featuredImageAlt,h1,titleIsH1,rteIds,urlPath} */
function bindSeoPanel(prefix,seo,getCtx,exceptKind,exceptId){
  var panel=$("#"+prefix+"-seo-panel");if(!panel)return;
  $$("[data-seotab]",panel).forEach(function(b){b.onclick=function(){
    $$("[data-seotab]",panel).forEach(function(x){x.classList.toggle("on",x===b);});
    $$("[data-seopane]",panel).forEach(function(p){p.style.display=p.dataset.seopane===b.dataset.seotab?"block":"none";});};});
  $$("[data-serp]",panel).forEach(function(b){b.onclick=function(){
    $$("[data-serp]",panel).forEach(function(x){x.classList.toggle("on",x===b);});
    $("#"+prefix+"-serp").classList.toggle("mobile",b.dataset.serp==="mobile");};});
  var faqBox=$("#"+prefix+"-seo-faq");
  faqBox.innerHTML=arr(obj(seo).faq).map(function(f){return faqRowHtml(f.q,f.a);}).join("");
  var update=debounce(function(){updateSeoPanel(prefix,getCtx,exceptKind,exceptId);},120);
  bindFaqRows(faqBox,update);
  $("#"+prefix+"-seo-faq-add").onclick=function(){faqBox.insertAdjacentHTML("beforeend",faqRowHtml("",""));bindFaqRows(faqBox,update);
    $$(".seo-watch",faqBox).forEach(function(el){el.oninput=update;});};
  bindFeatured(prefix+"-og",update);
  $$(".seo-watch",panel).forEach(function(el){el.addEventListener("input",update);el.addEventListener("change",update);});
  /* --- URL section: slug syncs with the main slug field both ways --- */
  var slugIn=$("#"+prefix+"-url-slug");
  if(slugIn){
    slugIn.addEventListener("input",function(){
      var ctx=getCtx()||{};
      var main=ctx.slugFieldId?$("#"+ctx.slugFieldId):$("#ed-slug");
      if(main&&main.value!==slugIn.value){
        main.value=slugIn.value;
        main.dispatchEvent(new Event("input",{bubbles:true}));
      }
      update();
    });
    slugIn.addEventListener("blur",function(){
      var clean=slugify(slugIn.value);
      if(clean&&clean!==slugIn.value){
        slugIn.value=clean;
        var ctx=getCtx()||{};
        var main=ctx.slugFieldId?$("#"+ctx.slugFieldId):$("#ed-slug");
        if(main){main.value=clean;main.dispatchEvent(new Event("input",{bubbles:true}));}
        update();
      }
    });
  }
  var copyBtn=$("#"+prefix+"-url-copy");
  if(copyBtn)copyBtn.onclick=function(){
    var full=($("#"+prefix+"-url-full")||{}).value||"";
    var done=function(){toast((LANG==="bn"?"URL কপি হয়েছে: ":"URL copied: ")+full,"ok");};
    if(navigator.clipboard&&navigator.clipboard.writeText)
      navigator.clipboard.writeText(full).then(done).catch(function(){prompt("Copy URL:",full);});
    else prompt("Copy URL:",full);
  };
  /* --- Image section: add image + bulk alt fill --- */
  var edited=function(){
    var ctx=getCtx()||{};
    if(typeof ctx.onContentChange==="function")ctx.onContentChange();
    update();
  };
  var addBtn=$("#"+prefix+"-img-add");
  if(addBtn)addBtn.onclick=function(){
    pickMedia(function(item){
      var ctx=getCtx()||{};
      var seoNow=collectSeo(prefix);
      var suggestion=(item.alt||item.title||seoNow.focusKeyword||"");
      var alt=prompt(LANG==="bn"?"ছবির alt টেক্সট লিখুন (SEO-র জন্য জরুরি):"
        :"Alt text for this image (important for SEO):",suggestion);
      if(alt===null)alt=suggestion;
      var rid=ctx.mainRteId||arr(ctx.rteIds)[0];
      if(!rid){toast(LANG==="bn"?"কনটেন্ট ফিল্ড পাওয়া যায়নি":"No content field found","err");return;}
      var html='<figure class="el-figure"><img src="'+esc(mediaUrl(item.id,item.filename))+'" alt="'+esc(alt||"")+'"'
        +(item.title?' title="'+esc(item.title)+'"':"")+' loading="lazy">'
        +(item.caption?"<figcaption>"+esc(item.caption)+"</figcaption>":"")+"</figure>";
      var srcEl=$("#"+rid+"-source");
      if(srcEl&&srcEl.style.display!=="none"){
        srcEl.value=(srcEl.value||"")+"\n"+html;
        srcEl.dispatchEvent(new Event("input",{bubbles:true}));
      }else{
        var ed=$("#"+rid);if(!ed)return;
        ed.insertAdjacentHTML("beforeend",html);
        ed.dispatchEvent(new Event("input",{bubbles:true}));
      }
      var st=SEO_PANEL_STATE[prefix];if(st)st.imgSig=null;
      toast(LANG==="bn"?"ছবি যোগ হয়েছে ✓ সেভ করলেই লাইভ হবে":"Image added ✓ — save to publish it","ok");
      edited();
    });
  };
  var bulkBtn=$("#"+prefix+"-img-bulk");
  if(bulkBtn)bulkBtn.onclick=function(){
    var ctx=getCtx()||{};var seoNow=collectSeo(prefix);
    var items=collectSeoImages(ctx);var filled=0;
    items.forEach(function(im){
      if(String(im.alt||"").trim())return;
      var suggestion=seoImageSuggestion(im,seoNow.focusKeyword,ctx.title);
      if(suggestion){applySeoImageField(im,"alt",suggestion);filled++;}
    });
    var st=SEO_PANEL_STATE[prefix];if(st)st.imgSig=null;
    toast(filled?(LANG==="bn"?filled+"টি alt পূরণ হয়েছে — যাচাই করে সেভ করুন ✓"
      :filled+" alt text(s) filled — review, then save ✓")
      :(LANG==="bn"?"খালি alt নেই":"No missing alt text"),filled?"ok":"");
    edited();
  };
  updateSeoPanel(prefix,getCtx,exceptKind,exceptId);
  return update;
}
function updateSeoPanel(prefix,getCtx,exceptKind,exceptId){
  var panel=$("#"+prefix+"-seo-panel");if(!panel)return;
  var ctx=getCtx()||{};var seo=collectSeo(prefix);
  var used=usedFocusKeywords(exceptKind,exceptId);
  var seoImages=collectSeoImages(ctx);
  var dupSlug=ctx.duplicateSlug!=null?ctx.duplicateSlug
    :duplicateSlugFor(exceptKind,exceptId,ctx.slug,ctx.lang);
  ctx.duplicateSlug=dupSlug;
  var res=seoScore({title:ctx.title,slug:ctx.slug,body:ctx.body,excerpt:ctx.excerpt,
    featuredImage:ctx.featuredImage,featuredImageAlt:ctx.featuredImageAlt,
    featuredImageTitle:ctx.featuredImageTitle,featuredImageCaption:ctx.featuredImageCaption,
    images:seoImages,duplicateSlug:dupSlug,isHome:ctx.isHome,
    h1:ctx.h1,titleIsH1:ctx.titleIsH1,seo:seo,usedKeywords:used});
  var urlInfo=renderSeoUrlSection(prefix,ctx,seo,exceptKind,exceptId);
  renderSeoImageSection(prefix,ctx,seo,seoImages,function(){
    if(typeof ctx.onContentChange==="function")ctx.onContentChange();
    updateSeoPanel(prefix,getCtx,exceptKind,exceptId);
  });
  var s=res.score;
  $("#"+prefix+"-score").textContent=s;
  var ring=$("#"+prefix+"-ring");ring.style.stroke=scoreColor(s);
  ring.style.strokeDashoffset=String(201-(201*s/100));
  $("#"+prefix+"-score-badge").innerHTML=scoreBadge(s)+" <span class='small mut'>"+res.words+" words · density "+res.density+"% · "+res.checks.length+" checks"
    +(res.missingAlt?' · <span class="err-text">🖼 '+res.missingAlt+" alt missing</span>":"")+"</span>";
  $("#"+prefix+"-checklist").innerHTML=res.checks.map(function(c){
    var fix=(c.id==="h1-single"&&!c.pass&&arr(ctx.rteIds).length)
      ?' <button type="button" class="btn ghost sm" data-fix-h1="'+prefix+'">'
       +(LANG==="bn"?"অতিরিক্ত H1 → H2 করুন":"Demote extra H1s to H2")+"</button>":"";
    if(!c.pass&&/^(images|images-alt-all|kw-alt|featured-image|featured-alt-kw|image-filename-kw|image-size)$/.test(c.id))
      fix+=' <button type="button" class="btn ghost sm" data-goto-seotab="images">🖼 Image SEO</button>';
    if(!c.pass&&/^(kw-slug|url-length|url-clean|url-unique)$/.test(c.id))
      fix+=' <button type="button" class="btn ghost sm" data-goto-seotab="url">🔗 URL</button>';
    return '<li class="'+(c.pass?"pass":"fail")+'"><span class="mark">'+(c.pass?"✓":"✕")+"</span><span>"+esc(c.label)
      +(c.pass?"":'<span class="tip">'+esc(c.tip)+"</span>")+fix+"</span></li>";}).join("");
  var fixBtn=$("[data-fix-h1]",panel);
  if(fixBtn)fixBtn.onclick=function(){
    var keepFirst=!ctx.titleIsH1,seen=0;
    arr(ctx.rteIds).forEach(function(rid){
      var html=rteValue(rid);
      var fixed=html.replace(/<(\/?)h1(\b[^>]*)>/gi,function(m,slash,attrs){
        if(!slash)seen++;
        if(keepFirst&&seen<=1)return m;
        return "<"+slash+"h2"+(slash?"":attrs)+">";});
      if(fixed!==html){rteSet(rid,fixed);
        var edEl=$("#"+rid);if(edEl)edEl.dispatchEvent(new Event("input",{bubbles:true}));
        var srcEl=$("#"+rid+"-source");if(srcEl)srcEl.dispatchEvent(new Event("input",{bubbles:true}));}});
    toast(LANG==="bn"?"অতিরিক্ত H1 H2 করা হয়েছে ✓":"Extra H1s demoted to H2 ✓","ok");
    updateSeoPanel(prefix,getCtx,exceptKind,exceptId);};
  $$("[data-goto-seotab]",panel).forEach(function(b){b.onclick=function(){
    var tab=$('[data-seotab="'+b.dataset.gotoSeotab+'"]',panel);
    if(tab){tab.click();tab.scrollIntoView({behavior:"smooth",block:"center"});}};});
  var warn=$("#"+prefix+"-kw-warn");
  var dup=seo.focusKeyword&&used.map(function(k){return k.toLowerCase();}).indexOf(seo.focusKeyword.toLowerCase())>-1;
  warn.innerHTML=dup?'<div class="alert warn" style="margin-top:8px">⚠ '+(LANG==="bn"?"এই ফোকাস কিওয়ার্ড অন্য পেজে ইতিমধ্যে ব্যবহৃত — ক্যানিবালাইজেশন হতে পারে।":"This focus keyword is already used on another page — risk of keyword cannibalization.")+"</div>":"";
  var title=seo.metaTitle||ctx.title||"(no title)";
  var desc=seo.metaDescription||ctx.excerpt||stripHtml(ctx.body).slice(0,155);
  $("#"+prefix+"-serp-title").textContent=title.length>60?title.slice(0,60)+"…":title;
  $("#"+prefix+"-serp-desc").textContent=desc.length>160?desc.slice(0,160)+"…":desc;
  $("#"+prefix+"-serp-url").textContent=(urlInfo&&urlInfo.full)||SITE+(ctx.urlPath||"/");
  var mtcc=$("#"+prefix+"-mt-cc");mtcc.textContent=seo.metaTitle.length+" / 60";mtcc.className="charcount"+(seo.metaTitle.length>60?" over":"");
  var mdcc=$("#"+prefix+"-md-cc");mdcc.textContent=seo.metaDescription.length+" / 160";mdcc.className="charcount"+(seo.metaDescription.length>160?" over":"");
  $("#"+prefix+"-og-ttl").textContent=seo.ogTitle||title;
  $("#"+prefix+"-og-desc").textContent=seo.ogDescription||desc;
  var ogImg=$("#"+prefix+"-og-img");var ogVal=($("#"+prefix+"-og-feat")||{}).value;
  ogImg.src=imgSrc(ogVal||ctx.featuredImage)||"https://seo-service-by-ajay.vercel.app/assets/logo.png";
  return res;
}

