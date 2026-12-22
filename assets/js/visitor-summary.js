(async () => {
  const summary = document.getElementById("site-traffic");
  if (!summary?.dataset.summaryUrl) return;

  async function readJson(url) {
    const response = await fetch(url, { credentials: "omit" });
    if (!response.ok) throw new Error("Traffic data unavailable");
    return response.json();
  }

  async function renderMap(panel, entries) {
    const shapeData = await readJson(panel.dataset.visitMap);
    const regions = new Intl.DisplayNames(["en"], { type: "region" });
    const counts = new Map(entries
      .filter(({ code, visits }) => /^[A-Z]{2}$/.test(code) && Number.isSafeInteger(visits) && visits > 0)
      .map(({ code, visits }) => [code, visits]));
    const svg = panel.querySelector("svg");
    const list = panel.querySelector("ul");
    const maxVisits = Math.max(1, ...counts.values());
    const namespace = "http://www.w3.org/2000/svg";

    svg.setAttribute("viewBox", shapeData.viewBox);
    for (const { code, path } of shapeData.countries) {
      const shape = document.createElementNS(namespace, "path");
      const visits = counts.get(code) || 0;
      shape.setAttribute("d", path);
      shape.setAttribute("fill", visits ? `hsl(184, 44%, ${70 - 35 * Math.log1p(visits) / Math.log1p(maxVisits)}%)` : "#e5e9ec");
      shape.setAttribute("stroke", "#fff");
      shape.setAttribute("stroke-width", "0.65");
      if (visits) {
        const title = document.createElementNS(namespace, "title");
        title.textContent = `${regions.of(code)}: ${visits.toLocaleString()} visits`;
        shape.append(title);
      }
      svg.append(shape);
    }

    for (const [code, visits] of [...counts].sort((a, b) => b[1] - a[1])) {
      const item = document.createElement("li");
      item.textContent = `${regions.of(code)} · ${visits.toLocaleString()}`;
      list.append(item);
    }
    if (!counts.size) {
      const item = document.createElement("li");
      item.textContent = "No location data for this period.";
      list.append(item);
    }
    panel.hidden = false;
  }

  try {
    const data = await readJson(summary.dataset.summaryUrl);
    const total = summary.querySelector("[data-visit-total]");
    if (total && Number.isSafeInteger(data.total_visits) && data.total_visits >= 0) {
      total.querySelector("strong").textContent = data.total_visits.toLocaleString();
      total.hidden = false;
      summary.hidden = false;
    }
    const map = summary.querySelector("[data-visit-map]");
    if (map && Array.isArray(data.countries)) {
      await renderMap(map, data.countries);
      if (/^\d{4}-\d{2}-\d{2}$/.test(data.countries_through)) {
        map.querySelector(".visitor-summary__period").textContent = `30 days through ${data.countries_through} (UTC)`;
      }
      summary.hidden = false;
    }
  } catch {
    // Keep the widget hidden when no public snapshot is available.
  }
})();
