(function () {
  const skills = document.querySelectorAll(".skill");
  const name = document.querySelector(".skill-readout-name");
  const text = document.querySelector(".skill-readout-text");
  if (!skills.length || !name) return;

  const select = (btn) => {
    skills.forEach((s) => s.setAttribute("aria-pressed", String(s === btn)));
    name.textContent = btn.dataset.skill;
    text.textContent = btn.dataset.use;
    name.parentElement.classList.add("is-active");
  };

  skills.forEach((btn) => btn.addEventListener("click", () => select(btn)));
})();
