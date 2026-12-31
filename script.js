(function () {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const heroWrap = document.getElementById("hero-photo-wrap");
  const heroImg = document.querySelector(".hero-photo");
  if (heroWrap && heroImg) {
    const markLoaded = () => heroWrap.classList.add("has-photo");
    const markMissing = () => heroWrap.classList.remove("has-photo");
    heroImg.addEventListener("load", markLoaded);
    heroImg.addEventListener("error", markMissing);
    if (heroImg.complete && heroImg.naturalWidth === 0) markMissing();
  }

  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");

  if (nav && toggle) {
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (!header.contains(e.target)) setOpen(false);
    });
  }

  /* Scroll progress and active section */
  const indicator = nav && nav.querySelector(".nav-indicator");
  const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
  let activeLink = null;
  const placeIndicator = () => {
    if (!indicator) return;
    const on = activeLink && !activeLink.classList.contains("nav-cta");
    indicator.classList.toggle("is-on", Boolean(on));
    if (on) {
      indicator.style.setProperty("--x", activeLink.offsetLeft + "px");
      indicator.style.setProperty("--w", activeLink.offsetWidth + "px");
    }
  };
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("is-scrolled", y > 8);
    header.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);
    let current = null;
    sections.forEach((s, i) => {
      if (s && s.getBoundingClientRect().top <= window.innerHeight * 0.4) current = navLinks[i];
    });
    if (max > 0 && y >= max - 4) current = navLinks[navLinks.length - 1];
    if (current !== activeLink) {
      navLinks.forEach((a) => (a === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      activeLink = current;
      placeIndicator();
    }
  };
  const queue = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", () => {
    placeIndicator();
    queue();
  });
  onScroll();

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const statValues = document.querySelectorAll(".stat-value[data-count]");
  if (!prefersReduced && statValues.length && "IntersectionObserver" in window) {
    const animateValue = (el, target) => {
      const duration = 900;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(eased * target));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          animateValue(el, Number(el.getAttribute("data-count") || "0"));
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );

    statValues.forEach((el) => io.observe(el));
  }

  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length && "IntersectionObserver" in window && !prefersReduced) {
    const ioReveal = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    revealEls.forEach((el) => ioReveal.observe(el));
    document.addEventListener("focusin", (e) => {
      const r = e.target.closest && e.target.closest(".reveal");
      if (r) r.classList.add("is-visible");
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* React Bits interactions */
  const Bits = window.Bits || {};
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const threads = document.querySelector("[data-threads]");
  if (threads && Bits.Threads) {
    Bits.Threads(threads, {
      color: "#e8b26a",
      accentColor: "#7fc8c0",
      amplitude: 1.5,
      distance: 0.3,
      lineCount: window.innerWidth < 700 ? 36 : 64,
      thickness: 0.55,
      speed: 0.45,
      angle: 18,
      enableMouseInteraction: finePointer,
      parting: finePointer ? 0.35 : 0,
      brightness: 1.2,
      fade: 0.6,
    });
  }
  if (Bits.BlurText) document.querySelectorAll("[data-blur-text]").forEach((el) => Bits.BlurText(el, { delay: 120 }));
  if (Bits.DecryptedText) document.querySelectorAll("[data-decrypt]").forEach((el) => Bits.DecryptedText(el));
  if (Bits.TiltedCard) {
    document.querySelectorAll("[data-tilt]").forEach((el) => Bits.TiltedCard(el, el.querySelector(".hero-photo-stack")));
  }
  if (finePointer && !prefersReduced) {
    if (Bits.SpotlightCard) {
      document.querySelectorAll("[data-spotlight]").forEach((el) =>
        Bits.SpotlightCard(el, { spotlightColor: "#e8b26a", intensity: 0.07, spotlightSize: 320, borderGlow: 0.5, proximity: 0 })
      );
    }
    if (Bits.Magnet) {
      document.querySelectorAll("[data-magnet]").forEach((el) => Bits.Magnet(el, { padding: 40, magnetStrength: 6, maxOffset: 8 }));
    }
  }

  /* Resume */
  const config = window.PORTFOLIO_CONFIG || {};
  const resumeLinks = document.querySelectorAll("[data-resume]");
  const resumeDialog = document.getElementById("resume-dialog");
  const resumeUrl = config.resumeUrl;
  if (resumeUrl) {
    resumeLinks.forEach((a) => {
      a.href = resumeUrl;
      a.setAttribute("download", "Soumen_Rohit_Nageshkar_Resume.pdf");
    });
  }
  resumeLinks.forEach((a) =>
    a.addEventListener("click", (e) => {
      if (resumeUrl) return;
      e.preventDefault();
      resumeDialog.showModal();
    })
  );
  resumeDialog.addEventListener("click", (e) => {
    if (e.target === resumeDialog || e.target.closest("[data-close]")) resumeDialog.close();
  });

  /* Copy email */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "Copied";
      } catch {
        btn.textContent = btn.dataset.copy;
      }
      setTimeout(() => (btn.textContent = label), 1800);
    });
  });
})();
