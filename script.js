(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Page content ---------- */

  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const isWeb = (url) => /^https?:\/\//i.test(url || "");
  const out = (url, props, ...kids) => el("a", { href: url, target: "_blank", rel: "noopener", ...props }, ...kids);
  const { courses, social, resources } = window.CONTENT;
  const news = window.NEWS;
  const day = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long" });

  if (news && news.stories.length) {
    $("#newsNote").textContent = `Headlines from trusted sources, linked to the full story. Updated ${day(news.updated)}.`;
    $("#stories").append(...news.stories.filter((s) => isWeb(s.url)).map((s) =>
      el("li", { className: "dots" }, out(s.url, {},
        el("b", { textContent: s.title }),
        el("span", {}, el("span", { textContent: s.source }), el("time", { dateTime: s.date, textContent: day(s.date) }))))));
  } else {
    $("#stories").append(el("li", { textContent: "No headlines loaded. Run tools/fetch_news.py to get them." }));
  }

  $("#courseList").append(...courses.map((c) => {
    const li = el("li", { className: "dots" },
      el("h3", { textContent: c.title }),
      el("p", { textContent: c.text }),
      isWeb(c.url)
        ? out(c.url, { className: "button", ariaLabel: `View course: ${c.title}` }, "View course")
        : el("span", { className: "soon", textContent: "Link coming soon" }));
    li.addEventListener("pointerenter", () => show("courses", c.shape));
    li.addEventListener("focusin", () => show("courses", c.shape));
    return li;
  }));
  $("#courseList").addEventListener("pointerleave", () => show("courses", "play"));

  $("#socialList").append(...social.map((s) => el("li", {}, isWeb(s.url)
    ? out(s.url, {}, el("b", { textContent: s.name }), el("small", { textContent: "Open profile" }))
    : el("div", {}, el("b", { textContent: s.name }), el("small", { textContent: "Link coming soon" })))));

  const pick = (index) => {
    const group = resources[index];
    [...$("#picker").children].forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    $("#resourceList").replaceChildren(...group.items.filter((r) => isWeb(r.url)).map((r) =>
      el("li", {}, out(r.url, {},
        el("b", { textContent: r.title }),
        el("span", {}, el("i", { textContent: `By ${r.by}. ` }), r.text)))));
    show("resources", group.shape);
  };
  $("#picker").append(...resources.map((g, i) =>
    el("button", { type: "button", textContent: g.label, onclick: () => pick(i) })));

  /* ---------- Shapes: drawn tiny, one pixel per dot ---------- */

  const WHITE = "#f00", GREEN = "#0f0", OFF = "#000"; // channels the shader reads
  const BRAND = "NAKUL AI";
  let word = BRAND;

  const round = (c, x, y, w, h, r, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.fill();
  };
  const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  // Icons draw in a 100 x 100 box.
  const icons = {
    paper(c) {
      round(c, 10, 6, 80, 88, 5, WHITE); round(c, 16, 12, 68, 76, 2, OFF);
      round(c, 23, 19, 54, 11, 0, WHITE);
      round(c, 23, 38, 26, 26, 0, GREEN);
      [38, 48, 58].forEach((y) => round(c, 55, y, 22, 5, 0, WHITE));
      [71, 80].forEach((y) => round(c, 23, y, y === 80 ? 38 : 54, 4, 0, WHITE));
    },
    play(c) {
      round(c, 2, 14, 96, 72, 14, WHITE);
      c.fillStyle = OFF; c.beginPath(); c.moveTo(35, 25); c.lineTo(76, 50); c.lineTo(35, 75); c.fill();
      c.fillStyle = GREEN; c.beginPath(); c.moveTo(40, 34); c.lineTo(67, 50); c.lineTo(40, 66); c.fill();
    },
    robot(c) {
      round(c, 47, 8, 6, 18, 0, GREEN); disc(c, 50, 9, 8, GREEN);
      round(c, 14, 26, 72, 60, 12, WHITE);
      round(c, 2, 44, 8, 24, 3, GREEN); round(c, 90, 44, 8, 24, 3, GREEN);
      disc(c, 35, 50, 9, OFF); disc(c, 65, 50, 9, OFF);
      round(c, 32, 69, 36, 7, 0, OFF);
    },
    chat(c) {
      round(c, 4, 12, 92, 60, 14, WHITE);
      c.beginPath(); c.moveTo(20, 66); c.lineTo(20, 94); c.lineTo(48, 70); c.fill();
      [28, 50, 72].forEach((x) => { disc(c, x, 42, 9, OFF); disc(c, x, 42, 6, GREEN); });
    },
    loop(c) {
      const arc = (start, colour) => {
        c.save(); c.translate(50, 50); c.rotate(start);
        c.strokeStyle = c.fillStyle = colour; c.lineWidth = 13;
        c.beginPath(); c.arc(0, 0, 34, 0.25, 2.45); c.stroke();
        c.rotate(2.45); c.beginPath(); c.moveTo(18, -1); c.lineTo(52, -1); c.lineTo(35, 21); c.fill();
        c.restore();
      };
      arc(0, WHITE); arc(Math.PI, GREEN);
    },
    sprout(c) {
      c.strokeStyle = GREEN; c.lineWidth = 6;
      c.beginPath(); c.moveTo(50, 66); c.lineTo(50, 36); c.stroke();
      c.fillStyle = GREEN;
      c.beginPath(); c.moveTo(50, 48); c.bezierCurveTo(48, 22, 26, 16, 8, 18); c.bezierCurveTo(10, 40, 28, 52, 50, 48); c.fill();
      c.beginPath(); c.moveTo(50, 38); c.bezierCurveTo(50, 12, 72, 2, 92, 4); c.bezierCurveTo(92, 28, 74, 42, 50, 38); c.fill();
      round(c, 22, 64, 56, 10, 2, WHITE);
      c.fillStyle = WHITE; c.beginPath(); c.moveTo(28, 77); c.lineTo(72, 77); c.lineTo(66, 98); c.lineTo(34, 98); c.fill();
    },
    briefcase(c) {
      round(c, 32, 10, 36, 24, 6, WHITE); round(c, 39, 17, 22, 17, 2, OFF);
      round(c, 4, 26, 92, 62, 9, WHITE);
      round(c, 4, 53, 92, 4, 0, OFF);
      round(c, 40, 47, 20, 17, 2, OFF); round(c, 43, 50, 14, 11, 1, GREEN);
    },
    braces(c) {
      c.fillStyle = WHITE; c.font = "800 92px Anybody, sans-serif"; c.textBaseline = "middle"; c.textAlign = "center";
      c.fillText("{", 17, 50); c.fillText("}", 83, 50);
      disc(c, 50, 52, 11, GREEN);
    },
  };

  function drawName(c, w, h) {
    const lines = word === BRAND ? [word] : word.split(/\s+/);
    const room = h * 0.86 / lines.length;
    c.textBaseline = "alphabetic";
    c.font = "900 expanded 100px Anybody, 'Arial Black', sans-serif";
    const widest = Math.max(...lines.map((l) => c.measureText(l).width));
    const size = Math.min(w * 0.8 / widest * 100, room * 1.3);
    const wide = clamp(w * 0.8 / (widest * size / 100), 1, 1.4);
    const tall = clamp(room / (size * 0.8), 1, 1.6);
    const line = size * 0.8 * tall;
    const top = (h - line * lines.length) / 2;
    lines.forEach((l, i) => {
      c.save();
      c.translate(w * 0.05, top + line * i + size * 0.74 * tall);
      c.scale(size / 100 * wide, size / 100 * tall);
      c.fillStyle = WHITE; c.fillText(l === BRAND ? "NAKUL" : l, 0, 0);
      if (l === BRAND) { c.fillStyle = GREEN; c.fillText("AI", c.measureText("NAKUL ").width, 0); }
      c.restore();
    });
  }

  /* ---------- The field ---------- */

  const canvas = $("#field");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  const pointer = { x: -999, y: -999 };
  const step = $("#step");
  let cell = 10, dpr = 1, uniforms, ready = false, dirty = true;

  const stages = [...document.querySelectorAll(".stage")].map((node) => ({
    node, id: node.parentElement.id, shape: node.dataset.shape, a: null, b: null, t: 1, cols: 1, rows: 1,
  }));

  function show(id, shape) {
    const s = stages.find((x) => x.id === id);
    if (!s || s.shape === shape) return;
    s.shape = shape;
    if (ready) morph(s);
  }

  function paint(stage, texture) {
    const art = document.createElement("canvas");
    art.width = stage.cols; art.height = stage.rows;
    const c = art.getContext("2d");
    c.fillStyle = OFF; c.fillRect(0, 0, art.width, art.height);
    if (stage.shape === "name") drawName(c, art.width, art.height);
    else {
      const size = Math.min(art.width * 0.8, art.height * 0.74);
      c.translate((art.width - size) / 2, (art.height - size) / 2);
      c.scale(size / 100, size / 100);
      icons[stage.shape](c);
    }
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    dirty = true;
  }

  function morph(stage) {
    [stage.a, stage.b] = [stage.b, stage.a];
    paint(stage, stage.b);
    stage.t = still.matches ? 1 : 0;
  }

  const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";
  const FRAGMENT = `
    precision highp float;
    uniform sampler2D uA, uB;
    uniform vec2 uOrigin, uSize, uPointer;
    uniform float uHeight, uCell, uTime, uNoise, uMix, uWide;
    const vec3 GROUND = vec3(.0157, .1294, .1020);
    const vec3 UNLIT = vec3(.055, .235, .180);
    const vec3 GREEN = vec3(.1333, .8314, .4941);
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float flicker(vec2 id, float seed){
      float t = uTime * 2.2 + hash(id + seed) * 9.;
      return mix(hash(id + seed + floor(t) * 1.7), hash(id + seed + (floor(t) + 1.) * 1.7), smoothstep(0., 1., fract(t)));
    }
    void main(){
      vec2 px = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
      vec2 id = floor(px / uCell);
      vec2 mid = (id + .5) * uCell;
      vec2 uv = (mid - uOrigin) / uSize;
      if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) { gl_FragColor = vec4(GROUND, 1.); return; }
      float h = hash(id);

      float turn = smoothstep(h * .6, h * .6 + .4, uMix);
      vec2 signal = mix(texture2D(uA, uv).rg, texture2D(uB, uv).rg, turn);

      float near = 1. - smoothstep(0., uCell * 11., distance(mid, uPointer));
      float noise = max(max(uNoise, near * .75), sin(uMix * 3.1416) * .55);
      float part = smoothstep(h * .5, h * .5 + .5, noise);

      vec2 edge = min(uv, 1. - uv);
      float fade = smoothstep(.0, .2, edge.y + (h - .5) * .1) * mix(smoothstep(.0, .2, edge.x + (h - .5) * .1), 1., uWide);
      float n = pow(flicker(id, 3.), 1.8) * fade;
      vec2 grain = hash(id + 71.) > .72 ? vec2(n, 0.) : vec2(0., n);

      vec2 v = mix(signal, grain, part);
      float lit = clamp(v.r + v.g, 0., 1.);
      float wave = .93 + .07 * sin(uTime * 1.4 + (id.x + id.y) * .22);
      float radius = max(sqrt(lit) * .49 * wave, .09 * fade) * uCell;
      vec3 ink = mix(GREEN, vec3(1.), v.r / max(v.r + v.g, .001));
      vec3 colour = mix(UNLIT, ink, smoothstep(.02, .22, lit));
      float cover = 1. - smoothstep(radius - .7, radius + .7, distance(px, mid));
      gl_FragColor = vec4(mix(GROUND, colour, cover * step(.02, radius / uCell)), 1.);
    }`;

  function compile() {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "p");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return false; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    uniforms = {};
    for (const n of ["uA", "uB", "uOrigin", "uSize", "uPointer", "uHeight", "uCell", "uTime", "uNoise", "uMix", "uWide"])
      uniforms[n] = gl.getUniformLocation(program, n);
    gl.uniform1i(uniforms.uA, 0); gl.uniform1i(uniforms.uB, 1);
    gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(4 / 255, 33 / 255, 26 / 255, 1);
    for (const s of stages) for (const k of ["a", "b"]) {
      s[k] = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, s[k]);
      for (const [p, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]])
        gl.texParameteri(gl.TEXTURE_2D, p, v);
    }
    return true;
  }

  function measure() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    cell = clamp(Math.round(w / 140), 4, 13);
    for (const s of stages) {
      const cols = Math.max(1, Math.round(s.node.clientWidth / cell)), rows = Math.max(1, Math.round(s.node.clientHeight / cell));
      if (cols === s.cols && rows === s.rows) continue;
      s.cols = cols; s.rows = rows; s.t = 1;
      paint(s, s.a); paint(s, s.b);
    }
    dirty = true;
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (still.matches && !dirty) return;
    dirty = false;
    const H = canvas.height, vh = innerHeight;
    gl.viewport(0, 0, canvas.width, H);
    gl.scissor(0, 0, canvas.width, H); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uniforms.uHeight, H);
    gl.uniform1f(uniforms.uCell, cell * dpr);
    gl.uniform1f(uniforms.uTime, still.matches ? 0 : (now / 1000) % 1000);
    gl.uniform2f(uniforms.uPointer, pointer.x * dpr, pointer.y * dpr);
    for (const s of stages) {
      const r = s.node.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      s.t = clamp(s.t + dt / 0.9);
      let noise;
      if (s.id === "top") noise = 1 - step.value / 30;
      else if (still.matches) noise = 0;
      else noise = Math.max(clamp((r.top / vh - 0.3) / 0.6), clamp((0.35 - r.bottom / vh) / 0.3)); // scrolling cleans it up
      gl.scissor(Math.floor(r.left * dpr), Math.floor(H - r.bottom * dpr), Math.ceil(r.width * dpr), Math.ceil(r.height * dpr));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.a);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.b);
      gl.uniform2f(uniforms.uOrigin, r.left * dpr, r.top * dpr);
      gl.uniform2f(uniforms.uSize, r.width * dpr, r.height * dpr);
      gl.uniform1f(uniforms.uNoise, noise);
      gl.uniform1f(uniforms.uMix, s.t);
      gl.uniform1f(uniforms.uWide, s.id === "top" ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  /* ---------- Hero controls ---------- */

  let run = 0;
  const setStep = (v) => {
    step.value = v;
    $("#stepOut").textContent = `${step.value} of 30`;
    step.setAttribute("aria-valuetext", `Step ${step.value} of 30`);
    dirty = true;
  };
  function play() {
    const mine = ++run;
    if (still.matches) return setStep(30);
    const start = performance.now();
    const tick = (now) => {
      if (mine !== run) return;
      const p = clamp((now - start - 350) / 2400);
      setStep(Math.round(p * 30));
      if (p < 1) requestAnimationFrame(tick);
    };
    setStep(0);
    requestAnimationFrame(tick);
  }
  step.addEventListener("input", () => { run++; setStep(step.value); });
  $("#lab").addEventListener("submit", (e) => {
    e.preventDefault();
    const typed = $("#word").value.trim();
    if (!typed) return $("#word").focus();
    word = typed.toUpperCase();
    const hero = stages[0];
    if (ready) { paint(hero, hero.a); paint(hero, hero.b); }
    play();
    if (hero.node.getBoundingClientRect().top < 0) scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" });
  });

  /* ---------- Start ---------- */

  pick(0);
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && !still.matches) { pointer.x = e.clientX; pointer.y = e.clientY; } }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer.x = pointer.y = -999; });
  addEventListener("scroll", () => { dirty = true; }, { passive: true });

  const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    reveal.unobserve(e.target);
    e.target.classList.add("on");
    setTimeout(() => e.target.classList.add("done"), 950);
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".dots").forEach((n) => reveal.observe(n));

  const links = [...document.querySelectorAll(".bar nav a")];
  const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
    const link = links.find((a) => a.hash === `#${e.target.id}`);
    if (link) e.isIntersecting ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
  }), { rootMargin: "-50% 0px -49% 0px" });
  document.querySelectorAll("main section").forEach((n) => spy.observe(n));

  const begin = () => {
    if (ready || !gl || !compile()) return;
    ready = true;
    measure();
    new ResizeObserver(measure).observe(document.body);
    addEventListener("resize", measure);
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => { compile(); stages.forEach((s) => { s.cols = 0; }); measure(); });
    play();
    requestAnimationFrame(frame);
  };
  // Shapes use the display font, so wait for it, but not for long.
  Promise.race([
    Promise.all([document.fonts.load("900 expanded 100px Anybody"), document.fonts.load("800 92px Anybody")]),
    new Promise((r) => setTimeout(r, 2500)),
  ]).then(begin, begin);
})();
