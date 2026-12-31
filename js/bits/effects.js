/* Vanilla adaptations of React Bits BlurText, DecryptedText and TiltedCard by David Haz.
   See REACT-BITS-LICENSE.md. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const Bits = (window.Bits = window.Bits || {});

  function onView(el, fn, threshold) {
    if (!("IntersectionObserver" in window)) return fn();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          fn();
        }
      },
      { threshold: threshold || 0.1 }
    );
    io.observe(el);
  }

  function splitWords(el) {
    const label = el.textContent.replace(/\s+/g, " ").trim();
    const words = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 1) return walk(child);
        if (child.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(" "));
          const span = document.createElement("span");
          span.className = "blur-word";
          span.textContent = part;
          words.push(span);
          frag.appendChild(span);
        });
        child.replaceWith(frag);
      });
    };
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    while (el.firstChild) visual.appendChild(el.firstChild);
    walk(visual);
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = label;
    el.append(sr, visual);
    return words;
  }

  Bits.BlurText = function (el, { delay = 90, stepDuration = 0.4, blur = 10, distance = 24, direction = "bottom" } = {}) {
    if (reduce || !el.animate) return;
    const sign = direction === "top" ? -1 : 1;
    const words = splitWords(el);
    words.forEach((w) => (w.style.opacity = "0"));
    onView(el, () => {
      words.forEach((w, i) => {
        w.style.opacity = "";
        w.animate(
          [
            { filter: `blur(${blur}px)`, opacity: 0, transform: `translateY(${sign * distance}px)` },
            { filter: `blur(${blur / 2}px)`, opacity: 0.5, transform: `translateY(${(-sign * distance) / 10}px)` },
            { filter: "blur(0px)", opacity: 1, transform: "translateY(0)" },
          ],
          { duration: stepDuration * 2000, delay: i * delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
        );
      });
    });
  };

  Bits.DecryptedText = function (el, { speed = 40, characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&", animateOn = "inViewHover" } = {}) {
    if (reduce) return;
    const text = el.textContent.trim();
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    visual.textContent = text;
    el.replaceChildren(sr, visual);
    let timer = 0;
    const run = () => {
      if (timer) return;
      let revealed = 0;
      const step = Math.max(1, Math.ceil(text.length / 18));
      timer = setInterval(() => {
        revealed += step;
        visual.textContent = Array.from(text)
          .map((c, i) => (i < revealed || /\s/.test(c) ? c : characters[Math.floor(Math.random() * characters.length)]))
          .join("");
        if (revealed >= text.length) {
          clearInterval(timer);
          timer = 0;
          visual.textContent = text;
        }
      }, speed);
    };
    if (animateOn !== "hover") onView(el, run, 0.5);
    if (animateOn !== "view" && finePointer) el.addEventListener("mouseenter", run);
  };

  Bits.TiltedCard = function (figure, body, { rotateAmplitude = 8, scaleOnHover = 1.02, perspective = 900, smoothness = 0.6 } = {}) {
    if (reduce || !finePointer) return;
    figure.style.perspective = `${perspective}px`;
    const state = { rx: 0, ry: 0, lift: 0 };
    const target = { rx: 0, ry: 0, lift: 0 };
    let raf = 0;
    let last = 0;
    const tick = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const k = 1 - Math.exp(-dt * 20 * Math.pow(0.2, smoothness));
      let busy = false;
      for (const key in state) {
        state[key] += (target[key] - state[key]) * k;
        if (Math.abs(target[key] - state[key]) > 0.005) busy = true;
        else state[key] = target[key];
      }
      body.style.transform = `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) scale(${(1 + (scaleOnHover - 1) * state.lift).toFixed(4)})`;
      body.style.setProperty("--tc-gx", `${50 + (state.ry / rotateAmplitude) * 46}%`);
      body.style.setProperty("--tc-gy", `${50 - (state.rx / rotateAmplitude) * 46}%`);
      body.style.setProperty("--tc-glare", state.lift.toFixed(3));
      if (busy) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
      }
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    figure.addEventListener("pointermove", (e) => {
      const r = figure.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = ((e.clientY - r.top) / r.height) * 2 - 1;
      target.rx = -y * rotateAmplitude;
      target.ry = x * rotateAmplitude;
      target.lift = 1;
      wake();
    });
    figure.addEventListener("pointerleave", () => {
      target.rx = target.ry = target.lift = 0;
      wake();
    });
  };
})();
