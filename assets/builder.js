/* Elementor builder part 1/2 (widgets, render, parse, templates) */
/* Elementor-style visual builder for SEO Service By Ajay CMS.
   Classic script (no modules). Exposes window.openElementorBuilder(opts).
   opts: {fieldId, html, lang, title, media, mediaUrl(id), pickMedia(cb),
          templates, saveTemplate(name,html,builder)->Promise,
          deleteTemplate(id)->Promise, onApply(html, builderJson)}
   Output: semantic <section class="el-section" data-el="section"
   data-el-builder="1" data-el-settings="BASE64JSON"> ... columns/widgets
   each carrying data-el-settings so the page can be re-opened losslessly. */
/* split part 1: shared globals with builder2.js (esc/arr identical to admin) */
var uidC = 0;
function uid(p) { return (p || 'el') + (++uidC).toString(36) + Date.now().toString(36).slice(-4) + Math.floor(Math.random() * 1296).toString(36); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function clone(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
function arr(a) { return Array.isArray(a) ? a : []; }
function safeUrl(u) {
  u = String(u == null ? '' : u).trim();
  if (!u) return '';
  if (/^(https?:\/\/|mailto:|tel:|sms:|whatsapp:|\/|#|\?|\.)/i.test(u)) return u.replace(/["'<>\\\s]/g, function (c) { return encodeURIComponent(c); });
  if (/^[a-z0-9][a-z0-9\-._~!$&()*+,;=:@%]*(\/|$)/i.test(u) && !/:/.test(u.split('/')[0])) return u; /* relative path */
  return '';
}
function safeColor(c) {
  c = String(c == null ? '' : c).trim();
  return /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%]+\)|[a-z]{3,20})$/i.test(c) ? c : '';
}
function safeLen(v, dflt) { /* css length / shorthand of lengths */
  v = String(v == null ? '' : v).trim();
  return /^-?[\d.]+(px|em|rem|%|vh|vw)?(\s+-?[\d.]+(px|em|rem|%|vh|vw)?){0,3}$/.test(v) ? v : (dflt || '');
}
function num(v, dflt) { var n = parseFloat(v); return isFinite(n) ? n : (dflt || 0); }
function b64enc(obj) {
  var s = JSON.stringify(obj), bytes = new TextEncoder().encode(s), bin = '';
  bytes.forEach(function (b) { bin += String.fromCharCode(b); });
  return btoa(bin);
}
function b64dec(s) {
  try {
    var bin = atob(String(s || '')), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (e) { return null; }
}
function stripTags(html) { var d = document.createElement('div'); d.innerHTML = String(html || ''); return d.textContent || ''; }

/* ---------- official brand icons (inline SVG, same paths as admin/site) ---------- */
var BRAND = {
  facebook: ['#1877F2', 'Facebook', 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z'],
  linkedin: ['#0A66C2', 'LinkedIn', 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z'],
  youtube: ['#FF0000', 'YouTube', 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'],
  x: ['#000000', 'X', 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z'],
  whatsapp: ['#25D366', 'WhatsApp', 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413']
};
function brandIcon(name, size) {
  size = size || 20;
  if (name === 'instagram') return '<svg class="social-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" role="img" aria-label="Instagram"><title>Instagram</title><rect x="2.2" y="2.2" width="19.6" height="19.6" rx="5.4" fill="none" stroke="#d62976" stroke-width="2.1"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="#962fbf" stroke-width="2.1"/><circle cx="17.4" cy="6.6" r="1.45" fill="#fa7e1e"/></svg>';
  if (name === 'google') return '<svg class="social-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" role="img" aria-label="Google"><title>Google</title>'
    + '<path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"/>'
    + '<path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/>'
    + '<path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/>'
    + '<path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>';
  var b = BRAND[name] || BRAND.facebook;
  return '<svg class="social-icon" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" role="img" aria-label="' + esc(b[1]) + '"><title>' + esc(b[1]) + '</title><path fill="' + b[0] + '" d="' + b[2] + '"/></svg>';
}
var GLYPHS = { check: '✓', star: '★', phone: '☎', mail: '✉', pin: '⌖', clock: '◷', shield: '⛨', chart: '↗', users: '⚥', heart: '♥', globe: '◎', calendar: '▦', arrow: '→', search: '⌕', award: '♛', chat: '✎' };
var GLYPH_OPTS = Object.keys(GLYPHS).map(function (k) { return [k, GLYPHS[k] + ' ' + k]; });

/* ---------- widget definitions ----------
   field: [key,label,type,extra]  type: text|textarea|number|select|check|color|url|rich|media|images|rep|note
   select extra: [[value,label],...] ; rep extra: {sub:[[k,label,type,opts]...], item:{...}} */
var ALIGN = [['', 'Default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['justify', 'Justify']];
var DYNAMIC = {
  'services-grid': ['Services Grid', '{{SERVICES_GRID}}'],
  'doctors-list': ['Doctors List', '{{DOCTORS_LIST}}'],
  'latest-posts': ['Latest Posts', '{{LATEST_POSTS}}'],
  'audit-form': ['Free Audit Form', '{{AUDIT_FORM}}'],
  'whatsapp-button': ['WhatsApp Button', '{{WHATSAPP_BUTTON}}'],
  'contact-info': ['Contact Info', '{{CONTACT_INFO}}']
};
var W = {
  'heading': { label: 'Heading', cat: 'Basic', icon: 'H', def: { text: 'Your heading here', level: 'h2', link: '' },
    fields: [['text', 'Text', 'textarea'], ['level', 'Level', 'select', [['h1', 'H1'], ['h2', 'H2'], ['h3', 'H3'], ['h4', 'H4'], ['h5', 'H5'], ['h6', 'H6']]], ['link', 'Link (optional)', 'url']] },
  'text': { label: 'Text Editor', cat: 'Basic', icon: '¶', def: { html: '<p>Write your text here. Select text and use the toolbar to format it.</p>' },
    fields: [['html', 'Content', 'rich']] },
  'image': { label: 'Image', cat: 'Basic', icon: '▦', def: { mediaId: '', src: '', alt: '', title: '', caption: '', link: '', width: '', radius: '', shadow: '' },
    fields: [['mediaId', 'Image', 'media'], ['src', 'Image URL', 'url'], ['alt', 'Alt text (SEO)', 'text'], ['title', 'Title', 'text'], ['caption', 'Caption', 'text'], ['link', 'Link (optional)', 'url'], ['width', 'Width % (blank = auto)', 'number'], ['radius', 'Corner radius px', 'number'], ['shadow', 'Shadow', 'select', [['', 'None'], ['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']]]] },
  'button': { label: 'Button', cat: 'Basic', icon: '▭', def: { text: 'Click here', link: '#', style: 'primary', size: 'md', align: '', icon: '', nofollow: false, newTab: false },
    fields: [['text', 'Text', 'text'], ['link', 'Link', 'url'], ['style', 'Style', 'select', [['primary', 'Gold (primary)'], ['blue', 'Blue'], ['ghost', 'Outline'], ['dark', 'Dark navy'], ['whatsapp', 'WhatsApp green']]], ['size', 'Size', 'select', [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']]], ['align', 'Alignment', 'select', ALIGN], ['icon', 'Icon', 'select', [['', 'None'], ['arrow', '→ Arrow'], ['check', '✓ Check'], ['phone', '☎ Phone'], ['whatsapp', 'WhatsApp logo']]], ['nofollow', 'rel="nofollow"', 'check'], ['newTab', 'Open in new tab', 'check']] },
  'icon-box': { label: 'Icon Box', cat: 'Basic', icon: '★', def: { icon: 'check', title: 'Feature title', text: 'Short description of this feature.', link: '', align: '' },
    fields: [['icon', 'Icon', 'select', GLYPH_OPTS], ['title', 'Title', 'text'], ['text', 'Text', 'textarea'], ['link', 'Link (optional)', 'url'], ['align', 'Alignment', 'select', ALIGN]] },
  'image-box': { label: 'Image Box', cat: 'Basic', icon: '▤', def: { mediaId: '', src: '', alt: '', title: 'Box title', text: 'Short description.', link: '', align: '' },
    fields: [['mediaId', 'Image', 'media'], ['src', 'Image URL', 'url'], ['alt', 'Alt text', 'text'], ['title', 'Title', 'text'], ['text', 'Text', 'textarea'], ['link', 'Link (optional)', 'url'], ['align', 'Alignment', 'select', ALIGN]] },
  'divider': { label: 'Divider', cat: 'Basic', icon: '—', def: { style: 'solid', thickness: 2, width: 100, color: '' },
    fields: [['style', 'Style', 'select', [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']]], ['thickness', 'Thickness px', 'number'], ['width', 'Width %', 'number'], ['color', 'Color', 'color']] },
  'spacer': { label: 'Spacer', cat: 'Basic', icon: '↕', def: { height: 40 }, fields: [['height', 'Height px', 'number']] },
  'icon-list': { label: 'Icon List', cat: 'Basic', icon: '☰', def: { icon: 'check', items: [{ text: 'First point', link: '' }, { text: 'Second point', link: '' }, { text: 'Third point', link: '' }] },
    fields: [['icon', 'Icon', 'select', GLYPH_OPTS], ['items', 'Items', 'rep', { sub: [['text', 'Text', 'text'], ['link', 'Link (optional)', 'url']], item: { text: 'New point', link: '' } }]] },
  'social-icons': { label: 'Social Icons', cat: 'Basic', icon: '◎', def: { size: 22, align: '', items: [{ network: 'facebook', url: '' }, { network: 'linkedin', url: '' }, { network: 'youtube', url: '' }, { network: 'whatsapp', url: '' }] },
    fields: [['size', 'Icon size px', 'number'], ['align', 'Alignment', 'select', ALIGN], ['items', 'Profiles (blank URL = hidden)', 'rep', { sub: [['network', 'Network', 'select', [['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['youtube', 'YouTube'], ['instagram', 'Instagram'], ['x', 'X'], ['whatsapp', 'WhatsApp'], ['google', 'Google']]], ['url', 'Profile URL', 'url']], item: { network: 'facebook', url: '' } }]] },
  'video': { label: 'Video', cat: 'Media', icon: '▶', def: { url: '', title: 'Video', ratio: '16/9' },
    fields: [['url', 'YouTube / Vimeo URL', 'url'], ['title', 'Title (accessibility)', 'text'], ['ratio', 'Aspect ratio', 'select', [['16/9', '16:9'], ['4/3', '4:3'], ['1/1', '1:1'], ['9/16', '9:16 (Shorts/Reels)']]]] },
  'maps': { label: 'Google Maps', cat: 'Media', icon: '⌖', def: { query: '', title: 'Map', height: 360 },
    fields: [['query', 'Place / address query, or Google Maps embed URL', 'text'], ['title', 'Title (accessibility)', 'text'], ['height', 'Height px', 'number']] },
  'gallery': { label: 'Gallery', cat: 'Media', icon: '▦', def: { images: [], columns: 3 },
    fields: [['images', 'Images', 'images'], ['columns', 'Columns', 'select', [['2', '2'], ['3', '3'], ['4', '4']]]] },
  'carousel': { label: 'Carousel', cat: 'Media', icon: '⇄', def: { images: [] }, fields: [['images', 'Slides', 'images']] },
  'tabs': { label: 'Tabs', cat: 'Interactive', icon: '▥', def: { items: [{ title: 'Tab one', content: 'Content for tab one.' }, { title: 'Tab two', content: 'Content for tab two.' }] },
    fields: [['items', 'Tabs (blank line = new paragraph)', 'rep', { sub: [['title', 'Tab title', 'text'], ['content', 'Content', 'textarea']], item: { title: 'New tab', content: '' } }]] },
  'accordion': { label: 'Accordion / FAQ', cat: 'Interactive', icon: '≡', def: { faqSchema: true, items: [{ q: 'Question one?', a: 'Answer one.' }, { q: 'Question two?', a: 'Answer two.' }] },
    fields: [['faqSchema', 'Mark as FAQ (adds data-faq for FAQ schema)', 'check'], ['items', 'Questions', 'rep', { sub: [['q', 'Question', 'text'], ['a', 'Answer', 'textarea']], item: { q: 'New question?', a: '' } }]] },
  'toggle': { label: 'Toggle', cat: 'Interactive', icon: '＋', def: { title: 'Show more', content: 'Hidden content goes here.', open: false },
    fields: [['title', 'Title', 'text'], ['content', 'Content', 'textarea'], ['open', 'Open by default', 'check']] },
  'pricing-table': { label: 'Pricing Table', cat: 'Marketing', icon: '৳', def: { plans: [
      { name: 'Basic', price: '', period: '/month', features: 'Feature one\nFeature two', btnText: 'Get started', btnLink: '#', highlight: false },
      { name: 'Popular', price: '', period: '/month', features: 'Everything in Basic\nFeature three', btnText: 'Get started', btnLink: '#', highlight: true }] },
    fields: [['plans', 'Plans (one feature per line)', 'rep', { sub: [['name', 'Plan name', 'text'], ['price', 'Price (e.g. ৳7,500)', 'text'], ['period', 'Period', 'text'], ['features', 'Features, one per line', 'textarea'], ['btnText', 'Button text', 'text'], ['btnLink', 'Button link', 'url'], ['highlight', 'Highlight this plan', 'check']], item: { name: 'Plan', price: '', period: '/month', features: '', btnText: 'Get started', btnLink: '#', highlight: false } }]] },
  'cta': { label: 'Call to Action', cat: 'Marketing', icon: '➤', def: { title: 'Ready to get started?', text: 'Tell visitors what to do next.', btnText: 'Contact us', btnLink: '#', btn2Text: '', btn2Link: '' },
    fields: [['title', 'Title', 'text'], ['text', 'Text', 'textarea'], ['btnText', 'Button text', 'text'], ['btnLink', 'Button link', 'url'], ['btn2Text', 'Second button (optional)', 'text'], ['btn2Link', 'Second button link', 'url']] },
  'counter': { label: 'Counter', cat: 'Marketing', icon: '123', def: { number: 100, prefix: '', suffix: '+', label: 'Happy clients' },
    fields: [['number', 'Number', 'number'], ['prefix', 'Prefix', 'text'], ['suffix', 'Suffix', 'text'], ['label', 'Label', 'text']] },
  'progress-bar': { label: 'Progress Bar', cat: 'Marketing', icon: '▰', def: { label: 'Skill', percent: 80, color: '' },
    fields: [['label', 'Label', 'text'], ['percent', 'Percent 0–100', 'number'], ['color', 'Bar color', 'color']] },
  'star-rating': { label: 'Star Rating', cat: 'Marketing', icon: '★★', def: { value: 5, label: '' },
    fields: [['value', 'Value 0–5 (0.5 steps)', 'number'], ['label', 'Label (optional)', 'text']] },
  'testimonial': { label: 'Testimonial', cat: 'Marketing', icon: '❝', def: { text: '', name: '', role: '', mediaId: '', src: '' },
    fields: [['note', '', 'note', 'Only add a real testimonial you have permission to publish.'], ['text', 'Quote', 'textarea'], ['name', 'Name', 'text'], ['role', 'Role / company', 'text'], ['mediaId', 'Photo', 'media'], ['src', 'Photo URL', 'url']] },
  'html': { label: 'Custom HTML', cat: 'Advanced', icon: '</>', def: { code: '<p>Custom HTML</p>' },
    fields: [['note', '', 'note', 'Warning: custom HTML is sanitized on the server when saved. Scripts and unsafe tags will be removed.'], ['code', 'HTML code', 'textarea']] }
};
Object.keys(DYNAMIC).forEach(function (t) {
  W[t] = { label: DYNAMIC[t][0], cat: 'Dynamic', icon: '⚡', dynamic: true,
    def: { heading: '' }, fields: [['heading', 'Heading above (optional)', 'text'],
      ['note', '', 'note', 'Live site content is inserted here automatically (' + DYNAMIC[t][1] + ').']] };
});
var CATS = ['Basic', 'Media', 'Interactive', 'Marketing', 'Dynamic', 'Advanced'];

function defaultStyle() {
  return { bg: '', bgFrom: '', bgTo: '', bgImg: '', pad: '', mar: '', align: '', color: '', fs: '', fw: '', radius: '', shadow: '',
           anim: '', hideMobile: false, hideTablet: false, hideDesktop: false, cls: '', cid: '', z: '' };
}
function newWidget(type, content, s) {
  var d = W[type] ? clone(W[type].def) : {};
  var c = Object.assign(d, clone(content || {}));
  return { id: uid('w'), type: type, c: c, s: Object.assign(defaultStyle(), clone(s || {})) };
}
function newColumn(width, widgets, s) {
  return { id: uid('c'), width: width || 100, widgets: widgets || [], s: Object.assign(defaultStyle(), clone(s || {})) };
}
function newSection(columns, s, gap) {
  return { id: uid('s'), gap: gap == null ? 24 : gap, columns: columns && columns.length ? columns : [newColumn(100)],
           s: Object.assign(defaultStyle(), clone(s || {})) };
}
function sectionWith(cols, widgetsPerCol) {
  var w = Math.round(1000 / cols) / 10, cs = [];
  for (var i = 0; i < cols; i++) cs.push(newColumn(w, (widgetsPerCol && widgetsPerCol[i]) || []));
  return newSection(cs);
}

/* ---------- shared style / class rendering ---------- */
var SHADOWS = { sm: '0 2px 8px rgba(7,26,51,.10)', md: '0 8px 24px rgba(7,26,51,.16)', lg: '0 16px 40px rgba(7,26,51,.24)' };
function styleAttr(s) {
  if (!s) return '';
  var p = [];
  if (s.bgFrom && s.bgTo && safeColor(s.bgFrom) && safeColor(s.bgTo)) p.push('background:linear-gradient(135deg,' + safeColor(s.bgFrom) + ',' + safeColor(s.bgTo) + ')');
  else if (safeColor(s.bg)) p.push('background-color:' + safeColor(s.bg));
  if (s.bgImg && safeUrl(s.bgImg)) p.push("background-image:url('" + safeUrl(s.bgImg).replace(/'/g, '%27') + "');background-size:cover;background-position:center");
  if (safeLen(s.pad)) p.push('padding:' + safeLen(s.pad));
  if (safeLen(s.mar)) p.push('margin:' + safeLen(s.mar));
  if (/^(left|center|right|justify)$/.test(s.align || '')) p.push('text-align:' + s.align);
  if (safeColor(s.color)) p.push('color:' + safeColor(s.color));
  if (s.fs !== '' && s.fs != null && isFinite(num(s.fs, NaN))) p.push('font-size:' + num(s.fs) + 'px');
  if (/^(300|400|500|600|700|800|900|normal|bold)$/.test(String(s.fw || ''))) p.push('font-weight:' + s.fw);
  if (s.radius !== '' && s.radius != null && isFinite(num(s.radius, NaN))) p.push('border-radius:' + num(s.radius) + 'px');
  if (SHADOWS[s.shadow]) p.push('box-shadow:' + SHADOWS[s.shadow]);
  if (s.z !== '' && s.z != null && isFinite(num(s.z, NaN))) p.push('position:relative;z-index:' + Math.round(num(s.z)));
  return p.length ? ' style="' + esc(p.join(';')) + '"' : '';
}
function extraClasses(s) {
  if (!s) return '';
  var c = [];
  if (/^(fade|slide|zoom)$/.test(s.anim || '')) c.push('el-anim-' + s.anim);
  if (s.hideMobile) c.push('el-hide-mobile');
  if (s.hideTablet) c.push('el-hide-tablet');
  if (s.hideDesktop) c.push('el-hide-desktop');
  String(s.cls || '').split(/\s+/).forEach(function (x) { if (/^[a-zA-Z][\w-]*$/.test(x)) c.push(x); });
  return c.length ? ' ' + c.join(' ') : '';
}
function idAttr(s) { return s && /^[a-zA-Z][\w-]*$/.test(s.cid || '') ? ' id="' + esc(s.cid) + '"' : ''; }
function paras(text) {
  return String(text || '').split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean)
    .map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
}
function mediaSrc(ctx, item) { /* item: {mediaId|id, src} */
  var id = item && (item.mediaId || item.id);
  if (id && ctx && ctx.mediaUrl) { try { var u = ctx.mediaUrl(id); if (u) return u; } catch (e) {} }
  return (item && item.src) || '';
}
function imgTag(ctx, item, cls, extraStyle) {
  var src = safeUrl(mediaSrc(ctx, item));
  if (!src) return '<div class="el-img-placeholder">' + esc((item && item.alt) || 'Choose an image') + '</div>';
  return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(src) + '" alt="' + esc(item.alt || '') + '"'
    + (item.title ? ' title="' + esc(item.title) + '"' : '') + ' loading="lazy"'
    + (extraStyle ? ' style="' + esc(extraStyle) + '"' : '') + '>';
}
function linkAttrs(url, nofollow, newTab) {
  var rel = [];
  if (nofollow) rel.push('nofollow');
  if (newTab) rel.push('noopener');
  return ' href="' + esc(safeUrl(url) || '#') + '"' + (newTab ? ' target="_blank"' : '') + (rel.length ? ' rel="' + rel.join(' ') + '"' : '');
}
function videoEmbed(url) {
  url = String(url || '').trim();
  var m = url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/i);
  if (m) return 'https://www.youtube-nocookie.com/embed/' + m[1];
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (m) return 'https://player.vimeo.com/video/' + m[1];
  return '';
}
function mapsEmbed(q) {
  q = String(q || '').trim();
  if (!q) return '';
  if (/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(q) || /^https:\/\/maps\.google\.[a-z.]+\//i.test(q)) return q.replace(/["'<>]/g, '');
  if (/^https?:\/\//i.test(q)) return ''; /* only Google embed URLs allowed */
  return 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed';
}

/* ---------- widget inner HTML (canvas preview == public output,
   except dynamic widgets show a labelled placeholder on canvas) ---------- */
function renderInner(w, ctx) {
  var c = w.c || {}, t = w.type;
  if (DYNAMIC[t]) {
    var head = c.heading ? '<h2 class="el-dynamic-heading">' + esc(c.heading) + '</h2>' : '';
    if (ctx.canvas) return head + '<div class="el-dynamic-placeholder"><b>' + esc(DYNAMIC[t][0]) + '</b><span>Live content inserted on the published page · ' + esc(DYNAMIC[t][1]) + '</span></div>';
    return head + '<div class="el-dynamic" data-dynamic="' + esc(t) + '">' + DYNAMIC[t][1] + '</div>';
  }
  switch (t) {
    case 'heading': {
      var lvl = /^h[1-6]$/.test(c.level) ? c.level : 'h2';
      var inner = c.rich ? String(c.text || '') : esc(c.text);
      if (c.link && safeUrl(c.link)) inner = '<a' + linkAttrs(c.link) + '>' + inner + '</a>';
      return '<' + lvl + ' class="el-heading">' + inner + '</' + lvl + '>';
    }
    case 'text': return '<div class="el-text">' + String(c.html || '') + '</div>';
    case 'html': return '<div class="el-html">' + String(c.code || '') + '</div>';
    case 'image': {
      var st = [];
      if (num(c.width) > 0) st.push('width:' + Math.min(100, num(c.width)) + '%');
      if (c.radius !== '' && c.radius != null && isFinite(num(c.radius, NaN))) st.push('border-radius:' + num(c.radius) + 'px');
      if (SHADOWS[c.shadow]) st.push('box-shadow:' + SHADOWS[c.shadow]);
      var fig = imgTag(ctx, c, 'el-img', st.join(';'));
      if (c.link && safeUrl(c.link)) fig = '<a' + linkAttrs(c.link) + '>' + fig + '</a>';
      return '<figure class="el-figure">' + fig + (c.caption ? '<figcaption>' + esc(c.caption) + '</figcaption>' : '') + '</figure>';
    }
    case 'button': {
      var cls = 'btn el-btn el-btn-' + (/^(primary|blue|ghost|dark|whatsapp)$/.test(c.style) ? c.style : 'primary')
        + ' el-btn-' + (/^(sm|md|lg)$/.test(c.size) ? c.size : 'md');
      var ic = c.icon === 'whatsapp' ? brandIcon('whatsapp', 18) + ' '
        : (GLYPHS[c.icon] ? '<span aria-hidden="true">' + GLYPHS[c.icon] + '</span> ' : '');
      var wrapSt = /^(left|center|right)$/.test(c.align || '') ? ' style="text-align:' + c.align + '"' : '';
      return '<div class="el-btn-wrap"' + wrapSt + '><a class="' + cls + '"' + linkAttrs(c.link, c.nofollow, c.newTab) + '>' + ic + esc(c.text) + '</a></div>';
    }
    case 'icon-box': {
      var b = '<div class="el-icon-box' + (c.align ? ' el-align-' + esc(c.align) : '') + '"><span class="el-icon-badge" aria-hidden="true">'
        + esc(GLYPHS[c.icon] || '✓') + '</span><h3>' + esc(c.title) + '</h3>' + paras(c.text) + '</div>';
      return c.link && safeUrl(c.link) ? '<a class="el-box-link"' + linkAttrs(c.link) + '>' + b + '</a>' : b;
    }
    case 'image-box': {
      var ib = '<div class="el-image-box' + (c.align ? ' el-align-' + esc(c.align) : '') + '">' + imgTag(ctx, c, 'el-img')
        + '<h3>' + esc(c.title) + '</h3>' + paras(c.text) + '</div>';
      return c.link && safeUrl(c.link) ? '<a class="el-box-link"' + linkAttrs(c.link) + '>' + ib + '</a>' : ib;
    }
    case 'divider': {
      var dc = safeColor(c.color) || 'var(--line,#dbe5f2)';
      return '<hr class="el-divider" style="border-top:' + Math.max(1, num(c.thickness, 2)) + 'px '
        + (/^(solid|dashed|dotted|double)$/.test(c.style) ? c.style : 'solid') + ' ' + dc
        + ';width:' + Math.min(100, Math.max(5, num(c.width, 100))) + '%">';
    }
    case 'spacer': return '<div class="el-spacer" style="height:' + Math.max(0, num(c.height, 40)) + 'px" aria-hidden="true"></div>';
    case 'icon-list':
      return '<ul class="el-icon-list">' + arr(c.items).map(function (it) {
        var tx = it.link && safeUrl(it.link) ? '<a' + linkAttrs(it.link) + '>' + esc(it.text) + '</a>' : esc(it.text);
        return '<li><span class="el-li-icon" aria-hidden="true">' + esc(GLYPHS[c.icon] || '✓') + '</span>' + tx + '</li>';
      }).join('') + '</ul>';
    case 'social-icons': {
      var items = arr(c.items).filter(function (it) { return it.url && safeUrl(it.url); });
      var size = Math.min(48, Math.max(14, num(c.size, 22)));
      var stl = /^(left|center|right)$/.test(c.align || '') ? ' style="justify-content:' + (c.align === 'center' ? 'center' : c.align === 'right' ? 'flex-end' : 'flex-start') + '"' : '';
      if (!items.length) return '<div class="el-social"' + stl + '>' + (ctx.canvas ? '<span class="el-hint">Add profile URLs in settings →</span>' : '') + '</div>';
      return '<div class="el-social"' + stl + '>' + items.map(function (it) {
        var name = BRAND[it.network] || it.network === 'instagram' || it.network === 'google' ? it.network : 'facebook';
        return '<a class="el-social-link" href="' + esc(safeUrl(it.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(name) + '">' + brandIcon(name, size) + '</a>';
      }).join('') + '</div>';
    }
    case 'video': {
      var src = videoEmbed(c.url);
      if (!src) return '<div class="el-img-placeholder">Paste a YouTube or Vimeo URL in settings</div>';
      return '<div class="el-video" style="aspect-ratio:' + esc(/^\d+\/\d+$/.test(c.ratio || '') ? c.ratio : '16/9') + '">'
        + '<iframe src="' + esc(src) + '" title="' + esc(c.title || 'Video') + '" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
    }
    case 'maps': {
      var ms = mapsEmbed(c.query);
      if (!ms) return '<div class="el-img-placeholder">Enter a place/address or a Google Maps embed URL</div>';
      return '<div class="el-maps"><iframe src="' + esc(ms) + '" title="' + esc(c.title || 'Map') + '" height="' + Math.max(160, num(c.height, 360))
        + '" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe></div>';
    }
    case 'gallery': {
      var cols = [2, 3, 4].indexOf(num(c.columns, 3)) >= 0 ? num(c.columns, 3) : 3;
      if (!arr(c.images).length) return '<div class="el-img-placeholder">Add images in settings →</div>';
      return '<div class="el-gallery" style="grid-template-columns:repeat(' + cols + ',1fr)">' + arr(c.images).map(function (im) {
        return '<figure class="el-figure">' + imgTag(ctx, im, 'el-img') + (im.caption ? '<figcaption>' + esc(im.caption) + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div>';
    }
    case 'carousel': {
      if (!arr(c.images).length) return '<div class="el-img-placeholder">Add slide images in settings →</div>';
      var slides = arr(c.images).map(function (im, i) {
        return '<figure class="el-slide" id="' + esc(w.id) + '-slide-' + i + '">' + imgTag(ctx, im, 'el-img')
          + (im.caption ? '<figcaption>' + esc(im.caption) + '</figcaption>' : '') + '</figure>';
      }).join('');
      var nav = arr(c.images).map(function (_, i) {
        return '<a class="el-carousel-dot" href="#' + esc(w.id) + '-slide-' + i + '" aria-label="Go to slide ' + (i + 1) + '">' + (i + 1) + '</a>';
      }).join('');
      return '<div class="el-carousel"><div class="el-carousel-track">' + slides + '</div>'
        + '<div class="el-carousel-nav"><button type="button" class="el-carousel-btn" data-el-scroll="-1" aria-label="Previous slide">‹</button>'
        + nav + '<button type="button" class="el-carousel-btn" data-el-scroll="1" aria-label="Next slide">›</button></div></div>';
    }
    case 'tabs': {
      var gid = 'eltabs-' + w.id;
      return '<div class="el-tabs">' + arr(c.items).map(function (it, i) {
        var tid = gid + '-' + i;
        return '<input class="el-tab-radio" type="radio" name="' + esc(gid) + '" id="' + esc(tid) + '"' + (i === 0 ? ' checked' : '') + '>'
          + '<label class="el-tab-label" for="' + esc(tid) + '">' + esc(it.title) + '</label>'
          + '<div class="el-tab-panel">' + paras(it.content) + '</div>';
      }).join('') + '</div>';
    }
    case 'accordion': {
      var faq = c.faqSchema ? ' data-faq="' + esc(JSON.stringify(arr(c.items).map(function (it) { return { q: it.q || '', a: it.a || '' }; }))) + '"' : '';
      return '<div class="el-accordion"' + faq + '>' + arr(c.items).map(function (it) {
        return '<details class="el-acc-item"><summary>' + esc(it.q) + '</summary><div class="el-acc-body">' + paras(it.a) + '</div></details>';
      }).join('') + '</div>';
    }
    case 'toggle':
      return '<details class="el-toggle"' + (c.open ? ' open' : '') + '><summary>' + esc(c.title) + '</summary><div class="el-acc-body">' + paras(c.content) + '</div></details>';
    case 'pricing-table':
      return '<div class="el-pricing">' + arr(c.plans).map(function (p) {
        var feats = String(p.features || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
        return '<div class="el-price-card' + (p.highlight ? ' el-price-highlight' : '') + '">'
          + (p.highlight ? '<span class="el-price-badge">Popular</span>' : '')
          + '<h3>' + esc(p.name) + '</h3>'
          + (p.price ? '<p class="el-price">' + esc(p.price) + (p.period ? '<span class="el-price-period">' + esc(p.period) + '</span>' : '') + '</p>' : '')
          + (feats.length ? '<ul class="el-icon-list">' + feats.map(function (f) { return '<li><span class="el-li-icon" aria-hidden="true">✓</span>' + esc(f) + '</li>'; }).join('') + '</ul>' : '')
          + (p.btnText ? '<p class="el-price-btn"><a class="btn el-btn ' + (p.highlight ? 'el-btn-primary' : 'el-btn-blue') + '"' + linkAttrs(p.btnLink) + '>' + esc(p.btnText) + '</a></p>' : '')
          + '</div>';
      }).join('') + '</div>';
    case 'cta':
      return '<div class="el-cta"><h2>' + esc(c.title) + '</h2>' + paras(c.text)
        + '<div class="el-cta-btns">'
        + (c.btnText ? '<a class="btn el-btn el-btn-primary el-btn-lg"' + linkAttrs(c.btnLink) + '>' + esc(c.btnText) + '</a>' : '')
        + (c.btn2Text ? '<a class="btn el-btn el-btn-ghost el-btn-lg"' + linkAttrs(c.btn2Link) + '>' + esc(c.btn2Text) + '</a>' : '')
        + '</div></div>';
    case 'counter': {
      var n = num(c.number);
      return '<div class="el-counter"><span class="el-counter-num" data-count="' + esc(n) + '">'
        + esc(c.prefix || '') + esc(n.toLocaleString('en-US')) + esc(c.suffix || '') + '</span>'
        + (c.label ? '<span class="el-counter-label">' + esc(c.label) + '</span>' : '') + '</div>';
    }
    case 'progress-bar': {
      var pc = Math.min(100, Math.max(0, num(c.percent)));
      return '<div class="el-progress"><div class="el-progress-head"><span>' + esc(c.label) + '</span><span>' + pc + '%</span></div>'
        + '<div class="el-progress-track" role="progressbar" aria-valuenow="' + pc + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(c.label) + '">'
        + '<div class="el-progress-fill" style="width:' + pc + '%' + (safeColor(c.color) ? ';background:' + safeColor(c.color) : '') + '"></div></div></div>';
    }
    case 'star-rating': {
      var v = Math.min(5, Math.max(0, num(c.value)));
      return '<div class="el-rating"><span class="el-stars" role="img" aria-label="Rated ' + v + ' out of 5">'
        + '<span class="el-stars-bg" aria-hidden="true">★★★★★</span>'
        + '<span class="el-stars-fg" style="width:' + (v / 5 * 100) + '%" aria-hidden="true">★★★★★</span></span>'
        + (c.label ? '<span class="el-rating-label">' + esc(c.label) + '</span>' : '') + '</div>';
    }
    case 'testimonial': {
      if (!c.text && !c.name) return '<div class="el-img-placeholder">Add a real testimonial in settings →</div>';
      var photo = mediaSrc(ctx, c) ? imgTag(ctx, { mediaId: c.mediaId, src: c.src, alt: c.name || '' }, 'el-testimonial-photo') : '';
      return '<figure class="el-testimonial"><blockquote>' + paras(c.text) + '</blockquote><figcaption>' + photo
        + '<span><b>' + esc(c.name) + '</b>' + (c.role ? '<small>' + esc(c.role) + '</small>' : '') + '</span></figcaption></figure>';
    }
  }
  return '<div class="el-text">' + esc(stripTags(JSON.stringify(c))) + '</div>';
}

/* ---------- state -> public HTML ---------- */
function pruneS(s) { var o = {}; Object.keys(s || {}).forEach(function (k) { if (s[k] !== '' && s[k] !== false && s[k] != null) o[k] = s[k]; }); return o; }
function renderWidget(w, ctx) {
  return '<div class="el-widget el-w-' + esc(w.type) + extraClasses(w.s) + '"' + idAttr(w.s)
    + ' data-el="widget" data-el-type="' + esc(w.type) + '" data-el-settings="'
    + b64enc({ type: w.type, c: w.c, s: pruneS(w.s) }) + '"' + styleAttr(w.s) + '>'
    + renderInner(w, ctx) + '</div>';
}
function renderColumn(col, ctx) {
  return '<div class="el-column' + extraClasses(col.s) + '"' + idAttr(col.s)
    + ' data-el="column" data-el-settings="' + b64enc({ width: col.width, s: pruneS(col.s) }) + '"' + styleAttr(col.s) + '>'
    + arr(col.widgets).map(function (w) { return renderWidget(w, ctx); }).join('') + '</div>';
}
function renderSection(sec, ctx) {
  var cols = arr(sec.columns).length ? sec.columns : [newColumn(100)];
  var tpl = cols.map(function (col) { return 'minmax(0,' + Math.max(5, num(col.width, 100)) + 'fr)'; }).join(' ');
  return '<section class="el-section' + extraClasses(sec.s) + '"' + idAttr(sec.s)
    + ' data-el="section" data-el-builder="1" data-el-settings="' + b64enc({ gap: sec.gap, s: pruneS(sec.s) }) + '"' + styleAttr(sec.s) + '>'
    + '<div class="wrap el-columns" style="display:grid;grid-template-columns:' + tpl + ';gap:' + Math.max(0, num(sec.gap, 24)) + 'px">'
    + cols.map(function (col) { return renderColumn(col, ctx); }).join('')
    + '</div></section>';
}
function stateToHtml(state, ctx) {
  ctx = ctx || {};
  return arr(state && state.sections).map(function (sec) { return renderSection(sec, ctx); }).join('\n');
}
function normalizeState(st) {
  if (!st || !arr(st.sections).length) return { sections: [sectionWith(1, [[newWidget('heading'), newWidget('text')]])] };
  st.sections = st.sections.map(function (sec) {
    var s = newSection(null, sec.s, sec.gap);
    s.id = sec.id || s.id;
    s.columns = (arr(sec.columns).length ? sec.columns : [{}]).map(function (col) {
      var co = newColumn(col.width || 100, null, col.s);
      co.id = col.id || co.id;
      co.widgets = arr(col.widgets).map(function (w) {
        var nw = newWidget(W[w.type] ? w.type : 'html', w.c, w.s);
        nw.id = w.id || nw.id;
        return nw;
      });
      return co;
    });
    return s;
  });
  return st;
}

/* ---------- existing HTML -> builder state (no content loss) ---------- */
function widgetFromNode(node) {
  if (node.nodeType === 3) {
    var tx = node.textContent.trim();
    return tx ? newWidget('text', { html: '<p>' + esc(tx) + '</p>' }) : null;
  }
  if (node.nodeType !== 1) return null;
  var tag = node.tagName.toLowerCase(), cls = node.className && node.className.baseVal !== undefined ? '' : String(node.className || '');
  if (/^h[1-6]$/.test(tag)) {
    var rich = /<[a-z]/i.test(node.innerHTML);
    return newWidget('heading', { text: rich ? node.innerHTML : node.textContent.trim(), level: tag, rich: rich || undefined });
  }
  if (tag === 'img') return newWidget('image', { src: node.getAttribute('src') || '', alt: node.getAttribute('alt') || '', title: node.getAttribute('title') || '' });
  if (tag === 'figure') {
    var img = node.querySelector('img'), cap = node.querySelector('figcaption');
    if (img) return newWidget('image', { src: img.getAttribute('src') || '', alt: img.getAttribute('alt') || '', title: img.getAttribute('title') || '', caption: cap ? cap.textContent.trim() : '' });
    return newWidget('html', { code: node.outerHTML });
  }
  if (tag === 'a' && /(^|\s)(btn|button|el-btn)(\s|$)/.test(cls)) {
    return newWidget('button', { text: node.textContent.trim(), link: node.getAttribute('href') || '#',
      style: /blue/.test(cls) ? 'blue' : /ghost/.test(cls) ? 'ghost' : 'primary',
      nofollow: /nofollow/.test(node.getAttribute('rel') || ''), newTab: node.getAttribute('target') === '_blank' });
  }
  if (tag === 'a' && node.children.length === 1 && node.children[0].tagName === 'IMG') {
    var im = node.children[0];
    return newWidget('image', { src: im.getAttribute('src') || '', alt: im.getAttribute('alt') || '', link: node.getAttribute('href') || '' });
  }
  if (tag === 'hr') return newWidget('divider');
  if (tag === 'ul' || tag === 'ol') {
    var lis = Array.prototype.slice.call(node.children).filter(function (x) { return x.tagName === 'LI'; });
    var simple = lis.length && lis.every(function (li) {
      return !li.querySelector('ul,ol,img,table,div,p') && li.textContent.trim();
    });
    if (simple) return newWidget('icon-list', { items: lis.map(function (li) {
      var a = li.querySelector('a');
      return { text: li.textContent.trim(), link: a ? (a.getAttribute('href') || '') : '' };
    }) });
    return newWidget('text', { html: node.outerHTML });
  }
  if (tag === 'details') {
    var sum = node.querySelector('summary');
    var body = node.cloneNode(true), s2 = body.querySelector('summary');
    if (s2) s2.remove();
    return newWidget('toggle', { title: sum ? sum.textContent.trim() : 'Details', content: body.textContent.trim(), open: node.hasAttribute('open') });
  }
  if (tag === 'iframe') {
    var src = node.getAttribute('src') || '';
    if (/youtube|vimeo/.test(src)) return newWidget('video', { url: src, title: node.getAttribute('title') || 'Video' });
    if (/google\.[a-z.]+\/maps/.test(src)) return newWidget('maps', { query: src, title: node.getAttribute('title') || 'Map' });
    return newWidget('html', { code: node.outerHTML });
  }
  if (tag === 'p' || tag === 'blockquote' || tag === 'div' || tag === 'span' || tag === 'section' || tag === 'article') {
    if (!node.textContent.trim() && !node.querySelector('img,iframe')) return null;
    /* a lone button/image inside a wrapper keeps its widget type */
    var kids = Array.prototype.slice.call(node.children);
    if (kids.length === 1 && !node.textContent.replace(kids[0].textContent, '').trim()) {
      var inner = widgetFromNode(kids[0]);
      if (inner && inner.type !== 'text') return inner;
    }
    return newWidget('text', { html: node.outerHTML });
  }
  return newWidget('html', { code: node.outerHTML }); /* table, form, pre, … preserved verbatim */
}
function parseBuilderSection(secEl) {
  var meta = b64dec(secEl.getAttribute('data-el-settings')) || {};
  var sec = newSection(null, meta.s, meta.gap);
  var colEls = secEl.querySelectorAll(':scope > .el-columns > .el-column, :scope > .el-column');
  if (!colEls.length) colEls = secEl.querySelectorAll('.el-column');
  sec.columns = Array.prototype.slice.call(colEls).map(function (colEl) {
    var cm = b64dec(colEl.getAttribute('data-el-settings')) || {};
    var col = newColumn(cm.width || 100, null, cm.s);
    col.widgets = Array.prototype.slice.call(colEl.querySelectorAll(':scope > .el-widget')).map(function (wEl) {
      var wm = b64dec(wEl.getAttribute('data-el-settings'));
      if (wm && W[wm.type]) return newWidget(wm.type, wm.c, wm.s);
      /* settings lost: fall back to inner content so nothing disappears */
      var first = wEl.children[0];
      return (first && widgetFromNode(first)) || newWidget('html', { code: wEl.innerHTML });
    }).filter(Boolean);
    return col;
  });
  if (!sec.columns.length) sec.columns = [newColumn(100)];
  return sec;
}
function parseHtml(html) {
  html = String(html || '').trim();
  if (!html) return { sections: [sectionWith(1, [[newWidget('heading'), newWidget('text')]])] };
  var doc = new DOMParser().parseFromString(html, 'text/html');
  var body = doc.body, sections = [], pending = [];
  function flush() {
    if (pending.length) { sections.push(sectionWith(1, [pending])); pending = []; }
  }
  Array.prototype.slice.call(body.childNodes).forEach(function (node) {
    if (node.nodeType === 1 && (node.getAttribute('data-el') === 'section' || node.hasAttribute('data-el-builder'))) {
      flush(); sections.push(parseBuilderSection(node)); return;
    }
    if (node.nodeType === 1 && /^(section|article|div)$/.test(node.tagName.toLowerCase())
        && node.children.length > 1 && node.querySelector(':scope > h1,:scope > h2,:scope > h3,:scope > p,:scope > ul,:scope > figure,:scope > img')) {
      /* container with block children -> its own section, children become widgets */
      flush();
      var ws = Array.prototype.slice.call(node.childNodes).map(widgetFromNode).filter(Boolean);
      if (ws.length) sections.push(sectionWith(1, [ws]));
      return;
    }
    var w = widgetFromNode(node);
    if (w) pending.push(w);
  });
  flush();
  return normalizeState({ sections: sections.length ? sections : [sectionWith(1, [[]])] });
}

/* ---------- built-in starter templates (generic copy only) ---------- */
function builtinTemplates(lang) {
  var bn = lang === 'bn';
  function T(en, b) { return bn ? b : en; }
  function hero() {
    var sec = sectionWith(1, [[
      newWidget('heading', { text: T('Grow your practice with Google + AI search', 'Google + AI সার্চে আপনার প্র্যাকটিস বাড়ান'), level: 'h1' }),
      newWidget('text', { html: '<p>' + esc(T('We help doctors, clinics and local businesses get found by the right people — with Local SEO, Google Business Profile and search strategy done properly.', 'আমরা ডাক্তার, ক্লিনিক ও লোকাল ব্যবসাকে সঠিক মানুষের কাছে পৌঁছাতে সাহায্য করি — Local SEO, Google Business Profile ও সঠিক সার্চ স্ট্র্যাটেজির মাধ্যমে।')) + '</p>' }),
      newWidget('button', { text: T('Get a free search audit', 'ফ্রি সার্চ অডিট নিন'), link: '#audit', style: 'primary', size: 'lg', align: 'center' })
    ]]);
    sec.s = Object.assign(sec.s, { bgFrom: '#071a33', bgTo: '#0d4d9e', color: '#ffffff', align: 'center', pad: '72px 0' });
    sec.columns[0].widgets[0].s.color = '#ffffff';
    return sec;
  }
  function services() {
    var items = [
      ['search', T('Local SEO', 'Local SEO'), T('Rank in Google Maps and local results where your patients and customers actually search.', 'Google Maps ও লোকাল রেজাল্টে র‍্যাংক করুন — যেখানে আপনার রোগী ও কাস্টমার খোঁজেন।')],
      ['pin', T('Google Business Profile', 'Google Business Profile'), T('A complete, trusted profile with the right categories, photos and services.', 'সঠিক ক্যাটাগরি, ছবি ও সার্ভিসসহ সম্পূর্ণ ও বিশ্বস্ত প্রোফাইল।')],
      ['chart', T('AEO / GEO for AI search', 'AI সার্চের জন্য AEO / GEO'), T('Content structured so AI answers and Google both understand and cite you.', 'কনটেন্ট এমনভাবে সাজানো যাতে AI উত্তর ও Google দুটোই আপনাকে বোঝে ও উল্লেখ করে।')]
    ];
    return { sections: [
      sectionWith(1, [[newWidget('heading', { text: T('What we do', 'আমরা যা করি'), level: 'h2' })]]),
      sectionWith(3, items.map(function (it) { return [newWidget('icon-box', { icon: it[0], title: it[1], text: it[2] })]; }))
    ] };
  }
  function pricing() {
    return { sections: [sectionWith(1, [[
      newWidget('heading', { text: T('Simple monthly plans', 'সহজ মাসিক প্যাকেজ'), level: 'h2' }),
      newWidget('text', { html: '<p>' + esc(T('Edit the plan names, prices and features below. Start with a free search audit — no ranking is ever guaranteed.', 'নিচের প্ল্যানের নাম, মূল্য ও ফিচার সম্পাদনা করুন। ফ্রি সার্চ অডিট দিয়ে শুরু করুন — র‍্যাংকিংয়ের গ্যারান্টি কখনো দেওয়া হয় না।')) + '</p>' }),
      newWidget('pricing-table', { plans: [
        { name: T('Starter', 'স্টার্টার'), price: '', period: T('/month', '/মাস'), features: T('Google Business Profile setup\nOn-page SEO basics\nMonthly report', 'Google Business Profile সেটআপ\nOn-page SEO বেসিক\nমাসিক রিপোর্ট'), btnText: T('Start with free audit', 'ফ্রি অডিট দিয়ে শুরু'), btnLink: '#audit', highlight: false },
        { name: T('Growth', 'গ্রোথ'), price: '', period: T('/month', '/মাস'), features: T('Everything in Starter\nLocal SEO + content\nReview strategy', 'স্টার্টারের সবকিছু\nLocal SEO + কনটেন্ট\nরিভিউ স্ট্র্যাটেজি'), btnText: T('Start with free audit', 'ফ্রি অডিট দিয়ে শুরু'), btnLink: '#audit', highlight: true },
        { name: T('Dominate', 'ডমিনেট'), price: '', period: T('/month', '/মাস'), features: T('Everything in Growth\nAEO / GEO for AI search\nPriority support', 'গ্রোথের সবকিছু\nAI সার্চের জন্য AEO / GEO\nপ্রায়োরিটি সাপোর্ট'), btnText: T('Start with free audit', 'ফ্রি অডিট দিয়ে শুরু'), btnLink: '#audit', highlight: false }
      ] })
    ]])] };
  }
  function faq() {
    return { sections: [sectionWith(1, [[
      newWidget('heading', { text: T('Frequently asked questions', 'সাধারণ প্রশ্ন'), level: 'h2' }),
      newWidget('accordion', { faqSchema: true, items: [
        { q: T('How long does SEO take to show results?', 'SEO-তে ফল পেতে কতদিন লাগে?'), a: T('It depends on your market and competition. Most local campaigns see movement in a few months; no honest provider can guarantee a ranking or a date.', 'এটি আপনার মার্কেট ও প্রতিযোগিতার উপর নির্ভর করে। বেশিরভাগ লোকাল ক্যাম্পেইনে কয়েক মাসে অগ্রগতি দেখা যায়; কোনো সৎ প্রোভাইডার র‍্যাংকিং বা তারিখের গ্যারান্টি দিতে পারে না।') },
        { q: T('Do you guarantee first position on Google?', 'আপনারা কি Google-এ প্রথম পজিশনের গ্যারান্টি দেন?'), a: T('No. Anyone who guarantees that is not being honest. We do the work properly and report progress transparently.', 'না। যারা এমন গ্যারান্টি দেয় তারা সৎ নয়। আমরা সঠিকভাবে কাজ করি ও স্বচ্ছভাবে অগ্রগতি জানাই।') },
        { q: T('How do we start?', 'কীভাবে শুরু করব?'), a: T('Request the free search audit. We review your website and Google profile, then explain exactly what we would do.', 'ফ্রি সার্চ অডিটের অনুরোধ করুন। আমরা আপনার ওয়েবসাইট ও Google প্রোফাইল দেখে ঠিক কী করব তা বুঝিয়ে দেব।') }
      ] })
    ]])] };
  }
  function cta() {
    var sec = sectionWith(1, [[newWidget('cta', {
      title: T('Not showing up on Google?', 'Google-এ খুঁজে পাওয়া যাচ্ছে না?'),
      text: T('Get a free search audit and see exactly what is holding your visibility back.', 'ফ্রি সার্চ অডিট নিন এবং দেখুন ঠিক কী আপনার ভিজিবিলিটি আটকে রেখেছে।'),
      btnText: T('Get my free audit', 'আমার ফ্রি অডিট নিন'), btnLink: '#audit',
      btn2Text: T('Chat on WhatsApp', 'WhatsApp-এ চ্যাট করুন'), btn2Link: 'https://wa.me/8801939413702'
    })]]);
    sec.s = Object.assign(sec.s, { bg: '#f5f9ff', pad: '48px 0' });
    return { sections: [sec] };
  }
  function doctorListing() {
    return { sections: [
      sectionWith(1, [[
        newWidget('heading', { text: T('List your doctor profile', 'আপনার ডাক্তার প্রোফাইল লিস্ট করুন'), level: 'h2' }),
        newWidget('text', { html: '<p>' + esc(T('Patients search Google before they choose a doctor. A listed profile with your chamber, services and Google location helps them find and trust you.', 'রোগীরা ডাক্তার বেছে নেওয়ার আগে Google-এ খোঁজেন। চেম্বার, সার্ভিস ও Google লোকেশনসহ লিস্টেড প্রোফাইল তাদের আপনাকে খুঁজে পেতে ও বিশ্বাস করতে সাহায্য করে।')) + '</p>' }),
        newWidget('pricing-table', { plans: [
          { name: T('First month', 'প্রথম মাস'), price: T('Free', 'ফ্রি'), period: '', features: T('Full doctor profile\nDofollow link to your website\nSocial + Google location links', 'সম্পূর্ণ ডাক্তার প্রোফাইল\nআপনার ওয়েবসাইটে dofollow লিংক\nসোশ্যাল + Google লোকেশন লিংক'), btnText: T('List my profile', 'আমার প্রোফাইল লিস্ট করুন'), btnLink: '/doctor-listing', highlight: false },
          { name: T('Yearly renewal', 'বার্ষিক রিনিউয়াল'), price: '৳299', period: T('/year', '/বছর'), features: T('Profile stays live all year\nApproval within 24 hours\nRenew easily via WhatsApp', 'সারা বছর প্রোফাইল লাইভ\n২৪ ঘণ্টার মধ্যে অনুমোদন\nWhatsApp-এ সহজ রিনিউয়াল'), btnText: T('List my profile', 'আমার প্রোফাইল লিস্ট করুন'), btnLink: '/doctor-listing', highlight: true },
          { name: T('Lifetime', 'লাইফটাইম'), price: '৳599', period: T('one-time', 'এককালীন'), features: T('Profile live for lifetime\nNo renewal needed\nApproval within 24 hours', 'লাইফটাইম প্রোফাইল লাইভ\nরিনিউয়াল লাগবে না\n২৪ ঘণ্টার মধ্যে অনুমোদন'), btnText: T('List my profile', 'আমার প্রোফাইল লিস্ট করুন'), btnLink: '/doctor-listing', highlight: false }
        ] })
      ]]),
      sectionWith(1, [[newWidget('doctors-list', { heading: T('Listed doctors', 'লিস্টেড ডাক্তার') })]])
    ] };
  }
  return [
    { id: 'builtin-hero', name: T('Hero', 'হিরো'), builtin: true, state: { sections: [hero()] } },
    { id: 'builtin-services', name: T('Services (3 columns)', 'সার্ভিস (৩ কলাম)'), builtin: true, state: services() },
    { id: 'builtin-pricing', name: T('Pricing', 'প্রাইসিং'), builtin: true, state: pricing() },
    { id: 'builtin-faq', name: 'FAQ', builtin: true, state: faq() },
    { id: 'builtin-cta', name: T('Call to Action', 'কল টু অ্যাকশন'), builtin: true, state: cta() },
    { id: 'builtin-doctor', name: T('Doctor Listing', 'ডাক্তার লিস্টিং'), builtin: true, state: doctorListing() }
  ];
}

/* ---------- builder UI ---------- */
var clipboard = null;
try { clipboard = JSON.parse(localStorage.getItem('elb-clipboard') || 'null'); } catch (e) {}
