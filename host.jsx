// Settings and presets. Shared by the panel page and After Effects.
var AIO_SCHEMA = (function () {
    var EASES = ["Smooth", "Strong", "Overshoot", "Bounce", "Elastic", "Linear"];
    var ORDERS = ["First to last", "Last to first", "Centre out", "Edges in", "Random", "Diagonal", "By column", "By row"];
    var SECTIONS = ["Look", "Motion", "Timing", "Glow & colour"];

    // ---------------------------------------------------------------- settings
    // live = stored as an effect on the controller (instant, can be keyframed).
    // Everything else rebuilds the rig's layers when it changes.
    function N(id, label, sec, min, max, def) { return { id: id, label: label, sec: sec, type: "num", min: min, max: max, def: def, live: true }; }
    function I(id, label, sec, min, max, def) { return { id: id, label: label, sec: sec, type: "num", min: min, max: max, def: def, whole: true, live: false }; }
    function B(id, label, sec, def) { return { id: id, label: label, sec: sec, type: "bool", def: def, live: true }; }
    function K(id, label, sec, def) { return { id: id, label: label, sec: sec, type: "color", def: def, live: true }; }
    function KS(id, label, sec, def) { var p = K(id, label, sec, def); p.live = false; return p; }
    function L(id, label, sec, items, def) { return { id: id, label: label, sec: sec, type: "list", items: items, def: def, live: false }; }
    function T(id, label, sec, def, lines) { return { id: id, label: label, sec: sec, type: "text", def: def, lines: lines || 1, live: false }; }
    function F(id, label, min, max, def) { return { id: id, label: label, sec: 1, type: "num", min: min, max: max, def: def, live: false, pic: true }; }
    function timing(dur, stagger, ease, order) {
        return [N("dur", "Duration (s)", 2, 0.01, 5, dur), N("stagger", "Stagger (s)", 2, 0, 10, stagger),
            L("ease", "Easing", 2, EASES, ease), L("order", "Order", 2, ORDERS, order), B("out", "Animate out at end", 2, false)];
    }

    var RED = [0.94, 0.08, 0.17], BONE = [0.95, 0.93, 0.9], COAL = [0.24, 0.24, 0.26], WINE = [0.42, 0.01, 0.08], WHITE = [1, 1, 1], DARK = [0.08, 0.08, 0.1];


    // ---- free carousel: every card has its own place. A card is [x, y, size %, turn, front order, extra delay (s)]
    function lcg(seed) { var q = seed; return function () { q = (q * 16807) % 2147483647; return (q - 1) / 2147483646; }; }
    var ARRANGE = ["Line", "Grid", "Scatter", "Stairs", "Circle", "Pile", "Wall"];
    function arrange(kind, n, cw, ch) {
        var a = [], r = lcg(913 + kind * 7), i, cols = Math.ceil(Math.sqrt(n * 1.5)), rows = Math.ceil(n / cols);
        for (i = 0; i < n; i++) {
            var x = 0, y = 0, sz = 100, rt = 0, z = i, an;
            if (kind === 0) { x = (i - (n - 1) / 2) * (cw + 40); }
            else if (kind === 1 || kind === 6) { x = (i % cols - (cols - 1) / 2) * (cw * 0.78 + 30); y = (Math.floor(i / cols) - (rows - 1) / 2) * (ch * 0.78 + 30); sz = 75; if (kind === 6) { rt = -6; } }
            else if (kind === 2) { x = (r() - 0.5) * 1500; y = (r() - 0.5) * 560; sz = 80 + r() * 30; rt = (r() - 0.5) * 28; z = Math.floor(r() * n); }
            else if (kind === 3) { x = (i - (n - 1) / 2) * cw * 0.42; y = (i - (n - 1) / 2) * ch * 0.2; rt = -3; sz = 90; }
            else if (kind === 4) { an = i / n * Math.PI * 2 - Math.PI / 2; x = Math.cos(an) * 560; y = Math.sin(an) * 300; sz = 70; }
            else { x = (r() - 0.5) * 120; y = (r() - 0.5) * 90; rt = (r() - 0.5) * 36; }
            a.push([Math.round(x), Math.round(y), Math.round(sz), Math.round(rt), z, 0]);
        }
        return a;
    }
    function nums(str) { var p = String(str).split(","), o = [], i; for (i = 0; i < p.length; i++) { o.push(Number(p[i])); } return o; }
    function placeStr(a) { var o = [], i; for (i = 0; i < a.length; i++) { o.push(a[i].join(",")); } return o.join(";"); }
    function placeParse(str, n, cw, ch) {
        var base = arrange(2, n, cw, ch), parts = String(str || "").split(";"), out = [], i, k;
        for (i = 0; i < n; i++) {
            var c = parts[i] ? nums(parts[i]) : null, ok = c && c.length >= 6;
            for (k = 0; ok && k < 6; k++) { if (!isFinite(c[k])) { ok = false; } }
            out.push(ok ? c.slice(0, 6) : base[i]);
        }
        return out;
    }
    function pl(kind, n, cw, ch) { return placeStr(arrange(kind, n, cw, ch)); }


    // ---- path carousel: cards travel along a smooth line through these points
    var PATHS = ["Wave", "Circle", "S curve", "Diagonal", "Figure eight", "3 points"];
    function pathMake(kind) {
        var a = [], k;
        if (kind === 0) { for (k = 0; k < 6; k++) { a.push([-1100 + 440 * k, k % 2 ? 230 : -230]); } }
        else if (kind === 1) { for (k = 0; k < 6; k++) { var an = k / 6 * Math.PI * 2 - Math.PI / 2; a.push([Math.round(Math.cos(an) * 560), Math.round(Math.sin(an) * 300)]); } }
        else if (kind === 2) { a = [[-1100, 300], [-400, 300], [0, 0], [400, -300], [1100, -300]]; }
        else if (kind === 3) { a = [[-1100, 500], [-300, 150], [300, -150], [1100, -500]]; }
        else if (kind === 5) { a = [[-1100, 220], [0, -220], [1100, 220]]; }
        else { for (k = 0; k < 8; k++) { var t = k / 8 * Math.PI * 2; a.push([Math.round(Math.sin(t) * 700), Math.round(Math.sin(t) * Math.cos(t) * 520)]); } }
        return a;
    }
    function pathStr(a) { var o = [], i; for (i = 0; i < a.length; i++) { o.push(Math.round(a[i][0]) + "," + Math.round(a[i][1])); } return o.join(";"); }
    function pathParse(str) {
        var out = [], parts = String(str || "").split(";"), i;
        for (i = 0; i < parts.length && out.length < 12; i++) { var q = nums(parts[i]); if (q.length >= 2 && isFinite(q[0]) && isFinite(q[1])) { out.push([q[0], q[1]]); } }
        return out.length >= 3 ? out : pathMake(0);
    }
    // the whole-path move / scale / rotate, same maths as the controller expressions
    function pathGroup(a, v, back) {
        var sc = (v.psc === undefined ? 100 : v.psc) / 100, r = (v.prt || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), ox = v.pox || 0, oy = v.poy || 0, o = [], i, x, y;
        for (i = 0; i < a.length; i++) {
            if (back) { x = a[i][0] - ox; y = a[i][1] - oy; o.push([(x * c + y * s) / sc, (-x * s + y * c) / sc]); }
            else { x = a[i][0] * sc; y = a[i][1] * sc; o.push([x * c - y * s + ox, x * s + y * c + oy]); }
        }
        return o;
    }
    function pp(kind) { return pathStr(pathMake(kind)); }

    // Your own After Effects animation presets (.ffx), shipped in the panel folder presets/text/
    var FFX_FILES = ["Characters Down.ffx", "Characters Up.ffx", "Characters Right.ffx", "Characters Flicker.ffx", "Words Down.ffx", "Words Up.ffx", "Words Right.ffx", "Words Fade In.ffx", "Color Bounce Down.ffx", "Color Bouce Up.ffx", "Color Bounce Right.ffx", "Color Typewritter.ffx", "Text Flicker.ffx"];
    var FFX_NAMES = ["Characters down", "Characters up", "Characters right", "Characters flicker", "Words down", "Words up", "Words right", "Words fade in", "Colour bounce down", "Colour bounce up", "Colour bounce right", "Colour typewriter", "Text flicker"];

    var MODULES = [
        { key: "text", name: "Text",
          params: [
            T("text", "Text", 0, "Your text here", 3), T("font", "Font (PostScript)", 0, ""),
            I("size", "Font size", 0, 10, 500, 140), K("color", "Colour", 0, WHITE),
            L("align", "Align", 0, ["Left", "Centre", "Right"], 1), L("unit", "Animate by", 0, ["Letter", "Word", "Line"], 0),
            N("fx", "From X", 1, -1000, 1000, 0), N("fy", "From Y", 1, -1000, 1000, 120), N("fs", "From scale %", 1, 0, 500, 100),
            N("fr", "From rotation", 1, -360, 360, 0), N("fo", "From opacity %", 1, 0, 100, 0), N("fb", "From blur", 1, 0, 200, 0),
            N("ft", "From tracking", 1, -100, 300, 0), B("fcOn", "Start in another colour", 1, false), K("fc", "Start colour", 1, RED),
            N("wh", "Wave height", 1, 0, 200, 0), N("ws", "Wave speed", 1, 0, 10, 2)
          ].concat(timing(0.7, 0.8, 1, 0)),
          presets: [
            ["Rise", { fx: 0, fy: 120, fs: 100, fr: 0, fo: 0, fb: 0, ft: 0, wh: 0, dur: 0.7, stagger: 0.8, ease: 1, unit: 0, order: 0 }],
            ["Pop", { fx: 0, fy: 0, fs: 0, fr: 0, fo: 0, fb: 0, ft: 0, wh: 0, dur: 0.6, stagger: 0.6, ease: 2, unit: 0, order: 0 }],
            ["Typewriter", { fx: 0, fy: 0, fs: 100, fr: 0, fo: 0, fb: 0, ft: 0, wh: 0, dur: 0.01, stagger: 1.5, ease: 5, unit: 0, order: 0 }],
            ["Blur in", { fx: 0, fy: 0, fs: 120, fr: 0, fo: 0, fb: 60, ft: 0, wh: 0, dur: 1, stagger: 0.8, ease: 0, unit: 0, order: 4 }],
            ["Bounce drop", { fx: 0, fy: -400, fs: 100, fr: 0, fo: 0, fb: 0, ft: 0, wh: 0, dur: 1.1, stagger: 0.8, ease: 3, unit: 0, order: 0 }],
            ["Spin in", { fx: 0, fy: 80, fs: 0, fr: -180, fo: 0, fb: 0, ft: 0, wh: 0, dur: 0.9, stagger: 0.7, ease: 2, unit: 0, order: 2 }],
            ["Words slide", { fx: -200, fy: 0, fs: 100, fr: 0, fo: 0, fb: 20, ft: 0, wh: 0, dur: 0.8, stagger: 0.8, ease: 1, unit: 1, order: 0 }],
            ["Tracking close", { fx: 0, fy: 0, fs: 100, fr: 0, fo: 0, fb: 0, ft: 80, wh: 0, dur: 1.4, stagger: 0, ease: 1, unit: 0, order: 0 }],
            ["Word blur-in", { fx: 0, fy: 0, fs: 106, fr: 0, fo: 0, fb: 34, ft: 0, wh: 0, dur: 0.4, stagger: 0.3, ease: 0, unit: 1, order: 0 }],
            ["Giant punch", { fx: 0, fy: 0, fs: 320, fr: 0, fo: 0, fb: 90, ft: 0, wh: 0, dur: 0.3, stagger: 0.3, ease: 1, unit: 1, order: 0 }],
            ["Wide settle", { fx: 0, fy: 0, fs: 100, fr: 0, fo: 0, fb: 24, ft: 160, wh: 0, dur: 1.3, stagger: 0, ease: 1, unit: 2, order: 0 }],
            ["Wave", { fx: 0, fy: 60, fs: 100, fr: 0, fo: 0, fb: 0, ft: 0, wh: 25, ws: 3, dur: 0.6, stagger: 0.6, ease: 0, unit: 0, order: 0 }]
          ] },

        { key: "fxtext", name: "Text presets", files: FFX_FILES,
          params: [
            T("text", "Text", 0, "Your text here", 3), T("font", "Font (PostScript)", 0, ""),
            I("size", "Font size", 0, 10, 500, 140), KS("color", "Colour", 0, WHITE),
            L("align", "Align", 0, ["Left", "Centre", "Right"], 1), L("preset", "Animation", 0, FFX_NAMES, 0), T("ffx", "Own preset file", 0, "")
          ],
          presets: (function () { var a = [], i; for (i = 0; i < FFX_NAMES.length; i++) { a.push([FFX_NAMES[i], { preset: i, ffx: "" }]); } return a; })() },

        { key: "typer", name: "Typewriter", pics: true,
          params: [
            T("text", "Text", 0, "Typed by hand", 3), T("font", "Font (PostScript)", 0, ""),
            I("size", "Font size", 0, 10, 500, 140), KS("color", "Colour", 0, WHITE),
            L("align", "Align", 0, ["Left", "Centre", "Right"], 1),
            L("cur", "Cursor", 0, ["Line", "Block", "Underscore", "Picture", "3D", "Shape"], 0), L("shape", "Shape", 0, ["Circle", "Square", "Rounded square", "Triangle", "Diamond", "Pentagon", "Hexagon", "Star", "Ring", "Plus"], 0), KS("curc", "Cursor colour", 0, RED), N("curs", "Cursor size %", 0, 10, 400, 100),
            N("cps", "Letters per second", 1, 1, 60, 14), N("crx", "Cursor tilt X", 1, -360, 360, 0), N("cry", "Cursor turn Y", 1, -360, 360, 0), N("crz", "Cursor rotate Z", 1, -360, 360, 0), N("cspin", "Cursor spin (deg/s)", 1, -720, 720, 0), N("curx", "Cursor X", 1, -300, 300, 0), N("cury", "Cursor Y", 1, -300, 300, 0),
            B("blink", "Blink when waiting", 1, true), B("hide", "Hide cursor at the end", 1, false), N("delay", "Start delay (s)", 2, 0, 10, 0),
            { id: "gon", label: "Glow while typing", sec: 0, type: "bool", def: false, live: false }, K("gc", "Glow colour", 0, [0.2, 0.85, 1]),
            N("gs", "Glow strength", 0, 0, 300, 100), N("gr", "Glow size", 0, 0, 300, 60),
            N("gt", "Glow fades after (s)", 2, 0.05, 10, 0.6), B("gend", "Keep glowing until the end", 2, false)
          ],
          presets: [
            ["Line cursor", { cur: 0, cps: 14, curs: 100, blink: true, hide: false }],
            ["Block cursor", { cur: 1, cps: 12, curs: 100, blink: true, hide: false }],
            ["Underscore", { cur: 2, cps: 14, curs: 100, blink: true, hide: false }],
            ["Fast line", { cur: 0, cps: 32, curs: 100, blink: false, hide: true }],
            ["Picture cursor", { cur: 3, cps: 10, curs: 120, blink: false, hide: false }],
            ["3D cursor", { cur: 4, cps: 10, curs: 120, blink: false, hide: false, cspin: 90 }],
            ["Shape cursor", { cur: 5, shape: 0, cps: 12, curs: 100, blink: false, hide: false }],
            ["Star cursor", { cur: 5, shape: 7, cps: 12, curs: 120, blink: false, hide: false, cspin: 120 }],
            ["Glow type", { cur: 0, cps: 14, curs: 100, blink: false, hide: false, gon: true, gc: [0.2, 0.85, 1], gs: 100, gr: 60, gt: 0.6, gend: false }],
            ["Neon until the end", { cur: 1, cps: 10, curs: 100, blink: false, hide: true, gon: true, gc: [1, 0.2, 0.6], gs: 140, gr: 80, gt: 1.2, gend: true }]
          ] },

        { key: "captions", name: "Captions", fromStart: true,
          params: [
            { id: "cues", label: "Subtitles", sec: -1, type: "cues", def: [], live: false },
            L("mode", "Spoken word", 0, ["Colour", "Box behind", "Stays coloured", "No highlight"], 0), T("font", "Font (PostScript)", 0, ""),
            I("size", "Font size", 0, 10, 400, 96), KS("color", "Colour", 0, WHITE), K("hl", "Highlight", 0, [1, 0.82, 0.1]),
            { id: "upper", label: "CAPITAL LETTERS", sec: 0, type: "bool", def: false, live: false }, I("sw", "Outline width", 0, 0, 40, 0), KS("sc", "Outline colour", 0, [0, 0, 0]),
            { id: "shadow", label: "Shadow", sec: 0, type: "bool", def: true, live: false }, { id: "bg", label: "Background box", sec: 0, type: "bool", def: false, live: false },
            K("bgc", "Background colour", 0, [0, 0, 0]), N("bgo", "Background opacity %", 0, 0, 100, 65), N("rad", "Box roundness", 0, 0, 100, 14),
            I("max", "Words on screen", 1, 1, 12, 4), N("y", "Height on screen %", 1, 0, 100, 78), I("width", "Line width %", 1, 20, 100, 80),
            N("pop", "Spoken word grows %", 1, 0, 100, 10), B("reveal", "Show words as spoken", 1, false), N("rise", "Rise from", 1, -300, 300, 20), N("fs", "From scale %", 1, 0, 300, 90),
            N("dur", "Duration (s)", 2, 0.01, 2, 0.2), L("ease", "Easing", 2, EASES, 1), { id: "shift", label: "Earlier / later (s)", sec: 2, type: "num", min: -5, max: 5, def: 0, live: false }
          ],
          presets: [
            ["Colour pop", { hl: [1, 0.82, 0.1], mode: 0, max: 4, size: 96, pop: 10, reveal: false, bg: false, upper: false, sw: 0, rise: 20, fs: 90, ease: 1 }],
            ["Moving box", { mode: 1, max: 4, size: 96, pop: 0, reveal: false, bg: false, upper: false, sw: 0, rise: 0, fs: 100, hl: [0.94, 0.08, 0.17], ease: 1 }],
            ["Word by word", { mode: 3, max: 4, size: 110, pop: 25, reveal: true, bg: false, upper: false, sw: 0, rise: 0, fs: 100, ease: 1 }],
            ["Karaoke", { hl: [1, 0.82, 0.1], mode: 2, max: 6, size: 90, pop: 0, reveal: false, bg: false, upper: false, sw: 0, rise: 0, fs: 100, ease: 0 }],
            ["Bold outline", { hl: [1, 0.82, 0.1], mode: 0, max: 3, size: 130, pop: 15, reveal: false, bg: false, upper: true, sw: 14, rise: 0, fs: 60, ease: 2 }],
            ["One big word", { mode: 3, max: 1, size: 200, pop: 0, reveal: false, bg: false, upper: true, sw: 0, rise: 0, fs: 50, ease: 2 }],
            ["Clean subtitle", { mode: 3, max: 9, size: 56, pop: 0, reveal: false, bg: true, upper: false, sw: 0, rise: 0, fs: 100, ease: 0 }]
          ] },

        { key: "grid", name: "Grid", pics: true,
          params: [
            I("cols", "Columns", 0, 1, 20, 5), I("rows", "Rows", 0, 1, 20, 3), I("cw", "Cell width", 0, 20, 1200, 340), I("ch", "Cell height", 0, 20, 1200, 320),
            I("rad", "Corner radius", 0, 0, 300, 24), N("gap", "Gap", 0, -100, 300, 24),
            K("c1", "Colour 1", 0, RED), K("c2", "Colour 2", 0, BONE), K("c3", "Colour 3", 0, COAL),
            N("fx", "From X", 1, -2000, 2000, 0), N("fy", "From Y", 1, -2000, 2000, 0), N("fs", "From scale %", 1, 0, 400, 0),
            N("fr", "From rotation", 1, -360, 360, 0), N("ff", "From 3D flip", 1, -360, 360, 0), N("fo", "From opacity %", 1, 0, 100, 0),
            N("sx", "Scroll X speed", 1, -1000, 1000, 0), N("sy", "Scroll Y speed", 1, -1000, 1000, 0), B("alt", "Alternate scroll rows", 1, false),
            N("wh", "Pulse amount %", 1, 0, 100, 0), N("ws", "Pulse speed", 1, 0, 10, 2)
          ].concat(timing(0.8, 1, 2, 2)),
          presets: [
            ["Pop from centre", { fx: 0, fy: 0, fs: 0, fr: 0, ff: 0, fo: 0, sx: 0, sy: 0, wh: 0, dur: 0.8, stagger: 1, ease: 2, order: 2 }],
            ["Flip cards", { fx: 0, fy: 0, fs: 100, fr: 0, ff: 180, fo: 0, sx: 0, sy: 0, wh: 0, dur: 1, stagger: 1, ease: 1, order: 5 }],
            ["Rise by column", { fx: 0, fy: 900, fs: 100, fr: 0, ff: 0, fo: 0, sx: 0, sy: 0, wh: 0, dur: 1, stagger: 0.8, ease: 1, order: 6 }],
            ["Random spin", { fx: 0, fy: 0, fs: 0, fr: 180, ff: 0, fo: 0, sx: 0, sy: 0, wh: 0, dur: 0.9, stagger: 1.2, ease: 2, order: 4 }],
            ["Endless scroll", { fx: 0, fy: 0, fs: 100, fr: 0, ff: 0, fo: 0, sx: 200, sy: 0, alt: true, wh: 0, dur: 0.5, stagger: 0, ease: 0, order: 0, cols: 8 }],
            ["Pulse wave", { fx: 0, fy: 0, fs: 0, fr: 0, ff: 0, fo: 0, sx: 0, sy: 0, wh: 25, ws: 3, dur: 0.8, stagger: 1, ease: 0, order: 5 }]
          ] },

        { key: "match", name: "Match cut", pics: true,
          params: [
            L("mode", "Type", 0, ["Word in articles", "Pictures"], 0), T("word", "Word", 0, "motion"), I("size", "Word size", 0, 30, 400, 130),
            T("fonts", "Fonts", 0, "Georgia, TimesNewRomanPSMT, ArialMT, CourierNewPSMT, Georgia-Bold, Verdana, Arial-BoldMT, TrebuchetMS", 2),
            KS("paper", "Paper", 0, [0.95, 0.92, 0.85]), KS("ink", "Ink", 0, DARK), KS("hi", "Highlight", 0, [1, 0.9, 0.2]), I("vary", "Paper variation %", 0, 0, 100, 35),
            I("cuts", "Number of cuts", 0, 2, 60, 14), I("frames", "Frames per cut", 0, 1, 60, 4),
            N("punch", "Punch each cut %", 1, -50, 100, 4), N("push", "Slow zoom total %", 1, -80, 200, 25), N("shake", "Random tilt", 1, 0, 30, 1.5), N("blur", "Article blur", 1, 0, 50, 2),
            { id: "pic", label: "Edit picture no.", sec: 1, type: "num", min: 1, max: 40, def: 1, whole: true, live: false, picIndex: true },
            F("px", "Subject X %", 0, 100, 50), F("py", "Subject Y %", 0, 100, 50), F("pz", "Subject zoom %", 10, 500, 100), F("pr", "Subject rotate", -180, 180, 0)
          ],
          presets: [
            ["Fast articles", { mode: 0, frames: 4, cuts: 14, punch: 4, push: 25, shake: 1.5, blur: 2 }],
            ["Slow articles", { mode: 0, frames: 10, cuts: 8, punch: 0, push: 15, shake: 0, blur: 0 }],
            ["Picture cuts", { mode: 1, frames: 6, cuts: 12, punch: 6, push: 10, shake: 0 }],
            ["Picture flash", { mode: 1, frames: 2, cuts: 30, punch: 0, push: 30, shake: 0 }]
          ] },

        { key: "carousel", name: "Carousel", pics: true,
          params: [
            L("layout", "Layout", 0, ["3D ring", "Row", "Column", "Cover flow", "Card stack", "Fan", "Marquee rows", "Marquee columns", "Free (you place them)", "Along a path"], 9), I("count", "Cards", 0, 2, 40, 6), I("cw", "Card width", 0, 40, 1600, 480), I("ch", "Card height", 0, 40, 1600, 640),
            I("rad", "Corner radius", 0, 0, 300, 36), K("c1", "Colour 1", 0, RED), K("c2", "Colour 2", 0, BONE), K("c3", "Colour 3", 0, COAL),
            I("rows", "Rows / columns", 0, 1, 5, 3),
            N("gap", "Gap", 1, -800, 800, 40), N("speed", "Speed (cards/s)", 1, -5, 5, 0.8), B("hold", "Stop on each card", 1, true), N("move", "Move part %", 1, 5, 100, 45),
            N("cs", "Centre scale %", 1, 10, 300, 100), N("ss", "Side scale %", 1, 10, 300, 92), N("so", "Side opacity %", 1, 0, 100, 100),
            N("ang", "Side angle", 1, -90, 90, 16), N("depth", "Side depth", 1, -2000, 2000, 0), N("tilt", "Tilt", 1, -90, 90, 0), N("turn", "Turn the whole thing", 1, -90, 90, 0), N("sb", "Blur on side cards", 1, 0, 100, 0),
            L("enter", "Cards come in", 1, ["Pop", "Rise", "Drop", "Spin", "From the left", "From the right"], 0), N("drift", "Float (px)", 1, 0, 100, 0), T("place", "Card positions", 1, "", 1), T("path", "Path", 1, "", 1), N("curve", "Curve smoothness", 1, 0, 2, 1), N("pox", "Move whole path across", 1, -1500, 1500, 0), N("poy", "Move whole path up / down", 1, -1000, 1000, 0), N("psc", "Scale whole path %", 1, 10, 400, 100), N("prt", "Rotate whole path", 1, -180, 180, 0), B("closed", "Closed loop", 1, false), B("orient", "Cards face along the path", 1, true)
          ].concat(timing(0.9, 0.6, 1, 2)),
          presets: [
            ["Wave flow", { layout: 9, count: 7, cw: 360, ch: 480, rad: 28, path: pp(5), closed: false, orient: true, cs: 100, ang: 0, speed: 0.35, tilt: 0, turn: 0, dur: 0.6, stagger: 0.3, ease: 1, order: 0 }],
            ["Circle orbit", { layout: 9, count: 8, cw: 320, ch: 420, rad: 24, path: pp(1), closed: true, orient: false, cs: 100, ang: 0, speed: 0.3, tilt: 0, turn: 0, dur: 0.6, stagger: 0.3, ease: 1, order: 0 }],
            ["S-curve stream", { layout: 9, count: 7, cw: 360, ch: 480, rad: 28, path: pp(2), closed: false, orient: true, cs: 100, ang: 0, speed: 0.35, tilt: 0, turn: 0, dur: 0.6, stagger: 0.3, ease: 1, order: 0 }],
            ["Diagonal stream", { layout: 9, count: 6, cw: 380, ch: 500, rad: 24, path: pp(3), closed: false, orient: false, cs: 100, ang: 0, speed: 0.4, tilt: 0, turn: 0, dur: 0.6, stagger: 0.3, ease: 1, order: 0 }],
            ["Figure eight", { layout: 9, count: 9, cw: 300, ch: 400, rad: 24, path: pp(4), closed: true, orient: false, cs: 100, ang: 0, speed: 0.35, tilt: 0, turn: 0, dur: 0.6, stagger: 0.3, ease: 1, order: 0 }],
            ["Card stack swipe", { layout: 4, count: 6, cw: 480, ch: 640, gap: 80, cs: 100, ss: 90, so: 100, ang: 16, depth: 0, tilt: 0, turn: 0, sb: 0, hold: true, speed: 0.8, move: 45 }],
            ["Fan spread", { layout: 5, count: 7, cw: 420, ch: 560, gap: 40, cs: 105, ss: 95, so: 100, ang: 14, depth: 0, tilt: 0, turn: 0, sb: 0, hold: true, speed: 0.6, move: 50 }],
            ["Tilted marquee", { layout: 6, count: 8, rows: 3, cw: 460, ch: 300, gap: 30, cs: 100, tilt: 0, turn: -8, sb: 0, hold: false, speed: 0.35 }],
            ["Column marquee", { layout: 7, count: 6, rows: 3, cw: 380, ch: 520, gap: 30, cs: 100, tilt: 0, turn: 10, sb: 0, hold: false, speed: 0.3 }],
            ["Focus slider", { layout: 1, count: 8, cw: 460, ch: 620, gap: 50, cs: 125, ss: 80, so: 55, ang: 0, depth: 0, tilt: 0, turn: 0, sb: 14, hold: true, speed: 0.7, move: 50 }],
            ["Blur ring", { layout: 0, count: 8, cw: 420, ch: 560, gap: 40, cs: 110, ss: 90, so: 80, ang: 0, depth: 0, tilt: -6, turn: 0, sb: 12, hold: false, speed: 0.5 }],
            ["Scattered polaroids", { layout: 8, count: 9, cw: 360, ch: 460, rad: 16, tilt: 0, turn: 0, place: pl(2, 9, 360, 460), enter: 0, drift: 0, dur: 0.6, stagger: 0.5, ease: 2, order: 4 }],
            ["Staircase cascade", { layout: 8, count: 7, cw: 440, ch: 560, rad: 24, tilt: 0, turn: 0, place: pl(3, 7, 440, 560), enter: 4, drift: 0, dur: 0.7, stagger: 0.5, ease: 1, order: 0 }],
            ["Floating collage", { layout: 8, count: 8, cw: 380, ch: 480, rad: 20, tilt: 0, turn: 0, place: pl(2, 8, 380, 480), enter: 1, drift: 18, dur: 0.8, stagger: 0.6, ease: 1, order: 4 }],
            ["Photo wall", { layout: 8, count: 12, cw: 420, ch: 540, rad: 14, tilt: 0, turn: 0, place: pl(6, 12, 420, 540), enter: 0, drift: 0, dur: 0.5, stagger: 0.8, ease: 2, order: 5 }],
            ["Circle of cards", { layout: 8, count: 8, cw: 400, ch: 520, rad: 20, tilt: 0, turn: 0, place: pl(4, 8, 400, 520), enter: 3, drift: 0, dur: 0.8, stagger: 0.8, ease: 2, order: 0 }],
            ["Messy pile", { layout: 8, count: 7, cw: 440, ch: 580, rad: 18, tilt: 0, turn: 0, place: pl(5, 7, 440, 580), enter: 2, drift: 0, dur: 0.6, stagger: 0.7, ease: 3, order: 0 }]
          ] },

        { key: "reveal", name: "Pixel / colour reveal", pics: true,
          params: [
            { id: "full", label: "Fill whole frame", sec: 0, type: "bool", def: true, live: false }, I("w", "Box width", 0, 40, 4000, 900), I("h", "Box height", 0, 40, 4000, 900), I("rad", "Corner radius", 0, 0, 400, 0),
            I("blocks", "Pixels across", 0, 2, 200, 28), I("ncol", "Colour layers", 0, 0, 3, 2),
            K("c1", "Colour 1", 0, RED), K("c2", "Colour 2", 0, WINE), K("c3", "Colour 3", 0, COAL), K("fill", "Box (no picture)", 0, [0.94, 0.92, 0.88]),
            L("pattern", "Pattern", 1, ["Random", "Left to right", "Right to left", "Top to bottom", "Bottom to top", "Centre out", "Edges in", "Diagonal"], 0),
            I("mix", "Randomness %", 1, 0, 100, 35), N("soft", "Pixel fade", 1, 0, 100, 0),
            { id: "gon", label: "Glow the colours", sec: 0, type: "bool", def: false, live: false }, N("glow", "Glow strength", 1, 0, 100, 60), N("gr", "Glow size", 1, 0, 300, 50),
            N("dur", "Duration (s)", 2, 0.05, 6, 0.9), N("lag", "Colour lag (s)", 2, 0, 2, 0.25), N("hold", "Hold picture (s)", 2, 0, 10, 1.5),
            L("ease", "Easing", 2, ["Smooth", "Strong", "Linear"], 0), B("out", "Animate out at end", 2, false)
          ],
          presets: [
            ["Random pixels", { pattern: 0, mix: 100, blocks: 28, ncol: 2, soft: 0, dur: 0.9, lag: 0.25 }],
            ["Pixel sweep", { pattern: 1, mix: 30, blocks: 36, ncol: 2, soft: 0, dur: 1, lag: 0.2 }],
            ["Big blocks", { pattern: 7, mix: 25, blocks: 10, ncol: 3, soft: 0, dur: 1, lag: 0.18 }],
            ["Centre burst", { pattern: 5, mix: 25, blocks: 40, ncol: 2, soft: 0, dur: 0.9, lag: 0.2 }],
            ["Clean colour bars", { pattern: 1, mix: 0, blocks: 12, ncol: 3, soft: 0, dur: 0.9, lag: 0.15 }],
            ["Soft pixels", { pattern: 0, mix: 100, blocks: 24, ncol: 0, soft: 40, dur: 1.5, lag: 0.2 }],
            ["Glow colour reveal", { pattern: 5, mix: 25, blocks: 22, ncol: 2, soft: 0, dur: 1, lag: 0.22, gon: true, glow: 80, gr: 60, c1: [1, 0.16, 0.3], c2: [0.62, 0.05, 0.2] }],
            ["Neon sweep", { pattern: 1, mix: 20, blocks: 14, ncol: 3, soft: 0, dur: 1, lag: 0.16, gon: true, glow: 90, gr: 80, c1: [1, 0.5, 0.1], c2: [1, 0.15, 0.25], c3: [0.5, 0.05, 0.3] }],
            ["Glow pixels", { pattern: 0, mix: 100, blocks: 30, ncol: 2, soft: 0, dur: 1, lag: 0.2, gon: true, glow: 70, gr: 40, c1: [1, 0.2, 0.35], c2: [0.7, 0.08, 0.25] }]
          ] },

        { key: "prox", name: "Proximity", pics: true,
          params: [
            L("el", "Made of", 0, ["Circles", "Squares", "Letters grid", "Text line", "Pictures"], 0), T("text", "Text", 0, "PROXIMITY"), T("font", "Font (PostScript)", 0, ""),
            I("cols", "Columns", 0, 1, 24, 14), I("rows", "Rows", 0, 1, 24, 8), N("size", "Size", 0, 2, 600, 40), N("space", "Spacing", 0, 4, 800, 110),
            K("cf", "Colour far", 0, [0.35, 0.37, 0.45]), K("cn", "Colour near", 0, RED),
            N("rad", "Reach", 1, 10, 2000, 420), N("near", "Near scale %", 1, 0, 800, 230), N("push", "Push away", 1, -500, 500, 40), N("rot", "Near rotation", 1, -360, 360, 0), N("of", "Far opacity %", 1, 0, 100, 60),
            L("path", "Cursor path", 2, ["Circle", "Figure 8", "Sweep", "I will move it"], 1), N("pw", "Path width", 2, 0, 4000, 1300), N("ph", "Path height", 2, 0, 4000, 600), N("ps", "Path speed", 2, 0, 5, 0.3), B("show", "Show cursor", 2, false)
          ],
          presets: [
            ["Dots swell", { el: 0, size: 40, space: 110, rad: 420, near: 230, push: 40, rot: 0, of: 60, path: 1 }],
            ["Push away", { el: 0, size: 30, space: 100, rad: 450, near: 60, push: 180, rot: 0, of: 100, path: 1 }],
            ["Squares twist", { el: 1, size: 70, space: 110, rad: 500, near: 130, push: 0, rot: 180, of: 70, path: 0 }],
            ["Text line", { el: 3, size: 180, rad: 450, near: 170, push: 0, rot: 0, of: 50, path: 2 }],
            ["Letters grid", { el: 2, size: 60, space: 110, rad: 420, near: 220, push: 0, rot: 0, of: 35, path: 1 }],
            ["Magnet", { el: 1, size: 40, space: 100, rad: 600, near: 60, push: -120, rot: 90, of: 80, path: 1 }]
          ] },

        { key: "three", name: "3D shapes", pics: true,
          params: [
            L("shape", "Shape", 0, ["Box / cube", "Prism / cylinder", "Smooth sphere", "Dot sphere"], 0),
            N("w", "Width / diameter", 0, 10, 2000, 420), N("h", "Height", 0, 10, 2000, 420), N("d", "Depth", 0, 0, 2000, 420),
            N("round", "Box roundness", 0, 0, 400, 0), I("sides", "Prism sides", 0, 3, 48, 6), I("dots", "Sphere dots", 0, 20, 400, 160), N("ds", "Dot size", 0, 1, 100, 16),
            K("c1", "Colour", 0, RED), K("c2", "Edge / shadow", 0, DARK), N("edge", "Edge width", 0, 0, 40, 0), { id: "stripes", label: "Stripes on sphere", sec: 0, type: "bool", def: true, live: false },
            N("op", "Opacity %", 1, 0, 100, 100), N("shade", "Shading %", 1, 0, 100, 65), N("rx", "Tilt X", 1, -180, 180, -20), N("ry", "Turn Y", 1, -180, 180, 30), N("rz", "Roll Z", 1, -180, 180, 0),
            N("vx", "Spin X (deg/s)", 1, -720, 720, 0), N("vy", "Spin Y (deg/s)", 1, -720, 720, 60), N("vz", "Spin Z (deg/s)", 1, -720, 720, 0),
            N("boom", "Explode", 1, 0, 1000, 0), N("float", "Float height", 1, 0, 300, 20),
            N("pamp", "Faces pulse out (px)", 1, 0, 1000, 0), N("pspeed", "Pulse speed (per s)", 1, 0, 5, 1), N("pphase", "Pulse offset between faces", 1, 0, 360, 60), N("fspin", "Faces spin (deg/s)", 1, -720, 720, 0), N("fscale", "Face size %", 1, 10, 300, 100), N("fdelay", "Faces appear one by one (s)", 2, 0, 1, 0),
            N("dur", "Duration (s)", 2, 0.01, 5, 1), N("stagger", "Delay (s)", 2, 0, 5, 0), L("ease", "Easing", 2, EASES, 2), B("out", "Animate out at end", 2, false)
          ],
          presets: [
            ["Cube", { shape: 0, w: 420, h: 420, d: 420, round: 0, edge: 0 }],
            ["Square tile", { shape: 0, w: 520, h: 520, d: 50, round: 0, edge: 0 }],
            ["Glass cube", { shape: 0, w: 420, h: 420, d: 420, round: 0, edge: 4, op: 40 }],
            ["Smooth sphere", { shape: 2, w: 600, op: 100, edge: 0 }],
            ["Dot sphere", { shape: 3, w: 700, op: 100, edge: 0, dots: 160 }],
            ["Cylinder", { shape: 1, w: 380, h: 480, sides: 36, op: 100, edge: 0 }],
            ["Hexagon", { shape: 1, w: 480, h: 160, sides: 6, op: 100, edge: 0 }],
            ["Triangle", { shape: 1, w: 420, h: 160, sides: 3, op: 100, edge: 0 }]
          ] },

        { key: "trans", name: "Transition",
          params: [
            L("mode", "Plays", 0, ["Cover the screen", "Uncover the screen", "Cover, then uncover"], 2), I("blocks", "Blocks across", 0, 2, 48, 14),
            L("colmode", "Colours", 0, ["One colour", "Mixed colours"], 1), K("c1", "Colour 1", 0, WHITE), K("c2", "Colour 2", 0, [0, 0, 0]), K("c3", "Colour 3", 0, [0.55, 0.55, 0.57]),
            L("pattern", "Pattern", 1, ["Random", "Left to right", "Top to bottom", "Centre out", "Diagonal"], 0), I("mix", "Randomness %", 1, 0, 100, 100),
            N("dur", "Cover time (s)", 2, 0.05, 3, 0.2), N("hold", "Hold covered (s)", 2, 0, 3, 0.05)
          ],
          presets: [
            ["Random pixels", { mode: 2, blocks: 14, colmode: 1, pattern: 0, mix: 100, dur: 0.2, hold: 0.05 }],
            ["Big blocks", { mode: 2, blocks: 6, colmode: 1, pattern: 0, mix: 100, dur: 0.3, hold: 0.08 }],
            ["Fine pixels", { mode: 2, blocks: 40, colmode: 1, pattern: 0, mix: 100, dur: 0.25, hold: 0.04 }],
            ["Panels 3 x 3", { mode: 2, blocks: 3, colmode: 0, pattern: 4, mix: 0, dur: 0.35, hold: 0.05, c1: [0, 0, 0] }],
            ["Wipe across", { mode: 2, blocks: 12, colmode: 0, pattern: 1, mix: 20, dur: 0.4, hold: 0, c1: [0.94, 0.08, 0.17] }],
            ["Flash white", { mode: 2, blocks: 2, colmode: 0, pattern: 0, mix: 0, dur: 0.1, hold: 0.04, c1: [1, 1, 1] }]
          ] },

        { key: "echo", name: "Echo text",
          params: [
            T("text", "Text", 0, "No Limits", 2), T("font", "Font (PostScript)", 0, ""), I("size", "Font size", 0, 10, 600, 220), K("color", "Front colour", 0, [0.2, 0.2, 0.22]), K("trail", "Trail colour", 0, [0.58, 0.58, 0.6]),
            L("align", "Align", 0, ["Left", "Centre", "Right"], 1),
            I("copies", "Copies", 1, 1, 16, 6), N("dx", "Step X", 1, -300, 300, 14), N("dy", "Step Y", 1, -300, 300, 62), N("fade", "Fade per copy %", 1, 0, 20, 0), N("tr", "Turn per copy", 1, -20, 20, 0)
          ].concat(timing(0.45, 0.7, 1, 0)),
          presets: [
            ["Diagonal stack", { copies: 6, dx: 14, dy: 62, fade: 0, tr: 0, dur: 0.45, stagger: 0.7, ease: 1 }],
            ["Down trail", { copies: 8, dx: 0, dy: 90, fade: 8, tr: 0, dur: 0.5, stagger: 0.8, ease: 1 }],
            ["Right echo", { copies: 6, dx: 90, dy: 0, fade: 10, tr: 0, dur: 0.5, stagger: 0.6, ease: 1 }],
            ["Tight shadow", { copies: 4, dx: 8, dy: 8, fade: 15, tr: 0, dur: 0.4, stagger: 0.3, ease: 0 }],
            ["Fan", { copies: 7, dx: 0, dy: 0, fade: 10, tr: 6, dur: 0.6, stagger: 0.9, ease: 2 }]
          ] },

        { key: "marker", name: "Highlight",
          params: [
            T("text", "Text", 0, "Highlight this", 2), T("font", "Font (PostScript)", 0, ""), I("size", "Font size", 0, 10, 400, 110), K("color", "Text colour", 0, [0.08, 0.08, 0.1]),
            L("style", "Style", 0, ["Marker", "Selection box", "Underline", "Strike through"], 0), K("mc", "Marker colour", 0, [1, 0.62, 0.05]),
            I("padx", "Space sideways", 0, 0, 100, 14), I("pady", "Space up and down", 0, 0, 100, 4), N("skew", "Slant", 1, -30, 30, 0), B("textin", "Text fades in", 1, false),
            N("dur", "Swipe time (s)", 2, 0.05, 3, 0.45), N("delay", "Start after (s)", 2, 0, 5, 0.25), L("ease", "Easing", 2, EASES, 1)
          ],
          presets: [
            ["Orange marker", { style: 0, mc: [1, 0.62, 0.05], color: [0.08, 0.08, 0.1], skew: 0, dur: 0.45, delay: 0.25, textin: false }],
            ["Yellow marker", { style: 0, mc: [1, 0.86, 0.1], color: [0.08, 0.08, 0.1], skew: -6, dur: 0.4, delay: 0.25, textin: false }],
            ["Blue selection", { style: 1, mc: [0.1, 0.38, 0.95], color: [1, 1, 1], skew: 0, dur: 0.6, delay: 0.2, textin: false }],
            ["Red underline", { style: 2, mc: [0.94, 0.08, 0.17], color: [0.96, 0.95, 0.93], skew: 0, dur: 0.4, delay: 0.3, textin: true }],
            ["Strike through", { style: 3, mc: [0.94, 0.08, 0.17], color: [0.96, 0.95, 0.93], skew: 0, dur: 0.3, delay: 0.4, textin: false }]
          ] },

        { key: "ticker", name: "Number ticker",
          params: [
            T("from", "Start number", 0, "0"), T("to", "End number", 0, "500000000"), T("pre", "Before the number", 0, ""), T("suf", "After the number", 0, ""),
            I("dec", "Decimals", 0, 0, 3, 0), { id: "commas", label: "Commas (1,000)", sec: 0, type: "bool", def: true, live: false },
            T("font", "Font (PostScript)", 0, ""), I("size", "Font size", 0, 10, 900, 360), K("color", "Colour", 0, WHITE),
            L("mode", "Moves", 1, ["Count in place", "Slide across the frame"], 1), N("slide", "Slide distance", 1, 0, 4000, 900),
            T("label", "Small label (optional)", 1, "in about 2 years"), I("lsize", "Label size", 1, 10, 200, 64), K("lc", "Label box colour", 1, BONE), K("ltc", "Label text colour", 1, DARK),
            N("dur", "Count time (s)", 2, 0.05, 10, 1.6), N("delay", "Start after (s)", 2, 0, 5, 0), L("ease", "Easing", 2, EASES, 1)
          ],
          presets: [
            ["Giant slide", { from: "0", to: "500000000", pre: "", suf: "", mode: 1, size: 420, slide: 1100, dur: 2, label: "in about 2 years", dec: 0, commas: true }],
            ["Money count", { from: "0", to: "93", pre: "$", suf: " billion", mode: 0, size: 300, slide: 0, dur: 1.2, label: "", dec: 0, commas: true }],
            ["Year flip", { from: "2011", to: "2024", pre: "", suf: "", mode: 0, size: 420, slide: 0, dur: 1.1, label: "", dec: 0, commas: false }],
            ["Percent", { from: "0", to: "33", pre: "", suf: "%", mode: 0, size: 420, slide: 0, dur: 1, label: "", dec: 0, commas: true }],
            ["Decimal", { from: "0", to: "81.3", pre: "$", suf: "B", mode: 0, size: 340, slide: 0, dur: 1.2, label: "", dec: 1, commas: true }]
          ] },

        { key: "glow", name: "Glow card",
          params: [
            T("text", "Text", 0, "CEO", 2), T("font", "Font (PostScript)", 0, ""), I("size", "Font size", 0, 10, 600, 170), K("color", "Text colour", 0, WHITE),
            I("bw", "Box width", 0, 40, 3000, 720), I("bh", "Box height", 0, 40, 3000, 420), I("rad", "Corner radius", 0, 0, 300, 14), K("fill", "Box colour", 0, [0.07, 0.07, 0.09]),
            I("border", "Border width", 0, 0, 80, 16), K("bc", "Border colour", 0, WHITE),
            N("glow", "Glow strength", 1, 0, 400, 120), N("gr", "Glow size", 1, 0, 300, 90), N("flash", "Flash %", 1, 0, 100, 100),
            N("tilt", "Tilt", 1, -45, 45, 6), N("fs", "From scale %", 1, 20, 400, 130), N("fr", "From turn", 1, -180, 180, -8),
            N("dur", "Duration (s)", 2, 0.05, 4, 0.6), N("delay", "Start after (s)", 2, 0, 5, 0), L("ease", "Easing", 2, EASES, 1), B("out", "Animate out at end", 2, false)
          ],
          presets: [
            ["Flare in", { border: 16, bc: [1, 1, 1], fill: [0.07, 0.07, 0.09], glow: 120, gr: 90, flash: 100, tilt: 6, fs: 130, fr: -8, dur: 0.6 }],
            ["Soft bloom", { border: 8, bc: [1, 1, 1], fill: [0.07, 0.07, 0.09], glow: 80, gr: 120, flash: 0, tilt: 0, fs: 100, fr: 0, dur: 1, ease: 0 }],
            ["Hard blast", { border: 16, bc: [1, 1, 1], fill: [0.07, 0.07, 0.09], glow: 300, gr: 160, flash: 100, tilt: 0, fs: 220, fr: 0, dur: 0.35 }],
            ["Polaroid tilt", { border: 34, bc: [1, 1, 1], fill: [0.12, 0.12, 0.14], glow: 140, gr: 80, flash: 90, tilt: 8, fs: 120, fr: -12, dur: 0.7, ease: 2 }],
            ["Red neon", { border: 10, bc: [0.94, 0.08, 0.17], fill: [0.05, 0.02, 0.03], color: [1, 0.85, 0.85], glow: 220, gr: 130, flash: 0, tilt: 0, fs: 100, fr: 0, dur: 0.8, ease: 1 }]
          ] },

        { key: "boxrev", name: "Glow box",
          params: [
            T("text", "Text", 0, "Logical Thinking", 3), T("font", "Font (PostScript)", 0, ""), I("size", "Font size", 0, 10, 500, 120), K("color", "Text colour", 0, [0.08, 0.08, 0.1]),
            K("bc", "Box colour", 0, [0.03, 0.03, 0.04]), I("padx", "Box space sideways", 0, 0, 120, 14), I("pady", "Box space up and down", 0, 0, 120, 6), I("gap", "Space between words", 0, 0, 300, 34),
            L("style", "Box leaves", 1, ["Cut away", "Wipe off to the right", "Shrink to nothing"], 1), N("glow", "Box glow", 1, 0, 300, 0),
            N("boxt", "Box time (s)", 2, 0.03, 1, 0.14), N("stagger", "Between words (s)", 2, 0.05, 3, 0.35), N("delay", "Start after (s)", 2, 0, 10, 0)
          ],
          presets: [
            ["Black bar", { bc: [0.03, 0.03, 0.04], color: [0.08, 0.08, 0.1], style: 1, glow: 0, padx: 14, pady: 6, boxt: 0.14, stagger: 0.35 }],
            ["Quick cut", { bc: [0.03, 0.03, 0.04], color: [0.08, 0.08, 0.1], style: 0, glow: 0, padx: 10, pady: 4, boxt: 0.08, stagger: 0.28 }],
            ["Red bar", { bc: [0.94, 0.08, 0.17], color: [0.08, 0.08, 0.1], style: 1, glow: 60, padx: 16, pady: 8, boxt: 0.16, stagger: 0.35 }],
            ["White glow", { bc: [1, 1, 1], color: [1, 1, 1], style: 2, glow: 160, padx: 18, pady: 8, boxt: 0.18, stagger: 0.4 }],
            ["Wide block", { bc: [0.03, 0.03, 0.04], color: [0.08, 0.08, 0.1], style: 2, glow: 0, padx: 44, pady: 24, boxt: 0.2, stagger: 0.45 }]
          ] },

        { key: "wipe", name: "Wipe",
          params: [
            L("mode", "Shape", 0, ["Bar sweep", "Edge wipe", "Split open", "Circle in steps", "Shutters"], 0), L("dir", "Direction", 0, ["Left to right", "Right to left", "Top to bottom", "Bottom to top"], 0),
            K("c1", "Colour", 0, [0.03, 0.03, 0.04]), I("bar", "Bar width %", 1, 5, 100, 30), I("count", "Stripes / steps", 1, 2, 40, 10), N("slant", "Slant", 1, -45, 45, 0),
            N("dur", "Time in (s)", 2, 0.05, 3, 0.3), N("hold", "Hold covered (s)", 2, 0, 3, 0.05), L("ease", "Easing", 2, EASES, 1)
          ],
          presets: [
            ["Black bar", { mode: 0, dir: 0, c1: [0.03, 0.03, 0.04], bar: 35, slant: 0, dur: 0.3, ease: 0 }],
            ["Edge wipe", { mode: 1, dir: 0, c1: [0.03, 0.03, 0.04], slant: 0, dur: 0.3, hold: 0.05, ease: 1 }],
            ["Slanted red wipe", { mode: 1, dir: 0, c1: [0.94, 0.08, 0.17], slant: 22, dur: 0.35, hold: 0.04, ease: 1 }],
            ["Split open", { mode: 2, dir: 0, c1: [0.03, 0.03, 0.04], dur: 0.3, hold: 0.06, ease: 1 }],
            ["Circle in steps", { mode: 3, c1: [0.94, 0.08, 0.17], count: 10, dur: 0.4, hold: 0.06, ease: 0 }],
            ["Blinds", { mode: 4, dir: 0, c1: [0.03, 0.03, 0.04], count: 10, dur: 0.35, hold: 0.04, ease: 0 }],
            ["Flat blinds", { mode: 4, dir: 2, c1: [1, 1, 1], count: 8, dur: 0.35, hold: 0.04, ease: 0 }]
          ] },

        { key: "whip", name: "Whip",
          params: [
            { id: "dur", label: "Whole move (s)", sec: 2, type: "num", min: 0.1, max: 3, def: 0.4, live: false },
            N("blur", "Blur length", 0, 0, 1000, 220), N("angle", "Blur direction", 0, -180, 180, 90), N("zoom", "Zoom %", 0, 0, 300, 60),
            N("shake", "Shake", 1, 0, 200, 30), N("flash", "Flash %", 1, 0, 100, 40), N("sharp", "Peak sharpness", 2, 0.2, 4, 1.5)
          ],
          presets: [
            ["Whip pan", { dur: 0.35, blur: 260, angle: 90, zoom: 20, shake: 10, flash: 15, sharp: 1.5 }],
            ["Zoom punch", { dur: 0.4, blur: 160, angle: 90, zoom: 90, shake: 20, flash: 30, sharp: 2 }],
            ["Shaky flash", { dur: 0.3, blur: 120, angle: 45, zoom: 40, shake: 90, flash: 70, sharp: 2.5 }],
            ["Vertical whip", { dur: 0.35, blur: 300, angle: 0, zoom: 10, shake: 10, flash: 10, sharp: 1.5 }]
          ] },
        { key: "fx", name: "Effects",
          params: [
            B("gon", "Glow", 0, true), N("gs", "Glow strength", 0, 0, 300, 100), N("gr", "Glow size", 0, 0, 300, 60), B("gu", "Use a glow colour", 0, false), K("gcol", "Glow colour", 0, [1, 0.8, 0.3]),
            B("bon", "Fast box blur", 0, false), N("br", "Blur radius", 0, 0, 200, 12), N("bi", "Blur passes", 0, 1, 5, 1),
            B("ton", "Colour overlay", 0, false), K("tc", "Overlay colour", 0, RED), N("ta", "Overlay amount %", 0, 0, 100, 100)
          ],
          presets: [
            ["Soft glow", { gon: true, gs: 80, gr: 50, gu: false, bon: false, ton: false }],
            ["Neon", { gon: true, gs: 220, gr: 120, gu: true, gcol: [1, 0.15, 0.3], bon: false, ton: false }],
            ["Blur only", { gon: false, bon: true, br: 18, bi: 2, ton: false }],
            ["Dreamy", { gon: true, gs: 120, gr: 90, gu: false, bon: true, br: 8, bi: 2, ton: false }],
            ["Red wash", { gon: false, bon: false, ton: true, tc: [0.94, 0.08, 0.17], ta: 70 }],
            ["Warm glow", { gon: true, gs: 140, gr: 80, gu: true, gcol: [1, 0.7, 0.2], bon: false, ton: true, tc: [1, 0.6, 0.2], ta: 25 }]
          ] },
        { key: "boxlay", name: "Glow box (layers)",
          params: [
            K("bc", "Box colour", 0, [0.03, 0.03, 0.04]), I("padx", "Box space sideways", 0, 0, 300, 14), I("pady", "Box space up and down", 0, 0, 300, 10),
            L("style", "Box leaves", 1, ["Cut away", "Wipe off to the right", "Shrink to nothing"], 1), N("glow", "Box glow", 1, 0, 300, 0),
            N("boxt", "Box time (s)", 2, 0.03, 1, 0.16), N("stagger", "Between layers (s)", 2, 0, 3, 0.25), N("delay", "Start after (s)", 2, 0, 10, 0)
          ],
          presets: [
            ["Black bar", { bc: [0.03, 0.03, 0.04], style: 1, glow: 0, padx: 14, pady: 10, boxt: 0.16, stagger: 0.25 }],
            ["Quick cut", { bc: [0.03, 0.03, 0.04], style: 0, glow: 0, padx: 8, pady: 6, boxt: 0.08, stagger: 0.2 }],
            ["Red bar", { bc: [0.94, 0.08, 0.17], style: 1, glow: 60, padx: 16, pady: 10, boxt: 0.18, stagger: 0.25 }],
            ["White glow", { bc: [1, 1, 1], style: 2, glow: 160, padx: 18, pady: 12, boxt: 0.2, stagger: 0.3 }],
            ["Big block", { bc: [0.03, 0.03, 0.04], style: 2, glow: 0, padx: 60, pady: 40, boxt: 0.22, stagger: 0.35 }]
          ] }
    ];
    // ---- captions: a cue is [start, end, text]. Used by the page's preview and by After Effects.
    // Subtitle files only time whole lines, so words share a line's time by their length. One-word cues keep their exact time.
    function captionChunks(cues, max, upper) {
        var out = [], cur = null, lastMulti = false, i, k;
        for (i = 0; i < cues.length; i++) {
            var a = Number(cues[i][0]), b = Math.max(a + 0.05, Number(cues[i][1])), raw = String(cues[i][2]).split(/\s+/), ws = [], total = 0;
            for (k = 0; k < raw.length; k++) { if (raw[k]) { ws.push(raw[k]); total += raw[k].length + 2; } }
            var t = a, multi = ws.length > 1;
            for (k = 0; k < ws.length; k++) {
                var d = (b - a) * (ws[k].length + 2) / total, w = { t: upper ? ws[k].toUpperCase() : ws[k], s: t, e: t + d };
                if (!cur || cur.w.length >= max || t - cur.e > 0.5 || (k === 0 && (multi || lastMulti))) { cur = { s: t, e: t + d, w: [] }; out.push(cur); }
                cur.w.push(w); cur.e = w.e; t += d;
            }
            if (ws.length) { lastMulti = multi; }
        }
        // two captions never overlap
        for (i = 0; i < out.length - 1; i++) { if (out[i].e > out[i + 1].s) { out[i].e = Math.max(out[i].s + 0.04, out[i + 1].s); } }
        return out;
    }
    // Breaks a caption into lines and places every word: x = centre of the word, line = line number
    function captionLayout(words, widthOf, space, maxW, rtl) {
        var lines = [], cur = null, i, k;
        for (i = 0; i < words.length; i++) {
            var w = widthOf(words[i].t);
            if (!cur || cur.w + space + w > maxW) { cur = { w: 0, from: i, items: [] }; lines.push(cur); }
            if (cur.items.length) { cur.w += space; }
            cur.items.push({ at: cur.w + w / 2, w: w }); cur.w += w;
        }
        var pos = [], widest = 0;
        for (i = 0; i < lines.length; i++) {
            widest = Math.max(widest, lines[i].w);
            for (k = 0; k < lines[i].items.length; k++) { var q = lines[i].items[k], x = q.at - lines[i].w / 2; pos.push({ x: rtl ? -x : x, w: q.w, line: i }); }
        }
        return { pos: pos, lines: lines.length, width: widest };
    }

    // every tool also gets a glow and a colour overlay (added to the layers it makes)
    (function () {
        for (var q = 0; q < MODULES.length; q++) {
            if (MODULES[q].key === "fx") { continue; }
            MODULES[q].params.push(
                { id: "fgon", label: "Extra glow", sec: 3, type: "bool", def: false, live: false }, K("fgc", "Extra glow colour", 3, [1, 0.8, 0.3]), B("fgu", "Use the extra glow colour", 3, false),
                N("fgs", "Extra glow strength", 3, 0, 300, 100), N("fgr", "Extra glow size", 3, 0, 300, 60),
                { id: "fbon", label: "Fast box blur", sec: 3, type: "bool", def: false, live: false }, N("fbr", "Blur radius", 3, 0, 200, 12), N("fbi", "Blur passes", 3, 1, 5, 1),
                { id: "ftint", label: "Colour overlay", sec: 3, type: "bool", def: false, live: false }, K("ftc", "Overlay colour", 3, RED), N("fta", "Overlay amount %", 3, 0, 100, 100));
        }
    })();
    (function () { for (var q = 0; q < MODULES.length; q++) { for (var r = 0; r < MODULES[q].params.length; r++) { if (MODULES[q].params[r].id === "ease" && MODULES[q].params[r].type === "list") { MODULES[q].params[r].live = true; } } } })();
    return { pathGroup: pathGroup, pathMake: pathMake, pathStr: pathStr, pathParse: pathParse, PATHS: PATHS, arrange: arrange, placeStr: placeStr, placeParse: placeParse, ARRANGE: ARRANGE, captionChunks: captionChunks, captionLayout: captionLayout, MODULES: MODULES, EASES: EASES, ORDERS: ORDERS };
})();

(function () {
    var APP = "All-In-One Animator";
    var TAG = "AIORIG:", MEMBER = "AIOLAYER:";
    var warnings = [], MODULES = AIO_SCHEMA.MODULES;
    var WHITE = [1, 1, 1], DARK = [0.08, 0.08, 0.1];

    // an error meant for the user, not a bug: shown without a line number
    function say(msg) { var e = new Error(msg); e.friendly = true; return e; }
    function moduleIndex(key) { for (var i = 0; i < MODULES.length; i++) { if (MODULES[i].key === key) { return i; } } return -1; }
    function param(m, id) { for (var i = 0; i < m.params.length; i++) { if (m.params[i].id === id) { return m.params[i]; } } return null; }
    function defaults(m) { var v = {}; for (var i = 0; i < m.params.length; i++) { v[m.params[i].id] = m.params[i].def; } return v; }

    // ---------------------------------------------------------------- helpers
    function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function esc(s) { return String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"'); }
    function n4(x) { return String(Math.round(x * 10000) / 10000); }

    function pack(m, vals, pics, id) {
        var a = ["id=" + id, "m=" + m.key, "pics=" + pics.join(".")];
        for (var i = 0; i < m.params.length; i++) {
            var p = m.params[i], v = vals[p.id];
            if (p.type === "cues") { continue; } // too long for a comment: kept in its own layer
            if (p.type === "color") { v = v.join(","); }
            if (p.type === "bool") { v = v ? 1 : 0; }
            a.push("p_" + p.id + "=" + encodeURIComponent(String(v)));
        }
        return TAG + a.join("&");
    }
    function unpack(s) {
        var o = {}, a = s.substring(TAG.length).split("&");
        for (var i = 0; i < a.length; i++) { var k = a[i].indexOf("="); o[a[i].substring(0, k)] = decodeURIComponent(a[i].substring(k + 1)); }
        var mi = moduleIndex(o.m); if (mi < 0) { return null; }
        var m = MODULES[mi], vals = defaults(m), pics = [], q = o.pics ? o.pics.split(".") : [];
        for (var j = 0; j < q.length; j++) { pics.push(Number(q[j])); }
        for (var x = 0; x < m.params.length; x++) {
            var p = m.params[x], v = o["p_" + p.id];
            if (v === undefined) { continue; }
            if (p.type === "color") { var c = v.split(","); v = [Number(c[0]), Number(c[1]), Number(c[2])]; }
            else if (p.type === "bool") { v = v === "1"; }
            else if (p.type !== "text") { v = Number(v); }
            vals[p.id] = v;
        }
        return { id: o.id, mi: mi, vals: vals, pics: pics };
    }

    function itemById(id) {
        for (var i = 1; i <= app.project.numItems; i++) { if (app.project.item(i).id === id) { return app.project.item(i); } }
        return null;
    }
    function activeComp() { var c = app.project ? app.project.activeItem : null; return (c && c instanceof CompItem) ? c : null; }
    function findCtrl(comp, id) {
        try {
            for (var i = 1; i <= comp.numLayers; i++) { if (comp.layer(i).comment.indexOf(TAG + "id=" + id + "&") === 0) { return comp.layer(i); } }
        } catch (e) {}
        return null;
    }
    function uniqueName(comp, base) {
        for (var k = 1; ; k++) {
            var hit = false;
            for (var i = 1; i <= comp.numLayers; i++) { if (comp.layer(i).name === base + " " + k) { hit = true; } }
            if (!hit) { return base + " " + k; }
        }
    }
    function folder() {
        for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name === "AIO Animator") { return it; } }
        return app.project.items.addFolder("AIO Animator");
    }

    function setExp(prop, str) {
        prop.expression = str;
        if (prop.expressionError) { warnings.push(prop.name + ": " + prop.expressionError); }
    }
    function tf(layer, name) { return layer.property("ADBE Transform Group").property("ADBE " + name); }
    function effect(layer, match, name) {
        var e = layer.property("ADBE Effect Parade").addProperty(match);
        if (name) { e.name = name; }
        return e;
    }

    // ---------------------------------------------------------------- controller
    function ctlEffect(ctrl, name) { return ctrl.property("ADBE Effect Parade").property(name); }
    function setCtl(ctrl, name, type, val, comp) {
        var e = ctlEffect(ctrl, name);
        if (!e) {
            var match = "ADBE Slider Control";
            if (type === "bool") { match = "ADBE Checkbox Control"; }
            if (type === "color") { match = "ADBE Color Control"; }
            e = effect(ctrl, match, name);
        }
        var v = val;
        if (type === "bool") { v = val ? 1 : 0; }
        if (type === "color") { v = [val[0], val[1], val[2], 1]; }
        var p = e.property(1);
        if (p.numKeys > 0) { p.setValueAtTime(comp.time, v); } else { p.setValue(v); }
    }
    function picName(n, p) { return "Pic " + n + " " + p.label; }

    // ctx: everything a build function needs
    function makeCtx(comp, ctrl, m, vals, pics, id) {
        var ctx = { comp: comp, ctrl: ctrl, m: m, v: vals, id: id, last: ctrl, cards: {}, srcs: [], members: [] };
        for (var i = 0; i < pics.length; i++) { var it = itemById(pics[i]); if (it) { ctx.srcs.push(it); } }
        // expression text for a setting: live ones read the controller, the rest are written in as numbers
        ctx.x = function (pid) {
            var p = param(m, pid);
            return p.live ? 'C.effect("' + esc(p.label) + '")(1)' : n4(Number(vals[pid]));
        };
        ctx.head = 'var C=thisComp.layer("' + esc(ctrl.name) + '");\nvar t=time-C.inPoint;\n';
        ctx.add = function (layer, name, parent) {
            layer.name = name;
            ctx.members.push(layer);
            layer.comment = MEMBER + id;
            layer.moveAfter(ctx.last);
            ctx.last = layer;
            layer.startTime = ctrl.inPoint;
            layer.inPoint = ctrl.inPoint;
            layer.outPoint = ctrl.outPoint;
            layer.parent = parent || ctrl;
            tf(layer, "Position").setValue([0, 0, 0]);
            if (layer.nullLayer) { tf(layer, "Anchor Point").setValue([0, 0, 0]); }
            return layer;
        };
        return ctx;
    }

    var EASE_BODY = [
        "return x*x*(3-2*x);",
        "return x>=1?1:(1-Math.pow(2,-10*x))/(1-Math.pow(2,-10));",
        "var k=x-1; return 1+2.7*k*k*k+1.7*k*k;",
        "var b=7.5625,d=2.75; if(x<1/d){return b*x*x;} if(x<2/d){x=x-1.5/d;return b*x*x+0.75;} if(x<2.5/d){x=x-2.25/d;return b*x*x+0.9375;} x=x-2.625/d; return b*x*x+0.984375;",
        "if(x<=0){return 0;} if(x>=1){return 1;} return Math.pow(2,-10*x)*Math.sin((x*10-0.75)*2.0943951)+1;",
        "return x;"
    ];
    // with a context the easing is read from the controller, so it can be changed after the animation is in the comp
    function easeFn(i, ctx, map) {
        if (ctx && ctx.m && param(ctx.m, "ease") && param(ctx.m, "ease").live) {
            var c = "var EI=Math.round(" + ctx.x("ease") + ");" + (map ? "EI=[" + map.join(",") + "][Math.max(0,Math.min(" + (map.length - 1) + ",EI))];" : "") + "\nfunction E(x){x=Math.max(0,Math.min(1,x));switch(EI){", k;
            for (k = 0; k < EASE_BODY.length; k++) { c += "case " + k + ": " + EASE_BODY[k] + " "; }
            return c + "default: return x;}}\n";
        }
        return "function E(x){x=Math.max(0,Math.min(1,x)); " + EASE_BODY[i] + "}\n";
    }
    // P goes 0 -> 1 on the way in, and back to 0 at the end when "Animate out" is on
    function progress(ctx, o) {
        return easeFn(ctx.v.ease, ctx) + "var D=Math.max(" + ctx.x("dur") + ",0.001),S=" + ctx.x("stagger") + ",o=" + o + ";\n" +
            "var P=E((t-o*S)/D);\nif(" + ctx.x("out") + ">0.5){var q=(time-(C.outPoint-D-S)-o*S)/D; if(q>0){P=E(1-q);}}\n";
    }

    function orderList(type, cols, rows) {
        var raw = [], r = rng(4242), i, c, y, mx = (cols - 1) / 2, my = (rows - 1) / 2;
        for (y = 0; y < rows; y++) {
            for (c = 0; c < cols; c++) {
                i = y * cols + c;
                var d = Math.sqrt((c - mx) * (c - mx) + (y - my) * (y - my));
                raw.push([i, -i, d, -d, r(), c + y, c, y][type]);
            }
        }
        var lo = raw[0], hi = raw[0];
        for (i = 0; i < raw.length; i++) { lo = Math.min(lo, raw[i]); hi = Math.max(hi, raw[i]); }
        for (i = 0; i < raw.length; i++) { raw[i] = hi > lo ? (raw[i] - lo) / (hi - lo) : 0; }
        return raw;
    }

    // ---------------------------------------------------------------- drawing helpers
    function roundPath(x, y, w, h, rx, ry) {
        rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
        var k = 0.5523, s = new Shape(), a = rx * k, b = ry * k;
        s.vertices = [[x + rx, y], [x + w - rx, y], [x + w, y + ry], [x + w, y + h - ry], [x + w - rx, y + h], [x + rx, y + h], [x, y + h - ry], [x, y + ry]];
        s.inTangents = [[-a, 0], [0, 0], [0, -b], [0, 0], [a, 0], [0, 0], [0, b], [0, 0]];
        s.outTangents = [[0, 0], [a, 0], [0, 0], [0, b], [0, 0], [-a, 0], [0, 0], [0, -b]];
        s.closed = true;
        return s;
    }
    // kind: rect | ellipse | poly. Expressions are optional. AE invalidates sibling references, so set each item before adding the next.
    function drawShape(layer, kind, o) {
        var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"), s;
        if (kind === "poly") {
            s = g.addProperty("ADBE Vector Shape - Star");
            s.property("ADBE Vector Star Type").setValue(2);
            s.property("ADBE Vector Star Points").setValue(o.points);
            s.property("ADBE Vector Star Rotation").setValue(o.rotation);
            setExp(s.property("ADBE Vector Star Outer Radius"), o.radiusExp);
        } else {
            var el = kind === "ellipse";
            s = g.addProperty(el ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect");
            var sz = s.property(el ? "ADBE Vector Ellipse Size" : "ADBE Vector Rect Size");
            if (o.sizeExp) { setExp(sz, o.sizeExp); } else { sz.setValue(o.size); }
            if (o.pos) { s.property(el ? "ADBE Vector Ellipse Position" : "ADBE Vector Rect Position").setValue(o.pos); }
            if (!el && o.round) { s.property("ADBE Vector Rect Roundness").setValue(o.round); }
            if (!el && o.roundExp) { setExp(s.property("ADBE Vector Rect Roundness"), o.roundExp); }
        }
        if (o.strokeExp) {
            var st = g.addProperty("ADBE Vector Graphic - Stroke");
            setExp(st.property("ADBE Vector Stroke Color"), o.strokeExp);
            setExp(st.property("ADBE Vector Stroke Width"), o.strokeWidthExp);
            setExp(st.property("ADBE Vector Stroke Opacity"), o.strokeOpacityExp);
        }
        var f = g.addProperty("ADBE Vector Graphic - Fill");
        if (o.fillExp) { setExp(f.property("ADBE Vector Fill Color"), o.fillExp); } else { f.property("ADBE Vector Fill Color").setValue([o.color[0], o.color[1], o.color[2], 1]); }
    }

    // A card is a small comp holding one picture (cropped to fill) or one colour, with rounded corners.
    // Live colour for layers whose colour is part of their pixels (text, plain colour cards): a Fill effect read from the controller
    function tintFx(ctx, layer, pid) {
        var e = effect(layer, "ADBE Fill", "Colour"), pr = null, i;
        for (i = 1; i <= (e.numProperties || 0); i++) { if (e.property(i).name === "Color") { pr = e.property(i); } }
        if (!pr) { pr = e.property("ADBE Fill-0003"); }
        setExp(pr, ctx.head + ctx.x(pid) + ";");
        return e;
    }
    function card(ctx, src, color, w, h, rad, stripes) {
        w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h));
        var key = [src ? src.id : color.join(","), w, h, rad, stripes ? stripes.join(",") : ""].join("|");
        if (ctx.cards[key]) { return ctx.cards[key]; }
        var c = app.project.items.addComp("AIO " + (src ? src.name : "colour"), w, h, 1, ctx.comp.duration, ctx.comp.frameRate);
        c.parentFolder = folder(); c.comment = MEMBER + ctx.id;
        if (src) {
            var l = c.layers.add(src), k = Math.max(w / src.width, h / src.height);
            l.startTime = 0;
            tf(l, "Position").setValue([w / 2, h / 2]);
            tf(l, "Scale").setValue([k * 100, k * 100, 100]);
            if (rad > 0) {
                var mk = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
                mk.property("ADBE Mask Shape").setValue(roundPath((src.width - w / k) / 2, (src.height - h / k) / 2, w / k, h / k, rad / k, rad / k));
            }
        } else {
            var s = c.layers.addShape();
            s.startTime = 0;
            tf(s, "Position").setValue([w / 2, h / 2]);
            if (stripes) { for (var i = 0; i < 8; i++) { drawShape(s, "rect", { size: [w / 16, h], pos: [-w / 2 + w / 32 + i * w / 8, 0], color: stripes }); } }
            drawShape(s, "rect", { size: [w, h], round: rad, color: color });
        }
        ctx.cards[key] = c;
        return c;
    }
    function cardFor(ctx, i, w, h, rad) {
        if (ctx.srcs.length) { return card(ctx, ctx.srcs[i % ctx.srcs.length], null, w, h, rad); }
        return card(ctx, null, [1, 1, 1], w, h, rad);
    }

    function addText(ctx, str, o) {
        var l = ctx.comp.layers.addText(str), sp = l.property("ADBE Text Properties").property("ADBE Text Document"), d = o.doc || sp.value;
        if (!o.doc) { try { d.resetCharStyle(); d.resetParagraphStyle(); } catch (e) {} }
        d.text = str;
        d.fontSize = o.size; d.applyFill = true; d.fillColor = o.color; d.applyStroke = false;
        if (o.stroke > 0) { d.applyStroke = true; d.strokeColor = o.strokeColor; d.strokeWidth = o.stroke; d.strokeOverFill = false; }
        if (/[\u0600-\u06FF]/.test(str)) { try { d.direction = ParagraphDirection.DIRECTION_RIGHT_TO_LEFT; } catch (e5) {} } // After Effects 24+
        d.justification = [ParagraphJustification.LEFT_JUSTIFY, ParagraphJustification.CENTER_JUSTIFY, ParagraphJustification.RIGHT_JUSTIFY][o.align];
        if (o.leading) { try { d.autoLeading = false; } catch (e2) {} try { d.leading = o.leading; } catch (e3) {} }
        if (o.font) { try { d.font = o.font; } catch (e4) { warnings.push("Font not found: " + o.font); } }
        sp.setValue(d);
        if (o.live) { tintFx(ctx, l, o.live); }
        return l;
    }

    // ---------------------------------------------------------------- 1. text
    function buildText(ctx) {
        var v = ctx.v, x = ctx.x, str = String(v.text).replace(/\r\n|\n/g, "\r");
        if (!str) { throw say("Type some text first."); }
        // Blank font: keep whatever font was chosen on the old layer in the Character panel
        var l = addText(ctx, str, { size: v.size, color: v.color, live: "color", align: v.align, font: v.font, doc: v.font ? null : ctx.oldDoc });
        var r = l.sourceRectAtTime(0, false);
        ctx.add(l, "Text");
        tf(l, "Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2, 0]);
        var tp = l.property("ADBE Text Properties"), more = tp.property("ADBE Text More Options");
        try {
            more.property("ADBE Text Anchor Point Option").setValue([1, 2, 3][v.unit]);
            more.property("ADBE Text Anchor Point Align").setValue([0, -35]);
        } catch (e) {}
        var an = tp.property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "In / Out";
        var h = ctx.head;
        function ap(match, body) { setExp(an.property("ADBE Text Animator Properties").addProperty(match), h + body); }
        ap("ADBE Text Position 3D", "var a=" + x("fx") + ",b=" + x("fy") + ";\nvalue.length>2?[a,b,0]:[a,b];");
        ap("ADBE Text Scale 3D", "var a=" + x("fs") + ";\nvalue.length>2?[a,a,100]:[a,a];");
        ap("ADBE Text Rotation", x("fr") + ".value;");
        ap("ADBE Text Opacity", x("fo") + ".value;");
        ap("ADBE Text Blur", "var a=" + x("fb") + ";\n[a,a];");
        ap("ADBE Text Tracking Amount", x("ft") + ".value;");
        ap("ADBE Text Fill Color", "var a=" + x("fc") + ".value,b=[" + v.color.join(",") + ",1];\n" + x("fcOn") + ">0.5?a:b;");
        var idx = "var n=Math.max(textTotal-1,1),i=textIndex-1,m=n/2;\n", o = ["i/n", "1-i/n", "Math.abs(i-m)/m", "1-Math.abs(i-m)/m", "random()", "i/n", "i/n", "i/n"][v.order];
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        sel.property("ADBE Text Range Type2").setValue([1, 3, 4][v.unit]);
        setExp(sel.property("ADBE Text Expressible Amount"), h + "seedRandom(textIndex,true);\n" + idx + progress(ctx, o) + "var A=(1-P)*100;\n[A,A,A];");

        var wv = tp.property("ADBE Text Animators").addProperty("ADBE Text Animator"); wv.name = "Wave";
        setExp(wv.property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D"), h + "var a=" + x("wh") + ";\nvalue.length>2?[0,a,0]:[0,a];");
        var ws = wv.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        ws.property("ADBE Text Range Type2").setValue([1, 3, 4][v.unit]);
        setExp(ws.property("ADBE Text Expressible Amount"), h + "var A=Math.sin(t*" + x("ws") + "*2-textIndex*0.6)*100;\n[A,A,A];");
    }

    // ---------------------------------------------------------------- text presets (.ffx files from the panel folder)
    function buildFxText(ctx) {
        var v = ctx.v, str = String(v.text).replace(/\r\n|\n/g, "\r");
        if (!/\S/.test(str)) { throw say("Type some text first."); }
        var dir = $.global.AIO_PRESET_DIR;
        if (!dir) { throw say("The panel did not tell After Effects where the presets are. Restart After Effects."); }
        var file = v.ffx ? new File(v.ffx) : new File(dir + "/" + ctx.m.files[v.preset]);
        if (!file.exists) { throw say("Preset file not found: " + (v.ffx || ctx.m.files[v.preset])); }
        var l = addText(ctx, str, { size: v.size, color: v.color, align: v.align, font: v.font, doc: v.font ? null : ctx.oldDoc });
        var r = l.sourceRectAtTime(0, false);
        ctx.add(l, "Text");
        tf(l, "Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2, 0]);
        ctx.comp.time = ctx.ctrl.inPoint; // a preset's keyframes start at the current time
        try { l.applyPreset(file); } catch (e) { throw say("After Effects could not apply " + ctx.m.files[v.preset] + "."); }
    }

    // ---------------------------------------------------------------- typewriter with a cursor (line, block, picture...)
    function buildTyper(ctx) {
        var v = ctx.v, x = ctx.x, str = String(v.text).replace(/\r\n|\n/g, "\r");
        if (!/\S/.test(str)) { throw say("Type some text first."); }
        if (str.length > 400) { throw say("Typewriter text can be 400 letters at most."); }
        if ((v.cur === 3 || v.cur === 4) && !ctx.srcs.length) { throw say(v.cur === 4 ? "Add the 3D model for the cursor first (a picture or video render of it, or a comp)." : "Add a picture for the cursor first."); }
        var lines = str.split("\r"), i, k, size = v.size, lead = size * 1.2;
        // widths come from After Effects itself: the text up to each letter is measured once
        var probe = addText(ctx, "x", { size: size, color: v.color, align: 0, font: v.font, doc: v.font ? null : ctx.oldDoc }), sp = probe.property("ADBE Text Properties").property("ADBE Text Document");
        function rectW(q) { var d = sp.value; d.text = q; sp.setValue(d); return probe.sourceRectAtTime(0, false).width; }
        var dots = rectW(".."), X = [], Y = [], w, x0, W, my = -size * 0.33;
        for (i = 0; i < lines.length; i++) {
            W = lines[i].length ? rectW("." + lines[i] + ".") - dots : 0;
            x0 = v.align === 0 ? 0 : v.align === 1 ? -W / 2 : -W;
            if (!X.length) { X.push(n4(x0)); Y.push(n4(i * lead + my)); }
            for (k = 0; k < lines[i].length; k++) { w = rectW("." + lines[i].substr(0, k + 1) + ".") - dots; X.push(n4(x0 + w)); Y.push(n4(i * lead + my)); }
            if (i < lines.length - 1) { X.push(n4(x0 + W)); Y.push(n4(i * lead + my)); } // the line break counts as a letter
        }
        probe.remove();
        var N = X.length - 1;
        var l = addText(ctx, str, { size: size, color: v.color, align: v.align, font: v.font, doc: v.font ? null : ctx.oldDoc });
        var r = l.sourceRectAtTime(0, false), ax = r.left + r.width / 2, ay = r.top + r.height / 2;
        ctx.add(l, "Text");
        tf(l, "Anchor Point").setValue([ax, ay, 0]);
        var tp = l.property("ADBE Text Properties"), an = tp.property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "Typing";
        setExp(an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity"), "0;");
        var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
        sel.property("ADBE Text Range Type2").setValue(1);
        setExp(sel.property("ADBE Text Expressible Amount"), ctx.head + "var A=(t>=(textIndex-1)/Math.max(" + x("cps") + ",0.01)+" + x("delay") + ")?0:100;\n[A,A,A];");

        if (v.gon) {
            // a second copy of the text sits on top: every letter shows it in the glow colour, then it fades away
            var gl = addText(ctx, str, { size: size, color: v.color, live: "gc", align: v.align, font: v.font, doc: v.font ? null : ctx.oldDoc });
            ctx.add(gl, "Glow text"); gl.moveBefore(l);
            tf(gl, "Anchor Point").setValue([ax, ay, 0]);
            var ga = gl.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); ga.name = "Glow fade";
            setExp(ga.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity"), "0;");
            var gsel = ga.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
            gsel.property("ADBE Text Range Type2").setValue(1);
            setExp(gsel.property("ADBE Text Expressible Amount"), ctx.head + "var cps=Math.max(" + x("cps") + ",0.01),d=" + x("delay") + ",Ti=(textIndex-1)/cps+d,Te=(textTotal-1)/cps+d;\n" +
                "var e=" + x("gend") + ">0.5?Te:Ti,G=t<Ti?0:Math.max(0,Math.min(1,1-(t-e)/Math.max(" + x("gt") + ",0.01)));\nvar A=100-G*100;\n[A,A,A];");
            try { glowFx(gl, 0, ctx.head + x("gr") + ";", ctx.head + x("gs") + "/100*3;"); } catch (eg) { warnings.push("Could not add the Glow effect."); }
        }
        var ch = size * 0.95, cw = v.cur === 0 ? Math.max(2, size * 0.06) : size * 0.55, cl;
        if (v.cur === 3 || v.cur === 4) {
            var src = ctx.srcs[0]; cl = ctx.comp.layers.add(src); ctx.add(cl, "Cursor");
            tf(cl, "Anchor Point").setValue([0, src.height / 2, 0]);
            var pc = 100 * size / Math.max(1, src.height); setExp(tf(cl, "Scale"), ctx.head + "var s=" + n4(pc) + "*" + x("curs") + "/100;\nvalue.length>2?[s,s,s]:[s,s];");
        } else {
            cl = ctx.comp.layers.addShape(); ctx.add(cl, "Cursor");
            if (v.cur === 2) { ch = Math.max(3, size * 0.07); }
            var g = cl.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"), rr, d = size * 0.7, sh = v.shape, ring = (v.cur === 5 && sh === 8);
            if (v.cur === 5 && sh <= 2 || ring) {
                rr = g.addProperty(sh === 0 || ring ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect");
                var rd = ring ? d * 0.86 : d;
                rr.property(sh === 0 || ring ? "ADBE Vector Ellipse Size" : "ADBE Vector Rect Size").setValue([rd, rd]);
                rr.property(sh === 0 || ring ? "ADBE Vector Ellipse Position" : "ADBE Vector Rect Position").setValue([d / 2, 0]);
                if (sh === 2) { rr.property("ADBE Vector Rect Roundness").setValue(d * 0.28); }
            } else if (v.cur === 5 && sh <= 7) {
                rr = g.addProperty("ADBE Vector Shape - Star");
                var pts = [0, 0, 0, 3, 4, 5, 6, 5][sh];
                rr.property("ADBE Vector Star Type").setValue(sh === 7 ? 1 : 2);
                rr.property("ADBE Vector Star Points").setValue(pts);
                rr.property("ADBE Vector Star Position").setValue([d / 2, 0]);
                rr.property("ADBE Vector Star Rotation").setValue(0);
                rr.property("ADBE Vector Star Outer Radius").setValue(d * (sh === 7 ? 0.55 : sh === 3 ? 0.6 : 0.5));
                if (sh === 7) { rr.property("ADBE Vector Star Inner Radius").setValue(d * 0.24); }
            } else if (v.cur === 5) { // plus
                var pa = g.addProperty("ADBE Vector Shape - Rect"), pb = g.addProperty("ADBE Vector Shape - Rect");
                pa.property("ADBE Vector Rect Size").setValue([d * 0.3, d]); pa.property("ADBE Vector Rect Position").setValue([d / 2, 0]);
                pb.property("ADBE Vector Rect Size").setValue([d, d * 0.3]); pb.property("ADBE Vector Rect Position").setValue([d / 2, 0]);
            } else {
                rr = g.addProperty("ADBE Vector Shape - Rect");
                rr.property("ADBE Vector Rect Size").setValue([cw, ch]);
                rr.property("ADBE Vector Rect Position").setValue([cw / 2, 0]);
            }
            if (ring) {
                var rs = g.addProperty("ADBE Vector Graphic - Stroke");
                rs.property("ADBE Vector Stroke Color").setValue(v.curc); rs.property("ADBE Vector Stroke Width").setValue(Math.max(2, d * 0.14));
            } else { g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(v.curc); }
            setExp(tf(cl, "Scale"), ctx.head + "var s=" + x("curs") + ";\nvalue.length>2?[s,s,s]:[s,s];");
        }
        if (v.cur === 4) {
            // a flat layer in 3D space: tilt, turn and spin it from the controls
            cl.threeDLayer = true; tf(cl, "Position").setValue([0, 0, 0]);
            try {
                setExp(tf(cl, "Rotate X"), ctx.head + x("crx") + ";");
                setExp(tf(cl, "Rotate Y"), ctx.head + x("cry") + "+t*" + x("cspin") + ";");
                setExp(tf(cl, "Rotate Z"), ctx.head + x("crz") + ";");
            } catch (e3) { warnings.push("Could not set the 3D rotation."); }
        } else { try { setExp(tf(cl, "Rotate Z"), ctx.head + x("crz") + "+t*" + x("cspin") + ";"); } catch (e4) { setExp(tf(cl, "Rotation"), ctx.head + x("crz") + "+t*" + x("cspin") + ";"); } }
        var low = v.cur === 2 ? size * 0.38 : 0;
        var pre = ctx.head + "var cps=Math.max(" + x("cps") + ",0.01),d=" + x("delay") + ",X=[" + X.join(",") + "],Y=[" + Y.join(",") + "],N=" + N + ";\n" +
            "var k=t<d?0:Math.min(N,Math.floor((t-d)*cps)+1);\n";
        setExp(tf(cl, "Position"), pre + "var a=X[k]-(" + n4(ax) + ")+" + x("curx") + ",b=Y[k]-(" + n4(ay) + ")+(" + n4(low) + ")+" + x("cury") + ";\nvalue.length>2?[a,b,0]:[a,b];");
        setExp(tf(cl, "Opacity"), pre + "var typing=(t>=d&&(t-d)*cps<N),done=t>=d&&!typing;\nvar o=100;\nif(" + x("blink") + ">0.5&&!typing){o=Math.floor(time*2)%2==0?100:0;}\nif(" + x("hide") + ">0.5&&done){o=0;}\no;");
    }

    // ---------------------------------------------------------------- captions
    // The subtitles are stored as plain lines (start|end|text) in a hidden text layer, so they travel with the project.
    function cuesToText(cues) {
        var a = [];
        for (var i = 0; i < cues.length; i++) { a.push(n4(Number(cues[i][0])) + "|" + n4(Number(cues[i][1])) + "|" + String(cues[i][2]).replace(/[\r\n]+/g, " ")); }
        return a.join("\r");
    }
    function textToCues(s) {
        var a = String(s).split(/[\r\n]+/), out = [];
        for (var i = 0; i < a.length; i++) { var p = a[i].indexOf("|"), q = a[i].indexOf("|", p + 1); if (p > 0 && q > 0) { out.push([Number(a[i].substring(0, p)), Number(a[i].substring(p + 1, q)), a[i].substring(q + 1)]); } }
        return out;
    }
    function buildCaptions(ctx) {
        var v = ctx.v, x = ctx.x, comp = ctx.comp, t0 = ctx.ctrl.inPoint, i, k;
        var chunks = AIO_SCHEMA.captionChunks(v.cues, v.max, v.upper), lead = v.size * 1.25, skipped = 0, widths = {};
        var doc = v.font ? null : ctx.oldDoc;
        // word widths come from After Effects itself, measured once per different word
        var probe = addText(ctx, "x", { size: v.size, color: v.color, align: 0, font: v.font, doc: doc }), sp = probe.property("ADBE Text Properties").property("ADBE Text Document");
        function rectW(s) { var d = sp.value; d.text = s; sp.setValue(d); return probe.sourceRectAtTime(0, false).width; }
        var dots = rectW(".."), space = Math.max(v.size * 0.15, rectW(". .") - dots);
        function widthOf(w) { var key = "w" + w; if (widths[key] === undefined) { widths[key] = Math.max(1, rectW("." + w + ".") - dots); } return widths[key]; }

        for (i = 0; i < chunks.length; i++) {
            var c = chunks[i], from = t0 + c.s + v.shift, to = t0 + c.e + v.shift;
            if (from >= comp.duration - comp.frameDuration / 2 || to <= 0) { skipped++; continue; }
            from = Math.max(0, from); to = Math.min(comp.duration, Math.max(to, from + comp.frameDuration));
            var all = ""; for (k = 0; k < c.w.length; k++) { all += c.w[k].t; }
            var lay = AIO_SCHEMA.captionLayout(c.w, widthOf, space, comp.width * v.width / 100, /[\u0600-\u06FF]/.test(all));
            var str = "", s = [], X = [], Y = [], W = [], mid = -v.size * 0.35;
            for (k = 0; k < c.w.length; k++) {
                str += (k ? (lay.pos[k].line !== lay.pos[k - 1].line ? "\r" : " ") : "") + c.w[k].t;
                s.push(n4(Math.max(0, t0 + c.w[k].s + v.shift - from))); X.push(n4(lay.pos[k].x)); W.push(n4(lay.pos[k].w)); Y.push(n4(lay.pos[k].line * lead + mid));
            }
            var centre = (lay.lines - 1) * lead / 2 + mid;
            // lt: seconds since this caption started. a: number of the word being spoken
            var h = ctx.head + "var lt=time-thisLayer.inPoint,s=[" + s.join(",") + "],a=0;\nfor(var k=0;k<s.length;k++){if(lt>=s[k]-0.001){a=k;}}\n";
            var P = h + easeFn(v.ease, ctx) + "var P=E(lt/Math.max(" + x("dur") + ",0.001));\n";

            var l = addText(ctx, str, { size: v.size, color: v.color, align: 1, font: v.font, doc: doc, leading: lead, stroke: v.sw, strokeColor: v.sc });
            ctx.add(l, "Caption " + (i + 1)); l.inPoint = from; l.outPoint = to;
            tf(l, "Anchor Point").setValue([0, centre, 0]);
            setExp(tf(l, "Position"), P + "[0,(" + x("y") + "/100-0.5)*thisComp.height+" + x("rise") + "*(1-P)];");
            setExp(tf(l, "Scale"), P + "var z=" + x("fs") + "+(100-" + x("fs") + ")*P;\n[z,z];");
            var fade = P + "Math.max(0,Math.min(1,P*2))*";
            setExp(tf(l, "Opacity"), fade + "100;");
            var tp = l.property("ADBE Text Properties");
            try { var more = tp.property("ADBE Text More Options"); more.property("ADBE Text Anchor Point Option").setValue(2); more.property("ADBE Text Anchor Point Align").setValue([0, -35]); } catch (e) {}
            var anim = function (name, match, value, amount) {
                var an = tp.property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = name;
                setExp(an.property("ADBE Text Animator Properties").addProperty(match), value);
                var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Expressible Selector");
                sel.property("ADBE Text Range Type2").setValue(3);
                setExp(sel.property("ADBE Text Expressible Amount"), h + "var i=Math.max(0,Math.min(s.length-1,textIndex-1)),A=0;\n" + amount + "\n[A,A,A];");
            };
            if (v.mode === 0 || v.mode === 2) { anim("Highlight", "ADBE Text Fill Color", ctx.head + x("hl") + ".value;", v.mode === 0 ? "A=i==a?100:0;" : "A=lt>=s[i]-0.001?100:0;"); }
            anim("Grow", "ADBE Text Scale 3D", ctx.head + "var z=100+" + x("pop") + ";\nvalue.length>2?[z,z,100]:[z,z];",
                "if(i==a){A=100*Math.max(0,Math.min(1,(lt-s[i])/0.1));} else if(i<a){A=100*Math.max(0,1-(lt-s[i+1])/0.1);}");
            anim("Show as spoken", "ADBE Text Opacity", ctx.head + "0;", "A=" + x("reveal") + ">0.5&&lt<s[i]-0.001?100:0;");
            if (v.shadow) {
                var sh = effect(l, "ADBE Drop Shadow");
                try { sh.property(2).setValue(150); sh.property(4).setValue(v.size * 0.05); sh.property(5).setValue(v.size * 0.25); } catch (e2) {}
            }
            if (v.mode === 1) {
                var b = comp.layers.addShape();
                drawShape(b, "rect", { size: [10, 10], fillExp: ctx.head + x("hl") + ".value;", roundExp: ctx.head + x("rad") + ".value;" });
                ctx.add(b, "Word box " + (i + 1), l); b.inPoint = from; b.outPoint = to;
                var g = h + "var X=[" + X.join(",") + "],Y=[" + Y.join(",") + "],W=[" + W.join(",") + "],b=Math.max(0,a-1),u=Math.max(0,Math.min(1,(lt-s[a])/0.12)); u=u*u*(3-2*u);\n";
                // slides along a line, but jumps when the next word is on another line
                g += "if(Y[a]!=Y[b]){b=a;}\n";
                setExp(tf(b, "Position"), g + "[X[b]+(X[a]-X[b])*u,Y[a]];");
                var size = b.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1).property("ADBE Vector Rect Size");
                setExp(size, g + "[W[b]+(W[a]-W[b])*u+" + n4(v.size * 0.32) + "," + n4(v.size * 1.18) + "];");
                setExp(tf(b, "Opacity"), fade + "100;");
            }
            if (v.bg) {
                var q = comp.layers.addShape();
                drawShape(q, "rect", { size: [lay.width + v.size * 0.8, lead * lay.lines + v.size * 0.35], fillExp: ctx.head + x("bgc") + ".value;", roundExp: ctx.head + x("rad") + ".value;" });
                ctx.add(q, "Background " + (i + 1), l); q.inPoint = from; q.outPoint = to;
                tf(q, "Position").setValue([0, centre, 0]);
                setExp(tf(q, "Opacity"), fade + x("bgo") + ";");
            }
        }
        var data = addText(ctx, cuesToText(v.cues), { size: 10, color: v.color, align: 0 });
        ctx.add(data, "Subtitle text (keep hidden)");
        data.enabled = false;
        probe.remove();
        if (skipped) { warnings.push(skipped + " captions are after the end of this comp, so they were left out. Make the comp longer, then change any setting."); }
    }

    // ---------------------------------------------------------------- 2. grid
    function buildGrid(ctx) {
        var v = ctx.v, x = ctx.x, ord = orderList(v.order, v.cols, v.rows);
        for (var r = 0; r < v.rows; r++) {
            for (var c = 0; c < v.cols; c++) {
                var i = r * v.cols + c, l = ctx.comp.layers.add(cardFor(ctx, i, v.cw, v.ch, v.rad)); if (!ctx.srcs.length) { tintFx(ctx, l, "c" + (i % 3 + 1)); }
                l.threeDLayer = true;
                ctx.add(l, "Cell " + (i + 1));
                var p = ctx.head + progress(ctx, n4(ord[i]));
                setExp(tf(l, "Position"), p + "var gx=" + v.cw + "+" + x("gap") + ",gy=" + v.ch + "+" + x("gap") + ",W=Math.max(1,gx*" + v.cols + "),H=Math.max(1,gy*" + v.rows + ");\n" +
                    "function wr(a,T){a=(a+T/2)%T; if(a<0){a=a+T;} return a-T/2;}\n" +
                    "var dir=" + x("alt") + ">0.5?" + (r % 2 ? -1 : 1) + ":1,vx=" + x("sx") + "*t*dir,vy=" + x("sy") + "*t;\n" +
                    "var bx=" + (c - (v.cols - 1) / 2) + "*gx,by=" + (r - (v.rows - 1) / 2) + "*gy;\nif(vx!=0){bx=wr(bx+vx,W);} if(vy!=0){by=wr(by+vy,H);}\n" +
                    "[bx+" + x("fx") + "*(1-P),by+" + x("fy") + "*(1-P),0];");
                setExp(tf(l, "Scale"), p + "var s=" + x("fs") + "+(100-" + x("fs") + ")*P;\ns=s*(1+" + x("wh") + "/100*Math.sin(t*" + x("ws") + "*2-o*6));\n[s,s,100];");
                setExp(tf(l, "Rotate Z"), p + x("fr") + "*(1-P);");
                setExp(tf(l, "Rotate Y"), p + x("ff") + "*(1-P);");
                setExp(tf(l, "Opacity"), p + "Math.max(0,Math.min(100," + x("fo") + "+(100-" + x("fo") + ")*P));");
            }
        }
    }

    // ---------------------------------------------------------------- 3. match cut
    var FILLER = "the of and to in a design that every frame new people story from their with moment light later across city image work time before after sound film would other between again still under small great first world shape idea change hands because while through around quiet makes called found early".split(" ");
    function filler(r, n) { var a = []; for (var i = 0; i < n; i++) { a.push(FILLER[Math.floor(r() * FILLER.length)]); } return a.join(" "); }

    function buildMatch(ctx) {
        var v = ctx.v, x = ctx.x, comp = ctx.comp, r = rng(977), t0 = ctx.ctrl.inPoint, step = v.frames / comp.frameRate, total = v.cuts * step;
        var usePics = v.mode === 1;
        if (usePics && !ctx.srcs.length) { throw say("Add pictures first (Import or Use selected), then create the picture match cut."); }
        var zoom = "var k=1+" + x("push") + "/100*Math.max(0,Math.min(1,t/" + n4(total) + "));\nvar u=(t/" + n4(step) + ")%1; if(u<0){u=0;}\nk=k*(1+" + x("punch") + "/100*(1-u)*(1-u));\n";
        function trim(l, i) { l.inPoint = t0 + i * step; l.outPoint = t0 + (i + 1) * step; }

        if (usePics) {
            var fp = [param(ctx.m, "px"), param(ctx.m, "py"), param(ctx.m, "pz"), param(ctx.m, "pr")], n = ctx.srcs.length, q, j;
            for (q = 1; q <= n; q++) { for (j = 0; j < 4; j++) { if (!ctlEffect(ctx.ctrl, picName(q, fp[j]))) { setCtl(ctx.ctrl, picName(q, fp[j]), "num", fp[j].def, comp); } } }
            for (var i = 0; i < v.cuts; i++) {
                var no = (i % n) + 1, l = ctx.add(comp.layers.add(ctx.srcs[i % n]), "Cut " + (i + 1) + " - pic " + no), f = [];
                trim(l, i);
                for (j = 0; j < 4; j++) { f.push('C.effect("' + picName(no, fp[j]) + '")(1)'); }
                var fx = "var fx=Math.max(0.02,Math.min(0.98," + f[0] + "/100)),fy=Math.max(0.02,Math.min(0.98," + f[1] + "/100));\n";
                setExp(tf(l, "Anchor Point"), ctx.head + fx + "[width*fx,height*fy];");
                // big enough that the picture still covers the frame when the subject is off-centre
                setExp(tf(l, "Scale"), ctx.head + fx + zoom + "var c=Math.max(thisComp.width/2/(width*Math.min(fx,1-fx)),thisComp.height/2/(height*Math.min(fy,1-fy)));\nvar s=c*" + f[2] + "*k;\n[s,s];");
                setExp(tf(l, "Rotate Z"), ctx.head + f[3] + "+" + x("shake") + "*" + n4(r() * 2 - 1) + ";");
            }
            return;
        }

        if (!v.word) { throw say("Type the word for the match cut first."); }
        var z = ctx.add(comp.layers.addNull(), "Zoom"), fonts = String(v.fonts).split(",");
        z.enabled = true;
        setExp(tf(z, "Scale"), ctx.head + zoom + "[k*100,k*100];");
        var base = v.size * 0.35, lead = v.size * 1.25, lines = Math.ceil(comp.height / 2 / lead) + 1, perLine = Math.ceil(comp.width / (v.size * 2)) + 2;
        for (var c = 0; c < v.cuts; c++) {
            var font = fonts[c % fonts.length].replace(/^\s+|\s+$/g, ""), k = 1 + (r() - 0.5) * v.vary / 100, tint = (r() - 0.5) * v.vary / 400, tilt = n4(r() * 2 - 1);
            var piv = ctx.add(comp.layers.addNull(), "Cut " + (c + 1), z);
            trim(piv, c);
            setExp(tf(piv, "Rotate Z"), ctx.head + x("shake") + "*" + tilt + ";");
            var w = addText(ctx, v.word, { size: v.size, color: v.ink, align: 1, font: font }), wr = w.sourceRectAtTime(0, false);
            ctx.add(w, "Word " + (c + 1), piv); trim(w, c);
            tf(w, "Position").setValue([0, base, 0]);
            var hl = comp.layers.addShape();
            drawShape(hl, "rect", { size: [wr.width + v.size * 0.24, v.size * 1.12], color: v.hi });
            ctx.add(hl, "Highlight " + (c + 1), piv); trim(hl, c);
            tf(hl, "Position").setValue([wr.left + wr.width / 2, 0, 0]);
            var up = [], dn = [];
            for (var a = 0; a < lines; a++) { up.push(filler(r, perLine)); dn.push(filler(r, perLine)); }
            var parts = [
                [filler(r, perLine), 2, wr.left - v.size * 0.3, base],
                [filler(r, perLine), 0, wr.left + wr.width + v.size * 0.3, base],
                [up.join("\r"), 1, 0, base - lead * lines],
                [dn.join("\r"), 1, 0, base + lead]
            ];
            for (var b = 0; b < 4; b++) {
                var tl = addText(ctx, parts[b][0], { size: v.size, color: v.ink, align: parts[b][1], font: font, leading: lead });
                ctx.add(tl, "Article " + (c + 1), piv); trim(tl, c);
                tf(tl, "Position").setValue([parts[b][2], parts[b][3], 0]);
                setExp(effect(tl, "ADBE Gaussian Blur 2").property(1), ctx.head + x("blur") + ".value;");
            }
            var pp = comp.layers.addShape();
            drawShape(pp, "rect", { size: [comp.width * 2, comp.height * 2], color: [clamp(v.paper[0] * k + tint, 0, 1), clamp(v.paper[1] * k, 0, 1), clamp(v.paper[2] * k - tint, 0, 1)] });
            ctx.add(pp, "Paper " + (c + 1)); trim(pp, c);
        }
    }

    // ---------------------------------------------------------------- 4. carousel
    // the free layout: every card sits where the "place" list says; it only animates in
    function buildFree(ctx, piv) {
        var v = ctx.v, x = ctx.x, n = Math.min(v.count, 16), pl = AIO_SCHEMA.placeParse(v.place, n, v.cw, v.ch), ord = orderList(v.order, n, 1);
        var o = [[0, 0, 0, 0], [0, 500, 100, 0], [0, -900, 100, 0], [0, 0, 0, -180], [-1500, 0, 100, 0], [1500, 0, 100, 0]][v.enter];
        for (var i = 0; i < n; i++) {
            var c = pl[i], l = ctx.comp.layers.add(cardFor(ctx, i, v.cw, v.ch, v.rad)); if (!ctx.srcs.length) { tintFx(ctx, l, "c" + (i % 3 + 1)); }
            l.threeDLayer = true;
            ctx.add(l, "Card " + (i + 1), piv);
            var h = ctx.head + easeFn(v.ease, ctx) + "var D=Math.max(" + x("dur") + ",0.001),S=" + x("stagger") + ";\nvar P=E((t-" + n4(ord[i]) + "*S-" + n4(c[5]) + ")/D);\n" +
                "if(" + x("out") + ">0.5){var q=(time-(C.outPoint-D-S)-" + n4(ord[i]) + "*S)/D; if(q>0){P=E(1-q);}}\nvar fl=" + x("drift") + "*Math.sin(t*2+" + i + "*1.7);\n";
            setExp(tf(l, "Position"), h + "[" + n4(c[0]) + "+" + o[0] + "*(1-P)," + n4(c[1]) + "+" + o[1] + "*(1-P)+fl," + n4(-c[4] * 6) + "];");
            setExp(tf(l, "Scale"), h + "var k=" + o[2] / 100 + "+(1-" + o[2] / 100 + ")*P,s=" + n4(c[2]) + "/100*Math.max(0.001,k);\n[s*100,s*100,s*100];");
            setExp(tf(l, "Rotate Z"), h + n4(c[3]) + "+" + o[3] + "*(1-P)+fl*0.1;");
            setExp(tf(l, "Opacity"), h + "Math.max(0,Math.min(1,P*3))*100;");
        }
    }

    // path layout: the cards travel round a smooth line through the points
    function buildPath(ctx, piv) {
        var v = ctx.v, x = ctx.x, n = v.count, pts = AIO_SCHEMA.pathParse(v.path), ord = orderList(v.order, n, 1), k, e;
        // the path points live on the controller as Point Controls: drag them in the comp window any time
        for (k = 0; k < pts.length; k++) {
            e = ctlEffect(ctx.ctrl, "Path point " + (k + 1)) || effect(ctx.ctrl, "ADBE Point Control", "Path point " + (k + 1));
            e.property(1).setValue([Math.round(pts[k][0]), Math.round(pts[k][1])]);
        }
        for (k = pts.length + 1; k <= 12; k++) { e = ctlEffect(ctx.ctrl, "Path point " + k); if (e) { e.remove(); } }
        for (var i = 0; i < n; i++) {
            var l = ctx.comp.layers.add(cardFor(ctx, i, v.cw, v.ch, v.rad)); if (!ctx.srcs.length) { tintFx(ctx, l, "c" + (i % 3 + 1)); }
            l.threeDLayer = true;
            ctx.add(l, "Card " + (i + 1), piv);
            var h = ctx.head + progress(ctx, n4(ord[i])) +
                "var K=" + pts.length + ",PX=[],PY=[],n=" + n + ",cl=" + x("closed") + ">0.5,T=" + x("curve") + ";\n" +
                "var sc=" + x("psc") + "/100,rr=" + x("prt") + "*Math.PI/180,cr=Math.cos(rr),sr=Math.sin(rr),ox=" + x("pox") + ",oy=" + x("poy") + ";\n" +
                "for(var j=1;j<=K;j++){var q=C.effect('Path point '+j)(1),qx=q[0]*sc,qy=q[1]*sc;PX.push(qx*cr-qy*sr+ox);PY.push(qx*sr+qy*cr+oy);}\n" +
                "var u=(((" + i + "+t*" + x("speed") + ")/n)%1+1)%1,m=cl?K:K-1,s=u*m,k=Math.floor(s),f=s-k;\n" +
                "function ix(j){return cl?((j%K)+K)%K:Math.max(0,Math.min(K-1,j));}\n" +
                "var a=ix(k-1),b=ix(k),c=ix(k+1),d=ix(k+2),f2=f*f,f3=f2*f;\n" +
                "function pos(p){return (2*f3-3*f2+1)*p[b]+(f3-2*f2+f)*T*0.5*(p[c]-p[a])+(-2*f3+3*f2)*p[c]+(f3-f2)*T*0.5*(p[d]-p[b]);}\n" +
                "function der(p){return (6*f2-6*f)*p[b]+(3*f2-4*f+1)*T*0.5*(p[c]-p[a])+(-6*f2+6*f)*p[c]+(3*f2-2*f)*T*0.5*(p[d]-p[b]);}\n";
            setExp(tf(l, "Position"), h + "[pos(PX),pos(PY),0];");
            setExp(tf(l, "Rotate Z"), h + "(" + x("orient") + ">0.5?Math.atan2(der(PY),der(PX))*180/Math.PI:0)+" + x("ang") + ";");
            setExp(tf(l, "Scale"), h + "var q=" + x("cs") + "/100*Math.max(0.001,P);\n[q*100,q*100,q*100];");
            setExp(tf(l, "Opacity"), h + "Math.max(0,Math.min(1,P*3))*100*(cl?1:Math.min(1,Math.min(u,1-u)*14));");
        }
    }

    function buildCarousel(ctx) {
        var v = ctx.v, x = ctx.x, lay = v.layout, rows = lay >= 6 ? v.rows : 1, per = v.count, n = per, total = per * rows, ord = orderList(v.order, total, 1);
        var piv = ctx.comp.layers.addNull(); piv.threeDLayer = true;
        ctx.add(piv, "Carousel pivot");
        setExp(tf(piv, "Rotate X"), ctx.head + x("tilt") + ".value;");
        setExp(tf(piv, "Rotate Z"), ctx.head + x("turn") + ".value;");
        if (lay === 8) { buildFree(ctx, piv); return; }
        if (lay === 9) { buildPath(ctx, piv); return; }
        for (var i = 0; i < total; i++) {
            var l = ctx.comp.layers.add(cardFor(ctx, i, v.cw, v.ch, v.rad)), r = Math.floor(i / per), k = i % per; if (!ctx.srcs.length) { tintFx(ctx, l, "c" + (i % 3 + 1)); }
            l.threeDLayer = true;
            ctx.add(l, "Card " + (i + 1), piv);
            var pr = ctx.head + progress(ctx, n4(ord[i])), h, blur = null;
            if (lay >= 6) {
                var hzm = lay === 6, unit = (hzm ? v.cw : v.ch) + ctx.v.gap;
                h = pr + "var per=" + per + ",unit=" + (hzm ? v.cw : v.ch) + "+" + x("gap") + ",Wd=per*unit,dir=" + (r % 2 ? -1 : 1) + ",off=t*" + x("speed") + "*unit*dir,bx=(" + (k - (per - 1) / 2) + ")*unit;\n" +
                    "var a=(bx+off+Wd/2)%Wd; if(a<0){a=a+Wd;} a=a-Wd/2;\nvar rp=(" + (r - (rows - 1) / 2) + ")*(" + (hzm ? v.ch : v.cw) + "+" + x("gap") + ");\nvar s=Math.max(0.001," + x("cs") + "/100*Math.max(0,P));\n";
                setExp(tf(l, "Position"), h + (hzm ? "[a,rp,0];" : "[rp,a,0];"));
                setExp(tf(l, "Scale"), h + "[s*100,s*100,s*100];");
                setExp(tf(l, "Opacity"), h + "100*Math.max(0,Math.min(1,P*3));");
                continue;
            }
            h = pr + "var n=" + n + ",X=t*" + x("speed") + ";\n" +
                "if(" + x("hold") + ">0.5){var b=Math.floor(X),m=Math.max(0.01," + x("move") + "/100),u=Math.max(0,Math.min(1,(X-b-(1-m))/m)); X=b+u*u*u*(u*(u*6-15)+10);}\n" +
                "var d=(" + i + "-X)%n; if(d<-n/2){d=d+n;} if(d>=n/2){d=d-n;} if(d<-n/2){d=d+n;}\n" +
                // f: 0 in the centre, 1 for side cards. e: fades cards out where they wrap round
                "var f=Math.min(1,Math.abs(d)),g=d<-1?-1:(d>1?1:d),e=" + (lay === 0 ? "1" : "Math.max(0,Math.min(1,(n/2-Math.abs(d))*2))") + ";\n" +
                "var s=(" + x("cs") + "+(" + x("ss") + "-" + x("cs") + ")*f)/100; s=Math.max(0.001,s*Math.max(0,P));\n";
            if (lay === 0) {
                h += "var R=Math.max(1,(" + v.cw + "+" + x("gap") + ")/2/Math.tan(Math.PI/Math.max(n,3)));\n";
                setExp(tf(l, "Anchor Point"), h + "[width/2,height/2,R/s];");
                setExp(tf(l, "Position"), h + "[0,0,R+f*" + x("depth") + "];");
                setExp(tf(l, "Rotate Y"), h + "-d/n*360+" + x("ang") + "*g;");
            } else if (lay === 4) {
                h += "var q=Math.max(0,Math.min(4,d)),w=Math.max(0,Math.min(1,-d)),fly=d<0;\n" +
                    "s=Math.max(0.001," + x("cs") + "/100*Math.pow(" + x("ss") + "/100,q)*Math.max(0,P));\n";
                setExp(tf(l, "Position"), h + "fly?[-w*" + v.cw + "*1.7,w*40,-10]:[0,-q*" + x("gap") + ",q*60];");
                setExp(tf(l, "Rotate Z"), h + "fly?-w*" + x("ang") + ":" + (i % 2 ? 1 : -1) + "*Math.min(q,3)*2;");
                setExp(tf(l, "Opacity"), h + "Math.max(0,Math.min(1,P*3))*(fly?100*(1-w*w):(d>3.5?0:100+(" + x("so") + "-100)*Math.min(1,q)));");
            } else if (lay === 5) {
                h += "var an=d*" + x("ang") + "*Math.PI/180,R=" + v.ch + "*1.5+" + x("depth") + ";\n";
                setExp(tf(l, "Position"), h + "[Math.sin(an)*R,R*(1-Math.cos(an)),Math.abs(d)*30];");
                setExp(tf(l, "Rotate Z"), h + "d*" + x("ang") + ";");
            } else {
                var size = lay === 2 ? v.ch : v.cw;
                setExp(tf(l, "Position"), h + "var q=d*(" + size + "+" + x("gap") + ");\n" +
                    (lay === 3 ? "q=q+g*" + n4(v.cw * 0.45) + ";\n" : "") + (lay === 2 ? "[0,q,f*" + x("depth") + "];" : "[q,0,f*" + x("depth") + "];"));
                setExp(tf(l, lay === 2 ? "Rotate X" : "Rotate Y"), h + x("ang") + "*g;");
            }
            if (lay !== 4) { setExp(tf(l, "Opacity"), h + "Math.max(0,Math.min(1,P*3))*e*(100+(" + x("so") + "-100)*f);"); }
            setExp(tf(l, "Scale"), h + "[s*100,s*100,s*100];");
            try { var gb = effect(l, "ADBE Gaussian Blur 2", "Side blur"); setExp(gb.property("ADBE Gaussian Blur 2-0001"), h + x("sb") + "*f;"); } catch (eb) { warnings.push("Could not add the blur effect."); }
        }
    }

    // ---------------------------------------------------------------- 5. pixel / colour reveal
    // Writes a greyscale map; Gradient Wipe shows bright blocks first. Far lighter than one layer per pixel.
    function writeMap(path, w, h, cols, rows, pattern, mix) {
        var r = rng(31337), row = Math.ceil(w / 4) * 4, size = 1078 + row * h, cells = [], x, y, i;
        function le(n, bytes) { var s = ""; for (var b = 0; b < bytes; b++) { s += String.fromCharCode(n & 255); n = n >> 8; } return s; }
        for (y = 0; y < rows; y++) {
            for (x = 0; x < cols; x++) {
                var a = cols > 1 ? x / (cols - 1) : 0, b = rows > 1 ? y / (rows - 1) : 0;
                var dist = Math.sqrt((a - 0.5) * (a - 0.5) + (b - 0.5) * (b - 0.5)) / 0.7072, rnd = r();
                var o = [rnd, a, 1 - a, b, 1 - b, dist, 1 - dist, (a + b) / 2][pattern];
                cells.push({ i: y * cols + x, o: o + (rnd - 0.5) * 2 * mix / 100 });
            }
        }
        // rank the blocks so they appear at an even rate whatever the pattern
        var sorted = cells.slice(0).sort(function (p, q) { return p.o - q.o; }), level = [], prev = null, lv = 0;
        for (i = 0; i < sorted.length; i++) {
            if (prev === null || Math.abs(sorted[i].o - prev) > 1e-9) { lv = Math.round(254 - 253 * i / Math.max(1, sorted.length - 1)); prev = sorted[i].o; }
            level[sorted[i].i] = lv;
        }
        var f = new File(path); f.encoding = "BINARY";
        if (!f.open("w")) { throw say("Could not save the pixel map. In After Effects turn on Settings > Scripting & Expressions > Allow Scripts to Write Files and Access Network."); }
        var head = "BM" + le(size, 4) + le(0, 4) + le(1078, 4) + le(40, 4) + le(w, 4) + le(h, 4) + le(1, 2) + le(8, 2) + le(0, 4) + le(row * h, 4) + le(2835, 4) + le(2835, 4) + le(256, 4) + le(0, 4);
        for (i = 0; i < 256; i++) { var ch = String.fromCharCode(i); head += ch + ch + ch + String.fromCharCode(0); }
        f.write(head);
        var lastY = -1, line = "";
        for (y = h - 1; y >= 0; y--) {
            var cy = Math.min(rows - 1, Math.floor(y * rows / h));
            if (cy !== lastY) {
                var out = [];
                for (x = 0; x < row; x++) { out.push(String.fromCharCode(level[cy * cols + Math.min(cols - 1, Math.floor(x * cols / w))])); }
                line = out.join(""); lastY = cy;
            }
            f.write(line);
        }
        f.close();
        return f;
    }

    function buildReveal(ctx) {
        var v = ctx.v, x = ctx.x, comp = ctx.comp, w = v.full ? comp.width : v.w, h = v.full ? comp.height : v.h;
        var dir = new Folder((app.project.file ? app.project.file.parent.fsName : Folder.myDocuments.fsName) + "/AIO Animator maps");
        if (!dir.exists) { dir.create(); }
        var rows = Math.max(1, Math.round(v.blocks * h / w));
        var file = writeMap(dir.fsName + "/map_" + [w, h, v.blocks, v.pattern, v.mix].join("_") + ".bmp", w, h, v.blocks, rows, v.pattern, v.mix), item = null;
        for (var q = 1; q <= app.project.numItems; q++) { var it = app.project.item(q); if (it instanceof FootageItem && it.file && it.file.fsName === file.fsName) { item = it; } }
        if (!item) { item = app.project.importFile(new ImportOptions(file)); item.parentFolder = folder(); }

        var units = Math.max(1, ctx.srcs.length), cols = [v.c1, v.c2, v.c3], made = [], u, j;
        // panel order is top to bottom: last picture first, each picture above its own colours
        for (u = units - 1; u >= 0; u--) {
            for (j = v.ncol; j >= 0; j--) {
                var isPic = j === v.ncol, src = isPic ? ctx.srcs[u] : null;
                var l = comp.layers.add(card(ctx, src || null, src ? null : [1, 1, 1], w, h, v.rad));
                if (!src) { tintFx(ctx, l, isPic ? "fill" : "c" + (j + 1)); }
                ctx.add(l, isPic ? "Reveal " + (u + 1) : "Colour " + (j + 1) + " / " + (u + 1));
                made.push({ l: l, u: u, j: j });
            }
        }
        var map = ctx.add(comp.layers.add(item), "Pixel map (keep hidden)");
        map.enabled = false;
        for (var i = 0; i < made.length; i++) {
            var m = made[i], ease = [0, 1, 5][v.ease];
            var body = ctx.head + easeFn(ease, ctx, [0, 1, 5]) + "var D=Math.max(" + x("dur") + ",0.001),G=" + x("lag") + ",n=" + v.ncol + ",cyc=D+G*n+" + x("hold") + ";\n" +
                "var a=t-" + m.u + "*cyc-" + m.j + "*G,P=E(a/D);\n";
            if (m.u === units - 1) { body += "if(" + x("out") + ">0.5){var q=time-(C.outPoint-D-G*n)-" + (v.ncol - m.j) + "*G; if(q>0){P=E(1-q/D);}}\n"; }
            var gw = effect(m.l, "ADBE Gradient Wipe");
            gw.property(3).setValue(map.index);
            try { gw.property(4).setValue(3); } catch (e) {}
            setExp(gw.property(1), body + "(1-P)*100;");
            setExp(gw.property(2), ctx.head + x("soft") + ".value;");
            // earlier pictures switch off once the next one fully covers them
            setExp(tf(m.l, "Opacity"), body + "var on=P>0" + (m.u < units - 1 ? "&&t<" + (m.u + 1) + "*cyc+D+G*n" : "") + ";\non?100:0;");
            if (v.gon && m.j < v.ncol) {
                try { glowFx(m.l, 0, ctx.head + x("gr") + ";", ctx.head + x("glow") + "/100*3;"); } catch (e2) { warnings.push("Could not add the Glow effect."); }
            }
        }
    }

    // Glow effect: the three settings are found by name, with the usual positions as a fallback
    function glowFx(layer, thr, radExp, intExp) {
        var e = effect(layer, "ADBE Glo2", "Glow"), want = { "Glow Threshold": 2, "Glow Radius": 3, "Glow Intensity": 4 }, got = {}, i, n;
        for (i = 1; i <= e.numProperties; i++) { n = e.property(i).name; if (want[n] !== undefined) { got[n] = e.property(i); } }
        var pt = got["Glow Threshold"] || e.property(2), pr = got["Glow Radius"] || e.property(3), pi = got["Glow Intensity"] || e.property(4);
        if (thr !== null) { pt.setValue(thr); }
        setExp(pr, radExp); setExp(pi, intExp);
        return e;
    }

    // ---------------------------------------------------------------- 6. proximity
    function buildProx(ctx) {
        var v = ctx.v, x = ctx.x, comp = ctx.comp, el = v.el, cells = [], i, c, r;
        var cur = comp.layers.addShape(), curName = ctx.ctrl.name + " cursor";
        drawShape(cur, "ellipse", { size: [36, 36], color: WHITE });
        ctx.add(cur, curName);
        setExp(tf(cur, "Opacity"), ctx.head + x("show") + ">0.5?100:0;");
        if (v.path < 3) {
            var A = "var a=t*" + x("ps") + "*Math.PI*2,W=" + x("pw") + "/2,H=" + x("ph") + "/2;\n";
            setExp(tf(cur, "Position"), ctx.head + A + ["[Math.cos(a)*W,Math.sin(a)*H];", "[Math.sin(a)*W,Math.sin(a*2)*H];", "[-Math.cos(a)*W,0];"][v.path]);
        } else if (ctx.oldCursor) { // moving it by hand: carry the old keyframes over
            var pp = tf(cur, "Position"), oc = ctx.oldCursor;
            if (oc.times.length) { for (i = 0; i < oc.times.length; i++) { pp.setValueAtTime(oc.times[i], oc.values[i]); } } else { pp.setValue(oc.values[0]); }
        }
        var chars = String(v.text).replace(/\s/g, "");
        if ((el === 2 || el === 3) && !chars) { throw say("Type some text first."); }
        if (el === 4 && !ctx.srcs.length) { throw say("Add pictures first (Import or Use selected)."); }
        if (el === 3) {
            // one layer per letter, placed by measuring the real letter widths
            var str = String(v.text).replace(/[\r\n]+/g, " "), probe = addText(ctx, "x", { size: 100, color: WHITE, align: 0, font: v.font }), sp = probe.property("ADBE Text Properties").property("ADBE Text Document");
            var measure = function (s) { var d = sp.value; d.text = s; sp.setValue(d); var q = probe.sourceRectAtTime(0, false); return q.left + q.width; };
            var full = measure(str);
            // Arabic letters join up, so Arabic moves word by word, laid out right to left
            if (/[\u0600-\u06FF]/.test(str)) {
                var ws = str.split(" "), pre = "";
                for (i = 0; i < ws.length; i++) {
                    pre += (i ? " " : "") + ws[i];
                    if (ws[i]) { cells.push({ x: full / 2 - measure(pre) + measure(ws[i]) / 2, y: 0, ch: ws[i] }); }
                }
            } else for (i = 0; i < str.length; i++) {
                if (/\s/.test(str.charAt(i))) { continue; }
                cells.push({ x: measure(str.substring(0, i + 1)) - measure(str.charAt(i)) / 2 - full / 2, y: 0, ch: str.charAt(i) });
            }
            probe.remove();
        } else {
            for (r = 0; r < v.rows; r++) { for (c = 0; c < v.cols; c++) { cells.push({ x: c - (v.cols - 1) / 2, y: r - (v.rows - 1) / 2, ch: chars.charAt((r * v.cols + c) % Math.max(1, chars.length)) }); } }
        }
        for (i = 0; i < cells.length; i++) {
            var q = cells[i], unit = 100, l, isText = el === 2 || el === 3;
            var mul = el === 3 ? x("size") + "/100" : x("space");
            var h = ctx.head + 'var K=thisComp.layer("' + esc(curName) + '").transform.position;\nvar b=[' + n4(q.x) + "*" + mul + "," + n4(q.y) + "*" + mul + "],dx=b[0]-K[0],dy=b[1]-K[1],d=Math.sqrt(dx*dx+dy*dy);\n" +
                "var k=Math.max(0,1-d/Math.max(1," + x("rad") + ")); k=k*k*(3-2*k);\n";
            var colour = h + "var A=" + x("cf") + ".value,B=" + x("cn") + ".value;\n[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k,1];";
            if (isText) {
                l = addText(ctx, q.ch, { size: 100, color: WHITE, align: 1, font: v.font });
                var rc = l.sourceRectAtTime(0, false);
                ctx.add(l, "Letter " + q.ch + " " + (i + 1));
                // text lines share a baseline; grid letters sit in the middle of their cell
                tf(l, "Anchor Point").setValue([rc.left + rc.width / 2, el === 3 ? -36 : rc.top + rc.height / 2, 0]);
                setExp(effect(l, "ADBE Fill").property("ADBE Fill-0002"), colour);
            } else if (el === 4) {
                unit = 300;
                l = ctx.add(comp.layers.add(card(ctx, ctx.srcs[i % ctx.srcs.length], null, 300, 300, 24)), "Picture " + (i + 1));
            } else {
                l = comp.layers.addShape();
                drawShape(l, el === 0 ? "ellipse" : "rect", { size: [100, 100], fillExp: colour });
                ctx.add(l, "Item " + (i + 1));
            }
            setExp(tf(l, "Position"), h + "var z=d>0.001?" + x("push") + "*k/d:0;\n[b[0]+dx*z,b[1]+dy*z];");
            setExp(tf(l, "Scale"), h + "var s=" + x("size") + "/" + unit + "*(100+(" + x("near") + "-100)*k);\n[s,s];");
            setExp(tf(l, "Rotate Z"), h + x("rot") + "*k;");
            setExp(tf(l, "Opacity"), h + x("of") + "+(100-" + x("of") + ")*k;");
        }
    }

    // ---------------------------------------------------------------- 7. 3D shapes
    function build3D(ctx) {
        var v = ctx.v, x = ctx.x, comp = ctx.comp, sh = v.shape, i, l;
        var prog = ctx.head + progress(ctx, "1");
        var spin = "var ax=" + x("rx") + "+t*" + x("vx") + ",ay=" + x("ry") + "+t*" + x("vy") + ",az=" + x("rz") + "+t*" + x("vz") + ";\n";
        var piv = comp.layers.addNull(); piv.threeDLayer = true;
        ctx.add(piv, "3D pivot");
        setExp(tf(piv, "Position"), ctx.head + "[0,Math.sin(t*1.5)*" + x("float") + ",0];");
        setExp(tf(piv, "Scale"), prog + "var s=Math.max(0.01,P*100);\n[s,s,s];");
        if (sh < 2) {
            setExp(tf(piv, "Rotate X"), ctx.head + spin + "ax;");
            setExp(tf(piv, "Rotate Y"), ctx.head + spin + "ay;");
            setExp(tf(piv, "Rotate Z"), ctx.head + spin + "az;");
        }
        // Fake light from the upper left: each face is mixed towards the shadow colour by its angle
        var shade = ctx.head + "var n=thisLayer.toWorldVec([0,0,-1]),q=Math.sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]); if(q<0.00001){q=1;}\n" +
            "var g=(1-(-0.35*n[0]-0.65*n[1]-0.67*n[2])/q)/2*" + x("shade") + "/100; g=Math.max(0,Math.min(1,g*1.4));\n" +
            "var A=" + x("c1") + ".value,B=" + x("c2") + ".value;\n[A[0]+(B[0]-A[0])*g,A[1]+(B[1]-A[1])*g,A[2]+(B[2]-A[2])*g,1];";
        // Every face sits in the centre with its anchor pushed back, so rotating it puts it in place
        var fi = 0;
        function face(name, half, rotX, rotY, kind, o, wE, hE, no) {
            var idx = fi++;
            // per-face life: pulse in and out, spin in its own plane, appear one by one, size
            var life = ctx.head + "var fi=" + idx + ",ph=(t*" + x("pspeed") + "*Math.PI*2+fi*" + x("pphase") + "*Math.PI/180),Q=Math.max(0,Math.min(1,(t-fi*" + x("fdelay") + ")/0.45));Q=Q*Q*(3-2*Q);\n";
            var pic = ctx.srcs.length && kind === "rect" && sh === 0;
            var f;
            if (pic) { f = comp.layers.add(card(ctx, ctx.srcs[no % ctx.srcs.length], null, 800, 800, 0)); }
            else {
                f = comp.layers.addShape();
                o.fillExp = shade; o.strokeExp = ctx.head + x("c2") + ".value;"; o.strokeWidthExp = ctx.head + x("edge") + ".value;"; o.strokeOpacityExp = ctx.head + x("edge") + ">0?100:0;";
                if (kind === "rect") { o.sizeExp = ctx.head + "[" + wE + "," + hE + "];"; o.roundExp = ctx.head + (sh === 0 ? x("round") + ".value;" : "0;"); }
                drawShape(f, kind, o);
            }
            f.threeDLayer = true;
            ctx.add(f, name, piv);
            setExp(tf(f, "Anchor Point"), life + "var z=" + half + "+" + x("boom") + "+" + x("pamp") + "*(0.5+0.5*Math.sin(ph));\n" + (pic ? "[400,400,z];" : "[0,0,z];"));
            setExp(tf(f, "Scale"), life + (pic ? "var k=" + x("fscale") + "/100*Q;\n[" + wE + "/8*k," + hE + "/8*k,100*k];" : "var k=" + x("fscale") + "/100*Q;\n[100*k,100*k,100*k];"));
            tf(f, "Rotate X").setValue(rotX);
            tf(f, "Rotate Y").setValue(rotY);
            setExp(tf(f, "Rotate Z"), life + "t*" + x("fspin") + ";");
            setExp(tf(f, "Opacity"), life + x("op") + ".value*Q;");
        }
        var W = x("w"), H = x("h"), D = x("d");
        if (sh === 0) {
            face("Front", D + "/2", 0, 0, "rect", {}, W, H, 0);
            face("Right", W + "/2", 0, 270, "rect", {}, D, H, 1);
            face("Back", D + "/2", 0, 180, "rect", {}, W, H, 2);
            face("Left", W + "/2", 0, 90, "rect", {}, D, H, 3);
            face("Top", H + "/2", -90, 0, "rect", {}, W, D, 4);
            face("Bottom", H + "/2", 90, 0, "rect", {}, W, D, 5);
        } else if (sh === 1) {
            var tan = n4(Math.tan(Math.PI / v.sides)), rad = ctx.head + W + "/2/" + n4(Math.cos(Math.PI / v.sides)) + ";";
            // +0.5 hides hairline gaps between neighbouring sides
            for (i = 0; i < v.sides; i++) { face("Side " + (i + 1), W + "/2", 0, 360 * i / v.sides, "rect", {}, "(" + W + "*" + tan + "+0.5)", H, i); }
            face("Cap 1", H + "/2", 90, 0, "poly", { points: v.sides, rotation: 180 / v.sides, radiusExp: rad });
            face("Cap 2", H + "/2", -90, 0, "poly", { points: v.sides, rotation: 180 / v.sides + 180, radiusExp: rad });
        } else if (sh === 2) {
            l = comp.layers.add(card(ctx, ctx.srcs[0] || null, v.c1, 1000, 1000, 0, v.stripes ? v.c2 : null));
            l.threeDLayer = true;
            ctx.add(l, "Sphere", piv);
            setExp(tf(l, "Scale"), ctx.head + "var s=" + W + "/9;\n[s,s,s];");
            setExp(tf(l, "Opacity"), ctx.head + x("op") + ".value;");
            var e;
            try { e = effect(l, "CC Sphere"); } catch (err) { throw say("Smooth sphere needs the CC Sphere effect that ships with After Effects, and it was not found. Use Dot sphere instead."); }
            var set = function (name, str) { var p = null; try { p = e.property(name); } catch (e1) {} if (p) { setExp(p, ctx.head + spin + str); } else { warnings.push("CC Sphere setting not found: " + name); } };
            set("Radius", "450;"); set("Rotation X", "ax;"); set("Rotation Y", "ay;"); set("Rotation Z", "az;");
        } else {
            // Dots stay facing the viewer; the rotation is done in maths so they never turn edge-on
            for (i = 0; i < v.dots; i++) {
                var y = 1 - 2 * (i + 0.5) / v.dots, rr = Math.sqrt(1 - y * y), a = i * 2.39996323;
                l = comp.layers.addShape();
                var h = ctx.head + spin + "var X=" + n4(Math.cos(a) * rr) + ",Y=" + n4(y) + ",Z=" + n4(Math.sin(a) * rr) + ",r=Math.PI/180,c,s,u;\n" +
                    "c=Math.cos(az*r);s=Math.sin(az*r);u=X*c-Y*s;Y=X*s+Y*c;X=u;\nc=Math.cos(ay*r);s=Math.sin(ay*r);u=X*c+Z*s;Z=Z*c-X*s;X=u;\nc=Math.cos(ax*r);s=Math.sin(ax*r);u=Y*c-Z*s;Z=Y*s+Z*c;Y=u;\n";
                drawShape(l, "ellipse", { size: [100, 100], fillExp: h + "var g=(Z+1)/2*" + x("shade") + "/100,A=" + x("c1") + ".value,B=" + x("c2") + ".value;\n[A[0]+(B[0]-A[0])*g,A[1]+(B[1]-A[1])*g,A[2]+(B[2]-A[2])*g,1];" });
                l.threeDLayer = true;
                ctx.add(l, "Dot " + (i + 1), piv);
                setExp(tf(l, "Position"), h + "var R=" + W + "/2+" + x("boom") + ";\n[X*R,Y*R,Z*R];");
                setExp(tf(l, "Scale"), ctx.head + "var s=" + x("ds") + ";\n[s,s,100];");
                setExp(tf(l, "Opacity"), ctx.head + x("op") + ".value;");
            }
        }
    }

    // ---------------------------------------------------------------- rig life cycle
    // ---------------------------------------------------------------- transition (blocks that cover and uncover the frame)
    function buildTrans(ctx) {
        var v = ctx.v, x = ctx.x, W = ctx.comp.width, H = ctx.comp.height, cols = v.blocks, rows = Math.max(1, Math.round(cols * H / W)), bw = W / cols, bh = H / rows;
        var ord = orderList([4, 6, 7, 2, 5][v.pattern], cols, rows), r = rng(777), z = v.mix / 100, pal = [v.c1, v.c2, v.c3], nl = v.colmode === 1 ? 3 : 1, roots = [], k, i, lay;
        for (k = 0; k < nl; k++) {
            lay = ctx.comp.layers.addShape();
            ctx.add(lay, "Blocks " + (k + 1));
            roots.push(lay.property("ADBE Root Vectors Group"));
        }
        for (i = 0; i < cols * rows; i++) {
            var th = clamp((ord[i] + (r() - 0.5) * 2 * z + z) / (1 + 2 * z), 0, 1), kc = nl > 1 ? Math.floor(r() * nl) : 0;
            var grp = roots[kc].addProperty("ADBE Vector Group"), g = grp.property("ADBE Vectors Group");
            var rc = g.addProperty("ADBE Vector Shape - Rect");
            rc.property("ADBE Vector Rect Size").setValue([bw + 1.5, bh + 1.5]);
            rc.property("ADBE Vector Rect Position").setValue([-W / 2 + (i % cols + 0.5) * bw, -H / 2 + (Math.floor(i / cols) + 0.5) * bh]);
            var f = g.addProperty("ADBE Vector Graphic - Fill");
            setExp(f.property("ADBE Vector Fill Color"), ctx.head + x("c" + (kc + 1)) + ";");
            setExp(grp.property("ADBE Vector Transform Group").property("ADBE Vector Group Opacity"),
                ctx.head + "var D=Math.max(" + x("dur") + ",0.001),H=" + x("hold") + ",th=" + n4(th) + ",M=" + v.mode + ";\n" +
                "var pc=t/D,pr=(t-D-H)/D,on;\nif(M==0){on=pc>=th;}else if(M==1){on=!(pc>th);}else{on=(pc>=th)&&!(pr>th);}\non?100:0;");
        }
    }

    // ---------------------------------------------------------------- echo text (copies that trail away from the front word)
    function buildEcho(ctx) {
        var v = ctx.v, x = ctx.x, str = String(v.text).replace(/\r\n|\n/g, "\r"), n = v.copies, i;
        if (!str) { throw say("Type some text first."); }
        for (i = 0; i < n; i++) {
            var l = addText(ctx, str, { size: v.size, color: i === 0 ? v.color : v.trail, live: i === 0 ? "color" : "trail", align: v.align, font: v.font, doc: v.font ? null : ctx.oldDoc }), rc = l.sourceRectAtTime(0, false);
            ctx.add(l, i === 0 ? "Echo front" : "Echo " + i);
            tf(l, "Anchor Point").setValue([rc.left + rc.width / 2, rc.top + rc.height / 2, 0]);
            var p = ctx.head + progress(ctx, n4(n > 1 ? i / (n - 1) : 0));
            setExp(tf(l, "Position"), p + "[" + n4(i) + "*" + x("dx") + "*P," + n4(i) + "*" + x("dy") + "*P];");
            setExp(tf(l, "Rotate Z"), p + n4(i) + "*" + x("tr") + "*P;");
            setExp(tf(l, "Opacity"), p + "Math.max(0,100-" + n4(i) + "*" + x("fade") + ")*Math.min(1,P*4);");
        }
    }

    // ---------------------------------------------------------------- highlight (marker, selection box, underline, strike)
    function buildMarker(ctx) {
        var v = ctx.v, x = ctx.x, str = String(v.text).replace(/\r\n|\n/g, "\r");
        if (!str) { throw say("Type some text first."); }
        var l = addText(ctx, str, { size: v.size, color: v.color, live: "color", align: 1, font: v.font, doc: v.font ? null : ctx.oldDoc }), rc = l.sourceRectAtTime(0, false);
        ctx.add(l, "Text");
        tf(l, "Anchor Point").setValue([rc.left + rc.width / 2, rc.top + rc.height / 2, 0]);
        var ease = easeFn(v.ease, ctx), swipe = ctx.head + ease + "var P=E((t-" + x("delay") + ")/Math.max(" + x("dur") + ",0.001));\n";
        setExp(tf(l, "Opacity"), ctx.head + ease + "(" + x("textin") + ">0.5)?100*E((t-" + x("delay") + ")/0.3):100;");
        var m = ctx.comp.layers.addShape();
        ctx.add(m, v.style === 2 ? "Underline" : v.style === 3 ? "Strike" : "Marker");
        var w = rc.width + 2 * v.padx, h = rc.height + 2 * v.pady, thin = Math.max(4, Math.round(v.size * 0.1)), bh = v.style >= 2 ? thin : h, cy = v.style === 2 ? rc.height / 2 + thin * 0.2 : v.style === 3 ? 0 : 0;
        var g = m.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"), rr = g.addProperty("ADBE Vector Shape - Rect");
        rr.property("ADBE Vector Rect Size").setValue([w, bh]);
        rr.property("ADBE Vector Rect Position").setValue([w / 2, 0]);
        setExp(g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color"), ctx.head + x("mc") + ";");
        tf(m, "Position").setValue([-rc.width / 2 - v.padx, cy, 0]);
        setExp(tf(m, "Scale"), swipe + "[100*P,100];");
        try { setExp(tf(m, "Skew"), ctx.head + x("skew") + ".value;"); } catch (e) { warnings.push("Could not set the slant."); }
    }

    // ---------------------------------------------------------------- number ticker
    function fmtNumber(n, dec, commas) {
        var s = Math.abs(n).toFixed(dec), a = s.split("."), w = a[0], o = "";
        while (commas && w.length > 3) { o = "," + w.substr(w.length - 3) + o; w = w.substr(0, w.length - 3); }
        return (n < 0 ? "-" : "") + w + o + (a.length > 1 ? "." + a[1] : "");
    }
    function buildTicker(ctx) {
        var v = ctx.v, x = ctx.x, a = Number(String(v.from).replace(/[^0-9.\-]/g, "")) || 0, b = Number(String(v.to).replace(/[^0-9.\-]/g, "")) || 0;
        var sample = v.pre + fmtNumber(Math.abs(b) > Math.abs(a) ? b : a, v.dec, v.commas) + v.suf;
        var tail = v.mode === 1 ? "[(" + x("slide") + ")*(0.5-P),0];" : "[0,0];";
        var lab = String(v.label).replace(/\s+$/, ""), rl = null, ll = null, bl = null;
        if (lab) {
            ll = addText(ctx, lab, { size: v.lsize, color: v.ltc, live: "ltc", align: 1, font: v.font, doc: null });
            rl = ll.sourceRectAtTime(0, false);
            ctx.add(ll, "Label");
            tf(ll, "Anchor Point").setValue([rl.left + rl.width / 2, rl.top + rl.height / 2, 0]);
            bl = ctx.comp.layers.addShape();
            ctx.add(bl, "Label box");
            var pad = Math.round(v.lsize * 0.25), g = bl.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
            g.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([rl.width + pad * 2, rl.height + pad]);
            setExp(g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color"), ctx.head + x("lc") + ";");
            var fade = ctx.head + "100*Math.min(1,Math.max(0,(t-" + x("delay") + ")/0.25));";
            setExp(tf(ll, "Opacity"), fade); setExp(tf(bl, "Opacity"), fade);
        }
        var l = addText(ctx, sample, { size: v.size, color: v.color, align: 1, font: v.font, doc: v.font ? null : ctx.oldDoc }), rc = l.sourceRectAtTime(0, false);
        ctx.add(l, "Number");
        tf(l, "Anchor Point").setValue([rc.left + rc.width / 2, rc.top + rc.height / 2, 0]);
        var P = ctx.head + easeFn(v.ease, ctx) + "var P=E((t-" + x("delay") + ")/Math.max(" + x("dur") + ",0.001));\n";
        setExp(tf(l, "Position"), P + tail);
        setExp(l.property("ADBE Text Properties").property("ADBE Text Document"), P +
            "var a=" + n4(a) + ",b=" + n4(b) + ",n=Number((a+(b-a)*P).toFixed(" + v.dec + ")),s=Math.abs(n).toFixed(" + v.dec + "),q=s.split('.'),w=q[0],o='';\n" +
            (v.commas ? "while(w.length>3){o=','+w.substr(w.length-3)+o;w=w.substr(0,w.length-3);}\n" : "") +
            "s=w+o+(q.length>1?'.'+q[1]:'');\nif(n<0){s='-'+s;}\n\"" + esc(v.pre) + "\"+s+\"" + esc(v.suf) + "\";");
    }

    // ---------------------------------------------------------------- glow box (a bright box that flares in and settles)
    function buildGlow(ctx) {
        var v = ctx.v, x = ctx.x, str = String(v.text).replace(/\r\n|\n/g, "\r");
        if (!/\S/.test(str)) { throw say("Type some text first."); }
        var P = ctx.head + easeFn(v.ease, ctx) + "var D=Math.max(" + x("dur") + ",0.001),P=E((t-" + x("delay") + ")/D);\n" +
            "if(" + x("out") + ">0.5){var q=(time-(C.outPoint-D))/D; if(q>0){P=E(1-q);}}\n";
        var tx = addText(ctx, str, { size: v.size, color: v.color, live: "color", align: 1, font: v.font, doc: v.font ? null : ctx.oldDoc }), rc = tx.sourceRectAtTime(0, false);
        ctx.add(tx, "Text");
        tf(tx, "Anchor Point").setValue([rc.left + rc.width / 2, rc.top + rc.height / 2, 0]);
        var fl = ctx.comp.layers.addShape(); ctx.add(fl, "Flash");
        var bx = ctx.comp.layers.addShape(); ctx.add(bx, "Box");
        function rect(layer, flash) {
            var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"), r = g.addProperty("ADBE Vector Shape - Rect");
            r.property("ADBE Vector Rect Size").setValue([v.bw, v.bh]); r.property("ADBE Vector Rect Roundness").setValue(v.rad);
            if (v.border > 0 && !flash) { var st = g.addProperty("ADBE Vector Graphic - Stroke"); setExp(st.property("ADBE Vector Stroke Color"), ctx.head + x("bc") + ";"); st.property("ADBE Vector Stroke Width").setValue(v.border); }
            var fp = g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color");
            if (flash) { fp.setValue([1, 1, 1, 1]); } else { setExp(fp, ctx.head + x("fill") + ";"); }
        }
        rect(bx, false); rect(fl, true);
        tx.parent = bx; fl.parent = bx;
        setExp(tf(bx, "Scale"), P + "var s=" + x("fs") + "+(100-" + x("fs") + ")*P;\n[s,s];");
        setExp(tf(bx, "Rotate Z"), P + x("tilt") + "+" + x("fr") + "*(1-P);");
        var fade = P + "100*Math.min(1,P*6);";
        setExp(tf(bx, "Opacity"), fade); setExp(tf(tx, "Opacity"), fade);
        setExp(tf(fl, "Opacity"), P + "Math.min(1,P*6)*" + x("flash") + "*(1-P);");
        var targets = [bx, tx];
        for (var i = 0; i < targets.length; i++) {
            try {
                glowFx(targets[i], null, P + x("gr") + "*(1+(1-P));", P + "0.3+" + x("glow") + "/100*(0.4+(1-P)*1.6);");
            } catch (e1) { warnings.push("Could not add the Glow effect."); }
        }
    }

    // ---------------------------------------------------------------- glow box (a box the size of the word shows first, then the word replaces it)
    function buildBoxRev(ctx) {
        var v = ctx.v, x = ctx.x, lines = String(v.text).split(/\r\n|\n|\r/), rows = [], words = [], i, k, n = 0, ar = /[\u0600-\u06FF]/.test(v.text);
        for (i = 0; i < lines.length; i++) {
            var ws = lines[i].split(/\s+/), row = [];
            for (k = 0; k < ws.length; k++) { if (ws[k]) { row.push({ s: ws[k], n: n++ }); words.push(row[row.length - 1]); } }
            if (row.length) { rows.push(row); }
        }
        if (!words.length) { throw say("Type some text first."); }
        var firstDoc = null, lh = v.size * 1.25;
        for (i = 0; i < words.length; i++) {
            var w = words[i], l = addText(ctx, w.s, { size: v.size, color: v.color, live: "color", align: 1, font: v.font, doc: v.font ? null : (i === 0 ? ctx.oldDoc : firstDoc) }), rc = l.sourceRectAtTime(0, false);
            if (i === 0 && !v.font) { firstDoc = l.property("ADBE Text Properties").property("ADBE Text Document").value; }
            w.l = l; w.w = rc.width; w.h = rc.height;
            ctx.add(l, "Word " + (i + 1));
            tf(l, "Anchor Point").setValue([rc.left + rc.width / 2, rc.top + rc.height / 2, 0]);
        }
        for (i = 0; i < rows.length; i++) {
            var tot = 0, row2 = rows[i], cx;
            for (k = 0; k < row2.length; k++) { tot += row2[k].w + (k ? v.gap : 0); }
            cx = -tot / 2;
            var cy = (i - (rows.length - 1) / 2) * lh;
            for (k = 0; k < row2.length; k++) {
                var q = row2[k], px = ar ? -(cx + q.w / 2) : cx + q.w / 2;
                q.x = px; q.y = cy; cx += q.w + v.gap;
            }
        }
        var head = ctx.head + "var B=Math.max(" + x("boxt") + ",0.001),T0=" + x("delay") + "+";
        for (i = 0; i < words.length; i++) {
            var wd = words[i], ts = head + n4(wd.n) + "*" + x("stagger") + ";\n", cut = v.style === 0 ? "1" : "0.6";
            tf(wd.l, "Position").setValue([wd.x, wd.y, 0]);
            setExp(tf(wd.l, "Opacity"), ts + "var a=T0+B*" + cut + ";\nt>=a?100*Math.min(1,(t-a)/0.05):0;");
            var bx = ctx.comp.layers.addShape();
            ctx.add(bx, "Box " + (i + 1));
            var bw = wd.w + 2 * v.padx, bh = wd.h + 2 * v.pady, g = bx.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
            g.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([bw, bh]);
            setExp(g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color"), ctx.head + x("bc") + ";");
            var u = ts + "var u=(t-T0)/B,S=" + v.style + ",ii=Math.min(1,Math.max(0,u/0.4)),oo=Math.min(1,Math.max(0,(u-0.55)/0.45)),s=S==0?1:ii*(1-oo);\n";
            setExp(tf(bx, "Opacity"), u + "(u>=0&&u<=1)?100:0;");
            setExp(tf(bx, "Scale"), u + "S==2?[s*100,s*100]:[s*100,100];");
            setExp(tf(bx, "Position"), u + "[" + n4(wd.x) + "+(S==1?(u<0.55?-1:1)*" + n4(bw / 2) + "*(1-s):0)," + n4(wd.y) + "+" + n4(wd.h * 0 ) + "];");
            try {
                glowFx(bx, null, ctx.head + "80;", ctx.head + x("glow") + "/100*2;");
            } catch (e1) { warnings.push("Could not add the Glow effect."); }
        }
    }

    // ---------------------------------------------------------------- glow box for layers you already have (shapes, pictures, comps, text)
    function boxTargets(comp, id) {
        var o = [], i, l, e;
        for (i = 1; i <= comp.numLayers; i++) {
            l = comp.layer(i);
            try { e = tf(l, "Opacity").expression; } catch (x1) { continue; }
            if (e && e.indexOf("AIOT:" + id + "*/") >= 0) { o.push(l); }
        }
        return o;
    }
    function clearBoxTargets(comp, id) {
        var t = boxTargets(comp, id), i;
        for (i = 0; i < t.length; i++) { try { tf(t[i], "Opacity").expression = ""; } catch (x2) {} }
    }
    function buildBoxLay(ctx) {
        var v = ctx.v, x = ctx.x, T = ctx.targets || [], i;
        if (!T.length) { throw say("Select the layers you want to reveal in the timeline first, then press Add to timeline."); }
        var head = ctx.head + "var B=Math.max(" + x("boxt") + ",0.001),T0=" + x("delay") + "+";
        for (i = 0; i < T.length; i++) {
            var tl = T[i], rc, an = tf(tl, "Anchor Point").value, ts = head + n4(i) + "*" + x("stagger") + ";\n", cut = v.style === 0 ? "1" : "0.6";
            try { rc = tl.sourceRectAtTime(ctx.comp.time, false); } catch (x3) { rc = { left: 0, top: 0, width: tl.width, height: tl.height }; }
            if (!an || an.length === undefined) { an = [0, 0]; }
            if (!isFinite(rc.width) || !isFinite(rc.left) || !(rc.width > 0)) { rc = { left: 0, top: 0, width: tl.width || 400, height: tl.height || 300 }; }
            var bw = rc.width + 2 * v.padx, bh = rc.height + 2 * v.pady, cx = rc.left + rc.width / 2 - an[0], cy = rc.top + rc.height / 2 - an[1];
            var old = tf(tl, "Opacity").expression;
            if (old && old.indexOf("AIOT:") < 0) { warnings.push("Layer \"" + tl.name + "\" already has an opacity expression, so it was left alone."); continue; }
            setExp(tf(tl, "Opacity"), "/*AIOT:" + ctx.id + "*/" + ts + "var a=T0+B*" + cut + ";\nt>=a?value:0;");
            var bx = ctx.comp.layers.addShape();
            ctx.add(bx, "Box " + (i + 1), tl);
            var g = bx.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
            g.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([bw, bh]);
            setExp(g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color"), ctx.head + x("bc") + ";");
            var u = ts + "var u=(t-T0)/B,S=" + v.style + ",ii=Math.min(1,Math.max(0,u/0.4)),oo=Math.min(1,Math.max(0,(u-0.55)/0.45)),s=S==0?1:ii*(1-oo);\n";
            setExp(tf(bx, "Opacity"), u + "(u>=0&&u<=1)?100:0;");
            setExp(tf(bx, "Scale"), u + "S==2?[s*100,s*100]:[s*100,100];");
            setExp(tf(bx, "Position"), u + "[" + n4(cx) + "+(S==1?(u<0.55?-1:1)*" + n4(bw / 2) + "*(1-s):0)," + n4(cy) + "];");
            try { glowFx(bx, null, ctx.head + "80;", ctx.head + x("glow") + "/100*2;"); } catch (e1) { warnings.push("Could not add the Glow effect."); }
        }
    }

    // ---------------------------------------------------------------- wipe (a coloured shape that crosses the frame)
    function buildWipe(ctx) {
        var v = ctx.v, x = ctx.x, W = ctx.comp.width, H = ctx.comp.height, hz = v.dir < 2, rev = v.dir === 1 || v.dir === 3, ax = hz ? W : H, diag = Math.round(Math.sqrt(W * W + H * H)) + 8, i;
        var base = ctx.head + easeFn(v.ease, ctx) + "var D=Math.max(" + x("dur") + ",0.001),Hd=" + x("hold") + ";\nvar pc=E(t/D),pr=E((t-D-Hd)/D);\n";
        function shape(name, kind, w, h) {
            var l = ctx.comp.layers.addShape(); ctx.add(l, name);
            var g = l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
            if (kind === "ellipse") { g.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([w, h]); }
            else { g.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([w, h]); }
            setExp(g.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color"), ctx.head + x("c1") + ";");
            return l;
        }
        function slant(l) { try { tf(l, "Skew Axis").setValue(hz ? 0 : 90); setExp(tf(l, "Skew"), ctx.head + x("slant") + ".value;"); } catch (e) { warnings.push("Could not set the slant."); } }
        if (v.mode === 0 || v.mode === 1) {
            var l0 = shape(v.mode === 0 ? "Bar" : "Wipe", "rect", hz ? ax : diag, hz ? diag : ax);
            var reg = v.mode === 0 ? "var w=" + x("bar") + "/100,s=pc*(1+w),a=Math.max(0,s-w),b=Math.min(1,s);\n" : "var a=pr,b=pc;\n";
            if (rev) { reg += "var q=a;a=1-b;b=1-q;\n"; }
            var ex = base + reg;
            setExp(tf(l0, "Opacity"), ex + "(b-a)>0.0005?100:0;");
            setExp(tf(l0, "Scale"), ex + (hz ? "[Math.max(0,(b-a))*100,100];" : "[100,Math.max(0,(b-a))*100];"));
            setExp(tf(l0, "Position"), ex + (hz ? "[((a+b)/2-0.5)*" + ax + ",0];" : "[0,((a+b)/2-0.5)*" + ax + "];"));
            slant(l0);
        } else if (v.mode === 2) {
            var hw = hz ? ax / 2 + 2 : diag, hh = hz ? diag : ax / 2 + 2, nm = hz ? ["Left half", "Right half"] : ["Top half", "Bottom half"];
            for (i = 0; i < 2; i++) {
                var lh = shape(nm[i], "rect", hw, hh), sg = i ? 1 : -1;
                setExp(tf(lh, "Opacity"), base + "(pc-pr)>0.001?100:0;");
                setExp(tf(lh, "Position"), base + "var g=pc-pr,o=" + sg + "*(" + ax + "/4+(1-g)*" + ax + "/2);\n" + (hz ? "[o,0];" : "[0,o];"));
            }
        } else if (v.mode === 3) {
            var lc = shape("Circle", "ellipse", 100, 100), R = Math.round(diag / 2);
            var ec = base + "var g=Math.max(0,pc-pr),n=" + v.count + ",r=" + R + "*Math.round(g*n)/n;\n";
            setExp(lc.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group").property(1).property("ADBE Vector Ellipse Size"), ec + "[r*2,r*2];");
            setExp(tf(lc, "Opacity"), ec + "r>0.5?100:0;");
        } else {
            var n = v.count, bw = ax / n + 2;
            for (i = 0; i < n; i++) {
                var fi = n > 1 ? i / (n - 1) : 0, lb = shape("Blind " + (i + 1), "rect", hz ? bw : diag, hz ? diag : bw);
                var eb = ctx.head + easeFn(v.ease, ctx) + "var D=Math.max(" + x("dur") + ",0.001),Hd=" + x("hold") + ",S=0.8,f=" + n4(rev ? 1 - fi : fi) + ";\n" +
                    "var ci=E(Math.min(1,Math.max(0,(t/D)*(1+S)-f*S))),co=E(Math.min(1,Math.max(0,((t-D-Hd)/D)*(1+S)-f*S))),g=ci-co;\n";
                var cpos = n4((-0.5 + (i + 0.5) / n) * ax);
                setExp(tf(lb, "Opacity"), eb + "g>0.001?100:0;");
                setExp(tf(lb, "Scale"), eb + (hz ? "[g*100,100];" : "[100,g*100];"));
                setExp(tf(lb, "Position"), eb + (hz ? "[" + cpos + ",0];" : "[0," + cpos + "];"));
            }
        }
    }

    // ---------------------------------------------------------------- whip (blur, zoom, shake and flash around the cut)
    function buildWhip(ctx) {
        var v = ctx.v, x = ctx.x, W = ctx.comp.width, H = ctx.comp.height, half = v.dur / 2;
        var head = ctx.head + "var D=" + n4(v.dur) + ",tt=time-C.inPoint;\nvar k=Math.pow(Math.max(0,1-Math.abs(tt)/(D/2)),1/" + x("sharp") + ");\n";
        var adj = ctx.comp.layers.addSolid([1, 1, 1], "Whip", W, H, 1);
        ctx.add(adj, "Whip");
        adj.adjustmentLayer = true;
        adj.inPoint = Math.max(0, ctx.ctrl.inPoint - half); adj.outPoint = ctx.ctrl.inPoint + half;
        tf(adj, "Anchor Point").setValue([W / 2, H / 2, 0]);
        try {
            var b = effect(adj, "ADBE Motion Blur", "Directional Blur");
            setExp(b.property("ADBE Motion Blur-0001"), head + x("angle") + ".value;");
            setExp(b.property("ADBE Motion Blur-0002"), head + x("blur") + "*k;");
        } catch (e1) { warnings.push("Could not add the Directional Blur effect."); }
        try {
            var g = effect(adj, "ADBE Geometry2", "Zoom and shake");
            g.property("ADBE Geometry2-0011").setValue(0);
            setExp(g.property("ADBE Geometry2-0004"), head + "100+" + x("zoom") + "*k;");
            setExp(g.property("ADBE Geometry2-0005"), head + "100+" + x("zoom") + "*k;");
            setExp(g.property("ADBE Geometry2-0002"), head + "seedRandom(Math.floor(tt*30),true);\n[thisComp.width/2+(random()-0.5)*" + x("shake") + "*k,thisComp.height/2+(random()-0.5)*" + x("shake") + "*k];");
        } catch (e2) { warnings.push("Could not add the Transform effect (zoom and shake)."); }
        var fl = ctx.comp.layers.addShape(); ctx.add(fl, "Flash");
        var gg = fl.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
        gg.addProperty("ADBE Vector Shape - Rect").property("ADBE Vector Rect Size").setValue([W + 4, H + 4]);
        gg.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([1, 1, 1, 1]);
        fl.inPoint = adj.inPoint; fl.outPoint = adj.outPoint;
        setExp(tf(fl, "Opacity"), head + x("flash") + "*Math.pow(k,3);");
    }

    function clearRig(comp, id, keep) {
        var i;
        for (i = comp.numLayers; i >= 1; i--) { var l = comp.layer(i); if (l.comment === MEMBER + id && !keep["L" + l.index]) { l.locked = false; l.remove(); } }
    }
    function clearCards(id, keep) {
        for (var i = app.project.numItems; i >= 1; i--) { var it = app.project.item(i); if (it.comment === MEMBER + id && !keep["I" + it.id]) { it.remove(); } }
    }
    function rememberOld(comp, id, ctx) {
        for (var i = 1; i <= comp.numLayers; i++) {
            var l = comp.layer(i);
            if (l.comment !== MEMBER + id) { continue; }
            if (!ctx.oldDoc && ((ctx.m.key === "text" && l.name === "Text") || (ctx.m.key === "captions" && /^Caption /.test(l.name)))) { ctx.oldDoc = l.property("ADBE Text Properties").property("ADBE Text Document").value; }
            if (ctx.m.key === "prox" && / cursor$/.test(l.name)) {
                var p = tf(l, "Position");
                if (!p.expression) { ctx.oldCursor = { times: [], values: [] }; for (var k = 1; k <= p.numKeys; k++) { ctx.oldCursor.times.push(p.keyTime(k)); ctx.oldCursor.values.push(p.keyValue(k)); } if (!p.numKeys) { ctx.oldCursor.values.push(p.value); } }
            }
        }
    }
    function layerCount(m, v) {
        if (m.key === "grid") { return v.cols * v.rows; }
        if (m.key === "prox" && v.el !== 3) { return v.cols * v.rows; }
        if (m.key === "match" && v.mode === 0) { return v.cuts * 8; }
        if (m.key === "trans") { return Math.round(v.blocks * Math.max(1, Math.round(v.blocks * 9 / 16))); }
        return 0;
    }

    // Creates a rig, or rebuilds the layers of an existing one. The controller (and its keyframes) is always kept.
    // glow and colour overlay for every layer a tool made (the same controls in every tool)
    function applyFinish(ctx) {
        var v = ctx.v, x = ctx.x, i, j, L, e, pr, nm;
        if (!v.fgon && !v.ftint && !v.fbon) { return; }
        for (i = 0; i < ctx.members.length; i++) {
            L = ctx.members[i];
            if (L.nullLayer) { continue; }
            try {
                if (v.ftint) {
                    e = effect(L, "ADBE Tint", "Colour overlay");
                    for (j = 1; j <= (e.numProperties || 0); j++) {
                        pr = e.property(j); nm = pr.name;
                        if (nm === "Map White To") { setExp(pr, ctx.head + x("ftc") + ";"); }
                        else if (nm === "Amount to Tint") { setExp(pr, ctx.head + x("fta") + ";"); }
                    }
                }
                if (v.fbon) {
                    e = effect(L, "ADBE Box Blur2", "Fast box blur");
                    for (j = 1; j <= (e.numProperties || 0); j++) {
                        pr = e.property(j); nm = pr.name;
                        if (nm === "Blur Radius") { setExp(pr, ctx.head + x("fbr") + ";"); }
                        else if (nm === "Iterations") { setExp(pr, ctx.head + "Math.round(" + x("fbi") + ");"); }
                    }
                }
                if (v.fgon) {
                    e = glowFx(L, null, ctx.head + x("fgr") + ";", ctx.head + x("fgs") + "/100*3;");
                    for (j = 1; j <= (e.numProperties || 0); j++) {
                        pr = e.property(j); nm = pr.name;
                        if (nm === "Glow Colors") { setExp(pr, ctx.head + "(" + x("fgu") + ">0.5)?2:1;"); }
                        else if (nm === "Color A" || nm === "Color B") { setExp(pr, ctx.head + x("fgc") + ";"); }
                    }
                }
            } catch (ef) { warnings.push("Could not add the glow or colour to " + L.name + "."); break; }
        }
    }

    // ---------------------------------------------------------------- effects on the layers you selected (glow, blur, colour)
    var FXTAG = " (AIO ";
    function fxName(base, id) { return base + FXTAG + id + ")"; }
    function fxTargets(comp, id) {
        var o = [], i, l, e;
        for (i = 1; i <= comp.numLayers; i++) {
            l = comp.layer(i);
            try { e = l.property("ADBE Effect Parade"); if (e && e.property(fxName("Glow", id))) { o.push(l); } else if (e && (e.property(fxName("Fast box blur", id)) || e.property(fxName("Colour overlay", id)))) { o.push(l); } } catch (x1) {}
        }
        return o;
    }
    function clearFx(comp, id) {
        var t = fxTargets(comp, id), i, j, names = ["Glow", "Fast box blur", "Colour overlay"];
        for (i = 0; i < t.length; i++) {
            for (j = 0; j < names.length; j++) { try { var e = t[i].property("ADBE Effect Parade").property(fxName(names[j], id)); if (e) { e.remove(); } } catch (x2) {} }
        }
    }
    function buildFx(ctx) {
        var x = ctx.x, T = ctx.targets || [], i, j, L, e, pr, nm, h = ctx.head;
        if (!T.length) { throw say("Select the layers you want the effect on in the timeline first, then press Add to timeline."); }
        for (i = 0; i < T.length; i++) {
            L = T[i];
            e = effect(L, "ADBE Tint", fxName("Colour overlay", ctx.id));
            for (j = 1; j <= (e.numProperties || 0); j++) {
                pr = e.property(j); nm = pr.name;
                if (nm === "Map White To") { setExp(pr, h + x("tc") + ";"); }
                else if (nm === "Amount to Tint") { setExp(pr, h + "(" + x("ton") + ">0.5)?" + x("ta") + ":0;"); }
            }
            e = effect(L, "ADBE Box Blur2", fxName("Fast box blur", ctx.id));
            for (j = 1; j <= (e.numProperties || 0); j++) {
                pr = e.property(j); nm = pr.name;
                if (nm === "Blur Radius") { setExp(pr, h + "(" + x("bon") + ">0.5)?" + x("br") + ":0;"); }
                else if (nm === "Iterations") { setExp(pr, h + "Math.round(" + x("bi") + ");"); }
            }
            e = glowFx(L, null, h + x("gr") + ";", h + "(" + x("gon") + ">0.5)?" + x("gs") + "/100*3:0;");
            e.name = fxName("Glow", ctx.id);
            for (j = 1; j <= (e.numProperties || 0); j++) {
                pr = e.property(j); nm = pr.name;
                if (nm === "Glow Colors") { setExp(pr, h + "(" + x("gu") + ">0.5)?2:1;"); }
                else if (nm === "Color A" || nm === "Color B") { setExp(pr, h + x("gcol") + ";"); }
            }
        }
    }

    function buildRig(comp, mi, vals, pics, id) {
        var m = MODULES[mi], isNew = !id, ctrl = isNew ? null : findCtrl(comp, id), i, p, targets = null;
        if (m.key === "boxlay") {
            targets = [];
            if (isNew) { for (i = 0; i < comp.selectedLayers.length; i++) { if (comp.selectedLayers[i].comment.indexOf("AIO") !== 0) { targets.push(comp.selectedLayers[i]); } } }
            else { targets = boxTargets(comp, id); }
            if (!targets.length) { throw say("Select the layers you want to reveal in the timeline first, then press Add to timeline."); }
        }
        if (m.key === "fx") {
            targets = [];
            if (isNew) { for (i = 0; i < comp.selectedLayers.length; i++) { if (comp.selectedLayers[i].comment.indexOf("AIO") !== 0) { targets.push(comp.selectedLayers[i]); } } }
            else { targets = fxTargets(comp, id); }
            if (!targets.length) { throw say("Select the layers you want the effect on in the timeline first, then press Add to timeline."); }
        }
        var time = comp.time;
        // check first: a rebuild clears the old layers, so it must not start if it cannot finish
        var needsText = ((m.key === "text" || m.key === "fxtext" || m.key === "typer" || m.key === "echo" || m.key === "marker" || m.key === "glow" || m.key === "boxrev") && !/\S/.test(vals.text)) || (m.key === "text" && !vals.text) || (m.key === "match" && vals.mode === 0 && !vals.word) || (m.key === "prox" && (vals.el === 2 || vals.el === 3) && !/\S/.test(vals.text));
        if (m.key === "captions" && !AIO_SCHEMA.captionChunks(vals.cues, 1, false).length) { throw say("Choose a subtitle file first."); }
        if (needsText) { throw say("Type some text first."); }
        if ((m.key === "match" && vals.mode === 1) || (m.key === "prox" && vals.el === 4)) {
            var found = 0;
            for (i = 0; i < pics.length; i++) { if (itemById(pics[i])) { found++; } }
            if (!found) { throw say("Add pictures first."); }
        }
        if (isNew) {
            id = String(new Date().getTime()) + Math.floor(Math.random() * 1000);
            var name = uniqueName(comp, "AIO " + m.name.replace(/ \/.*/, ""));
            ctrl = comp.layers.addNull();
            ctrl.name = name;
            ctrl.label = 9;
            var begin = m.fromStart ? 0 : comp.time; // subtitle times count from the start of the comp
            ctrl.startTime = begin; ctrl.inPoint = begin; ctrl.outPoint = comp.duration;
            tf(ctrl, "Anchor Point").setValue([0, 0, 0]);
            tf(ctrl, "Position").setValue([comp.width / 2, comp.height / 2, 0]);
        }
        ctrl.locked = false;
        ctrl.comment = pack(m, vals, pics, id);
        for (i = 0; i < m.params.length; i++) { p = m.params[i]; if (p.live && (isNew || !ctlEffect(ctrl, p.label))) { setCtl(ctrl, p.label, p.type, vals[p.id], comp); } }
        var ctx = makeCtx(comp, ctrl, m, vals, pics, id);
        ctx.targets = targets;
        if (!isNew) { rememberOld(comp, id, ctx); clearRig(comp, id, {}); clearCards(id, {}); if (m.key === "fx") { clearFx(comp, id); } }
        try { BUILD[m.key](ctx); applyFinish(ctx); }
        catch (e) { if (isNew) { if (m.key === "boxlay") { clearBoxTargets(comp, id); } if (m.key === "fx") { clearFx(comp, id); } clearRig(comp, id, {}); clearCards(id, {}); ctrl.remove(); } throw e; }
        for (i = 1; i <= comp.numLayers; i++) { comp.layer(i).selected = false; }
        ctrl.selected = true;
        comp.time = time;
        return id;
    }

    function readRig(layer) {
        var comp = layer.containingComp, c = layer.comment, ctrl = null;
        if (c.indexOf(TAG) === 0) { ctrl = layer; }
        else if (c.indexOf(MEMBER) === 0) { ctrl = findCtrl(comp, c.substring(MEMBER.length)); }
        if (!ctrl) { return null; }
        var o = unpack(ctrl.comment);
        if (!o) { return null; }
        // a duplicated controller carries the original's id: always work on the first match
        ctrl = findCtrl(comp, o.id);
        var ps = MODULES[o.mi].params;
        for (var i = 0; i < ps.length; i++) {
            var e = ps[i].live ? ctlEffect(ctrl, ps[i].label) : null;
            if (ps[i].type === "cues") {
                for (var n = 1; n <= comp.numLayers; n++) { if (comp.layer(n).comment === MEMBER + o.id && /^Subtitle text/.test(comp.layer(n).name)) { o.vals.cues = textToCues(comp.layer(n).property("ADBE Text Properties").property("ADBE Text Document").value.text); } }
            }
            if (e) { var x = e.property(1).value; o.vals[ps[i].id] = ps[i].type === "bool" ? x > 0.5 : (ps[i].type === "color" ? [x[0], x[1], x[2]] : x); }
        }
        o.comp = comp;
        return o;
    }

    // ---------------------------------------------------------------- tools
    function selectedLayers() {
        var c = activeComp(); if (!c || !c.selectedLayers.length) { throw say("Select one or more layers in the timeline first."); }
        return c.selectedLayers;
    }
    var TOOLS = [
        ["New comp 1920 x 1080", function () { app.project.items.addComp("Wide", 1920, 1080, 1, 10, 30).openInViewer(); }],
        ["New comp 1080 x 1920", function () { app.project.items.addComp("Vertical", 1080, 1920, 1, 10, 30).openInViewer(); }],
        ["New comp 1080 x 1080", function () { app.project.items.addComp("Square", 1080, 1080, 1, 10, 30).openInViewer(); }],
        ["Centre anchor point", function () {
            var s = selectedLayers(), t = activeComp().time;
            for (var i = 0; i < s.length; i++) {
                var l = s[i], a = tf(l, "Anchor Point"), p = tf(l, "Position");
                if (!(l instanceof AVLayer || l instanceof TextLayer || l instanceof ShapeLayer) || a.numKeys || p.numKeys || p.dimensionsSeparated || a.expression || p.expression) { warnings.push("Skipped " + l.name + " (animated position or not a visual layer)"); continue; }
                var r = l.sourceRectAtTime(t, false), n = [r.left + r.width / 2, r.top + r.height / 2], o = a.value, sc = tf(l, "Scale").value, z = tf(l, "Rotate Z").value * Math.PI / 180;
                var dx = (n[0] - o[0]) * sc[0] / 100, dy = (n[1] - o[1]) * sc[1] / 100, q = p.value;
                a.setValue([n[0], n[1], o[2] || 0]);
                p.setValue([q[0] + dx * Math.cos(z) - dy * Math.sin(z), q[1] + dx * Math.sin(z) + dy * Math.cos(z), q[2] || 0]);
            }
        }],
        ["Stagger layers (3 frames)", function () { var s = selectedLayers(), f = 3 * activeComp().frameDuration, t0 = s[0].inPoint; for (var i = 0; i < s.length; i++) { s[i].startTime += t0 + i * f - s[i].inPoint; } }],
        ["Smooth selected keyframes", function () {
            var c = activeComp(), ps = c ? c.selectedProperties : [], n = 0;
            for (var i = 0; i < ps.length; i++) {
                if (ps[i].propertyType !== PropertyType.PROPERTY) { continue; }
                var ks = ps[i].selectedKeys;
                for (var k = 0; k < ks.length; k++) {
                    var dims = ps[i].keyInTemporalEase(ks[k]).length, e = [];
                    for (var d = 0; d < dims; d++) { e.push(new KeyframeEase(0, 75)); }
                    ps[i].setTemporalEaseAtKey(ks[k], e, e); n++;
                }
            }
            if (!n) { throw say("Select some keyframes first."); }
        }],
        ["Add camera", function () { var c = activeComp(); if (!c) { throw say("Open a composition first."); } c.layers.addCamera("Camera", [c.width / 2, c.height / 2]); }]
    ];

    // ---------------------------------------------------------------- bridge to the panel page
    var BUILD = { fx: buildFx, text: buildText, fxtext: buildFxText, typer: buildTyper, captions: buildCaptions, grid: buildGrid, match: buildMatch, carousel: buildCarousel, reveal: buildReveal, prox: buildProx, three: build3D, trans: buildTrans, echo: buildEcho, marker: buildMarker, ticker: buildTicker, glow: buildGlow, boxrev: buildBoxRev, wipe: buildWipe, whip: buildWhip, boxlay: buildBoxLay };

    function json(v) {
        if (v === null || v === undefined) { return "null"; }
        if (typeof v === "number") { return isFinite(v) ? String(v) : "null"; }
        if (typeof v === "boolean") { return v ? "true" : "false"; }
        var a = [], i;
        if (v instanceof Array) { for (i = 0; i < v.length; i++) { a.push(json(v[i])); } return "[" + a.join(",") + "]"; }
        if (typeof v === "object") { for (i in v) { if (v.hasOwnProperty(i)) { a.push(json(String(i)) + ":" + json(v[i])); } } return "{" + a.join(",") + "}"; }
        var s = String(v), out = "";
        for (i = 0; i < s.length; i++) {
            var c = s.charCodeAt(i);
            if (c === 34 || c === 92) { out += "\\" + s.charAt(i); }
            else if (c < 32 || c > 126) { out += "\\u" + ("0000" + c.toString(16)).slice(-4); }
            else { out += s.charAt(i); }
        }
        return '"' + out + '"';
    }
    // Every call answers with JSON: {ok, data, warnings} or {ok:false, error}
    function api(label, fn) {
        return function () {
            warnings = [];
            var res;
            if (label) { app.beginUndoGroup(APP + ": " + label); }
            try { res = { ok: true, data: fn.apply(null, arguments), warnings: warnings.slice(0, 5) }; }
            catch (e) { res = { ok: false, error: e.message + (e.line && !(e.friendly) ? " (line " + e.line + ")" : "") }; }
            if (label) { app.endUndoGroup(); }
            return json(res);
        };
    }
    function rigById(id) {
        var c = activeComp(), k = c ? findCtrl(c, id) : null;
        if (k) { return { comp: c, ctrl: k }; }
        for (var i = 1; i <= app.project.numItems; i++) {
            c = app.project.item(i);
            if (c instanceof CompItem) { k = findCtrl(c, id); if (k) { return { comp: c, ctrl: k }; } }
        }
        return null;
    }
    function describePics(ids) {
        var a = [];
        for (var i = 0; i < ids.length; i++) { var it = itemById(ids[i]); if (it) { a.push({ id: it.id, name: it.name, path: it.file ? it.file.fsName : "" }); } }
        return a;
    }
    function readFocus(ctrl, m, n) {
        var o = {}, f = ["px", "py", "pz", "pr"];
        for (var i = 0; i < 4; i++) { var p = param(m, f[i]), e = ctlEffect(ctrl, picName(n, p)); o[f[i]] = e ? e.property(1).value : p.def; }
        return o;
    }
    function rigInfo(o) { return { id: o.id, key: MODULES[o.mi].key, vals: o.vals, pics: describePics(o.pics) }; }

    $.global.AIO = {
        status: api("", function () {
            var c = activeComp(), o = null, i;
            if (c) { for (i = 0; i < c.selectedLayers.length && !o; i++) { o = readRig(c.selectedLayers[i]); } }
            return { comp: c ? c.name : null, frame: c ? [c.width, c.height] : null, rig: o ? rigInfo(o) : null };
        }),
        newComp: api("New comp", function (name, w, h) { app.project.items.addComp(name, w, h, 1, 10, 30).openInViewer(); return true; }),
        create: api("Add animation", function (key, vals, pics) {
            var c = activeComp();
            if (!c) { return { needComp: true }; }
            return { id: buildRig(c, moduleIndex(key), vals, pics, null) };
        }),
        // ids: which settings changed. Live ones go straight to the controller, anything else rebuilds the layers.
        change: api("Change animation", function (id, key, vals, pics, ids, picsChanged) {
            var r = rigById(id), mi = moduleIndex(key), m = MODULES[mi], full = picsChanged;
            if (!r) { return { gone: true }; }
            for (var i = 0; i < ids.length; i++) {
                var p = param(m, ids[i]);
                if (p.live) { setCtl(r.ctrl, p.label, p.type, vals[p.id], r.comp); }
                else if (p.pic) { setCtl(r.ctrl, picName(vals.pic, p), "num", vals[p.id], r.comp); }
                else if (!p.picIndex) { full = true; }
            }
            if (full) { buildRig(r.comp, mi, vals, pics, id); } else { r.ctrl.comment = pack(m, vals, pics, id); }
            return { id: id };
        }),
        focus: api("", function (id, n) { var r = rigById(id); return r ? readFocus(r.ctrl, MODULES[moduleIndex("match")], n) : { gone: true }; }),
        remove: api("Delete animation", function (id) {
            var r = rigById(id); if (!r) { return { gone: true }; }
            clearBoxTargets(r.comp, id); clearFx(r.comp, id); clearRig(r.comp, id, {}); clearCards(id, {}); r.ctrl.locked = false; r.ctrl.remove(); return true;
        }),
        importPics: api("Import pictures", function () {
            var files = File.openDialog("Choose pictures or videos", undefined, true), ids = [];
            if (!files) { return []; }
            if (!(files instanceof Array)) { files = [files]; }
            for (var k = 0; k < files.length; k++) {
                try { var it = app.project.importFile(new ImportOptions(files[k])); if (it.hasVideo) { ids.push(it.id); } } catch (e) { warnings.push("Could not import " + files[k].name); }
            }
            return describePics(ids);
        }),
        selectedPics: api("", function () {
            var ids = [], c = activeComp(), k, s;
            if (c) { for (k = 0; k < c.selectedLayers.length; k++) { s = c.selectedLayers[k].source; if (s && s.hasVideo && c.selectedLayers[k].comment.indexOf("AIO") !== 0) { ids.push(s.id); } } }
            if (!ids.length) { for (k = 0; k < app.project.selection.length; k++) { s = app.project.selection[k]; if (!(s instanceof FolderItem) && s !== c && s.hasVideo) { ids.push(s.id); } } }
            return describePics(ids);
        }),
        tool: api("Tool", function (i) { TOOLS[i][1](); return true; }),
        fonts: api("", function () {
            var out = [], i, j, a, g, f, fl, nm;
            try {
                a = app.fonts.allFonts;
                for (i = 0; i < a.length; i++) {
                    g = a[i]; if (g.length === undefined) { g = [g]; }
                    for (j = 0; j < g.length; j++) { f = g[j]; out.push([String(f.postScriptName || f.name), String(f.family || f.familyName || ""), String(f.style || f.styleName || "")]); }
                }
            } catch (e1) { out = []; }
            if (!out.length) {
                try {
                    fl = new Folder("C:/Windows/Fonts").getFiles();
                    for (i = 0; i < fl.length; i++) { nm = decodeURI(fl[i].name); if (/\.(ttf|otf|ttc)$/i.test(nm)) { nm = nm.replace(/\.[^.]*$/, ""); out.push([nm, nm, ""]); } }
                } catch (e2) {}
                if (out.length) { warnings.push("This After Effects cannot list its fonts, so the font files in Windows were listed. Names may need a small fix."); }
            }
            return out;
        }),
        pickFfx: api("", function () {
            var f = File.openDialog("Choose animation presets (.ffx)", "Presets:*.ffx", true), o = [], i;
            if (!f) { return []; }
            if (f.length === undefined) { f = [f]; }
            for (i = 0; i < f.length; i++) { o.push(f[i].fsName.replace(/\\/g, "/")); }
            return o;
        }),
        pickColor: api("", function (c) {
            var n = $.colorPicker((Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255));
            return n < 0 ? null : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
        })
    };
})();
