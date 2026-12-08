/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Website
 *  Finite Element Simulation in JavaScript
 *  https://feascript.com
 *  CC BY 4.0 License © 2023–2026 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

// Home page behaviour
(function () {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ─────────────────────────────────────────────────────────────
     NAVIGATION & THEME
     ───────────────────────────────────────────────────────────── */

  // Theme toggle (preference stored locally)
  const themeButton = document.getElementById("theme-toggle");
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("feascript-theme", next);
      } catch (e) {}
    });
  }

  // Tutorial figures: replace each SVG image of the FEAScript figure style (root class "fig") with the SVG itself,
  // so that its colors follow the theme variables. The same code is in src/clientModules/inlineFigures.js of
  // FEAScript-documentation.
  document.querySelectorAll('.doc .center-image img[src$=".svg"]').forEach((image) => {
    fetch(image.getAttribute("src"))
      .then((response) => (response.ok ? response.text() : ""))
      .then((content) => {
        if (!/<svg[^>]*class="fig"/.test(content) || !image.isConnected) return;
        const svg = new DOMParser().parseFromString(content, "image/svg+xml").documentElement;
        if (svg.nodeName !== "svg") return;
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", image.getAttribute("alt") || "");
        svg.removeAttribute("height");
        if (image.getAttribute("width")) svg.setAttribute("width", image.getAttribute("width"));
        image.replaceWith(document.importNode(svg, true));
      })
      .catch(() => {});
  });

  // Mobile navigation
  const burger = document.getElementById("nav-burger");
  const mobileNav = document.getElementById("mobile-nav");
  if (burger && mobileNav) {
    burger.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }),
    );
  }

  /* ─────────────────────────────────────────────────────────────
     PAGE CONTENT
     ───────────────────────────────────────────────────────────── */

  // Reveal on scroll
  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("in"));
  }

  // Show the current section title in the sticky bar of document pages
  const docBar = document.querySelector("[data-doc-bar]");
  const docHeadings = [...document.querySelectorAll('.doc h2, .doc [role="heading"][aria-level="2"]')];
  if (docBar && docHeadings.length) {
    const initialTitle = docBar.textContent;
    const updateDocBar = () => {
      const limit = docBar.closest(".eyebrow").getBoundingClientRect().bottom + 8;
      let current = initialTitle;
      for (const heading of docHeadings) {
        if (heading.getBoundingClientRect().top > limit) break;
        current = heading.textContent.trim();
      }
      if (docBar.textContent !== current) docBar.textContent = current;
      const bar = docBar.closest(".eyebrow");
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty("--read", max > 0 ? Math.min(1, window.scrollY / max).toFixed(3) : 0);
    };
    window.addEventListener("scroll", updateDocBar, { passive: true });
    updateDocBar();
  }

  // Copy text to the clipboard on click, then show "Copied" on the button for 2 s
  // getText may return a promise (a file still to fetch): the clipboard is then given the promise itself, which
  // Safari needs to accept a copy that finishes after the click
  const writeClipboard = (text) => {
    if (typeof text === "string") return navigator.clipboard.writeText(text);
    if (window.ClipboardItem) {
      const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
      return navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
    }
    return text.then((value) => navigator.clipboard.writeText(value));
  };
  const copyOnClick = (button, getText) => {
    const label = button.querySelector("span");
    const idle = label.textContent;
    button.addEventListener("click", () => {
      writeClipboard(getText()).then(() => {
        button.classList.add("copied");
        label.textContent = "Copied";
        setTimeout(() => {
          button.classList.remove("copied");
          label.textContent = idle;
        }, 2000);
      });
    });
  };
  const copyIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>' +
    '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';

  // Copy buttons that carry their text in data-copy
  document.querySelectorAll("[data-copy]:not([data-copy-file])").forEach((button) => {
    copyOnClick(button, () => button.dataset.copy);
  });

  // Copy buttons that copy a whole file, named in data-copy-file (llms.txt); if it cannot be fetched they copy
  // data-copy, its address
  document.querySelectorAll("[data-copy-file]").forEach((button) => {
    copyOnClick(button, () =>
      fetch(button.dataset.copyFile)
        .then((response) => (response.ok ? response.text() : Promise.reject(new Error(response.status))))
        .catch(() => button.dataset.copy),
    );
  });

  // Copy buttons that copy the text of another element, named in data-copy-target
  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    const target = document.getElementById(button.dataset.copyTarget);
    if (target) copyOnClick(button, () => target.innerText.trim());
  });

  // Tutorial code blocks without a bar get one with the language and a Copy button;
  // data-no-copy leaves a block (an excerpt that does not run alone) as it is
  document.querySelectorAll(".doc pre.prettyprint").forEach((pre) => {
    if (pre.closest(".code-block") || pre.hasAttribute("data-no-copy")) return;
    const block = document.createElement("div");
    block.className = "code-block";
    const lang = pre.dataset.lang || (pre.textContent.trim().startsWith("<") ? "HTML" : "JavaScript");
    block.innerHTML =
      '<div class="code-bar label"><span class="file"></span><div class="code-actions">' +
      `<button class="code-btn" type="button" title="Copy code">${copyIcon}<span>Copy</span></button>` +
      "</div></div>";
    block.querySelector(".file").textContent = lang;
    pre.replaceWith(block);
    block.appendChild(pre);
    copyOnClick(block.querySelector(".code-btn"), () => pre.innerText.trim());
  });

  // Copy the quick-start code
  const copyButton = document.getElementById("copy-qs-btn");
  const codeBlock = document.getElementById("quickstart-code");
  const nodeBlock = document.getElementById("node-code");

  // Syntax highlighting (HTML + JavaScript) for the quick-start and tutorial code blocks;
  // copying still uses the plain text
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const wrap = (cls, s) => `<span class="tok-${cls}">${esc(s)}</span>`;
  const highlightTag = (tag) => {
    const m = tag.match(/^(<\/?)([^\s>/]+)([\s\S]*?)(\/?>)$/);
    if (!m) return wrap("tag", tag);
    const attrs = m[3].replace(/([\w:-]+)(=)?("[^"]*")?|(\s+)/g, (_, name, eq, val, space) =>
      space ? space : wrap("attr", name) + (eq ? esc(eq) : "") + (val ? wrap("str", val) : ""),
    );
    return wrap("tag", m[1] + m[2]) + attrs + wrap("tag", m[4]);
  };
  const tokens =
    /(<!--[\s\S]*?-->|\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(<\/?[A-Za-z!][^>]*>)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|export|from|const|let|var|async|await|new|return|function|if|else|for|while|of|true|false|null|undefined)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)(?=\()/g;
  const highlight = (block) => {
    let out = "";
    let last = 0;
    const source = block.textContent;
    for (const m of source.matchAll(tokens)) {
      out += esc(source.slice(last, m.index));
      if (m[1]) out += wrap("comment", m[1]);
      else if (m[2]) out += highlightTag(m[2]);
      else if (m[3]) out += wrap("str", m[3]);
      else if (m[4]) out += wrap("kw", m[4]);
      else if (m[5]) out += wrap("num", m[5]);
      else out += wrap("fn", m[6]);
      last = m.index + m[0].length;
    }
    block.innerHTML = out + esc(source.slice(last));
  };
  if (codeBlock) highlight(codeBlock);
  if (nodeBlock) highlight(nodeBlock);

  // The tabs of the quick-start window: arrow keys move between them, as in any tab list
  const tabs = [...document.querySelectorAll(".qs-tab")];
  const selectTab = (tab, focus) => {
    tabs.forEach((other) => {
      const selected = other === tab;
      other.setAttribute("aria-selected", String(selected));
      other.tabIndex = selected ? 0 : -1;
      document.getElementById(other.getAttribute("aria-controls")).hidden = !selected;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step) selectTab(tabs[(i + step + tabs.length) % tabs.length], true);
      else if (event.key === "Home") selectTab(tabs[0], true);
      else if (event.key === "End") selectTab(tabs[tabs.length - 1], true);
      else return;
      event.preventDefault();
    });
  });
  document.querySelectorAll(".doc pre.prettyprint").forEach(highlight);

  /* ─────────────────────────────────────────────────────────────
     LIVE QUICK-START RESULT
     ───────────────────────────────────────────────────────────── */

  // Solve the quick-start example in the page, and keep its code in step with the sliders and the hole
  const live = document.getElementById("qs-panel-live");
  if (live && codeBlock) {
    const stage = live.querySelector(".qs-stage");
    const plotDiv = document.getElementById("qs-plot");
    const handle = document.getElementById("qs-hole");
    const status = document.getElementById("qs-status");
    const hkSteps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50]; // h/k spans orders of magnitude
    const inputs = {
      temp: document.getElementById("qs-temp"),
      hk: document.getElementById("qs-hk"),
      ext: document.getElementById("qs-ext"),
      r: document.getElementById("qs-r"),
    };
    const outputs = {
      temp: document.getElementById("qs-temp-out"),
      hk: document.getElementById("qs-hk-out"),
      ext: document.getElementById("qs-ext-out"),
      r: document.getElementById("qs-r-out"),
    };
    const meshButton = document.getElementById("qs-mesh");
    const contoursButton = document.getElementById("qs-contours");
    const hole = { x: 2, y: 1, r: Number(inputs.r.value) }; // Where the hole is now: it moves with the pointer
    const WALL = 0.1; // The least fin left around the hole, in m
    // The code of the Browser and Node.js tabs, as written in the page: the values are written into it at each change
    const codeBlocks = [codeBlock, nodeBlock].filter(Boolean).map((block) => ({ block, base: block.textContent }));
    let worker = null; // Meshes, solves and samples the example off the main thread (qs-worker.js)
    let version = "";
    let grid = null; // The plot grid of the worker: the fin size and the number of points along x and y
    let solution = null; // The latest result from the worker: field, mesh edges and the values it was solved for
    const sent = []; // The values of each solve sent to the worker, in order, so the labels match the field they sit on
    let showMesh = false;
    let showContours = true;
    let busy = false;
    let pending = false;
    let moving = false; // A slider or the hole is moving: draw a coarser field, which Plotly draws in about half the time
    let settleTimer;

    // Every second grid line, and the last one, so the field still reaches the edges
    const everySecond = (list) => list.filter((_, i) => i % 2 === 0 || i === list.length - 1);

    const keepHoleInside = () => {
      if (!grid) return;
      hole.x = Math.min(Math.max(hole.x, hole.r + WALL), grid.W - hole.r - WALL);
      hole.y = Math.min(Math.max(hole.y, hole.r + WALL), grid.H - hole.r - WALL);
    };

    const round = (value) => Math.round(value * 100) / 100;
    const values = () => ({
      temp: Number(inputs.temp.value),
      hk: hkSteps[Number(inputs.hk.value)],
      ext: Number(inputs.ext.value),
      hole: { x: round(hole.x), y: round(hole.y), r: Number(inputs.r.value) },
    });

    const holeLine = /const hole = \{ x: [-\d.]+, y: [-\d.]+, r: [-\d.]+ \}/;

    // Write the values into the code of both tabs, keeping the comments of the boundary conditions aligned
    const updateCode = ({ temp, hk, ext, hole: { x, y, r } }) => {
      codeBlocks.forEach(({ block, base }) => {
        const lines = base.split("\n").map((line) => {
          if (holeLine.test(line)) return line.replace(holeLine, `const hole = { x: ${x}, y: ${y}, r: ${r} }`);
          if (!line.includes("addBoundaryCondition")) return line;
          const comment = line.indexOf("//");
          const code = (comment < 0 ? line : line.slice(0, comment))
            .trimEnd()
            .replace(/temperature: [-\d.]+/, `temperature: ${temp}`)
            .replace(/h: [-\d.]+, ambientTemperature: [-\d.]+/, `h: ${hk}, ambientTemperature: ${ext}`);
          return comment < 0 ? code : code.padEnd(comment - 1) + " " + line.slice(comment);
        });
        block.textContent = lines.join("\n");
        highlight(block);
        markValues(block);
      });
    };

    // Mark the numbers the sliders and the hole set, and scroll the code to them
    const markValues = (codeBlock) => {
      const text = codeBlock.textContent;
      const starts = new Set();
      const mark = (pattern, group) => {
        for (const found of text.matchAll(pattern)) {
          const offset = found.index + found[0].indexOf(found[group]);
          for (const number of found[group].matchAll(/-?\d+(?:\.\d+)?/g)) starts.add(offset + number.index);
        }
      };
      mark(/type: "(?:constantTemperature|convection)", ([^}]+)\}/g, 1);
      mark(/const hole = (\{[^}]+\})/g, 1);
      let offset = 0;
      let first = null;
      codeBlock.childNodes.forEach((node) => {
        if (node.nodeType === 1 && node.classList.contains("tok-num") && starts.has(offset)) {
          node.classList.add("tok-live");
          first ??= node;
        }
        offset += node.textContent.length;
      });
      if (!first) return;
      const box = codeBlock.getBoundingClientRect();
      const markRect = first.getBoundingClientRect();
      if (markRect.top < box.top || markRect.bottom > box.bottom) {
        codeBlock.scrollTop += markRect.top - box.top - codeBlock.clientHeight / 3;
      }
    };

    const meshColor = () => getComputedStyle(live).getPropertyValue("--ink-strong").trim();

    const showValues = ({ temp, hk, ext, hole: { r } }) => {
      outputs.temp.textContent = `${temp} °C`;
      outputs.hk.textContent = `${hk} m⁻¹`;
      outputs.ext.textContent = `${ext} °C`;
      outputs.r.textContent = `${r.toFixed(2)} m`;
    };

    // Put the handle over the hole where it is now, in the pixels of the drawn plot
    const placeHandle = () => {
      const full = plotDiv._fullLayout;
      const svg = plotDiv.querySelector(".main-svg");
      if (!full || !svg) return;
      const svgBox = svg.getBoundingClientRect();
      const stageBox = stage.getBoundingClientRect();
      const left = svgBox.left - stageBox.left + full.xaxis._offset;
      const top = svgBox.top - stageBox.top + full.yaxis._offset;
      const size = full.xaxis.l2p(hole.r) - full.xaxis.l2p(0);
      handle.style.left = `${left + full.xaxis.l2p(hole.x)}px`;
      handle.style.top = `${top + full.yaxis.l2p(hole.y)}px`;
      handle.style.width = handle.style.height = `${2 * size}px`;
      handle.classList.toggle("is-small", 2 * size < 76); // Too small for "Drag me"
      handle.hidden = false;
    };

    // Draw the latest result in one go: Plotly draws with fixed colours, so take them from the site tokens, and add
    // the mesh on top when it is shown
    const render = () => {
      if (!solution) return;
      const css = getComputedStyle(live);
      const ink = css.getPropertyValue("--muted").trim();
      const line = css.getPropertyValue("--line").trim();
      const xRange = [0, grid.W];
      const yRange = [0, grid.H];
      const aspect = grid.H / grid.W;
      // Keep the plot no taller than about 24rem, so the sliders stay in view
      const style = getComputedStyle(plotDiv);
      const room = plotDiv.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      // Fixed margins: the colour bar sits in the right one, so its tick labels (60 or 240, two ticks or five) never
      // change the size of the plot. 104 px fits three-digit labels and the title
      const margin = { l: 40, r: 104, t: 10, b: 34, autoexpand: false };
      const sides = margin.l + margin.r;
      const width = Math.round(Math.min(room, 340 / aspect + sides));
      const xMid = grid.W / 2;
      const yMid = grid.H / 2;
      // Name the boundary condition on each side, with the values the sliders set
      const { temp, hk, ext, hole: drawn } = solution.values;
      // Small and see-through, so the labels do not hide the field underneath
      const label = (text, x, y, extra) => ({
        text,
        x,
        y,
        showarrow: false,
        font: { size: width < 480 ? 10 : 11, color: css.getPropertyValue("--ink-strong").trim() },
        bgcolor: css.getPropertyValue("--bg").trim(),
        borderpad: 1,
        opacity: 0.6,
        ...extra,
      });
      // On a phone the sliders below show the values, so the label names the condition only
      const convection = width < 480 ? "Convection" : `Convection, h/k = ${hk} m⁻¹, T<sub>ext</sub> = ${ext} °C`;
      // A preview: fixed to the domain (so the mesh overlay does not pad the axes), with no zoom or pan
      const axis = (range) => ({
        title: { text: "" },
        gridcolor: line,
        zeroline: false,
        range,
        autorange: false,
        fixedrange: true,
      });
      const layout = {
        width,
        height: Math.round((width - sides) * aspect) + margin.t + margin.b,
        margin,
        dragmode: false,
        annotations: [
          label(`T = ${temp} °C`, xMid, yRange[0], { yanchor: "bottom", yshift: 4 }),
          label(`T = ${temp} °C`, xRange[1], yMid, { xanchor: "right", xshift: -4, textangle: -90 }),
          label("Symmetry", xRange[0], yMid, { xanchor: "left", xshift: 4, textangle: -90 }),
          label(convection, xMid, yRange[1], { yanchor: "top", yshift: -4 }),
        ],
        // The exact hole, over the field: the plot grid alone would give it a stepped edge
        shapes: [
          {
            type: "circle",
            xref: "x",
            yref: "y",
            x0: drawn.x - drawn.r,
            x1: drawn.x + drawn.r,
            y0: drawn.y - drawn.r,
            y1: drawn.y + drawn.r,
            fillcolor: css.getPropertyValue("--bg").trim(),
            line: { color: css.getPropertyValue("--line-strong").trim(), width: 1 },
            layer: "above",
          },
        ],
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        font: { family: "Roboto, sans-serif", size: 13, color: ink },
        hoverlabel: { font: { family: "Roboto, sans-serif", size: 13 } },
        xaxis: axis(xRange),
        yaxis: axis(yRange),
      };
      const rows = moving ? everySecond(solution.z).map(everySecond) : solution.z;
      const traces = [
        {
          type: "contour",
          x: moving ? everySecond(grid.x) : grid.x,
          y: moving ? everySecond(grid.y) : grid.y,
          z: rows,
          connectgaps: false,
          hoverongaps: false,
          // Hidden contours have no width: with heatmap coloring Plotly ignores contours.showlines
          line: { smoothing: 0.85, width: showContours ? 0.5 : 0 },
          contours: { coloring: "heatmap", showlabels: false },
          colorbar: { title: { text: "T (°C)", side: "right" }, thickness: 14 },
          name: "Temperature",
        },
      ];
      if (showMesh) {
        traces.push({
          type: "scatter",
          mode: "lines",
          name: "mesh",
          x: solution.meshLines.x,
          y: solution.meshLines.y,
          line: { width: 0.5, color: meshColor() },
          opacity: 0.45,
          hoverinfo: "skip",
          showlegend: false,
        });
      }
      if (!plotDiv.data) plotDiv.textContent = ""; // Clear the loading message before the first plot
      window.Plotly.react(plotDiv, traces, layout, { responsive: true, displayModeBar: false }).then(placeHandle);
    };

    // Send the values to the worker; while it works, keep only the latest values for the next solve
    const solve = () => {
      if (busy) {
        pending = true;
        return;
      }
      busy = true;
      const current = values();
      sent.push(current);
      worker.postMessage({ type: "solve", values: current });
    };

    // Draw the coarse field while something moves, and the full one once it rests
    const settleSoon = () => {
      moving = true;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        moving = false;
        render();
      }, 150);
    };

    // A new value from a slider or the hole: show it, write it into the code, and solve again
    const changed = () => {
      const current = values();
      showValues(current);
      updateCode(current);
      settleSoon();
      solve();
    };

    const onResult = ({ meshTime, solveTime, nodes, z, meshLines }, values) => {
      solution = { z, meshLines, values };
      render();
      const time = meshTime + solveTime;
      status.textContent = `Meshed and solved in ${time < 10 ? time.toFixed(1) : Math.round(time)} ms · ${nodes} nodes · FEAScript ${version}`;
      // Let the browser paint before the next solve
      requestAnimationFrame(() => {
        busy = false;
        if (pending) {
          pending = false;
          solve();
        }
      });
    };

    // Drag the hole: the handle follows the pointer at once, and the field follows as fast as the worker solves
    const toPlot = (event) => {
      const full = plotDiv._fullLayout;
      const svgBox = plotDiv.querySelector(".main-svg").getBoundingClientRect();
      return {
        x: full.xaxis.p2l(event.clientX - svgBox.left - full.xaxis._offset),
        y: full.yaxis.p2l(event.clientY - svgBox.top - full.yaxis._offset),
      };
    };
    let grab = null;
    handle.addEventListener("pointerdown", (event) => {
      if (handle.disabled || !plotDiv._fullLayout) return;
      const point = toPlot(event);
      grab = { dx: hole.x - point.x, dy: hole.y - point.y };
      handle.setPointerCapture(event.pointerId);
      handle.classList.add("is-dragging", "is-moved");
      event.preventDefault();
    });
    handle.addEventListener("pointermove", (event) => {
      if (!grab) return;
      const point = toPlot(event);
      hole.x = point.x + grab.dx;
      hole.y = point.y + grab.dy;
      keepHoleInside();
      placeHandle();
      changed();
    });
    const release = () => {
      grab = null;
      handle.classList.remove("is-dragging");
    };
    handle.addEventListener("pointerup", release);
    handle.addEventListener("pointercancel", release);
    // Or move it with the arrow keys: 0.05 m a step, 0.2 m with Shift
    handle.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 0.2 : 0.05;
      const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
      if (!move) return;
      event.preventDefault();
      hole.x += move[0];
      hole.y += move[1];
      keepHoleInside();
      handle.classList.add("is-moved");
      placeHandle();
      changed();
    });

    const fail = (error) => {
      console.error("Live example:", error);
      worker?.terminate();
      live.classList.add("is-failed");
      handle.hidden = true;
      plotDiv.innerHTML = '<p class="qs-wait">The live result could not be loaded. Run the code on CodePen.</p>';
      status.textContent = "";
    };

    const loadScript = (src) =>
      new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });

    const start = async () => {
      status.textContent = "Loading FEAScript…";
      try {
        await (window.Plotly
          ? null
          : loadScript("https://cdnjs.cloudflare.com/ajax/libs/plotly.js/2.35.3/plotly.min.js"));
        worker = new Worker("qs-worker.js", { type: "module" });
        await new Promise((resolve, reject) => {
          // Before the worker is ready a failure stops the start; after it, it replaces the plot with the message
          let ready = false;
          const failed = (error) => (ready ? fail(error) : reject(error));
          worker.onerror = (event) => failed(new Error(event.message || "Worker error"));
          worker.onmessage = ({ data }) => {
            if (data.type === "ready") {
              ready = true;
              version = data.version;
              const { W, H, NX, NY } = data.grid;
              grid = {
                W,
                H,
                x: Array.from({ length: NX }, (_, i) => (i * W) / (NX - 1)),
                y: Array.from({ length: NY }, (_, j) => (j * H) / (NY - 1)),
              };
              resolve();
            } else if (data.type === "result") onResult(data, sent.shift());
            else failed(new Error(data.message));
          };
          worker.postMessage({ type: "init", coreUrl: "https://core.feascript.com/dist/feascript.esm.js" });
        });
        contoursButton.disabled = false;
        contoursButton.addEventListener("click", () => {
          showContours = !showContours;
          contoursButton.setAttribute("aria-pressed", String(showContours));
          contoursButton.textContent = showContours ? "Hide contours" : "Show contours";
          // Draw the plot anew: Plotly 2.35 throws when react changes the contour lines of an existing plot
          window.Plotly.purge(plotDiv);
          render();
        });
        meshButton.disabled = false;
        meshButton.addEventListener("click", () => {
          showMesh = !showMesh;
          meshButton.setAttribute("aria-pressed", String(showMesh));
          meshButton.textContent = showMesh ? "Hide mesh" : "Show mesh";
          render();
        });
        handle.disabled = false;
        Object.entries(inputs).forEach(([name, input]) => {
          input.disabled = false;
          input.addEventListener("input", () => {
            if (name === "r") {
              hole.r = Number(input.value);
              keepHoleInside();
              placeHandle();
            }
            changed();
          });
        });
        live.closest(".qs-window").classList.add("is-live");
        solve();
      } catch (error) {
        fail(error);
      }
    };

    // Load Plotly and FEAScript only when the example comes near the screen
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            io.disconnect();
            start();
          }
        },
        { rootMargin: "300px" },
      );
      io.observe(live);
    } else {
      start();
    }

    // Follow the theme and the width of the page
    new MutationObserver(render).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", render);
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(render, 150);
    });
  }

  // textContent, not innerText: the code of a tab that is not shown is not rendered
  if (copyButton && codeBlock) copyOnClick(copyButton, () => codeBlock.textContent.trim());
  const copyNode = document.getElementById("copy-node-btn");
  if (copyNode && nodeBlock) copyOnClick(copyNode, () => nodeBlock.textContent.trim());

  // Footer year
  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  // GitHub stars: the nav icon and the star link at the end of tutorials share one request
  const stars = document.querySelectorAll("#github-stars, [data-github-stars]");
  if (stars.length) {
    fetch("https://api.github.com/repos/FEAScript/FEAScript-core")
      .then((r) => r.json())
      .then((d) => {
        if (d && d.stargazers_count) stars.forEach((el) => (el.textContent = `★ ${d.stargazers_count}`));
      })
      .catch((error) => console.error("Error fetching GitHub stars:", error));
  }

  // Screenshot carousels: arrows, dots and arrow keys on top of a native scroll-snap track
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".shots-track");
    const slides = Array.from(track.children);
    if (slides.length < 2) return;

    const arrow = (dir, label, path) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "shots-arrow";
      b.setAttribute("aria-label", label);
      b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
      b.addEventListener("click", () => go(current + dir));
      return b;
    };

    const nav = document.createElement("div");
    nav.className = "shots-nav";
    const dotsBox = document.createElement("div");
    dotsBox.className = "shots-dots";
    const dots = slides.map((slide, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "shots-dot";
      const label = slide.dataset.label || `Screenshot ${i + 1}`;
      d.setAttribute("aria-label", label);
      d.title = label;
      d.addEventListener("click", () => go(i));
      dotsBox.appendChild(d);
      return d;
    });
    nav.append(
      arrow(-1, "Previous screenshot", "m15 18-6-6 6-6"),
      dotsBox,
      arrow(1, "Next screenshot", "m9 18 6-6-6-6"),
    );
    carousel.appendChild(nav);

    let current = 0;
    const mark = (i) => {
      current = i;
      dots.forEach((d, k) => d.setAttribute("aria-current", k === i ? "true" : "false"));
      slides.forEach((s, k) => s.setAttribute("aria-hidden", k === i ? "false" : "true"));
    };
    // Wrap around at both ends
    const go = (i) => {
      const n = (i + slides.length) % slides.length;
      track.scrollTo({ left: n * track.clientWidth, behavior: reducedMotion ? "auto" : "smooth" });
      mark(n);
    };

    // Follow swipes and trackpad scrolling
    let frame = 0;
    track.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== current) mark(i);
      });
    });

    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        go(current + (e.key === "ArrowRight" ? 1 : -1));
      }
    });

    // Keep the current slide in view when the width changes
    window.addEventListener("resize", () => (track.scrollLeft = current * track.clientWidth));

    mark(0);
  });

  /* ─────────────────────────────────────────────────────────────
     HERO MESH ANIMATION
     ───────────────────────────────────────────────────────────── */

  // Hero: animated finite element mesh with a scalar field
  const canvas = document.getElementById("mesh-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const CELL = 56;
  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let nodes = [];
  let running = false;
  let raf = 0;

  // Blue (cold) to gold to crimson (hot)
  const stops = [
    [0, [0, 134, 212]],
    [0.5, [212, 170, 0]],
    [1, [200, 0, 63]],
  ];

  function colour(t) {
    t = Math.min(1, Math.max(0, t));
    const i = t < 0.5 ? 0 : 1;
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    const k = (t - t0) / (t1 - t0);
    return c0.map((v, j) => Math.round(v + (c1[j] - v) * k));
  }

  function build() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(width / CELL) + 1;
    rows = Math.ceil(height / CELL) + 1;
    nodes = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const edge = i === 0 || j === 0 || i === cols - 1 || j === rows - 1;
        const jitter = edge ? 0 : CELL * 0.22;
        nodes.push({
          x: i * CELL + (Math.random() - 0.5) * 2 * jitter,
          y: j * CELL + (Math.random() - 0.5) * 2 * jitter,
        });
      }
    }
  }

  function field(x, y, t) {
    const a = Math.sin(x * 0.006 + t * 0.6) * Math.cos(y * 0.008 - t * 0.4);
    const b = Math.sin((x + y) * 0.004 + t * 0.3);
    return 0.5 + 0.3 * a + 0.2 * b;
  }

  function draw(t) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;
    ctx.strokeStyle = getComputedStyle(root).getPropertyValue("--line-strong").trim() || "rgba(0,0,0,0.3)";

    const tri = (a, b, c) => {
      const v = (field(a.x, a.y, t) + field(b.x, b.y, t) + field(c.x, c.y, t)) / 3;
      const [r, g, bl] = colour(v);
      ctx.fillStyle = `rgba(${r},${g},${bl},0.35)`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const n00 = nodes[j * cols + i];
        const n10 = nodes[j * cols + i + 1];
        const n01 = nodes[(j + 1) * cols + i];
        const n11 = nodes[(j + 1) * cols + i + 1];
        tri(n00, n10, n11);
        tri(n00, n11, n01);
      }
    }
  }

  function loop(ms) {
    draw(ms / 1000);
    if (running) raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || reducedMotion) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  build();
  draw(0);

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      build();
      draw(0);
    }, 150);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      entries[0].isIntersecting ? start() : stop();
    }).observe(canvas);
  } else {
    start();
  }
})();
