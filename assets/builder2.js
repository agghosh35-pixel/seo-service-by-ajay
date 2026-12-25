/* Elementor builder part 2/2 (builder UI) */
function openElementorBuilder(opts) {
  opts = opts || {};
  var old = document.querySelector('.elb-overlay');
  if (old) old.remove();
  var lang = opts.lang === 'bn' ? 'bn' : 'en';
  var ctx = { mediaUrl: opts.mediaUrl, canvas: true };
  var state = parseHtml(opts.html || '');
  var sel = null; /* {kind, si, ci, wi} */
  var device = 'desktop', preview = false, tab = 'content', dirty = false;
  var undoStack = [], redoStack = [], histTimer = null;
  var featured = (opts.featuredImage && opts.featuredImage.url) ? opts.featuredImage : null;

  var overlay = document.createElement('div');
  overlay.className = 'elb-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Visual page builder');
  overlay.innerHTML =
    '<div class="elb-top">'
    + '<div class="elb-top-left"><b class="elb-logo">▦ Builder</b><span class="elb-title">' + esc(opts.title || 'Edit page') + '</span>'
    + '<span class="elb-dirty" hidden>● unsaved</span></div>'
    + '<div class="elb-top-mid" role="group" aria-label="Device">'
    + ['desktop', 'tablet', 'mobile'].map(function (d) {
        return '<button type="button" class="elb-tbtn elb-device' + (d === device ? ' on' : '') + '" data-device="' + d + '" title="' + d + '">'
          + (d === 'desktop' ? '🖥' : d === 'tablet' ? '▭' : '▯') + ' ' + d + '</button>';
      }).join('')
    + '</div>'
    + '<div class="elb-top-right">'
    + '<button type="button" class="elb-tbtn" data-top="undo" title="Undo (Ctrl+Z)">↩ Undo</button>'
    + '<button type="button" class="elb-tbtn" data-top="redo" title="Redo (Ctrl+Y)">↪ Redo</button>'
    + '<button type="button" class="elb-tbtn" data-top="templates">▤ Templates</button>'
    + '<button type="button" class="elb-tbtn" data-top="preview" title="Toggle preview (hide panels)">◉ Preview</button>'
    + '<button type="button" class="elb-tbtn elb-close" data-top="close">✕ Close</button>'
    + '<button type="button" class="elb-tbtn elb-apply" data-top="apply" title="Apply & close (Ctrl+S)">✓ Apply &amp; Close</button>'
    + '</div></div>'
    + '<div class="elb-main">'
    + '<aside class="elb-left"><div class="elb-left-head"><b>Widgets</b>'
    + '<input type="search" class="elb-search" placeholder="Search widgets…" aria-label="Search widgets">'
    + '<p class="elb-hint">Click or drag a widget into a column.</p></div>'
    + '<div class="elb-palette"></div></aside>'
    + '<div class="elb-canvas-scroll"><div class="elb-canvas-frame elb-device-desktop"><div class="elb-canvas"></div></div></div>'
    + '<aside class="elb-right"><div class="elb-settings"></div></aside>'
    + '</div><div class="elb-modal-root"></div>';
  document.body.appendChild(overlay);
  var prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  var $ = function (s, r) { return (r || overlay).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || overlay).querySelectorAll(s)); };

  /* ----- history ----- */
  function snapshot() { return JSON.stringify(state); }
  function pushHistory() {
    undoStack.push(snapshot());
    if (undoStack.length > 80) undoStack.shift();
    redoStack = []; dirty = true; syncTop();
  }
  function pushHistoryDebounced() {
    dirty = true; syncTop();
    clearTimeout(histTimer);
    histTimer = setTimeout(function () { /* snapshot taken before burst via pendingSnap */ }, 600);
  }
  var pendingSnap = null;
  function beginEdit() { if (pendingSnap === null) pendingSnap = snapshot(); }
  function commitEdit() {
    if (pendingSnap !== null && pendingSnap !== snapshot()) {
      undoStack.push(pendingSnap); if (undoStack.length > 80) undoStack.shift();
      redoStack = [];
    }
    pendingSnap = null; dirty = true; syncTop();
  }
  function undo() {
    commitEdit();
    if (!undoStack.length) return;
    redoStack.push(snapshot());
    state = normalizeState(JSON.parse(undoStack.pop()));
    sel = null; renderAll();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(snapshot());
    state = normalizeState(JSON.parse(redoStack.pop()));
    sel = null; renderAll();
  }
  function syncTop() {
    var d = $('.elb-dirty'); if (d) d.hidden = !dirty;
    var u = $('[data-top="undo"]'), r = $('[data-top="redo"]');
    if (u) u.disabled = !undoStack.length && pendingSnap === null;
    if (r) r.disabled = !redoStack.length;
    $$('.elb-device').forEach(function (b) { b.classList.toggle('on', b.dataset.device === device); });
    var p = $('[data-top="preview"]'); if (p) p.classList.toggle('on', preview);
  }

  /* ----- selection helpers ----- */
  function getSection(si) { return state.sections[si]; }
  function getColumn(si, ci) { var s = getSection(si); return s && s.columns[ci]; }
  function getWidget(si, ci, wi) { var c = getColumn(si, ci); return c && c.widgets[wi]; }
  function selNode() {
    if (!sel) return null;
    if (sel.kind === 'section') return getSection(sel.si);
    if (sel.kind === 'column') return getColumn(sel.si, sel.ci);
    return getWidget(sel.si, sel.ci, sel.wi);
  }
  function targetColumn() {
    if (sel) {
      var c = getColumn(sel.si, sel.kind === 'section' ? 0 : sel.ci);
      if (c) return { si: sel.si, ci: sel.kind === 'section' ? 0 : sel.ci };
    }
    var si = state.sections.length - 1;
    return { si: si, ci: state.sections[si].columns.length - 1 };
  }
  function freshIds(node) {
    node.id = uid(node.type ? 'w' : 'x');
    arr(node.columns).forEach(function (c) { c.id = uid('c'); arr(c.widgets).forEach(function (w) { w.id = uid('w'); }); });
    arr(node.widgets).forEach(function (w) { w.id = uid('w'); });
    return node;
  }

  /* ----- palette ----- */
  function renderPalette(filter) {
    filter = String(filter || '').toLowerCase();
    var html = '';
    if (featured && (!filter || 'featured image'.indexOf(filter) >= 0)) {
      html += '<div class="elb-cat">Page</div><div class="elb-pal-grid">'
        + '<button type="button" class="elb-pal elb-pal-featured" draggable="true" data-pal="__featured" title="Insert the featured image">'
        + '<span class="elb-pal-icon"><img src="' + esc(safeUrl(featured.url)) + '" alt=""></span><span>Featured Image</span></button></div>';
    }
    CATS.forEach(function (cat) {
      var types = Object.keys(W).filter(function (t) {
        return W[t].cat === cat && (!filter || W[t].label.toLowerCase().indexOf(filter) >= 0 || t.indexOf(filter) >= 0);
      });
      if (!types.length) return;
      html += '<div class="elb-cat">' + esc(cat) + '</div><div class="elb-pal-grid">'
        + types.map(function (t) {
            return '<button type="button" class="elb-pal" draggable="true" data-pal="' + esc(t) + '" title="Add ' + esc(W[t].label) + '">'
              + '<span class="elb-pal-icon" aria-hidden="true">' + esc(W[t].icon) + '</span><span>' + esc(W[t].label) + '</span></button>';
          }).join('') + '</div>';
    });
    $('.elb-palette').innerHTML = html || '<p class="elb-hint">No widgets match.</p>';
  }

  /* ----- canvas ----- */
  function toolbar(kind, si, ci, wi, label) {
    var at = ' data-kind="' + kind + '" data-si="' + si + '" data-ci="' + (ci == null ? '' : ci) + '" data-wi="' + (wi == null ? '' : wi) + '"';
    return '<div class="elb-bar elb-bar-' + kind + '"' + at + '>'
      + '<span class="elb-grip" draggable="true" title="Drag to reorder" aria-label="Drag ' + esc(label) + '">⠿</span>'
      + '<span class="elb-bar-label">' + esc(label) + '</span>'
      + '<button type="button" data-act="up" title="Move up">↑</button>'
      + '<button type="button" data-act="down" title="Move down">↓</button>'
      + '<button type="button" data-act="dup" title="Duplicate (Ctrl+D)">⧉</button>'
      + (kind === 'widget' ? '<button type="button" data-act="copy" title="Copy widget">⎘</button>' : '')
      + (kind === 'section' ? '<button type="button" data-act="addsec" title="Add section below">＋§</button>' : '')
      + '<button type="button" data-act="del" title="Delete">🗑</button></div>';
  }
  function isSel(kind, si, ci, wi) {
    return sel && sel.kind === kind && sel.si === si && (kind === 'section' || sel.ci === ci) && (kind !== 'widget' || sel.wi === wi);
  }
  function renderCanvas() {
    var html = state.sections.map(function (sec, si) {
      var cols = sec.columns.map(function (col, ci) {
        var ws = col.widgets.map(function (w, wi) {
          return '<div class="elb-widgetwrap' + (isSel('widget', si, ci, wi) ? ' elb-selected' : '') + '" data-si="' + si + '" data-ci="' + ci + '" data-wi="' + wi + '">'
            + toolbar('widget', si, ci, wi, W[w.type] ? W[w.type].label : w.type)
            + '<div class="el-widget el-w-' + esc(w.type) + extraClasses(w.s) + '"' + styleAttr(w.s) + '>' + renderInner(w, ctx) + '</div></div>';
        }).join('');
        return '<div class="elb-colwrap' + (isSel('column', si, ci) ? ' elb-selected' : '') + '" data-si="' + si + '" data-ci="' + ci + '">'
          + toolbar('column', si, ci, null, 'Column ' + Math.round(col.width) + '%')
          + '<div class="el-column' + extraClasses(col.s) + '"' + styleAttr(col.s) + '>' + ws
          + '<button type="button" class="elb-add-widget" data-si="' + si + '" data-ci="' + ci + '">＋ Add widget here</button>'
          + '</div></div>';
      }).join('');
      var tpl = sec.columns.map(function (c) { return 'minmax(0,' + Math.max(5, num(c.width, 100)) + 'fr)'; }).join(' ');
      return '<div class="elb-secwrap' + (isSel('section', si) ? ' elb-selected' : '') + '" data-si="' + si + '">'
        + toolbar('section', si, null, null, 'Section')
        + '<section class="el-section' + extraClasses(sec.s) + '"' + styleAttr(sec.s) + '>'
        + '<div class="wrap el-columns" style="display:grid;grid-template-columns:' + tpl + ';gap:' + Math.max(0, num(sec.gap, 24)) + 'px">'
        + cols + '</div></section></div>';
    }).join('');
    html += '<div class="elb-add-section"><span>＋ Add section:</span>'
      + [1, 2, 3, 4].map(function (n) { return '<button type="button" data-addsec="' + n + '">' + n + ' column' + (n > 1 ? 's' : '') + '</button>'; }).join('')
      + '</div>';
    $('.elb-canvas').innerHTML = html;
    var frame = $('.elb-canvas-frame');
    frame.className = 'elb-canvas-frame elb-device-' + device;
    overlay.classList.toggle('elb-preview', preview);
  }

  /* ----- settings panel ----- */
  function fieldHtml(f, val, path) {
    var k = f[0], label = f[1], type = f[2], extra = f[3];
    var at = ' data-path="' + esc(path) + '" data-k="' + esc(k) + '"';
    if (type === 'note') return '<p class="elb-note">' + esc(extra || '') + '</p>';
    if (type === 'check') return '<label class="elb-check"><input type="checkbox"' + at + (val ? ' checked' : '') + '> ' + esc(label) + '</label>';
    var inner = '';
    if (type === 'textarea') inner = '<textarea rows="4"' + at + '>' + esc(val || '') + '</textarea>';
    else if (type === 'number') inner = '<input type="number" step="any"' + at + ' value="' + esc(val == null ? '' : val) + '">';
    else if (type === 'select') inner = '<select' + at + '>' + arr(extra).map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(val == null ? '' : val) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
    else if (type === 'color') inner = '<span class="elb-color"><input type="color"' + at + ' value="' + esc(/^#[0-9a-f]{6}$/i.test(val || '') ? val : '#0b63ce') + '">'
      + '<input type="text"' + at + ' data-color-text="1" value="' + esc(val || '') + '" placeholder="#0b63ce / transparent"></span>';
    else if (type === 'rich') inner = richHtml(val, path, k);
    else if (type === 'media') inner = mediaFieldHtml(val, path, k);
    else if (type === 'images') inner = imagesFieldHtml(val, path, k);
    else if (type === 'rep') inner = repHtml(f, val, path);
    else inner = '<input type="' + (type === 'url' ? 'url' : 'text') + '"' + at + ' value="' + esc(val || '') + '">';
    return '<label class="elb-field"><span>' + esc(label) + '</span>' + inner + '</label>';
  }
  function richHtml(val, path, k) {
    var btn = function (cmd, label, title) { return '<button type="button" data-rich="' + cmd + '" title="' + title + '">' + label + '</button>'; };
    return '<div class="elb-rich" data-path="' + esc(path) + '" data-k="' + esc(k) + '">'
      + '<div class="elb-rich-bar">'
      + btn('bold', '<b>B</b>', 'Bold') + btn('italic', '<i>I</i>', 'Italic') + btn('underline', '<u>U</u>', 'Underline')
      + btn('strikeThrough', '<s>S</s>', 'Strikethrough')
      + btn('link', '🔗', 'Insert link') + btn('unlink', '⛓✕', 'Remove link')
      + '<label class="elb-rich-nf" title="Add rel=nofollow to inserted links"><input type="checkbox" class="elb-nofollow"> nofollow</label>'
      + btn('insertUnorderedList', '•≡', 'Bulleted list') + btn('insertOrderedList', '1≡', 'Numbered list')
      + btn('quote', '❝', 'Blockquote')
      + btn('justifyLeft', '⇤', 'Align left') + btn('justifyCenter', '↔', 'Align center') + btn('justifyRight', '⇥', 'Align right')
      + '<input type="color" class="elb-rich-color" value="#0b63ce" title="Text color">'
      + '<select class="elb-rich-size" title="Font size"><option value="">Size</option>'
      + [['2', 'Small'], ['3', 'Normal'], ['4', 'Large'], ['5', 'XL'], ['6', 'XXL']].map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('')
      + '</select>' + btn('removeFormat', '⌫', 'Clear formatting')
      + '</div><div class="elb-rich-edit" contenteditable="true">' + String(val || '') + '</div></div>';
  }
  function thumbOf(item) {
    var src = safeUrl(mediaSrc(ctx, item));
    return src ? '<img src="' + esc(src) + '" alt="">' : '<span class="elb-thumb-empty">No image</span>';
  }
  function mediaFieldHtml(val, path, k) {
    var node = selNode(), c = node && node.c ? node.c : {};
    var item = { mediaId: val, src: c.src };
    return '<div class="elb-media-field" data-path="' + esc(path) + '" data-k="' + esc(k) + '">'
      + '<div class="elb-thumb">' + thumbOf(item) + '</div>'
      + '<div class="elb-media-btns"><button type="button" data-media-pick="1">Choose / upload…</button>'
      + (arr(opts.media).length && opts.pickMedia ? '<button type="button" data-media-library="1">Library</button>' : '')
      + '<button type="button" data-media-clear="1">Clear</button></div></div>';
  }
  function imagesFieldHtml(val, path, k) {
    var items = arr(val);
    return '<div class="elb-images-field" data-path="' + esc(path) + '" data-k="' + esc(k) + '">'
      + items.map(function (im, i) {
          return '<div class="elb-image-row" data-i="' + i + '"><div class="elb-thumb sm">' + thumbOf(im) + '</div>'
            + '<div class="elb-image-meta"><input type="text" data-img-k="alt" value="' + esc(im.alt || '') + '" placeholder="Alt text">'
            + '<input type="text" data-img-k="caption" value="' + esc(im.caption || '') + '" placeholder="Caption">'
            + '<div class="elb-row-btns"><button type="button" data-img-act="up">↑</button><button type="button" data-img-act="down">↓</button>'
            + '<button type="button" data-img-act="del">🗑</button></div></div></div>';
        }).join('')
      + '<button type="button" class="elb-wide-btn" data-images-add="1">＋ Add images…</button></div>';
  }
  function repHtml(f, val, path) {
    var k = f[0], spec = f[3] || {};
    return '<div class="elb-rep" data-path="' + esc(path) + '" data-k="' + esc(k) + '">'
      + arr(val).map(function (item, i) {
          return '<div class="elb-rep-item" data-i="' + i + '"><div class="elb-rep-head"><b>#' + (i + 1) + '</b>'
            + '<span><button type="button" data-rep-act="up">↑</button><button type="button" data-rep-act="down">↓</button>'
            + '<button type="button" data-rep-act="dup">⧉</button><button type="button" data-rep-act="del">🗑</button></span></div>'
            + arr(spec.sub).map(function (sf) { return fieldHtml(sf, item[sf[0]], path + '.' + k + '.' + i); }).join('')
            + '</div>';
        }).join('')
      + '<button type="button" class="elb-wide-btn" data-rep-add="1">＋ Add item</button></div>';
  }
  function styleFields(s) {
    var F = [
      ['bg', 'Background color', 'color'], ['bgFrom', 'Gradient from', 'color'], ['bgTo', 'Gradient to', 'color'],
      ['bgImg', 'Background image URL', 'url'],
      ['pad', 'Padding (e.g. 40px 0)', 'text'], ['mar', 'Margin (e.g. 0 0 20px)', 'text'],
      ['align', 'Text alignment', 'select', ALIGN], ['color', 'Text color', 'color'],
      ['fs', 'Font size px', 'number'],
      ['fw', 'Font weight', 'select', [['', 'Default'], ['400', '400'], ['600', '600'], ['700', '700'], ['800', '800'], ['900', '900']]],
      ['radius', 'Border radius px', 'number'],
      ['shadow', 'Shadow', 'select', [['', 'None'], ['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']]]
    ];
    return F.map(function (f) { return fieldHtml(f, s[f[0]], 's'); }).join('')
      + (featured ? '<button type="button" class="elb-wide-btn" data-featured-bg="1">Use featured image as background</button>' : '');
  }
  function advancedFields(s) {
    var F = [
      ['anim', 'Entrance animation', 'select', [['', 'None'], ['fade', 'Fade in'], ['slide', 'Slide up'], ['zoom', 'Zoom in']]],
      ['hideMobile', 'Hide on mobile', 'check'], ['hideTablet', 'Hide on tablet', 'check'], ['hideDesktop', 'Hide on desktop', 'check'],
      ['cls', 'Custom CSS class(es)', 'text'], ['cid', 'Custom ID (anchor)', 'text'], ['z', 'z-index', 'number']
    ];
    return F.map(function (f) { return fieldHtml(f, s[f[0]], 's'); }).join('');
  }
  function renderSettings() {
    var box = $('.elb-settings'), node = selNode();
    if (!node) {
      box.innerHTML = '<div class="elb-set-head"><b>Page</b></div><div class="elb-set-body">'
        + '<p class="elb-hint">Click a section, column or widget in the canvas to edit it. '
        + 'Drag the ⠿ handle to reorder. Ctrl+S applies, Ctrl+Z undoes, Ctrl+D duplicates.</p>'
        + '<p class="elb-hint">' + state.sections.length + ' section(s) · '
        + state.sections.reduce(function (n, s) { return n + s.columns.reduce(function (m, c) { return m + c.widgets.length; }, 0); }, 0)
        + ' widget(s)</p>'
        + (clipboard ? '<button type="button" class="elb-wide-btn" data-act="paste">⎘ Paste copied widget</button>' : '')
        + '</div>';
      return;
    }
    var title = sel.kind === 'section' ? 'Section' : sel.kind === 'column' ? 'Column'
      : (W[node.type] ? W[node.type].label : node.type);
    var body = '';
    if (tab === 'content') {
      if (sel.kind === 'section') {
        body = '<label class="elb-field"><span>Columns</span><span class="elb-colcount">'
          + [1, 2, 3, 4].map(function (n) {
              return '<button type="button" data-colcount="' + n + '"' + (node.columns.length === n ? ' class="on"' : '') + '>' + n + '</button>';
            }).join('') + '</span></label>'
          + fieldHtml(['gap', 'Column gap px', 'number'], node.gap, 'node')
          + (featured ? '<button type="button" class="elb-wide-btn" data-featured-bg="1">Use featured image as background</button>'
              + '<div class="elb-thumb">' + thumbOf({ src: featured.url }) + '</div>' : '')
          + '<p class="elb-hint">Column widths: select a column to set its width %. '
          + 'Use the Style tab for background, padding and alignment.</p>';
      } else if (sel.kind === 'column') {
        body = fieldHtml(['width', 'Width %', 'number'], node.width, 'node')
          + '<p class="elb-hint">' + node.widgets.length + ' widget(s) in this column. '
          + 'Click a widget in the left panel to add it here, or drag one in.</p>'
          + (clipboard ? '<button type="button" class="elb-wide-btn" data-act="paste">⎘ Paste copied widget here</button>' : '');
      } else {
        body = arr(W[node.type] && W[node.type].fields).map(function (f) {
          return fieldHtml(f, node.c[f[0]], 'c');
        }).join('');
      }
    } else if (tab === 'style') body = styleFields(node.s);
    else body = advancedFields(node.s);
    box.innerHTML = '<div class="elb-set-head"><b>' + esc(title) + '</b><span class="elb-set-actions">'
      + '<button type="button" data-act="up" title="Move up">↑</button><button type="button" data-act="down" title="Move down">↓</button>'
      + '<button type="button" data-act="dup" title="Duplicate (Ctrl+D)">⧉</button>'
      + (sel.kind === 'widget' ? '<button type="button" data-act="copy" title="Copy widget">⎘</button>' : '')
      + (clipboard ? '<button type="button" data-act="paste" title="Paste copied widget">⎗</button>' : '')
      + '<button type="button" data-act="del" title="Delete">🗑</button></span></div>'
      + '<div class="elb-tabs-bar" role="tablist">'
      + ['content', 'style', 'advanced'].map(function (t) {
          return '<button type="button" role="tab" data-tab="' + t + '"' + (tab === t ? ' class="on"' : '') + '>'
            + t.charAt(0).toUpperCase() + t.slice(1) + '</button>';
        }).join('') + '</div>'
      + '<div class="elb-set-body">' + body + '</div>';
  }
  function renderAll() { renderCanvas(); renderSettings(); syncTop(); }

  /* ----- mutations ----- */
  function insertWidget(type, si, ci, wi) {
    pushHistory();
    var w;
    if (type === '__featured' && featured) {
      w = newWidget('image', { src: featured.url, alt: featured.alt || '', title: featured.title || '', caption: featured.caption || '' });
    } else w = newWidget(type);
    var col = getColumn(si, ci);
    if (wi == null || wi >= col.widgets.length) col.widgets.push(w); else col.widgets.splice(wi, 0, w);
    sel = { kind: 'widget', si: si, ci: ci, wi: col.widgets.indexOf(w) };
    tab = 'content'; renderAll();
    scrollSelIntoView();
  }
  function scrollSelIntoView() {
    var el = $('.elb-selected');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function addSection(cols, afterSi) {
    pushHistory();
    var sec = sectionWith(cols, null);
    if (afterSi == null) state.sections.push(sec); else state.sections.splice(afterSi + 1, 0, sec);
    sel = { kind: 'section', si: state.sections.indexOf(sec) };
    renderAll(); scrollSelIntoView();
  }
  function setColumnCount(sec, n) {
    pushHistory();
    while (sec.columns.length < n) sec.columns.push(newColumn(100 / n));
    if (sec.columns.length > n) {
      var extra = sec.columns.splice(n);
      extra.forEach(function (c) { sec.columns[n - 1].widgets = sec.columns[n - 1].widgets.concat(c.widgets); });
    }
    sec.columns.forEach(function (c) { c.width = Math.round(1000 / n) / 10; });
    renderAll();
  }
  function moveItem(kind, si, ci, wi, dir) {
    var list, idx;
    if (kind === 'section') { list = state.sections; idx = si; }
    else if (kind === 'column') { list = getSection(si).columns; idx = ci; }
    else { list = getColumn(si, ci).widgets; idx = wi; }
    var j = idx + dir;
    if (j < 0 || j >= list.length) return;
    pushHistory();
    var tmp = list[idx]; list[idx] = list[j]; list[j] = tmp;
    if (kind === 'section') sel = { kind: kind, si: j };
    else if (kind === 'column') sel = { kind: kind, si: si, ci: j };
    else sel = { kind: kind, si: si, ci: ci, wi: j };
    renderAll();
  }
  function duplicateItem(kind, si, ci, wi) {
    pushHistory();
    if (kind === 'section') {
      var sec = freshIds(clone(getSection(si)));
      state.sections.splice(si + 1, 0, sec);
      sel = { kind: 'section', si: si + 1 };
    } else if (kind === 'column') {
      var col = freshIds(clone(getColumn(si, ci)));
      getSection(si).columns.splice(ci + 1, 0, col);
      sel = { kind: 'column', si: si, ci: ci + 1 };
    } else {
      var w = freshIds(clone(getWidget(si, ci, wi)));
      getColumn(si, ci).widgets.splice(wi + 1, 0, w);
      sel = { kind: 'widget', si: si, ci: ci, wi: wi + 1 };
    }
    renderAll();
  }
  function deleteItem(kind, si, ci, wi) {
    pushHistory();
    if (kind === 'section') {
      state.sections.splice(si, 1);
      if (!state.sections.length) state.sections.push(sectionWith(1, [[]]));
    } else if (kind === 'column') {
      var sec = getSection(si);
      sec.columns.splice(ci, 1);
      if (!sec.columns.length) sec.columns.push(newColumn(100));
      else sec.columns.forEach(function (c) { c.width = Math.round(1000 / sec.columns.length) / 10; });
    } else getColumn(si, ci).widgets.splice(wi, 1);
    sel = null; renderAll();
  }
  function copyWidget(si, ci, wi) {
    clipboard = clone(getWidget(si, ci, wi));
    try { localStorage.setItem('elb-clipboard', JSON.stringify(clipboard)); } catch (e) {}
    renderSettings();
  }
  function pasteWidget() {
    if (!clipboard) return;
    pushHistory();
    var w = freshIds(clone(clipboard));
    if (sel && sel.kind === 'widget') {
      getColumn(sel.si, sel.ci).widgets.splice(sel.wi + 1, 0, w);
      sel = { kind: 'widget', si: sel.si, ci: sel.ci, wi: sel.wi + 1 };
    } else {
      var t = targetColumn(), col = getColumn(t.si, t.ci);
      col.widgets.push(w);
      sel = { kind: 'widget', si: t.si, ci: t.ci, wi: col.widgets.length - 1 };
    }
    renderAll(); scrollSelIntoView();
  }
  function resolvePath(path) { /* 'c' | 's' | 'node' | 'c.items.0' relative to selected node */
    var node = selNode();
    if (!node) return null;
    if (path === 'node') return node;
    var parts = path.split('.'), obj = node;
    for (var i = 0; i < parts.length; i++) {
      if (obj == null) return null;
      obj = obj[parts[i]];
    }
    return obj;
  }

  /* ----- modal (media picker / templates) ----- */
  function openModal(html) {
    $('.elb-modal-root').innerHTML = '<div class="elb-modal-scrim"><div class="elb-modal" role="dialog">' + html + '</div></div>';
    return $('.elb-modal');
  }
  function closeModal() { $('.elb-modal-root').innerHTML = ''; }
  function normalizePicked(p) {
    if (!p) return null;
    if (typeof p === 'string') return { id: p };
    return { id: p.id || p.mediaId || '', src: p.url || p.src || '', alt: p.alt || '', title: p.title || '', caption: p.caption || '', filename: p.filename || '' };
  }
  function pickOne(cb, forceLibrary) {
    if (opts.pickMedia && !forceLibrary) { opts.pickMedia(function (p) { var n = normalizePicked(p); if (n) cb(n); }); return; }
    var media = arr(opts.media);
    if (!media.length) { window.alert('No media available yet. Paste an image URL in the field below instead.'); return; }
    var m = openModal('<div class="elb-modal-head"><b>Choose image</b><button type="button" data-modal-close>✕</button></div>'
      + '<div class="elb-media-grid">' + media.map(function (it, i) {
          return '<button type="button" class="elb-media-item" data-media-i="' + i + '"><img src="' + esc(safeUrl(mediaSrc(ctx, it))) + '" alt="">'
            + '<span>' + esc(it.filename || it.alt || it.id) + '</span></button>';
        }).join('') + '</div>');
    $$('[data-media-i]', m).forEach(function (b) {
      b.onclick = function () { closeModal(); cb(normalizePicked(media[+b.dataset.mediaI])); };
    });
    $('[data-modal-close]', m).onclick = closeModal;
  }
  function pickMany(cb) {
    var media = arr(opts.media);
    if (!media.length) {
      if (opts.pickMedia) { opts.pickMedia(function (p) { var n = normalizePicked(p); if (n) cb([n]); }); return; }
      window.alert('No media available yet.'); return;
    }
    var chosen = {};
    var m = openModal('<div class="elb-modal-head"><b>Add images</b><button type="button" data-modal-close>✕</button></div>'
      + '<div class="elb-media-grid">' + media.map(function (it, i) {
          return '<button type="button" class="elb-media-item" data-media-i="' + i + '"><img src="' + esc(safeUrl(mediaSrc(ctx, it))) + '" alt="">'
            + '<span>' + esc(it.filename || it.alt || it.id) + '</span></button>';
        }).join('') + '</div>'
      + '<div class="elb-modal-foot">' + (opts.pickMedia ? '<button type="button" data-media-upload>Upload new…</button>' : '')
      + '<button type="button" class="elb-apply" data-media-done>Add selected</button></div>');
    $$('[data-media-i]', m).forEach(function (b) {
      b.onclick = function () {
        var i = b.dataset.mediaI;
        chosen[i] = !chosen[i];
        b.classList.toggle('on', !!chosen[i]);
      };
    });
    $('[data-modal-close]', m).onclick = closeModal;
    var up = $('[data-media-upload]', m);
    if (up) up.onclick = function () {
      closeModal();
      opts.pickMedia(function (p) { var n = normalizePicked(p); if (n) cb([n]); });
    };
    $('[data-media-done]', m).onclick = function () {
      var list = Object.keys(chosen).filter(function (i) { return chosen[i]; })
        .map(function (i) { return normalizePicked(media[+i]); });
      closeModal();
      if (list.length) cb(list);
    };
  }
  function applyTemplateState(tplState, replace) {
    pushHistory();
    var incoming = normalizeState(clone(tplState));
    incoming.sections.forEach(freshIds);
    if (replace) state = incoming;
    else state.sections = state.sections.concat(incoming.sections);
    sel = null; closeModal(); renderAll();
  }
  function openTemplates() {
    var builtins = builtinTemplates(lang);
    var custom = arr(opts.templates);
    function row(t, isBuiltin) {
      return '<div class="elb-tpl-row"><span><b>' + esc(t.name || 'Template') + '</b>'
        + (isBuiltin ? ' <small>built-in</small>' : '') + '</span><span>'
        + '<button type="button" data-tpl-insert="' + esc(t.id) + '">Insert</button>'
        + '<button type="button" data-tpl-replace="' + esc(t.id) + '">Replace page</button>'
        + (!isBuiltin && opts.deleteTemplate ? '<button type="button" data-tpl-del="' + esc(t.id) + '">🗑</button>' : '')
        + '</span></div>';
    }
    var m = openModal('<div class="elb-modal-head"><b>Templates</b><button type="button" data-modal-close>✕</button></div>'
      + '<div class="elb-tpl-list">' + builtins.map(function (t) { return row(t, true); }).join('')
      + (custom.length ? '<h4>Your templates</h4>' + custom.map(function (t) { return row(t, false); }).join('') : '')
      + '</div>'
      + (opts.saveTemplate ? '<div class="elb-modal-foot"><input type="text" class="elb-tpl-name" placeholder="Template name">'
          + '<button type="button" class="elb-apply" data-tpl-save>Save current page as template</button></div>' : ''));
    function find(id) {
      return builtins.concat(custom).filter(function (t) { return String(t.id) === String(id); })[0];
    }
    function tplState(t) {
      if (t.state) return t.state;
      if (t.builder) {
        try { return typeof t.builder === 'string' ? JSON.parse(t.builder) : t.builder; } catch (e) {}
      }
      return parseHtml(t.html || '');
    }
    $$('[data-tpl-insert]', m).forEach(function (b) { b.onclick = function () { applyTemplateState(tplState(find(b.dataset.tplInsert)), false); }; });
    $$('[data-tpl-replace]', m).forEach(function (b) {
      b.onclick = function () {
        if (window.confirm('Replace the whole page with this template?')) applyTemplateState(tplState(find(b.dataset.tplReplace)), true);
      };
    });
    $$('[data-tpl-del]', m).forEach(function (b) {
      b.onclick = function () {
        if (!window.confirm('Delete this template?')) return;
        Promise.resolve(opts.deleteTemplate(b.dataset.tplDel)).then(function () {
          opts.templates = arr(opts.templates).filter(function (t) { return String(t.id) !== String(b.dataset.tplDel); });
          openTemplates();
        }).catch(function (e) { window.alert('Could not delete template: ' + (e && e.message || e)); });
      };
    });
    var save = $('[data-tpl-save]', m);
    if (save) save.onclick = function () {
      var name = $('.elb-tpl-name', m).value.trim();
      if (!name) { window.alert('Give the template a name first.'); return; }
      save.disabled = true;
      Promise.resolve(opts.saveTemplate(name, stateToHtml(state, { mediaUrl: opts.mediaUrl }), JSON.stringify(state)))
        .then(function (created) {
          if (created && created.id) opts.templates = arr(opts.templates).concat([created]);
          openTemplates();
        })
        .catch(function (e) { save.disabled = false; window.alert('Could not save template: ' + (e && e.message || e)); });
    };
    $('[data-modal-close]', m).onclick = closeModal;
  }

  /* ----- close / apply ----- */
  function closeBuilder() {
    overlay.remove();
    document.body.style.overflow = prevOverflow;
  }
  function applyAndClose() {
    commitEdit();
    var html = stateToHtml(state, { mediaUrl: opts.mediaUrl });
    var json = JSON.stringify(state);
    closeBuilder();
    if (opts.onApply) opts.onApply(html, json);
  }
  function requestClose() {
    if (dirty && !window.confirm('Close without applying your changes?')) return;
    closeBuilder();
  }

  /* ----- click handling ----- */
  function barCoords(bar) {
    return { kind: bar.dataset.kind, si: +bar.dataset.si,
             ci: bar.dataset.ci === '' ? null : +bar.dataset.ci,
             wi: bar.dataset.wi === '' ? null : +bar.dataset.wi };
  }
  function doAction(act, kind, si, ci, wi) {
    if (act === 'up') moveItem(kind, si, ci, wi, -1);
    else if (act === 'down') moveItem(kind, si, ci, wi, 1);
    else if (act === 'dup') duplicateItem(kind, si, ci, wi);
    else if (act === 'del') { if (window.confirm('Delete this ' + kind + '?')) deleteItem(kind, si, ci, wi); }
    else if (act === 'copy') copyWidget(si, ci, wi);
    else if (act === 'paste') pasteWidget();
    else if (act === 'addsec') addSection(1, si);
  }
  overlay.addEventListener('click', function (e) {
    var t = e.target;
    var scrim = t.classList && t.classList.contains('elb-modal-scrim');
    if (scrim) { closeModal(); return; }
    var dev = t.closest('[data-device]');
    if (dev) { device = dev.dataset.device; renderCanvas(); syncTop(); return; }
    var top = t.closest('[data-top]');
    if (top) {
      var a = top.dataset.top;
      if (a === 'undo') undo();
      else if (a === 'redo') redo();
      else if (a === 'templates') openTemplates();
      else if (a === 'preview') { preview = !preview; renderCanvas(); syncTop(); }
      else if (a === 'close') requestClose();
      else if (a === 'apply') applyAndClose();
      return;
    }
    var pal = t.closest('[data-pal]');
    if (pal) { var tc = targetColumn(); insertWidget(pal.dataset.pal, tc.si, tc.ci, null); return; }
    var addSec = t.closest('[data-addsec]');
    if (addSec) { addSection(+addSec.dataset.addsec, null); return; }
    var addW = t.closest('.elb-add-widget');
    if (addW) {
      sel = { kind: 'column', si: +addW.dataset.si, ci: +addW.dataset.ci };
      renderAll();
      var search = $('.elb-search'); if (search) search.focus();
      $('.elb-left').classList.add('elb-flash');
      setTimeout(function () { var l = $('.elb-left'); if (l) l.classList.remove('elb-flash'); }, 900);
      return;
    }
    var scrollBtn = t.closest('[data-el-scroll]');
    if (scrollBtn) {
      var track = scrollBtn.closest('.el-carousel').querySelector('.el-carousel-track');
      track.scrollBy({ left: (+scrollBtn.dataset.elScroll) * track.clientWidth * 0.9, behavior: 'smooth' });
      return;
    }
    var dot = t.closest('.el-carousel-dot');
    if (dot) { /* keep canvas in place: scroll track instead of jumping the page */
      e.preventDefault();
      var slide = overlay.querySelector(dot.getAttribute('href'));
      if (slide) slide.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      return;
    }
    /* settings-panel controls */
    var tabBtn = t.closest('[data-tab]');
    if (tabBtn) { tab = tabBtn.dataset.tab; renderSettings(); return; }
    var colCount = t.closest('[data-colcount]');
    if (colCount && sel && sel.kind === 'section') { setColumnCount(selNode(), +colCount.dataset.colcount); return; }
    if (t.closest('[data-featured-bg]') && featured && sel) {
      pushHistory();
      var secNode = sel.kind === 'section' ? selNode() : getSection(sel.si);
      secNode.s.bgImg = featured.url;
      sel = { kind: 'section', si: sel.si };
      renderAll(); return;
    }
    var repAdd = t.closest('[data-rep-add]');
    if (repAdd) {
      var rep = repAdd.closest('.elb-rep'), node = selNode();
      var spec = (W[node.type].fields.filter(function (f) { return f[0] === rep.dataset.k; })[0] || [])[3] || {};
      pushHistory();
      node.c[rep.dataset.k] = arr(node.c[rep.dataset.k]);
      node.c[rep.dataset.k].push(clone(spec.item || {}));
      renderAll(); return;
    }
    var repAct = t.closest('[data-rep-act]');
    if (repAct) {
      var rep2 = repAct.closest('.elb-rep'), i = +repAct.closest('.elb-rep-item').dataset.i;
      var list = selNode().c[rep2.dataset.k], act2 = repAct.dataset.repAct;
      pushHistory();
      if (act2 === 'del') list.splice(i, 1);
      else if (act2 === 'dup') list.splice(i + 1, 0, clone(list[i]));
      else if (act2 === 'up' && i > 0) { var x = list[i]; list[i] = list[i - 1]; list[i - 1] = x; }
      else if (act2 === 'down' && i < list.length - 1) { var y = list[i]; list[i] = list[i + 1]; list[i + 1] = y; }
      renderAll(); return;
    }
    var imgAct = t.closest('[data-img-act]');
    if (imgAct) {
      var irow = imgAct.closest('.elb-image-row'), ii = +irow.dataset.i;
      var imgs = selNode().c.images, ia = imgAct.dataset.imgAct;
      pushHistory();
      if (ia === 'del') imgs.splice(ii, 1);
      else if (ia === 'up' && ii > 0) { var p = imgs[ii]; imgs[ii] = imgs[ii - 1]; imgs[ii - 1] = p; }
      else if (ia === 'down' && ii < imgs.length - 1) { var q = imgs[ii]; imgs[ii] = imgs[ii + 1]; imgs[ii + 1] = q; }
      renderAll(); return;
    }
    if (t.closest('[data-images-add]')) {
      pickMany(function (list) {
        pushHistory();
        var n = selNode();
        n.c.images = arr(n.c.images).concat(list.map(function (p) {
          return { id: p.id || '', src: p.src || '', alt: p.alt || '', caption: p.caption || '' };
        }));
        renderAll();
      });
      return;
    }
    var mediaPick = t.closest('[data-media-pick],[data-media-library]');
    if (mediaPick) {
      pickOne(function (p) {
        pushHistory();
        var n = selNode();
        n.c.mediaId = p.id || '';
        if (p.src) n.c.src = p.src;
        else if (p.id && opts.mediaUrl) n.c.src = opts.mediaUrl(p.id);
        if (p.alt && 'alt' in n.c) n.c.alt = p.alt;
        if (p.title && 'title' in n.c) n.c.title = p.title;
        if (p.caption && 'caption' in n.c) n.c.caption = p.caption;
        renderAll();
      }, !!t.closest('[data-media-library]'));
      return;
    }
    if (t.closest('[data-media-clear]')) {
      pushHistory();
      selNode().c.mediaId = ''; selNode().c.src = '';
      renderAll(); return;
    }
    var richBtn = t.closest('[data-rich]');
    if (richBtn) { richCommand(richBtn); return; }
    /* toolbar / settings actions */
    var actBtn = t.closest('[data-act]');
    if (actBtn) {
      var bar = actBtn.closest('.elb-bar');
      if (bar) { var bc = barCoords(bar); sel = { kind: bc.kind, si: bc.si, ci: bc.ci, wi: bc.wi }; doAction(actBtn.dataset.act, bc.kind, bc.si, bc.ci, bc.wi); }
      else if (sel) doAction(actBtn.dataset.act, sel.kind, sel.si, sel.ci, sel.wi);
      else if (actBtn.dataset.act === 'paste') pasteWidget();
      return;
    }
    /* canvas selection (links inside widgets must not navigate away) */
    var link = t.closest('.elb-canvas a');
    if (link) e.preventDefault();
    var ww = t.closest('.elb-widgetwrap'), cw = t.closest('.elb-colwrap'), sw = t.closest('.elb-secwrap');
    if (ww) sel = { kind: 'widget', si: +ww.dataset.si, ci: +ww.dataset.ci, wi: +ww.dataset.wi };
    else if (cw) sel = { kind: 'column', si: +cw.dataset.si, ci: +cw.dataset.ci };
    else if (sw) sel = { kind: 'section', si: +sw.dataset.si };
    else if (t.closest('.elb-canvas-scroll')) sel = null;
    else return;
    renderAll();
  });
  function richCommand(btn) {
    var rich = btn.closest('.elb-rich'), edit = rich.querySelector('.elb-rich-edit');
    edit.focus();
    var cmd = btn.dataset.rich;
    beginEdit();
    try { document.execCommand('styleWithCSS', false, true); } catch (e) {}
    if (cmd === 'link') {
      var url = window.prompt('Link URL:', 'https://');
      if (url && safeUrl(url)) {
        document.execCommand('createLink', false, safeUrl(url));
        if (rich.querySelector('.elb-nofollow').checked) {
          var a = window.getSelection().anchorNode;
          a = a && (a.nodeType === 1 ? a : a.parentElement);
          var linkEl = a && a.closest ? a.closest('a') : null;
          if (linkEl) linkEl.setAttribute('rel', 'nofollow');
        }
      }
    } else if (cmd === 'quote') document.execCommand('formatBlock', false, 'blockquote');
    else document.execCommand(cmd, false, null);
    commitRich(rich);
  }
  function commitRich(rich) {
    var obj = resolvePath(rich.dataset.path);
    if (obj) obj[rich.dataset.k] = rich.querySelector('.elb-rich-edit').innerHTML;
    dirty = true; renderCanvas(); syncTop();
  }
  overlay.addEventListener('mousedown', function (e) {
    if (e.target.closest('.elb-rich-bar button')) e.preventDefault(); /* keep text selection */
  });

  /* ----- settings input ----- */
  var canvasTimer = null;
  function renderCanvasSoon() {
    clearTimeout(canvasTimer);
    canvasTimer = setTimeout(renderCanvas, 140);
  }
  overlay.addEventListener('focusin', function (e) {
    if (e.target.closest('.elb-settings')) beginEdit();
  });
  overlay.addEventListener('input', function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains('elb-search')) { renderPalette(t.value); return; }
    var richEdit = t.closest && t.closest('.elb-rich-edit');
    if (richEdit) { beginEdit(); commitRich(richEdit.closest('.elb-rich')); return; }
    var imgInput = t.closest && t.closest('[data-img-k]');
    if (imgInput) {
      beginEdit();
      var i = +imgInput.closest('.elb-image-row').dataset.i;
      selNode().c.images[i][imgInput.dataset.imgK] = imgInput.value;
      dirty = true; renderCanvasSoon(); syncTop(); return;
    }
    var field = t.closest && t.closest('[data-path][data-k]');
    if (!field || field.classList.contains('elb-rep') || field.classList.contains('elb-rich')
        || field.classList.contains('elb-media-field') || field.classList.contains('elb-images-field')) return;
    var obj = resolvePath(field.dataset.path);
    if (!obj) return;
    beginEdit();
    var v;
    if (field.type === 'checkbox') v = field.checked;
    else if (field.type === 'number') v = field.value === '' ? '' : num(field.value);
    else v = field.value;
    obj[field.dataset.k] = v;
    /* keep color picker + text in sync */
    var pair = field.closest('.elb-color');
    if (pair) $$('input', pair).forEach(function (inp) { if (inp !== field && /^#[0-9a-f]{6}$/i.test(v)) inp.value = v; });
    dirty = true; renderCanvasSoon(); syncTop();
  });
  overlay.addEventListener('change', function (e) {
    var t = e.target;
    var rich = t.closest && t.closest('.elb-rich');
    if (rich && (t.classList.contains('elb-rich-color') || t.classList.contains('elb-rich-size'))) {
      var edit = rich.querySelector('.elb-rich-edit');
      edit.focus(); beginEdit();
      try { document.execCommand('styleWithCSS', false, true); } catch (err) {}
      if (t.classList.contains('elb-rich-color')) document.execCommand('foreColor', false, t.value);
      else if (t.value) document.execCommand('fontSize', false, t.value);
      commitRich(rich); commitEdit(); return;
    }
    if (t.closest && t.closest('.elb-settings')) { commitEdit(); renderCanvas(); }
  });
  overlay.addEventListener('focusout', function (e) {
    if (e.target.closest && e.target.closest('.elb-settings')) commitEdit();
  });

  /* ----- inline edit heading/text on canvas (double-click) ----- */
  overlay.addEventListener('dblclick', function (e) {
    var ww = e.target.closest('.elb-widgetwrap');
    if (!ww) return;
    var w = getWidget(+ww.dataset.si, +ww.dataset.ci, +ww.dataset.wi);
    if (!w || (w.type !== 'heading' && w.type !== 'text')) return;
    var el = ww.querySelector(w.type === 'heading' ? '.el-heading' : '.el-text');
    if (!el) return;
    sel = { kind: 'widget', si: +ww.dataset.si, ci: +ww.dataset.ci, wi: +ww.dataset.wi };
    beginEdit();
    el.contentEditable = 'true';
    el.focus();
    document.execCommand('selectAll', false, null);
    el.addEventListener('blur', function () {
      el.contentEditable = 'false';
      if (w.type === 'heading') { w.c.text = w.c.rich ? el.innerHTML : el.textContent.trim(); }
      else w.c.html = el.innerHTML;
      commitEdit(); renderAll();
    }, { once: true });
  });

  /* ----- drag & drop ----- */
  var dragData = null;
  overlay.addEventListener('dragstart', function (e) {
    var pal = e.target.closest && e.target.closest('[data-pal]');
    var grip = e.target.closest && e.target.closest('.elb-grip');
    if (pal) dragData = { kind: 'palette', type: pal.dataset.pal };
    else if (grip) {
      var bc = barCoords(grip.closest('.elb-bar'));
      dragData = { kind: bc.kind, si: bc.si, ci: bc.ci, wi: bc.wi };
    } else return;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', JSON.stringify(dragData)); } catch (err) {}
    overlay.classList.add('elb-dragging');
  });
  overlay.addEventListener('dragend', function () {
    dragData = null;
    overlay.classList.remove('elb-dragging');
    $$('.elb-drop').forEach(function (x) { x.classList.remove('elb-drop'); });
  });
  overlay.addEventListener('dragover', function (e) {
    if (!dragData) return;
    var target = e.target.closest('.elb-widgetwrap,.elb-colwrap,.elb-secwrap,.elb-add-section');
    if (!target) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = dragData.kind === 'palette' ? 'copy' : 'move';
    $$('.elb-drop').forEach(function (x) { if (x !== target) x.classList.remove('elb-drop'); });
    target.classList.add('elb-drop');
  });
  function locate(obj) {
    for (var si = 0; si < state.sections.length; si++) {
      if (state.sections[si] === obj) return { kind: 'section', si: si };
      var cols = state.sections[si].columns;
      for (var ci = 0; ci < cols.length; ci++) {
        if (cols[ci] === obj) return { kind: 'column', si: si, ci: ci };
        var wi = cols[ci].widgets.indexOf(obj);
        if (wi >= 0) return { kind: 'widget', si: si, ci: ci, wi: wi };
      }
    }
    return null;
  }
  overlay.addEventListener('drop', function (e) {
    if (!dragData) return;
    e.preventDefault();
    var d = dragData; dragData = null;
    overlay.classList.remove('elb-dragging');
    var ww = e.target.closest('.elb-widgetwrap'), cw = e.target.closest('.elb-colwrap'), sw = e.target.closest('.elb-secwrap');
    var after = false;
    if (ww) { var r = ww.getBoundingClientRect(); after = e.clientY > r.top + r.height / 2; }
    if (d.kind === 'palette') {
      if (ww) insertWidget(d.type, +ww.dataset.si, +ww.dataset.ci, +ww.dataset.wi + (after ? 1 : 0));
      else if (cw) insertWidget(d.type, +cw.dataset.si, +cw.dataset.ci, null);
      else if (sw) insertWidget(d.type, +sw.dataset.si, 0, null);
      return;
    }
    pushHistory();
    var obj, fromList;
    if (d.kind === 'section') { obj = getSection(d.si); fromList = state.sections; }
    else if (d.kind === 'column') { obj = getColumn(d.si, d.ci); fromList = getSection(d.si).columns; }
    else { obj = getWidget(d.si, d.ci, d.wi); fromList = getColumn(d.si, d.ci).widgets; }
    if (!obj) { renderAll(); return; }
    fromList.splice(fromList.indexOf(obj), 1);
    if (d.kind === 'section') {
      var at = sw ? state.sections.indexOf(getSection(+sw.dataset.si)) : state.sections.length;
      if (at < 0) at = state.sections.length;
      state.sections.splice(at, 0, obj);
    } else if (d.kind === 'column') {
      var destSec = sw ? getSection(+sw.dataset.si) : getSection(d.si);
      var destCols = destSec.columns;
      var cat = cw ? destCols.indexOf(getColumn(+cw.dataset.si, +cw.dataset.ci)) : destCols.length;
      if (cat < 0) cat = destCols.length;
      destCols.splice(cat, 0, obj);
      if (!getSection(d.si).columns.length) getSection(d.si).columns.push(newColumn(100));
    } else {
      var destCol = ww ? getColumn(+ww.dataset.si, +ww.dataset.ci)
        : cw ? getColumn(+cw.dataset.si, +cw.dataset.ci)
        : sw ? getSection(+sw.dataset.si).columns[0] : getColumn(d.si, d.ci);
      var wat = destCol.widgets.length;
      if (ww) {
        var ref = getWidget(+ww.dataset.si, +ww.dataset.ci, +ww.dataset.wi);
        wat = destCol.widgets.indexOf(ref);
        if (wat < 0) wat = destCol.widgets.length;
        else if (after) wat += 1;
      }
      destCol.widgets.splice(wat, 0, obj);
    }
    sel = locate(obj);
    renderAll();
  });

  /* ----- keyboard ----- */
  overlay.addEventListener('keydown', function (e) {
    var mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Escape') {
      if ($('.elb-modal')) closeModal();
      else if (preview) { preview = false; renderCanvas(); syncTop(); }
      return;
    }
    if (!mod) return;
    var k = e.key.toLowerCase();
    if (k === 's') { e.preventDefault(); applyAndClose(); }
    else if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    else if (k === 'd') {
      e.preventDefault();
      if (sel) duplicateItem(sel.kind, sel.si, sel.ci, sel.wi);
    }
  });

  renderPalette('');
  renderAll();
  var applyBtn = $('[data-top="apply"]');
  if (applyBtn) applyBtn.focus();
  return { close: closeBuilder };
}
window.openElementorBuilder = openElementorBuilder;
/* exposed for integration tests / parent tooling */
window.__elBuilder = {
  parseHtml: parseHtml, stateToHtml: stateToHtml, normalizeState: normalizeState,
  builtinTemplates: builtinTemplates, widgetTypes: Object.keys(W), renderInner: renderInner
};
