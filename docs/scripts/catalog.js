/* =========================================================
   FUKUCHIYAMA NAVI — Categories, Areas & Events Dataset
   ========================================================= */

window.FUKUCHIYAMA_DATA = (() => {
  const CATEGORIES = {
    all: {
      id: 'all',
      label: 'すべて',
      subtitle: 'すべてのイベントを見る',
      color: '#1E293B',
      bg: '#EEF2F6',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`
    },
    gourmet: {
      id: 'gourmet',
      label: 'グルメ・カフェ',
      subtitle: 'カフェ・スイーツ・コーヒーなど',
      color: '#E85D3F',
      bg: '#FFF1ED',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`
    },
    shopping: {
      id: 'shopping',
      label: 'ショッピング',
      subtitle: 'マルシェ・雑貨・お買い物',
      color: '#D97706',
      bg: '#FEF7E6',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`
    },
    onsen: {
      id: 'onsen',
      label: '温泉・癒し',
      subtitle: '天然温泉・ゆず湯・サウナ',
      color: '#0284C7',
      bg: '#ECFAFF',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14s-1.5-2-1.5-4.5S8 5 8 5"/><path d="M12 14s-1.5-2-1.5-4.5S12 5 12 5"/><path d="M16 14s-1.5-2-1.5-4.5S16 5 16 5"/><path d="M3 18c2.5 2 5.5 2 9 2s6.5 0 9-2"/><path d="M5 16c2 1.2 4.5 1.5 7 1.5s5-.3 7-1.5"/></svg>`
    },
    sports: {
      id: 'sports',
      label: 'スポーツ',
      subtitle: 'スポーツ用品店・ジムなど',
      color: '#059669',
      bg: '#ECFDF5',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M4 17l4-4 3 2 4-5 4 3"/><path d="M10 21l2-5"/></svg>`
    },
    festival: {
      id: 'festival',
      label: '地域イベント',
      subtitle: '夜市・ライトアップ・お祭り',
      color: '#7C3AED',
      bg: '#F5F0FF',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v3"/><rect x="7" y="5" width="10" height="12" rx="5"/><path d="M7 9h10"/><path d="M7 13h10"/><path d="M12 17v4"/></svg>`
    },
    culture: {
      id: 'culture',
      label: '体験・カルチャー',
      subtitle: '陶芸・工作・星空観察など',
      color: '#DB2777',
      bg: '#FDF0F6',
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z"/></svg>`
    }
  };

  const AREAS = {
    all: {
      id: 'all',
      label: '全エリア'
    },
    castle: {
      id: 'castle',
      label: '福知山城・駅周辺',
      color: '#E85D3F',
      badge: '城下町＆街歩きゾーン',
      description: 'シンボル・福知山城を中心に、ゆらのガーデン、新町商店街、個性豊かなカフェやベーカリーが集まる賑わいエリア。電車でも徒歩でも巡りやすいのが魅力！'
    },
    sandanike: {
      id: 'sandanike',
      label: '三段池・ゆらの周辺',
      color: '#059669',
      badge: '森とパークのアクティブゾーン',
      description: '広大な芝生広場や池、動物園・児童科学館・体育館がそろう市民の憩いの森。週末の朝ヨガ、マルシェ、ファミリー向けイベントが盛りだくさん。'
    },
    oeyama: {
      id: 'oeyama',
      label: '大江山・由良川',
      color: '#7C3AED',
      badge: '絶景＆カルチャーゾーン',
      description: '鬼伝説が残るロマンあふれる大江山と、ゆったり流れる由良川沿いエリア。トレイルイベントやリバーサイドのアウトドアイベントが人気。'
    },
    yakuno: {
      id: 'yakuno',
      label: '夜久野・三和・温泉',
      color: '#0284C7',
      badge: '癒やし＆高原リトリートゾーン',
      description: '天然温泉や豊かな里山風景に癒やされる郊外エリア。冬のゆず湯やサウナ、道の駅マルシェ、満天の星空観察会など非日常の休日を。'
    }
  };

  // Custom editorial SVG illustrations for events without photos (creates a rich magazine mix!)
  const ILLUSTRATED_ART = {
    castle_night: `
      <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#1E1B4B"/>
            <stop offset="65%" stop-color="#4C1D95"/>
            <stop offset="100%" stop-color="#9D174D"/>
          </linearGradient>
          <radialGradient id="castleGlow" cx="50%" cy="55%" r="48%">
            <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="480" height="360" fill="url(#skyNight)"/>
        <circle cx="385" cy="72" r="28" fill="#FEF3C7"/>
        <circle cx="84" cy="64" r="2.5" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="148" cy="42" r="2" fill="#FFFFFF" opacity="0.7"/>
        <circle cx="290" cy="52" r="2.5" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="435" cy="118" r="2" fill="#FFFFFF" opacity="0.7"/>
        <ellipse cx="240" cy="215" rx="185" ry="120" fill="url(#castleGlow)"/>
        <path d="M0 315 Q120 265 240 288 Q360 265 480 305 L480 360 L0 360 Z" fill="#1E293B"/>
        <!-- Castle Stone Base -->
        <path d="M148 296 L176 226 L304 226 L332 296 Z" fill="#64748B"/>
        <path d="M156 296 L181 230 L299 230 L324 296 Z" fill="#94A3B8"/>
        <!-- Castle Keep -->
        <rect x="195" y="180" width="90" height="46" fill="#FFFBEB"/>
        <path d="M180 183 L240 155 L300 183 Z" fill="#0F172A"/>
        <rect x="208" y="142" width="64" height="32" fill="#FFFBEB"/>
        <path d="M196 144 L240 118 L284 144 Z" fill="#0F172A"/>
        <rect x="221" y="108" width="38" height="24" fill="#FFFBEB"/>
        <path d="M210 110 L240 84 L270 110 Z" fill="#0F172A"/>
        <!-- Warm Illuminated Windows & Bamboo Lanterns -->
        <rect x="232" y="116" width="6" height="9" fill="#F59E0B"/>
        <rect x="242" y="116" width="6" height="9" fill="#F59E0B"/>
        <circle cx="132" cy="306" r="8" fill="#FBBF24"/>
        <circle cx="172" cy="312" r="9" fill="#F59E0B"/>
        <circle cx="310" cy="312" r="9" fill="#F59E0B"/>
        <circle cx="352" cy="304" r="8" fill="#FBBF24"/>
      </svg>
    `,
    pottery_craft: `
      <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="360" fill="#FDF2F8"/>
        <circle cx="395" cy="75" r="56" fill="#FBCFE8" opacity="0.65"/>
        <circle cx="88" cy="275" r="78" fill="#FCE7F3"/>
        <!-- Wooden Craft Table -->
        <rect x="0" y="252" width="480" height="108" fill="#F5D0A9"/>
        <rect x="0" y="252" width="480" height="10" fill="#E6B88A"/>
        <!-- Indigo Fabric Hanging -->
        <rect x="52" y="42" width="110" height="165" rx="10" fill="#312E81"/>
        <circle cx="107" cy="95" r="22" stroke="#E0E7FF" stroke-width="3.5" stroke-dasharray="6 4"/>
        <circle cx="107" cy="155" r="15" stroke="#A5B4FC" stroke-width="3"/>
        <!-- Ceramic Vases & Bowls -->
        <ellipse cx="265" cy="252" rx="54" ry="12" fill="#D97706" opacity="0.25"/>
        <path d="M235 162 C215 190, 215 235, 240 250 L290 250 C315 235, 315 190, 295 162 Z" fill="#DB2777"/>
        <ellipse cx="265" cy="162" rx="30" ry="8" fill="#BE185D"/>
        <path d="M335 208 C328 232, 336 248, 355 252 L395 252 C414 248, 422 232, 415 208 Z" fill="#0284C7"/>
        <ellipse cx="375" cy="208" rx="40" ry="9" fill="#0369A1"/>
        <!-- Botanical Branch -->
        <path d="M265 160 Q282 110 318 78" stroke="#059669" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="292" cy="108" rx="14" ry="7" transform="rotate(-25 292 108)" fill="#34D399"/>
        <ellipse cx="314" cy="84" rx="12" ry="6" transform="rotate(15 314 84)" fill="#10B981"/>
      </svg>
    `,
    coffee_arcade: `
      <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="360" fill="#FFF7ED"/>
        <circle cx="115" cy="95" r="70" fill="#FFEDD5"/>
        <!-- Retro Machiya Cafe Storefront -->
        <rect x="75" y="100" width="330" height="205" rx="14" fill="#FFFFFF" stroke="#9A3412" stroke-width="4"/>
        <!-- Striped Awning -->
        <path d="M62 128 L88 86 H392 L418 128 Z" fill="#E85D3F"/>
        <path d="M128 86 L112 128 H152 L162 86 Z" fill="#FFF7ED"/>
        <path d="M210 86 L205 128 H245 L248 86 Z" fill="#FFF7ED"/>
        <path d="M294 86 L300 128 H340 L330 86 Z" fill="#FFF7ED"/>
        <!-- Warm Window & Coffee Cup Sign -->
        <rect x="108" y="152" width="145" height="96" rx="10" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/>
        <rect x="280" y="152" width="90" height="153" rx="8" fill="#78350F"/>
        <circle cx="354" cy="230" r="5" fill="#FBBF24"/>
        <!-- Big Illustrated Coffee Cup -->
        <path d="M152 190 H208 V215 C208 228, 196 238, 180 238 C164 238, 152 228, 152 215 Z" fill="#E85D3F"/>
        <path d="M208 196 H216 C223 196, 223 214, 216 214 H208" stroke="#E85D3F" stroke-width="4"/>
        <path d="M170 178 Q166 168 172 160" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
        <path d="M188 178 Q184 168 190 160" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
        <!-- Pavement -->
        <rect x="0" y="305" width="480" height="55" fill="#FDE68A" opacity="0.45"/>
      </svg>
    `,
    stargazing_camp: `
      <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="starSky" x1="0" y1="0" x2="0" y2="360" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#0F172A"/>
            <stop offset="70%" stop-color="#1E3A8A"/>
            <stop offset="100%" stop-color="#0284C7"/>
          </linearGradient>
        </defs>
        <rect width="480" height="360" fill="url(#starSky)"/>
        <!-- Milky Way Dots -->
        <circle cx="85" cy="60" r="3" fill="#FEF08A"/>
        <circle cx="155" cy="95" r="2" fill="#FFFFFF"/>
        <circle cx="220" cy="48" r="3.5" fill="#FDE68A"/>
        <circle cx="288" cy="82" r="2" fill="#FFFFFF"/>
        <circle cx="355" cy="46" r="2.5" fill="#BAE6FD"/>
        <circle cx="412" cy="98" r="3" fill="#FEF08A"/>
        <path d="M110 130 L170 95 L220 48 L288 82" stroke="#7DD3FC" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.6"/>
        <!-- Mountains & Tent -->
        <path d="M0 305 L125 205 L245 280 L360 195 L480 285 L480 360 L0 360 Z" fill="#0F766E"/>
        <path d="M0 320 Q240 270 480 320 L480 360 L0 360 Z" fill="#064E3B"/>
        <!-- Glowing Tent -->
        <path d="M190 315 L245 232 L300 315 Z" fill="#F59E0B"/>
        <path d="M225 315 L245 262 L265 315 Z" fill="#FEF3C7"/>
        <!-- Telescope -->
        <line x1="350" y1="315" x2="365" y2="265" stroke="#E2E8F0" stroke-width="4" stroke-linecap="round"/>
        <line x1="380" y1="315" x2="365" y2="265" stroke="#E2E8F0" stroke-width="4" stroke-linecap="round"/>
        <rect x="342" y="248" width="48" height="14" rx="5" transform="rotate(-25 342 248)" fill="#FFFFFF"/>
      </svg>
    `,
    river_cycle: `
      <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="360" fill="#ECFDF5"/>
        <circle cx="390" cy="74" r="36" fill="#FDE68A"/>
        <path d="M0 205 Q130 135 255 185 Q380 125 480 180 L480 270 L0 270 Z" fill="#6EE7B7"/>
        <!-- Yura River -->
        <path d="M0 245 Q160 220 320 250 T480 240 L480 315 L0 315 Z" fill="#38BDF8"/>
        <path d="M40 270 Q130 262 210 272" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
        <path d="M290 276 Q375 268 450 278" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
        <!-- Riverside Trail -->
        <rect x="0" y="305" width="480" height="55" fill="#FEF3C7"/>
        <!-- Bicycle Illustration -->
        <circle cx="195" cy="296" r="24" stroke="#059669" stroke-width="5" fill="#FFFFFF"/>
        <circle cx="285" cy="296" r="24" stroke="#059669" stroke-width="5" fill="#FFFFFF"/>
        <path d="M195 296 L232 260 H268 L285 296 M232 260 L244 296 H195" stroke="#047857" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="235" cy="236" r="10" fill="#F59E0B"/>
      </svg>
    `,
    winter_book_beer: `
      <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="360" fill="#F5F3FF"/>
        <circle cx="110" cy="80" r="65" fill="#EDE9FE"/>
        <circle cx="380" cy="260" r="85" fill="#FCE7F3"/>
        <!-- Bookshelf & Warm Lamp -->
        <rect x="88" y="96" width="142" height="175" rx="12" fill="#FFFFFF" stroke="#7C3AED" stroke-width="4"/>
        <rect x="108" y="122" width="18" height="56" rx="3" fill="#E85D3F"/>
        <rect x="130" y="130" width="20" height="48" rx="3" fill="#F59E0B"/>
        <rect x="154" y="118" width="18" height="60" rx="3" fill="#059669"/>
        <rect x="176" y="128" width="22" height="50" rx="3" fill="#0284C7"/>
        <line x1="100" y1="180" x2="218" y2="180" stroke="#7C3AED" stroke-width="4"/>
        <rect x="112" y="198" width="94" height="54" rx="8" fill="#FEF3C7"/>
        <!-- Craft Drink & Snack -->
        <rect x="275" y="160" width="95" height="110" rx="14" fill="#F59E0B"/>
        <path d="M275 182 Q295 166 322 178 Q348 164 370 182 V160 C370 148, 275 148, 275 160 Z" fill="#FFFFFF"/>
        <path d="M370 186 H386 C398 186, 398 234, 386 234 H370" stroke="#F59E0B" stroke-width="8"/>
        <rect x="0" y="271" width="480" height="89" fill="#DDD6FE" opacity="0.55"/>
      </svg>
    `,
    science_lantern: `
      <svg viewBox="0 0 480 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="480" height="360" fill="#FDF2F8"/>
        <circle cx="240" cy="175" r="120" fill="#FDE68A" opacity="0.45"/>
        <circle cx="240" cy="175" r="82" fill="#FEF08A" opacity="0.65"/>
        <!-- Hanging Craft Lanterns -->
        <line x1="150" y1="0" x2="150" y2="115" stroke="#9D174D" stroke-width="3"/>
        <rect x="115" y="115" width="70" height="90" rx="28" fill="#F472B6" stroke="#BE185D" stroke-width="3"/>
        <circle cx="150" cy="160" r="16" fill="#FEF9C3"/>
        <line x1="250" y1="0" x2="250" y2="90" stroke="#9D174D" stroke-width="3"/>
        <rect x="206" y="90" width="88" height="118" rx="34" fill="#FBBF24" stroke="#B45309" stroke-width="3.5"/>
        <circle cx="250" cy="148" r="24" fill="#FFFFFF" opacity="0.9"/>
        <path d="M250 128 L256 142 L270 142 L259 151 L263 165 L250 156 L237 165 L241 151 L230 142 L244 142 Z" fill="#F59E0B"/>
        <line x1="345" y1="0" x2="345" y2="132" stroke="#9D174D" stroke-width="3"/>
        <rect x="312" y="132" width="66" height="82" rx="26" fill="#38BDF8" stroke="#0369A1" stroke-width="3"/>
        <circle cx="345" cy="173" r="15" fill="#FEF9C3"/>
        <!-- Craft Desk -->
        <rect x="0" y="280" width="480" height="80" fill="#FCE7F3"/>
        <circle cx="95" cy="256" r="14" fill="#F43F5E" opacity="0.6"/>
        <circle cx="385" cy="262" r="18" fill="#A855F7" opacity="0.45"/>
      </svg>
    `
  };

  function renderEventMedia(event) {
    if (event.image) {
      return `<img src="${event.image}" alt="${event.title}" loading="lazy" />`;
    }
    return ILLUSTRATED_ART[event.artKey] || ILLUSTRATED_ART.castle_night;
  }

  return {
    CATEGORIES,
    AREAS,

    renderEventMedia
  };
})();
