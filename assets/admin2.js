/* Admin CMS part 2/2 (media, doctors, leads, comments, menus, appearance, SEO dashboard, users, settings, tools, boot) */
/* ================= media library ================= */
function viewMedia(){
  setTitle(t("media"));var v=$("#view");
  var st=LIST_STATE.media||(LIST_STATE.media={q:""});
  var items=arr(O.media).filter(function(x){return !st.q||(x.filename+" "+(x.alt||"")+" "+(x.title||"")).toLowerCase().indexOf(st.q.toLowerCase())>-1;});
  v.innerHTML='<div class="dropzone" id="media-drop">🖼 '+(LANG==="bn"?"ছবি এখানে ছেড়ে দিন বা ক্লিক করে আপলোড করুন (সর্বোচ্চ ৮ MB)":"Drop images here or click to upload (max 8 MB each)")
   +'<input type="file" id="media-file" accept="image/*" multiple hidden></div>'
   +'<div class="toolbar"><input type="search" id="media-q" class="grow" placeholder="'+esc(t("search"))+'" value="'+esc(st.q)+'" aria-label="Search media">'
   +'<span class="mut small">'+items.length+" / "+arr(O.media).length+" files</span></div>"
   +'<div class="media-grid">'+(items.map(function(x){
      return '<div class="media-item" data-media="'+esc(x.id)+'" tabindex="0" role="button" aria-label="'+esc(x.filename)+'"><div class="thumb"><img src="'+esc(mediaUrl(x.id,x.filename))+'" alt="'+esc(x.alt||"")+'" loading="lazy"></div>'
       +'<div class="meta"><b>'+esc(x.filename)+"</b>"+esc(x.mime||"")+" · "+esc(fmtSize(x.size))+"<br><span class='mut'>"+esc(fmtDate(x.createdAt))+"</span></div></div>";}).join("")
     ||'<p class="mut">'+esc(t("noItems"))+"</p>")+"</div>";
  var dz=$("#media-drop"),fi=$("#media-file");
  dz.onclick=function(){fi.click();};fi.onchange=function(){uploadFiles(fi.files);};
  dz.ondragover=function(e){e.preventDefault();dz.classList.add("drag");};
  dz.ondragleave=function(){dz.classList.remove("drag");};
  dz.ondrop=function(e){e.preventDefault();dz.classList.remove("drag");uploadFiles(e.dataTransfer.files);};
  $("#media-q").oninput=debounce(function(e){st.q=e.target.value;viewMedia();var i=$("#media-q");i.focus();i.setSelectionRange(i.value.length,i.value.length);},300);
  $$("[data-media]",v).forEach(function(el){el.onclick=function(){
    var x=arr(O.media).find(function(m){return m.id===el.dataset.media;});if(!x)return;
    var url=mediaUrl(x.id,x.filename);
    var m=openModal("<h2>"+esc(x.filename)+"</h2><img src='"+esc(url)+"' alt='"+esc(x.alt||"")+"' style='width:100%;max-height:340px;object-fit:contain;background:var(--sky);border-radius:12px'>"
     +"<dl class='kv' style='margin-top:12px'><dt>URL</dt><dd><code>"+esc(url)+"</code></dd><dt>Size</dt><dd>"+esc(fmtSize(x.size))+" · "+esc(x.mime||"")+"</dd><dt>Uploaded</dt><dd>"+esc(fmtDate(x.createdAt))+"</dd></dl>"
     +"<label>Alt text <span class='hint'>(important for SEO)</span></label><input type='text' id='mm-alt' value='"+esc(x.alt||"")+"'>"
     +"<label>Title</label><input type='text' id='mm-title' value='"+esc(x.title||"")+"'>"
     +"<label>Caption</label><input type='text' id='mm-caption' value='"+esc(x.caption||"")+"'>"
     +"<div class='actions'><button class='btn danger' id='mm-del'>"+esc(t("delete"))+"</button><button class='btn ghost' id='mm-copy'>Copy URL</button>"
     +"<button class='btn ghost' id='mm-cancel'>"+esc(t("cancel"))+"</button><button class='btn' id='mm-save'>"+esc(t("save"))+"</button></div>",true);
    $("#mm-cancel",m).onclick=closeModal;
    $("#mm-copy",m).onclick=function(){var full=SITE+url;
      if(navigator.clipboard)navigator.clipboard.writeText(full).then(function(){toast("URL copied ✓","ok");});
      else prompt("Copy URL:",full);};
    $("#mm-save",m).onclick=function(){api("media-update",{id:x.id,alt:$("#mm-alt",m).value.trim(),title:$("#mm-title",m).value.trim(),caption:$("#mm-caption",m).value.trim()})
      .then(function(){closeModal();toast(t("saved")+" ✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};
    $("#mm-del",m).onclick=function(){confirmDlg(t("delete")+" "+x.filename+"?").then(function(ok){if(!ok)return;
      api("media-delete",{id:x.id}).then(function(){closeModal();toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});});};
  };});
}

/* ================= doctors ================= */
var DOC_FIELDS=["name","degree","specialty","registration","qualifications","chamber","address","country","district","area","days","hours","phone","website","facebook","linkedin","youtube","instagram","x","gbp","googleMaps","whatsapp","consultationFee","languages","bio","services"];
function docDate(v){return v?String(v).slice(0,10):"—";}
function docPlanLabel(d){return d.plan==="lifetime"?"Lifetime ৳599":d.plan==="yearly"?"Yearly ৳299":"Free first month";}
function adminSocialIcon(name){
  var paths={facebook:["#1877F2","M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"],
  linkedin:["#0A66C2","M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"],
  youtube:["#FF0000","M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"],
  x:["#000000","M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"],
  pinterest:["#E60023","M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.739a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146.938.29 1.931.446 2.962.446 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"]};
  if(name==="instagram")return '<svg width="20" height="20" viewBox="0 0 24 24" role="img" aria-label="Instagram"><title>Instagram</title><rect x="2.2" y="2.2" width="19.6" height="19.6" rx="5.4" fill="none" stroke="#d62976" stroke-width="2.1"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="#962fbf" stroke-width="2.1"/><circle cx="17.4" cy="6.6" r="1.45" fill="#fa7e1e"/></svg>';
  var ic=paths[name]||paths.facebook;
  return '<svg width="20" height="20" viewBox="0 0 24 24" role="img" aria-label="'+esc(name)+'"><title>'+esc(name)+'</title><path fill="'+ic[0]+'" d="'+ic[1]+'"/></svg>';
}
function viewDoctors(){
  setTitle(t("doctors"));var v=$("#view");
  var st=LIST_STATE.doctors||(LIST_STATE.doctors={q:"",status:""});
  var isAdmin=!USER||USER.role==="administrator";
  var docs=arr(O.doctors).filter(function(d){
    if(st.status==="expired"&&!d.expired)return false;
    else if(st.status==="expiring"&&!d.expiringSoon)return false;
    else if(st.status&&st.status!=="expired"&&st.status!=="expiring"&&d.status!==st.status)return false;
    if(st.q&&(d.name+" "+d.specialty+" "+d.area+" "+d.chamber).toLowerCase().indexOf(st.q.toLowerCase())<0)return false;
    return true;});
  v.innerHTML='<div class="alert info">'+(LANG==="bn"?"শুধুমাত্র Administrator (Ajay) ডাক্তার অনুমোদন/প্ল্যান/পেমেন্ট পরিচালনা করতে পারেন। প্রথম মাস ফ্রি (অনুমোদন থেকে ৩০ দিন), বার্ষিক রিনিউয়াল ৳২৯৯, লাইফটাইম ৳৫৯৯। মেয়াদ শেষ হলে প্রোফাইল পাবলিক থেকে লুকানো থাকে।":"Only the Administrator (Ajay) can approve doctors and manage plan/payment. First month free (30 days from approval), yearly renewal ৳299, lifetime ৳599. Expired profiles are hidden publicly until renewed.")+"</div>"
   +(isAdmin?"":'<div class="alert warn">You can view doctors, but only the administrator can approve or change plans.</div>')
   +'<div class="toolbar"><input type="search" id="doc-q" class="grow" placeholder="'+esc(t("search"))+'" value="'+esc(st.q)+'">'
   +'<select id="doc-status"><option value="">'+esc(t("allStatus"))+'</option>'+[["pending","Pending"],["approved","Approved"],["expired","Expired"],["expiring","Expiring ≤7 days"],["rejected","Rejected"]].map(function(o){return '<option value="'+o[0]+'"'+(st.status===o[0]?" selected":"")+">"+o[1]+"</option>";}).join("")+"</select></div>"
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th>Doctor</th><th>Specialty / Area</th><th>'+esc(t("status"))+"</th><th>Plan / Payment / Expiry</th><th>Flags</th><th>"+esc(t("actions"))+"</th></tr></thead><tbody>"
   +(docs.map(function(d){return "<tr><td><b>"+esc(d.name)+"</b><br><span class='mut small'>"+esc(d.degree||"")+"<br>"+esc(d.chamber||"")+" · "+esc(d.phone||"")+"</span></td>"
     +"<td>"+esc(d.specialty||"")+"<br><span class='mut small'>"+esc(d.area||"")+", "+esc(d.district||"")+"</span></td>"
     +"<td><span class='pill "+esc(d.status||"pending")+"'>"+esc(d.status||"pending")+"</span>"
     +(d.expired?"<br><span class='pill rejected'>Expired</span>":d.expiringSoon?"<br><span class='pill pending'>Expiring soon</span>":"")+"</td>"
     +"<td><b>"+esc(docPlanLabel(d))+"</b><br><span class='mut small'>Payment: "+esc(d.paymentStatus||"free")
     +"<br>Start: "+esc(docDate(d.listingStartAt))+"<br>Expiry: "
     +(d.plan==="lifetime"&&d.paymentStatus==="paid"?"Lifetime (no expiry)":esc(docDate(d.expiresAt)))
     +(d.daysLeft!=null?"<br>"+(d.daysLeft<0?Math.abs(d.daysLeft)+" days ago":d.daysLeft+" days left"):"")
     +(arr(d.payments).length?"<br>Last: ৳"+esc(arr(d.payments)[0].amount)+" · "+esc(docDate(arr(d.payments)[0].paidAt))+(arr(d.payments)[0].method?" · "+esc(arr(d.payments)[0].method):""):"")
     +"</span></td>"
     +"<td><label class='check'><input type='checkbox' data-flag='verified' data-id='"+esc(d.id)+"' "+(d.verified?"checked":"")+(isAdmin?"":" disabled")+"> Verified</label>"
     +"<label class='check'><input type='checkbox' data-flag='manualCheck' data-id='"+esc(d.id)+"' "+(d.manualCheck?"checked":"")+(isAdmin?"":" disabled")+"> Manual check</label>"
     +"<label class='check'><input type='checkbox' data-flag='featured' data-id='"+esc(d.id)+"' "+(d.featured?"checked":"")+(isAdmin?"":" disabled")+"> Featured (Sponsored)</label></td>"
     +"<td style='white-space:nowrap'>"
     +(isAdmin&&d.status!=="approved"?"<button class='btn sm' data-doc-status='approved' data-id='"+esc(d.id)+"'>Approve</button> ":"")
     +(isAdmin&&d.status!=="rejected"?"<button class='btn ghost sm' data-doc-status='rejected' data-id='"+esc(d.id)+"'>Reject</button> ":"")
     +(isAdmin?"<button class='btn ghost sm' data-doc-edit='"+esc(d.id)+"'>"+esc(t("edit"))+"</button> ":"")
     +(isAdmin?"<button class='btn gold sm' data-doc-plan='"+esc(d.id)+"'>Plan / Payment</button> ":"")
     +(d.slug?"<a class='btn ghost sm' href='/doctors/"+esc(d.slug)+"' target='_blank' rel='noopener'>"+esc(t("preview"))+"</a> ":"")
     +(isAdmin?"<button class='btn danger sm' data-doc-del='"+esc(d.id)+"'>"+esc(t("delete"))+"</button>":"")
     +"</td></tr>";}).join("")
     ||'<tr><td colspan="6" class="mut">'+esc(t("noItems"))+"</td></tr>")
   +"</tbody></table></div>"
   /* specialties + areas */
   +'<div class="grid c2" style="margin-top:18px"><div class="card"><h3>Specialties</h3>'
   +arr(O.specialties).map(function(s){return "<p style='display:flex;gap:8px;align-items:center'><span style='flex:1'>"+esc(s.name)+"</span><button class='btn ghost sm' data-spec-edit='"+esc(s.id)+"'>"+esc(t("edit"))+"</button><button class='btn danger sm' data-spec-del='"+esc(s.id)+"'>"+esc(t("delete"))+"</button></p>";}).join("")
   +'<div class="quick-add"><input type="text" id="spec-new" placeholder="New specialty"><button class="btn gold sm" id="spec-add">'+esc(t("addNew"))+"</button></div></div>"
   +'<div class="card"><h3>Areas</h3>'
   +arr(O.areas).map(function(a){return "<p style='display:flex;gap:8px;align-items:center'><span style='flex:1'>"+esc(a.area)+", "+esc(a.district)+", "+esc(a.country)+"</span><button class='btn ghost sm' data-area-edit='"+esc(a.id)+"'>"+esc(t("edit"))+"</button><button class='btn danger sm' data-area-del='"+esc(a.id)+"'>"+esc(t("delete"))+"</button></p>";}).join("")
   +'<div class="field-row c3"><input type="text" id="area-area" placeholder="Area"><input type="text" id="area-district" placeholder="District"><input type="text" id="area-country" placeholder="Country" value="Bangladesh"></div>'
   +'<p><button class="btn gold sm" id="area-add">'+esc(t("addNew"))+"</button></p></div></div>"
   +'<p class="mut small">Note: doctors have no SEO fields in the API contract, so no per-doctor SEO panel is shown.</p>';
  $("#doc-q").oninput=debounce(function(e){st.q=e.target.value;viewDoctors();var i=$("#doc-q");i.focus();i.setSelectionRange(i.value.length,i.value.length);},300);
  $("#doc-status").onchange=function(e){st.status=e.target.value;viewDoctors();};
  $$("[data-doc-status]",v).forEach(function(b){b.onclick=function(){busy(b,true,"…");
    api("doctor-status",{id:b.dataset.id,status:b.dataset.docStatus}).then(function(){toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");render();});};});
  $$("[data-flag]",v).forEach(function(cb){cb.onchange=function(){
    var d=arr(O.doctors).find(function(x){return x.id===cb.dataset.id;});if(!d)return;
    var flags={id:d.id,verified:!!d.verified,featured:!!d.featured,manualCheck:!!d.manualCheck};
    flags[cb.dataset.flag]=cb.checked;
    api("doctor-flags",flags).then(function(){toast(t("saved")+" ✓","ok");refresh(function(){render();});})
      .catch(function(e){toast(e.message,"err");cb.checked=!cb.checked;});};});
  $$("[data-doc-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)
    api("doctor-delete",{id:b.dataset.docDel}).then(function(){toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $$("[data-doc-edit]",v).forEach(function(b){b.onclick=function(){
    var d=arr(O.doctors).find(function(x){return x.id===b.dataset.docEdit;});if(!d)return;
    var m=openModal("<h2>"+esc(t("edit"))+" — "+esc(d.name)+"</h2><div class='field-row'>"
     +DOC_FIELDS.map(function(f){return "<div><label>"+esc(f)+"</label><input type='text' id='doc-f-"+f+"' value='"+esc(d[f]||"")+"'></div>";}).join("")
     +"<div><label>onlineConsultation</label><select id='doc-f-online'><option value=''>No</option><option value='yes'"+(d.onlineConsultation?" selected":"")+">Yes</option></select></div>"
     +"<div><label>plan</label><select id='doc-f-plan'>"+["free","yearly","lifetime"].map(function(pl){return "<option value='"+pl+"'"+(d.plan===pl?" selected":"")+">"+pl+"</option>";}).join("")+"</select></div>"
     +"</div><div class='actions'><button class='btn ghost' id='doc-cancel'>"+esc(t("cancel"))+"</button><button class='btn' id='doc-save'>"+esc(t("save"))+"</button></div>",true);
    $("#doc-cancel",m).onclick=closeModal;
    $("#doc-save",m).onclick=function(){var payload={id:d.id};
      DOC_FIELDS.forEach(function(f){payload[f]=$("#doc-f-"+f,m).value.trim();});
      payload.onlineConsultation=$("#doc-f-online",m).value;payload.plan=$("#doc-f-plan",m).value;
      api("doctor-update",payload).then(function(){closeModal();toast(t("saved")+" ✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};};});

  $$("[data-doc-plan]",v).forEach(function(b){b.onclick=function(){
    var d=arr(O.doctors).find(function(x){return x.id===b.dataset.docPlan;});if(!d)return;
    var today=new Date().toISOString().slice(0,10);
    var m=openModal("<h2>Plan / Payment — "+esc(d.name)+"</h2>"
     +"<p class='mut'>Current: <b>"+esc(docPlanLabel(d))+"</b> · Payment: "+esc(d.paymentStatus||"free")
     +" · Start: "+esc(docDate(d.listingStartAt))+" · Expiry: "+esc(docDate(d.expiresAt))
     +(d.expired?" · <b>Expired</b>":"")+"</p>"
     +"<div class='field-row'><div><label>Plan</label><select id='dp-plan'>"
     +[["free","Free first month (৳0)"],["yearly","Yearly renewal ৳299"],["lifetime","Lifetime ৳599"]].map(function(o){
        return "<option value='"+o[0]+"'"+(d.plan===o[0]?" selected":"")+">"+o[1]+"</option>";}).join("")
     +"</select></div>"
     +"<div><label>Amount received (৳)</label><input type='number' id='dp-amount' min='0' placeholder='299 / 599'></div>"
     +"<div><label>Payment date</label><input type='date' id='dp-date' value='"+today+"'></div>"
     +"<div><label>Method / note (e.g. bKash, Nagad, cash)</label><input type='text' id='dp-method' placeholder='Method note'></div>"
     +"<div><label>Extend expiry by days</label><input type='number' id='dp-days' placeholder='30'></div></div>"
     +(arr(d.payments).length?"<h3>Payments</h3>"+arr(d.payments).map(function(pay){
        return "<p class='small'>৳"+esc(pay.amount)+" · "+esc(pay.plan)+" · "+esc(docDate(pay.paidAt))
          +(pay.method?" · "+esc(pay.method):"")+"</p>";}).join(""):"")
     +"<div class='actions' style='flex-wrap:wrap'>"
     +"<button class='btn ghost' id='dp-cancel'>"+esc(t("cancel"))+"</button>"
     +"<button class='btn ghost' id='dp-set'>Set plan only</button>"
     +"<button class='btn' id='dp-paid'>Mark payment received</button>"
     +"<button class='btn gold' id='dp-renew'>Renew yearly +1 year</button>"
     +"<button class='btn gold' id='dp-life'>Lifetime (no expiry)</button>"
     +"<button class='btn ghost' id='dp-extend'>Extend expiry</button></div>",true);
    function run(payload){api("doctor-plan",payload).then(function(){closeModal();toast(t("saved")+" ✓","ok");refresh();})
      .catch(function(e){toast(e.message,"err");});}
    function payPayload(op){return {id:d.id,op:op,plan:$("#dp-plan",m).value,
      amount:$("#dp-amount",m).value,paidAt:$("#dp-date",m).value,method:$("#dp-method",m).value};}
    $("#dp-cancel",m).onclick=closeModal;
    $("#dp-set",m).onclick=function(){run({id:d.id,op:"set-plan",plan:$("#dp-plan",m).value});};
    $("#dp-paid",m).onclick=function(){run(payPayload("mark-paid"));};
    $("#dp-renew",m).onclick=function(){var p=payPayload("renew-yearly");p.plan="yearly";run(p);};
    $("#dp-life",m).onclick=function(){var p=payPayload("lifetime");p.plan="lifetime";run(p);};
    $("#dp-extend",m).onclick=function(){run({id:d.id,op:"extend",days:$("#dp-days",m).value});};
  };});
  $("#spec-add").onclick=function(){var name=$("#spec-new").value.trim();if(!name)return;
    api("specialty-save",{name:name}).then(function(){toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};
  $$("[data-spec-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)
    api("specialty-delete",{id:b.dataset.specDel}).then(function(){refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $$("[data-spec-edit]",v).forEach(function(b){b.onclick=function(){var s=arr(O.specialties).find(function(x){return x.id===b.dataset.specEdit;});
    var name=prompt("Specialty name:",s?s.name:"");if(!name)return;
    api("specialty-save",{id:b.dataset.specEdit,name:name}).then(function(){refresh();}).catch(function(e){toast(e.message,"err");});};});
  $("#area-add").onclick=function(){api("area-save",{area:$("#area-area").value.trim(),district:$("#area-district").value.trim(),country:$("#area-country").value.trim()})
    .then(function(){toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};
  $$("[data-area-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)
    api("area-delete",{id:b.dataset.areaDel}).then(function(){refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $$("[data-area-edit]",v).forEach(function(b){b.onclick=function(){var a=arr(O.areas).find(function(x){return x.id===b.dataset.areaEdit;});if(!a)return;
    var area=prompt("Area:",a.area);if(area==null)return;var district=prompt("District:",a.district);if(district==null)return;
    var country=prompt("Country:",a.country);if(country==null)return;
    api("area-save",{id:a.id,area:area,district:district,country:country}).then(function(){refresh();}).catch(function(e){toast(e.message,"err");});};});
}

/* ================= leads & corrections ================= */
function statusSelect(id,current,options,attr){
  return '<select data-'+attr+'="'+esc(id)+'" aria-label="Status">'+options.map(function(s){
    return '<option value="'+s+'"'+(current===s?" selected":"")+">"+s+"</option>";}).join("")+"</select>";}
function viewLeads(){
  setTitle(t("leads"));var v=$("#view");
  var leadRows=arr(O.leads).map(function(l){return "<tr><td><b>"+esc(l.name||"")+"</b><br><span class='mut small'>"+esc(l.business||"")+"<br>"+esc(l.phone||"")+" "+esc(l.email||"")+"</span></td>"
    +"<td>"+esc(l.service||"")+"<br><span class='mut small'>"+esc(l.country||"")+" "+esc(l.website||"")+"</span></td>"
    +"<td class='small'>"+esc(l.message||l.note||"")+"<br><span class='mut'>"+esc(fmtDate(l.createdAt||l.at))+"</span></td>"
    +"<td>"+statusSelect(l.id,l.status||"new",["new","contacted","in-progress","won","lost"],"lead-status")+"</td>"
    +"<td><button class='btn danger sm' data-lead-del='"+esc(l.id)+"'>"+esc(t("delete"))+"</button></td></tr>";}).join("");
  var corrRows=arr(O.corrections).map(function(c){return "<tr><td><b>"+esc(c.name||"")+"</b><br><span class='mut small'>"+esc(c.phone||"")+" "+esc(c.email||"")+"</span></td>"
    +"<td>"+esc(c.profile||"")+"<br><span class='pill gold'>"+esc(c.type||"correction")+"</span></td>"
    +"<td class='small'>"+esc(c.message||c.details||"")+"<br><span class='mut'>"+esc(fmtDate(c.createdAt||c.at))+"</span></td>"
    +"<td>"+statusSelect(c.id,c.status||"pending",["pending","done","rejected"],"corr-status")+"</td>"
    +"<td><button class='btn danger sm' data-corr-del='"+esc(c.id)+"'>"+esc(t("delete"))+"</button></td></tr>";}).join("");
  v.innerHTML='<div class="toolbar"><h3 style="margin:0;color:var(--navy)">Free audit leads ('+arr(O.leads).length+')</h3><span class="grow"></span>'
   +'<button class="btn gold sm" id="leads-export">⬇ Export CSV</button></div>'
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th>Contact</th><th>Service</th><th>Message</th><th>'+esc(t("status"))+"</th><th>"+esc(t("actions"))+"</th></tr></thead><tbody>"
   +(leadRows||'<tr><td colspan="6" class="mut">'+esc(t("noItems"))+"</td></tr>")+"</tbody></table></div>"
   +'<h3 style="color:var(--navy);margin-top:26px">Profile corrections / removals ('+arr(O.corrections).length+")</h3>"
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th>Contact</th><th>Profile</th><th>Details</th><th>'+esc(t("status"))+"</th><th>"+esc(t("actions"))+"</th></tr></thead><tbody>"
   +(corrRows||'<tr><td colspan="6" class="mut">'+esc(t("noItems"))+"</td></tr>")+"</tbody></table></div>";
  $$("[data-lead-status]",v).forEach(function(s){s.onchange=function(){
    api("lead-update",{id:s.dataset.leadStatus,status:s.value}).then(function(){toast(t("saved")+" ✓","ok");refresh(function(){render();});}).catch(function(e){toast(e.message,"err");});};});
  $$("[data-corr-status]",v).forEach(function(s){s.onchange=function(){
    api("correction-update",{id:s.dataset.corrStatus,status:s.value}).then(function(){toast(t("saved")+" ✓","ok");refresh(function(){render();});}).catch(function(e){toast(e.message,"err");});};});
  $$("[data-lead-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)
    api("lead-delete",{id:b.dataset.leadDel}).then(function(){refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $$("[data-corr-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)
    api("correction-delete",{id:b.dataset.corrDel}).then(function(){refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $("#leads-export").onclick=function(){var btn=this;busy(btn,true,"…");
    api("leads-export",{}).then(function(r){busy(btn,false);
      download("leads-"+new Date().toISOString().slice(0,10)+".csv",r.csv||"","text/csv");toast("CSV ✓","ok");})
      .catch(function(e){busy(btn,false);toast(e.message,"err");});};
}

/* ================= comments ================= */
function viewComments(){
  setTitle(t("comments"));var v=$("#view");
  var st=LIST_STATE.comments||(LIST_STATE.comments={filter:"pending",sel:{}});
  var postTitle=function(id){var p=arr(O.posts).find(function(x){return x.id===id;});return p?p.title:(id||"");};
  var list=arr(O.comments).filter(function(c){return st.filter==="all"||c.status===st.filter;});
  var counts={pending:0,approved:0,spam:0};arr(O.comments).forEach(function(c){if(counts[c.status]!=null)counts[c.status]++;});
  v.innerHTML='<div class="tabs">'+["pending","approved","spam","all"].map(function(f){
      return '<button data-cfilter="'+f+'" class="'+(st.filter===f?"on":"")+'">'+f+(counts[f]!=null?" ("+counts[f]+")":"")+"</button>";}).join("")+"</div>"
   +'<div class="toolbar"><select id="c-bulk-op"><option value="">Bulk actions</option><option value="approved">Approve</option><option value="spam">Spam</option><option value="delete">'+esc(t("delete"))+'</option></select>'
   +'<button class="btn ghost sm" id="c-bulk-go">'+esc(t("bulkApply"))+'</button><span class="mut small">'+Object.keys(st.sel).filter(function(k){return st.sel[k];}).length+" "+esc(t("selected"))+"</span></div>"
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th><input type="checkbox" id="c-sel-all" aria-label="Select all"></th><th>Author</th><th>Comment</th><th>Post</th><th>'+esc(t("status"))+"</th><th>"+esc(t("actions"))+"</th></tr></thead><tbody>"
   +(list.map(function(c){return "<tr><td><input type='checkbox' data-csel='"+esc(c.id)+"' "+(st.sel[c.id]?"checked":"")+" aria-label='Select'></td>"
     +"<td><b>"+esc(c.name||"")+"</b><br><span class='mut small'>"+esc(c.email||"")+"</span></td>"
     +"<td>"+esc(c.body||"")+"<br><span class='mut small'>"+esc(fmtDate(c.createdAt))+"</span></td>"
     +"<td class='small'>"+esc(postTitle(c.postId))+"</td>"
     +"<td><span class='pill "+esc(c.status||"pending")+"'>"+esc(c.status||"pending")+"</span></td>"
     +"<td style='white-space:nowrap'>"
     +(c.status!=="approved"?"<button class='btn sm' data-c-status='approved' data-id='"+esc(c.id)+"'>Approve</button> ":"")
     +(c.status!=="spam"?"<button class='btn ghost sm' data-c-status='spam' data-id='"+esc(c.id)+"'>Spam</button> ":"")
     +"<button class='btn danger sm' data-c-del='"+esc(c.id)+"'>"+esc(t("delete"))+"</button></td></tr>";}).join("")
     ||'<tr><td colspan="6" class="mut">'+esc(t("noItems"))+"</td></tr>")
   +"</tbody></table></div>";
  $$("[data-cfilter]",v).forEach(function(b){b.onclick=function(){st.filter=b.dataset.cfilter;st.sel={};viewComments();};});
  $$("[data-csel]",v).forEach(function(cb){cb.onchange=function(){st.sel[cb.dataset.csel]=cb.checked;viewComments();};});
  $("#c-sel-all").onchange=function(e){list.forEach(function(c){st.sel[c.id]=e.target.checked;});viewComments();};
  var act=function(promise){promise.then(function(){st.sel={};toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};
  $$("[data-c-status]",v).forEach(function(b){b.onclick=function(){act(api("comment-update",{id:b.dataset.id,status:b.dataset.cStatus}));};});
  $$("[data-c-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)act(api("comment-delete",{id:b.dataset.cDel}));});};});
  $("#c-bulk-go").onclick=function(){var op=$("#c-bulk-op").value;var ids=Object.keys(st.sel).filter(function(k){return st.sel[k];});
    if(!op||!ids.length){toast("Choose action + items","err");return;}
    confirmDlg(op+" → "+ids.length+"?").then(function(ok){if(ok)act(api("comment-bulk",{ids:ids,op:op}));});};
}

/* ================= menus ================= */
function viewMenus(){
  setTitle(t("menus"));var v=$("#view");
  var st=LIST_STATE.menus||(LIST_STATE.menus={which:"header"});
  var menus=obj(O.menus);
  var items=JSON.parse(JSON.stringify(arr(menus[st.which])));
  items.forEach(function(it,i){if(!it.id)it.id="m"+Date.now()+"-"+i;});
  function draw(){
    var parentOpts=function(selfId,current){return '<option value="">'+esc(t("none"))+" (top level)</option>"
      +items.filter(function(x){return x.id!==selfId;}).map(function(x){
        return '<option value="'+esc(x.id)+'"'+(current===x.id?" selected":"")+">"+esc(x.labelEn||x.label||x.url||x.id)+"</option>";}).join("");};
    v.innerHTML='<div class="tabs">'+["header","footer"].map(function(w){
        return '<button data-menu-which="'+w+'" class="'+(st.which===w?"on":"")+'">'+w+" menu</button>";}).join("")+"</div>"
     +'<div id="menu-rows">'+items.map(function(it,i){
        return '<div class="menu-row" data-menu-row="'+i+'">'
         +'<div><label>Label (EN)</label><input type="text" data-mf="labelEn" value="'+esc(it.labelEn||it.label||"")+'"></div>'
         +'<div><label>Label (বাংলা)</label><input type="text" data-mf="labelBn" value="'+esc(it.labelBn||"")+'"></div>'
         +'<div><label>URL</label><input type="text" data-mf="url" value="'+esc(it.url||"")+'" placeholder="/services"></div>'
         +'<div><label>'+esc(t("parent"))+'</label><select data-mf="parent">'+parentOpts(it.id,it.parent)+"</select></div>"
         +'<div style="white-space:nowrap"><button class="btn ghost sm" data-m-up="'+i+'" aria-label="Move up">↑</button> <button class="btn ghost sm" data-m-down="'+i+'" aria-label="Move down">↓</button> <button class="btn danger sm" data-m-del="'+i+'">✕</button></div></div>';}).join("")
     +'</div><p style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost" id="menu-add">+ Add item</button>'
     +'<button class="btn gold" id="menu-save">'+esc(t("save"))+" "+esc(st.which)+" menu</button></p>";
    var sync=function(){$$("[data-menu-row]",v).forEach(function(row,i){
      $$("[data-mf]",row).forEach(function(inp){items[i][inp.dataset.mf]=inp.value;});
      if(!items[i].parent)delete items[i].parent;});};
    $$("[data-menu-which]",v).forEach(function(b){b.onclick=function(){st.which=b.dataset.menuWhich;viewMenus();};});
    $$("[data-m-up]",v).forEach(function(b){b.onclick=function(){sync();var i=+b.dataset.mUp;if(i>0){var x=items[i-1];items[i-1]=items[i];items[i]=x;draw();}};});
    $$("[data-m-down]",v).forEach(function(b){b.onclick=function(){sync();var i=+b.dataset.mDown;if(i<items.length-1){var x=items[i+1];items[i+1]=items[i];items[i]=x;draw();}};});
    $$("[data-m-del]",v).forEach(function(b){b.onclick=function(){sync();items.splice(+b.dataset.mDel,1);draw();};});
    $("#menu-add").onclick=function(){sync();items.push({id:"m"+Date.now(),labelEn:"",labelBn:"",url:"/"});draw();};
    $("#menu-save").onclick=function(){sync();var btn=this;busy(btn,true);
      var clean=items.filter(function(it){return it.labelEn||it.labelBn||it.url;})
        .map(function(it){var o={id:it.id,labelEn:it.labelEn||"",labelBn:it.labelBn||"",label:it.labelEn||"",url:it.url||"/"};
          if(it.parent)o.parent=it.parent;return o;});
      api("menu-save",{which:st.which,items:clean}).then(function(){toast(t("saved")+" ✓","ok");refresh();})
        .catch(function(e){busy(btn,false);toast(e.message,"err");});};
  }
  draw();
}

/* ================= appearance ================= */
function viewAppearance(){
  setTitle(t("appearance"));var v=$("#view");
  var a=obj(O.appearance);var colors=obj(a.colors);var social=obj(a.social);
  var f=function(id,label,val,ph){return '<div><label for="ap-'+id+'">'+esc(label)+'</label><input type="text" id="ap-'+id+'" value="'+esc(val||"")+'" placeholder="'+esc(ph||"")+'"></div>';};
  var color=function(id,label,val){return '<div><label>'+esc(label)+'</label><div class="color-row"><input type="color" id="ap-color-'+id+'" value="'+esc(val||"#0a1f44")+'" aria-label="'+esc(label)+'"><input type="text" id="ap-color-'+id+'-txt" value="'+esc(val||"")+'"></div></div>';};
  v.innerHTML='<div class="card"><h3>Site identity</h3><div class="field-row">'
   +f("siteTitleEn","Site title (EN)",a.siteTitleEn||a.siteTitle,"SEO Service By Ajay")
   +f("siteTitleBn","Site title (বাংলা)",a.siteTitleBn)
   +f("taglineEn","Tagline (EN)",a.taglineEn||a.tagline,"Transform Your Rankings")
   +f("taglineBn","Tagline (বাংলা)",a.taglineBn)+"</div>"
   +'<label>Logo</label>'+featuredImageHtml("ap-logo",a.logoUrl||a.logo||"")
   +'<p class="mut small">Brand rule: use the supplied logo as-is.</p></div>'
   +'<div class="card"><h3>Colors</h3><div class="field-row c3">'
   +color("navy","Navy",colors.navy||"#0a1f44")+color("blue","Blue",colors.blue||"#1463d8")+color("gold","Gold",colors.gold||"#d9a521")
   +"</div></div>"
   +'<div class="card"><h3>Call to action & WhatsApp</h3><div class="field-row">'
   +f("ctaTextEn","CTA text (EN)",a.ctaTextEn||a.ctaText,"Get a Free SEO Audit")
   +f("ctaTextBn","CTA text (বাংলা)",a.ctaTextBn)
   +f("ctaLink","CTA link",a.ctaLink,"/free-seo-audit")
   +f("whatsapp","WhatsApp number",a.whatsapp||a.whatsappNumber,"+8801939413702")+"</div>"
   +'<label class="check"><input type="checkbox" id="ap-wa-float" '+(a.whatsappFloat!==false?"checked":"")+"> Show floating WhatsApp button</label></div>"
   +'<div class="card"><h3>Footer & social</h3><div class="field-row">'
   +'<div><label for="ap-footerEn">Footer text (EN)</label><textarea id="ap-footerEn" rows="3">'+esc(a.footerTextEn||a.footerText||"")+"</textarea></div>"
   +'<div><label for="ap-footerBn">Footer text (বাংলা)</label><textarea id="ap-footerBn" rows="3">'+esc(a.footerTextBn||"")+"</textarea></div></div>"
   +'<div class="field-row">'+["facebook","linkedin","youtube","instagram","x","pinterest"].map(function(s){
      return '<div><label>'+adminSocialIcon(s)+' '+esc(s.charAt(0).toUpperCase()+s.slice(1))+' URL</label>'
        +'<input type="text" id="ap-social-'+s+'" value="'+esc(social[s]||"")+'" placeholder="https://…"></div>';}).join("")+"</div></div>"
   +'<div class="card"><h3>Custom CSS</h3><div class="alert warn">⚠ '+(LANG==="bn"?"ভুল CSS সাইটের ডিজাইন ভেঙে দিতে পারে। সাবধানে ব্যবহার করুন।":"Wrong CSS can break the site design. Use with care.")+"</div>"
   +'<textarea id="ap-customCss" class="mono" rows="8" aria-label="Custom CSS">'+esc(a.customCss||"")+"</textarea></div>"
   +'<p><button class="btn gold" id="ap-save">'+esc(t("save"))+" "+esc(t("appearance"))+"</button></p>";
  bindFeatured("ap-logo");
  ["navy","blue","gold"].forEach(function(id){
    var picker=$("#ap-color-"+id),txt=$("#ap-color-"+id+"-txt");
    picker.oninput=function(){txt.value=picker.value;};
    txt.oninput=function(){if(/^#[0-9a-f]{6}$/i.test(txt.value))picker.value=txt.value;};});
  $("#ap-save").onclick=function(){var btn=this;busy(btn,true);
    var g=function(id){var el=$("#ap-"+id);return el?el.value.trim():"";};
    var payload={siteTitleEn:g("siteTitleEn"),siteTitleBn:g("siteTitleBn"),taglineEn:g("taglineEn"),taglineBn:g("taglineBn"),
      logoUrl:$("#ap-logo-feat").value,
      colors:{navy:g("color-navy-txt")||$("#ap-color-navy").value,blue:g("color-blue-txt")||$("#ap-color-blue").value,gold:g("color-gold-txt")||$("#ap-color-gold").value},
      ctaTextEn:g("ctaTextEn"),ctaTextBn:g("ctaTextBn"),ctaLink:g("ctaLink"),
      whatsapp:g("whatsapp"),whatsappFloat:$("#ap-wa-float").checked,
      footerTextEn:$("#ap-footerEn").value.trim(),footerTextBn:$("#ap-footerBn").value.trim(),
      social:{},customCss:$("#ap-customCss").value};
    ["facebook","linkedin","youtube","instagram","x","pinterest"].forEach(function(s){payload.social[s]=g("social-"+s);});
    api("appearance-save",payload).then(function(){toast(t("saved")+" ✓","ok");refresh();})
      .catch(function(e){busy(btn,false);toast(e.message,"err");});};
}

/* ================= SEO dashboard (Rank Math global) ================= */
function allSeoRows(){
  var rows=[];
  arr(O.pages).forEach(function(e){rows.push({type:"page",kind:"pages",id:e.id,lang:e.lang||"en",title:e.title,slug:e.slug,seo:obj(e.seo),body:e.body,excerpt:e.excerpt,featuredImage:e.featuredImage,featuredImageAlt:e.featuredImageAlt,h1:e.h1||"",titleIsH1:false,url:publicUrl("pages",e)});});
  arr(O.posts).forEach(function(e){rows.push({type:"post",kind:"posts",id:e.id,lang:e.lang||"en",title:e.title,slug:e.slug,seo:obj(e.seo),body:e.body,excerpt:e.excerpt,featuredImage:e.featuredImage,featuredImageAlt:e.featuredImageAlt,h1:e.h1||"",titleIsH1:true,url:publicUrl("posts",e)});});
  ["services","industries"].forEach(function(kind){arr(O[kind]).forEach(function(e){
    rows.push({type:kind.slice(0,-1),kind:kind,id:e.id,lang:"en",title:obj(e.en).name,slug:e.slug,seo:obj(e.seoEn),body:entityBodyLang(kind,e,"en"),excerpt:"",featuredImage:e.featuredImage,featuredImageAlt:e.featuredImageAlt,h1:obj(e.en).h1||"",titleIsH1:true,url:publicUrl(kind,e)});
    rows.push({type:kind.slice(0,-1),kind:kind,id:e.id,lang:"bn",title:obj(e.bn).name,slug:e.slug,seo:obj(e.seoBn),body:entityBodyLang(kind,e,"bn"),excerpt:"",featuredImage:e.featuredImage,featuredImageAlt:e.featuredImageAlt,h1:obj(e.bn).h1||"",titleIsH1:true,url:"/bn"+publicUrl(kind,e)});});});
  return rows;
}
function viewSeoDash(){
  setTitle(t("seo"));var v=$("#view");
  var rows=allSeoRows();
  var settings=obj(O.settings);var g=obj(settings.seoGlobal);var sm=obj(g.sitemap);var local=obj(g.localSeo);
  var missingMeta=rows.filter(function(r){return !r.seo.metaTitle||!r.seo.metaDescription;});
  var missingKw=rows.filter(function(r){return !r.seo.focusKeyword;});
  var noindex=rows.filter(function(r){return r.seo.robots&&r.seo.robots.index===false;});
  var dupOf=function(key){var seen={},dups=[];rows.forEach(function(r){var val=String(r.seo[key]||r.title||"").trim().toLowerCase();
    if(!val)return;if(seen[val])dups.push(r);else seen[val]=r;});return dups;};
  var dupTitles=dupOf("metaTitle"),dupDesc=dupOf("metaDescription");
  var st=LIST_STATE.seo||(LIST_STATE.seo={q:""});
  var shown=rows.filter(function(r){return !st.q||(r.title+" "+r.slug+" "+r.type).toLowerCase().indexOf(st.q.toLowerCase())>-1;});
  var issueList=function(list,label){return list.length?'<p><b>'+esc(label)+' ('+list.length+"):</b> "
    +list.slice(0,8).map(function(r){return esc(r.title||r.slug)+" ("+r.lang+")";}).join(", ")+(list.length>8?"…":"")+"</p>":"";};
  v.innerHTML='<div class="grid c4">'
   +statCard(missingMeta.length,"Missing meta title/desc",true)
   +statCard(missingKw.length,"Missing focus keyword")
   +statCard(noindex.length,"Noindex pages",true)
   +statCard(dupTitles.length+dupDesc.length,"Duplicate title/desc")
   +"</div>"
   +((missingMeta.length||missingKw.length||noindex.length||dupTitles.length||dupDesc.length)
     ?'<div class="card" style="margin-top:16px"><h3>⚠ SEO issues</h3>'
       +issueList(missingMeta,"Missing meta")+issueList(missingKw,"Missing focus keyword")
       +issueList(noindex,"Noindex")+issueList(dupTitles,"Duplicate titles")+issueList(dupDesc,"Duplicate descriptions")+"</div>":"")
   /* bulk editor */
   +'<div class="card"><h3>Bulk SEO editor</h3><div class="toolbar"><input type="search" id="seo-q" class="grow" placeholder="'+esc(t("search"))+'" value="'+esc(st.q)+'">'
   +'<button class="btn gold sm" id="seo-bulk-save">'+esc(t("save"))+' all</button></div>'
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th>Page</th><th>Meta title</th><th>Meta description</th><th>Focus keyword</th><th>Index</th><th>'+esc(t("seoScore"))+"</th></tr></thead><tbody>"
   +shown.map(function(r,i){var idx=rows.indexOf(r);
      var sc=seoScore({title:r.title,slug:r.slug,body:r.body,excerpt:r.excerpt,featuredImage:r.featuredImage,featuredImageAlt:r.featuredImageAlt,h1:r.h1,titleIsH1:r.titleIsH1,seo:r.seo}).score;
      return '<tr data-seo-row="'+idx+'"><td><b>'+esc(r.title||r.slug)+"</b><br><span class='mut small'>"+esc(r.type)+" · "+esc(r.lang)+" · "+esc(r.url)+"</span></td>"
       +'<td><input type="text" data-sf="metaTitle" value="'+esc(r.seo.metaTitle||"")+'" aria-label="Meta title"></td>'
       +'<td><textarea data-sf="metaDescription" rows="2" aria-label="Meta description">'+esc(r.seo.metaDescription||"")+"</textarea></td>"
       +'<td><input type="text" data-sf="focusKeyword" value="'+esc(r.seo.focusKeyword||"")+'" aria-label="Focus keyword"></td>'
       +'<td><label class="check"><input type="checkbox" data-sf="index" '+(!(r.seo.robots&&r.seo.robots.index===false)?"checked":"")+"> index</label></td>"
       +"<td>"+scoreBadge(sc)+"</td></tr>";}).join("")
   +'</tbody></table></div><p class="mut small">Scores update after save + reload. Edit full details in each page/post editor.</p></div>'
   /* sitemap / robots / breadcrumbs / local / GA / indexnow */
   +'<div class="grid c2"><div class="card"><h3>Sitemap & breadcrumbs</h3>'
   +[["enabled","Sitemap enabled",sm.enabled!==false],["pages","Include pages",sm.pages!==false],["posts","Include posts",sm.posts!==false],
     ["services","Include services",sm.services!==false],["industries","Include industries",sm.industries!==false],["doctors","Include doctors",sm.doctors!==false]]
     .map(function(x){return '<label class="check"><input type="checkbox" id="sm-'+x[0]+'" '+(x[2]?"checked":"")+"> "+x[1]+"</label>";}).join("")
   +'<label class="check"><input type="checkbox" id="seo-breadcrumbs" '+(g.breadcrumbs!==false?"checked":"")+"> Breadcrumbs enabled</label>"
   +'<label for="seo-title-sep">Title separator</label><input type="text" id="seo-title-sep" value="'+esc(g.titleSeparator||"|")+'">'
   +'<h3 style="margin-top:18px">Local SEO</h3><div class="field-row">'
   +'<div><label>Business name</label><input type="text" id="local-name" value="'+esc(local.businessName||"SEO Service By Ajay")+'"></div>'
   +'<div><label>Business type</label><input type="text" id="local-type" value="'+esc(local.businessType||"ProfessionalService")+'"></div>'
   +'<div><label>Phone</label><input type="text" id="local-phone" value="'+esc(local.phone||"")+'"></div>'
   +'<div><label>Address (optional)</label><input type="text" id="local-address" value="'+esc(local.address||"")+'"></div></div>'
   +'<p class="mut small">Leave address blank if you do not want a location shown publicly.</p>'
   +'<p><button class="btn gold" id="seo-global-save">'+esc(t("save"))+" SEO settings</button></p></div>"
   +'<div class="card"><h3>robots.txt</h3><textarea id="robots-txt" class="mono" rows="9" aria-label="robots.txt">'+esc(settings.robotsTxt||g.robotsTxt||"User-agent: *\nAllow: /\nSitemap: "+SITE+"/sitemap.xml")+"</textarea>"
   +'<p><button class="btn ghost" id="robots-save">'+esc(t("save"))+' robots.txt</button></p>'
   +'<h3>Google Analytics / Search Console</h3><div class="field-row">'
   +'<div><label>GA4 ID</label><input type="text" id="seo-ga4" value="'+esc(settings.ga4||"")+'" placeholder="G-XXXXXXXXXX"></div>'
   +'<div><label>GSC verification</label><input type="text" id="seo-gsc" value="'+esc(settings.gsc||"")+'" placeholder="meta content / file name"></div></div>'
   +'<h3>IndexNow</h3><label>IndexNow key</label><input type="text" id="indexnow-key" value="'+esc(g.indexNowKey||settings.indexNowKey||"")+'">'
   +'<div class="quick-add"><input type="url" id="indexnow-url" placeholder="'+esc(SITE)+'/services/…" aria-label="URL to submit"><button class="btn ghost sm" id="indexnow-submit">Submit URL</button></div>'
   +'<h3>SEO import / export</h3><p style="display:flex;gap:9px;flex-wrap:wrap"><button class="btn ghost" id="seo-export">⬇ Export SEO JSON</button>'
   +'<label class="btn ghost" style="margin:0">⬆ Import SEO JSON<input type="file" id="seo-import" accept="application/json" hidden></label></p></div></div>'
   /* redirects */
   +'<div class="card"><h3>Redirects manager</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>From</th><th>To</th><th>Code</th><th>'+esc(t("actions"))+"</th></tr></thead><tbody>"
   +(arr(O.redirects).map(function(r){return "<tr><td><code>"+esc(r.from)+"</code></td><td><code>"+esc(r.to)+"</code></td><td>"+esc(r.code||301)+"</td>"
      +"<td><button class='btn danger sm' data-redir-del='"+esc(r.id)+"'>"+esc(t("delete"))+"</button></td></tr>";}).join("")
     ||'<tr><td colspan="4" class="mut">'+esc(t("noItems"))+"</td></tr>")
   +'</tbody></table></div><div class="field-row c3"><div><label>From path</label><input type="text" id="redir-from" placeholder="/old-page"></div>'
   +'<div><label>To path / URL</label><input type="text" id="redir-to" placeholder="/new-page"></div>'
   +'<div><label>Code</label><select id="redir-code"><option value="301">301 permanent</option><option value="302">302 temporary</option><option value="307">307</option><option value="410">410 gone</option></select></div></div>'
   +'<p><button class="btn gold sm" id="redir-add">+ Add redirect</button></p></div>'
   /* 404 monitor */
   +'<div class="card"><h3>404 monitor</h3><div class="toolbar"><span class="mut small">'+arr(O.notFound).length+' paths</span><span class="grow"></span><button class="btn danger sm" id="nf-clear">Clear all</button></div>'
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th>Path</th><th>Hits</th><th>Last seen</th><th>Create redirect to</th></tr></thead><tbody>'
   +(arr(O.notFound).slice().sort(function(a,b){return (b.count||0)-(a.count||0);}).map(function(n,i){
      return "<tr><td><code>"+esc(n.path)+"</code></td><td>"+esc(n.count||1)+"</td><td class='small'>"+esc(fmtDate(n.lastAt))+"</td>"
       +"<td><div class='quick-add' style='margin:0'><input type='text' id='nf-to-"+i+"' placeholder='/target-page' aria-label='Redirect target'><button class='btn ghost sm' data-nf='"+esc(n.path)+"' data-nf-i='"+i+"'>Redirect</button></div></td></tr>";}).join("")
     ||'<tr><td colspan="4" class="mut">No 404s recorded 🎉</td></tr>')
   +"</tbody></table></div></div>";
  $("#seo-q").oninput=debounce(function(e){st.q=e.target.value;viewSeoDash();var i=$("#seo-q");i.focus();i.setSelectionRange(i.value.length,i.value.length);},300);
  $("#seo-bulk-save").onclick=function(){var btn=this;busy(btn,true);
    var items=$$("[data-seo-row]",v).map(function(tr){var r=rows[+tr.dataset.seoRow];
      var seo=JSON.parse(JSON.stringify(r.seo||{}));
      seo.metaTitle=$('[data-sf="metaTitle"]',tr).value.trim();
      seo.metaDescription=$('[data-sf="metaDescription"]',tr).value.trim();
      seo.focusKeyword=$('[data-sf="focusKeyword"]',tr).value.trim();
      seo.robots=Object.assign({index:true,follow:true},obj(seo.robots));
      seo.robots.index=$('[data-sf="index"]',tr).checked;
      return {type:r.type,id:r.id,lang:r.lang,seo:seo};});
    api("seo-bulk-save",{items:items}).then(function(){toast(t("saved")+" ✓ ("+items.length+")","ok");refresh();})
      .catch(function(e){busy(btn,false);toast(e.message,"err");});};
  $("#seo-global-save").onclick=function(){var btn=this;busy(btn,true);
    var seoGlobal={sitemap:{},breadcrumbs:$("#seo-breadcrumbs").checked,titleSeparator:$("#seo-title-sep").value.trim()||"|",
      indexNowKey:$("#indexnow-key").value.trim(),
      localSeo:{businessName:$("#local-name").value.trim(),businessType:$("#local-type").value.trim(),
        phone:$("#local-phone").value.trim(),address:$("#local-address").value.trim()}};
    ["enabled","pages","posts","services","industries","doctors"].forEach(function(k){seoGlobal.sitemap[k]=$("#sm-"+k).checked;});
    var payload=Object.assign({},settings,{seoGlobal:seoGlobal,ga4:$("#seo-ga4").value.trim(),gsc:$("#seo-gsc").value.trim()});
    if(payload.smtp){payload.smtp=Object.assign({},payload.smtp);delete payload.smtp.pass;}
    api("settings-save",payload).then(function(){toast(t("saved")+" ✓","ok");refresh();})
      .catch(function(e){busy(btn,false);toast(e.message,"err");});};
  $("#robots-save").onclick=function(){api("robots-save",{robotsTxt:$("#robots-txt").value})
    .then(function(){toast(t("saved")+" ✓","ok");refresh(function(){render();});}).catch(function(e){toast(e.message,"err");});};
  $("#indexnow-submit").onclick=function(){var url=$("#indexnow-url").value.trim();if(!url){toast("Enter a URL","err");return;}
    api("indexnow-submit",{url:url}).then(function(){toast("IndexNow submitted ✓","ok");}).catch(function(e){toast(e.message,"err");});};
  $("#seo-export").onclick=function(){api("seo-export",{}).then(function(r){
      download("seo-export-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(r.data||r,null,2));toast("Export ✓","ok");})
    .catch(function(e){toast(e.message,"err");});};
  $("#seo-import").onchange=function(e){var f=e.target.files[0];if(!f)return;
    f.text().then(function(txt){var data;try{data=JSON.parse(txt);}catch(ex){toast("Invalid JSON file","err");return;}
      confirmDlg("Import SEO data? Existing SEO fields will be overwritten.").then(function(ok){if(!ok)return;
        api("seo-import",{data:data}).then(function(){toast("Import ✓","ok");refresh();}).catch(function(ex){toast(ex.message,"err");});});});};
  $("#redir-add").onclick=function(){var from=$("#redir-from").value.trim(),to=$("#redir-to").value.trim();
    if(!from||!to){toast("From + To required","err");return;}
    api("redirect-save",{from:from,to:to,code:+$("#redir-code").value})
      .then(function(){toast(t("saved")+" ✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});};
  $$("[data-redir-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+"?").then(function(ok){if(ok)
    api("redirect-delete",{id:b.dataset.redirDel}).then(function(){refresh();}).catch(function(e){toast(e.message,"err");});});};});
  $("#nf-clear").onclick=function(){confirmDlg("Clear 404 log?").then(function(ok){if(ok)
    api("notfound-clear",{}).then(function(){toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});});};
  $$("[data-nf]",v).forEach(function(b){b.onclick=function(){var to=$("#nf-to-"+b.dataset.nfI).value.trim();
    if(!to){toast("Enter redirect target","err");return;}
    api("notfound-redirect",{path:b.dataset.nf,to:to}).then(function(){toast("Redirect created ✓","ok");refresh();})
      .catch(function(e){toast(e.message,"err");});};});
}

/* ================= users ================= */
function viewUsers(){
  setTitle(t("users"));var v=$("#view");
  v.innerHTML='<div class="toolbar"><button class="btn gold" id="user-add">+ '+esc(t("addNew"))+' user</button></div>'
   +'<div class="table-wrap"><table class="tbl"><thead><tr><th>'+esc(t("username"))+'</th><th>'+esc(t("name"))+'</th><th>Email</th><th>Role</th><th>'+esc(t("actions"))+'</th></tr></thead><tbody>'
   +(arr(O.users).map(function(u){var self=USER&&(u.id===USER.id||u.username===USER.username);
      return "<tr><td><b>"+esc(u.username)+"</b>"+(self?' <span class="pill gold">you</span>':"")+"</td><td>"+esc(u.displayName||"")+"</td><td>"+esc(u.email||"")+"</td>"
       +"<td><span class='pill lang'>"+esc(u.role||"")+"</span></td>"
       +"<td style='white-space:nowrap'><button class='btn ghost sm' data-user-edit='"+esc(u.id)+"'>"+esc(t("edit"))+"</button> "
       +(!self&&u.username!=="admin"?"<button class='btn danger sm' data-user-del='"+esc(u.id)+"'>"+esc(t("delete"))+"</button>":"")+"</td></tr>";}).join("")
     ||'<tr><td colspan="6" class="mut">'+esc(t("noItems"))+"</td></tr>")
   +"</tbody></table></div>"
   +'<div class="card" style="margin-top:16px"><h3>Roles</h3><dl class="kv">'
   +"<dt>Administrator</dt><dd>Everything.</dd><dt>Editor</dt><dd>Content, media, doctors, leads, comments, menus, SEO — no Users/Settings/Appearance/Tools.</dd>"
   +"<dt>Author</dt><dd>Dashboard, Posts, Media, Profile only.</dd></dl></div>";
  var userForm=function(u){
    u=u||{username:"",email:"",displayName:"",role:"editor"};
    var m=openModal("<h2>"+esc(u.id?t("edit"):t("addNew"))+" user</h2>"
     +"<label>"+esc(t("username"))+" *</label><input type='text' id='uf-username' value='"+esc(u.username)+"' "+(u.id?"readonly":"")+">"
     +"<label>Display name</label><input type='text' id='uf-display' value='"+esc(u.displayName||"")+"'>"
     +"<label>Email</label><input type='email' id='uf-email' value='"+esc(u.email||"")+"'>"
     +"<label>Role</label><select id='uf-role'>"+["administrator","editor","author"].map(function(r){
        return '<option value="'+r+'"'+(u.role===r?" selected":"")+">"+r+"</option>";}).join("")+"</select>"
     +"<label>"+esc(t("password"))+(u.id?" <span class='hint'>(blank = keep current)</span>":" *")+"</label><input type='password' id='uf-password' autocomplete='new-password'>"
     +"<div class='actions'><button class='btn ghost' id='uf-cancel'>"+esc(t("cancel"))+"</button><button class='btn' id='uf-save'>"+esc(t("save"))+"</button></div>");
    $("#uf-cancel",m).onclick=closeModal;
    $("#uf-save",m).onclick=function(){var payload={username:$("#uf-username",m).value.trim(),
        displayName:$("#uf-display",m).value.trim(),email:$("#uf-email",m).value.trim(),role:$("#uf-role",m).value};
      if(u.id)payload.id=u.id;
      var pw=$("#uf-password",m).value;if(pw)payload.password=pw;
      if(!payload.username||(!u.id&&!pw)){toast("Username + password required","err");return;}
      api("user-save",payload).then(function(){closeModal();toast(t("saved")+" ✓","ok");refresh();})
        .catch(function(e){toast(e.message,"err");});};};
  $("#user-add").onclick=function(){userForm(null);};
  $$("[data-user-edit]",v).forEach(function(b){b.onclick=function(){
    userForm(arr(O.users).find(function(u){return u.id===b.dataset.userEdit;}));};});
  $$("[data-user-del]",v).forEach(function(b){b.onclick=function(){confirmDlg(t("delete")+" user?").then(function(ok){if(ok)
    api("user-delete",{id:b.dataset.userDel}).then(function(){toast("✓","ok");refresh();}).catch(function(e){toast(e.message,"err");});});};});
}

/* ================= settings ================= */
function viewSettings(){
  setTitle(t("settings"));var v=$("#view");
  var s=obj(O.settings);var gen=obj(s.general);var read=obj(s.reading);var disc=obj(s.discussion);var smtp=obj(s.smtp);
  var f=function(id,label,val,ph,type){return '<div><label for="st-'+id+'">'+esc(label)+'</label><input type="'+(type||"text")+'" id="st-'+id+'" value="'+esc(val||"")+'" placeholder="'+esc(ph||"")+'"></div>';};
  var ck=function(id,label,on){return '<label class="check"><input type="checkbox" id="st-'+id+'" '+(on?"checked":"")+"> "+esc(label)+"</label>";};
  v.innerHTML='<div class="card"><h3>General</h3><div class="field-row">'
   +f("siteTitle","Site title",gen.siteTitle||s.siteTitle,"SEO Service By Ajay")
   +f("tagline","Tagline",gen.tagline||s.tagline,"Transform Your Rankings")
   +f("adminEmail","Admin email",gen.adminEmail||s.adminEmail,"ajayghoshseo@gmail.com","email")
   +'<div><label for="st-language">Site language</label><select id="st-language"><option value="en"'+(gen.language!=="bn"?" selected":"")+'>English (root) + বাংলা (/bn/)</option><option value="bn"'+(gen.language==="bn"?" selected":"")+">বাংলা first</option></select></div>"
   +f("timezone","Timezone",gen.timezone||"Asia/Dhaka")+"</div></div>"
   +'<div class="card"><h3>Reading</h3><div class="field-row">'
   +f("postsPerPage","Posts per page",read.postsPerPage||10,"","number")
   +f("homepage","Homepage",read.homepage||"home","home = latest / static page slug")+"</div>"
   +ck("discourageSearch","Discourage search engines (noindex whole site)",!!read.discourageSearch)+"</div>"
   +'<div class="card"><h3>Discussion (comments)</h3>'
   +ck("commentsEnabled","Allow comments on posts",disc.commentsEnabled!==false)
   +ck("commentModeration","Hold comments for moderation (pending first)",disc.moderation!==false)
   +ck("commentRequireEmail","Require name + email",disc.requireEmail!==false)+"</div>"
   +'<div class="card"><h3>Email (SMTP)</h3><div class="alert info">'+(LANG==="bn"?"ইমেইল নোটিফিকেশন চালু করতে SMTP provider (host/user/pass) লাগবে। পাসওয়ার্ড খালি রাখলে আগেরটাই থাকবে।":"Email notifications need an SMTP provider (host/user/pass). Leave password blank to keep the current one.")
   +(s.smtpPassSet?" <b>Password is set ✓</b>":"")+"</div><div class='field-row'>"
   +f("smtpHost","SMTP host",smtp.host,"smtp.example.com")
   +f("smtpPort","SMTP port",smtp.port||587,"587","number")
   +f("smtpUser","SMTP username",smtp.user)
   +'<div><label for="st-smtpPass">SMTP password</label><input type="password" id="st-smtpPass" value="" placeholder="'+(s.smtpPassSet?"•••••• (saved — blank keeps it)":"")+'" autocomplete="new-password"></div>'
   +f("smtpFrom","From email",smtp.from,"","email")
   +f("smtpFromName","From name",smtp.fromName,"SEO Service By Ajay")+"</div>"
   +ck("smtpSecure","Secure connection (SSL/TLS)",!!smtp.secure)+"</div>"
   +'<div class="card"><h3>Analytics</h3><div class="field-row">'
   +f("ga4","GA4 measurement ID",s.ga4,"G-XXXXXXXXXX")
   +f("gsc","Google Search Console verification",s.gsc,"meta content or file name")+"</div></div>"
   +'<p><button class="btn gold" id="st-save">'+esc(t("save"))+" "+esc(t("settings"))+"</button></p>";
  $("#st-save").onclick=function(){var btn=this;busy(btn,true);
    var g=function(id){var el=$("#st-"+id);return el?el.value.trim():"";};
    var payload=Object.assign({},s,{
      general:{siteTitle:g("siteTitle"),tagline:g("tagline"),adminEmail:g("adminEmail"),language:g("language"),timezone:g("timezone")},
      reading:{postsPerPage:+g("postsPerPage")||10,homepage:g("homepage"),discourageSearch:$("#st-discourageSearch").checked},
      discussion:{commentsEnabled:$("#st-commentsEnabled").checked,moderation:$("#st-commentModeration").checked,requireEmail:$("#st-commentRequireEmail").checked},
      smtp:{host:g("smtpHost"),port:+g("smtpPort")||587,user:g("smtpUser"),from:g("smtpFrom"),fromName:g("smtpFromName"),secure:$("#st-smtpSecure").checked},
      ga4:g("ga4"),gsc:g("gsc")});
    var pw=$("#st-smtpPass").value;if(pw)payload.smtp.pass=pw;
    api("settings-save",payload).then(function(){toast(t("saved")+" ✓","ok");refresh();})
      .catch(function(e){busy(btn,false);toast(e.message,"err");});};
}

/* ================= tools ================= */
function viewTools(){
  setTitle(t("tools"));var v=$("#view");
  var health=obj(O.health);
  v.innerHTML='<div class="grid c2"><div class="card"><h3>Backup</h3>'
   +'<p class="mut small">Download a full JSON backup of the site database (pages, posts, doctors, leads, settings…).</p>'
   +'<p><button class="btn gold" id="bk-export">⬇ Export backup JSON</button></p>'
   +'<h3>Restore</h3><div class="alert err">⚠ Restoring replaces ALL current data. Export a backup first.</div>'
   +'<label class="btn ghost" style="margin:0">⬆ Choose backup file<input type="file" id="bk-import" accept="application/json" hidden></label>'
   +'<span class="mut small" id="bk-file-name"></span>'
   +'<p><button class="btn danger" id="bk-restore" disabled>Restore backup</button></p></div>'
   +'<div class="card"><h3>Site health</h3>'
   +(Object.keys(health).length?'<dl class="kv">'+Object.keys(health).map(function(k){
       var val=health[k];return "<dt>"+esc(k)+"</dt><dd>"+esc(typeof val==="object"?JSON.stringify(val):String(val))+"</dd>";}).join("")+"</dl>"
     :'<dl class="kv"><dt>Pages</dt><dd>'+arr(O.pages).length+"</dd><dt>Posts</dt><dd>"+arr(O.posts).length+"</dd><dt>Media</dt><dd>"+arr(O.media).length
       +"</dd><dt>Doctors</dt><dd>"+arr(O.doctors).length+"</dd><dt>404 paths</dt><dd>"+arr(O.notFound).length+"</dd><dt>Redirects</dt><dd>"+arr(O.redirects).length+"</dd></dl>")
   +'<p class="mut small">Health details come from the API overview response when available.</p></div></div>'
   +'<div class="card"><h3>'+esc(t("recentActivity"))+' (activity log)</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>User</th><th>Action</th><th>Detail</th><th>'+esc(t("date"))+"</th></tr></thead><tbody>"
   +(arr(O.activity).map(function(a){return "<tr><td>"+esc(a.user||"")+"</td><td>"+esc(a.action||"")+"</td><td>"+esc(a.detail||"")+"</td><td class='small'>"+esc(fmtDate(a.at))+"</td></tr>";}).join("")
     ||'<tr><td colspan="4" class="mut">'+esc(t("noItems"))+"</td></tr>")
   +"</tbody></table></div></div>";
  $("#bk-export").onclick=function(){var btn=this;busy(btn,true,"…");
    api("backup-export",{}).then(function(r){busy(btn,false);
      download("seo-service-backup-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(r.db||r,null,2));
      toast("Backup downloaded ✓","ok");}).catch(function(e){busy(btn,false);toast(e.message,"err");});};
  var pendingDb=null;
  $("#bk-import").onchange=function(e){var f=e.target.files[0];if(!f)return;
    $("#bk-file-name").textContent=" "+f.name;
    f.text().then(function(txt){try{var parsed=JSON.parse(txt);pendingDb=parsed.db||parsed;
        $("#bk-restore").disabled=false;toast("Backup file ready — click Restore","ok");}
      catch(ex){toast("Invalid JSON file","err");}});};
  $("#bk-restore").onclick=function(){if(!pendingDb)return;
    confirmDlg("Restore this backup? ALL current data will be replaced.").then(function(ok){if(!ok)return;
      var btn=$("#bk-restore");busy(btn,true,"Restoring…");
      api("backup-import",{db:pendingDb,confirm:true}).then(function(){toast("Restore ✓","ok");refresh();})
        .catch(function(e){busy(btn,false);toast(e.message,"err");});});};
}

/* ================= profile ================= */
function viewProfile(){
  setTitle(t("profile"));var v=$("#view");
  v.innerHTML='<div class="grid c2"><div class="card"><h3>'+esc(t("profile"))+'</h3>'
   +'<dl class="kv"><dt>'+esc(t("username"))+"</dt><dd>"+esc(USER.username)+"</dd><dt>Role</dt><dd>"+esc(USER.role||"")+"</dd></dl>"
   +'<label for="pf-display">Display name</label><input type="text" id="pf-display" value="'+esc(USER.displayName||"")+'">'
   +'<label for="pf-email">Email</label><input type="email" id="pf-email" value="'+esc(USER.email||"")+'">'
   +'<p><button class="btn gold" id="pf-save">'+esc(t("save"))+"</button></p></div>"
   +'<div class="card"><h3>Change password</h3>'
   +'<label for="pf-current">Current password</label><input type="password" id="pf-current" autocomplete="current-password">'
   +'<label for="pf-next">New password</label><input type="password" id="pf-next" autocomplete="new-password">'
   +'<label for="pf-next2">New password (again)</label><input type="password" id="pf-next2" autocomplete="new-password">'
   +'<p><button class="btn" id="pf-pass-save">Change password</button></p></div></div>';
  $("#pf-save").onclick=function(){var btn=this;busy(btn,true);
    api("profile-save",{displayName:$("#pf-display").value.trim(),email:$("#pf-email").value.trim()})
      .then(function(){toast(t("saved")+" ✓","ok");refresh();})
      .catch(function(e){busy(btn,false);toast(e.message,"err");});};
  $("#pf-pass-save").onclick=function(){
    if($("#pf-next").value!==$("#pf-next2").value){toast("New passwords do not match","err");return;}
    var btn=this;busy(btn,true);
    api("change-password",{current:$("#pf-current").value,next:$("#pf-next").value})
      .then(function(){busy(btn,false);toast("Password changed ✓","ok");
        $("#pf-current").value=$("#pf-next").value=$("#pf-next2").value="";})
      .catch(function(e){busy(btn,false);toast(e.message,"err");});};
}

/* ================= boot ================= */
function bootError(e){
  var msg=(e&&e.message)?e.message:String(e||"Unknown error");
  var app=document.getElementById("app");
  if(app)app.innerHTML='<div class="login-wrap"><div class="login-card"><h1 style="color:var(--err)">Admin failed to load</h1><p class="mut">'+esc(msg)+'</p><p><button class="btn" onclick="location.reload()">Retry / আবার চেষ্টা করুন</button></p></div></div>';
}
window.addEventListener("error",function(ev){
  var app=document.getElementById("app");
  if(app&&app.querySelector(".boot"))bootError(ev.error||ev.message);
});
window.addEventListener("unhandledrejection",function(ev){
  var app=document.getElementById("app");
  if(app&&app.querySelector(".boot"))bootError(ev.reason);
});
function boot(){
  try{
    var m=(location.hash||"").match(/^#\/([a-z]+)(?:\/(.+))?$/);
    if(m&&NAV.some(function(n){return n.k===m[1];}))ROUTE={name:m[1],id:null,extra:null};
  }catch(e){bootError(e);return;}
  api("auth-status").then(function(s){
    SETUP=!!s.setupNeeded;READONLY=!!s.readOnly;
    if(s.loggedIn){USER=s.user||{username:"admin",role:"administrator"};
      return refresh(function(){try{render();}catch(e){bootError(e);}});}
    try{render();}catch(e){bootError(e);}
  }).catch(function(e){bootError(e);});
}
try{boot();}catch(e){bootError(e);}
