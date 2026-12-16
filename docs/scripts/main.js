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
  const pains = all("#weights .choices").map((group) => all("button", group)), board = byId("rank"), rows = all("li", board);
  const scores = rows.map((row) => row.dataset.scores.split(",").map(Number)), best = Math.max(...scores.flat());
  function rank() {
    const weights = pains.map((buttons) => Number(buttons.find((button) => button.getAttribute("aria-pressed") === "true").dataset.level)), total = best * weights.reduce((sum, weight) => sum + weight, 0);
    const results = scores.map((points, i) => ({ i, share: total ? Math.round(100 * points.reduce((sum, point, j) => sum + point * weights[j], 0) / total) : 0 })).sort((a, b) => b.share - a.share || a.i - b.i);
    const winners = results.filter((result) => total && result.share === results[0].share), mark = winners.length > 1 ? board.dataset.tied : board.dataset.best;
    results.forEach(({ i, share }, place) => {
      const row = rows[i], won = winners.some((winner) => winner.i === i);
      row.style.setProperty("--place", place);
      row.style.setProperty("--share", `${share}%`);
      row.classList.toggle("won", won);
      row.querySelector("em").textContent = won ? mark : "";
      row.querySelector("output").textContent = `${share}%`;
    });
    byId("winner").classList.toggle("empty", !total);
    byId("winner").textContent = total ? `${mark}: ${winners.map((winner) => rows[winner.i].querySelector(".name").textContent).join(", ")}` : texts.none;
  }
  for (const buttons of pains) for (const button of buttons) button.addEventListener("click", () => { buttons.forEach((other) => other.setAttribute("aria-pressed", other === button)); rank(); });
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
