// Self-contained 3D-style SVG category icons matching the Category Breakdown design

(() => {
  const ICON_SVGS = {
    transfers: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="tr-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#86efac" />
            <stop offset="100%" stop-color="#22c55e" />
          </linearGradient>
          <linearGradient id="tr-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#15803d" />
            <stop offset="100%" stop-color="#166534" />
          </linearGradient>
        </defs>
        <g transform="rotate(-14 32 32)">
          <rect x="10" y="29" width="44" height="20" rx="4" fill="url(#tr-side)" />
          <rect x="10" y="24" width="44" height="19" rx="4" fill="#16a34a" />
          <rect x="10" y="18" width="44" height="19" rx="4" fill="url(#tr-top)" />
          <rect x="27" y="18" width="10" height="31" rx="2" fill="#dcfce7" opacity="0.92" />
          <circle cx="32" cy="27.5" r="5" fill="#16a34a" opacity="0.85" />
          <rect x="14" y="22" width="8" height="3" rx="1.5" fill="#14532d" opacity="0.28" />
          <rect x="42" y="30" width="8" height="3" rx="1.5" fill="#14532d" opacity="0.28" />
        </g>
      </svg>
    `,
    "groceries & essentials": `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="gr-bowl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c27a3e" />
            <stop offset="100%" stop-color="#7c3e18" />
          </linearGradient>
          <radialGradient id="gr-apple" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ff6b6b" />
            <stop offset="100%" stop-color="#dc2626" />
          </radialGradient>
        </defs>
        <ellipse cx="26" cy="26" rx="10" ry="10" fill="url(#gr-apple)" />
        <path d="M26 16c1-4 4-6 7-5-1 4-4 6-7 5Z" fill="#22c55e" />
        <path d="M32 28c6-12 16-14 19-6-4 5-10 9-19 10Z" fill="#facc15" />
        <path d="M34 27c4-8 10-10 14-6" stroke="#eab308" stroke-width="1.6" fill="none" stroke-linecap="round" />
        <circle cx="40" cy="28" r="8" fill="#fb923c" />
        <circle cx="19" cy="30" r="6" fill="#4ade80" />
        <path d="M10 31h44c-1 13-10 21-22 21S11 44 10 31Z" fill="url(#gr-bowl)" />
        <ellipse cx="32" cy="31" rx="22" ry="4" fill="#d99457" opacity="0.65" />
        <ellipse cx="32" cy="52" rx="10" ry="2.2" fill="#5c2d10" />
      </svg>
    `,
    "health & wellness": `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="hw-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#94a3b8" />
            <stop offset="50%" stop-color="#e2e8f0" />
            <stop offset="100%" stop-color="#475569" />
          </linearGradient>
          <linearGradient id="hw-plate" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#52525b" />
            <stop offset="100%" stop-color="#18181b" />
          </linearGradient>
        </defs>
        <g transform="rotate(-10 32 32)">
          <rect x="8" y="29" width="48" height="6" rx="3" fill="url(#hw-bar)" />
          <rect x="10" y="20" width="6" height="24" rx="2.5" fill="url(#hw-plate)" />
          <rect x="16" y="16" width="8" height="32" rx="3" fill="#27272a" />
          <rect x="17.5" y="18" width="2" height="28" rx="1" fill="#71717a" opacity="0.45" />
          <rect x="40" y="16" width="8" height="32" rx="3" fill="#27272a" />
          <rect x="41.5" y="18" width="2" height="28" rx="1" fill="#71717a" opacity="0.45" />
          <rect x="48" y="20" width="6" height="24" rx="2.5" fill="url(#hw-plate)" />
        </g>
      </svg>
    `,
    entertainment: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="en-case" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f1f5f9" />
            <stop offset="100%" stop-color="#cbd5e1" />
          </linearGradient>
        </defs>
        <line x1="27" y1="11" x2="32" y2="19" stroke="#64748b" stroke-width="2.4" stroke-linecap="round" />
        <line x1="39" y1="10" x2="33" y2="19" stroke="#64748b" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="27" cy="11" r="2" fill="#94a3b8" />
        <circle cx="39" cy="10" r="2" fill="#94a3b8" />
        <rect x="10" y="18" width="44" height="32" rx="5" fill="#9a3412" />
        <rect x="10" y="18" width="44" height="29" rx="5" fill="url(#en-case)" />
        <clipPath id="tv-screen">
          <rect x="14" y="22" width="28" height="21" rx="2.5" />
        </clipPath>
        <g clip-path="url(#tv-screen)">
          <rect x="14" y="22" width="4.7" height="21" fill="#facc15" />
          <rect x="18.7" y="22" width="4.7" height="21" fill="#22d3ee" />
          <rect x="23.4" y="22" width="4.7" height="21" fill="#4ade80" />
          <rect x="28.1" y="22" width="4.7" height="21" fill="#e879f9" />
          <rect x="32.8" y="22" width="4.7" height="21" fill="#ef4444" />
          <rect x="37.5" y="22" width="4.7" height="21" fill="#3b82f6" />
        </g>
        <rect x="14" y="22" width="28" height="21" rx="2.5" fill="none" stroke="#334155" stroke-width="1.5" />
        <circle cx="47.5" cy="27" r="2.8" fill="#475569" />
        <circle cx="47.5" cy="34.5" r="2.8" fill="#64748b" />
        <rect x="44.5" y="40" width="6" height="2" rx="1" fill="#64748b" />
        <rect x="17" y="50" width="5" height="4" rx="1.5" fill="#64748b" />
        <rect x="42" y="50" width="5" height="4" rx="1.5" fill="#64748b" />
      </svg>
    `,
    "food & dining": `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id="fd-bun" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stop-color="#fdba74" />
            <stop offset="100%" stop-color="#ea580c" />
          </radialGradient>
        </defs>
        <path d="M12 31c0-11 9-17 20-17s20 6 20 17H12Z" fill="url(#fd-bun)" />
        <ellipse cx="24" cy="22" rx="1.8" ry="1.1" fill="#fef3c7" transform="rotate(-18 24 22)" />
        <ellipse cx="32" cy="19" rx="1.8" ry="1.1" fill="#fef3c7" />
        <ellipse cx="40" cy="23" rx="1.8" ry="1.1" fill="#fef3c7" transform="rotate(18 40 23)" />
        <path d="M10 31c4 3 8 0 11 2s7 0 11 2 7 0 11 2 8-1 11-2c1 2 0 4-3 4H13c-3 0-4-2-3-8Z" fill="#4ade80" />
        <path d="M12 35h40l-4 6-6-3-7 4-7-4-8 3-8-6Z" fill="#facc15" />
        <rect x="11" y="38" width="42" height="6" rx="3" fill="#7c2d12" />
        <path d="M13 44h38c0 5-4 8-10 8H23c-6 0-10-3-10-8Z" fill="#f59e0b" />
      </svg>
    `,
    "shopping & lifestyle": `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="sh-bag" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e879f9" />
            <stop offset="100%" stop-color="#9333ea" />
          </linearGradient>
          <linearGradient id="sh-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c084fc" />
            <stop offset="100%" stop-color="#7e22ce" />
          </linearGradient>
        </defs>
        <path d="M23 23v-4a9 9 0 0 1 18 0v4" fill="none" stroke="#9333ea" stroke-width="4" stroke-linecap="round" />
        <path d="M15 22h34l4 27a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4l4-27Z" fill="url(#sh-bag)" />
        <path d="M19 22h26l3 27a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3l3-27Z" fill="url(#sh-front)" opacity="0.65" />
        <circle cx="24" cy="27" r="2" fill="#f5d0fe" />
        <circle cx="40" cy="27" r="2" fill="#f5d0fe" />
        <path d="M26 39c0-3 2.7-5 6-5s6 2 6 5" fill="none" stroke="#faf5ff" stroke-width="2.5" stroke-linecap="round" />
      </svg>
    `,
    fuel: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="fu-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#60a5fa" />
            <stop offset="100%" stop-color="#3730a3" />
          </linearGradient>
        </defs>
        <path d="M40 24h5a4 4 0 0 1 4 4v14a3 3 0 0 1-6 0V33" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round" />
        <rect x="46" y="18" width="5" height="9" rx="2" fill="#4f46e5" />
        <rect x="14" y="12" width="26" height="40" rx="5" fill="url(#fu-body)" />
        <rect x="18" y="17" width="18" height="12" rx="2.5" fill="#eff6ff" />
        <rect x="21" y="21" width="12" height="3" rx="1.5" fill="#6366f1" />
        <circle cx="27" cy="39" r="4" fill="#c7d2fe" opacity="0.9" />
        <rect x="11" y="49" width="32" height="5" rx="2.5" fill="#1e1b4b" />
      </svg>
    `,
    "bills & utilities": `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="bi-paper" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f0f9ff" />
            <stop offset="100%" stop-color="#bae6fd" />
          </linearGradient>
        </defs>
        <g transform="rotate(-7 32 32)">
          <path d="M18 11h28v41l-4.5-3.2L37 52l-5-3.2L27 52l-4.5-3.2L18 52V11Z" fill="url(#bi-paper)" stroke="#7dd3fc" stroke-width="1.5" stroke-linejoin="round" />
          <rect x="23" y="17" width="18" height="4" rx="2" fill="#38bdf8" />
          <rect x="23" y="25" width="18" height="2.8" rx="1.4" fill="#7dd3fc" />
          <rect x="23" y="31" width="13" height="2.8" rx="1.4" fill="#7dd3fc" />
          <rect x="23" y="37" width="16" height="2.8" rx="1.4" fill="#38bdf8" opacity="0.7" />
        </g>
      </svg>
    `,
    transport: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="tp-car" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#0284c7" />
          </linearGradient>
        </defs>
        <path d="M18 29l4-10a4 4 0 0 1 3.7-2.5h12.6a4 4 0 0 1 3.7 2.5l4 10H18Z" fill="#7dd3fc" />
        <rect x="11" y="28" width="42" height="16" rx="6" fill="url(#tp-car)" />
        <rect x="16" y="33" width="7" height="4" rx="2" fill="#fef08a" />
        <rect x="41" y="33" width="7" height="4" rx="2" fill="#fef08a" />
        <rect x="15" y="42" width="8" height="7" rx="3" fill="#1e293b" />
        <rect x="41" y="42" width="8" height="7" rx="3" fill="#1e293b" />
      </svg>
    `,
    miscellaneous: `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="mi-box" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#cbd5e1" />
            <stop offset="100%" stop-color="#64748b" />
          </linearGradient>
        </defs>
        <rect x="14" y="20" width="36" height="30" rx="6" fill="url(#mi-box)" />
        <path d="M14 27h36" stroke="#475569" stroke-width="2" />
        <rect x="26" y="14" width="12" height="13" rx="3" fill="#94a3b8" />
        <circle cx="32" cy="39" r="5" fill="#f8fafc" opacity="0.88" />
      </svg>
    `,
  };

  function getCategoryIconSvg(category, barColor = "#0f766e") {
    const shared = window.ExpenseTrackerShared;
    const key = shared
      ? shared.normalizeCategoryKey(category)
      : (category || "").trim().toLowerCase();

    if (ICON_SVGS[key]) return ICON_SVGS[key];

    const rawLetter = ((category || "?").trim().charAt(0) || "?").toUpperCase();
    const safeLetter = rawLetter
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="12" y="12" width="40" height="40" rx="12" fill="${barColor}" opacity="0.16" />
        <text x="32" y="40" text-anchor="middle" font-family="Inter, sans-serif" font-size="24" font-weight="700" fill="${barColor}">${safeLetter}</text>
      </svg>
    `;
  }

  window.ExpenseCategoryIcons = {
    getCategoryIconSvg,
  };
})();
