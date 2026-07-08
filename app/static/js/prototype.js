(function () {
  const dataUrl = "/static/data/demo-data.json";
  let demoData = null;
  let activeFilter = "all";

  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function initMobileNav() {
    const button = qs("[data-mobile-menu-button]");
    const menu = qs("[data-mobile-menu]");
    if (button && menu) {
      button.addEventListener("click", () => menu.classList.toggle("hidden"));
    }

    const sidebarButton = qs("[data-sidebar-toggle]");
    const sidebar = qs("[data-sidebar]");
    if (sidebarButton && sidebar) {
      sidebarButton.addEventListener("click", () => sidebar.classList.add("open"));
      document.addEventListener("click", (event) => {
        if (!sidebar.classList.contains("open")) return;
        if (sidebar.contains(event.target) || sidebarButton.contains(event.target)) return;
        sidebar.classList.remove("open");
      });
    }
  }

  function initRevealAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });

    qsa(".reveal").forEach((node) => observer.observe(node));
  }

  function initCounters() {
    qsa("[data-counter]").forEach((node) => {
      const target = Number(node.dataset.counter || "0");
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = Math.floor(target * eased).toLocaleString();
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function initCityCanvas() {
    const canvas = qs("#smartCityCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const nodes = Array.from({ length: 56 }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.0015 + Math.random() * 0.004,
      color: index % 3 === 0 ? "#20f6ff" : index % 3 === 1 ? "#a855f7" : "#ff4d8d"
    }));
    let width = 0;
    let height = 0;
    let frame = 0;

    function resize() {
      width = canvas.width = Math.floor(canvas.offsetWidth * window.devicePixelRatio);
      height = canvas.height = Math.floor(canvas.offsetHeight * window.devicePixelRatio);
    }

    function road(y, bend, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4 * window.devicePixelRatio;
      ctx.beginPath();
      ctx.moveTo(-width * 0.1, height * y);
      ctx.bezierCurveTo(width * 0.2, height * (y - bend), width * 0.72, height * (y + bend), width * 1.1, height * (y - bend * 0.4));
      ctx.stroke();
    }

    function draw() {
      frame += 1;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#050816";
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(255,255,255,0.045)";
      ctx.lineWidth = window.devicePixelRatio;
      const grid = 68 * window.devicePixelRatio;
      for (let x = 0; x < width; x += grid) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += grid) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      road(0.28, 0.12, "rgba(32,246,255,0.24)");
      road(0.52, 0.1, "rgba(168,85,247,0.22)");
      road(0.72, 0.08, "rgba(255,77,141,0.18)");

      nodes.forEach((node) => {
        node.x += node.speed;
        if (node.x > 1.05) node.x = -0.05;
        const x = node.x * width;
        const y = (0.22 + node.y * 0.55) * height + Math.sin(frame * 0.025 + node.y * 10) * 18;
        ctx.beginPath();
        ctx.arc(x, y, 2.4 * window.devicePixelRatio, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  function renderMap(element, alerts) {
    if (!element) return;
    element.innerHTML = `
      <div class="route route-a"></div>
      <div class="route route-b"></div>
      <div class="route route-c"></div>
      <div class="route-warning">Route warning active</div>
      ${alerts.map((alert) => `
        <button class="map-marker ${escapeHtml(alert.severity)}" style="left:${alert.x}%;top:${alert.y}%">
          <strong>${escapeHtml(alert.type)} · ${escapeHtml(alert.severity)}</strong>
          <small>${escapeHtml(alert.location)} · ${alert.verified}% verified</small>
        </button>
      `).join("")}
    `;
  }

  function renderDashboard(data) {
    const filtered = data.alerts.filter((alert) => activeFilter === "all" || alert.type === activeFilter);
    renderMap(qs("#dashboardMap"), filtered);
    renderMap(qs("#landingMap"), data.alerts);

    const alertCount = qs("#alertCount");
    if (alertCount) alertCount.textContent = `${filtered.length} active`;

    const nearby = qs("#nearbyAlerts");
    if (nearby) {
      nearby.innerHTML = filtered.map((alert) => `
        <article class="alert-card">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="font-black">${escapeHtml(alert.title)}</h3>
              <p class="mt-1 text-sm text-slate-400">${escapeHtml(alert.description)}</p>
            </div>
            <span class="severity-pill ${escapeHtml(alert.severity)}">${escapeHtml(alert.severity)}</span>
          </div>
          <div class="mt-4 flex items-center justify-between text-xs font-bold text-slate-400">
            <span>${escapeHtml(alert.location)}</span>
            <span>${alert.verified}% verified · ${escapeHtml(alert.time)}</span>
          </div>
        </article>
      `).join("");
    }

    const status = qs("#trafficStatus");
    if (status) {
      status.innerHTML = data.trafficStatus.map((item) => `
        <article class="status-card reveal visible">
          <p class="text-sm font-black uppercase tracking-[0.14em] text-slate-400">${escapeHtml(item.label)}</p>
          <div class="mt-3 flex items-end justify-between">
            <span class="text-4xl font-black ${item.tone === "rose" ? "text-rosepulse" : item.tone === "violet" ? "text-violetx" : "text-cyanx"}">${escapeHtml(item.value)}</span>
            <span class="rounded-full border border-white/10 px-2 py-1 text-xs font-black text-slate-300">${escapeHtml(item.trend)}</span>
          </div>
        </article>
      `).join("");
    }

    const reports = qs("#recentReports");
    if (reports) {
      reports.innerHTML = data.recentReports.map((report) => `
        <article class="report-row">
          <div>
            <h3 class="font-black">${escapeHtml(report.type)} · ${escapeHtml(report.place)}</h3>
            <p class="text-sm text-slate-400">${escapeHtml(report.user)} · ${escapeHtml(report.badge)}</p>
          </div>
          <span class="text-xs font-black text-cyanx">${escapeHtml(report.time)}</span>
        </article>
      `).join("");
    }

    const leaderboard = qs("#leaderboard");
    if (leaderboard) {
      leaderboard.innerHTML = data.leaderboard.map((leader, index) => `
        <article class="leader-row">
          <div class="flex items-center gap-3">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-cyanx/10 text-sm font-black text-cyanx">${index + 1}</span>
            <strong>${escapeHtml(leader.name)}</strong>
          </div>
          <span class="font-black text-cyanx">${leader.points.toLocaleString()}</span>
        </article>
      `).join("");
    }

    const notifications = qs("#notifications");
    if (notifications) {
      notifications.innerHTML = data.notifications.map((text) => `
        <article class="notification-row">
          <span class="notification-glow"></span>
          <p class="text-sm leading-6 text-slate-300">${escapeHtml(text)}</p>
        </article>
      `).join("");
    }
  }

  function initDashboardInteractions() {
    qsa("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        qsa("[data-filter]").forEach((node) => node.classList.remove("active"));
        button.classList.add("active");
        activeFilter = button.dataset.filter;
        renderDashboard(demoData);
      });
    });

    const search = qs("#dashboardSearch");
    if (search) {
      search.addEventListener("input", () => {
        const term = search.value.toLowerCase().trim();
        qsa(".alert-card").forEach((card) => {
          card.style.display = card.textContent.toLowerCase().includes(term) ? "" : "none";
        });
      });
    }
  }

  function initReportModal() {
    const modal = qs("#reportModal");
    if (!modal) return;
    const feedback = qs("#reportFeedback");
    const open = () => {
      modal.classList.remove("hidden");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };
    const close = () => {
      modal.classList.add("hidden");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    qsa("[data-open-report]").forEach((button) => button.addEventListener("click", open));
    qsa("[data-side-key='report']").forEach((button) => button.addEventListener("click", open));
    qsa("[data-close-report]").forEach((button) => button.addEventListener("click", close));

    qs("#reportForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      feedback.textContent = "Demo report submitted. It has been added to the prototype feed.";
      feedback.className = "text-sm font-bold text-cyanx";
      const formData = new FormData(event.target);
      const newAlert = {
        id: `alert-${Date.now()}`,
        type: formData.get("type") || "Traffic",
        severity: formData.get("severity") || "Medium",
        title: `${formData.get("type") || "Traffic"} near ${formData.get("location") || "current location"}`,
        location: formData.get("location") || "Current location",
        description: formData.get("description") || "New demo alert submitted from report modal.",
        verified: 41,
        time: "just now",
        x: 42 + Math.random() * 18,
        y: 36 + Math.random() * 24
      };
      demoData.alerts.unshift(newAlert);
      activeFilter = "all";
      qsa("[data-filter]").forEach((node) => node.classList.toggle("active", node.dataset.filter === "all"));
      renderDashboard(demoData);
      window.setTimeout(close, 900);
    });

    if (new URLSearchParams(window.location.search).get("report") === "1") {
      open();
    }
  }

  async function loadData() {
    const response = await fetch(dataUrl);
    demoData = await response.json();
    renderDashboard(demoData);
  }

  document.addEventListener("DOMContentLoaded", async () => {
    initMobileNav();
    initRevealAnimations();
    initCounters();
    initCityCanvas();
    initReportModal();
    initDashboardInteractions();
    await loadData();
  });
})();
