/* Tiny dependency-free SVG charts (bar + donut) using the UniCare palette. */
window.UniCare = window.UniCare || {};
(function (U) {
    const NS = "http://www.w3.org/2000/svg";
    const PALETTE = ["#142D4E", "#B52235", "#5B8DB8", "#DCEAF5", "#8A5A10", "#2F7D5B"];
    const make = (tag, attrs = {}, text) => {
        const n = document.createElementNS(NS, tag);
        Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
        if (text != null) n.textContent = text;
        return n;
    };
    function empty(container, message) {
        container.replaceChildren();
        const p = document.createElement("p");
        p.className = "chart-empty"; p.textContent = message || "No data yet.";
        container.append(p);
    }

    /** data: { label: number, ... } */
    U.barChart = function (container, data) {
        const entries = Object.entries(data || {});
        if (!entries.length || entries.every(([, v]) => !v)) return empty(container);
        const W = 420, H = 220, pad = { l: 28, r: 8, t: 14, b: 44 };
        const max = Math.max(...entries.map(([, v]) => v), 1);
        const bw = (W - pad.l - pad.r) / entries.length;
        const svg = make("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Bar chart", class: "chart-svg" });
        for (let i = 0; i <= 4; i++) {
            const y = pad.t + (H - pad.t - pad.b) * (1 - i / 4);
            svg.append(make("line", { x1: pad.l, x2: W - pad.r, y1: y, y2: y, stroke: "#DCE3EC" }));
            svg.append(make("text", { x: pad.l - 4, y: y + 4, "text-anchor": "end", "font-size": 10, fill: "#5F6F85" }, Math.round(max * i / 4)));
        }
        entries.forEach(([label, v], i) => {
            const h = (H - pad.t - pad.b) * v / max, x = pad.l + i * bw + bw * 0.18, y = H - pad.b - h;
            const bar = make("rect", { x, y, width: bw * 0.64, height: h, rx: 4, fill: PALETTE[i % 2 === 0 ? 0 : 2] });
            bar.append(make("title", {}, `${label}: ${v}`));
            svg.append(bar);
            svg.append(make("text", { x: x + bw * 0.32, y: y - 4, "text-anchor": "middle", "font-size": 11, "font-weight": 700, fill: "#142D4E" }, v));
            const short = label.length > 11 ? label.slice(0, 10) + "…" : label;
            svg.append(make("text", { x: x + bw * 0.32, y: H - pad.b + 16, "text-anchor": "middle", "font-size": 10, fill: "#5F6F85" }, short));
        });
        container.replaceChildren(svg);
    };

    U.donutChart = function (container, data) {
        const entries = Object.entries(data || {}).filter(([, v]) => v > 0);
        const total = entries.reduce((s, [, v]) => s + v, 0);
        if (!total) return empty(container);
        const R = 70, r = 44, C = 90, svg = make("svg", { viewBox: "0 0 180 180", role: "img", "aria-label": "Donut chart", class: "chart-svg donut" });
        let angle = -Math.PI / 2;
        const colors = ["#142D4E", "#B52235", "#5B8DB8", "#2F7D5B", "#8A5A10", "#9DBBD8"];
        entries.forEach(([label, v], i) => {
            const a = (v / total) * Math.PI * 2, end = angle + a, large = a > Math.PI ? 1 : 0;
            const pt = (rad, ang) => [C + rad * Math.cos(ang), C + rad * Math.sin(ang)];
            let d;
            if (entries.length === 1) d = `M${C - R} ${C} a${R} ${R} 0 1 0 ${2 * R} 0 a${R} ${R} 0 1 0 ${-2 * R} 0 M${C - r} ${C} a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0`;
            else { const [x1, y1] = pt(R, angle), [x2, y2] = pt(R, end), [x3, y3] = pt(r, end), [x4, y4] = pt(r, angle);
                d = `M${x1} ${y1} A${R} ${R} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${r} ${r} 0 ${large} 0 ${x4} ${y4} Z`; }
            const slice = make("path", { d, fill: colors[i % colors.length], "fill-rule": "evenodd" });
            slice.append(make("title", {}, `${label}: ${v}`));
            svg.append(slice); angle = end;
        });
        svg.append(make("text", { x: C, y: C + 6, "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: "#142D4E" }, total));
        const wrap = document.createElement("div"); wrap.className = "donut-wrap";
        const legend = document.createElement("ul"); legend.className = "chart-legend";
        entries.forEach(([label, v], i) => {
            const li = document.createElement("li"), sw = document.createElement("span");
            sw.className = "swatch"; sw.style.background = colors[i % colors.length];
            li.append(sw, `${label} (${v})`); legend.append(li);
        });
        wrap.append(svg, legend);
        container.replaceChildren(wrap);
    };
})(window.UniCare);