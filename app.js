(function () {
    var MODS = AIO_SCHEMA.MODULES, app = document.getElementById("app"), layer = document.getElementById("layer");
    var ICON = {
        captions: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h4M14 15h3M7 11.500h2M12 11.500h5"/>',
        fxtext: '<path d="M5 8V6h12v2M11 6v11M8.500 17h5M19 3v4M17 5h4"/>',
        folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        pen: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
        typer: '<path d="M4 7h9M4 12h6M4 17h9M16 5v14"/>',
        design: '<circle cx="12" cy="12" r="8"/><circle cx="8.500" cy="10" r="1"/><circle cx="12" cy="7.500" r="1"/><circle cx="15.500" cy="10" r="1"/><path d="M12 20c-2 0-2-2-1-3s1-2-1-2"/>',
        update: '<path d="M12 4v10M8 10l4 4 4-4M5 19h14"/>',
        text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>', grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
        match: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5 20 17M8 15.5 20 7"/>', carousel: '<rect x="8" y="5" width="8" height="14" rx="1.5"/><path d="M4.5 8v8M19.500 8v8"/>',
        reveal: '<path d="M4 4h5v5H4zM9 9h5v5H9zM14 4h6v5h-6zM4 14h5v6H4zM14 14h6v6h-6z"/>', prox: '<circle cx="12" cy="12" r="4"/><circle cx="4.500" cy="12" r="1"/><circle cx="19.500" cy="12" r="1"/><circle cx="12" cy="4.500" r="1"/><circle cx="12" cy="19.500" r="1"/>',
        three: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', tools: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
        trans: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM9 14h6v6H9zM4 14h2v2H4zM18 14h2v2h-2z"/>', echo: '<path d="M6 7h9M8 11h9M10 15h9"/>', marker: '<path d="M4 17h11M6 8h12l-1 5H5z"/>', ticker: '<path d="M5 18V8M10 18V5M15 18v-8M20 18V7"/>',
        glow: '<rect x="6" y="7" width="12" height="10" rx="2"/><path d="M12 2v2M12 20v2M3 12H1M23 12h-2"/>',
        fx: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
        boxlay: '<rect x="4" y="6" width="16" height="12" rx="1.500"/><path d="M8 10h8v4H8z"/>',
        boxrev: '<rect x="3" y="9" width="8" height="6" rx="1"/><path d="M14 9h7M14 15h5"/>',
        wipe: '<path d="M4 5h4v14H4zM11 5h2v14h-2zM16 5h4v14h-4z"/>', whip: '<path d="M3 8h12M6 12h15M3 16h10"/>',
        open: '<path d="m9 6 6 6-6 6"/>'
    };
    // What the page shows for each category. main = always visible, the rest sits under "More settings".
    var UI = {
        text: { name: "Text", main: ["text", "size", "color", "unit", "dur", "stagger", "out"], when: { fc: function (v) { return v.fcOn; }, ws: function (v) { return v.wh !== 0; } } },
        fxtext: { name: "Text presets", main: ["text", "size", "color", "align", "preset"], when: {} },
        typer: { name: "Typewriter", main: ["text", "size", "color", "cur", "shape", "curc", "curs", "cps", "gon", "gc", "gs"], when: { shape: function (v) { return v.cur === 5; }, crx: function (v) { return v.cur === 4; }, cry: function (v) { return v.cur === 4; }, gc: function (v) { return v.gon; }, gs: function (v) { return v.gon; }, gr: function (v) { return v.gon; }, gt: function (v) { return v.gon; }, gend: function (v) { return v.gon; } } },
        captions: { name: "Captions", main: ["size", "color", "hl", "max", "y", "mode"], when: { hl: function (v) { return v.mode !== 3; }, sc: function (v) { return v.sw > 0; }, bgc: function (v) { return v.bg; }, bgo: function (v) { return v.bg; }, rad: function (v) { return v.bg || v.mode === 1; } } },
        grid: { name: "Grid", main: ["cols", "rows", "gap", "c1", "c2", "c3", "dur", "stagger"], when: { ws: function (v) { return v.wh !== 0; }, alt: function (v) { return v.sx !== 0; } } },
        match: { name: "Match cut", main: ["word", "size", "hi", "paper", "cuts", "frames"], when: {} },
        carousel: { name: "Carousel", main: ["count", "cw", "ch", "gap", "speed", "cs", "curve", "psc", "prt", "pox", "poy", "hold"], when: { move: function (v) { return v.hold && v.layout < 6; }, hold: function (v) { return v.layout < 6; }, rows: function (v) { return v.layout === 6 || v.layout === 7; }, ang: function (v) { return v.layout < 6 || v.layout === 9; }, closed: function (v) { return v.layout === 9; }, curve: function (v) { return v.layout === 9; }, pox: function (v) { return v.layout === 9; }, poy: function (v) { return v.layout === 9; }, psc: function (v) { return v.layout === 9; }, prt: function (v) { return v.layout === 9; }, orient: function (v) { return v.layout === 9; }, ss: function (v) { return v.layout < 6; }, so: function (v) { return v.layout < 6; }, depth: function (v) { return v.layout < 6; }, gap: function (v) { return v.layout !== 8 && v.layout !== 9; }, speed: function (v) { return v.layout !== 8; }, cs: function (v) { return v.layout !== 8; }, sb: function (v) { return v.layout < 6; }, enter: function (v) { return v.layout === 8; }, drift: function (v) { return v.layout === 8; } } },
        reveal: { name: "Pixel reveal", main: ["fill", "blocks", "ncol", "c1", "c2", "c3", "gon", "glow", "gr", "dur"], when: { glow: function (v) { return v.gon && v.ncol > 0; }, gr: function (v) { return v.gon && v.ncol > 0; }, gon: function (v) { return v.ncol > 0; }, w: function (v) { return !v.full; }, h: function (v) { return !v.full; }, c1: function (v) { return v.ncol > 0; }, c2: function (v) { return v.ncol > 1; }, c3: function (v) { return v.ncol > 2; }, lag: function (v) { return v.ncol > 0; } } },
        prox: { name: "Proximity", main: ["text", "size", "space", "cf", "cn", "rad", "near"], when: { space: function (v) { return v.el !== 3; }, cols: function (v) { return v.el !== 3; }, rows: function (v) { return v.el !== 3; }, pw: function (v) { return v.path !== 3; }, ph: function (v) { return v.path < 2; }, ps: function (v) { return v.path !== 3; } } },
        three: { name: "3D shapes", main: ["w", "h", "d", "c1", "c2", "vy", "pamp", "fspin", "fscale"], when: { pamp: function (v) { return v.shape < 2; }, pspeed: function (v) { return v.shape < 2 && v.pamp > 0; }, pphase: function (v) { return v.shape < 2 && v.pamp > 0; }, fspin: function (v) { return v.shape < 2; }, fscale: function (v) { return v.shape < 2; }, fdelay: function (v) { return v.shape < 2; }, h: function (v) { return v.shape < 2; }, d: function (v) { return v.shape === 0; }, round: function (v) { return v.shape === 0; }, sides: function (v) { return v.shape === 1; }, dots: function (v) { return v.shape === 3; }, ds: function (v) { return v.shape === 3; }, stripes: function (v) { return v.shape === 2; }, edge: function (v) { return v.shape < 2; }, boom: function (v) { return v.shape !== 2; }, shade: function (v) { return v.shape !== 2; } } },
        trans: { name: "Transition", main: ["mode", "blocks", "colmode", "c1", "c2", "c3", "dur"], when: { c2: function (v) { return v.colmode === 1; }, c3: function (v) { return v.colmode === 1; } } },
        echo: { name: "Echo text", main: ["text", "size", "color", "trail", "copies", "dx", "dy", "dur"], when: {} },
        marker: { name: "Highlight", main: ["text", "size", "color", "style", "mc", "dur", "delay"], when: {} },
        ticker: { name: "Number ticker", main: ["from", "to", "pre", "suf", "size", "color", "mode", "dur"], when: { slide: function (v) { return v.mode === 1; } } },
        glow: { name: "Glow card", main: ["text", "size", "color", "bw", "bh", "fill", "glow", "dur"], when: { bc: function (v) { return v.border > 0; } } },
        boxrev: { name: "Glow box", main: ["text", "size", "color", "bc", "style", "boxt", "stagger"], when: {} },
        wipe: { name: "Wipe", main: ["mode", "dir", "c1", "dur", "hold"], when: { bar: function (v) { return v.mode === 0; }, count: function (v) { return v.mode === 3 || v.mode === 4; }, slant: function (v) { return v.mode < 2; }, dir: function (v) { return v.mode !== 3; }, hold: function (v) { return v.mode > 0; } } },
        whip: { name: "Whip", main: ["blur", "angle", "zoom", "dur"], when: {} },
        fx: { name: "Effects", main: ["gon", "gs", "gr", "gu", "gcol", "bon", "br", "bi", "ton", "tc", "ta"], when: { gs: function (v) { return v.gon; }, gr: function (v) { return v.gon; }, gu: function (v) { return v.gon; }, gcol: function (v) { return v.gon && v.gu; }, br: function (v) { return v.bon; }, bi: function (v) { return v.bon; }, tc: function (v) { return v.ton; }, ta: function (v) { return v.ton; } } },
        boxlay: { name: "Glow box (layers)", main: ["bc", "style", "glow", "boxt", "stagger"], when: {} }
    };
    Object.keys(UI).forEach(function (k) {
        var w = UI[k].when;
        ["fgc", "fgu", "fgs", "fgr"].forEach(function (id) { w[id] = function (v) { return v.fgon; }; });
        ["ftc", "fta"].forEach(function (id) { w[id] = function (v) { return v.ftint; }; });
        ["fbr", "fbi"].forEach(function (id) { w[id] = function (v) { return v.fbon; }; });
        w.fgc = function (v) { return v.fgon && v.fgu; };
    });
    UI.fxtext.when.ffx = function () { return false; };
    var isText = function (v) { return v.el === 2 || v.el === 3; }; UI.prox.when.text = isText; UI.prox.when.font = isText;
    ["word", "size", "fonts", "paper", "ink", "hi", "vary", "blur"].forEach(function (k) { UI.match.when[k] = function (v) { return v.mode === 0; }; });
    UI.prox.when.cf = UI.prox.when.cn = function (v) { return v.el !== 4; };
    // these are replaced by the picture strip or colour cards
    var HIDE = { carousel: ["place", "path"], echo: ["order"], match: ["mode", "pic", "px", "py", "pz", "pr"] };
    var NAMES = { dur: "Duration (s)", stagger: "Delay between", ease: "Movement feel", order: "Starts from", out: "Animate out too", unit: "One by one", color: "Colour", ncol: "Colour layers", cuts: "Cuts", frames: "Frames per cut", size: "Size", c2: "Colour 2", vy: "Spin", rad: null, near: "Grow to %", space: "Spacing", cf: "Colour", cn: "Colour near", w: "Width", fill: "Box colour" };
    var TOOLS = [["Wide comp", "1920 x 1080, for YouTube"], ["Vertical comp", "1080 x 1920, for Reels and TikTok"], ["Square comp", "1080 x 1080, for posts"], ["Centre the anchor point", "Selected layers turn and scale from their middle"], ["Stagger layers", "Selected layers start 3 frames after each other"], ["Smooth keyframes", "Selected keyframes ease in and out"], ["Add camera", "Move around your 3D shapes"]];

    var S = { psel: 0, sel: 0, editUntil: 0, key: null, preset: 0, vals: null, pics: [], rig: null, found: null, more: false, busy: false, focus: null };

    // ------------------------------------------------------------ After Effects
    var chain = Promise.resolve();
    function lit(v) { return JSON.stringify(v).replace(/[\u007f-\uffff]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); }); }
    function call(name) {
        var code = "AIO." + name + "(" + Array.prototype.slice.call(arguments, 1).map(lit).join(",") + ")";
        var p = chain.then(function () {
            return new Promise(function (ok, no) {
                if (!window.__adobe_cep__) { no(new Error("Open this panel inside After Effects.")); return; }
                window.__adobe_cep__.evalScript(code, function (r) {
                    var o; try { o = JSON.parse(r); } catch (e) { no(new Error("After Effects did not answer (" + r + "). Restart it and try again.")); return; }
                    if (!o.ok) { no(new Error(o.error)); return; }
                    if (o.warnings && o.warnings.length) { toast(o.warnings[0], true); }
                    ok(o.data);
                });
            });
        });
        chain = p.catch(function () {});
        return p;
    }
    var tt;
    function toast(msg, bad) { var t = document.getElementById("toast"); t.textContent = msg; t.className = "on" + (bad ? " bad" : ""); clearTimeout(tt); tt = setTimeout(function () { t.className = ""; }, bad ? 9000 : 2600); }
    function fail(e) { toast(e.message, true); }

    // ------------------------------------------------------------ small helpers
    function el(tag, cls, kids, on) {
        var e = document.createElement(tag); if (cls) { e.className = cls; }
        [].concat(kids || []).forEach(function (k) { if (k !== null) { e.appendChild(typeof k === "string" ? document.createTextNode(k) : k); } });
        if (on) { e.onclick = on; } return e;
    }
    function icon(n) { var s = document.createElement("span"); s.innerHTML = '<svg viewBox="0 0 24 24">' + ICON[n] + "</svg>"; return s.firstChild; }
    function modOf(key) { return MODS.filter(function (m) { return m.key === key; })[0]; }
    function copy(o) { return JSON.parse(JSON.stringify(o)); }
    function presetVals(m, i) { var v = {}; m.params.forEach(function (p) { v[p.id] = copy(p.def); }); return Object.assign(v, copy(m.presets[i][1])); }
    function canvas(get, small) { var c = el("canvas"); c.player = Preview.add(c, get, small); return c; }
    var imgs = {};
    function images() {
        return S.pics.map(function (p) {
            if (!imgs[p.id]) { var i = new Image(); i.src = fileUrl(p.path); i.onload = function () { i.ok = true; }; imgs[p.id] = i; }
            return imgs[p.id].ok ? imgs[p.id] : [0.45, 0.46, 0.5];
        });
    }
    function fileUrl(p) { return p ? "file:///" + encodeURI(p.replace(/\\/g, "/")).replace(/^\/+/, "").replace(/#/g, "%23").replace(/\?/g, "%3F") : ""; }

    // ------------------------------------------------------------ the one page: icons | list | preview + settings
    var saved = {};
    function choose(key) {
        if (S.key && S.key !== "tools" && S.key !== "design") { saved[S.key] = { vals: S.vals, preset: S.preset }; }
        S.key = key; S.rig = null; S.focus = null; waiting = []; wantPics = false;
        if (key === "tools" || key === "design") { S.preset = 0; S.vals = null; }
        else { var k = saved[key]; S.preset = k ? k.preset : 0; S.vals = k ? k.vals : presetVals(modOf(key), 0); }
        render();
    }
    function openFound() {
        var f = S.found, m = modOf(f.key); S.key = f.key; S.vals = f.vals; S.pics = f.pics; S.rig = f.id; S.focus = null; waiting = []; wantPics = false;
        S.preset = -1; m.presets.forEach(function (p, i) { if (S.preset < 0 && Object.keys(p[1]).every(function (k) { return f.vals[k] === p[1][k]; })) { S.preset = i; } });
        render();
    }

    // ------------------------------------------------------------ your own order and names (kept on this computer)
    function lsGet(k, d) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (e) { return d; } }
    function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function nm(k) { var n = lsGet("aio_names", {})[k]; return n || (k === "tools" ? "Tools" : k === "design" ? "Design" : UI[k].name); }
    function pn(k, i, orig) { var n = lsGet("aio_names", {})[k + "|" + i]; return n || orig; }
    function setName(key, val) { var o = lsGet("aio_names", {}); if (val) { o[key] = val; } else { delete o[key]; } lsSet("aio_names", o); }
    function railKeys() {
        var all = Object.keys(UI), saved = lsGet("aio_order", []).filter(function (k) { return UI[k]; });
        return saved.concat(all.filter(function (k) { return saved.indexOf(k) < 0; }));
    }
    function renameBox(title, current, key) {
        var inp = el("input"); inp.type = "text"; inp.value = current; inp.setAttribute("aria-label", title);
        function save(v) { setName(key, v.replace(/^\s+|\s+$/g, "").slice(0, 40)); close(); render(); }
        inp.onkeydown = function (e) { if (e.key === "Enter") { save(inp.value); } };
        popup([el("h2", "", title), inp, el("div", "btns", [el("button", "btn", "Save", function () { save(inp.value); }), el("button", "btn", "Original name", function () { save(""); })])]);
        layer.querySelector(".btns").style.marginTop = "10px"; inp.focus(); inp.select();
    }


    // ------------------------------------------------------------ your own layout: hidden tools, tools inside tools, icons, saved styles
    function NEST() { return lsGet("aio_nest", {}); }
    function iconOf(k) { var i = lsGet("aio_icons", {})[k]; return i && ICON[i] ? i : k; }
    function hiddenTools() { return lsGet("aio_hidden_tools", {}); }
    var BASEN = {};
    Object.keys(UI).forEach(function (k) { BASEN[k] = modOf(k).presets.length; });
    (function () { var c = lsGet("aio_custom", {}); Object.keys(c).forEach(function (k) { if (UI[k]) { c[k].forEach(function (s) { modOf(k).presets.push([s.name, s.vals]); }); } }); })();
    function saveStyle(name) {
        var m = modOf(S.key), v = copy(S.vals); ["text", "cues", "pic", "pics"].forEach(function (k) { delete v[k]; });
        var c = lsGet("aio_custom", {}); (c[S.key] = c[S.key] || []).push({ name: name, vals: v }); lsSet("aio_custom", c);
        m.presets.push([name, v]); S.preset = m.presets.length - 1; render(); toast("Saved as a style: " + name);
    }
    function addCustom(k, name, vals) {
        var c = lsGet("aio_custom", {}); (c[k] = c[k] || []).push({ name: name, vals: vals }); lsSet("aio_custom", c);
        var m = modOf(k); m.presets.push([name, vals]); return m.presets.length - 1;
    }
    function addFfx() {
        call("pickFfx").then(function (r) {
            if (!r || !r.length) { return; }
            var last = -1; r.forEach(function (f) { last = addCustom("fxtext", f.replace(/^.*\//, "").replace(/\.ffx$/i, ""), { ffx: f, preset: 0 }); });
            if (S.key !== "fxtext") { choose("fxtext"); }
            S.preset = last; setMany(copy(modOf("fxtext").presets[last][1])); toast("Added " + r.length + " preset" + (r.length > 1 ? "s" : "") + ". Double-click a name to rename it.");
        }, fail);
    }
    // folders you make yourself: aio_ufold = {tool: [{id, name}]}, aio_fmap = {"tool|style": folder id}
    function uf(gk) { return lsGet("aio_ufold", {})[gk] || []; }
    function newFolder(gk, then) {
        var inp = el("input"); inp.type = "text"; inp.value = "New folder"; inp.setAttribute("aria-label", "Folder name");
        function ok() { var n = inp.value.replace(/^\s+|\s+$/g, "").slice(0, 40); if (!n) { return; } var o = lsGet("aio_ufold", {}), id = "u" + Date.now(); (o[gk] = o[gk] || []).push({ id: id, name: n }); lsSet("aio_ufold", o); close(); if (then) { then(id); } else { render(); } }
        inp.onkeydown = function (e) { if (e.key === "Enter") { ok(); } };
        popup([el("h2", "", "New folder"), inp, el("div", "btns", [el("button", "btn", "Create", ok), el("button", "btn", "Cancel", close)])]);
        layer.querySelector(".btns").style.marginTop = "10px"; inp.focus(); inp.select();
    }
    function moveTo(gk, i) {
        function put(id) { var m = lsGet("aio_fmap", {}); if (id) { m[gk + "|" + i] = id; } else { delete m[gk + "|" + i]; } lsSet("aio_fmap", m); close(); render(); }
        var rows = [el("button", "btn", "Main folder", function () { put(""); })].concat(uf(gk).map(function (f) { return el("button", "btn", f.name, function () { put(f.id); }); }));
        rows.push(el("button", "btn", "+ New folder", function () { newFolder(gk, put); }));
        popup([el("h2", "", "Move this style to"), el("div", "btns col", rows), el("div", "btns", [el("button", "btn", "Cancel", close)])]);
    }
    function dropFolder(gk, id) {
        var o = lsGet("aio_ufold", {}); o[gk] = (o[gk] || []).filter(function (f) { return f.id !== id; }); lsSet("aio_ufold", o);
        var m = lsGet("aio_fmap", {}); Object.keys(m).forEach(function (q) { if (m[q] === id) { delete m[q]; } }); lsSet("aio_fmap", m); render();
    }
    // every font After Effects can use (scanned once, kept on this computer; "Scan again" after you install fonts)
    function loadFonts(force) {
        var c = lsGet("aio_fonts", null);
        if (c && c.length && !force) { return Promise.resolve(c); }
        return call("fonts").then(function (r) { lsSet("aio_fonts", r || []); return r || []; });
    }
    function fontPicker(title, useFamily, done) {
        var inp = el("input"), list = el("div", "fontlist"), info = el("p", "hint", "Scanning your fonts..."), all = [], shown = 60;
        inp.type = "text"; inp.placeholder = "Search the fonts"; inp.setAttribute("aria-label", "Search the fonts");
        function draw() {
            var q = inp.value.toLowerCase(), f = all.filter(function (r) { return !q || (r[1] + " " + r[2] + " " + r[0]).toLowerCase().indexOf(q) >= 0; });
            list.textContent = "";
            f.slice(0, shown).forEach(function (r) {
                var b = el("button", "", [el("b", "", r[1] || r[0]), el("em", "", r[2])], function () { close(); done(useFamily ? (r[1] || r[0]) : r[0]); });
                b.firstChild.style.fontFamily = '"' + (r[1] || r[0]) + '",system-ui'; list.appendChild(b);
            });
            if (f.length > shown) { list.appendChild(el("button", "more", "Show more (" + (f.length - shown) + ")", function () { shown += 80; draw(); })); }
            info.textContent = all.length ? f.length + " of " + all.length + " fonts" : "No fonts found.";
        }
        inp.oninput = function () { shown = 60; draw(); };
        function scan(force) { info.textContent = "Scanning your fonts..."; loadFonts(force).then(function (r) { all = r.slice().sort(function (a, b) { return (a[1] + a[2]).localeCompare(b[1] + b[2]); }); draw(); }, function (e) { info.textContent = "Could not scan: " + (e && e.message || e); }); }
        popup([el("h2", "", title), inp, info, list, el("div", "btns", [el("button", "btn", "Scan again", function () { scan(true); }), el("button", "btn", "Cancel", close)])]);
        layer.querySelector(".box").style.maxWidth = "420px"; layer.querySelector(".btns").style.marginTop = "10px"; inp.focus(); scan(false);
    }
    function dropStyle(k, i) {
        var c = lsGet("aio_custom", {}), j = i - BASEN[k]; if (c[k] && c[k][j]) { c[k][j].del = true; lsSet("aio_custom", c); }
        var h = lsGet("aio_hide", {}); h[k + "|" + i] = 1; lsSet("aio_hide", h);
    }
    var DEF_C = { acc1: "#ff5a1f", acc2: "#f5122d", bg: "#141415", side: "#101011", field: "#1f1f21", text: "#f4f4f5", dim: "#a3a3a8" };
    function design() { return lsGet("aio_design", {}); }
    function shade(h, f) { var c = unhex(h) || [0.5, 0.5, 0.5]; return hex(c.map(function (x) { return x * f; })); }
    function lift(h, f) { var c = unhex(h) || [0.5, 0.5, 0.5]; return hex(c.map(function (x) { return x + (1 - x) * f; })); }
    function applyDesign() {
        var d = design(), c = Object.assign({}, DEF_C, d.c || {}), r = document.documentElement.style;
        r.setProperty("--bg", c.bg); r.setProperty("--side", c.side); r.setProperty("--field", c.field); r.setProperty("--hover", lift(c.field, 0.08)); r.setProperty("--line", lift(c.bg, 0.1));
        r.setProperty("--text", c.text); r.setProperty("--dim", c.dim); r.setProperty("--red", c.acc2);
        r.setProperty("--grad", "linear-gradient(120deg," + c.acc1 + " 0%," + c.acc2 + " 55%," + shade(c.acc2, 0.5) + " 100%)");
        r.setProperty("--gradx", "linear-gradient(90deg," + shade(c.acc2, 0.55) + "," + c.acc2 + " 55%," + c.acc1 + ")");
        var f = d.font ? '"' + d.font + '",system-ui,sans-serif' : ""; document.body.style.fontFamily = f; document.documentElement.style.fontFamily = f;
        document.body.style.zoom = d.zoom && d.zoom !== 100 ? d.zoom / 100 : "";
        var st = document.getElementById("aio-design-css"); if (!st) { st = document.createElement("style"); st.id = "aio-design-css"; document.head.appendChild(st); }
        st.textContent = d.rad !== undefined && d.rad !== "" ? "button,.btn,input[type=text],input[type=number],textarea,select,.box,.stage,.items canvas,.folder,.found{border-radius:" + d.rad + "px!important}" : "";
    }

    // ------------------------------------------------------------ Design: change anything about the panel
    function designPage() {
        var d = design(); d.c = d.c || {};
        function save() { lsSet("aio_design", d); applyDesign(); }
        function sec(t, kids) { return el("section", "dz", [el("h2", "", t)].concat(kids)); }
        function num(label, min, max, val, def, fn, unit) {
            var inp = el("input"); inp.type = "range"; inp.min = min; inp.max = max; inp.value = val; var out = el("b", "", String(val) + unit);
            inp.oninput = function () { out.textContent = inp.value + unit; fn(Number(inp.value)); };
            return el("div", "dzrow", [el("label", "", label), inp, out]);
        }
        var swatches = [["acc1", "Accent start"], ["acc2", "Accent end"], ["bg", "Background"], ["side", "Side bar"], ["field", "Fields"], ["text", "Text"], ["dim", "Soft text"]];
        var cols = sec("Colours", [el("div", "dzsw", swatches.map(function (q) {
            var cur = d.c[q[0]] || DEF_C[q[0]], b = el("button", "swb", [el("i"), q[1]], function () { colour(unhex(d.c[q[0]] || DEF_C[q[0]]) || [1, 1, 1], function (c) { d.c[q[0]] = hex(c); save(); render(); }); });
            b.firstChild.style.background = cur; return b;
        }))]);
        var fonts = ["", "Segoe UI", "Arial", "Verdana", "Trebuchet MS", "Georgia", "Tahoma", "Calibri", "Consolas", "Courier New"];
        var fsel = el("select"); fonts.forEach(function (f) { var o = el("option", "", f || "Default"); o.value = f; if ((d.font || "") === f) { o.selected = true; } fsel.appendChild(o); });
        var fcus = el("input"); fcus.type = "text"; fcus.placeholder = "or type any font name"; fcus.value = fonts.indexOf(d.font || "") < 0 ? d.font : "";
        fsel.onchange = function () { d.font = fsel.value; fcus.value = ""; save(); };
        fcus.onchange = function () { d.font = fcus.value.replace(/^\s+|\s+$/g, ""); save(); render(); };
        var fbtn = el("button", "btn", "All my fonts", function () { fontPicker("Panel font", true, function (f) { d.font = f; save(); render(); }); });
        var look = sec("Text and shape", [el("div", "dzrow", [el("label", "", "Font"), fsel, fcus, fbtn]),
            num("Panel size", 70, 160, d.zoom || 100, 100, function (v) { d.zoom = v; save(); }, "%"),
            num("Roundness", 0, 24, d.rad === undefined || d.rad === "" ? 6 : d.rad, 6, function (v) { d.rad = v; save(); }, " px")]);

        // tools: name, icon, shown, inside another tool, order
        var all = railKeys(), nest = NEST(), hid = hiddenTools(), icons = Object.keys(ICON).filter(function (k) { return ["update", "folder", "pen", "design"].indexOf(k) < 0; });
        var hasKids = {}; Object.keys(nest).forEach(function (c) { hasKids[nest[c]] = true; });
        var trows = all.map(function (k, idx) {
            var name = el("input"); name.type = "text"; name.value = nm(k); name.onchange = function () { setName(k, name.value.replace(/^\s+|\s+$/g, "").slice(0, 40)); render(); };
            var ic = el("select"); icons.forEach(function (n) { var o = el("option", "", n); o.value = n; if (iconOf(k) === n) { o.selected = true; } ic.appendChild(o); });
            ic.onchange = function () { var o = lsGet("aio_icons", {}); o[k] = ic.value; lsSet("aio_icons", o); render(); };
            var inside = el("select"), o0 = el("option", "", "Top level"); o0.value = ""; inside.appendChild(o0);
            all.forEach(function (q) { if (q !== k && !nest[q] && !hasKids[k]) { var o = el("option", "", "Inside " + nm(q)); o.value = q; if (nest[k] === q) { o.selected = true; } inside.appendChild(o); } });
            inside.onchange = function () { var n = NEST(); if (inside.value) { n[k] = inside.value; } else { delete n[k]; } lsSet("aio_nest", n); render(); };
            var show = el("input"); show.type = "checkbox"; show.checked = !hid[k]; show.title = "Show in the side bar";
            show.onchange = function () { var h = hiddenTools(); if (show.checked) { delete h[k]; } else { h[k] = 1; } lsSet("aio_hidden_tools", h); render(); };
            function move(dir) { var a = railKeys(), j = a.indexOf(k), t = j + dir; if (t < 0 || t >= a.length) { return; } a.splice(j, 1); a.splice(t, 0, k); lsSet("aio_order", a); render(); }
            var grip = el("span", "grip", "\u22ee\u22ee"); grip.title = "Drag: top or bottom edge of another row moves it there, the middle puts it inside";
            var row = el("div", "dzt", [grip, show, name, ic, inside, el("button", "btn", "Up", function () { move(-1); }), el("button", "btn", "Down", function () { move(1); })]);
            row.setAttribute("data-k", k); grip.onpointerdown = function (e) { dragTool(e, row, k, ".dzt[data-k]"); };
            if (nest[k]) { row.classList.add("kid"); }
            return row;
        });
        var toolsSec = sec("Tools", [el("p", "hint", "Drag a row by the dots: drop it on the middle of another row to put it inside, or on its top or bottom edge to move it there. Tools inside another are shown indented.")].concat(trows));

        // styles of one tool
        var cur = S.dz && UI[S.dz] ? S.dz : all[0], ssel = el("select");
        all.forEach(function (k) { var o = el("option", "", nm(k)); o.value = k; if (k === cur) { o.selected = true; } ssel.appendChild(o); });
        ssel.onchange = function () { S.dz = ssel.value; render(); };
        var hide = lsGet("aio_hide", {}), cm = modOf(cur);
        var srows = cm.presets.map(function (p, i) {
            if (hide[cur + "|" + i] && i >= BASEN[cur]) { return null; }
            var name = el("input"); name.type = "text"; name.value = pn(cur, i, p[0]); name.onchange = function () { setName(cur + "|" + i, name.value.replace(/^\s+|\s+$/g, "").slice(0, 40)); render(); };
            var show = el("input"); show.type = "checkbox"; show.checked = !hide[cur + "|" + i]; show.title = "Show in the list";
            show.onchange = function () { var h = lsGet("aio_hide", {}); if (show.checked) { delete h[cur + "|" + i]; } else { h[cur + "|" + i] = 1; } lsSet("aio_hide", h); render(); };
            return el("div", "dzt dzs", [show, name, i >= BASEN[cur] ? el("button", "btn", "Delete", function () { dropStyle(cur, i); render(); }) : el("span", "hint", "built in")]);
        });
        var stylesSec = sec("Styles", [el("div", "dzrow", [el("label", "", "Tool"), ssel]), el("p", "hint", "Untick to hide a style. Styles you saved can be deleted. To make a new one, set up any tool and press Save as style.")].concat(srows));

        var reset = el("button", "btn", "Reset the whole design", function () {
            ["aio_design", "aio_order", "aio_names", "aio_icons", "aio_nest", "aio_hidden_tools", "aio_hide", "aio_fxfolder", "aio_ufold", "aio_fmap"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
            applyDesign(); render(); toast("Everything is back to the original look.");
        });
        return el("main", "design", [el("h1", "", "Design"), el("p", "hint", "Everything here changes only this panel and is kept on this computer."), cols, look, toolsSec, stylesSec, reset]);
    }

    // drag a tool with the mouse: drop on the top or bottom edge of another to move it there, drop on its middle to put it inside
    function dragTool(e, src, k, sel) {
        if (e.button !== 0) { return; }
        var sy = e.clientY, moving = false, tgt = null, mode = "";
        function clear() { [].forEach.call(document.querySelectorAll(".dbefore,.dafter,.dinto"), function (x) { x.classList.remove("dbefore", "dafter", "dinto"); }); }
        function mv(ev) {
            if (!moving && Math.abs(ev.clientY - sy) < 8) { return; }
            moving = true; src.classList.add("drag"); clear(); tgt = null;
            var t = document.elementFromPoint(ev.clientX, ev.clientY), tb = t && t.closest ? t.closest(sel) : null;
            if (!tb || tb === src) { return; }
            var r = tb.getBoundingClientRect(), f = (ev.clientY - r.top) / Math.max(1, r.height);
            tgt = tb.getAttribute("data-k"); mode = f < 0.28 ? "before" : f > 0.72 ? "after" : "into";
            tb.classList.add(mode === "before" ? "dbefore" : mode === "after" ? "dafter" : "dinto");
        }
        function up() {
            document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
            src.classList.remove("drag"); clear();
            if (!moving) { return; }
            S.noClick = true; setTimeout(function () { S.noClick = false; }, 0);
            if (tgt) { dropTool(k, tgt, mode); }
        }
        document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    }
    function dropTool(k, to, mode) {
        var n = NEST();
        if (mode === "into") {
            var kids = Object.keys(n).some(function (c) { return n[c] === k; });
            if (n[to] || kids) { toast(kids ? "This tool already has tools inside it." : "That tool is inside another one already.", true); return; }
            n[k] = to; lsSet("aio_nest", n); render(); return;
        }
        delete n[k]; lsSet("aio_nest", n);
        var a = railKeys().filter(function (q) { return q !== k; }), j = a.indexOf(to); a.splice(mode === "after" ? j + 1 : j, 0, k); lsSet("aio_order", a); render();
    }

    // ------------------------------------------------------------ check for updates
    function updates() {
        var U = window.AIOUpdate, msg = el("p", "hint", "Checking..."), btns = el("div", "btns", []);
        popup([el("h2", "", "Updates"), msg, btns]);
        function done(label) { btns.textContent = ""; btns.appendChild(el("button", "btn", label || "Close", close)); btns.appendChild(el("button", "btn", "Reset order and names", function () { lsSet("aio_order", []); lsSet("aio_names", {}); close(); render(); })); }
        if (!U) { msg.textContent = "Updates are switched off in this build."; done(); return; }
        U.check().then(function (r) {
            if (!r.newer) { msg.textContent = "You have the latest version (" + (r.current || "installed") + ")."; done(); return; }
            msg.textContent = "A new version is ready (" + r.latest + "). Your version: " + (r.current || "installed") + ".";
            btns.textContent = "";
            btns.appendChild(el("button", "btn", "Update now", function () {
                msg.textContent = "Downloading..."; btns.textContent = "";
                U.apply().then(function () { msg.textContent = "Updated. Reloading the panel..."; setTimeout(function () { location.reload(); }, 700); }, function (e) { msg.textContent = "Update failed: " + e.message; done(); });
            }));
            btns.appendChild(el("button", "btn", "Later", close));
        }, function () { msg.textContent = "Could not reach the update site. Check the internet and try again."; done(); });
    }

    var big;
    function render() {
        app.textContent = "";
        var act = NEST()[S.key] || S.key, hid0 = hiddenTools(), nest0 = NEST();
        app.appendChild(el("nav", "rail", railKeys().filter(function (k) { return !hid0[k] && !(nest0[k] && UI[nest0[k]]); }).concat("tools", "design").map(function (k) {
            var b = el("button", act === k ? "on" : "", [icon(iconOf(k)), el("span", "", nm(k))], function () { if (S.noClick) { return; } if (S.key !== k) { choose(k); } });
            b.setAttribute("aria-pressed", act === k); b.setAttribute("title", k === "tools" || k === "design" ? "" : "Drag to move. Double-click to rename.");
            if (k !== "tools" && k !== "design") {
                // moved with the mouse itself: the browser's own drag and drop is not reliable inside After Effects
                b.setAttribute("data-k", k);
                b.onpointerdown = function (e) { dragTool(e, b, k, ".rail button[data-k]"); };
                b.ondblclick = function () { renameBox("Name of this tool", nm(k), k); };
            }
            return b;
        }).concat(el("button", "", [icon("update"), el("span", "", "Updates")], updates))));
        if (S.key === "design") { app.appendChild(designPage()); return; }
        var tools = S.key === "tools", m = tools ? null : modOf(S.key), rows = tools ? TOOLS : m.presets;
        var LK = tools ? "tools" : (NEST()[S.key] || S.key), hid = lsGet("aio_hide", {}), nest = NEST();
        var groups = [LK].concat(tools ? [] : Object.keys(nest).filter(function (c) { return nest[c] === LK && UI[c] && !hiddenTools()[c]; }));
        function itemsOf(gk) {
            var gm = gk === "tools" ? null : modOf(gk), grows = gk === "tools" ? TOOLS : gm.presets;
            return grows.map(function (p, i) {
                if (hid[gk + "|" + i]) { return null; }
                var v = gk === "tools" ? { i: i } : presetVals(gm, i);
                if (gk === "text") { v.text = p[0] === "Words slide" ? "One two" : "Abcde"; v.size = 420; }
                if (gk === "typer") { v.text = "Abcd"; v.size = 420; }
                if (gk === "fxtext") { v.text = /^(Words|Colour|Text)/.test(p[0]) ? "One two" : "Abcde"; v.size = 420; }
                if (gk === "echo") { v.text = "No\nLimits"; v.size = 330; }
                if (gk === "glow") { v.size = 260; v.bw = 900; v.bh = 560; }
                if (gk === "boxrev") { v.text = "Word"; v.size = 330; }
                if (gk === "marker") { v.text = "Mark"; v.size = 380; }
                if (gk === "ticker") { v.size = Math.min(v.size, 340); if (v.mode === 1) { v.slide = 0; } v.label = ""; }
                if (gk === "captions") { v.cues = [[0, 1.5, "Say it loud"]]; v.max = Math.min(3, v.max); v.size = v.max === 1 ? 460 : 290; v.sw *= 2.2; v.y = 50; v.width = 100; v.rad = 40; }
                var zoom = gk === "three" ? 1.7 : gk === "carousel" ? (v.layout >= 6 ? 0.9 : 1.2) : 1;
                var pb = el("button", gk === S.key && i === S.preset ? "on" : "", [canvas(function () { return { key: gk === "tools" ? "tool" : gk, vals: v, pics: [], zoom: zoom }; }, true), el("span", "", pn(gk, i, p[0]))], function () {
                    if (gk !== S.key) { choose(gk); S.preset = i; setMany(copy(p[1])); return; }
                    S.preset = i; if (tools) { render(); } else { setMany(copy(p[1])); }
                });
                pb.setAttribute("title", "Double-click to rename"); pb.ondblclick = function () { renameBox("Name of this style", pn(gk, i, p[0]), gk + "|" + i); };
                if (gk === "tools") { return pb; }
                var mv = el("button", "mv", [icon("folder")], function () { moveTo(gk, i); }); mv.setAttribute("title", "Move to a folder"); mv.setAttribute("aria-label", "Move to a folder");
                var w = el("div", "iw", [pb, mv]); w.fid = lsGet("aio_fmap", {})[gk + "|" + i] || ""; return w;
            });
        }
        var list = el("div", "items");
        function folderName(gk) { var n = lsGet("aio_names", {})["f|" + gk]; return n || (gk === "fxtext" ? (function () { try { return localStorage.getItem("aio_fxfolder") || ""; } catch (e0) { return ""; } })() || "My animations" : gk === LK && groups.length === 1 ? "Animations" : nm(gk)); }
        if (tools) { itemsOf(LK).forEach(function (b) { if (b) { list.appendChild(b); } }); }
        else {
            // folders: click to fold, pencil to give the folder your own name
            S.shut = S.shut || {};
            groups.forEach(function (gk) {
                var all = itemsOf(gk).filter(function (b) { return b; }), mine = uf(gk), ids = mine.map(function (f) { return f.id; });
                var main = all.filter(function (b) { return ids.indexOf(b.fid) < 0; }), open = !S.shut[gk], fn = folderName(gk);
                list.appendChild(el("div", "folder" + (open ? " open" : ""), [
                    el("button", "fhead", [icon("folder"), el("b", "", fn), el("em", "", String(main.length))], function () { S.shut[gk] = open; render(); }),
                    el("button", "fedit", [icon("pen")], function () { renameBox("Folder name", fn, "f|" + gk); })]));
                var grid = el("div", "fgrid", main); if (!open) { grid.style.display = "none"; } list.appendChild(grid);
                mine.forEach(function (f) {
                    var kids = all.filter(function (b) { return b.fid === f.id; }), k = gk + "|" + f.id, op = !S.shut[k], nmv = lsGet("aio_names", {})["f|" + f.id] || f.name;
                    list.appendChild(el("div", "folder" + (op ? " open" : ""), [
                        el("button", "fhead", [icon("folder"), el("b", "", nmv), el("em", "", String(kids.length))], function () { S.shut[k] = op; render(); }),
                        el("button", "fedit", [icon("pen")], function () { renameBox("Folder name", nmv, "f|" + f.id); }),
                        el("button", "fedit", "\u00d7", function () { dropFolder(gk, f.id); })]));
                    var g2 = el("div", "fgrid", kids); if (!op) { g2.style.display = "none"; } list.appendChild(g2);
                });
            });
        }
        var tb = tools ? [] : [el("button", "btn", [icon("folder"), "New folder"], function () { newFolder(LK); })];
        if (S.key === "fxtext") { tb.push(el("button", "btn", "Add .ffx preset", addFfx)); }
        app.appendChild(el("section", "list", [el("h2", "", nm(LK))].concat(tb.length ? [el("div", "ltools", tb)] : [], [list])));

        var set = el("section", "set"); set.id = "set";
        big = canvas(function () { var fr = !tools && S.key === "carousel" && S.vals.layout === 8, pa = !tools && S.key === "carousel" && S.vals.layout === 9; return tools ? { key: "tool", vals: { i: S.preset }, pics: [] } : { key: S.key, vals: fr ? Object.assign({}, S.vals, { sel: S.sel }) : pa ? Object.assign({}, S.vals, { showPath: true, psel: S.psel }) : S.vals, pics: images(), frame: S.frame, still: fr && performance.now() < S.editUntil }; });
        sizeStage(); dragging();
        app.appendChild(el("main", "detail", [
            el("div", "slot"),
            el("header", "bar", [el("h1", "", S.preset >= 0 ? pn(S.key, S.preset, rows[S.preset][0]) : nm(S.key)), el("button", "icon", "Replay", function () { big.player.restart(); }),
                tools ? null : el("button", "icon", "Reset", function () { var v = presetVals(m, Math.max(0, S.preset)), keep = S.vals; ["pic", "px", "py", "pz", "pr", "cues"].forEach(function (k) { if (k in v) { v[k] = keep[k]; } }); setMany(v); })]),
            el("div", "body", [el("div", "stage", big), set]),
            el("footer", "foot")
        ]));
        if (tools) { set.appendChild(el("p", "lead", TOOLS[S.preset][1] + ".")); } else { settings(); }
        foot(); found();
        var on = list.querySelector(".on"); if (on) { on.scrollIntoView({ block: "nearest", inline: "nearest" }); }
    }
    // the preview has the same shape as the open comp; tall ones stay small enough to leave room for settings
    function sizeStage() { if (!big || S.key === "design") { return; } var f = S.key !== "tools" && S.frame || [1920, 1080]; big.style.width = f[0] / f[1] < 1.5 ? "min(100%, " + Math.round((innerWidth >= 1000 ? 520 : 280) * f[0] / f[1]) + "px)" : "100%"; }
    window.addEventListener("resize", sizeStage);
    // offer to edit an animation of ours that is selected in the timeline
    function found() {
        var s = document.querySelector(".slot"); if (!s) { return; } s.textContent = "";
        if (S.found && S.found.id !== S.rig) { s.appendChild(el("div", "found", [el("p", "", "You selected a " + nm(S.found.key) + " animation."), el("button", "btn", "Edit it", openFound)])); }
    }
    function needsPics() { return !S.pics.length && ((S.key === "match" && S.vals.mode === 1) || (S.key === "prox" && S.vals.el === 4)); }
    function needsCues() { return S.key === "captions" && !S.vals.cues.length; }
    function foot() {
        var f = document.querySelector(".foot"); if (!f) { return; } f.textContent = "";
        if (S.key === "tools") { f.appendChild(el("button", "main", "Run", function () { var n = TOOLS[S.preset][0]; call("tool", S.preset).then(function () { toast("Done: " + n); }, fail); })); return; }
        if (S.key !== "design") { f.appendChild(el("button", "btn", "Save as style", function () {
            var inp = el("input"); inp.type = "text"; inp.value = "My style"; inp.setAttribute("aria-label", "Style name");
            function ok() { var n = inp.value.replace(/^\s+|\s+$/g, "").slice(0, 40); if (n) { close(); saveStyle(n); } }
            inp.onkeydown = function (e) { if (e.key === "Enter") { ok(); } };
            popup([el("h2", "", "Save these settings as a style"), el("p", "hint", "It joins the list of " + nm(S.key) + " with the name you choose."), inp, el("div", "btns", [el("button", "btn", "Save", ok)])]); layer.querySelector(".btns").style.marginTop = "10px"; inp.focus(); inp.select();
        })); }
        if (S.rig) {
            f.appendChild(el("div", "linked" + (S.busy ? " busy" : ""), [el("b"), S.busy ? "Updating..." : "In timeline, updates live"]));
            f.appendChild(el("button", "btn", "Add another", function () { S.rig = null; S.focus = null; create(); }));
            f.appendChild(el("button", "btn", "Remove", function () { call("remove", S.rig).then(function () { S.rig = null; toast("Removed. Ctrl+Z in After Effects brings it back."); foot(); settings(); }, fail); }));
        } else {
            var b = el("button", "main", S.busy ? "Adding..." : needsPics() ? "Choose pictures" : needsCues() ? "Choose subtitles" : "Add to timeline", needsPics() ? importPics : needsCues() ? openSubs : create); b.disabled = S.busy; f.appendChild(b);
        }
    }


    // ------------------------------------------------------------ free carousel: place every card yourself
    function cards() { var v = S.vals; return AIO_SCHEMA.placeParse(v.place, Math.min(v.count, 16), v.cw, v.ch); }
    function saveCards(a, quiet) { S.vals.place = AIO_SCHEMA.placeStr(a); S.editUntil = performance.now() + 1800; if (quiet) { return; } push(["place"]); }
    function cardEditor() {
        var v = S.vals, a = cards(), n = a.length; S.sel = Math.min(S.sel, n - 1);
        var arr = el("div", "seg wide", AIO_SCHEMA.ARRANGE.map(function (t, k) { return el("button", "", t, function () { saveCards(AIO_SCHEMA.arrange(k, n, v.cw, v.ch)); }); }));
        var chips = el("div", "chips", a.map(function (c, i) { return el("button", i === S.sel ? "on" : "", String(i + 1), function () { S.sel = i; S.editUntil = performance.now() + 1800; settings(); }); }));
        var c = a[S.sel], fields = [["Across", 0, 1], ["Up / down", 1, 1], ["Size %", 2, 1], ["Turn", 3, 1], ["Front order", 4, 1], ["Comes in later (s)", 5, 0.05]];
        var ed = el("div", "ed", fields.map(function (f) {
            var i = el("input"); i.type = "number"; i.step = f[2]; i.value = c[f[1]]; i.setAttribute("aria-label", "Card " + (S.sel + 1) + " " + f[0]);
            i.onchange = function () { var q = Number(i.value); if (!isFinite(q)) { i.value = c[f[1]]; return; } if (f[1] === 2) { q = Math.max(5, q); } if (f[1] === 5) { q = Math.max(0, q); } a[S.sel][f[1]] = q; saveCards(a); };
            return el("label", "", [f[0], i]);
        }));
        return el("div", "pics", [el("p", "hint", "Drag a card in the preview to move it. Mouse wheel changes its size, Shift + wheel turns it. Up to 16 cards."), el("h2", "", "Arrange all cards like"), arr, el("h2", "", "Card " + (S.sel + 1)), chips, ed]);
    }

    function m0() { return modOf("carousel"); }
    function pathPts() { return AIO_SCHEMA.pathParse(S.vals.path); }
    function pathView() { return AIO_SCHEMA.pathGroup(pathPts(), S.vals); }
    function savePath(a, quiet) { S.vals.path = AIO_SCHEMA.pathStr(a); if (!quiet) { push(["path"]); } }
    function pathEditor() {
        var a = pathPts();
        var kinds = el("div", "seg wide", AIO_SCHEMA.PATHS.map(function (t, k) { return el("button", "", t, function () { S.psel = 0; var c = k === 1 || k === 4; S.vals.closed = c; savePath(AIO_SCHEMA.pathMake(k), true); push(["path", "closed"]); }); }));
        var reset = el("button", "btn", "Reset path", function () {
            var base = S.preset >= 0 ? presetVals(m0(), S.preset) : presetVals(m0(), 0);
            var ids = ["path", "pox", "poy", "psc", "prt", "curve", "closed", "orient", "ang"];
            ids.forEach(function (k) { S.vals[k] = base[k]; }); S.psel = 0; settings(); push(ids);
        });
        var add = el("button", "btn", "Add a point", function () { var n = a.length, p = a[n - 1], q = a[n - 2] || p; if (n < 12) { a.push([Math.round((p[0] + (p[0] - q[0]) * 0.8)), Math.round(p[1] + (p[1] - q[1]) * 0.8)]); S.psel = a.length - 1; savePath(a); } });
        var del = el("button", "btn", "Remove last point", function () { if (a.length > 3) { a.pop(); S.psel = Math.min(S.psel, a.length - 1); savePath(a); } });
        return el("div", "pics", [el("p", "hint", "All cards ride ONE path. Drag the dots here to bend it. After it is in the timeline, move the Path point crosshairs of the controller layer in the comp window, or use the sliders in its Effect Controls."), el("h2", "", "Start from a shape"), kinds, el("div", "row", [add, del]), el("div", "row", [reset])]);
    }
    function dragging() {
        var drag = null, tm;
        function spot(e) { var r = big.getBoundingClientRect(), f = S.frame || [1920, 1080]; return [(e.clientX - r.left) / r.width * f[0] - f[0] / 2, (e.clientY - r.top) / r.height * f[1] - f[1] / 2]; }
        function free() { return S.key === "carousel" && S.vals && S.vals.layout === 8; }
        function onPath() { return S.key === "carousel" && S.vals && S.vals.layout === 9; }
        function near(p) { var a = pathView(), best = -1, bd = 90 * 90, mid = Math.round((a.length - 1) / 2), vis = [0, mid, a.length - 1]; a.forEach(function (q, i) { if (vis.indexOf(i) < 0) { return; } var d = (q[0] - p[0]) * (q[0] - p[0]) + (q[1] - p[1]) * (q[1] - p[1]); if (d < bd) { bd = d; best = i; } }); return best; }
        function hit(p) {
            var v = S.vals, a = cards(), idx = a.map(function (c, i) { return i; }).sort(function (q, w) { return a[q][4] - a[w][4]; }); // front first
            for (var k = 0; k < idx.length; k++) {
                var c = a[idx[k]], dx = p[0] - c[0], dy = p[1] - c[1], r = -c[3] * Math.PI / 180, x = dx * Math.cos(r) - dy * Math.sin(r), y = dx * Math.sin(r) + dy * Math.cos(r);
                if (Math.abs(x) <= v.cw / 2 * c[2] / 100 && Math.abs(y) <= v.ch / 2 * c[2] / 100) { return idx[k]; }
            }
            return -1;
        }
        big.style.touchAction = "none";
        big.addEventListener("pointerdown", function (e) {
            if (onPath()) { var pp = spot(e), j = near(pp); if (j >= 0) { S.psel = j; drag = { path: true, i: j, a: pathPts() }; big.setPointerCapture(e.pointerId); e.preventDefault(); } return; }
            if (!free()) { return; } var p = spot(e), i = hit(p); if (i < 0) { return; }
            S.sel = i; var c = cards()[i]; drag = { i: i, dx: p[0] - c[0], dy: p[1] - c[1], a: cards() }; S.editUntil = performance.now() + 1800; big.setPointerCapture(e.pointerId); e.preventDefault();
        });
        big.addEventListener("pointermove", function (e) {
            if (onPath()) { if (drag && drag.path) { var q = AIO_SCHEMA.pathGroup([spot(e)], S.vals, true)[0]; drag.a[drag.i] = [Math.round(q[0]), Math.round(q[1])]; savePath(drag.a, true); } else { big.style.cursor = near(spot(e)) >= 0 ? "grab" : ""; } return; }
            if (!free()) { big.style.cursor = ""; return; }
            if (!drag) { big.style.cursor = hit(spot(e)) >= 0 ? "grab" : ""; return; }
            var p = spot(e); drag.a[drag.i][0] = Math.round(p[0] - drag.dx); drag.a[drag.i][1] = Math.round(p[1] - drag.dy); saveCards(drag.a, true);
        });
        function up() { if (!drag) { return; } var a = drag.a, pth = drag.path; drag = null; if (pth) { savePath(a); } else { saveCards(a); } }
        big.addEventListener("pointerup", up); big.addEventListener("pointercancel", up);
        big.addEventListener("wheel", function (e) {
            if (!free()) { return; } e.preventDefault(); var a = cards(), c = a[S.sel]; if (!c) { return; }
            if (e.shiftKey) { c[3] = Math.round(c[3] + (e.deltaY > 0 ? 3 : -3)); } else { c[2] = Math.max(5, Math.round(c[2] * (e.deltaY > 0 ? 0.95 : 1.05))); }
            saveCards(a, true); clearTimeout(tm); tm = setTimeout(function () { push(["place"]); }, 350);
        }, { passive: false });
    }

    // ------------------------------------------------------------ settings
    function settings() {
        var box = document.getElementById("set"); if (!box) { return; }
        var y = box.scrollTop, cy = box.querySelector(".cues"), m = modOf(S.key), u = UI[S.key], hide = HIDE[S.key] || [], cyTop = cy ? cy.scrollTop : 0; box.textContent = "";
        function shown(p) {
            if (hide.indexOf(p.id) >= 0 || (u.when[p.id] && !u.when[p.id](S.vals))) { return false; }
            if (S.pics.length && ((/^c[123]$/.test(p.id) && (S.key === "grid" || S.key === "carousel")) || p.id === "fill")) { return false; }
            return true;
        }
        if (m.pics && !(S.key === "typer" && (S.vals.cur < 3 || S.vals.cur === 5)) && !(S.key === "match" && S.vals.mode === 0) && !(S.key === "prox" && S.vals.el !== 4) && !(S.key === "three" && (S.vals.shape === 1 || S.vals.shape === 3))) { box.appendChild(picBox()); }
        if (S.key === "captions") { box.appendChild(subsBox()); }
        if (S.key === "fx" && !S.rig) { box.appendChild(el("p", "hint", "Choose the look, then select the layers in the After Effects timeline and press Add to timeline. The effects go on those layers and stay editable here or in Effect Controls.")); }
        if (S.key === "boxlay" && !S.rig) { box.appendChild(el("p", "hint", "Select the layers in the After Effects timeline first (shapes, pictures, comps, text). Each one gets a box of its size that is replaced by the layer.")); }
        if (S.key === "carousel" && S.vals.layout === 8) { box.appendChild(cardEditor()); }
        if (S.key === "carousel" && S.vals.layout === 9) { box.appendChild(pathEditor()); }
        u.main.forEach(function (id) { var p = m.params.filter(function (q) { return q.id === id; })[0]; if (shown(p)) { box.appendChild(row(p)); } });
        box.appendChild(el("button", "more" + (S.more ? " open" : ""), [icon("open"), "More settings"], function () { S.more = !S.more; settings(); }));
        if (S.more) {
            ["Look", "Movement", "Timing", "Glow & colour"].forEach(function (h, s) {
                var r = m.params.filter(function (p) { return p.sec === s && u.main.indexOf(p.id) < 0 && shown(p); });
                if (r.length) { box.appendChild(el("h2", "", h)); r.forEach(function (p) { box.appendChild(row(p)); }); }
            });
        }
        box.scrollTop = y; if (cy && box.querySelector(".cues")) { box.querySelector(".cues").scrollTop = cyTop; }
    }
    function row(p) {
        var v = S.vals, name = (S.key !== "prox" || p.id !== "size") && NAMES[p.id] || p.label;
        if (S.key === "carousel" && p.id === "count" && (v.layout === 6 || v.layout === 7)) { name = "Cards per row"; } if (S.key === "carousel" && v.layout === 9 && p.id === "ang") { name = "Extra turn"; } if (S.key === "carousel" && v.layout === 9 && p.id === "cs") { name = "Size of ALL cards %"; } if (S.key === "three" && p.id === "c2") { name = "Shadow colour"; } if (S.key === "three" && p.id === "w" && v.shape) { name = "Size"; }
        if (S.key === "grid" && p.id === "c1" || S.key === "carousel" && p.id === "c1") { name = "Colour 1"; }
        var lab = el("label", "", name), r = el("div", "row", lab), c;
        if (p.type === "num") {
            var fix = function (n) { return p.whole ? Math.round(n) : Math.round(n * 100) / 100; };
            var sl = el("input"); sl.type = "range"; sl.min = p.min; sl.max = p.max; sl.step = p.whole ? 1 : (p.max - p.min <= 10 ? 0.01 : 1); sl.setAttribute("aria-label", name);
            var nb = el("input", "num"); nb.type = "text"; nb.setAttribute("aria-label", name + " value");
            var show = function () { var n = fix(v[p.id]); nb.value = n; sl.value = n; sl.style.setProperty("--p", Math.max(0, Math.min(100, (n - p.min) / (p.max - p.min) * 100)) + "%"); };
            sl.oninput = function () { v[p.id] = Number(sl.value); show(); };
            sl.onchange = function () { push([p.id]); };
            nb.onchange = function () { var n = parseFloat(nb.value.replace(",", ".")); if (isNaN(n)) { show(); return; } n = fix(n); if (!p.live) { n = Math.max(p.min, Math.min(p.max, n)); } v[p.id] = n; show(); push([p.id]); };
            nb.onfocus = function () { nb.select(); }; nb.onkeydown = function (e) { if (e.key === "Enter") { nb.blur(); } };
            show(); r.appendChild(sl); r.appendChild(nb); return r;
        }
        if (p.type === "bool") {
            c = el("button", "switch" + (v[p.id] ? " on" : ""), null, function () { v[p.id] = !v[p.id]; c.className = "switch" + (v[p.id] ? " on" : ""); c.setAttribute("aria-checked", v[p.id]); push([p.id]); });
            c.setAttribute("role", "switch"); c.setAttribute("aria-checked", !!v[p.id]); c.setAttribute("aria-label", name);
        } else if (p.type === "list") {
            r.className = "row top";
            c = el("div", "seg wide", p.items.map(function (t, i) { return el("button", v[p.id] === i ? "on" : "", p.id === "ease" ? [curve(S.key === "reveal" ? [0, 1, 5][i] : i), t] : t, function () { v[p.id] = i; push([p.id]); }); }));
        } else if (p.type === "color") {
            var d = el("button", "dot", null, function () { colour(v[p.id], function (n) { v[p.id] = n; d.style.background = Preview.css(n); push([p.id]); }); });
            d.style.background = Preview.css(v[p.id]); d.setAttribute("aria-label", name); c = d;
        } else {
            c = el(p.lines > 1 ? "textarea" : "input", "wide"); if (p.lines > 1) { c.rows = 2; r.className = "row top"; } else { c.type = "text"; }
            c.dir = "auto"; c.value = v[p.id]; c.setAttribute("aria-label", name);
            if (p.id === "font") { c.placeholder = "Leave empty: use the Character panel"; }
            var tm; c.oninput = function () {
                v[p.id] = c.value;
                // Arabic letters join, so splitting them one by one would break the word
                if (S.key === "text" && p.id === "text" && v.unit === 0 && /[\u0600-\u06FF]/.test(c.value)) { v.unit = 1; push(["unit"], true); toast("Arabic text moves word by word so the letters stay joined."); }
                clearTimeout(tm); if (c.value) { tm = setTimeout(function () { push([p.id], true); }, 700); }
            };
        }
        r.appendChild(c);
        if (p.type === "text" && p.id === "font") {
            c.classList.remove("wide"); c.style.gridColumn = "2/3";
            r.appendChild(el("button", "btn fbrowse", "All", function () { fontPicker("Choose a font", false, function (f) { c.value = f; v[p.id] = f; push([p.id], true); }); }));
            r.lastChild.setAttribute("title", "Choose from every installed font");
        }
        return r;
    }
    function curve(i) {
        var d = "", k; for (k = 0; k <= 24; k++) { d += (k ? "L" : "M") + (3 + k * 1.2).toFixed(1) + " " + (20 - Preview.ease(i, k / 24) * 13).toFixed(1); }
        var s = document.createElement("span"); s.innerHTML = '<svg class="curve" viewBox="0 0 35 24"><path d="' + d + '"/></svg>'; return s.firstChild;
    }
    function setMany(vals) {
        if (S.key === "text" && vals.unit === 0 && /[\u0600-\u06FF]/.test(vals.text || S.vals.text)) { vals.unit = 1; }
        var ids = Object.keys(vals).filter(function (k) { return JSON.stringify(vals[k]) !== JSON.stringify(S.vals[k]); });
        ids.forEach(function (k) { S.vals[k] = vals[k]; });
        render(); if (ids.length) { push(ids); }
    }

    // ------------------------------------------------------------ sending changes
    var waiting = [], wantPics = false, sending = false;
    function push(ids, quiet) {
        if (!quiet) { settings(); } if (big && ids.some(function (k) { return ["pic", "px", "py", "pz", "pr"].indexOf(k) < 0; })) { big.player.restart(); }
        if (!S.rig) { foot(); return; }
        ids.forEach(function (k) { if (waiting.indexOf(k) < 0) { waiting.push(k); } });
        send();
    }
    function send() {
        if (sending || (!waiting.length && !wantPics) || needsPics() || needsCues()) { return; } // held until pictures or subtitles are chosen
        var ids = waiting, pc = wantPics, rig = S.rig; waiting = []; wantPics = false; if (!rig) { return; }
        if (tooMany()) { return; }
        sending = true; S.busy = true; foot();
        call("change", rig, S.key, S.vals, picIds(), ids, pc).then(function (d) { if (d.gone && S.rig === rig) { S.rig = null; toast("That animation is no longer in the timeline. Add it again."); } }, fail)
            .then(function () { sending = false; S.busy = false; foot(); send(); });
    }
    function picIds() { return S.pics.map(function (p) { return p.id; }); }
    function tooMany() {
        var v = S.vals, n = S.key === "grid" || (S.key === "prox" && v.el !== 3) ? v.cols * v.rows : S.key === "match" && v.mode === 0 ? v.cuts * 8 : 0;
        if (S.key === "captions") { n = AIO_SCHEMA.captionChunks(v.cues, v.max, false).length * (1 + (v.mode === 1 ? 1 : 0) + (v.bg ? 1 : 0)); if (n > 600) { toast("That makes " + n + " layers. Raise Words on screen, or split the subtitles into parts.", true); return true; } return false; }
        if (n > 400) { toast("That makes " + n + " layers, too many for After Effects. Keep it under 400.", true); return true; } return false;
    }
    function create() {
        if (tooMany() || S.busy) { return; } S.busy = true; foot();
        call("create", S.key, S.vals, picIds()).then(function (d) {
            S.busy = false; if (d.needComp) { foot(); askComp(); return; }
            S.rig = d.id; foot(); settings(); sync(); toast("Added. Press space in After Effects to play it.");
        }, function (e) { S.busy = false; foot(); fail(e); });
    }

    // ------------------------------------------------------------ pictures
    function setPics(p) { S.pics = p; S.focus = null; if (S.rig && !needsPics()) { wantPics = true; } S.vals.pic = 1; push(["pic"].filter(function (k) { return S.key === "match"; })); send(); foot(); }
    function importPics() { call("importPics").then(function (a) { if (a.length) { setPics(S.pics.concat(a)); } }, fail); }
    function picBox() {
        var match = S.key === "match";
        var b = el("div", "pics", [el("p", "hint", S.pics.length ? (match && S.rig ? "Click a picture, then click its subject so it stays in place." : match ? "Add it to the timeline, then you can line up each picture." : S.pics.length + (S.pics.length === 1 ? " picture" : " pictures")) : needsPics() ? "This one needs your pictures." : "Use your own pictures, or keep the plain colours.")]);
        if (S.pics.length) {
            b.appendChild(el("div", "thumbs", S.pics.map(function (p, i) {
                var t = el("button", "thumb" + (match && S.rig && S.focus && S.vals.pic === i + 1 ? " on" : ""), "", function () { if (match && S.rig) { aim(i + 1); } });
                t.title = p.name; if (/\.(png|jpe?g|gif|webp|bmp)$/i.test(p.path)) { t.style.backgroundImage = 'url("' + fileUrl(p.path) + '")'; } else { t.textContent = p.name; } return t;
            })));
            if (match && S.rig && S.focus) { b.appendChild(aimBox()); }
        }
        b.appendChild(el("div", "btns", [el("button", "btn", "Import pictures", importPics),
            el("button", "btn", "Use what I selected", function () { call("selectedPics").then(function (a) { if (a.length) { setPics(a); } else { toast("Select pictures in the timeline or Project panel first."); } }, fail); }),
            S.pics.length ? el("button", "btn", "Remove", function () { setPics([]); }) : null]));
        return b;
    }
    function aim(n) { call("focus", S.rig, n).then(function (f) { if (f.gone) { S.rig = null; foot(); settings(); return; } S.vals.pic = n; Object.assign(S.vals, f); S.focus = true; settings(); }, fail); }
    function aimBox() {
        var p = S.pics[S.vals.pic - 1], im = el("img"), dot = el("i"), a = el("div", "aim", [im, dot]), m = modOf("match"); im.src = fileUrl(p.path);
        im.onerror = function () { a.style.display = "none"; };
        dot.style.left = S.vals.px + "%"; dot.style.top = S.vals.py + "%";
        a.onclick = function (e) { var r = a.getBoundingClientRect(); S.vals.px = Math.round((e.clientX - r.left) / r.width * 100); S.vals.py = Math.round((e.clientY - r.top) / r.height * 100); push(["px", "py"]); };
        return el("div", "", [a].concat(m.params.filter(function (q) { return q.pic; }).map(row)));
    }

    // ------------------------------------------------------------ subtitles
    function stamp(t) { var m = Math.floor(t / 60), s = (t % 60).toFixed(1); return m + ":" + (s < 10 ? "0" : "") + s; }
    function secs(h, m, s) { return Number(h || 0) * 3600 + Number(m) * 60 + Number(s.replace(",", ".")); }
    function parseSubs(raw) {
        var lines = raw.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/), cues = [], cur = null, time = /(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:[.,]\d{1,3})?)\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:[.,]\d{1,3})?)/;
        lines.forEach(function (ln, i) {
            var m = time.exec(ln);
            if (m) { cur = [secs(m[1], m[2], m[3]), secs(m[4], m[5], m[6]), ""]; cues.push(cur); return; }
            if (!ln.trim()) { cur = null; return; }
            // a bare number just above a time line is only the caption's number
            if (/^\s*\d+\s*$/.test(ln) && lines[i + 1] && time.test(lines[i + 1])) { return; }
            if (cur) { cur[2] += (cur[2] ? " " : "") + clean(ln); }
        });
        if (cues.length) { return { timed: true, cues: cues.filter(function (c) { return c[2].trim(); }).sort(function (a, b) { return a[0] - b[0]; }) }; }
        // plain text: guess the timing from a normal speaking pace
        var t = 0;
        lines.forEach(function (ln) { var w = clean(ln).split(/\s+/).filter(Boolean); while (w.length) { var part = w.splice(0, 8), d = Math.max(0.6, part.length / 2.6); cues.push([Math.round(t * 100) / 100, Math.round((t + d) * 100) / 100, part.join(" ")]); t += d; } });
        return { timed: false, cues: cues };
    }
    function clean(s) { return s.replace(/<[^>]*>|\{\\[^}]*\}/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/[\u200e\u200f\u202a-\u202e]/g, "").trim(); }
    // older Arabic subtitle files are often saved in the Windows Arabic encoding
    function decode(buf) {
        var b = new Uint8Array(buf); if (b[0] === 255 && b[1] === 254) { return new TextDecoder("utf-16le").decode(buf); } if (b[0] === 254 && b[1] === 255) { return new TextDecoder("utf-16be").decode(buf); }
        try { return new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch (e) { return new TextDecoder("windows-1256").decode(buf); }
    }
    function takeSubs(raw) {
        var r = parseSubs(raw); if (!r.cues.length) { toast("I could not find any text in there.", true); return; }
        S.vals.cues = r.cues; delete S.vals.at; push(["cues"]);
        toast(r.timed ? r.cues.length + (r.cues.length === 1 ? " caption" : " captions") + " loaded." : "This text has no times, so I guessed them. Use an SRT file for exact timing.");
    }
    function openSubs() {
        var f = el("input"); f.type = "file"; f.accept = ".srt,.vtt,.txt"; f.id = "subfile"; f.style.display = "none"; layer.textContent = ""; layer.appendChild(f);
        f.onchange = function () { var file = f.files[0]; if (!file) { return; } var r = new FileReader(); r.onload = function () { layer.textContent = ""; takeSubs(decode(r.result)); }; r.onerror = function () { toast("Could not read that file.", true); }; r.readAsArrayBuffer(file); };
        f.click();
    }
    function pasteSubs() {
        var t = el("textarea"); t.rows = 8; t.dir = "auto"; t.placeholder = "Paste SRT text, or just write what is said"; t.setAttribute("aria-label", "Subtitle text");
        popup([el("h2", "", "Write or paste"), el("p", "hint", "Without times, I will guess them from a normal speaking pace."), t, el("div", "btns end", [el("button", "btn", "Cancel", close), el("button", "btn", "Use this text", function () { if (t.value.trim()) { close(); takeSubs(t.value); } })])]); t.focus();
    }
    function subsBox() {
        var c = S.vals.cues, b = el("div", "pics", [el("p", "hint", c.length ? c.length + (c.length === 1 ? " caption" : " captions") + ". Click one to preview it, or fix its words." : "Choose a subtitle file (SRT or VTT), or write the words yourself.")]);
        if (c.length) {
            b.appendChild(el("div", "cues", c.map(function (q) {
                var i = el("input"); i.type = "text"; i.dir = "auto"; i.value = q[2]; i.setAttribute("aria-label", "Caption at " + stamp(q[0]));
                i.onfocus = function () { Object.defineProperty(S.vals, "at", { value: q[0], enumerable: false, configurable: true, writable: true }); big.player.restart(); };
                i.onkeydown = function (e) { if (e.key === "Enter") { i.blur(); } };
                i.onchange = function () { q[2] = i.value.trim(); S.vals.cues = c.slice(); c = S.vals.cues; push(["cues"], true); };
                return el("div", "cue", [el("span", "", stamp(q[0])), i]);
            })));
        }
        b.appendChild(el("div", "btns", [el("button", "btn", c.length ? "Change file" : "Choose file", openSubs), el("button", "btn", "Write or paste", pasteSubs)]));
        return b;
    }

    // ------------------------------------------------------------ pop-ups
    function popup(kids) { layer.textContent = ""; var s = el("div", "shade", el("div", "box", kids), function (e) { if (e.target === s) { close(); } }); layer.appendChild(s); }
    function close() { layer.textContent = ""; }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); } });
    function askComp() {
        popup([el("h2", "", "What size is your video?"), el("p", "hint", "There is no comp open, so I will make one."), el("div", "sizes", [["Wide", 1920, 1080], ["Vertical", 1080, 1920], ["Square", 1080, 1080]].map(function (z) {
            var i = el("i"); i.style.width = z[1] / 34 + "px"; i.style.height = z[2] / 34 + "px";
            return el("button", "", [i, z[0]], function () { close(); call("newComp", z[0], z[1], z[2]).then(create, fail); });
        }))]);
    }
    var PAL = ["#ffffff", "#c9ccd6", "#5a5e73", "#14141a", "#f0142b", "#2e5cff", "#1fc7a4", "#7bd63c", "#ffcc33", "#ff8a3d", "#ff5280", "#9a5cff"];
    function hex(c) { return "#" + c.map(function (x) { return ("0" + Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16)).slice(-2); }).join(""); }
    function unhex(h) { var m = /^#?([0-9a-f]{6})$/i.exec(h.trim()); if (!m) { return null; } var n = parseInt(m[1], 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
    function rgb2hsv(c) { var r = c[0], g = c[1], b = c[2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0; if (d) { if (mx === r) { h = ((g - b) / d) % 6; } else if (mx === g) { h = (b - r) / d + 2; } else { h = (r - g) / d + 4; } h *= 60; if (h < 0) { h += 360; } } return [h, mx ? d / mx : 0, mx]; }
    function hsv2rgb(h, s, v) { var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r = 0, g = 0, b = 0; if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; } return [r + m, g + m, b + m]; }
    // our own colour picker: a square, a hue bar, a code box, saved colours and (where the browser has it) a pipette
    function colour(now, done) {
        var hsv = rgb2hsv(now), cur = now.slice(), W = 300, H = 160;
        var sv = el("canvas", "csv"), hu = el("canvas", "chue"), sw = el("i", "cswatch"), hx = el("input"), hint = el("p", "hint", "");
        sv.width = W; sv.height = H; hu.width = W; hu.height = 18; hx.type = "text"; hx.setAttribute("aria-label", "Colour code");
        function paint() {
            var c = sv.getContext("2d"), g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#fff"); g.addColorStop(1, Preview.css(hsv2rgb(hsv[0], 1, 1))); c.fillStyle = g; c.fillRect(0, 0, W, H);
            g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, W, H);
            c.beginPath(); c.arc(hsv[1] * W, (1 - hsv[2]) * H, 7, 0, 7); c.lineWidth = 2; c.strokeStyle = "#fff"; c.stroke(); c.beginPath(); c.arc(hsv[1] * W, (1 - hsv[2]) * H, 8.5, 0, 7); c.lineWidth = 1; c.strokeStyle = "rgba(0,0,0,.6)"; c.stroke();
            var h = hu.getContext("2d"), q = h.createLinearGradient(0, 0, W, 0); for (var i = 0; i <= 6; i++) { q.addColorStop(i / 6, Preview.css(hsv2rgb(i * 60, 1, 1))); } h.fillStyle = q; h.fillRect(0, 0, W, 18);
            var x = hsv[0] / 360 * W; h.fillStyle = "#fff"; h.fillRect(x - 3, 0, 6, 18); h.strokeStyle = "rgba(0,0,0,.6)"; h.strokeRect(x - 3.5, 0.5, 7, 17);
        }
        function sync(skipHex) { cur = hsv2rgb(hsv[0], hsv[1], hsv[2]); sw.style.background = Preview.css(cur); if (!skipHex) { hx.value = hex(cur); } paint(); }
        function setRgb(c) { var old = hsv[0]; hsv = rgb2hsv(c); if (hsv[1] === 0) { hsv[0] = old; } sync(); }
        function drag(cv, fn) {
            cv.onpointerdown = function (e) { cv.setPointerCapture(e.pointerId); var go = function (ev) { var r = cv.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))); sync(); }; go(e); cv.onpointermove = go; cv.onpointerup = function () { cv.onpointermove = null; }; e.preventDefault(); };
        }
        drag(sv, function (x, y) { hsv[1] = x; hsv[2] = 1 - y; }); drag(hu, function (x) { hsv[0] = x * 359.999; });
        hx.onchange = function () { var c = unhex(hx.value); if (c) { setRgb(c); } else { toast("Use a code like #F0142B."); } };
        var recent = lsGet("aio_recent", []);
        function chips(list, cls) { return el("div", cls, list.map(function (h) { var b = el("button", "", null, function () { setRgb(unhex(h)); }); b.style.background = h; b.setAttribute("aria-label", h); b.title = h; return b; })); }
        var kids = [el("h2", "", "Pick a colour"), sv, hu, el("div", "chex", [sw, hx]), chips(PAL, "pal")];
        if (recent.length) { kids.push(el("p", "hint", "Your colours"), chips(recent, "pal")); }
        var btns = [el("button", "btn", "Use this colour", function () {
            var h = hex(cur), r = lsGet("aio_recent", []).filter(function (q) { return q !== h; }); r.unshift(h); lsSet("aio_recent", r.slice(0, 12)); close(); done(cur);
        }), el("button", "btn", "Cancel", close)];
        if (window.EyeDropper) { btns.splice(1, 0, el("button", "btn", "Pick from screen", function () { try { new window.EyeDropper().open().then(function (r) { var c = unhex(r.sRGBHex); if (c) { setRgb(c); } }, function () {}); } catch (e) { toast("Picking from the screen is not available here.", true); } })); }
        kids.push(el("div", "btns", btns));
        popup(kids); layer.querySelector(".box").style.maxWidth = "340px"; layer.querySelector(".btns").style.marginTop = "12px"; sync();
    }

    // ------------------------------------------------------------ notice when one of our animations is selected
    function sync() {
        if (!window.__adobe_cep__ || S.busy) { return; }
        call("status").then(function (d) { S.found = d.rig; S.frame = d.frame; sizeStage(); found(); }, fail);
    }
    document.documentElement.addEventListener("mouseenter", sync); window.addEventListener("focus", sync);
    // tell After Effects where the .ffx presets are (they ship inside the panel folder)
    (function () {
        if (!window.__adobe_cep__) { return; }
        var p = decodeURI(window.__adobe_cep__.getSystemPath("extension")).replace(/^file:\/\//, ""); if (/^\/[A-Za-z]:/.test(p)) { p = p.slice(1); }
        window.__adobe_cep__.evalScript("$.global.AIO_PRESET_DIR=" + lit(p.replace(/\\/g, "/") + "/presets/text"));
    })();
    applyDesign();
    choose("text"); sync();
})();
