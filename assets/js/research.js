(() => {
  const el = (id) => document.getElementById(id);
  const pressed = (button, value) => button.setAttribute("aria-pressed", String(value));
  function slider(id, render) {
    const input = el(id);
    const update = () => render(input.valueAsNumber);
    input.addEventListener("input", update);
    update();
  }

  // Illustrative pairs, not estimates from the clinical datasets.
  const features = ["Weight", "BMI", "Systolic BP", "Diastolic BP", "Glucose", "HbA1c"];
  const symbols = ["●", "◆", "▲"];
  function groupFeatures(mixed) {
    const groups = mixed
      ? [
          [0, 2, 4],
          [1, 3, 5],
        ]
      : [
          [0, 1, 2],
          [3, 4, 5],
        ];

    pressed(el("similar"), !mixed);
    pressed(el("dissimilar"), mixed);
    let svg = "";
    groups.forEach((indices, g) => {
      const cy = 62 + g * 126;
      svg += '<rect x="187" y="' + (cy - 52) + '" width="107" height="104" rx="6" fill="none" stroke="var(--muted)"/>';
      indices.forEach((i, k) => {
        const y = 25 + i * 40,
          target = cy + (k - 1) * 31,
          pair = Math.floor(i / 2);
        const color = ["var(--accent)", "var(--contrast)", "var(--muted)"][pair];
        svg +=
          '<text x="4" y="' +
          (y + 5) +
          '" fill="' +
          color +
          '">' +
          symbols[pair] +
          "</text>" +
          '<text x="24" y="' +
          (y + 5) +
          '">' +
          features[i] +
          "</text>" +
          '<path d="M111 ' +
          y +
          " C148 " +
          y +
          " 148 " +
          target +
          " 187 " +
          target +
          '" stroke="' +
          color +
          '" stroke-width="2" fill="none"/>' +
          '<text x="195" y="' +
          (target + 5) +
          '" fill="' +
          color +
          '">' +
          symbols[pair] +
          "</text>" +
          '<text x="212" y="' +
          (target + 5) +
          '">' +
          features[i] +
          "</text>";
      });
      svg +=
        '<path d="M295 ' +
        cy +
        'h16m-5 -5 5 5-5 5" stroke="currentColor" fill="none"/>' +
        '<text x="356" y="' +
        (cy - 4) +
        '" text-anchor="middle">Summary</text>' +
        '<text x="356" y="' +
        (cy + 15) +
        '" text-anchor="middle">' +
        (g + 1) +
        "</text>";
    });
    el("grouping").innerHTML = svg;
    el("group-note").textContent = mixed
      ? "All three related pairs are split. Each summary now draws on body size, blood pressure and blood sugar."
      : "Two related pairs stay together. Weight and BMI feed the first summary, while glucose and HbA1c feed the second.";
  }
  el("similar").onclick = () => groupFeatures(false);
  el("dissimilar").onclick = () => groupFeatures(true);
  groupFeatures(true);

  // Source PDF panels (e) and (a), keeping each original axis scale.
  const plots = {
    swarm: [
      "Which variables contribute across patients?",
      "Each row is a variable. Each dot is one patient’s contribution for that variable. Dots near zero mean little influence on that prediction. Red indicates a high variable value and blue a low one.",
      "In the ungrouped model, many rows form tight clusters at zero. After grouping, more rows spread out. The ranking changes too, so compare the names as well as the shapes.",
      "DIGITAL HEALTH · Figure 3 · Chronic kidney disease · Logistic regression",
      "SHAP beeswarm",
    ],
    range: [
      "How many variables barely contribute?",
      "Each red dot now represents a variable. Its position shows the range between its 5th and 95th percentile SHAP values across patients. A dot near zero means that variable’s contribution changes very little.",
      "Before grouping, a few variables have large ranges while most sit near zero. After grouping, the middle half of the ranges spans a wider interval. Look at the axis values as well as the box widths.",
      "DIGITAL HEALTH · Figure 4 · Diabetes · Multilayer perceptron",
      "Distribution of variable SHAP ranges",
    ],
    waterfall: [
      "How does one prediction take shape?",
      "Read each waterfall from the baseline at the bottom to the model output at the top. Red steps raise the output and blue steps lower it. The printed numbers give the size of each contribution.",
      "In the ungrouped example, the three largest steps are −0.17, +0.14 and −0.13. In the grouped example they are −0.06, −0.03 and −0.03. Several smaller contributions now shape the prediction.",
      "IJMI · Figure 3 · Heart disease · Random forest",
      "SHAP waterfall",
    ],
    bias: [
      "Do the groups differ in both predictions and explanations?",
      "Each dot represents a patient. The horizontal axis shows the SHAP value for sex. The vertical axis shows the prediction relative to the patient’s group mean. Colours distinguish the two groups.",
      "The two groups overlap more after grouping. Separability falls from 0.9651 to 0.0065, but average distance from the origin changes much less, from 0.2180 to 0.2016. The groups can look more alike while individual predictions still vary widely.",
      "IJMI · Figure 4 · Obesity · Support vector machine",
      "Bias quadrant",
    ],
  };
  const plotButtons = document.querySelectorAll("[data-plot]");
  function showPlot(key) {
    const [title, guide, finding, source, description] = plots[key];
    plotButtons.forEach((b) => pressed(b, b.dataset.plot === key));
    el("plot-title").textContent = title;
    el("plot-guide").textContent = guide;
    for (const kind of ["raw", "grouped"]) {
      const img = el(kind + "-plot");
      img.alt = description + " with " + (kind === "raw" ? "ungrouped inputs" : "bicriterion grouping");
      img.src = el("study-plots").dataset.path + key + "-" + kind + ".png";
      el(kind + "-link").href = img.src;
    }
    el("plot-source").textContent = source + ". Axes may differ. Select a plot to enlarge it.";
    el("audit").textContent = finding;
  }
  plotButtons.forEach((b) => (b.onclick = () => showPlot(b.dataset.plot)));
  showPlot("swarm");

  // Map distance is a proxy for dissimilarity in this illustrative example.
  const points = [
    [108, 99, "Alex"],
    [145, 102, "Sam"],
    [73, 74, "Ari"],
    [111, 56, "Jo"],
    [59, 126, "Bo"],
    [97, 144, "Kim"],
    [146, 153, "Kai"],
    [176, 62, "Eli"],
    [194, 117, "Ali"],
    [44, 190, "Max"],
    [220, 32, "Lou"],
    [236, 155, "Ren"],
    [275, 135, "Ana"],
    [318, 149, "Leo"],
    [267, 186, "Mia"],
    [314, 201, "Jin"],
    [361, 182, "Ray"],
    [196, 201, "Zoe"],
    [361, 34, "Noa"],
  ].map(([x, y, name], i) => ({ x, y, name, invited: i % 3 !== 0 }));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let selected = 0;
  const nodes = points.map((p, i) => {
    const button = document.createElement("button");
    button.style.left = p.x / 4 + "%";
    button.style.top = (p.y * 100) / 235 + "%";
    button.title = p.name + (p.invited ? " · Invited" : " · No invitation");
    button.setAttribute("aria-label", button.title);
    button.toggleAttribute("data-no", !p.invited);
    button.addEventListener("click", () => {
      selected = i;
      drawMap(el("radius").valueAsNumber);
    });
    el("map").appendChild(button);
    return button;
  });
  const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const reliability = (xs) => {
    const mean = avg(xs);
    return Math.max(0, 1 - 2 * Math.sqrt(avg(xs.map((v) => (v - mean) ** 2))));
  };
  const weighted = (rows, value, weight) => avg(rows.map((r) => value(r) * weight(r))) / avg(rows.map(weight));
  function gaussian(distances) {
    const sorted = [...distances].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const h = Math.max(1e-10, (sorted[mid] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2);
    return distances.map((d) => Math.exp(-0.5 * (d / h) ** 2));
  }
  const metrics = [
    dist,
    (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y),
    (a, b) => 1 - (a.x * b.x + a.y * b.y) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y)),
  ];
  function neighbourhood(p, k) {
    const nearest = points
      .filter((q) => q !== p)
      .sort((a, b) => dist(p, a) - dist(p, b))
      .slice(0, k);
    const weights = metrics.map((metric) => gaussian(nearest.map((q) => metric(p, q))));
    const w = weights[0];
    const effective = (k * avg(w) ** 2) / avg(w.map((v) => v * v));
    const pairs = nearest.map((q, i) => {
      const scores = weights.map((ws) => ws[i]);
      return { p, q, scores, sim: avg(scores), r: reliability(scores) };
    });
    return { pairs, effective, c: (effective / k) * avg(w) };
  }
  const fmt = (v) => v.toFixed(3);
  function bars(id, labels, values) {
    el(id).innerHTML = values
      .map((v, i) => `<div class="rs-row"><span>${labels[i]}</span><div><i style="width:${v * 100}%"></i></div><b>${fmt(v)}</b></div>`)
      .join("");
  }
  let varied = true;
  function drawMap(k) {
    const all = points.map((p) => neighbourhood(p, k));
    const { pairs, effective, c } = all[selected];
    const p = points[selected];
    nodes.forEach((node, i) => pressed(node, i === selected));
    el("radius-val").textContent = k;
    const radius = dist(p, pairs[k - 1].q);
    el("reach").textContent = "Radius for " + p.name + " · " + radius.toFixed(1) + " map units";
    el("links").innerHTML =
      `<circle cx="${p.x}" cy="${p.y}" r="${radius}" fill="var(--accent)" fill-opacity=".09" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="5 4"/>` +
      pairs
        .map(
          ({ q, scores }, i) =>
            `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="${i === k - 1 ? "var(--accent)" : "currentColor"}" stroke-width="${
              0.5 + 4 * scores[0]
            }" opacity="${i === k - 1 ? 1 : 0.55}"/>`
        )
        .join("");
    el("evidence").textContent =
      p.name +
      " has " +
      k +
      " neighbours. Weighting by distance gives the equivalent of " +
      effective.toFixed(1) +
      " equally weighted neighbours. Local coverage is " +
      fmt(c) +
      ".";
    el("pair-label").textContent = "Compare " + p.name + " with";
    const select = el("pair");
    const previous = select.value;
    select.innerHTML = pairs.map(({ q }) => `<option>${q.name}</option>`).join("");
    if (pairs.some(({ q }) => q.name === previous)) select.value = previous;
    function showPair() {
      const pair = pairs[select.selectedIndex];
      bars("similarities", ["Euclidean", "Manhattan", "Cosine"], pair.scores);
      el("agreement").textContent =
        "Pair agreement is " +
        fmt(pair.r) +
        ". The three similarities range from " +
        fmt(Math.min(...pair.scores)) +
        " to " +
        fmt(Math.max(...pair.scores)) +
        ". A wider spread lowers agreement.";
    }
    select.onchange = showPair;
    showPair();
    const rows = all.flatMap((a) => a.pairs);
    const C = avg(all.map((a) => a.c));
    const D = weighted(
      rows,
      (r) => r.r,
      (r) => r.sim
    );
    // Fixed simulated probabilities separate model variation from changes in the neighbourhood.
    const base = (q) => (q === points[0] ? 0.48 : q === points[1] ? 0.52 : q.invited ? 0.64 : 0.36);
    const models = varied
      ? [base, (q) => (q.invited ? 0.96 : 0.04), (q) => 0.45 + (0.1 * q.x) / 400]
      : [base, (q) => 0.02 + 0.96 * base(q), (q) => 1.04 * base(q) - 0.02];
    const scores = models.map(
      (model) =>
        1 -
        weighted(
          rows,
          (r) => Math.abs(model(r.p) - model(r.q)),
          (r) => r.sim * r.r
        )
    );
    const F = avg(scores),
      M = reliability(scores);
    pressed(el("steady"), !varied);
    pressed(el("vary"), varied);
    bars("model-bars", ["Model 1", "Model 2", "Model 3"], scores);
    el("stability").textContent =
      "Mean fairness F = " +
      fmt(F) +
      ". Model stability M = " +
      fmt(M) +
      ". " +
      (varied ? "The fairness conclusion depends on the model." : "The three models give similar fairness scores.");
    el("scores").innerHTML = Object.entries({
      "C · Coverage": C,
      "D · Distance Agreement": D,
      "F · Fairness": F,
      "M · Model Stability": M,
      "V · Validation": C * D * F * M,
    })
      .map(([name, v]) => `<div>${name}<b>${fmt(v)}</b></div>`)
      .join("");
  }
  for (const id of ["steady", "vary"])
    el(id).onclick = () => {
      varied = id === "vary";
      drawMap(el("radius").valueAsNumber);
    };
  slider("radius", drawMap);
  el("dense").onclick = () => nodes[0].click();
  el("isolated").onclick = () => nodes[nodes.length - 1].click();

  // Same marginal distributions, different pairing across runs.
  const alex = [80, 35, 65, 20, 75, 40, 60, 25];

  const x = (i) => 44 + i * 47,
    y = (v) => 186 - v * 1.65;
  let aligned = false,
    count = 8,
    means = false,
    timer;
  function drawRuns() {
    const sam = alex.map((v) => (aligned ? v : 100 - v));
    const gap = avg(alex.slice(0, count).map((v, i) => Math.abs(v - sam[i])));
    const last = count - 1;
    let svg = [0, 25, 50, 75, 100]
      .map((v) => '<text x="0" y="' + (y(v) + 4) + '">' + v + '%</text><path d="M40 ' + y(v) + 'H387" stroke="currentColor" opacity=".15"/>')
      .join("");
    for (let i = 0; i < 8; i++) svg += '<text x="' + x(i) + '" y="213" text-anchor="middle">' + (i + 1) + "</text>";
    for (const [j, values] of [alex, sam].entries()) {
      const colour = j ? "var(--accent)" : "var(--contrast)";
      const coords = values.slice(0, count).map((v, i) => [x(i), y(means ? avg(values) : v)]);
      svg +=
        '<polyline points="' +
        coords.join(" ") +
        '" stroke="' +
        colour +
        '" stroke-width="' +
        (j ? 2 : 4) +
        '" fill="none" ' +
        (j ? 'stroke-dasharray="6 5"' : "") +
        "/>";
      coords.forEach(([cx, cy], i) => {
        svg +=
          '<g transform="translate(' +
          cx +
          " " +
          cy +
          ')" fill="' +
          colour +
          '"><g class="' +
          (i === last ? "fresh" : "") +
          '">' +
          (j ? '<path d="M0 -5L5 0 0 5 -5 0Z" stroke="var(--paper)"/>' : '<circle r="8"/>') +
          "</g></g>";
      });
    }
    el("runs").innerHTML = svg;
    el("legend").innerHTML = "● Alex " + (means ? avg(alex) : alex[last]) + "% &nbsp; <span>◆ Sam " + (means ? avg(sam) : sam[last]) + "%</span>";
    el("result").textContent =
      (means ? "Both average 50%. " : "Run " + count + " of 8. ") +
      "Average absolute gap " +
      (count === 8 ? "across all runs" : "so far") +
      " = " +
      Number(gap.toFixed(1)) +
      " percentage points.";
    pressed(el("together"), aligned);
    pressed(el("apart"), !aligned);
    el("mean").textContent = means ? "Show runs" : "Show means";
    el("play").textContent = timer ? "Ⅱ Pause" : count === 8 ? "▶ Replay" : "▶ Play";
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  for (const mode of ["apart", "together"])
    el(mode).onclick = () => {
      stop();
      aligned = mode === "together";
      count = 8;
      means = false;
      drawRuns();
    };
  el("mean").onclick = () => {
    stop();
    means = !means;
    count = 8;
    drawRuns();
  };
  el("step").onclick = () => {
    stop();
    means = false;
    count = (count % 8) + 1;
    drawRuns();
  };
  el("play").onclick = () => {
    if (timer) stop();
    else {
      means = false;
      count = (count % 8) + 1;
      if (count < 8)
        timer = setInterval(() => {
          count++;
          if (count === 8) stop();
          drawRuns();
        }, 850);
    }
    drawRuns();
  };
  drawRuns();
})();
