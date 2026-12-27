// Draws a small moving picture of an animation from its settings. Same maths as the After Effects side.
var Preview = (function () {
    var CAM = 2667, RAD = Math.PI / 180;
    var EASE = [
        function (x) { return x * x * (3 - 2 * x); },
        function (x) { return x >= 1 ? 1 : (1 - Math.pow(2, -10 * x)) / (1 - Math.pow(2, -10)); },
        function (x) { var k = x - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; },
        function (x) { var b = 7.5625, d = 2.75; if (x < 1 / d) { return b * x * x; } if (x < 2 / d) { x -= 1.5 / d; return b * x * x + 0.75; } if (x < 2.5 / d) { x -= 2.25 / d; return b * x * x + 0.9375; } x -= 2.625 / d; return b * x * x + 0.984375; },
        function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * 2.0943951) + 1; },
        function (x) { return x; }
    ];
    function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function rnd(i) { var s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }
    function css(c, a) { return "rgba(" + Math.round(c[0] * 255) + "," + Math.round(c[1] * 255) + "," + Math.round(c[2] * 255) + "," + (a === undefined ? 1 : a) + ")"; }
    function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    function prog(v, t, o, L) {
        var D = Math.max(v.dur, 0.001), E = EASE[v.ease], P = E(cl((t - o * v.stagger) / D, 0, 1));
        if (v.out) { var q = (t - (L - D - v.stagger) - o * v.stagger) / D; if (q > 0) { P = E(cl(1 - q, 0, 1)); } }
        return P;
    }
    function orders(type, cols, rows) {
        var a = [], mx = (cols - 1) / 2, my = (rows - 1) / 2;
        for (var y = 0; y < rows; y++) { for (var c = 0; c < cols; c++) { var i = y * cols + c, d = Math.hypot(c - mx, y - my); a.push([i, -i, d, -d, rnd(i), c + y, c, y][type]); } }
        var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
        return a.map(function (x) { return hi > lo ? (x - lo) / (hi - lo) : 0; });
    }
    function round(c, x, y, w, h, r) {
        r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    }
    function cover(c, img, x, y, w, h) { if (!img.width) { c.fillStyle = css(img); c.fillRect(x, y, w, h); return; } var k = Math.max(w / img.width, h / img.height), sw = w / k, sh = h / k; c.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); }
    function paint(c, w, h, r, fill) { round(c, -w / 2, -h / 2, w, h, r); if (fill.width) { c.save(); c.clip(); cover(c, fill, -w / 2, -h / 2, w, h); c.restore(); } else { c.fillStyle = css(fill); c.fill(); } }
    function rot(p, ax, ay, az) {
        var x = p[0], y = p[1], z = p[2], c, s, u;
        c = Math.cos(az * RAD); s = Math.sin(az * RAD); u = x * c - y * s; y = x * s + y * c; x = u;
        c = Math.cos(ay * RAD); s = Math.sin(ay * RAD); u = x * c + z * s; z = z * c - x * s; x = u;
        c = Math.cos(ax * RAD); s = Math.sin(ax * RAD); u = y * c - z * s; z = y * s + z * c; y = u;
        return [x, y, z];
    }
    function proj(p) { var k = CAM / Math.max(100, CAM + p[2]); return [p[0] * k, p[1] * k]; }
    // a flat card in 3D: centre, half-axes, drawn with the nearest flat transform
    function plane(c, o, u, v, w, h, r, fill, alpha) {
        var q = proj(o), a = proj([o[0] + u[0], o[1] + u[1], o[2] + u[2]]), a2 = proj([o[0] - u[0], o[1] - u[1], o[2] - u[2]]), b = proj([o[0] + v[0], o[1] + v[1], o[2] + v[2]]), b2 = proj([o[0] - v[0], o[1] - v[1], o[2] - v[2]]);
        c.save(); c.globalAlpha *= cl(alpha, 0, 1);
        c.transform((a[0] - a2[0]) / w, (a[1] - a2[1]) / w, (b[0] - b2[0]) / h, (b[1] - b2[1]) / h, q[0], q[1]);
        paint(c, w, h, r, fill); c.restore();
    }
    function cardFill(v, pics, i) { return pics.length ? pics[i % pics.length] : [v.c1, v.c2, v.c3][i % 3]; }

    var LINES = ["every frame tells a new story about", "and the people who still believe in", "moving through the city at first light", "a small idea can change the whole", "between the sound and the image of", "work that was made by hand because"];
    var FONTS = ["Georgia", "Times New Roman", "Arial", "Courier New", "Verdana", "Trebuchet MS"];

    // until subtitles are chosen the preview speaks a sample line
    var SAMPLE = [[0, 2.2, "Your captions will look like"], [2.2, 3.6, "this on screen"]];
    function chunksOf(v) { var key = v.max + "|" + v.upper, src = v.cues.length ? v.cues : SAMPLE; if (v.memo && v.memo.src === src && v.memo.key === key) { return v.memo.out; } var out = AIO_SCHEMA.captionChunks(src, v.max, v.upper); Object.defineProperty(v, "memo", { value: { src: src, key: key, out: out }, enumerable: false, configurable: true, writable: true }); return out; }

    var DRAW = {
        text: function (c, v, t, L) {
            var str = String(v.text || " "), ar = /[\u0600-\u06FF]/.test(str), lines = str.split(/\r?\n/), parts = [], y = -(lines.length - 1) * v.size * 0.6;
            c.font = "600 " + v.size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif';
            c.textBaseline = "middle"; c.textAlign = "center";
            var unit = ar && v.unit === 0 ? 1 : v.unit, wide = 0;
            lines.forEach(function (ln) { wide = Math.max(wide, c.measureText(ln).width); });
            lines.forEach(function (ln, li) {
                var toks = unit === 0 ? ln.split("") : unit === 1 ? ln.split(/(\s+)/) : [ln], W = c.measureText(ln).width, x = v.align === 0 ? -wide / 2 : v.align === 2 ? wide / 2 - W : -W / 2, pre = "";
                toks.forEach(function (tk) { var w = c.measureText(tk).width, a = c.measureText(pre).width; if (tk.trim()) { parts.push({ s: tk, x: ar ? x + W - a - w / 2 : x + a + w / 2, y: y + li * v.size * 1.2 }); } pre += tk; });
            });
                        var n = Math.max(1, parts.length - 1);
            parts.forEach(function (p, i) {
                var m = n / 2, o = [i / n, 1 - i / n, Math.abs(i - m) / m, 1 - Math.abs(i - m) / m, rnd(i), i / n, i / n, i / n][v.order], P = prog(v, t, o, L), A = 1 - P, s = (100 + (v.fs - 100) * A) / 100;
                c.save(); c.globalAlpha = cl(1 + (v.fo / 100 - 1) * A, 0, 1);
                c.translate(p.x + v.fx * A + (i - n / 2) * v.ft * 1.4 * A, p.y + v.fy * A + v.wh * Math.sin(t * v.ws * 2 - i * 0.6)); c.rotate(v.fr * A * RAD); c.scale(s, s);
                if (v.fb * A > 1) { c.filter = "blur(" + (v.fb * A * c.pxk).toFixed(1) + "px)"; }
                c.fillStyle = css(v.fcOn ? mix(v.color, v.fc, cl(A, 0, 1)) : v.color); c.fillText(p.s, 0, 0); c.restore();
            });
        },
        captions: function (c, v, t) {
            var ch = chunksOf(v), i, q = null; t += ch.length ? ch[0].s : 0; if (v.at !== undefined && v.cues.length) { t = t - ch[0].s + v.at; }
            for (i = 0; i < ch.length; i++) { if (t >= ch[i].s && t < ch[i].e) { q = ch[i]; } } if (!q) { return; }
            var lt = t - q.s, P = EASE[v.ease](cl(lt / Math.max(v.dur, 0.001), 0, 1)), z = (v.fs + (100 - v.fs) * P) / 100, lead = v.size * 1.25, a = 0;
            c.font = "700 " + v.size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
            var all = q.w.map(function (w) { return w.t; }).join(""), lay = AIO_SCHEMA.captionLayout(q.w, function (s) { return c.measureText(s).width; }, c.measureText(" ").width, c.fw * v.width / 100, /[\u0600-\u06FF]/.test(all));
            q.w.forEach(function (w, k) { if (t >= w.s) { a = k; } });
            c.translate(0, (v.y / 100 - 0.5) * c.fh + v.rise * (1 - P)); c.scale(z, z); c.globalAlpha = cl(P * 2, 0, 1);
            var top = -(lay.lines - 1) * lead / 2, al = c.globalAlpha;
            if (v.bg) { round(c, -lay.width / 2 - v.size * 0.4, top - lead / 2 - v.size * 0.175, lay.width + v.size * 0.8, lead * lay.lines + v.size * 0.35, v.rad); c.globalAlpha = al * v.bgo / 100; c.fillStyle = css(v.bgc); c.fill(); c.globalAlpha = al; }
            if (v.mode === 1) {
                var p1 = lay.pos[a], p0 = lay.pos[Math.max(0, a - 1)], u = EASE[0](cl((t - q.w[a].s) / 0.12, 0, 1)); if (p0.line !== p1.line) { p0 = p1; }
                var bw = p0.w + (p1.w - p0.w) * u + v.size * 0.32; round(c, p0.x + (p1.x - p0.x) * u - bw / 2, top + p1.line * lead - v.size * 0.59, bw, v.size * 1.18, v.rad); c.fillStyle = css(v.hl); c.fill();
            }
            q.w.forEach(function (w, k) {
                if (v.reveal && t < w.s) { return; }
                var g = k === a ? cl((t - w.s) / 0.1, 0, 1) : k < a ? cl(1 - (t - q.w[k + 1].s) / 0.1, 0, 1) : 0, s = 1 + v.pop / 100 * g;
                c.save(); c.translate(lay.pos[k].x, top + lay.pos[k].line * lead); c.scale(s, s);
                if (v.shadow) { c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = v.size * 0.25 * c.pxk; c.shadowOffsetY = v.size * 0.05 * c.pxk; }
                if (v.sw) { c.lineWidth = v.sw; c.strokeStyle = css(v.sc); c.strokeText(w.t, 0, 0); c.shadowColor = "transparent"; }
                c.fillStyle = css((v.mode === 0 && k === a) || (v.mode === 2 && k <= a) ? v.hl : v.color); c.fillText(w.t, 0, 0); c.restore();
            });
        },
        grid: function (c, v, t, L, pics) {
            var ord = orders(v.order, v.cols, v.rows), gx = v.cw + v.gap, gy = v.ch + v.gap, W = Math.max(1, gx * v.cols), H = Math.max(1, gy * v.rows);
            function wr(a, T) { a = (a + T / 2) % T; if (a < 0) { a += T; } return a - T / 2; }
            for (var i = 0; i < v.cols * v.rows; i++) {
                var x = i % v.cols, r = Math.floor(i / v.cols), P = prog(v, t, ord[i], L), bx = (x - (v.cols - 1) / 2) * gx, by = (r - (v.rows - 1) / 2) * gy;
                if (v.sx) { bx = wr(bx + v.sx * t * (v.alt && r % 2 ? -1 : 1), W); } if (v.sy) { by = wr(by + v.sy * t, H); }
                var s = (v.fs + (100 - v.fs) * P) / 100 * (1 + v.wh / 100 * Math.sin(t * v.ws * 2 - ord[i] * 6)), u = rot([v.cw / 2 * s, 0, 0], 0, 0, v.fr * (1 - P)), w = rot([0, v.ch / 2 * s, 0], 0, 0, v.fr * (1 - P));
                u = rot(u, 0, v.ff * (1 - P), 0); w = rot(w, 0, v.ff * (1 - P), 0);
                plane(c, [bx + v.fx * (1 - P), by + v.fy * (1 - P), 0], u, w, v.cw, v.ch, v.rad, cardFill(v, pics, i), (v.fo + (100 - v.fo) * P) / 100);
            }
        },
        match: function (c, v, t, L, pics, small) {
            // gallery cards stay under three cuts a second so the page never strobes
            var step = small ? Math.max(0.4, v.frames / 30) : v.frames / 30, total = v.cuts * step; t = t % total;
            var n = Math.floor(t / step), u = (t / step) % 1, k = (1 + v.push / 100 * t / total) * (1 + v.punch / 100 * (1 - u) * (1 - u));
            c.scale(k, k); c.rotate((rnd(n) * 2 - 1) * v.shake * RAD);
            if (v.mode === 1) {
                if (pics.length) { cover(c, pics[n % pics.length], -c.fw / 2, -c.fh / 2, c.fw, c.fh); return; }
                var pal = [[0.94, 0.08, 0.17], [0.16, 0.16, 0.18], [0.42, 0.01, 0.08], [0.3, 0.3, 0.33]][n % 4];
                c.fillStyle = css(pal); c.fillRect(-c.fw, -c.fh, c.fw * 2, c.fh * 2); c.fillStyle = css([1, 1, 1], 0.9);
                c.beginPath(); if (n % 3 === 0) { c.arc(0, 0, 230, 0, 7); } else if (n % 3 === 1) { c.rect(-210, -210, 420, 420); } else { c.moveTo(0, -260); c.lineTo(250, 190); c.lineTo(-250, 190); } c.fill(); return;
            }
            var g = 1 + (rnd(n + 9) - 0.5) * v.vary / 100; c.fillStyle = css([cl(v.paper[0] * g, 0, 1), cl(v.paper[1] * g, 0, 1), cl(v.paper[2] * g, 0, 1)]); c.fillRect(-c.fw, -c.fh, c.fw * 2, c.fh * 2);
            c.font = v.size + 'px "' + FONTS[n % FONTS.length] + '"'; c.textBaseline = "middle"; c.textAlign = "center";
            var w = c.measureText(v.word).width, lead = v.size * 1.25; c.fillStyle = css(v.hi); c.fillRect(-w / 2 - v.size * 0.12, -v.size * 0.56, w + v.size * 0.24, v.size * 1.12);
            c.fillStyle = css(v.ink); c.fillText(v.word, 0, 0); c.globalAlpha = 0.8;
            for (var i = -9; i <= 9; i++) { if (i) { c.fillText(LINES[(n + i + 12) % 6] + " " + LINES[(n + i + 14) % 6] + " " + LINES[(n + i + 15) % 6], 0, i * lead); } }
            c.textAlign = "right"; c.fillText(LINES[n % 6], -w / 2 - v.size * 0.3, 0); c.textAlign = "left"; c.fillText(LINES[(n + 2) % 6], w / 2 + v.size * 0.3, 0);
        },
        carousel: function (c, v, t, L, pics) {
            var lay = v.layout, rows = lay >= 6 ? v.rows : 1, per = v.count, n = per, total = per * rows, ord = orders(v.order, total, 1), X = t * v.speed, list = [], i;
            if (lay === 9) {
                var pts = AIO_SCHEMA.pathGroup(AIO_SCHEMA.pathParse(v.path), v), K = pts.length, o9 = orders(v.order, v.count, 1), L9 = [], T9 = function (p) { return rot(p, v.tilt, 0, v.turn || 0); }, cl9 = !!v.closed;
                var TC = v.curve === undefined ? 1 : v.curve, at = function (u) {
                    var m = cl9 ? K : K - 1, sg = u * m, kk = Math.floor(sg), ff = sg - kk, f2 = ff * ff, f3 = f2 * ff, ix = function (j) { return cl9 ? ((j % K) + K) % K : Math.max(0, Math.min(K - 1, j)); }, a = ix(kk - 1), b = ix(kk), cc = ix(kk + 1), d = ix(kk + 2), out = { p: [0, 0], d: [0, 0] };
                    for (var z = 0; z < 2; z++) {
                        var A = pts[a][z], B = pts[b][z], C = pts[cc][z], D = pts[d][z];
                        out.p[z] = (2 * f3 - 3 * f2 + 1) * B + (f3 - 2 * f2 + ff) * TC * 0.5 * (C - A) + (-2 * f3 + 3 * f2) * C + (f3 - f2) * TC * 0.5 * (D - B);
                        out.d[z] = (6 * f2 - 6 * ff) * B + (3 * f2 - 4 * ff + 1) * TC * 0.5 * (C - A) + (-6 * f2 + 6 * ff) * C + (3 * f2 - 2 * ff) * TC * 0.5 * (D - B);
                    }
                    return out;
                };
                if (v.showPath) {
                    c.save(); c.lineWidth = 5; c.strokeStyle = "rgba(255,90,31,.55)"; c.setLineDash([22, 16]); c.beginPath();
                    for (var w9 = 0; w9 <= 90; w9++) { var q9 = at(w9 / 90 * 0.9999).p; c[w9 ? "lineTo" : "moveTo"](q9[0], q9[1]); }
                    c.stroke(); c.restore();
                }
                for (i = 0; i < v.count; i++) {
                    var P9 = prog(v, t, o9[i], L), u9 = (((i + t * v.speed) / v.count) % 1 + 1) % 1, g9 = at(u9), s9 = Math.max(0.001, v.cs / 100 * Math.max(0, P9)), rz9 = (v.orient ? Math.atan2(g9.d[1], g9.d[0]) * 180 / Math.PI : 0) + v.ang;
                    L9.push({ o: T9([g9.p[0], g9.p[1], 0]), u: T9(rot([v.cw / 2 * s9, 0, 0], 0, 0, rz9)), w: T9(rot([0, v.ch / 2 * s9, 0], 0, 0, rz9)), i: i, a: cl(P9 * 3, 0, 1) * (cl9 ? 1 : Math.min(1, Math.min(u9, 1 - u9) * 14)) });
                }
                L9.forEach(function (k) { plane(c, k.o, k.u, k.w, v.cw, v.ch, v.rad, cardFill(v, pics, k.i), k.a); });
                if (v.showPath) {
                    // dots only at the start, the middle and the very end of the path
                    var mid9 = Math.round((K - 1) / 2), vis9 = [0, mid9, K - 1].filter(function (z, y, r) { return r.indexOf(z) === y; });
                    vis9.forEach(function (j) { var q = pts[j]; c.beginPath(); c.arc(q[0], q[1], j === v.psel ? 30 : 22, 0, Math.PI * 2); c.fillStyle = j === v.psel ? "#ff5a1f" : "#fff"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#ff5a1f"; c.stroke(); });
                    c.font = "700 34px sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff";
                    vis9.forEach(function (j) { var q = pts[j], tx = j === 0 ? "START" : j === K - 1 ? "END" : "MIDDLE"; c.fillText(tx, q[0], q[1] - 42); });
                }
                return;
            }
            if (lay === 8) {
                var n8 = Math.min(v.count, 16), pl8 = AIO_SCHEMA.placeParse(v.place, n8, v.cw, v.ch), o8 = orders(v.order, n8, 1), en = [[0, 0, 0, 0], [0, 500, 100, 0], [0, -900, 100, 0], [0, 0, 0, -180], [-1500, 0, 100, 0], [1500, 0, 100, 0]][v.enter], T8 = function (p) { return rot(p, v.tilt, 0, v.turn || 0); }, E8 = EASE[v.ease], D8 = Math.max(v.dur, 0.001), L8 = [];
                for (i = 0; i < n8; i++) {
                    var c8 = pl8[i], P8 = E8(cl((t - o8[i] * v.stagger - c8[5]) / D8, 0, 1)), q8, fl = v.drift * Math.sin(t * 2 + i * 1.7);
                    if (v.out) { q8 = (t - (L - D8 - v.stagger) - o8[i] * v.stagger) / D8; if (q8 > 0) { P8 = E8(cl(1 - q8, 0, 1)); } }
                    var s8 = c8[2] / 100 * Math.max(0.001, en[2] / 100 + (1 - en[2] / 100) * P8), rz8 = c8[3] + en[3] * (1 - P8) + fl * 0.1;
                    L8.push({ o: T8([c8[0] + en[0] * (1 - P8), c8[1] + en[1] * (1 - P8) + fl, -c8[4] * 6]), u: T8(rot([v.cw / 2 * s8, 0, 0], 0, 0, rz8)), w: T8(rot([0, v.ch / 2 * s8, 0], 0, 0, rz8)), i: i, a: cl(P8 * 3, 0, 1) });
                }
                L8.sort(function (a, b) { return b.o[2] - a.o[2]; });
                L8.forEach(function (k) { plane(c, k.o, k.u, k.w, v.cw, v.ch, v.rad, cardFill(v, pics, k.i), k.a); });
                var sk = L8.filter(function (k) { return k.i === v.sel; })[0];
                if (sk) { var cs = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(function (z) { return proj([sk.o[0] + z[0] * sk.u[0] + z[1] * sk.w[0], sk.o[1] + z[0] * sk.u[1] + z[1] * sk.w[1], sk.o[2]]); }); c.beginPath(); cs.forEach(function (z, j) { c[j ? "lineTo" : "moveTo"](z[0], z[1]); }); c.closePath(); c.lineWidth = 7; c.strokeStyle = "#ff5a1f"; c.stroke(); }
                return;
            }
            if (v.hold && lay < 6) { var b = Math.floor(X), m = Math.max(0.01, v.move / 100), u = cl((X - b - (1 - m)) / m, 0, 1); X = b + u * u * u * (u * (u * 6 - 15) + 10); }
            var R = Math.max(1, (v.cw + v.gap) / 2 / Math.tan(Math.PI / Math.max(n, 3))), T = function (p) { return rot(p, v.tilt, 0, v.turn || 0); };
            for (i = 0; i < total; i++) {
                var r = Math.floor(i / per), k = i % per, P = prog(v, t, ord[i], L), o, rx = 0, ry = 0, rz = 0, s, al, f = 0;
                if (lay >= 6) {
                    var hzm = lay === 6, unit = (hzm ? v.cw : v.ch) + v.gap, Wd = per * unit, off = t * v.speed * unit * (r % 2 ? -1 : 1), a = (((k - (per - 1) / 2) * unit + off + Wd / 2) % Wd + Wd) % Wd - Wd / 2, rp = (r - (rows - 1) / 2) * ((hzm ? v.ch : v.cw) + v.gap);
                    o = hzm ? [a, rp, 0] : [rp, a, 0]; s = Math.max(0.001, v.cs / 100 * Math.max(0, P)); al = cl(P * 3, 0, 1);
                } else {
                    var d = (i - X) % n; if (d < -n / 2) { d += n; } if (d >= n / 2) { d -= n; } if (d < -n / 2) { d += n; }
                    f = Math.min(1, Math.abs(d)); var g = cl(d, -1, 1), e = lay === 0 ? 1 : cl((n / 2 - Math.abs(d)) * 2, 0, 1);
                    s = Math.max(0.001, (v.cs + (v.ss - v.cs) * f) / 100 * Math.max(0, P)); al = cl(P * 3, 0, 1) * e * (100 + (v.so - 100) * f) / 100;
                    if (lay === 0) { ry = -d / n * 360 + v.ang * g; o = rot([0, 0, -R], 0, ry, 0); o[2] += R + f * v.depth; }
                    else if (lay === 4) {
                        var q = cl(d, 0, 4), w = cl(-d, 0, 1), fly = d < 0;
                        s = Math.max(0.001, v.cs / 100 * Math.pow(v.ss / 100, q) * Math.max(0, P));
                        o = fly ? [-w * v.cw * 1.7, w * 40, -10] : [0, -q * v.gap, q * 60]; rz = fly ? -w * v.ang : (i % 2 ? 1 : -1) * Math.min(q, 3) * 2;
                        al = cl(P * 3, 0, 1) * (fly ? 1 - w * w : (d > 3.5 ? 0 : (100 + (v.so - 100) * Math.min(1, q)) / 100));
                    } else if (lay === 5) { var an = d * v.ang * RAD, RR = v.ch * 1.5 + v.depth; o = [Math.sin(an) * RR, RR * (1 - Math.cos(an)), Math.abs(d) * 30]; rz = d * v.ang; }
                    else { var qq = d * ((lay === 2 ? v.ch : v.cw) + v.gap) + (lay === 3 ? g * v.cw * 0.45 : 0); o = lay === 2 ? [0, qq, f * v.depth] : [qq, 0, f * v.depth]; if (lay === 2) { rx = v.ang * g; } else { ry = v.ang * g; } }
                }
                list.push({ o: T(o), u: T(rot([v.cw / 2 * s, 0, 0], rx, ry, rz)), w: T(rot([0, v.ch / 2 * s, 0], rx, ry, rz)), i: i, a: al, b: v.sb * f });
            }
            list.sort(function (a, b) { return b.o[2] - a.o[2]; });
            list.forEach(function (k) { if (k.b > 0.5) { c.filter = "blur(" + (k.b * 0.5 * c.pxk) + "px)"; } plane(c, k.o, k.u, k.w, v.cw, v.ch, v.rad, cardFill(v, pics, k.i), k.a); c.filter = "none"; });
        },
        reveal: function (c, v, t, L, pics) {
            var w = v.full ? c.fw : v.w, h = v.full ? c.fh : v.h, cols = v.blocks, rows = Math.max(1, Math.round(cols * h / w)), bw = w / cols, bh = h / rows, units = Math.max(1, pics.length), colours = [v.c1, v.c2, v.c3], E = EASE[[0, 1, 5][v.ease]], cyc = v.dur + v.lag * v.ncol + v.hold;
            round(c, -w / 2, -h / 2, w, h, v.rad); c.clip();
            for (var u = 0; u < units; u++) {
                for (var j = 0; j <= v.ncol; j++) {
                    var P = E(cl((t - u * cyc - j * v.lag) / v.dur, 0, 1)), last = j === v.ncol, q;
                    if (v.out && u === units - 1) { q = t - (L - v.dur - v.lag * v.ncol) - (v.ncol - j) * v.lag; if (q > 0) { P = E(cl(1 - q / v.dur, 0, 1)); } }
                    if (P <= 0) { continue; }
                    c.save(); c.beginPath();
                    for (var i = 0; i < cols * rows; i++) {
                        var x = i % cols, y = Math.floor(i / cols), a = cols > 1 ? x / (cols - 1) : 0, b = rows > 1 ? y / (rows - 1) : 0, ds = Math.hypot(a - 0.5, b - 0.5) / 0.7072, r = rnd(i), z = v.mix / 100, o = [r, a, 1 - a, b, 1 - b, ds, 1 - ds, (a + b) / 2][v.pattern];
                        if ((o + (r - 0.5) * 2 * z + z) / (1 + 2 * z) <= P) { c.rect(-w / 2 + x * bw - 1, -h / 2 + y * bh - 1, bw + 2, bh + 2); }
                    }
                    if (last && pics[u]) { c.clip(); cover(c, pics[u], -w / 2, -h / 2, w, h); } else {
                        c.fillStyle = css(last ? v.fill : colours[j]);
                        if (v.gon && !last && v.glow > 0) { c.shadowColor = css(colours[j]); c.shadowBlur = Math.max(1, v.gr * 0.5 * (c.pxk || 1)); var gp = Math.ceil(v.glow / 40); for (var g = 0; g < gp; g++) { c.fill(); } }
                        c.fill();
                    }
                    c.restore();
                }
            }
        },
        trans: function (c, v, t) {
            var W = c.fw, H = c.fh, cols = v.blocks, rows = Math.max(1, Math.round(cols * H / W)), bw = W / cols, bh = H / rows, D = Math.max(v.dur, 0.001), z = v.mix / 100, pal = [v.c1, v.c2, v.c3];
            var ord = orders([4, 6, 7, 2, 5][v.pattern], cols, rows), pc = t / D, pr = (t - D - v.hold) / D, B = v.mode === 1 || (v.mode === 2 && pc > 1 + v.hold / D * 0.5);
            var g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); g.addColorStop(0, B ? "#efe9df" : "#2a0a10"); g.addColorStop(1, B ? "#c9bfae" : "#9c1228");
            c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H); c.fillStyle = B ? "#1a1a1d" : "#fff"; c.font = "700 " + Math.round(H * 0.34) + 'px "Segoe UI",system-ui,sans-serif'; c.textAlign = "center"; c.textBaseline = "middle";
            c.fillText(B ? "SCENE B" : "SCENE A", 0, 0);
            for (var i = 0; i < cols * rows; i++) {
                var th = cl((ord[i] + (rnd(i + 9) - 0.5) * 2 * z + z) / (1 + 2 * z), 0, 1), on = v.mode === 0 ? pc >= th : v.mode === 1 ? !(pc > th) : (pc >= th && !(pr > th));
                if (!on) { continue; }
                c.fillStyle = css(pal[v.colmode === 1 ? Math.floor(rnd(i * 3 + 1) * 3) : 0]);
                c.fillRect(-W / 2 + (i % cols) * bw - 0.5, -H / 2 + Math.floor(i / cols) * bh - 0.5, bw + 1, bh + 1);
            }
        },
        echo: function (c, v, t, L) {
            var W = c.fw, H = c.fh, lum = v.color[0] * 0.3 + v.color[1] * 0.6 + v.color[2] * 0.1, lines = String(v.text || " ").split(/\r?\n/), n = v.copies, i, k;
            c.fillStyle = lum > 0.5 ? "#101012" : "#ecebe9"; c.fillRect(-W / 2, -H / 2, W, H);
            c.font = "600 " + v.size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif'; c.textBaseline = "middle"; c.textAlign = ["left", "center", "right"][v.align];
            for (i = n - 1; i >= 0; i--) {
                var P = prog(v, t, n > 1 ? i / (n - 1) : 0, L), a = Math.max(0, 100 - i * v.fade) / 100 * Math.min(1, P * 4); if (a <= 0) { continue; }
                c.save(); c.globalAlpha = a; c.translate(i * v.dx * P, i * v.dy * P); c.rotate(i * v.tr * P * RAD); c.fillStyle = css(i ? v.trail : v.color);
                for (k = 0; k < lines.length; k++) { c.fillText(lines[k], v.align === 0 ? -c.measureText(lines.join(" ")).width / 2 : v.align === 2 ? c.measureText(lines.join(" ")).width / 2 : 0, (k - (lines.length - 1) / 2) * v.size * 1.05); }
                c.restore();
            }
        },
        marker: function (c, v, t) {
            var W = c.fw, H = c.fh, lum = v.color[0] * 0.3 + v.color[1] * 0.6 + v.color[2] * 0.1, str = String(v.text || " ").replace(/\r?\n/g, " "), E = EASE[v.ease], P = E(cl((t - v.delay) / Math.max(v.dur, 0.001), 0, 1));
            c.fillStyle = lum > 0.5 ? "#101012" : "#ecebe9"; c.fillRect(-W / 2, -H / 2, W, H);
            c.font = "600 " + v.size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif'; c.textBaseline = "middle"; c.textAlign = "center";
            var w = c.measureText(str).width, thin = Math.max(4, Math.round(v.size * 0.1)), bh = v.style >= 2 ? thin : v.size * 1.2 + 2 * v.pady, cy = v.style === 2 ? v.size * 0.6 : 0;
            c.save(); c.translate(-w / 2 - v.padx, cy); c.transform(1, 0, Math.tan(-v.skew * RAD), 1, 0, 0); c.fillStyle = css(v.mc); c.fillRect(0, -bh / 2, (w + 2 * v.padx) * P, bh); c.restore();
            c.globalAlpha = v.textin ? E(cl((t - v.delay) / 0.3, 0, 1)) : 1; c.fillStyle = css(v.color); c.fillText(str, 0, 0); c.globalAlpha = 1;
        },
        ticker: function (c, v, t) {
            var W = c.fw, H = c.fh, num = function (x) { return Number(String(x).replace(/[^0-9.\-]/g, "")) || 0; }, a = num(v.from), b = num(v.to), P = EASE[v.ease](cl((t - v.delay) / Math.max(v.dur, 0.001), 0, 1));
            var n = Number((a + (b - a) * P).toFixed(v.dec)), s = Math.abs(n).toFixed(v.dec).split("."), w = s[0], o = "";
            while (v.commas && w.length > 3) { o = "," + w.substr(w.length - 3) + o; w = w.substr(0, w.length - 3); }
            var str = v.pre + (n < 0 ? "-" : "") + w + o + (s.length > 1 ? "." + s[1] : "") + v.suf, x = v.mode === 1 ? v.slide * (0.5 - P) : 0;
            var g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); g.addColorStop(0, "#15151a"); g.addColorStop(1, "#3a0a12"); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H);
            c.textBaseline = "middle"; c.textAlign = "center"; c.font = "500 " + v.size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif'; c.fillStyle = css(v.color); c.fillText(str, x, 0);
            if (String(v.label).trim()) {
                c.font = "500 " + v.lsize + 'px "Segoe UI",system-ui,sans-serif'; var lw = c.measureText(v.label).width, pad = v.lsize * 0.25;
                c.globalAlpha = cl((t - v.delay) / 0.25, 0, 1); c.fillStyle = css(v.lc); c.fillRect(-lw / 2 - pad, -v.lsize * 0.62 - pad / 2, lw + 2 * pad, v.lsize * 1.24 + pad); c.fillStyle = css(v.ltc); c.fillText(v.label, 0, 0); c.globalAlpha = 1;
            }
        },
        glow: function (c, v, t, L) {
            var W = c.fw, H = c.fh, D = Math.max(v.dur, 0.001), E = EASE[v.ease], P = E(cl((t - v.delay) / D, 0, 1)), q;
            if (v.out) { q = (t - (L - D)) / D; if (q > 0) { P = E(cl(1 - q, 0, 1)); } }
            var g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); g.addColorStop(0, "#3b3b44"); g.addColorStop(1, "#121216"); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H);
            var s = (v.fs + (100 - v.fs) * P) / 100, a = Math.min(1, P * 6), blur = v.gr * (1 + (1 - P)) * c.pxk * 0.6, inten = cl((0.3 + v.glow / 100 * (0.4 + (1 - P) * 1.6)) / 3, 0, 1);
            c.save(); c.rotate((v.tilt + v.fr * (1 - P)) * RAD); c.scale(s, s); c.globalAlpha = a;
            c.shadowColor = "rgba(255,255,255," + inten + ")"; c.shadowBlur = blur;
            round(c, -v.bw / 2, -v.bh / 2, v.bw, v.bh, v.rad); c.fillStyle = css(v.fill); c.fill();
            if (v.border > 0) { c.lineWidth = v.border; c.strokeStyle = css(v.bc); c.stroke(); }
            c.globalAlpha = a * Math.min(1, v.flash / 100 * (1 - P)); c.fillStyle = "#fff"; round(c, -v.bw / 2, -v.bh / 2, v.bw, v.bh, v.rad); c.fill();
            c.globalAlpha = a; c.font = "600 " + v.size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = css(v.color);
            var ls = String(v.text || " ").split(/\r?\n/); ls.forEach(function (z, k) { c.fillText(z, 0, (k - (ls.length - 1) / 2) * v.size * 1.05); });
            c.restore();
        },
        boxrev: function (c, v, t) {
            var W = c.fw, H = c.fh, lum = v.color[0] * 0.3 + v.color[1] * 0.6 + v.color[2] * 0.1, lines = String(v.text || " ").split(/\r?\n/), n = 0, B = Math.max(v.boxt, 0.001), ar = /[\u0600-\u06FF]/.test(v.text);
            c.fillStyle = lum > 0.5 ? "#101012" : "#ecebe9"; c.fillRect(-W / 2, -H / 2, W, H);
            c.font = "500 " + v.size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif'; c.textAlign = "center"; c.textBaseline = "middle";
            var rows = lines.map(function (l) { return l.split(/\s+/).filter(Boolean); }).filter(function (r) { return r.length; });
            rows.forEach(function (row, i) {
                var ws = row.map(function (z) { return c.measureText(z).width; }), tot = ws.reduce(function (a, b) { return a + b; }, 0) + v.gap * (row.length - 1), cx = -tot / 2, cy = (i - (rows.length - 1) / 2) * v.size * 1.25;
                row.forEach(function (word, k) {
                    var w = ws[k], px = ar ? -(cx + w / 2) : cx + w / 2, T0 = v.delay + (n++) * v.stagger, u = (t - T0) / B, S = v.style, ii = cl(u / 0.4, 0, 1), oo = cl((u - 0.55) / 0.45, 0, 1), s = S === 0 ? 1 : ii * (1 - oo), a = T0 + B * (S === 0 ? 1 : 0.6);
                    cx += w + v.gap;
                    if (t >= a) { c.globalAlpha = Math.min(1, (t - a) / 0.05); c.fillStyle = css(v.color); c.fillText(word, px, cy); c.globalAlpha = 1; }
                    if (u >= 0 && u <= 1) {
                        var bw = w + 2 * v.padx, bh = v.size * 0.8 + 2 * v.pady, ox = S === 1 ? (u < 0.55 ? -1 : 1) * bw / 2 * (1 - s) : 0;
                        c.save(); if (v.glow > 0) { c.shadowColor = css(v.bc, Math.min(1, v.glow / 200)); c.shadowBlur = 40 * c.pxk; }
                        c.fillStyle = css(v.bc); c.fillRect(px + ox - bw * s / 2, cy - bh / (S === 2 ? 1 : 1) * (S === 2 ? s : 1) / 2, bw * s, bh * (S === 2 ? s : 1)); c.restore();
                    }
                });
            });
        },
        fx: function (c, v, t) {
            var W = c.fw, H = c.fh; c.fillStyle = "#17171b"; c.fillRect(-W / 2, -H / 2, W, H);
            c.fillStyle = "#f4f4f6"; c.font = "800 " + Math.round(H * 0.34) + "px Inter, Segoe UI, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Abc", -W * 0.14, 0);
            c.fillStyle = "#f0142b"; c.beginPath(); c.arc(W * 0.27, 0, H * 0.17, 0, 7); c.fill();
        },
        boxlay: function (c, v, t) {
            var W = c.fw, H = c.fh, B = Math.max(v.boxt, 0.001), items = [[-W * 0.27, -H * 0.02, W * 0.3, H * 0.5, 0], [W * 0.05, -H * 0.1, W * 0.2, W * 0.2, 1], [W * 0.3, H * 0.06, W * 0.2, H * 0.4, 2]];
            c.fillStyle = "#ecebe9"; c.fillRect(-W / 2, -H / 2, W, H);
            items.forEach(function (q, i) {
                var T0 = v.delay + i * v.stagger, u = (t - T0) / B, S = v.style, ii = cl(u / 0.4, 0, 1), oo = cl((u - 0.55) / 0.45, 0, 1), s = S === 0 ? 1 : ii * (1 - oo), a = T0 + B * (S === 0 ? 1 : 0.6), x = q[0], y = q[1], w = q[2], h = q[3];
                if (t >= a) {
                    c.save(); c.fillStyle = ["#f0142b", "#2a2a2e", "#8a8a92"][q[4]];
                    if (q[4] === 1) { c.beginPath(); c.arc(x, y, w / 2, 0, 7); c.fill(); } else { round(c, x - w / 2, y - h / 2, w, h, 24); c.fill(); }
                    c.restore();
                }
                if (u >= 0 && u <= 1) {
                    var bw = w + 2 * v.padx, bh = (q[4] === 1 ? w : h) + 2 * v.pady, ox = S === 1 ? (u < 0.55 ? -1 : 1) * bw / 2 * (1 - s) : 0;
                    c.save(); if (v.glow > 0) { c.shadowColor = css(v.bc, Math.min(1, v.glow / 200)); c.shadowBlur = 40 * c.pxk; }
                    c.fillStyle = css(v.bc); c.fillRect(x + ox - bw * s / 2, y - bh * (S === 2 ? s : 1) / 2, bw * s, bh * (S === 2 ? s : 1)); c.restore();
                }
            });
        },
        wipe: function (c, v, t) {
            var W = c.fw, H = c.fh, hz = v.dir < 2, rev = v.dir === 1 || v.dir === 3, ax = hz ? W : H, D = Math.max(v.dur, 0.001), E = EASE[v.ease], diag = Math.hypot(W, H) + 8, i;
            var pc = E(cl(t / D, 0, 1)), pr = E(cl((t - D - v.hold) / D, 0, 1)), B = pc > 0.5 && v.mode !== 0 && pr <= 0 || (v.mode === 0 && pc > 0.5);
            B = v.mode === 0 ? pc > 0.5 : (pc - pr) >= 0.999 || pr > 0.01;
            var g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); g.addColorStop(0, B ? "#efe9df" : "#2a0a10"); g.addColorStop(1, B ? "#c9bfae" : "#9c1228");
            c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H); c.fillStyle = B ? "#1a1a1d" : "#fff"; c.font = "700 " + Math.round(H * 0.34) + 'px "Segoe UI",system-ui,sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(B ? "SCENE B" : "SCENE A", 0, 0);
            c.fillStyle = css(v.c1);
            if (v.mode < 2) {
                var a, b, w = v.bar / 100, s = pc * (1 + w);
                if (v.mode === 0) { a = Math.max(0, s - w); b = Math.min(1, s); } else { a = pr; b = pc; }
                if (rev) { var q = a; a = 1 - b; b = 1 - q; }
                if (b - a > 0.0005) {
                    c.save(); var k = Math.tan(v.slant * RAD) * (hz ? 1 : 1), cen = ((a + b) / 2 - 0.5) * ax, len = (b - a) * ax;
                    if (hz) { c.transform(1, 0, k, 1, cen, 0); c.fillRect(-len / 2, -diag / 2, len, diag); } else { c.transform(1, k, 0, 1, 0, cen); c.fillRect(-diag / 2, -len / 2, diag, len); }
                    c.restore();
                }
            } else if (v.mode === 2) {
                var gg = pc - pr, o = (1 - gg) * ax / 2;
                if (gg > 0.001) { if (hz) { c.fillRect(-W / 2 - o, -H / 2, W / 2 + 1, H); c.fillRect(o - 1 + 0, -H / 2, W / 2 + 1, H); c.fillRect(-W / 2 - o, -H / 2, 0, 0); } else { c.fillRect(-W / 2, -H / 2 - o, W, H / 2 + 1); c.fillRect(-W / 2, o - 1, W, H / 2 + 1); } }
            } else if (v.mode === 3) {
                var gr = Math.max(0, pc - pr), r = diag / 2 * Math.round(gr * v.count) / v.count; if (r > 0.5) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); }
            } else {
                var n = v.count, S = 0.8;
                for (i = 0; i < n; i++) {
                    var f = n > 1 ? i / (n - 1) : 0; if (rev) { f = 1 - f; }
                    var gi = E(cl(t / D * (1 + S) - f * S, 0, 1)) - E(cl((t - D - v.hold) / D * (1 + S) - f * S, 0, 1)), bw = ax / n, ce = (-0.5 + (i + 0.5) / n) * ax;
                    if (gi > 0.001) { if (hz) { c.fillRect(ce - bw * gi / 2 - 0.5, -H / 2, bw * gi + 1, H); } else { c.fillRect(-W / 2, ce - bw * gi / 2 - 0.5, W, bw * gi + 1); } }
                }
            }
        },
        whip: function (c, v, t) {
            var W = c.fw, H = c.fh, D = v.dur, tt = t - D / 2, k = Math.pow(Math.max(0, 1 - Math.abs(tt) / (D / 2)), 1 / v.sharp), B = tt > 0, a = (v.angle - 90) * RAD, steps = 9, i;
            function scene(al) {
                var g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); g.addColorStop(0, B ? "#efe9df" : "#2a0a10"); g.addColorStop(1, B ? "#c9bfae" : "#9c1228");
                c.globalAlpha = al; c.fillStyle = g; c.fillRect(-W, -H, W * 2, H * 2); c.fillStyle = B ? "#1a1a1d" : "#fff"; c.font = "700 " + Math.round(H * 0.34) + 'px "Segoe UI",system-ui,sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(B ? "SCENE B" : "SCENE A", 0, 0);
            }
            var z = (100 + v.zoom * k) / 100, sh = v.shake * k;
            c.save(); c.translate((rnd(Math.floor(t * 30)) - 0.5) * sh, (rnd(Math.floor(t * 30) + 5) - 0.5) * sh); c.scale(z, z);
            for (i = 0; i < steps; i++) { var o = (i / (steps - 1) - 0.5) * v.blur * k; c.save(); c.translate(Math.cos(a) * o, Math.sin(a) * o); scene(1 / (i + 1)); c.restore(); }
            c.restore(); c.globalAlpha = Math.min(1, v.flash / 100 * Math.pow(k, 3)); c.fillStyle = "#fff"; c.fillRect(-W / 2, -H / 2, W, H); c.globalAlpha = 1;
        },
        prox: function (c, v, t, L, pics) {
            var a = t * v.ps * Math.PI * 2, W = v.pw / 2, H = v.ph / 2, K = [[Math.cos(a) * W, Math.sin(a) * H], [Math.sin(a) * W, Math.sin(a * 2) * H], [-Math.cos(a) * W, 0], [0, 0]][v.path], cells = [], i, el = v.el, txt = String(v.text || " ");
            c.textBaseline = "middle"; c.textAlign = "center"; c.font = '600 100px "Segoe UI",system-ui,sans-serif';
            if (el === 3) {
                var ar = /[\u0600-\u06FF]/.test(txt), full = c.measureText(txt).width, pre = "";
                txt.split(ar ? /(\s+)/ : "").forEach(function (ch) { var w = c.measureText(ch).width, p = c.measureText(pre).width + w / 2 - full / 2; if (ch.trim()) { cells.push([(ar ? -p : p) * v.size / 100, 0, ch]); } pre += ch; });
            } else { var ch = txt.replace(/\s/g, "") || " "; for (i = 0; i < v.cols * v.rows; i++) { cells.push([(i % v.cols - (v.cols - 1) / 2) * v.space, (Math.floor(i / v.cols) - (v.rows - 1) / 2) * v.space, ch.charAt(i % ch.length)]); } }
            cells.forEach(function (b, n) {
                var dx = b[0] - K[0], dy = b[1] - K[1], d = Math.hypot(dx, dy), k = Math.max(0, 1 - d / Math.max(1, v.rad)); k = k * k * (3 - 2 * k);
                var z = d > 0.001 ? v.push * k / d : 0, s = v.size / 100 * (100 + (v.near - 100) * k) / 100;
                c.save(); c.translate(b[0] + dx * z, b[1] + dy * z); c.rotate(v.rot * k * RAD); c.scale(s, s); c.globalAlpha = cl((v.of + (100 - v.of) * k) / 100, 0, 1); c.fillStyle = css(mix(v.cf, v.cn, k));
                if (el === 0) { c.beginPath(); c.arc(0, 0, 50, 0, 7); c.fill(); } else if (el === 1) { c.fillRect(-50, -50, 100, 100); } else if (el === 4) { paint(c, 100, 100, 8, pics.length ? pics[n % pics.length] : [0.5, 0.5, 0.55]); } else { c.fillText(b[2], 0, 0); }
                c.restore();
            });
            if (v.show) { c.fillStyle = "#fff"; c.beginPath(); c.arc(K[0], K[1], 18, 0, 7); c.fill(); }
        },
        three: function (c, v, t, L, pics) {
            var ax = v.rx + t * v.vx, ay = v.ry + t * v.vy, az = v.rz + t * v.vz, P = prog({ dur: v.dur, stagger: v.stagger, ease: v.ease, out: v.out }, t, 1, L), S = Math.max(0.0001, P), i;
            c.translate(0, Math.sin(t * 1.5) * v.float); c.scale(S, S); c.globalAlpha = v.op / 100;
            if (v.shape === 2) {
                var R = v.w / 2, g = c.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.05, 0, 0, R); g.addColorStop(0, css(v.c1)); g.addColorStop(1, css(mix(v.c1, v.c2, 0.75)));
                c.beginPath(); c.arc(0, 0, R, 0, 7); c.save(); c.clip(); if (pics.length) { cover(c, pics[0], -R, -R, R * 2, R * 2); } else { c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); }
                if (v.stripes && !pics.length) {
                    c.rotate((az - 12) * RAD); c.fillStyle = css(v.c2, 0.85);
                    for (i = 0; i < 8; i++) { var a0 = ((ay + i * 45) % 360 + 360) % 360 - 180, a1 = a0 + 22; if (a1 > -90 && a0 < 90) { var s0 = Math.sin(Math.max(-90, a0) * RAD) * R, s1 = Math.sin(Math.min(90, a1) * RAD) * R; c.beginPath(); c.ellipse(0, 0, Math.abs(s1), R, 0, -Math.PI / 2, Math.PI / 2, s1 < 0); c.ellipse(0, 0, Math.abs(s0), R, 0, Math.PI / 2, -Math.PI / 2, s0 >= 0); c.fill(); } }
                }
                c.restore(); return;
            }
            if (v.shape === 3) {
                var ds = []; for (i = 0; i < v.dots; i++) { var y = 1 - 2 * (i + 0.5) / v.dots, r = Math.sqrt(1 - y * y), a = i * 2.39996323; ds.push(rot([Math.cos(a) * r, y, Math.sin(a) * r], ax, ay, az)); }
                ds.sort(function (a, b) { return b[2] - a[2]; }).forEach(function (d) { var B = v.w / 2 + v.boom, k = CAM / (CAM + d[2] * B); c.fillStyle = css(mix(v.c1, v.c2, (d[2] + 1) / 2 * v.shade / 100)); c.beginPath(); c.arc(d[0] * B * k, d[1] * B * k, v.ds / 2 * k, 0, 7); c.fill(); }); return;
            }
            var faces = [], W = v.w, H = v.h, D = v.d;
            var fidx = 0;
            function face(pts, n0, off, no) {
                var fi = fidx++, ph = t * v.pspeed * Math.PI * 2 + fi * v.pphase * RAD, Qf = cl((t - fi * v.fdelay) / 0.45, 0, 1), Q = Qf * Qf * (3 - 2 * Qf), k = v.fscale / 100 * Q, bm = v.boom + v.pamp * (0.5 + 0.5 * Math.sin(ph)), ce = [0, 0, 0], sp = v.fspin * t * RAD, cs = Math.cos(sp), sn = Math.sin(sp), j;
                for (j = 0; j < pts.length; j++) { ce[0] += pts[j][0] / pts.length; ce[1] += pts[j][1] / pts.length; ce[2] += pts[j][2] / pts.length; }
                var n = rot(n0, ax, ay, az);
                faces.push({ n: n, no: no, a: Q, p: pts.map(function (q) {
                    var r = [q[0] - ce[0], q[1] - ce[1], q[2] - ce[2]], dt = r[0] * n0[0] + r[1] * n0[1] + r[2] * n0[2], cr = [n0[1] * r[2] - n0[2] * r[1], n0[2] * r[0] - n0[0] * r[2], n0[0] * r[1] - n0[1] * r[0]];
                    r = [r[0] * cs + cr[0] * sn + n0[0] * dt * (1 - cs), r[1] * cs + cr[1] * sn + n0[1] * dt * (1 - cs), r[2] * cs + cr[2] * sn + n0[2] * dt * (1 - cs)];
                    q = rot([ce[0] + r[0] * k, ce[1] + r[1] * k, ce[2] + r[2] * k], ax, ay, az); return [q[0] + n[0] * bm, q[1] + n[1] * bm, q[2] + n[2] * bm];
                }) });
            }
            if (v.shape === 0) {
                var a = W / 2, b = H / 2, d = D / 2;
                face([[-a, -b, -d], [a, -b, -d], [a, b, -d], [-a, b, -d]], [0, 0, -1], 0, 0); face([[a, -b, -d], [a, -b, d], [a, b, d], [a, b, -d]], [1, 0, 0], 0, 1); face([[a, -b, d], [-a, -b, d], [-a, b, d], [a, b, d]], [0, 0, 1], 0, 2);
                face([[-a, -b, d], [-a, -b, -d], [-a, b, -d], [-a, b, d]], [-1, 0, 0], 0, 3); face([[-a, -b, d], [a, -b, d], [a, -b, -d], [-a, -b, -d]], [0, -1, 0], 0, 4); face([[-a, b, -d], [a, b, -d], [a, b, d], [-a, b, d]], [0, 1, 0], 0, 5);
            } else {
                var N = v.sides, Q = W / 2 / Math.cos(Math.PI / N), top = [], bot = [];
                for (i = 0; i < N; i++) { var e = (i + 0.5) * 2 * Math.PI / N; top.push([Math.sin(e) * Q, -H / 2, -Math.cos(e) * Q]); bot.push([Math.sin(e) * Q, H / 2, -Math.cos(e) * Q]); }
                for (i = 0; i < N; i++) { var j = (i + 1) % N, m = (i + 1) * 2 * Math.PI / N; face([top[i], top[j], bot[j], bot[i]], [Math.sin(m), 0, -Math.cos(m)]); }
                face(top, [0, -1, 0]); face(bot, [0, 1, 0]);
            }
            function depth(f) { return f.p.reduce(function (s, q) { return s + q[2]; }, 0) / f.p.length; }
            faces.sort(function (a, b) { return depth(b) - depth(a); }).forEach(function (f) {
                if (f.a <= 0.001) { return; }
                var g = cl((1 - (-0.35 * f.n[0] - 0.65 * f.n[1] - 0.67 * f.n[2])) / 2 * v.shade / 100 * 1.4, 0, 1), q = f.p.map(proj);
                if (pics.length && v.shape === 0) {
                    var im = pics[f.no % pics.length], x = q[0]; c.save(); c.beginPath(); q.forEach(function (z, i) { c[i ? "lineTo" : "moveTo"](z[0], z[1]); }); c.clip();
                    c.transform((q[1][0] - x[0]) / 100, (q[1][1] - x[1]) / 100, (q[3][0] - x[0]) / 100, (q[3][1] - x[1]) / 100, x[0], x[1]); cover(c, im, 0, 0, 100, 100); c.restore(); return;
                }
                c.beginPath(); q.forEach(function (z, i) { c[i ? "lineTo" : "moveTo"](z[0], z[1]); }); c.closePath(); c.fillStyle = css(mix(v.c1, v.c2, g)); c.fill();
                c.lineJoin = "round"; c.lineWidth = v.edge > 0 ? v.edge : 1; c.strokeStyle = v.edge > 0 ? css(v.c2) : c.fillStyle; c.stroke();
            });
        }
    };

    // little demonstrations of the tools
    function box(c, x, y, w, h, col, a) { c.globalAlpha = a === undefined ? 1 : a; round(c, x - w / 2, y - h / 2, w, h, 24); c.fillStyle = col; c.fill(); c.globalAlpha = 1; }
    DRAW.tool = function (c, v, t) {
        var B = "#f0142b", G = "#55555a", k = EASE[1](cl(t / 0.9, 0, 1)), i, s;
        if (v.i < 3) { s = [[1240, 698], [470, 836], [760, 760]][v.i]; c.lineWidth = 12; c.strokeStyle = B; round(c, -s[0] / 2 * k, -s[1] / 2 * k, s[0] * k, s[1] * k, 20); c.stroke(); c.fillStyle = "#fff"; c.font = '600 90px "Segoe UI",system-ui,sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.globalAlpha = k; c.fillText(["16:9", "9:16", "1:1"][v.i], 0, 0); return; }
        if (v.i === 3) { s = 1 - k; c.rotate(Math.max(0, t - 1) * 1.6); box(c, 0, 0, 620, 420, G); c.strokeStyle = "#fff"; c.lineWidth = 12; var x = -310 * s, y = -210 * s; c.beginPath(); c.moveTo(x - 60, y); c.lineTo(x + 60, y); c.moveTo(x, y - 60); c.lineTo(x, y + 60); c.stroke(); c.beginPath(); c.arc(x, y, 34, 0, 7); c.stroke(); return; }
        if (v.i === 4) { for (i = 0; i < 5; i++) { box(c, -560 + i * 190 * k + 200, -280 + i * 140, 700, 100, i % 2 ? G : B); } return; }
        if (v.i === 5) { var q = (t % 2) / 1.4, m = cl(q, 0, 1); box(c, -600 + 1200 * m, -170, 190, 190, G); box(c, -600 + 1200 * EASE[0](EASE[0](m)), 170, 190, 190, B); return; }
        DRAW.three(c, { shape: 0, w: 420, h: 420, d: 420, rx: -18 - Math.sin(t) * 14, ry: Math.sin(t * 0.8) * 60, rz: 0, vx: 0, vy: 0, vz: 0, op: 100, shade: 65, boom: 0, float: 0, edge: 0, c1: [0.94, 0.08, 0.17], c2: [0.08, 0.02, 0.03], dur: 0.01, stagger: 0, ease: 5 }, t + 1, 99, []);
    };

    // seconds before the preview starts again
    // Rough picture of the user's own .ffx presets. After Effects plays the real file.
    var FXLOOK = [
        { u: 0, fy: -110 }, { u: 0, fy: 110 }, { u: 0, fx: -140 }, { u: 0, fo: 0, e: 5, d: 0.12, s: 0.9, o: 4 },
        { u: 1, fy: -110 }, { u: 1, fy: 110 }, { u: 1, fx: -160 }, { u: 1 },
        { u: 1, fy: -140, e: 3, c: 1 }, { u: 1, fy: 140, e: 3, c: 1 }, { u: 1, fx: -160, e: 3, c: 1 }, { u: 0, e: 5, d: 0.01, s: 1.5, c: 1 }, { u: 2, e: 5, d: 0.15, s: 0.4, o: 4 }
    ];
    DRAW.fxtext = function (c, v, t, L) {
        var k = FXLOOK[v.preset] || FXLOOK[0], str = String(v.text || " "), lines = str.split(/\r?\n/), size = v.size, lh = size * 1.2;
        c.font = "600 " + size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif';
        c.textBaseline = "middle"; c.textAlign = "left";
        var parts = [], top = -(lines.length - 1) * lh / 2, wide = 0;
        lines.forEach(function (ln) { wide = Math.max(wide, c.measureText(ln).width); });
        lines.forEach(function (ln, li) {
            var toks = k.u === 0 ? ln.split("") : k.u === 1 ? ln.split(/(\s+)/) : [ln], W = c.measureText(ln).width, x0 = v.align === 0 ? -wide / 2 : v.align === 2 ? wide / 2 - W : -W / 2, pre = "";
            toks.forEach(function (tk) { if (tk.trim()) { parts.push({ s: tk, x: x0 + c.measureText(pre).width, y: top + li * lh }); } pre += tk; });
        });
        var n = Math.max(1, parts.length - 1), dur = k.d || 0.6, gap = k.s || 0.8, E = EASE[k.e === undefined ? 1 : k.e];
        parts.forEach(function (p, i) {
            var o = k.o === 4 ? rnd(i) : i / n, P = E(cl((t - o * gap) / dur, 0, 1)), A = 1 - P, alpha = k.o === 4 && k.e === 5 ? (P > 0 && P < 1 ? (rnd(i * 7 + Math.floor(t * 30)) > 0.5 ? 1 : 0.1) : P) : cl(P * 3, 0, 1);
            c.save(); c.globalAlpha = alpha; c.translate((k.fx || 0) * A, (k.fy || 0) * A);
            c.fillStyle = css(k.c ? mix(v.color, [0.94, 0.08, 0.17], cl(A * 2, 0, 1)) : v.color); c.fillText(p.s, p.x, p.y); c.restore();
        });
    };
    DRAW.typer = function (c, v, t, L, pics) {
        t = Math.max(0, t);
        var str = String(v.text || " "), lines = str.split(/\r?\n/), size = v.size, lh = size * 1.2, total = str.replace(/\r?\n/g, "\n").length;
        c.font = "600 " + size + "px " + (v.font ? '"' + v.font.split("-")[0] + '",' : "") + '"Segoe UI",system-ui,sans-serif';
        c.textBaseline = "middle"; c.textAlign = "left";
        var base = 0, top = -(lines.length - 1) * lh / 2, wide = 0, typed = t < v.delay ? 0 : Math.min(total, Math.floor((t - v.delay) * v.cps) + 1), left = typed, cx = 0, cy = top, typing = t >= v.delay && (t - v.delay) * v.cps < total;
        lines.forEach(function (ln) { wide = Math.max(wide, c.measureText(ln).width); });
        lines.forEach(function (ln, li) {
            var W = c.measureText(ln).width, x0 = v.align === 0 ? -wide / 2 : v.align === 2 ? wide / 2 - W : -W / 2, y = top + li * lh, n = Math.min(ln.length, left);
            if (!v.gon) { c.fillStyle = css(v.color); c.fillText(ln.substr(0, n), x0, y); }
            else {
                for (var q = 0; q < n; q++) {
                    var gx = x0 + c.measureText(ln.substr(0, q)).width, gi = base + q, Ti = gi / v.cps + v.delay, Te = (total - 1) / v.cps + v.delay, G = t < Ti ? 0 : cl(1 - (t - (v.gend ? Te : Ti)) / Math.max(v.gt, 0.01), 0, 1);
                    c.fillStyle = css(v.color); c.fillText(ln[q], gx, y);
                    if (G > 0 && v.gs > 0) { c.save(); c.shadowColor = css(v.gc, Math.min(1, G * v.gs / 100)); c.shadowBlur = Math.max(1, v.gr * 0.5) * (c.pxk || 1) * 1.5; c.fillStyle = css(v.gc, G); c.fillText(ln[q], gx, y); c.restore(); }
                }
            }
            base += ln.length + 1;
            left -= ln.length + 1;
        });
        // cursor sits after the last typed letter
        var rem = typed, li2 = 0; while (li2 < lines.length - 1 && rem > lines[li2].length) { rem -= lines[li2].length + 1; li2++; }
        var ln2 = lines[li2], W2 = c.measureText(ln2).width, xs = v.align === 0 ? -wide / 2 : v.align === 2 ? wide / 2 - W2 : -W2 / 2;
        cx = xs + c.measureText(ln2.substr(0, rem)).width + v.curx; cy = top + li2 * lh + v.cury;
        var blinkOff = v.blink && !typing && Math.floor(t * 2) % 2 === 1, hidden = v.hide && t >= v.delay && !typing;
        if (blinkOff || hidden) { return; }
        var cs = v.curs / 100, ch = size * 0.95 * cs, cw = v.cur === 0 ? Math.max(2, size * 0.06 * cs) : size * 0.55 * cs;
        if (v.cur === 5) {
            var d = size * 0.7 * cs, sh = v.shape, mx = cx + d / 2, k;
            c.save(); c.translate(mx, cy); c.rotate((v.crz + t * v.cspin) * RAD); c.fillStyle = css(v.curc); c.strokeStyle = css(v.curc); c.beginPath();
            if (sh === 0 || sh === 8) { c.arc(0, 0, sh === 8 ? d * 0.43 : d / 2, 0, 7); }
            else if (sh === 1) { c.rect(-d / 2, -d / 2, d, d); }
            else if (sh === 2) { round(c, -d / 2, -d / 2, d, d, d * 0.28); }
            else if (sh === 9) { c.rect(-d * 0.15, -d / 2, d * 0.3, d); c.rect(-d / 2, -d * 0.15, d, d * 0.3); }
            else { var n = sh === 7 ? 10 : [0, 0, 0, 3, 4, 5, 6][sh], R = d * (sh === 7 ? 0.55 : sh === 3 ? 0.6 : 0.5); for (k = 0; k < n; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / n, r = sh === 7 && k % 2 ? R * 0.43 : R; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }
            if (sh === 8) { c.lineWidth = Math.max(2, d * 0.14); c.stroke(); } else { c.fill(); }
            c.restore(); return;
        }
        if (v.cur === 3 || v.cur === 4) {
            var im = pics && pics[0]; ch = size * cs; var iw = im && im.width ? ch * im.width / im.height : ch, sq = v.cur === 4 ? Math.max(0.08, Math.abs(Math.cos((v.cry + t * v.cspin) * RAD))) : 1;
            c.save(); c.translate(cx, cy); c.scale(sq, 1); cx = 0; cy = 0;
            if (im && im.width) { c.drawImage(im, cx, cy - ch / 2, iw, ch); } else { c.fillStyle = css(v.curc); c.beginPath(); if (v.cur === 4) { c.rect(cx + ch * 0.1, cy - ch / 2, ch * 0.8, ch); } else { c.arc(cx + ch / 2, cy, ch / 2, 0, 7); } c.fill(); }
            c.restore(); return;
        }
        c.fillStyle = css(v.curc);
        if (v.cur === 2) { ch = Math.max(3, size * 0.07 * cs); c.fillRect(cx, cy + size * 0.38 - ch / 2 + size * 0.0, cw, ch); } else { c.fillRect(cx, cy - ch / 2 - size * 0.0 + size * 0.0, cw, ch); }
    };
    function vlen(i) { return i < 3 ? 2.6 : i === 3 ? 4.9 : i === 4 ? 2.4 : i === 5 ? 2 : 1e6; }
    function length(key, v, pics) {
        if (key === "tool") { return vlen(v.i); }
        if (key === "captions") { var q = chunksOf(v); return q.length ? Math.max(1, Math.min(12, q[q.length - 1].e - (v.at === undefined ? q[0].s : v.at)) + 0.3) : 1; }
        if (key === "fxtext") { var fk = FXLOOK[v.preset] || FXLOOK[0]; return (fk.d || 0.6) + (fk.s || 0.8) + 1.6; }
        if (key === "typer") { return v.delay + String(v.text).length / v.cps + (v.gon ? v.gt : 0) + 2; }
        if (key === "match") { return 1e6; }
        if (key === "prox") { return 1e6; }
        if (key === "glow") { return v.delay + v.dur * (v.out ? 2 : 1) + 1.4; }
        if (key === "fx") { return 2; }
        if (key === "boxlay") { return v.delay + 3 * v.stagger + v.boxt + 1.2; }
        if (key === "boxrev") { var wn = String(v.text).split(/\s+/).filter(Boolean).length; return v.delay + wn * v.stagger + v.boxt + 1.2; }
        if (key === "wipe") { return 2 * v.dur + v.hold + 0.7; }
        if (key === "whip") { return v.dur + 0.8; }
        if (key === "trans") { return 2 * v.dur + v.hold + 0.7; }
        if (key === "marker" || key === "ticker") { return v.delay + v.dur + 1.3; }
        if (key === "echo") { return (v.dur + v.stagger) * (v.out ? 2 : 1) + 1.4; }
        if (key === "reveal") { return Math.max(1, pics.length) * (v.dur + v.lag * v.ncol + v.hold) + (v.out ? v.dur + v.lag * v.ncol : 0.4); }
        return (v.dur + v.stagger) * (v.out ? 2 : 1) + (key === "text" || key === "fxtext" ? 1.4 : key === "grid" ? 2 : 6);
    }
    var items = [];
    var fin = null;
    // glow and colour overlay, same idea as the effects added in After Effects
    function finish(c, cv, v, pw, ph) {
        var k = pw / 1920;
        if (v.ftint) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = cl(v.fta / 100, 0, 1); c.fillStyle = css(v.ftc); c.fillRect(0, 0, pw, ph); c.restore(); }
        if (v.fbon && v.fbr > 0) {
            fin = fin || document.createElement("canvas"); fin.width = pw; fin.height = ph; var t3 = fin.getContext("2d"); t3.drawImage(cv, 0, 0);
            c.save(); c.filter = "blur(" + Math.max(0.5, v.fbr * 0.25 * k * (0.7 + 0.3 * v.fbi)).toFixed(1) + "px)"; c.drawImage(fin, 0, 0); c.restore();
        }
        if (v.fgon && v.fgs > 0) {
            fin = fin || document.createElement("canvas"); fin.width = pw; fin.height = ph; var t2 = fin.getContext("2d");
            t2.drawImage(cv, 0, 0);
            if (v.fgu) { t2.globalCompositeOperation = "multiply"; t2.fillStyle = css(v.fgc); t2.fillRect(0, 0, pw, ph); }
            c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = cl(v.fgs / 100 * 0.9, 0, 1); c.filter = "blur(" + Math.max(1, v.fgr * 0.3 * k).toFixed(1) + "px)"; c.drawImage(fin, 0, 0); c.restore();
        }
    }
    function draw(it, now) {
        var cv = it.canvas, w = cv.clientWidth; if (!w) { return; }
        var dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr), d = it.get(), fr = d.frame || [1920, 1080], ph = Math.round(pw * fr[1] / fr[0]);
        if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
        var c = cv.getContext("2d"), L = length(d.key, d.vals, d.pics), t = d.still ? L * 0.95 : ((now - it.start) / 1000) % L;
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = "#0a0a0b"; c.fillRect(0, 0, pw, ph);
        c.pxk = pw / fr[0]; c.fw = fr[0]; c.fh = fr[1]; c.save(); c.translate(pw / 2, ph / 2); c.scale(c.pxk, c.pxk);
        if (d.zoom) { c.scale(d.zoom, d.zoom); }
        DRAW[d.key](c, d.vals, t, L, d.pics, it.small); c.restore();
        if (d.key === "fx") { var q = d.vals; finish(c, cv, { fgon: q.gon, fgs: q.gs, fgr: q.gr, fgu: q.gu, fgc: q.gcol, fbon: q.bon, fbr: q.br, fbi: q.bi, ftint: q.ton, ftc: q.tc, fta: q.ta }, pw, ph); }
        else if (d.vals && (d.vals.fgon || d.vals.ftint || d.vals.fbon)) { finish(c, cv, d.vals, pw, ph); }
    }
    var last = 0;
    function loop(now) {
        requestAnimationFrame(loop);
        if (document.hidden || now - last < 30) { return; } last = now;
        items = items.filter(function (i) { return document.body.contains(i.canvas); });
        items.forEach(function (i) { var r = i.canvas.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) { draw(i, now); } });
    }
    requestAnimationFrame(loop);
    return {
        add: function (canvas, get, small) { var it = { canvas: canvas, get: get, small: small, start: performance.now() }; canvas.width = 16; canvas.height = 9; items.push(it); return { restart: function () { it.start = performance.now(); } }; },
        css: css,
        ease: function (i, x) { return EASE[i](x); }
    };
})();
