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
  if (byId("rank")) {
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
  }

  for (const button of all("[data-copy]")) {
    const label = button.textContent;
    button.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(button.dataset.copy); button.textContent = button.dataset.done; setTimeout(() => { button.textContent = label; }, 1500); }
      catch { getSelection().selectAllChildren(button.previousElementSibling); button.textContent = button.dataset.failed; }
    });
  }

  // The viewer opens pictures and live prototypes over the page. Closing it returns to the same place.
  const viewer = byId("viewer"), slot = viewer.querySelector(".viewer-slot"), caption = viewer.querySelector("p"), tab = viewer.querySelector("a"), turns = all(".turn", viewer);
  let shown = [], at = 0;
  function show(link) {
    const isLive = "live" in link.dataset, element = document.createElement(isLive ? "iframe" : "img");
    element.src = tab.href = link.href;
    caption.textContent = link.dataset.caption;
    element[isLive ? "title" : "alt"] = isLive ? link.dataset.caption : link.querySelector("img").alt;
    // Inside a prototype, the keyboard belongs to its page, so Escape is heard there too. A dialog of the prototype closes first.
    if (isLive) element.addEventListener("load", () => { try { element.contentDocument.addEventListener("keydown", (event) => { if (event.key === "Escape" && !element.contentDocument.querySelector("dialog[open],[role=dialog]:not([hidden])")) viewer.close(); }, true); } catch { /* opened from the disk: the button still closes it */ } });
    viewer.classList.toggle("live", isLive);
    slot.replaceChildren(element);
    for (const turn of turns) turn.hidden = shown.length < 2;
  }
  const turn = (step) => { if (shown.length > 1) { at = (at + step + shown.length) % shown.length; show(shown[at]); } };
  for (const link of all("[data-view],[data-live]")) link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    shown = link.dataset.view ? all(`[data-view="${link.dataset.view}"]`) : [link];
    at = shown.indexOf(link);
    show(link);
    viewer.showModal();
  });
  for (const button of turns) button.addEventListener("click", () => turn(Number(button.dataset.turn)));
  viewer.addEventListener("keydown", (event) => { if (event.key === "ArrowRight") turn(1); if (event.key === "ArrowLeft") turn(-1); });
  viewer.addEventListener("click", (event) => { if (event.target === viewer || event.target === slot || event.target.closest("[data-close]")) viewer.close(); });
  viewer.addEventListener("close", () => slot.replaceChildren());

  // A drawing plays when it appears, and again when the pointer enters it. It stops by itself in less than five seconds.
  const eye = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) play(entry.target); }), { threshold: 0.35 });
  const scenes = new Map(all(".spot,.stage,.demo,.moves").map((scene) => [scene, scene.getAnimations({ subtree: true })]).filter(([, moves]) => moves.length));
  const play = (scene) => scenes.get(scene).forEach((move) => { move.currentTime = 0; move.play(); });
  for (const [scene, moves] of scenes) {
    moves.forEach((move) => { move.currentTime = 0; move.pause(); });
    scene.addEventListener("pointerenter", () => { if (scenes.get(scene).every((move) => move.playState !== "running")) play(scene); });
    eye.observe(scene);
  }

  const languages = document.querySelector(".languages");
  addEventListener("click", (event) => { if (!languages.contains(event.target)) languages.open = false; });
  languages.addEventListener("keydown", (event) => { if (event.key === "Escape" && languages.open) { languages.open = false; languages.querySelector("summary").focus(); } });
}
