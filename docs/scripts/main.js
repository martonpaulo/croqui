// Behavior only. Text comes from the page, and looks from styles/main.css.
{
  const all = (selector, inside = document) => [...inside.querySelectorAll(selector)];
  const byId = (id) => document.getElementById(id);
  const texts = JSON.parse(byId("texts").textContent);

  for (const group of all(".switcher")) {
    const buttons = all(".choices button", group), panels = all(".panel", group);
    buttons.forEach((button, chosen) => button.addEventListener("click", () => {
      buttons.forEach((other, i) => other.setAttribute("aria-pressed", i === chosen));
      panels.forEach((panel, i) => panel.classList.toggle("on", i === chosen));
    }));
  }

  // Options: the score is the weighted share of the points that a structure can earn.
  const form = byId("weights"), inputs = all("input", form), outputs = all("output", form), rows = all("#rank li");
  const scores = rows.map((row) => row.dataset.scores.split(",").map(Number)), best = Math.max(...scores.flat());
  function rank() {
    const weights = inputs.map((input) => Number(input.value)), total = best * weights.reduce((sum, weight) => sum + weight, 0);
    inputs.forEach((input, i) => { outputs[i].textContent = texts.levels[weights[i]]; input.setAttribute("aria-valuetext", texts.levels[weights[i]]); });
    const results = scores.map((points, i) => ({ i, share: total ? Math.round(100 * points.reduce((sum, point, j) => sum + point * weights[j], 0) / total) : 0 }));
    results.sort((a, b) => b.share - a.share || a.i - b.i).forEach(({ i, share }, place) => {
      rows[i].style.setProperty("--place", place);
      rows[i].style.setProperty("--share", `${share}%`);
      rows[i].querySelector("output").textContent = `${share}%`;
    });
    const names = results.filter((result) => result.share === results[0].share).map((result) => rows[result.i].querySelector("span").textContent);
    byId("winner").textContent = total ? (names.length > 1 ? texts.tie : texts.first).replace("{names}", names.join(texts.and)) : texts.none;
  }
  form.addEventListener("input", rank);
  form.addEventListener("submit", (event) => event.preventDefault());
  rank();

  for (const button of all("[data-copy]")) {
    const label = button.textContent;
    button.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(button.dataset.copy); button.textContent = button.dataset.done; setTimeout(() => { button.textContent = label; }, 1500); }
      catch { getSelection().selectAllChildren(button.previousElementSibling); }
    });
  }

  // Motion follows the system until the person uses the button.
  const motion = byId("motion"), reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const still = (value) => { document.documentElement.classList.toggle("still", value); motion.textContent = value ? motion.dataset.off : motion.dataset.on; };
  motion.addEventListener("click", () => still(!document.documentElement.classList.contains("still")));
  reduced.addEventListener("change", () => still(reduced.matches));
  still(reduced.matches);
}
