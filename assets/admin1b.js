/* Admin CMS part 1b (editors) — loads after admin.js, before admin2.js */
/* ================= editors: page / post / service / industry ================= */
function blankEntity(kind){
  var feat={featuredImage:"",featuredImageAlt:"",featuredImageTitle:"",featuredImageCaption:"",showFeaturedImage:false};
  if(kind==="pages")return Object.assign({id:null,lang:"en",path:"",slug:"",title:"",h1:"",builder:null,body:"",excerpt:"",status:"draft",template:"default",seo:defaultSeo()},feat);
  if(kind==="posts")return Object.assign({id:null,slug:"",title:"",h1:"",builder:null,excerpt:"",body:"",lang:"en",status:"draft",publishAt:"",categories:[],tags:[],authorName:(USER&&USER.displayName)||"Ajay Ghosh",seo:defaultSeo()},feat);
  if(kind==="services")return Object.assign({id:null,slug:"",order:arr(O.services).length+1,status:"publish",
    en:{name:"",h1:"",body:"",builder:null,intro:"",who:"",problem:"",included:[],faq:[]},
    bn:{name:"",h1:"",body:"",builder:null,intro:"",who:"",problem:"",included:[],faq:[]},
    seoEn:defaultSeo(),seoBn:defaultSeo()},feat);
  return Object.assign({id:null,slug:"",order:arr(O.industries).length+1,status:"publish",
    en:{name:"",h1:"",body:"",builder:null,intro:"",included:[]},
    bn:{name:"",h1:"",body:"",builder:null,intro:"",included:[]},seoEn:defaultSeo(),seoBn:defaultSeo()},feat);
}
function taxCheckboxes(kind,selected){
  var items=arr(O[kind]);
  if(!items.length)return '<p class="mut small">'+esc(t("noItems"))+"</p>";
  return items.map(function(it){var on=arr(selected).indexOf(it.id)>-1||arr(selected).indexOf(it.slug)>-1||arr(selected).indexOf(it.name)>-1;
    return '<label class="check"><input type="checkbox" data-tax="'+kind+'" value="'+esc(it.id)+'" '+(on?"checked":"")+"> "+esc(it.name)+"</label>";}).join("");
}
function viewEditor(kind,id){
  var v=$("#view");var isNew=!id;
  var e=isNew?blankEntity(kind):arr(O[kind]).find(function(x){return x.id===id;});
  if(!e){v.innerHTML='<div class="alert err">Item not found.</div>';return;}
  e=JSON.parse(JSON.stringify(e));
  var bilingual=(kind==="services"||kind==="industries");
  if(typeof window!=="undefined"){
    window.__builderData={};
    if(bilingual){window.__builderData["ed-en-body"]=obj(e.en).builder||null;
      window.__builderData["ed-bn-body"]=obj(e.bn).builder||null;}
    else window.__builderData["ed-body"]=e.builder||null;
  }
  setTitle((isNew?t("addNew"):t("edit"))+" — "+t(kind));
  var draftKey="cms-draft-"+kind+"-"+(id||"new");
  var localDraft=null;try{localDraft=JSON.parse(localStorage.getItem(draftKey)||"null");}catch(ex){}
  var mainHtml="",sideHtml="";
  if(!bilingual){
    mainHtml='<div class="card"><label for="ed-title">'+esc(t("title"))+' *</label>'
     +'<input type="text" id="ed-title" class="title-input seo-watch-main" value="'+esc(e.title||"")+'" placeholder="'+esc(t("title"))+'">'
     +'<div class="slug-row"><span class="mut small">'+esc(SITE)+(kind==="posts"?"/blog/":"/")+'</span><input type="text" id="ed-slug" class="seo-watch-main" value="'+esc(e.slug||"")+'" aria-label="Slug">'
     +'<span class="mut small">'+(LANG==="bn"?"স্লাগ বদলালে পুরনো URL থেকে redirect তৈরি হবে":"Changing the slug creates a redirect from the old URL")+"</span></div>"
     +'<label for="ed-h1">'+(LANG==="bn"?"H1 হেডিং (ডিফল্ট: টাইটেলই H1)":"H1 heading (page title = H1 by default)")+"</label>"
     +'<input type="text" id="ed-h1" class="seo-watch-main" value="'+esc(e.h1||"")+'" placeholder="'+esc(e.title||"")+'">'
     +'<p class="mut small">'+(LANG==="bn"?"SEO টাইটেল থেকে আলাদা। খালি রাখলে টাইটেল/কনটেন্টের H1 ব্যবহৃত হবে।":"Separate from the SEO title. Leave blank to use the title / content H1.")+"</p>"
     +(kind==="pages"?'<div class="field-row"><div><label for="ed-lang">'+esc(t("language"))+'</label><select id="ed-lang"><option value="en"'+(e.lang!=="bn"?" selected":"")+'>English</option><option value="bn"'+(e.lang==="bn"?" selected":"")+">বাংলা</option></select></div>"
       +'<div><label for="ed-template">'+esc(t("template"))+'</label><select id="ed-template">'+["default","landing","full-width","contact","directory"].map(function(x){return '<option value="'+x+'"'+(e.template===x?" selected":"")+">"+x+"</option>";}).join("")+"</select></div></div>"
       +'<label for="ed-path">Path <span class="hint">(optional, e.g. /bn/about)</span></label><input type="text" id="ed-path" value="'+esc(e.path||"")+'">':"")
     +(kind==="posts"?'<div class="field-row"><div><label for="ed-lang">'+esc(t("language"))+'</label><select id="ed-lang"><option value="en"'+(e.lang!=="bn"?" selected":"")+'>English</option><option value="bn"'+(e.lang==="bn"?" selected":"")+">বাংলা</option></select></div>"
       +'<div><label for="ed-author">'+esc(t("author"))+'</label><input type="text" id="ed-author" value="'+esc(e.authorName||"")+'"></div></div>':"")
     +'<label>'+esc(t("content"))+"</label>"+rteHtml("ed-body",e.body||"")
     +'<label for="ed-excerpt">'+esc(t("excerpt"))+'</label><textarea id="ed-excerpt" class="seo-watch-main" rows="3">'+esc(e.excerpt||"")+"</textarea></div>";
    sideHtml='<div class="card"><h3>'+esc(t("publish"))+'</h3><label for="ed-status">'+esc(t("status"))+'</label>'
     +'<select id="ed-status">'+["publish","draft","scheduled"].map(function(s){return '<option value="'+s+'"'+(e.status===s?" selected":"")+">"+s+"</option>";}).join("")+"</select>"
     +(kind==="posts"?'<label for="ed-publish-at">Schedule / publish date</label><input type="datetime-local" id="ed-publish-at" value="'+esc(e.publishAt?String(e.publishAt).slice(0,16):"")+'">':"")
     +(kind==="posts"?'<label>'+esc(t("categories"))+'</label><div class="tax-box" id="ed-cats">'+taxCheckboxes("categories",e.categories)+'</div>'
       +'<div class="quick-add"><input type="text" id="qa-cat" placeholder="+ '+esc(t("categories"))+'" aria-label="Quick add category"><button type="button" class="btn ghost sm" id="qa-cat-btn">'+esc(t("addNew"))+"</button></div>"
       +'<label>'+esc(t("tags"))+'</label><div class="tax-box" id="ed-tags">'+taxCheckboxes("tags",e.tags)+'</div>'
       +'<div class="quick-add"><input type="text" id="qa-tag" placeholder="+ '+esc(t("tags"))+'" aria-label="Quick add tag"><button type="button" class="btn ghost sm" id="qa-tag-btn">'+esc(t("addNew"))+"</button></div>":"")
     +'<div class="savebar"><button class="btn gold" id="ed-save">'+esc(t("save"))+'</button>'
     +(!isNew?'<a class="btn ghost" href="'+esc(publicUrl(kind,e))+'?preview=1" target="_blank" rel="noopener">'+esc(t("preview"))+"</a>":"")
     +'<button class="btn ghost" id="ed-back">← '+esc(t(kind))+'</button></div>'
     +'<p class="autosave" id="ed-autosave"></p></div>'
     +featuredPanelHtml("ed",e)
     +seoPanelHtml("ed",e.seo,publicUrl(kind,e));
  }else{
    var langPane=function(lg){
      var d=obj(e[lg]);var isSvc=kind==="services";
      return '<div data-langpane="'+lg+'" style="display:'+(lg==="en"?"block":"none")+'">'
       +'<label>'+esc(t("name"))+" ("+(lg==="en"?"English":"বাংলা")+') *</label><input type="text" id="ed-'+lg+'-name" class="title-input" value="'+esc(d.name||"")+'">'
       +'<label for="ed-'+lg+'-h1">'+(LANG==="bn"?"H1 হেডিং (ডিফল্ট: টাইটেলই H1)":"H1 heading (page title = H1 by default)")+"</label>"
       +'<input type="text" id="ed-'+lg+'-h1" value="'+esc(d.h1||"")+'" placeholder="'+esc(d.name||"")+'">'
       +'<p class="mut small">'+(LANG==="bn"?"SEO টাইটেল থেকে আলাদা। খালি রাখলে নামই H1 হবে।":"Separate from the SEO title. Leave blank to use the name as H1.")+"</p>"
       +'<label>'+esc(t("intro"))+"</label>"+rteHtml("ed-"+lg+"-intro",d.intro||"")
       +(isSvc?'<label>'+esc(t("who"))+"</label>"+rteHtml("ed-"+lg+"-who",d.who||"")
              +'<label>'+esc(t("problem"))+"</label>"+rteHtml("ed-"+lg+"-problem",d.problem||""):"")
       +'<label>'+esc(t("included"))+'</label><textarea id="ed-'+lg+'-included" rows="6">'+esc(arr(d.included).join("\n"))+"</textarea>"
       +'<label>'+(LANG==="bn"?"বিল্ডার কনটেন্ট (Elementor)":"Builder content (Elementor)")+"</label>"
       +rteHtml("ed-"+lg+"-body",d.body||"")
       +'<p class="mut small">'+(LANG==="bn"?"\"যা যা অন্তর্ভুক্ত\" তালিকার পরে পেজে দেখাবে।":"Shown on the page after the included list.")+"</p>"
       +(isSvc?'<h4 style="color:var(--navy)">'+esc(t("faq"))+'</h4><div id="ed-'+lg+'-faq">'
              +arr(d.faq).map(function(f){return faqRowHtml(f.q,f.a);}).join("")
              +'</div><button type="button" class="btn ghost sm" id="ed-'+lg+'-faq-add">+ '+esc(t("addFaq"))+"</button>":"")
       +"</div>";};
    mainHtml='<div class="card"><div class="tabs" role="tablist"><button type="button" data-langtab="en" class="on">English</button><button type="button" data-langtab="bn">বাংলা</button></div>'
     +langPane("en")+langPane("bn")
     +'<div class="slug-row"><span class="mut small">'+esc(SITE)+(kind==="services"?"/services/":"/industries/")+'</span><input type="text" id="ed-slug" value="'+esc(e.slug||"")+'" aria-label="Slug">'
     +'<span class="mut small">'+(LANG==="bn"?"স্লাগ বদলালে redirect তৈরি হবে":"Changing the slug creates a redirect")+"</span></div></div>";
    sideHtml='<div class="card"><h3>'+esc(t("publish"))+'</h3><label for="ed-status">'+esc(t("status"))+'</label>'
     +'<select id="ed-status">'+["publish","draft"].map(function(s){return '<option value="'+s+'"'+(e.status===s?" selected":"")+">"+s+"</option>";}).join("")+"</select>"
     +'<label for="ed-order">'+esc(t("order"))+'</label><input type="number" id="ed-order" value="'+esc(e.order!=null?e.order:0)+'">'
     +'<div class="savebar"><button class="btn gold" id="ed-save">'+esc(t("save"))+'</button>'
     +(!isNew?'<a class="btn ghost" href="'+esc(publicUrl(kind,e))+'?preview=1" target="_blank" rel="noopener">'+esc(t("preview"))+"</a>":"")
     +'<button class="btn ghost" id="ed-back">← '+esc(t(kind))+'</button></div><p class="autosave" id="ed-autosave"></p></div>'
     +featuredPanelHtml("ed",e)
     +'<div class="tabs" style="margin-bottom:0"><button type="button" data-seolang="en" class="on">SEO — English</button><button type="button" data-seolang="bn">SEO — বাংলা</button></div>'
     +'<div data-seolangpane="en">'+seoPanelHtml("eden",e.seoEn,publicUrl(kind,e))+"</div>"
     +'<div data-seolangpane="bn" style="display:none">'+seoPanelHtml("edbn",e.seoBn,"/bn"+publicUrl(kind,e))+"</div>";
  }
  v.innerHTML=(localDraft?'<div class="alert info">'+esc(t("restoreDraft"))+' <button class="btn ghost sm" id="draft-restore">'+esc(t("restore"))+'</button> <button class="btn ghost sm" id="draft-discard">'+esc(t("discard"))+"</button></div>":"")
   +'<div class="editor-grid"><div>'+mainHtml+'</div><div class="editor-side">'+sideHtml+"</div></div>";

  /* ---- collect / ctx ---- */
  function collect(){
    var out=JSON.parse(JSON.stringify(e));
    Object.assign(out,collectFeatured("ed"));
    if(!bilingual){
      out.title=$("#ed-title").value.trim();out.slug=$("#ed-slug").value.trim()||slugify(out.title);
      out.h1=$("#ed-h1").value.trim();
      out.builder=(typeof window!=="undefined"&&window.__builderData&&
        Object.prototype.hasOwnProperty.call(window.__builderData,"ed-body"))
        ?window.__builderData["ed-body"]:(e.builder||null);
      out.body=rteValue("ed-body");out.excerpt=$("#ed-excerpt").value.trim();
      out.status=$("#ed-status").value;
      out.lang=$("#ed-lang")?$("#ed-lang").value:"en";
      if(kind==="pages"){out.template=$("#ed-template").value;out.path=$("#ed-path").value.trim();}
      if(kind==="posts"){out.authorName=$("#ed-author").value.trim();
        out.publishAt=$("#ed-publish-at").value?new Date($("#ed-publish-at").value).toISOString():"";
        if(out.status==="scheduled"&&!out.publishAt)out.status="draft";
        out.categories=$$('[data-tax="categories"]:checked').map(function(c){return c.value;});
        out.tags=$$('[data-tax="tags"]:checked').map(function(c){return c.value;});}
      out.seo=collectSeo("ed");
    }else{
      out.slug=$("#ed-slug").value.trim()||slugify($("#ed-en-name").value);
      out.status=$("#ed-status").value;out.order=+$("#ed-order").value||0;
      ["en","bn"].forEach(function(lg){
        var bd=(typeof window!=="undefined"&&window.__builderData&&
          Object.prototype.hasOwnProperty.call(window.__builderData,"ed-"+lg+"-body"))
          ?window.__builderData["ed-"+lg+"-body"]:(obj(e[lg]).builder||null);
        var d={name:$("#ed-"+lg+"-name").value.trim(),h1:$("#ed-"+lg+"-h1").value.trim(),
          body:rteValue("ed-"+lg+"-body"),builder:bd,
          intro:rteValue("ed-"+lg+"-intro"),
          included:$("#ed-"+lg+"-included").value.split("\n").map(function(s){return s.trim();}).filter(Boolean)};
        if(kind==="services"){d.who=rteValue("ed-"+lg+"-who");d.problem=rteValue("ed-"+lg+"-problem");
          d.faq=$$("#ed-"+lg+"-faq .faq-row").map(function(row){return {q:$(".faq-q",row).value.trim(),a:$(".faq-a",row).value.trim()};})
            .filter(function(f){return f.q||f.a;});}
        if(kind!=="services"){var prev=obj(e[lg]);
          ["who","problem","faq"].forEach(function(k){if(prev[k]!==undefined)d[k]=prev[k];});}
        out[lg]=d;});
      out.seoEn=collectSeo("eden");out.seoBn=collectSeo("edbn");
    }
    if(isNew)delete out.id;
    return out;
  }
  function ctxFor(lg){
    var feat=collectFeatured("ed");
    if(!bilingual)return {title:$("#ed-title").value,slug:$("#ed-slug").value,body:rteValue("ed-body"),
      excerpt:$("#ed-excerpt").value,featuredImage:feat.featuredImage,featuredImageAlt:feat.featuredImageAlt,
      featuredImageTitle:feat.featuredImageTitle,featuredImageCaption:feat.featuredImageCaption,
      h1:$("#ed-h1").value.trim(),titleIsH1:kind==="posts",rteIds:["ed-body"],mainRteId:"ed-body",
      slugFieldId:"ed-slug",originalSlug:e.slug||"",
      lang:$("#ed-lang")?$("#ed-lang").value:"en",
      isHome:kind==="pages"&&!!id&&!e.path,
      onContentChange:autosave,
      urlPath:publicUrl(kind,{slug:$("#ed-slug").value,lang:$("#ed-lang")?$("#ed-lang").value:"en",
        path:kind==="pages"&&$("#ed-path")?($("#ed-path").value||(id&&!e.path?"":$("#ed-slug").value)):""})};
    var body=[rteValue("ed-"+lg+"-intro")];
    if(kind==="services"){body.push(rteValue("ed-"+lg+"-who"),rteValue("ed-"+lg+"-problem"));}
    body.push("<ul>"+$("#ed-"+lg+"-included").value.split("\n").filter(Boolean).map(function(s){return "<li>"+esc(s)+"</li>";}).join("")+"</ul>");
    body.push(rteValue("ed-"+lg+"-body"));
    var rteIds=["ed-"+lg+"-intro","ed-"+lg+"-body"];
    if(kind==="services")rteIds.splice(1,0,"ed-"+lg+"-who","ed-"+lg+"-problem");
    return {title:$("#ed-"+lg+"-name").value,slug:$("#ed-slug").value,body:body.join("\n"),excerpt:"",
      featuredImage:feat.featuredImage,featuredImageAlt:feat.featuredImageAlt,
      featuredImageTitle:feat.featuredImageTitle,featuredImageCaption:feat.featuredImageCaption,
      h1:$("#ed-"+lg+"-h1").value.trim(),titleIsH1:true,rteIds:rteIds,mainRteId:"ed-"+lg+"-body",
      slugFieldId:"ed-slug",originalSlug:e.slug||"",lang:lg,isHome:false,
      onContentChange:autosave,
      urlPath:(lg==="bn"?"/bn":"")+publicUrl(kind,{slug:$("#ed-slug").value})};
  }
  var seoUpdaters=[];
  var autosave=debounce(function(){
    try{localStorage.setItem(draftKey,JSON.stringify({at:Date.now(),data:collect()}));}catch(ex){}
    var el=$("#ed-autosave");if(el)el.textContent="💾 "+t("autosaveDraft")+" · "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
    seoUpdaters.forEach(function(u){if(u)u();});
  },600);
  /* ---- bind ---- */
  bindFeaturedPanel("ed",autosave);
  if(!bilingual){
    bindRte("ed-body",autosave,{lang:e.lang||"en",titleFn:function(){return $("#ed-title").value;}});
    seoUpdaters.push(bindSeoPanel("ed",e.seo,function(){return ctxFor();},kind,id));
    var slugTouched=!!e.slug;
    $("#ed-slug").addEventListener("input",function(){slugTouched=true;autosave();});
    $("#ed-title").addEventListener("input",function(ev){if(!slugTouched)$("#ed-slug").value=slugify(ev.target.value);autosave();});
    $$(".seo-watch-main").forEach(function(el){el.addEventListener("input",autosave);});
    if(kind==="posts"){
      var quickAdd=function(inputId,btnId,taxKind,boxId){
        var btn=$(btnId);if(!btn)return;btn.onclick=function(){var name=$(inputId).value.trim();if(!name)return;
          try{localStorage.setItem(draftKey,JSON.stringify({at:Date.now(),data:collect()}));}catch(ex){}
          busy(btn,true,"…");
          api((taxKind==="categories"?"category":"tag")+"-save",{name:name,slug:slugify(name)})
            .then(function(){return refresh(function(){render();
              toast(t("saved")+" ✓ — "+(LANG==="bn"?"আবার খুললে নতুনটি দেখবেন, ড্রাফট সেভ আছে":"reopen the post to tick it; your draft is auto-saved"),"ok");});})
            .catch(function(ex){busy(btn,false);toast(ex.message,"err");});};};
      quickAdd("#qa-cat","#qa-cat-btn","categories","#ed-cats");
      quickAdd("#qa-tag","#qa-tag-btn","tags","#ed-tags");
    }
  }else{
    ["en","bn"].forEach(function(lg){
      var rteOpts={lang:lg,titleFn:function(){return $("#ed-"+lg+"-name").value;}};
      bindRte("ed-"+lg+"-intro",autosave,rteOpts);
      bindRte("ed-"+lg+"-body",autosave,rteOpts);
      $("#ed-"+lg+"-h1").addEventListener("input",autosave);
      if(kind==="services"){bindRte("ed-"+lg+"-who",autosave,rteOpts);bindRte("ed-"+lg+"-problem",autosave,rteOpts);
        var faqBox=$("#ed-"+lg+"-faq");bindFaqRows(faqBox,autosave);
        $("#ed-"+lg+"-faq-add").onclick=function(){faqBox.insertAdjacentHTML("beforeend",faqRowHtml("",""));bindFaqRows(faqBox,autosave);autosave();};}
      $("#ed-"+lg+"-name").addEventListener("input",autosave);
      $("#ed-"+lg+"-included").addEventListener("input",autosave);
    });
    seoUpdaters.push(bindSeoPanel("eden",e.seoEn,function(){return ctxFor("en");},kind,id));
    seoUpdaters.push(bindSeoPanel("edbn",e.seoBn,function(){return ctxFor("bn");},kind,id));
    $$("[data-langtab]",v).forEach(function(b){b.onclick=function(){
      $$("[data-langtab]",v).forEach(function(x){x.classList.toggle("on",x===b);});
      $$("[data-langpane]",v).forEach(function(p){p.style.display=p.dataset.langpane===b.dataset.langtab?"block":"none";});};});
    $$("[data-seolang]",v).forEach(function(b){b.onclick=function(){
      $$("[data-seolang]",v).forEach(function(x){x.classList.toggle("on",x===b);});
      $$("[data-seolangpane]",v).forEach(function(p){p.style.display=p.dataset.seolangpane===b.dataset.seolang?"block":"none";});};});
    var slugTouched2=!!e.slug;
    $("#ed-slug").addEventListener("input",function(){slugTouched2=true;autosave();});
    $("#ed-en-name").addEventListener("input",function(ev){if(!slugTouched2)$("#ed-slug").value=slugify(ev.target.value);});
  }
  $("#ed-back").onclick=function(){go(kind);};
  if(localDraft){
    $("#draft-discard").onclick=function(){try{localStorage.removeItem(draftKey);}catch(ex){}render();};
    $("#draft-restore").onclick=function(){
      var d=localDraft.data||{};
      if(typeof window!=="undefined"){window.__builderData=window.__builderData||{};
        if(bilingual){window.__builderData["ed-en-body"]=obj(d.en).builder||null;
          window.__builderData["ed-bn-body"]=obj(d.bn).builder||null;}
        else window.__builderData["ed-body"]=d.builder||null;}
      // featured fields (preview refreshes on next render; values restored now)
      $("#ed-feat").value=d.featuredImage||"";
      $("#ed-feat-alt").value=d.featuredImageAlt||"";
      $("#ed-feat-title").value=d.featuredImageTitle||"";
      $("#ed-feat-caption").value=d.featuredImageCaption||"";
      $("#ed-feat-show").checked=d.showFeaturedImage===true;
      if(!bilingual){$("#ed-title").value=d.title||"";$("#ed-slug").value=d.slug||"";rteSet("ed-body",d.body||"");
        $("#ed-h1").value=d.h1||"";
        $("#ed-excerpt").value=d.excerpt||"";$("#ed-status").value=d.status||"draft";}
      else{["en","bn"].forEach(function(lg){var dd=obj(d[lg]);$("#ed-"+lg+"-name").value=dd.name||"";
        $("#ed-"+lg+"-h1").value=dd.h1||"";rteSet("ed-"+lg+"-body",dd.body||"");
        rteSet("ed-"+lg+"-intro",dd.intro||"");$("#ed-"+lg+"-included").value=arr(dd.included).join("\n");});
        $("#ed-slug").value=d.slug||"";}
      toast(t("restore")+" ✓","ok");autosave();};
  }
  $("#ed-save").onclick=function(){
    var btn=this;var payload=collect();
    var titleOk=bilingual?(payload.en.name||payload.bn.name):payload.title;
    if(!titleOk){toast(LANG==="bn"?"শিরোনাম/নাম আবশ্যক":"Title/name is required","err");return;}
    busy(btn,true);
    api(LIST_CFG[kind].save,payload).then(function(resp){
      try{localStorage.removeItem(draftKey);}catch(ex){}
      var now=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
      toast(t("saved")+" ✓ "+now,"ok");
      return refresh(function(){
        var newId=(resp&&(resp.id||(resp.item&&resp.item.id)))||id;
        if(isNew&&newId)go("editor",newId,kind);else if(isNew)go(kind);else render();
        setTimeout(function(){var el=$("#ed-autosave");if(el)el.textContent="✓ "+t("saved")+" "+now;},60);});
    }).catch(function(ex){busy(btn,false);toast(ex.message,"err");});
  };
}

