(function () {
  const data = PORTFOLIO_DATA;

  const ICONS = {
    email: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5m0 0c0-1.5 1-2 2-2s2 .8 2 2v5"/></svg>`,
    youtube: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3V9z" fill="currentColor" stroke="none"/></svg>`,
    twitter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l16 16M20 4 4 20"/></svg>`,
    website: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5L8 5.5z"/></svg>`,
    playlist: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h12M4 12h12M4 17h7"/><path d="m16 14 5 3-5 3v-6z" fill="currentColor" stroke="none"/></svg>`,
    arrowUpRight: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>`,
  };

  let activeClientGroup = "all";
  let revealObserver = null;

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function safeUrl(value) {
    if (!value) return "#";
    const trimmed = String(value).trim();
    if (
      trimmed.startsWith("assets/") ||
      trimmed.startsWith("Resources/") ||
      trimmed.startsWith("./")
    ) {
      return trimmed;
    }
    if (trimmed.startsWith("/")) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (["http:", "https:", "mailto:"].includes(parsed.protocol)) {
        return trimmed;
      }
    } catch {
      return "#";
    }
    return "#";
  }

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val ?? "";
  };

  function extractYouTubeId(url) {
    if (!url) return null;
    const m = String(url).match(
      /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/
    );
    return m ? m[1] : null;
  }

  function extractPlaylistId(url) {
    if (!url) return null;
    const m = String(url).match(/[?&]list=([\w-]+)/);
    return m ? m[1] : null;
  }

  function isInstagramUrl(url) {
    return typeof url === "string" && /instagram\.com\//i.test(url);
  }

  function observeReveals(root = document) {
    const items = root.querySelectorAll("[data-reveal]:not(.in-view)");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in-view"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
      );
    }

    items.forEach((el) => revealObserver.observe(el));
  }

  function bindThumbnailFallbacks(container) {
    if (!container) return;
    container.querySelectorAll("img[data-fallback-src]").forEach((img) => {
      img.addEventListener(
        "error",
        () => {
          const fallback = img.getAttribute("data-fallback-src");
          if (fallback && img.src !== fallback) {
            img.src = fallback;
          }
        },
        { once: true }
      );
    });
  }

  function createVideoCard(item, formatClass, index = 0) {
    const ytId = extractYouTubeId(item.videoUrl);
    const isIg = isInstagramUrl(item.videoUrl);
    const metaLeft = item.client
      ? `<span>${escapeHtml(item.client)}</span>`
      : `<span>${escapeHtml(item.tag)}</span>`;

    if (isIg && !item.thumbnail) {
      return `
      <a class="video-card ${formatClass}" data-reveal style="--reveal-delay: ${index * 60}ms" href="${escapeHtml(safeUrl(item.videoUrl))}" target="_blank" rel="noopener noreferrer">
        <div class="video-thumb">
          <div class="reel-placeholder-inner">
            <div class="reel-ig-icon" aria-hidden="true">${ICONS.instagram.replace('<svg ', '<svg width="24" height="24" ')}</div>
            <span class="reel-ext-badge">Watch Reel ↗</span>
          </div>
          <span class="thumb-label">${escapeHtml(item.tag)}</span>
          <span class="thumb-duration">${escapeHtml(item.duration)}</span>
        </div>
        <div class="video-info">
          <div class="video-title">${escapeHtml(item.title)}</div>
          <div class="video-desc">${escapeHtml(item.description)}</div>
          <div class="video-meta">
            ${metaLeft}
            <span class="tool-tag">${escapeHtml(item.tool)}</span>
          </div>
        </div>
      </a>`;
    }

    const customThumb = item.thumbnail ? safeUrl(item.thumbnail) : "";
    const thumbUrl =
      customThumb && customThumb !== "#"
        ? customThumb
        : ytId
          ? `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`
          : "";
    const fallbackAttr =
      ytId && !item.thumbnail
        ? ` data-fallback-src="https://i.ytimg.com/vi/${escapeHtml(ytId)}/hqdefault.jpg"`
        : "";

    const thumbContent = thumbUrl
      ? `<img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(item.title)}" loading="lazy"${fallbackAttr} />
         <div class="play-ring" style="position:absolute" aria-hidden="true">${ICONS.play}</div>`
      : `<div class="play-ring" aria-hidden="true">${ICONS.play}</div>`;

    return `
      <button type="button" class="video-card ${formatClass}" data-reveal style="--reveal-delay: ${index * 60}ms" data-video-id="${escapeHtml(item.id)}">
        <div class="video-thumb">
          ${thumbContent}
          <span class="thumb-label">${escapeHtml(item.tag)}</span>
          <span class="thumb-duration">${escapeHtml(item.duration)}</span>
        </div>
        <div class="video-info">
          <div class="video-title">${escapeHtml(item.title)}</div>
          <div class="video-desc">${escapeHtml(item.description)}</div>
          <div class="video-meta">
            ${metaLeft}
            <span class="tool-tag">${escapeHtml(item.tool)}</span>
          </div>
        </div>
      </button>`;
  }

  function createPlaylistCard(item, index = 0) {
    return `
      <button type="button" class="playlist-card" data-reveal style="--reveal-delay: ${index * 60}ms" data-video-id="${escapeHtml(item.id)}">
        <div class="playlist-card-top">
          <div class="playlist-icon" aria-hidden="true">${ICONS.playlist}</div>
          <span class="badge mono">${escapeHtml(item.tag || "PLAYLIST")}</span>
        </div>
        <div>
          <div class="video-title">${escapeHtml(item.title)}</div>
          <div class="video-desc">${escapeHtml(item.description)}</div>
        </div>
        <div class="playlist-footer">
          <span>${escapeHtml(item.tool || "YouTube")}</span>
          <span>Watch series ↗</span>
        </div>
      </button>`;
  }

  // Profile & Hero
  const profile = data.profile || {};
  document.title = `${profile.name || "Portfolio"} — ${profile.role || "Video Editor"} Portfolio`;

  const brandNameEl = document.getElementById("brandName");
  if (brandNameEl && profile.firstName) {
    brandNameEl.innerHTML = `${escapeHtml(profile.firstName)}<span class="accent">.</span>`;
  }

  setText("heroAvailability", profile.availability);
  setText("heroRole", (profile.role || "VIDEO EDITOR").toUpperCase());
  setText("heroName", profile.name);
  setText("heroTagline", profile.tagline);
  setText("aboutBio", profile.bio);
  setText("personalTitle", data.videos.personal.title);
  setText("personalSubtitle", data.videos.personal.subtitle);
  setText("clientsWorkTitle", data.videos.clients.title);
  setText("clientsWorkSubtitle", data.videos.clients.subtitle);
  setText("practiceTitle", data.videos.practice.title);
  setText("practiceSubtitle", data.videos.practice.subtitle);
  setText("footerYear", String(new Date().getFullYear()));

  if (profile.portraitUrl) {
    const wrap = document.getElementById("heroPortrait");
    if (wrap) {
      wrap.innerHTML = `<img class="hero-cutout-img" src="${escapeHtml(safeUrl(profile.portraitUrl))}" alt="${escapeHtml(profile.name)} portrait cutout" />`;
    }
  }

  const heroEcho = document.getElementById("heroEcho");
  if (heroEcho && Array.isArray(data.software) && data.software.length) {
    heroEcho.innerHTML = data.software
      .map((s) => `<span>${escapeHtml(s.name.toUpperCase())}</span>`)
      .join(`<span class="echo-dot"></span>`);
  }

  // Hero parallax
  const heroStage = document.getElementById("heroStage");
  if (heroStage && window.matchMedia("(pointer: fine)").matches) {
    heroStage.addEventListener("pointermove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroStage.style.setProperty("--parallax-x", `${(x * 20).toFixed(2)}px`);
      heroStage.style.setProperty("--parallax-y", `${(y * 12).toFixed(2)}px`);
    });
    heroStage.addEventListener("pointerleave", () => {
      heroStage.style.setProperty("--parallax-x", "0px");
      heroStage.style.setProperty("--parallax-y", "0px");
    });
  }

  // Hero quick social chips
  const heroSocialStrip = document.getElementById("heroSocialStrip");
  if (heroSocialStrip) {
    heroSocialStrip.innerHTML = (data.socials || [])
      .map((s) => {
        const href = safeUrl(s.url);
        const isEmail = s.id === "email" || href.startsWith("mailto:");
        return `
          <a class="icon-chip" href="${escapeHtml(href)}" ${
            isEmail ? "" : 'target="_blank" rel="noopener noreferrer"'
          } aria-label="${escapeHtml(s.label)}">
            ${ICONS[s.id] || ICONS.website}
            <span>${escapeHtml(s.label)}</span>
          </a>`;
      })
      .join("");
  }

  // Software stack with icons
  const softwareList = document.getElementById("softwareList");
  if (softwareList) {
    softwareList.innerHTML = (data.software || [])
      .map((tool, i) => {
        const icon = tool.iconUrl ? safeUrl(tool.iconUrl) : "";
        const badgeContent =
          icon && icon !== "#"
            ? `<img src="${escapeHtml(icon)}" alt="${escapeHtml(tool.name)} icon" class="software-icon-img" loading="lazy" />`
            : escapeHtml(tool.short);
        return `
        <div class="software-item" data-reveal style="--reveal-delay: ${i * 80}ms">
          <div class="software-badge ${icon && icon !== "#" ? "has-icon" : ""}" aria-hidden="true">${badgeContent}</div>
          <div>
            <div class="software-name">${escapeHtml(tool.name)}</div>
            <div class="software-role">${escapeHtml(tool.role)}</div>
          </div>
        </div>`;
      })
      .join("");
  }

  // Clients & Collaborators with logos
  const clientsGrid = document.getElementById("clientsGrid");
  if (clientsGrid) {
    clientsGrid.innerHTML = (data.clients || [])
      .map((client, i) => {
        const initials = String(client.name || "CL")
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0] || "")
          .join("")
          .toUpperCase();
        const logo = client.logoUrl ? safeUrl(client.logoUrl) : "";
        const avatarContent =
          logo && logo !== "#"
            ? `<img src="${escapeHtml(logo)}" alt="${escapeHtml(client.name)} logo" class="client-logo-img" loading="lazy" />`
            : escapeHtml(initials);
        return `
        <a class="client-card" data-reveal style="--reveal-delay: ${i * 70}ms" href="${escapeHtml(safeUrl(client.instagramUrl))}" target="_blank" rel="noopener noreferrer">
          <div class="client-card-top">
            <div class="client-avatar ${logo && logo !== "#" ? "has-logo" : ""}">${avatarContent}</div>
            <span class="client-status ${client.status === "current" ? "current" : ""}">${escapeHtml(client.status)}</span>
          </div>
          <div>
            <div class="client-name">${escapeHtml(client.name)}</div>
            <div class="client-note">${escapeHtml(client.note)}</div>
          </div>
          <div class="client-handle">
            ${ICONS.instagram.replace('<svg ', '<svg width="14" height="14" ')}
            <span>${escapeHtml(client.handle)}</span>
          </div>
        </a>`;
      })
      .join("");
  }

  // Video lookup map for modal
  const pPlaylists = data.videos.personal.playlists || [];
  const videoMap = new Map([
    ...data.videos.personal.longForm.map((v) => ({ ...v, _category: "personal" })),
    ...data.videos.personal.shortForm.map((v) => ({ ...v, _category: "personal" })),
    ...pPlaylists.map((v) => ({ ...v, _category: "personal" })),
    ...data.videos.clients.longForm.map((v) => ({ ...v, _category: "clients" })),
    ...data.videos.clients.shortForm.map((v) => ({ ...v, _category: "clients" })),
    ...data.videos.practice.longForm.map((v) => ({ ...v, _category: "practice" })),
    ...data.videos.practice.shortForm.map((v) => ({ ...v, _category: "practice" })),
  ].map((v) => [v.id, v]));

  // Render Personal grids
  const pLong = data.videos.personal.longForm;
  const pShort = data.videos.personal.shortForm;
  const pLongGrid = document.getElementById("personalLongGrid");
  const pShortGrid = document.getElementById("personalShortGrid");
  pLongGrid.innerHTML = pLong.map((v, i) => createVideoCard(v, "long", i)).join("");
  pShortGrid.innerHTML = pShort.map((v, i) => createVideoCard(v, "short", i)).join("");
  bindThumbnailFallbacks(pLongGrid);
  bindThumbnailFallbacks(pShortGrid);
  setText("personalLongCount", `${pLong.length} videos`);
  setText("personalShortCount", `${pShort.length} reels`);

  const playlistsBlock = document.getElementById("personalPlaylistsBlock");
  const playlistsGrid = document.getElementById("personalPlaylistsGrid");
  if (playlistsBlock && playlistsGrid && pPlaylists.length) {
    playlistsBlock.hidden = false;
    playlistsGrid.innerHTML = pPlaylists.map((pl, i) => createPlaylistCard(pl, i)).join("");
    setText("personalPlaylistsCount", `${pPlaylists.length} playlists`);
  }
  setText("switchPersonalCount", String(pLong.length + pShort.length + pPlaylists.length));

  // Render Client grids (supports optional group subdivisions)
  function renderClientVideos() {
    const matchGroup = (v) =>
      activeClientGroup === "all" ||
      (v.group || "general").toLowerCase() === activeClientGroup.toLowerCase();

    const cLong = (data.videos.clients.longForm || []).filter(matchGroup);
    const cShort = (data.videos.clients.shortForm || []).filter(matchGroup);
    const longGrid = document.getElementById("clientsLongGrid");
    const shortGrid = document.getElementById("clientsShortGrid");

    longGrid.innerHTML = cLong.length
      ? cLong.map((v, i) => createVideoCard(v, "long", i)).join("")
      : `<div class="empty-state">No long-form client videos yet in this view.</div>`;
    shortGrid.innerHTML = cShort.length
      ? cShort.map((v, i) => createVideoCard(v, "short", i)).join("")
      : `<div class="empty-state">No short-form client reels yet in this view.</div>`;

    bindThumbnailFallbacks(longGrid);
    bindThumbnailFallbacks(shortGrid);
    setText("clientsLongCount", `${cLong.length} videos`);
    setText("clientsShortCount", `${cShort.length} reels`);
    observeReveals(document.getElementById("panel-clients"));
    document
      .querySelectorAll("#panel-clients [data-reveal]")
      .forEach((el) => el.classList.add("in-view"));
  }

  const clientGroups = [
    ...new Set(
      [...data.videos.clients.longForm, ...data.videos.clients.shortForm]
        .map((v) => (v.group || "").trim())
        .filter((g) => g && g.toLowerCase() !== "general")
    ),
  ];
  const subBar = document.getElementById("clientSubdivisionBar");
  if (subBar && clientGroups.length) {
    subBar.hidden = false;
    const chips = ["all", ...clientGroups];
    subBar.innerHTML = chips
      .map(
        (g) =>
          `<button type="button" class="subdivision-chip ${activeClientGroup === g ? "active" : ""}" data-group="${escapeHtml(g)}">${escapeHtml(g === "all" ? "All Groups" : g)}</button>`
      )
      .join("");
    subBar.querySelectorAll(".subdivision-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeClientGroup = chip.dataset.group;
        subBar
          .querySelectorAll(".subdivision-chip")
          .forEach((c) => c.classList.toggle("active", c === chip));
        renderClientVideos();
      });
    });
  }
  renderClientVideos();
  setText(
    "switchClientsCount",
    String(data.videos.clients.longForm.length + data.videos.clients.shortForm.length)
  );

  // Render Practice grids (supports hiding entire tab via enabled: false)
  const practiceEnabled = data.videos.practice.enabled !== false;
  const practiceSwitchBtn = document.querySelector('.category-switch .switch-btn[data-category="practice"]');
  const practicePanel = document.getElementById("panel-practice");
  if (!practiceEnabled) {
    if (practiceSwitchBtn) practiceSwitchBtn.hidden = true;
    if (practicePanel) practicePanel.hidden = true;
    const catSwitch = document.getElementById("categorySwitch");
    if (catSwitch) catSwitch.classList.add("two-tabs");
  }
  const prLong = data.videos.practice.longForm;
  const prShort = data.videos.practice.shortForm;
  const prLongGrid = document.getElementById("practiceLongGrid");
  const prShortGrid = document.getElementById("practiceShortGrid");
  prLongGrid.innerHTML = prLong.map((v, i) => createVideoCard(v, "long", i)).join("");
  prShortGrid.innerHTML = prShort.map((v, i) => createVideoCard(v, "short", i)).join("");
  bindThumbnailFallbacks(prLongGrid);
  bindThumbnailFallbacks(prShortGrid);
  setText("practiceLongCount", `${prLong.length} videos`);
  setText("practiceShortCount", `${prShort.length} reels`);
  setText("switchPracticeCount", String(prLong.length + prShort.length));

  // Category switcher with sliding glider
  const switchBtns = document.querySelectorAll(".category-switch .switch-btn");
  const switchGlider = document.getElementById("switchGlider");
  const workPanels = document.querySelectorAll(".work-panel");

  function moveGlider(activeBtn) {
    if (!switchGlider || !activeBtn) return;
    switchGlider.style.width = `${activeBtn.offsetWidth}px`;
    switchGlider.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
  }

  function setActiveCategory(category) {
    let activeBtn = null;
    switchBtns.forEach((btn) => {
      const isMatch = btn.dataset.category === category;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
      if (isMatch) activeBtn = btn;
    });
    moveGlider(activeBtn);

    workPanels.forEach((panel) => {
      const show = panel.dataset.panel === category;
      panel.hidden = !show;
      if (show) {
        panel.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("in-view"));
      }
    });
  }

  switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => setActiveCategory(btn.dataset.category));
  });

  const initialActive = document.querySelector(".category-switch .switch-btn.active");
  requestAnimationFrame(() => moveGlider(initialActive));
  window.addEventListener("resize", () => {
    moveGlider(document.querySelector(".category-switch .switch-btn.active"));
  });

  // Social banners
  const socialBanners = document.getElementById("socialBanners");
  if (socialBanners) {
    socialBanners.innerHTML = (data.socials || [])
      .map((s, i) => {
        const href = safeUrl(s.url);
        const isEmail = s.id === "email" || href.startsWith("mailto:");
        return `
        <a class="social-banner" data-reveal style="--reveal-delay: ${i * 65}ms" href="${escapeHtml(href)}" ${
          isEmail ? "" : 'target="_blank" rel="noopener noreferrer"'
        }>
          <div class="social-icon">${ICONS[s.id] || ICONS.website}</div>
          <div class="social-text">
            <div class="social-platform">${escapeHtml(s.label)}</div>
            <div class="social-handle">${escapeHtml(s.handle)}</div>
          </div>
          <span class="social-arrow" aria-hidden="true">${ICONS.arrowUpRight}</span>
        </a>`;
      })
      .join("");
  }

  // Format filter tabs
  document.querySelectorAll(".format-tabs").forEach((tablist) => {
    const scope = tablist.dataset.scope;
    const buttons = tablist.querySelectorAll(".tab-btn");
    const subsections = document.querySelectorAll(`.subsection[data-scope="${scope}"]`);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        buttons.forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        subsections.forEach((sub) => {
          sub.hidden = filter !== "all" && sub.dataset.format !== filter;
        });
      });
    });
  });

  // Video Preview Modal
  const modal = document.getElementById("videoModal");
  const modalClose = document.getElementById("modalClose");
  const modalPlayer = document.getElementById("modalPlayer");

  function getEmbedHtml(url, playlistUrl, poster = "") {
    if (playlistUrl) {
      const plId = extractPlaylistId(playlistUrl);
      if (plId) {
        return `<iframe src="https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(plId)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      }
    }
    if (!url) return null;
    const ytId = extractYouTubeId(url);
    if (ytId) {
      return `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    }
    const vimeoMatch = String(url).match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `<iframe src="https://player.vimeo.com/video/${encodeURIComponent(vimeoMatch[1])}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    }
    if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
      const safePoster = poster ? safeUrl(poster) : "";
      const posterAttr =
        safePoster && safePoster !== "#" ? ` poster="${escapeHtml(safePoster)}"` : "";
      return `<video src="${escapeHtml(safeUrl(url))}"${posterAttr} controls autoplay playsinline preload="metadata"></video>`;
    }
    return null;
  }

  let lastFocusedEl = null;

  function openModal(video) {
    lastFocusedEl = document.activeElement;
    const extUrl = video.playlistUrl || video.videoUrl || "";
    const isPlaylist = Boolean(video.playlistUrl);

    setText("modalTag", video.tag || "VIDEO");
    setText("modalTitle", video.title);
    setText("modalDesc", video.description);
    setText(
      "modalDuration",
      isPlaylist ? "YouTube Playlist" : `Duration: ${video.duration || "—"}`
    );
    setText(
      "modalTool",
      isPlaylist ? "Series" : video.tool ? `Edited in ${video.tool}` : ""
    );
    setText(
      "modalClient",
      video.client
        ? `Client: ${video.client}`
        : video._category === "practice"
          ? "Practice Study"
          : "Personal Project"
    );

    const extBtn = document.getElementById("modalExternalLink");
    if (extBtn) {
      const checked = safeUrl(extUrl);
      if (extUrl && checked !== "#") {
        extBtn.href = checked;
        extBtn.textContent = isPlaylist
          ? "Open Playlist on YouTube ↗"
          : extractYouTubeId(extUrl)
            ? "Open on YouTube ↗"
            : /^(assets|Resources|\.?\/)/.test(extUrl)
              ? "Open Video File ↗"
              : "Open Video Link ↗";
        extBtn.hidden = false;
      } else {
        extBtn.hidden = true;
      }
    }

    const embed = getEmbedHtml(video.videoUrl, video.playlistUrl, video.thumbnail);
    const isVertical = video.tag === "9:16";
    const dialog = modal.querySelector(".modal-dialog");
    if (dialog) dialog.classList.toggle("is-vertical", isVertical && Boolean(embed));
    modalPlayer.classList.toggle("is-vertical", isVertical && Boolean(embed));
    modalPlayer.innerHTML =
      embed ||
      `<div class="modal-placeholder">
        <div class="play-ring" style="margin: 0 auto 0.75rem">${ICONS.play}</div>
        <strong>Video placeholder</strong>
        <p>Add a YouTube, Vimeo, or local <code>.mp4</code> link in <code>data.js</code> for <code>${escapeHtml(video.id)}</code> to play it here.</p>
      </div>`;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus({ preventScroll: true });
  }

  function closeModal() {
    modal.hidden = true;
    modalPlayer.innerHTML = "";
    modalPlayer.classList.remove("is-vertical");
    const dialog = modal.querySelector(".modal-dialog");
    if (dialog) dialog.classList.remove("is-vertical");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus({ preventScroll: true });
      lastFocusedEl = null;
    }
  }

  // Optional Hero Showreel button
  const showreelBtn = document.getElementById("heroShowreelBtn");
  if (showreelBtn && profile.showreelUrl) {
    showreelBtn.hidden = false;
    showreelBtn.addEventListener("click", () => {
      openModal({
        id: "showreel",
        title: `${profile.name || "Portfolio"} — Showreel`,
        description: profile.tagline || "Featured editing showreel.",
        duration: "Featured",
        tag: "SHOWREEL",
        tool: "DaVinci Resolve & After Effects",
        videoUrl: profile.showreelUrl,
      });
    });
  }

  document.addEventListener("click", (e) => {
    const card = e.target.closest(".video-card[data-video-id], .playlist-card[data-video-id]");
    if (card) {
      const video = videoMap.get(card.dataset.videoId);
      if (video) openModal(video);
    }
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // Mobile menu
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuBtn.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 720 && !mobileNav.hidden) {
        mobileNav.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Active nav highlight on scroll
  const navLinks = document.querySelectorAll(".nav-links a[href^='#'], .mobile-nav a[href^='#']");
  const observedSections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && observedSections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    observedSections.forEach((sec) => observer.observe(sec));
  }

  observeReveals();
})();
