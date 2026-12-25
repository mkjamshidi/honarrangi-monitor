(() => {
  const LIVE_API = "https://honarrangi.shoottshoot.com/monitor-api/status.json";
  const FALLBACK_JSON = "./data/status.json";
  const REFRESH_SECONDS = 60;

  const ICONS = {
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    router: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6.01 18H6"/><path d="M10.01 18H10"/><path d="M15 10v4"/><path d="M17.84 7.17a4 4 0 0 0-5.66 0"/><path d="M20.66 4.34a8 8 0 0 0-11.31 0"/></svg>`,
    switch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="6" y1="12" x2="6.01" y2="12"/><line x1="10" y1="12" x2="10.01" y2="12"/><line x1="14" y1="12" x2="14.01" y2="12"/><line x1="18" y1="12" x2="18.01" y2="12"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
    nvr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="7" rx="2"/><rect x="2" y="13" width="20" height="7" rx="2"/><line x1="6" y1="7.5" x2="6.01" y2="7.5"/><line x1="6" y1="16.5" x2="6.01" y2="16.5"/></svg>`,
    server: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>`,
    wifi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    services: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
  };

  let currentData = null;
  let baselineData = null;
  let activeCategory = null;
  let activeFilter = "all";
  let countdown = REFRESH_SECONDS;

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatFaTime(iso) {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat("fa-IR", {
        timeZone: "Asia/Tehran",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }).format(d);
    } catch {
      return iso;
    }
  }

  function formatAge(sec) {
    if (sec === null || sec === undefined) return "بدون سیگنال زنده";
    if (sec < 60) return `${sec} ثانیه پیش`;
    const m = Math.floor(sec / 60);
    if (m < 60) return `${m} دقیقه پیش`;
    const h = Math.floor(m / 60);
    return `${h} ساعت و ${m % 60} دقیقه پیش`;
  }

  function statusLabel(st) {
    if (st === "online") return "آنلاین";
    if (st === "offline") return "آفلاین";
    if (st === "l2") return "فعال (لایه ۲)";
    return "نامشخص";
  }

  function mergeTelemetry(base, live) {
    const merged = structuredClone(base);
    if (!live) return merged;

    merged.external_state = live.external_state || merged.external_state;
    merged.last_heartbeat = live.last_heartbeat || merged.last_heartbeat;
    merged.heartbeat_age_sec = live.heartbeat_age_sec ?? merged.heartbeat_age_sec;
    merged.incidents = Array.isArray(live.incidents) ? live.incidents : merged.incidents;
    merged.last_alert = live.last_alert || null;

    const tel = live.telemetry;
    if (!tel) return merged;

    if (tel.router) {
      merged.router = { ...merged.router, ...tel.router };
    }
    if (Array.isArray(tel.wan_checks) && tel.wan_checks.length) {
      merged.wan_checks = tel.wan_checks;
    }
    if (typeof tel.wan_ok === "boolean") {
      merged.wan_ok = tel.wan_ok;
    }
    // Live ping overlay by IP
    if (tel.pings && typeof tel.pings === "object") {
      for (const cat of merged.categories) {
        for (const item of cat.items) {
          if (item.ip && Object.prototype.hasOwnProperty.call(tel.pings, item.ip)) {
            const p = tel.pings[item.ip];
            if (p && typeof p === "object") {
              item.status = p.ok ? "online" : "offline";
              if (p.ms !== undefined && p.ms !== null) item.latency_ms = p.ms;
              if (p.ok) item.last_seen = live.last_heartbeat;
            } else {
              item.status = p ? "online" : "offline";
              if (p) item.last_seen = live.last_heartbeat;
            }
          }
        }
      }
    }
    // Live Wi-Fi client count update
    if (typeof tel.wifi_clients === "number") {
      const wifiCat = merged.categories.find((c) => c.id === "wifi_clients");
      if (wifiCat) {
        const count = tel.wifi_clients;
        wifiCat.items = Array.from({ length: count }, (_, idx) => ({
          name: `کاربر بی‌سیم ${idx + 1}`,
          vendor: "دستگاه متصل به HR2 / HR2 5G",
          ip: "DHCP (محافظت‌شده)",
          mac: "**:**:**:**:**:**",
          port: idx % 2 === 0 ? "wifi2 / HR2" : "wifi1 / wifi2",
          status: "online",
          role: "کلاینت وای‌فای فعال",
          last_seen: live.last_heartbeat
        }));
      }
    }
    // If router heartbeat itself is in outage, mark WAN check offline
    if (live.external_state === "outage") {
      const routerCat = merged.categories.find((c) => c.id === "router");
      if (routerCat) routerCat.items.forEach((it) => { it.status = "offline"; });
      const wanCat = merged.categories.find((c) => c.id === "wan");
      if (wanCat) wanCat.items.forEach((it) => { it.status = "offline"; });
    }
    // Live services flags
    if (tel.services && typeof tel.services === "object") {
      const svcCat = merged.categories.find((c) => c.id === "services");
      if (svcCat) {
        for (const item of svcCat.items) {
          if (item.key && Object.prototype.hasOwnProperty.call(tel.services, item.key)) {
            item.status = tel.services[item.key] ? "online" : "offline";
            if (tel.services[item.key]) item.last_seen = live.last_heartbeat;
          }
        }
      }
    }
    return merged;
  }

  function render() {
    if (!currentData) return;

    const ext = currentData.external_state || "pending";
    const badge = $("overall-badge");
    const label = $("overall-label");
    const banner = $("alert-banner");
    badge.className = "status-pill";
    banner.className = "alert-banner hidden";

    if (ext === "online" && currentData.wan_ok !== false) {
      badge.classList.add("status-online");
      label.textContent = "همه سیستم‌ها پایدار";
    } else if (ext === "stale" || ext === "degraded" || currentData.wan_ok === false) {
      badge.classList.add("status-stale");
      label.textContent = "هشدار / تأخیر در دریافت سیگنال";
      banner.className = "alert-banner warn";
      $("alert-title").textContent = "هشدار تأخیر یا اختلال شبکه";
      $("alert-desc").textContent = `آخرین سیگنال روتر ${formatAge(currentData.heartbeat_age_sec)} ثبت شده است.`;
    } else if (ext === "outage") {
      badge.classList.add("status-outage");
      label.textContent = "قطعی اینترنت / عدم پاسخ روتر";
      banner.className = "alert-banner";
      $("alert-title").textContent = "قطعی ارتباط اینترنت شبکه هنر رنگی";
      $("alert-desc").textContent = `بیش از ۱۰ دقیقه است که هیچ سیگنال Heartbeat از روتر دریافت نشده. ایمیل هشدار به soh***@gmail.com فعال است.`;
    } else {
      badge.classList.add("status-pending");
      label.textContent = "منتظر اولین Heartbeat زنده";
    }

    $("meta-last-hb").textContent = currentData.last_heartbeat ? formatFaTime(currentData.last_heartbeat) : "اسنپ‌شات اولیه";
    $("meta-hb-age").textContent = formatAge(currentData.heartbeat_age_sec);
    $("meta-uptime").textContent = currentData.router?.uptime || "—";
    $("meta-router-model").textContent = `${currentData.router?.board || "MikroTik hAP ax³"} • ${currentData.router?.version || "RouterOS 7"}`;
    $("meta-cpu").textContent = `CPU: ${currentData.router?.cpu_load ?? "—"}%`;
    if (currentData.router?.free_mem_mb != null && currentData.router?.total_mem_mb != null) {
      $("meta-ram").textContent = `RAM آزاد: ${currentData.router.free_mem_mb} / ${currentData.router.total_mem_mb} MB`;
    } else {
      $("meta-ram").textContent = "RAM: —";
    }

    const extMap = {
      online: "فعال • اینترنت متصل",
      stale: "فعال • تأخیر سیگنال",
      degraded: "فعال • اختلال WAN",
      outage: "هشدار قطعی فعال",
      pending: "فعال • در انتظار داده زنده"
    };
    $("meta-ext-state").textContent = extMap[ext] || "فعال (هر ۵ دقیقه)";

    // Counter Cards
    const grid = $("counters-grid");
    grid.innerHTML = "";
    for (const cat of currentData.categories) {
      const total = cat.items.length;
      const online = cat.items.filter((i) => i.status === "online").length;
      const offline = cat.items.filter((i) => i.status === "offline").length;
      const l2 = cat.items.filter((i) => i.status === "l2").length;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "counter-card";
      card.innerHTML = `
        <div class="counter-top">
          <div class="cat-icon ${esc(cat.color || "")}">${ICONS[cat.icon] || ICONS.server}</div>
          <span class="counter-number">${total}</span>
        </div>
        <div>
          <h3 class="counter-title">${esc(cat.title)}</h3>
          <p class="counter-desc">${esc(cat.description)}</p>
        </div>
        <div class="counter-foot">
          <div class="mini-stats">
            <span><i class="dot-inline online"></i>${online}</span>
            ${l2 > 0 ? `<span><i class="dot-inline l2"></i>${l2}</span>` : ""}
            <span><i class="dot-inline offline"></i>${offline}</span>
          </div>
          <span class="click-hint">مشاهده لیست ←</span>
        </div>
      `;
      card.addEventListener("click", () => openDrawer(cat.id));
      grid.appendChild(card);
    }

    // WAN checks
    const wanWrap = $("wan-checks");
    const checks = currentData.wan_checks || [];
    const okCount = checks.filter((c) => c.ok).length;
    const wanChip = $("wan-chip");
    wanChip.textContent = `${okCount}/${checks.length} OK`;
    wanChip.className = `chip ${okCount === checks.length ? "ok" : okCount > 0 ? "warn" : "bad"}`;
    wanWrap.innerHTML = checks.map((c) => `
      <div class="check-row">
        <div class="check-left">
          <strong>${esc(c.name)}</strong>
          <small>${esc(c.target)}</small>
        </div>
        <span class="status-badge ${c.ok ? "online" : "offline"}">
          ${c.ok ? "متصل" : "قطع"}${c.latency_ms != null ? ` • ${c.latency_ms} ms` : ""}
        </span>
      </div>
    `).join("");

    // Incidents
    const incList = $("incidents-list");
    const incidents = currentData.incidents || [];
    $("incidents-count").textContent = `${incidents.length} رخداد`;
    if (!incidents.length) {
      incList.innerHTML = `<div class="empty-state">هیچ رخداد قطعی ثبت نشده است. پایش بیرونی هر ۵ دقیقه فعال است.</div>`;
    } else {
      incList.innerHTML = incidents.slice(0, 8).map((inc) => `
        <div class="incident-row ${esc(inc.type || "")}">
          <strong>${esc(inc.message || inc.type)}</strong>
          <small>${esc(formatFaTime(inc.ts))}</small>
        </div>
      `).join("");
    }

    $("footer-updated").textContent = `آخرین بارگذاری صفحه: ${formatFaTime(new Date().toISOString())}`;

    if (activeCategory) {
      renderDrawer();
    }
  }

  function openDrawer(catId) {
    activeCategory = catId;
    activeFilter = "all";
    $("drawer-search").value = "";
    document.querySelectorAll("#drawer-filters .pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.filter === "all");
    });
    $("drawer-backdrop").classList.remove("hidden");
    $("detail-drawer").classList.remove("hidden");
    renderDrawer();
  }

  function closeDrawer() {
    activeCategory = null;
    $("drawer-backdrop").classList.add("hidden");
    $("detail-drawer").classList.add("hidden");
  }

  function renderDrawer() {
    if (!currentData || !activeCategory) return;
    const cat = currentData.categories.find((c) => c.id === activeCategory);
    if (!cat) return;

    $("drawer-icon").className = `cat-icon ${esc(cat.color || "")}`;
    $("drawer-icon").innerHTML = ICONS[cat.icon] || ICONS.server;
    $("drawer-title").textContent = `${cat.title} (${cat.items.length})`;
    $("drawer-subtitle").textContent = cat.description;

    const q = $("drawer-search").value.trim().toLowerCase();
    const filtered = cat.items.filter((item) => {
      if (activeFilter !== "all" && item.status !== activeFilter) return false;
      if (!q) return true;
      return [item.name, item.ip, item.mac, item.vendor, item.port, item.role]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    const online = cat.items.filter((i) => i.status === "online").length;
    const l2 = cat.items.filter((i) => i.status === "l2").length;
    const offline = cat.items.filter((i) => i.status === "offline").length;
    $("drawer-stats").innerHTML = `
      <span>کل: <strong>${cat.items.length}</strong></span>
      <span>آنلاین: <strong style="color:var(--emerald)">${online}</strong></span>
      <span>لایه ۲: <strong style="color:var(--amber)">${l2}</strong></span>
      <span>آفلاین: <strong style="color:var(--rose)">${offline}</strong></span>
      <span style="margin-right:auto">نمایش: <strong>${filtered.length}</strong></span>
    `;

    const list = $("drawer-list");
    if (!filtered.length) {
      list.innerHTML = `<div class="empty-state">موردی مطابق فیلتر یا جستجو پیدا نشد.</div>`;
      return;
    }

    list.innerHTML = filtered.map((item) => `
      <div class="item-card">
        <div class="item-head">
          <strong>${esc(item.name)}</strong>
          <span class="status-badge ${esc(item.status || "l2")}">${statusLabel(item.status)}</span>
        </div>
        <div class="item-meta">
          <span>نوع / برند: <b>${esc(item.vendor || "—")}</b></span>
          <span>نقش: <b>${esc(item.role || "—")}</b></span>
          <span>آدرس IP: <b>${esc(item.ip || "بدون IP در ARP")}</b></span>
          <span>پورت: <b>${esc(item.port || "—")}</b></span>
          <span>MAC (ماسک‌شده): <b>${esc(item.mac || "—")}</b></span>
          <span>تأخیر: <b>${item.latency_ms != null ? `${item.latency_ms} ms` : "—"}</b></span>
          ${item.note ? `<span style="grid-column:1/-1">توضیح: <b>${esc(item.note)}</b></span>` : ""}
        </div>
      </div>
    `).join("");
  }

  async function loadData(manual = false) {
    const btn = $("refresh-btn");
    if (manual) btn.classList.add("spinning");
    try {
      if (!baselineData) {
        const bRes = await fetch(`${FALLBACK_JSON}?t=${Date.now()}`, { cache: "no-store" });
        baselineData = await bRes.json();
      }
      let live = null;
      try {
        const lRes = await fetch(`${LIVE_API}?t=${Date.now()}`, { cache: "no-store" });
        if (lRes.ok) live = await lRes.json();
      } catch {
        // Fallback silently to baseline snapshot
      }
      currentData = mergeTelemetry(baselineData, live);
      render();
    } catch (err) {
      console.error("Failed loading monitor data:", err);
    } finally {
      countdown = REFRESH_SECONDS;
      setTimeout(() => btn.classList.remove("spinning"), 400);
    }
  }

  // Event bindings
  $("refresh-btn").addEventListener("click", () => loadData(true));
  $("drawer-close").addEventListener("click", closeDrawer);
  $("drawer-backdrop").addEventListener("click", closeDrawer);
  $("drawer-search").addEventListener("input", renderDrawer);
  document.querySelectorAll("#drawer-filters .pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.filter;
      document.querySelectorAll("#drawer-filters .pill").forEach((b) => b.classList.toggle("active", b === pill));
      renderDrawer();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeCategory) closeDrawer();
  });

  setInterval(() => {
    countdown = Math.max(0, countdown - 1);
    $("countdown-chip").textContent = `${countdown}s`;
    if (countdown === 0) loadData(false);
  }, 1000);

  loadData(false);
})();
