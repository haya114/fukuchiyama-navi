// 通信完了を待たずに元のオープニングを開始する。
function initOpening(){
  let openingTimer = null;
  const openingOverlay = document.getElementById('opening-overlay');
  const skipOpeningBtn = document.getElementById('skip-opening-btn');
  const replayOpeningBtn = document.getElementById('replay-opening-btn');
  function startOpeningAnimation() {
    clearTimeout(openingTimer);
    document.body.classList.add('is-opening-active');
    openingOverlay.classList.remove('is-hidden');
    openingOverlay.classList.add('is-replaying');

    // Force reflow so all CSS keyframe animations restart cleanly
    void openingOverlay.offsetWidth;
    openingOverlay.classList.remove('is-replaying');

    openingTimer = setTimeout(closeOpeningAnimation, 3000);
  }

  function closeOpeningAnimation() {
    clearTimeout(openingTimer);
    openingOverlay.classList.add('is-hidden');
    document.body.classList.remove('is-opening-active');
  }

    skipOpeningBtn.addEventListener('click', closeOpeningAnimation);
    replayOpeningBtn.addEventListener('click', startOpeningAnimation);

  document.addEventListener('keydown',e=>{if(e.key==='Escape') closeOpeningAnimation()});
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) startOpeningAnimation();
}
/* =========================================================
   FUKUCHIYAMA NAVI — Main Interactive Application
   ========================================================= */

function startApp(data) {
  const {CATEGORIES,AREAS,renderEventMedia}=window.FUKUCHIYAMA_DATA;
  const EVENTS=data.events;
  const STORAGE_KEY='navi2_'+(data.demo?'demo':'live');
  const validIds=new Set(EVENTS.map(e=>e.id));
  

  const state = {
    category: 'all',
    area: 'all',
    search: '',
    sort: 'featured',
    selectedMapEventId: EVENTS[0]?.id??null,
    favorites: loadFavorites()
  };

  let toastTimer = null;
  let leafletMap = null;
  const mapMarkers = Object.create(null);

  /* -------------------------------------------------------
     DOM References
  ------------------------------------------------------- */

  const searchForm = document.getElementById('hero-search-form');
  const searchInput = document.getElementById('search-input');

  const genreIndexGrid = document.getElementById('genre-index-grid');
  const genreAllBtn = document.querySelector('.genre-all-btn');

  const moodChips = document.querySelectorAll('.mood-chip');
  const randomPickBtn = document.getElementById('random-pick-btn');
  const moodResultBox = document.getElementById('mood-result-box');

  const pickupGrid = document.getElementById('pickup-grid');
  const categoryTabsEl = document.getElementById('category-tabs');
  const areaPillsEl = document.getElementById('area-pills');
  const sortSelect = document.getElementById('sort-select');
  const eventsGrid = document.getElementById('events-grid');
  const resultCountLabel = document.getElementById('result-count-label');
  const resetFiltersBtn = document.getElementById('reset-filters-btn');
  const emptyState = document.getElementById('empty-state');
  const emptyResetBtn = document.getElementById('empty-reset-btn');

  const realMapEl = document.getElementById('real-map');
  const areaDetailPanel = document.getElementById('area-detail-panel');

  const eventModal = document.getElementById('event-modal');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  const openFavoritesBtn = document.getElementById('open-favorites-btn');
  const favoritesDrawer = document.getElementById('favorites-drawer');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const favoritesListEl = document.getElementById('favorites-list');
  const favoritesCountEl = document.getElementById('favorites-count');

  const footerCatLinks = document.querySelectorAll('.footer-cat-link');
  const toastEl = document.getElementById('toast');

  /* -------------------------------------------------------
     Local Storage Helpers
  ------------------------------------------------------- */
  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list=JSON.parse(raw||'[]');
      return Array.isArray(list)?[...new Set(list.filter(id=>validIds.has(id)))]:[];
    } catch {
      return [];
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.favorites));
    } catch {
      showToast('保存制限のため、この画面内のみ有効です');
    }
  }

  /* -------------------------------------------------------
     Opening Animation Controller (2.95s smooth sequence)
  ------------------------------------------------------- */
  /* -------------------------------------------------------
     Scroll Reveal Observer
  ------------------------------------------------------- */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            setTimeout(() => entry.target.classList.add('is-visible'), delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* -------------------------------------------------------
     Filtering & Sorting Logic
  ------------------------------------------------------- */
  function getFilteredEvents() {
    const query = state.search.trim().toLowerCase();

    const filtered = EVENTS.filter((ev) => {
      if (state.category !== 'all' && ev.category !== state.category) return false;
      if (state.area !== 'all' && ev.area !== state.area) return false;

      if (query) {
        const haystack = [
          ...Object.values(ev.raw),
          CATEGORIES[ev.category].label,
          AREAS[ev.area].label,
          ...ev.tags
        ]
          .join(' ')
          .toLowerCase();
        if (!query.normalize("NFKC").toLowerCase().split(/\s+/).every(word=>haystack.normalize("NFKC").toLowerCase().includes(word))) return false;
      }

      return true;
    });

    if (state.sort === 'date') {
      filtered.sort((a, b) => a.sortDate.localeCompare(b.sortDate));
    } else if(state.sort==='name'){ filtered.sort((a,b)=>a.raw.title.localeCompare(b.raw.title,'ja'));
    } else {
      filtered.sort((a, b) => Number(b.isPickup) - Number(a.isPickup) || a.sortDate.localeCompare(b.sortDate));
    }

    return filtered;
  }

  /* -------------------------------------------------------
     Rendering: Top Genre Directory Index
  ------------------------------------------------------- */
  function renderGenreIndex() {
    const counts = {};
    EVENTS.forEach((ev) => {
      counts[ev.category] = (counts[ev.category] || 0) + 1;
    });

    const genreList = Object.values(CATEGORIES).filter((cat) => cat.id !== 'all');
    genreIndexGrid.innerHTML = genreList
      .map((cat) => {
        return `
          <button
            type="button"
            class="genre-index-card"
            data-index-cat="${cat.id}"
            style="--genre-color:${cat.color}; --genre-bg:${cat.bg};"
          >
            <span class="genre-index-icon">${cat.icon}</span>
            <span class="genre-index-text">
              <strong>${cat.label}</strong>
              <small>${cat.subtitle}</small>
            </span>
            <span class="genre-index-meta">
              <span class="genre-index-count">${counts[cat.id] || 0}件</span>
              <span class="genre-index-arrow" aria-hidden="true">→</span>
            </span>
          </button>
        `;
      })
      .join('');
  }

  /* -------------------------------------------------------
     Rendering: Pickups
  ------------------------------------------------------- */
  function renderPickups() {
    const pickups = EVENTS.filter((ev) => ev.isPickup).slice(0, 3);
    document.getElementById('pickup').hidden=!pickups.length;
    document.querySelector('a[href="#pickup"]').hidden=!pickups.length;
    pickupGrid.innerHTML = pickups
      .map((ev) => {
        const cat = CATEGORIES[ev.category];
        return `
          <article class="pickup-card" data-event-id="${ev.id}" tabindex="0" role="button" aria-label="${ev.title}の詳細を見る">
            <div class="pickup-media">
              ${renderEventMedia(ev)}
              <span class="pickup-ribbon">${ev.pickupTag || 'PICK UP'}</span>
            </div>
            <div class="pickup-body">
              <span class="pickup-cat-tag" style="color:${cat.color}; background:${cat.bg};">
                ${cat.icon}
                ${cat.label}
              </span>
              <h3 class="pickup-title">${ev.title}</h3>
              <p class="pickup-excerpt">${ev.excerpt}</p>
              <div class="pickup-footer">
                <span>📅 ${ev.dateLabel}</span>
                <span>📍 ${AREAS[ev.area].label}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* -------------------------------------------------------
     Rendering: Category Tabs & Area Pills
  ------------------------------------------------------- */
  function renderCategoryTabs() {
    const counts = { all: EVENTS.length };
    EVENTS.forEach((ev) => {
      counts[ev.category] = (counts[ev.category] || 0) + 1;
    });

    categoryTabsEl.innerHTML = Object.values(CATEGORIES)
      .map((cat) => {
        const activeClass = state.category === cat.id ? 'is-active' : '';
        return `
          <button
            type="button"
            class="category-tab ${activeClass}"
            data-category="${cat.id}"
            style="--tab-color:${cat.color}; --tab-bg:${cat.bg};"
            role="tab"
            aria-selected="${state.category === cat.id}"
          >
            ${cat.icon}
            <span>${cat.label}</span>
            <span class="tab-count">${counts[cat.id] || 0}</span>
          </button>
        `;
      })
      .join('');
  }

  function renderAreaPills() {
    areaPillsEl.innerHTML = Object.values(AREAS)
      .map((area) => {
        const activeClass = state.area === area.id ? 'is-active' : '';
        return `
          <button type="button" class="area-pill ${activeClass}" data-area="${area.id}">
            ${area.label}
          </button>
        `;
      })
      .join('');
  }

  /* -------------------------------------------------------
     Rendering: Events Grid
  ------------------------------------------------------- */
  function renderEventsGrid() {
    const filtered = getFilteredEvents();
    resultCountLabel.textContent = `${filtered.length}件のイベントを表示中`;

    const hasActiveFilter =
      state.category !== 'all' ||
      state.area !== 'all' ||
      state.search.trim() !== '';
    resetFiltersBtn.hidden = !hasActiveFilter;

    if (filtered.length === 0) {
      eventsGrid.innerHTML = '';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    eventsGrid.innerHTML = filtered
      .map((ev, index) => {
        const cat = CATEGORIES[ev.category];
        const isSaved = state.favorites.includes(ev.id);
        return `
          <article
            class="event-card"
            data-event-id="${ev.id}"
            style="--card-accent:${cat.color}; --card-bg-tint:${cat.bg}; animation-delay:${Math.min(index * 45, 320)}ms;"
            tabindex="0"
            role="button"
            aria-label="${ev.title}の詳細を開く"
          >
            <div class="event-card-media">
              ${renderEventMedia(ev)}
              <span class="event-date-badge">${ev.dateLabel}</span>
              <button
                type="button"
                class="card-fav-btn ${isSaved ? 'is-saved' : ''}"
                data-fav-id="${ev.id}"
                aria-label="${isSaved ? 'お気に入りから削除' : 'お気に入りに追加'}"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </button>
            </div>
            <div class="event-card-body">
              <span class="event-cat-pill">
                ${cat.icon}
                ${cat.label}
              </span>
              <h3 class="event-card-title">${ev.title}</h3>
              <p class="event-card-desc">${ev.excerpt}</p>
              <div class="event-card-meta">
                <div class="meta-row">
                  <span class="meta-venue">📍 ${ev.venue}</span>
                </div>
                <div class="meta-row">
                  <span>🕒 ${ev.time}</span>
                  <span class="meta-price">${ev.price}</span>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* -------------------------------------------------------
     Interactive Mood Guide & Random Gacha
  ------------------------------------------------------- */
  function showMoodRecommendations(heading, matchedEvents) {
    moodResultBox.hidden = false;
    if(!matchedEvents.length){ moodResultBox.textContent='現在、この条件で紹介できるイベントはありません。';return }
    moodResultBox.innerHTML = `
      <div class="mood-result-header">
        <p class="mood-result-heading">${heading}</p>
        <button type="button" class="reset-link" id="close-mood-result">閉じる</button>
      </div>
      <div class="mood-mini-grid">
        ${matchedEvents
          .map((ev) => {
            const cat = CATEGORIES[ev.category];
            return `
              <button type="button" class="mood-mini-card" data-event-id="${ev.id}">
                <div class="mood-mini-thumb">${renderEventMedia(ev)}</div>
                <div class="mood-mini-info">
                  <span class="event-cat-pill" style="color:${cat.color}; background:${cat.bg}; margin-bottom:2px;">${cat.label}</span>
                  <h4>${ev.title}</h4>
                  <span>📅 ${ev.dateLabel}</span>
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  /* -------------------------------------------------------
     Real Interactive Shop & Facility Map (Leaflet + OSM)
  ------------------------------------------------------- */
  function getGoogleMapsUrl(ev) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.raw.venue+" "+ev.raw.address)}`;
  }

  function initRealMap() {
    if (!realMapEl) return;

    if(!EVENTS.some(e=>e.coords)){realMapEl.textContent='地図表示用の座標がありません。';return}
    if (typeof window.L === 'undefined') {
      realMapEl.innerHTML = `
        <div class="map-fallback">
          <p>地図ライブラリの読み込みに失敗しました。右側の一覧からGoogleマップで各店舗の場所を開けます。</p>
        </div>
      `;
      return;
    }

    leafletMap = window.L.map(realMapEl, {
      scrollWheelZoom: false
    }).setView([35.301, 135.131], 13);

    const tiles=window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(leafletMap);

    EVENTS.forEach((ev) => {
      const cat = CATEGORIES[ev.category];
      if(!ev.coords)return;
      const markerIcon = window.L.divIcon({
        className: 'custom-leaflet-pin',
        html: `<div class="leaflet-pin-badge" style="--pin-color:${cat.color};">${cat.icon}</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -34]
      });

      const marker = window.L.marker([ev.lat, ev.lng], { icon: markerIcon }).addTo(leafletMap);
      marker.bindPopup(`
        <div class="map-popup-card">
          <span class="map-popup-cat" style="color:${cat.color}; background:${cat.bg};">${cat.label}</span>
          <strong class="map-popup-venue">${ev.venue}</strong>
          <p class="map-popup-addr">📍 ${ev.address}</p>
          <p class="map-popup-title">イベント：${ev.title}</p>
          <div class="map-popup-actions">
            <button type="button" class="map-popup-detail-btn" data-popup-event="${ev.id}">詳細を見る</button>
            <a href="${getGoogleMapsUrl(ev)}" target="_blank" rel="noopener noreferrer" class="map-popup-gmap-link">Googleマップ</a>
          </div>
        </div>
      `);

      marker.on('click', () => {
        renderShopMapPanel(ev.id);
      });

      mapMarkers[ev.id] = marker;
    });

    const pins=EVENTS.filter(e=>e.coords).map(e=>[e.lat,e.lng]);
    leafletMap.fitBounds(pins,{padding:[22,22],maxZoom:15});

    tiles?.once('tileerror',()=>{document.getElementById('mapNote').textContent='地図の一部を表示できません。店舗一覧も利用できます。'});
    // Ensure proper tile sizing after scroll reveal
    setTimeout(() => {
      if (leafletMap) leafletMap.invalidateSize();
    }, 600);
  }

  function focusShopOnMap(eventId) {
    const ev = EVENTS.find((item) => item.id === eventId);
    if (!ev) return;

    renderShopMapPanel(eventId);
    if (leafletMap && mapMarkers[eventId]) {
      leafletMap.invalidateSize();
      leafletMap.flyTo([ev.lat, ev.lng], 15, { duration: 0.7 });
      mapMarkers[eventId].openPopup();
    }
  }

  function renderShopMapPanel(selectedId) {
    state.selectedMapEventId = selectedId;
    const selected = EVENTS.find((ev) => ev.id === selectedId) || EVENTS[0];
    if(!selected){areaDetailPanel.textContent='掲載中のイベント会場はありません。';return}
    const selectedCat = CATEGORIES[selected.category];

    areaDetailPanel.innerHTML = `
      <div class="shop-map-selected">
        <span class="area-panel-badge" style="background:${selectedCat.color};">${selectedCat.label}</span>
        <h3 class="area-panel-title">${selected.venue}</h3>
        <p class="shop-map-addr">📍 ${selected.address}</p>
        <div class="shop-map-actions">
          <a href="${getGoogleMapsUrl(selected)}" target="_blank" rel="noopener noreferrer" class="shop-gmap-btn">
            Googleマップで場所を見る ↗
          </a>
          <button type="button" class="shop-detail-btn" data-event-id="${selected.id}">
            イベント詳細
          </button>
        </div>
      </div>

      <div class="shop-list-header">お店・施設一覧（押すと地図が移動します）</div>
      <div class="shop-list-scroll">
        ${EVENTS.map((ev) => {
          const cat = CATEGORIES[ev.category];
          const isActive = ev.id === selected.id;
          return `
            <button type="button" class="shop-list-item ${isActive ? 'is-active' : ''}" data-map-shop="${ev.id}">
              <span class="shop-dot" style="background:${cat.color};"></span>
              <span class="shop-item-text">
                <strong>${ev.venue}</strong>
                <small>${cat.label} ・ ${ev.address}</small>
              </span>
              <span class="shop-item-arrow" aria-hidden="true">📍</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  /* -------------------------------------------------------
     Favorites & Drawer
  ------------------------------------------------------- */
  function updateFavoritesUI() {
    favoritesCountEl.textContent = state.favorites.length;

    const savedEvents = EVENTS.filter((ev) => state.favorites.includes(ev.id));
    if (savedEvents.length === 0) {
      favoritesListEl.innerHTML = `
        <div class="empty-state" style="padding:36px 18px;">
          <div class="empty-icon">💛</div>
          <h4 style="margin:0 0 6px;">まだ保存したイベントがありません</h4>
          <p style="margin:0; font-size:0.86rem; color:var(--text-muted);">気になるイベントの「♡」ボタンをタップして、週末のお出かけプランを作ろう！</p>
        </div>
      `;
      return;
    }

    favoritesListEl.innerHTML = savedEvents
      .map((ev) => {
        const cat = CATEGORIES[ev.category];
        return `
          <div class="drawer-fav-item">
            <div class="drawer-fav-thumb">${renderEventMedia(ev)}</div>
            <div class="drawer-fav-info" tabindex="0" role="button" data-event-id="${ev.id}">
              <small style="color:${cat.color}; font-weight:800;">${cat.label} ・ ${ev.dateLabel}</small>
              <strong>${ev.title}</strong>
              <small>📍 ${ev.venue}</small>
            </div>
            <button type="button" class="drawer-remove-btn" data-remove-fav="${ev.id}" aria-label="削除">✕</button>
          </div>
        `;
      })
      .join('');
  }

  function toggleFavorite(eventId) {
    const exists = state.favorites.includes(eventId);
    if (exists) {
      state.favorites = state.favorites.filter((id) => id !== eventId);
      showToast('「行きたいリスト」から外しました');
    } else {
      state.favorites = [...state.favorites, eventId];
      showToast('❤️ 「行きたいリスト」に保存しました！');
    }
    saveFavorites();
    updateFavoritesUI();
    renderEventsGrid();
  }

  /* -------------------------------------------------------
     Event Detail Modal + .ics Download
  ------------------------------------------------------- */
  let previousFocus;
  function openEventModal(eventId) {
    if(eventModal.hidden)previousFocus=document.activeElement;
    const ev = EVENTS.find((item) => item.id === eventId);
    if (!ev) return;

    const cat = CATEGORIES[ev.category];
    const isSaved = state.favorites.includes(ev.id);

    modalBody.innerHTML = `
      <div class="modal-hero-img">${renderEventMedia(ev)}</div>
      <div class="modal-content">
        <span class="event-cat-pill" style="color:${cat.color}; background:${cat.bg};">
          ${cat.icon}
          ${cat.label}
        </span>
        <h2 id="modal-title" class="modal-title">${ev.title}</h2>
        <p class="modal-description">${ev.excerpt}</p>

        <div class="modal-highlights" ${ev.highlights.length?"":"hidden"}>
          <h4>✨ ここが推しポイント！</h4>
          <ul>
            ${ev.highlights.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>

        <div class="modal-info-grid">
          <div class="modal-info-item">
            <small>開催日程</small>
            <strong>${ev.dateLabel}</strong>
          </div>
          <div class="modal-info-item">
            <small>開催時間</small>
            <strong>${ev.time}</strong>
          </div>
          <div class="modal-info-item">
            <small>会場・スポット</small>
            <strong>${ev.venue}（${ev.address}）</strong>
          </div>
          <div class="modal-info-item">
            <small>料金・参加費 / 主催</small>
            <strong>${ev.price} ｜ ${ev.organizer}</strong>
          </div>
        </div>

        <p>${ev.source?'<a href="'+ev.source+'" target="_blank" rel="noopener noreferrer">情報元で詳細を確認 ↗</a>':'情報元未登録'}　${ev.updatedAt?'最終確認 '+ev.updatedAt:''}</p>
        <div class="modal-actions">
          <button type="button" class="modal-action-btn ${isSaved ? 'is-saved' : 'is-primary'}" id="modal-fav-btn" data-event-id="${ev.id}">
            ${isSaved ? '❤️ 行きたい！に保存済み' : '🤍 行きたい！に保存する'}
          </button>
          <a href="${getGoogleMapsUrl(ev)}" target="_blank" rel="noopener noreferrer" class="modal-action-btn" style="text-decoration:none;">
            📍 Googleマップで場所を見る
          </a>
          <button type="button" class="modal-action-btn" id="modal-ics-btn" data-event-id="${ev.id}">
            📅 カレンダーに追加 (.ics)
          </button>
          <button type="button" class="modal-action-btn" id="modal-share-btn" data-event-id="${ev.id}">
            🔗 情報をコピー
          </button>
        </div>
      </div>
    `;

    eventModal.hidden = false;
    modalCloseBtn.focus({preventScroll:true});
    document.body.style.overflow = 'hidden';
  }

  function closeEventModal() {
    eventModal.hidden = true;
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    if (favoritesDrawer.hidden) {
      document.body.style.overflow = '';
    }
  }

  function downloadICS(event) {
    const icsContent=Navi.calendar(event);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.id}.ics`;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    showToast('📅 カレンダーファイル (.ics) の保存を要求しました');
  }

  /* -------------------------------------------------------
     Toast Notification
  ------------------------------------------------------- */
  function showToast(message) {
    clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.hidden = false;
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  /* -------------------------------------------------------
     Reset Filters Helper
  ------------------------------------------------------- */
  function resetAllFilters() {
    state.category = 'all';
    state.area = 'all';
    state.search = ''; state.sort=sortSelect.value='featured';
    if(document.getElementById('search-scope').value==='events')searchInput.value = '';
    renderCategoryTabs();
    renderAreaPills();
    renderEventsGrid();
  }

  /* -------------------------------------------------------
     Event Bindings
  ------------------------------------------------------- */
  function bindEvents() {

    // Search
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if(document.getElementById('search-scope').value==='stores'){if(state.search){state.search='';renderEventsGrid()}return;}
      state.search = searchInput.value;
      renderEventsGrid();
      document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
    });

    searchInput.addEventListener('input', () => {
      if(document.getElementById('search-scope').value==='stores'){if(state.search){state.search='';renderEventsGrid()}return;}
      state.search = searchInput.value;
      renderEventsGrid();
    });

    // Top Genre Directory Index
    function jumpToCategory(categoryId) {
      state.category = categoryId || 'all';
      renderCategoryTabs();
      renderEventsGrid();
      document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
    }

    genreIndexGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-index-cat]');
      if (card) jumpToCategory(card.dataset.indexCat);
    });

    if (genreAllBtn) {
      genreAllBtn.addEventListener('click', () => {resetAllFilters();jumpToCategory('all')});
    }

    // Mood Guide
    moodChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const mood = chip.dataset.mood;
        moodChips.forEach((c) => c.classList.toggle('is-active', c === chip));
        const matched = EVENTS.filter((ev) => ev.category === mood || (mood === 'festival' && ev.category === 'culture')).slice(0, 3);
        showMoodRecommendations(`✨ 「${chip.querySelector('strong').textContent}」気分におすすめ！`, matched);
      });
    });

    randomPickBtn.addEventListener('click', () => {
      moodChips.forEach((c) => c.classList.remove('is-active'));
      const shuffled = Navi.sample(EVENTS);
      showMoodRecommendations('🎲 おまかせガチャの結果！おすすめのお出かけ先はこちら', shuffled);
    });

    moodResultBox.addEventListener('click', (e) => {
      if (e.target.id === 'close-mood-result') {
        moodResultBox.hidden = true;
        moodChips.forEach((c) => c.classList.remove('is-active'));
        return;
      }
      const card = e.target.closest('[data-event-id]');
      if (card) openEventModal(card.dataset.eventId);
    });

    // Category Tabs & Area Pills
    categoryTabsEl.addEventListener('click', (e) => {
      const tab = e.target.closest('.category-tab');
      if (!tab) return;
      state.category = tab.dataset.category;
      renderCategoryTabs();
      renderEventsGrid();
    });

    areaPillsEl.addEventListener('click', (e) => {
      const pill = e.target.closest('.area-pill');
      if (!pill) return;
      state.area = pill.dataset.area;
      renderAreaPills();
      renderEventsGrid();
    });

    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      renderEventsGrid();
    });

    resetFiltersBtn.addEventListener('click', resetAllFilters);
    emptyResetBtn.addEventListener('click', resetAllFilters);

    // Pickup & Main Grid clicks + keyboard activation
    pickupGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-event-id]');
      if (card) openEventModal(card.dataset.eventId);
    });
    pickupGrid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('[data-event-id]');
        if (card) {
          e.preventDefault();
          openEventModal(card.dataset.eventId);
        }
      }
    });

    eventsGrid.addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-fav-id]');
      if (favBtn) {
        e.stopPropagation();
        toggleFavorite(favBtn.dataset.favId);
        return;
      }
      const card = e.target.closest('[data-event-id]');
      if (card) openEventModal(card.dataset.eventId);
    });
    eventsGrid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('[data-fav-id]')) return;
        const card = e.target.closest('[data-event-id]');
        if (card) {
          e.preventDefault();
          openEventModal(card.dataset.eventId);
        }
      }
    });

    // Real Map & Shop Directory Panel
    if (realMapEl) {
      realMapEl.addEventListener('click', (e) => {
        const popupBtn = e.target.closest('[data-popup-event]');
        if (popupBtn) openEventModal(popupBtn.dataset.popupEvent);
      });
    }

    areaDetailPanel.addEventListener('click', (e) => {
      const shopBtn = e.target.closest('[data-map-shop]');
      if (shopBtn) {
        focusShopOnMap(shopBtn.dataset.mapShop);
        return;
      }
      const eventItem = e.target.closest('[data-event-id]');
      if (eventItem) {
        openEventModal(eventItem.dataset.eventId);
      }
    });

    // Footer Category Links
    footerCatLinks.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category;
        renderCategoryTabs();
        renderEventsGrid();
        document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Modal Actions
    modalCloseBtn.addEventListener('click', closeEventModal);
    eventModal.addEventListener('click', (e) => {
      if (e.target === eventModal) closeEventModal();
    });

    modalBody.addEventListener('click', async (e) => {
      const favBtn = e.target.closest('#modal-fav-btn');
      if (favBtn) {
        const id = favBtn.dataset.eventId;
        toggleFavorite(id);
        openEventModal(id);
        return;
      }

      const icsBtn = e.target.closest('#modal-ics-btn');
      if (icsBtn) {
        const ev = EVENTS.find((item) => item.id === icsBtn.dataset.eventId);
        if (ev) downloadICS(ev);
        return;
      }

      const shareBtn = e.target.closest('#modal-share-btn');
      if (shareBtn) {
        const ev = EVENTS.find((item) => item.id === shareBtn.dataset.eventId);
        if(!ev)return;
        const message=(data.demo?'【デモ】':'')+ev.raw.title+'｜'+ev.dateLabel+' '+ev.time+' @ '+ev.raw.venue;
        try{await navigator.clipboard.writeText(message);showToast('コピーしました')}
        catch{
          let box=modalBody.querySelector('textarea');
          if(!box){box=document.createElement('textarea');box.readOnly=true;box.style.width='100%';box.setAttribute('aria-label','手動コピー用');shareBtn.after(box)}
          box.value=message;box.focus();box.select();showToast('選択した文字を手動でコピーしてください');
        }
      }
    });

    // Favorites Drawer
    function openDrawer() {
      favoritesDrawer.hidden = false; drawerCloseBtn.focus();
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      favoritesDrawer.hidden = true; openFavoritesBtn.focus();
      if (eventModal.hidden) {
        document.body.style.overflow = '';
      }
    }

    openFavoritesBtn.addEventListener('click', openDrawer);
    drawerCloseBtn.addEventListener('click', closeDrawer);
    favoritesDrawer.addEventListener('click', (e) => {
      if (e.target === favoritesDrawer) closeDrawer();
    });

    favoritesListEl.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-fav]');
      if (removeBtn) {
        toggleFavorite(removeBtn.dataset.removeFav);
        return;
      }
      const infoItem = e.target.closest('[data-event-id]');
      if (infoItem) {
        closeDrawer();
        openEventModal(infoItem.dataset.eventId);
      }
    });

    favoritesListEl.addEventListener('keydown',e=>{if(e.target.matches('.drawer-fav-info')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}});
    // Global Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!eventModal.hidden) closeEventModal();
        if (!favoritesDrawer.hidden) closeDrawer();
      }
    });
  }

  /* -------------------------------------------------------
     Initialize App
  ------------------------------------------------------- */
  function init() {
    renderGenreIndex();
    renderPickups();
    renderCategoryTabs();
    renderAreaPills();
    renderEventsGrid();
    renderShopMapPanel(state.selectedMapEventId);
    const showMap=()=>{try{initRealMap()}catch{realMapEl.textContent="店舗一覧をご利用ください"}}; if(window.L)showMap();else{realMapEl.textContent="地図を読み込んでいます…";document.getElementById("leaflet-lib").addEventListener("load",showMap,{once:true});setTimeout(()=>{if(!window.L)showMap()},4000)}
    updateFavoritesUI();
    bindEvents();
    initScrollReveal();
    document.addEventListener('keydown',ev=>{
      if(ev.key!=='Tab')return;
      const root=!eventModal.hidden?eventModal:!favoritesDrawer.hidden?favoritesDrawer:null;
      if(!root)return;
      const items=[...root.querySelectorAll('button,a,textarea')].filter(x=>x.getClientRects().length);
      if(!items.length)return;
      const first=items[0],last=items.at(-1);
      if(!root.contains(ev.target)||(ev.shiftKey?ev.target===first:ev.target===last)){ev.preventDefault();(ev.shiftKey?last:first).focus()}
    });
    document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById(a.hash.slice(1))?.scrollIntoView()});
  }

  init();
}
