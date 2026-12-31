(function () {
  const cards = Array.from(document.querySelectorAll("[data-project]"));
  const ids = cards.map((c) => c.dataset.project);
  const dialog = document.getElementById("project-dialog");
  const body = document.getElementById("dialog-body");
  const count = document.getElementById("dialog-count");
  const filters = document.querySelectorAll("[data-filter]");
  const status = document.getElementById("filter-status");

  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      let shown = 0;
      filters.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      cards.forEach((card) => {
        const match = f === "all" || card.dataset.cat.split(" ").includes(f);
        card.hidden = !match;
        if (match) {
          shown++;
          card.classList.add("is-visible");
        }
      });
      status.textContent = `${shown} project${shown === 1 ? "" : "s"} shown`;
    })
  );

  let current = null;
  let opener = null;
  let pushed = false;

  const release = () => {
    if (!current) return;
    const card = document.getElementById("p-" + current);
    const detail = body.firstElementChild;
    if (detail) {
      detail.querySelector(".detail-title").removeAttribute("id");
      card.appendChild(detail);
    }
    dialog.removeAttribute("aria-labelledby");
    current = null;
  };

  const show = (id) => {
    if (current === id) return;
    release();
    const detail = document.getElementById("detail-" + id);
    detail.querySelector(".detail-title").id = "dialog-title";
    dialog.setAttribute("aria-labelledby", "dialog-title");
    body.appendChild(detail);
    body.scrollTop = 0;
    current = id;
    count.textContent = `${String(ids.indexOf(id) + 1).padStart(2, "0")} / ${String(ids.length).padStart(2, "0")}`;
    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add("is-locked");
    }
  };

  const route = () => {
    const m = location.hash.match(/^#project\/([\w-]+)$/);
    if (m && ids.includes(m[1])) show(m[1]);
    else if (dialog.open) dialog.close();
  };

  const open = (id, trigger) => {
    opener = trigger || null;
    history.pushState(null, "", "#project/" + id);
    pushed = true;
    show(id);
  };

  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-project-link]");
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(link.dataset.projectLink, link);
  });

  dialog.addEventListener("close", () => {
    release();
    document.documentElement.classList.remove("is-locked");
    if (location.hash.startsWith("#project/")) {
      if (pushed) history.back();
      else history.replaceState(null, "", location.pathname + location.search + "#projects");
    }
    pushed = false;
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) return dialog.close();
    const step = e.target.closest("[data-step]");
    if (step) go(Number(step.dataset.step));
  });

  const go = (dir) => {
    const next = ids[(ids.indexOf(current) + dir + ids.length) % ids.length];
    history.replaceState(null, "", "#project/" + next);
    show(next);
  };

  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });

  window.addEventListener("popstate", route);
  window.addEventListener("hashchange", route);
  route();
})();
