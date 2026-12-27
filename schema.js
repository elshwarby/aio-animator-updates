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
