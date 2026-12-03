/* Code player: highlights code step by step and shows what is happening in memory */
(function () {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const RE = /(\/\/.*$|^\s*#.*$)|("(?:[^"\\]|\\.)*")|(@\w+)|\b(abstract|boolean|break|case|catch|class|default|double|else|enum|extends|final|finally|for|if|implements|import|int|interface|long|new|null|package|private|protected|public|record|return|static|super|switch|this|throw|throws|true|false|try|var|void|while)\b/g;
  function color(line) {
    let out = "", last = 0;
    line.replace(RE, (m, c, s, a, k, i) => {
      out += esc(line.slice(last, i)) + `<span class="${c ? "c" : s ? "s" : a ? "a" : "k"}">${esc(m)}</span>`;
      last = i + m.length; return m;
    });
    return out + esc(line.slice(last));
  }
  window.renderCode = function (el, w) {
    const lines = w.code.split("\n");
    el.innerHTML = `<div class="diagram-wrap"><div class="player">
      <div class="codebox" tabindex="0" aria-label="${w.title}">${lines.map((l, i) => `<div><span class="ln">${i + 1}</span>${color(l)}</div>`).join("")}</div>
      <div class="side"><span class="step-no pill blue"></span><p class="ex"></p><div class="mems"></div></div></div>
      <div class="diagram-controls"><button class="btn" data-a="prev">← Back</button><button class="btn primary" data-a="next">Next →</button>
      <button class="btn" data-a="play">▶ Play</button><button class="btn" data-a="copy">Copy code</button></div></div>`;
    const rows = [...el.querySelectorAll(".codebox div")], q = (s) => el.querySelector(s);
    let cur = 0, timer = null;
    const stop = () => { clearInterval(timer); timer = null; q('[data-a="play"]').textContent = "▶ Play"; };
    const show = (i) => {
      cur = Math.max(0, Math.min(w.steps.length - 1, i));
      const [range, text, mem] = w.steps[cur];
      const on = new Set();
      String(range).split(",").forEach((r) => { const [a, b] = r.split("-").map(Number); for (let n = a; n <= (b || a); n++) on.add(n); });
      rows.forEach((r, n) => r.classList.toggle("on", on.has(n + 1)));
      q(".step-no").textContent = `Step ${cur + 1} of ${w.steps.length}`;
      q(".ex").innerHTML = text;
      q(".mems").innerHTML = Object.entries(mem || {}).map(([k, v]) => `<div class="mem"><b>${esc(k)}</b> → ${esc(String(v))}</div>`).join("");
    };
    el.querySelector(".diagram-controls").onclick = (e) => {
      const a = e.target.dataset.a;
      if (a === "prev") { stop(); show(cur - 1); }
      if (a === "next") { stop(); show(cur + 1); }
      if (a === "copy") { navigator.clipboard && navigator.clipboard.writeText(w.code); e.target.textContent = "Copied ✓"; }
      if (a === "play") {
        if (timer) return stop();
        if (cur === w.steps.length - 1) show(0);
        e.target.textContent = "⏸ Pause";
        timer = setInterval(() => { if (!document.body.contains(el) || cur >= w.steps.length - 1) return stop(); show(cur + 1); }, 4500);
      }
    };
    show(0);
  };
})();
