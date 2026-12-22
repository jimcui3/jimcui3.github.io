(() => {
  const items = Array.from(document.querySelectorAll("#news-list > ol > li"));
  const controls = document.getElementById("news-controls");
  const button = controls?.querySelector("button");
  const batchSize = 10;
  let shown = 5;

  if (!button || items.length <= shown) return;

  function updateControls() {
    const nextCount = Math.min(batchSize, items.length - shown);
    controls.hidden = nextCount === 0;
    if (nextCount) button.textContent = `Show ${nextCount} more`;
  }

  items.slice(shown).forEach((item) => { item.hidden = true; });
  button.addEventListener("click", () => {
    const batch = items.slice(shown, shown + batchSize);
    if (!batch.length) return;

    batch.forEach((item) => { item.hidden = false; });
    shown += batch.length;
    batch[0].tabIndex = -1;
    batch[0].focus();
    updateControls();
  });

  updateControls();
})();
