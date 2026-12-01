(() => {
  document.documentElement.classList.add("js");
  const EV = (window.JB_EVENTS || []).slice().sort((a, b) => a.start.localeCompare(b.start));
  const HOODTXT = window.JB_HOODS || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ROOMS = { Art: "artbasel.", Crib: "cribbasel.", Zoe: "zoebasel 🇭🇹", Sound: "soundbasel.", Founder: "founderbasel.", Brand: "brandbasel." };
  const VIBES = {
    Quiet: "Rooms where you can hear yourself think.",
    Immersive: "Step inside the work instead of standing in front of it.",
    Social: "Come for the art, stay for the people.",
    Late: "After dark, when the city exhales.",
    Daytime: "Sunlight and slow looking.",
  };
  const DAYS = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"];
  const HOP = 30 * 60e3;
  let WX = null; // weather, filled in by the Open-Meteo block below
  const SITE = "jalphbasel.github.io";

  // ---------- time (all Eastern, UTC-5 in December) ----------
  const d = (s) => (s ? new Date(s + ":00-05:00") : null);
  const endOf = (e) => d(e.end) || new Date(d(e.start).getTime() + 2 * 3600e3);
  const dayKey = (s) => s.slice(0, 10);
  const multi = (e) => e.end && dayKey(e.end) !== dayKey(e.start) && endOf(e) - d(e.start) > 20 * 3600e3;
  const tz = { timeZone: "America/New_York" };
  const fmtT = (dt) => { const t = dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", ...tz }).replace(":00", "").replace(" ", "").toLowerCase(); return t === "11:59pm" ? "midnight" : t; };
  const fmtD = (dt) => dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", ...tz });
  const fmtDay = (k) => fmtD(d(k + "T12:00"));
  const weekday = (k) => d(k + "T12:00").toLocaleDateString("en-US", { weekday: "long", ...tz });
  const qs = new URLSearchParams(location.search);
  const fixedNow = qs.get("now") ? d(qs.get("now")) : null;
  const now = () => fixedNow || new Date();
  const keyOf = (dt) => dt.toLocaleDateString("en-CA", tz);
  const onDay = (e, k) => (multi(e) ? dayKey(e.start) <= k && k <= dayKey(e.end) : dayKey(e.start) === k);
  const windowOn = (e, k) => {
    if (!multi(e)) return [d(e.start), endOf(e)];
    if (e.hours && e.hours[k]) { const [a, b] = e.hours[k]; return [d(k + "T" + a), d(k + "T" + b)]; }
    const st = e.start.slice(11), en = e.end.slice(11);
    const s = d(k + "T" + st); let t = d(k + "T" + (en === "00:00" ? "23:59" : en));
    if (t <= s) t = new Date(s.getTime() + 6 * 3600e3);
    return [s, t];
  };
  const isFree = (e) => /free/i.test(e.access + " " + e.price);
  const gated = (e) => /invite|full/i.test(e.access);
  const restricted = (e) => /invite|full|approval|selected|members|vip/i.test(e.access);
  // The window that contains instant t: today's, or yesterday's if it runs past midnight.
  const prevKey = (k) => keyOf(new Date(d(k + "T12:00").getTime() - 864e5));
  const curWin = (e, t) => { const k = keyOf(t); for (const dk of [k, prevKey(k)]) { if (!onDay(e, dk)) continue; const [s, x] = windowOn(e, dk); if (s <= t && t < x) return [s, x, dk]; } return null; };
  const lastEnd = (e) => (multi(e) ? windowOn(e, dayKey(e.end))[1] : endOf(e));
  const isNight = (e) => { const h = +e.start.slice(11, 13); return h >= 21 || (e.end && !multi(e) && dayKey(e.end) > dayKey(e.start)); };
  const W = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const TENS = { 2: "twenty", 3: "thirty", 4: "forty", 5: "fifty", 6: "sixty", 7: "seventy", 8: "eighty", 9: "ninety" };
  const numWord = (n, cap) => { const w = n <= 20 ? W[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? "-" + W[n % 10] : "") : String(n); return cap ? w[0].toUpperCase() + w.slice(1) : w; };

  // ---------- places (rough centres, for sorting only) ----------
  const AREA = {
    "Wynwood": [25.8010, -80.1990], "Design District": [25.8130, -80.1930], "Little Haiti": [25.8300, -80.1950], "Lemon City": [25.8330, -80.1880],
    "Little River": [25.8420, -80.1870], "Upper East Side": [25.8350, -80.1840], "MiMo / Upper East Side": [25.8420, -80.1840], "Allapattah": [25.8130, -80.2240],
    "Overtown": [25.7860, -80.2010], "Downtown": [25.7750, -80.1930], "Brickell / Downtown": [25.7700, -80.1920], "Hibiscus Island": [25.7860, -80.1590],
    "South Beach": [25.7820, -80.1310], "Miami Beach": [25.7950, -80.1300], "Mid-Beach": [25.8250, -80.1220], "North Beach": [25.8650, -80.1210],
    "Edgewater": [25.7990, -80.1880], "Midtown": [25.8090, -80.1930],
  };
  const NEAR = { ...AREA, "Brickell": [25.7620, -80.1920], "Little Havana": [25.7660, -80.2190], "Coconut Grove": [25.7280, -80.2420], "Coral Gables": [25.7210, -80.2680], "Key Biscayne": [25.6930, -80.1630], "North Miami": [25.8900, -80.1870] };
  delete NEAR["MiMo / Upper East Side"]; delete NEAR["Brickell / Downtown"];
  const miles = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos(((a[0] + b[0]) / 2) * r), y = (b[0] - a[0]) * r; return 3959 * Math.hypot(x, y); };
  let from = null, fromName = "";
  const distOf = (e) => (from && AREA[e.area] ? miles(from, AREA[e.area]) : null);
  const mapsURL = (e) => "https://maps.apple.com/?q=" + encodeURIComponent([e.venue, e.area, "Miami"].filter(Boolean).join(", "));

  // ---------- saved, toast, sunlight ----------
  const KEY = "jb-saved-v1";
  let saved = new Set();
  // Storage is the source of truth, so two open tabs never overwrite each other's saves.
  const readSaved = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (_) { return new Set(saved); } };
  saved = readSaved();
  const paintSaved = () => { $("#saved-n").textContent = saved.size ? `(${saved.size})` : ""; $$("[data-save]").forEach((x) => (x.textContent = saved.has(x.dataset.save) ? "Remove from my week" : "Save to my week")); };
  const toggleSaved = (id) => { saved = readSaved(); saved.has(id) ? saved.delete(id) : saved.add(id); try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch (_) {} paintSaved(); };
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade = (el) => el && el.animate && !calm() && el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, easing: "ease-out" });
  const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2200); };
  const copy = async (text, msg) => {
    try { if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ url: text, title: "jalphbasel." }); return; } await navigator.clipboard.writeText(text); toast(msg); }
    catch (_) { /* share sheet dismissed */ }
  };
  // Three looks: light (default), Sunlight (outdoors) and Dark. With no choice saved, follow the phone's setting.
  const sun = $("#sun"), dark = $("#dark"), sysDark = matchMedia("(prefers-color-scheme: dark)"), themeMeta = $('meta[name="theme-color"]');
  const savedTheme = () => { try { const t = localStorage.getItem("jb-theme"); if (t) return t; if (localStorage.getItem("jb-sun") === "1") return "sun"; } catch (_) {} return null; };
  const theme = () => savedTheme() || (sysDark.matches ? "dark" : "light");
  const applyTheme = (t) => {
    const r = document.documentElement; r.toggleAttribute("data-sun", t === "sun"); r.toggleAttribute("data-dark", t === "dark");
    sun.setAttribute("aria-pressed", t === "sun"); dark.setAttribute("aria-pressed", t === "dark");
    if (themeMeta) themeMeta.content = t === "dark" ? "#0a0e2e" : t === "sun" ? "#ffffff" : "#eef0f3";
  };
  const setTheme = (t) => { try { localStorage.setItem("jb-theme", t); localStorage.removeItem("jb-sun"); } catch (_) {} applyTheme(t); };
  applyTheme(theme());
  if (sysDark.addEventListener) sysDark.addEventListener("change", () => { if (!savedTheme()) applyTheme(theme()); });
  sun.addEventListener("click", () => { const on = theme() !== "sun"; setTheme(on ? "sun" : "light"); toast(on ? "Sunlight mode on: brighter, bolder" : "Sunlight mode off"); });
  dark.addEventListener("click", () => { const on = theme() !== "dark"; setTheme(on ? "dark" : "light"); toast(on ? "Dark mode on" : "Dark mode off"); });

  // ---------- calendar (.ics) ----------
  const icsT = (dt) => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const icsEsc = (s) => String(s || "").replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  // RFC 5545: lines of at most 75 octets; continuation lines start with one space. Never split a character.
  const enc = new TextEncoder();
  const fold = (line) => {
    const out = []; let cur = "", n = 0, lim = 75;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > lim) { out.push(cur); cur = " "; n = 1; lim = 75; } cur += ch; n += b; }
    out.push(cur); return out.join("\r\n");
  };
  function ics(items, name) {
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//jalphbasel//Art Week 2026//EN", "CALSCALE:GREGORIAN"];
    for (const it of items) L.push("BEGIN:VEVENT", `UID:${it.e.id}-${icsT(it.s)}@jalphbasel`, `DTSTAMP:${icsT(new Date())}`, `DTSTART:${icsT(it.s)}`, `DTEND:${icsT(it.t)}`,
      `SUMMARY:${icsEsc(it.e.title)}`, `LOCATION:${icsEsc([it.e.venue, it.e.area].filter(Boolean).join(", "))}`,
      `DESCRIPTION:${icsEsc(it.e.why + (it.e.url ? "\n" + it.e.url : "") + "\nCheck the host's page before you go.")}`, ...(it.e.url ? [`URL:${it.e.url}`] : []), "END:VEVENT");
    L.push("END:VCALENDAR");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([L.map(fold).join("\r\n") + "\r\n"], { type: "text/calendar" })), download: name });
    document.body.appendChild(a); a.click(); a.remove(); toast("Calendar file downloaded");
  }
  const slotFor = (e, k) => { const day = k && onDay(e, k) ? k : onDay(e, keyOf(now())) ? keyOf(now()) : dayKey(e.start); const [s, t] = multi(e) ? windowOn(e, day) : [d(e.start), endOf(e)]; return { e, s, t }; };

  // ---------- counts ----------
  const n = EV.length;
  const WEEK_END = new Date(Math.max(...EV.map((e) => lastEnd(e).getTime())));
  $("#count").textContent = numWord(n, true);
  $("#facts").textContent = `${numWord(n, true)} rooms, each checked on the host's own page. ${numWord(EV.filter((e) => e.local).length, true)} are 305, ${numWord(EV.filter(isFree).length)} are free, and ${numWord(EV.filter((e) => e.top).length)} are the ones I'd rearrange my week for.`;
  const wide = matchMedia("(min-width: 861px)");
  if (!wide.matches) $("#more-f").removeAttribute("open");
  wide.addEventListener?.("change", () => { if (wide.matches) $("#more-f").setAttribute("open", ""); });
  $$("[data-count]").forEach((el) => { el.textContent = EV.filter((e) => e.chapter === el.dataset.count).length; });

  // ---------- reduced motion: the hero video holds still on its poster frame ----------
  // Applies on load and on every change of the setting, in either direction, as often as it flips.
  const syncVideo = () => $$("video").forEach((v) => { if (calm()) { v.removeAttribute("autoplay"); v.pause(); } else { v.setAttribute("autoplay", ""); v.play().catch(() => {}); } });
  if (calm()) syncVideo();
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", syncVideo);

  // ---------- free rides: each operator's own page, read Dec 1 (data/research.jsonl, transit-*) ----------
  const ALLD = [0, 1, 2, 3, 4, 5, 6], MON_SAT = [1, 2, 3, 4, 5, 6], WKDAY = [1, 2, 3, 4, 5];
  const hm = (x) => { const [h, m] = x.split(":").map(Number); return h * 60 + m; };
  const span = (days, a, b) => ({ days, a: hm(a), b: hm(b) });
  const ART_WEEK = (k) => (k >= "2026-11-30" && k <= "2026-12-05" ? [[hm("10:00"), hm("24:00")]] : k === "2026-12-06" ? [[hm("10:00"), hm("22:00")]] : []);
  const TROLLEY = "https://www.miamigov.com/trolley/", FREEBEE = "https://ridefreebee.com/service-areas", MBW = "https://www.miamibeachfl.gov/art-week-miami-beach/artweek-free-transportation/";
  const RIDES = {
    mover: { name: "Metromover", url: "https://www.miamidade.gov/global/transportation/metromover.page", spans: [span(ALLD, "5:30", "22:00")] },
    tWyn: { name: "Miami Trolley, Wynwood route", url: TROLLEY, spans: [span(MON_SAT, "6:30", "23:00")] },
    tLH: { name: "Miami Trolley, Little Haiti route", url: TROLLEY, spans: [span(MON_SAT, "6:30", "20:00"), span([0], "8:00", "20:00")] },
    tAll: { name: "Miami Trolley, Allapattah route", url: TROLLEY, spans: [span(MON_SAT, "6:30", "23:00"), span([0], "8:00", "20:00")] },
    tBis: { name: "Miami Trolley, Biscayne route", url: TROLLEY, spans: [span(MON_SAT, "6:30", "24:00"), span([0], "8:00", "20:00")] },
    tBri: { name: "Miami Trolley, Brickell route", url: TROLLEY, spans: [span(MON_SAT, "6:30", "23:00"), span([0], "8:00", "20:00")] },
    tOvr: { name: "Miami Trolley, Overtown route", url: TROLLEY, spans: [span(WKDAY, "6:30", "19:00")] },
    mbt: { name: "Miami Beach Trolley", url: "https://www.miamibeachfl.gov/city-hall/transportation/trolley/", spans: [span(ALLD, "8:00", "23:00")], extra: (k) => (k >= "2026-12-02" && k <= "2026-12-05" ? [[hm("8:00"), hm("24:00")]] : []) },
    fWyn: { name: "Freebee, Wynwood zone", url: FREEBEE, spans: [span([1, 2, 3], "11:00", "22:00"), span([4, 5, 6, 0], "11:00", "23:00")] },
    fDB: { name: "Freebee, Downtown-Brickell zone", url: FREEBEE, spans: [span([1, 2, 3, 4], "8:30", "19:30"), span([5], "8:30", "23:30"), span([6], "10:00", "23:30"), span([0], "10:00", "19:00")] },
    fAll: { name: "Freebee, Allapattah zone", url: FREEBEE, spans: [span(WKDAY, "7:00", "12:00"), span(WKDAY, "14:00", "19:00"), span([6, 0], "9:00", "19:00")] },
    fMid: { name: "Freebee, Mid-Beach zone", url: FREEBEE, spans: [span(WKDAY, "6:30", "22:00"), span([6], "8:00", "22:00"), span([0], "8:00", "20:00")] },
    taxi: { name: "Art Week water taxi", url: MBW, spans: [], extra: ART_WEEK, where: "Venetian Marina (1635 N Bayshore Dr) to Sunset Harbour" },
    shDD: { name: "Art Week shuttle to the Convention Center", url: MBW, spans: [], extra: ART_WEEK, where: "from NE 38th St in the Design District" },
    shSB: { name: "South Beach Art Shuttle", url: MBW, spans: [], extra: ART_WEEK, where: "Collins Ave at 10th to 11th St" },
    shMB: { name: "Mid Beach Art Shuttle", url: MBW, spans: [], extra: ART_WEEK, where: "on Collins and Royal Palm" },
    shHub: { name: "Art Week shuttles", url: MBW, spans: [], extra: ART_WEEK, where: "all four stop at Convention Center Dr and 18th St" },
  };
  const AREA_RIDES = {
    "Downtown": ["mover", "fDB", "tBis"], "Brickell / Downtown": ["mover", "fDB", "tBri", "tBis"], "Edgewater": ["taxi", "tBis"],
    "Wynwood": ["tWyn", "fWyn"], "Design District": ["shDD", "tLH"], "Little Haiti": ["tLH"], "Allapattah": ["tAll", "fAll"], "Overtown": ["tOvr"],
    "Miami Beach": ["mbt"], "South Beach": ["mbt", "shSB"], "Mid-Beach": ["mbt", "shMB", "fMid"], "North Beach": ["mbt"],
  };
  const MUSEUM_PARK = /Perez Art Museum|PAMM|Frost|Ferre Park/i;
  const ridesOf = (e) => { const r = [...(AREA_RIDES[e.area] || [])]; if (/Convention Center/i.test(e.venue)) r.unshift("shHub"); if (MUSEUM_PARK.test(e.venue) && !r.includes("mover")) r.unshift("mover"); return r; };
  const etOf = (t) => { const x = new Date(t.getTime() - 5 * 3600e3); return { k: x.toISOString().slice(0, 10), day: x.getUTCDay(), m: x.getUTCHours() * 60 + x.getUTCMinutes() }; };
  const runsAt = (id, t) => { const o = RIDES[id], p = etOf(t); return o.spans.filter((x) => x.days.includes(p.day)).map((x) => [x.a, x.b]).concat(o.extra ? o.extra(p.k) : []).some(([a, b]) => p.m >= a && p.m < b); };
  const rideLabel = (id, e) => { const o = RIDES[id]; if (id === "mover" && e && MUSEUM_PARK.test(e.venue)) return "Metromover, Museum Park station"; return o.where ? `${o.name}, ${o.where}` : o.name; };
  function rideLine(e) {
    const ids = ridesOf(e); if (!ids.length) return "";
    const s = multi(e) ? null : d(e.start), on = s ? ids.filter((id) => runsAt(id, s)) : ids;
    if (!on.length) return `<p class="ride">The free rides near here aren't running at ${fmtT(s)}.</p>`;
    return `<p class="ride"><strong>Free ride:</strong> ${on.slice(0, 3).map((id) => `<a href="${RIDES[id].url}" target="_blank" rel="noopener">${esc(rideLabel(id, e))}</a>`).join(" · ")}. <a href="#rides">All free rides</a></p>`;
  }
  const BEACH_SIDE = (e) => /Beach/.test(e.area);
  const MOVER_AREA = (e) => ["Downtown", "Brickell / Downtown"].includes(e.area) || MUSEUM_PARK.test(e.venue);
  function hopRide(A, B, t) {
    const ok = (id) => runsAt(id, t);
    if (MOVER_AREA(A) && MOVER_AREA(B) && ok("mover")) return "Metromover";
    if (BEACH_SIDE(A) && BEACH_SIDE(B) && ok("mbt")) return "the Miami Beach Trolley";
    if (BEACH_SIDE(A) !== BEACH_SIDE(B)) {
      const main = BEACH_SIDE(A) ? B : A, beach = BEACH_SIDE(A) ? A : B, conv = /Convention Center/i.test(beach.venue);
      const onward = conv ? "" : ok("mbt") ? ", then the Miami Beach Trolley" : "";
      if (main.area === "Design District" && ok("shDD")) return `the Art Week shuttle between the Design District and the Convention Center${onward}`;
      if (["Edgewater", "Downtown", "Brickell / Downtown"].includes(main.area) && ok("taxi")) return `the Art Week water taxi between Venetian Marina and Sunset Harbour, with its shuttle to the Convention Center${onward}`;
    }
    const shared = ridesOf(A).filter((id) => ridesOf(B).includes(id) && ok(id));
    return shared.length ? RIDES[shared[0]].name : "";
  }

  // ---------- one row: a wall label that opens ----------
  const timeLabel = (e) => (multi(e) ? `Daily to ${fmtD(d(e.end)).replace(/^\w+, /, "")}` : fmtT(d(e.start)));
  function rowHTML(e, o = {}) {
    const dist = distOf(e);
    const tags = [e.top ? '<span class="tag t305">Pick</span>' : "", e.local ? '<span class="tag">305</span>' : "", e.id === "beyond-visible" ? '<span class="tag mine">Producing</span>' : "",
      `<span class="tag${gated(e) ? " inv" : ""}">${esc(e.access)}</span>`].join("");
    const host = gated(e) || /approval/i.test(e.access) ? "Request access" : "Open the host's page";
    return `<li class="row" ${o.anchor ? `id="e-${esc(e.id)}"` : ""} data-id="${esc(e.id)}" tabindex="0" aria-expanded="false">
      <span class="r-time">${o.time || timeLabel(e)}</span>
      <span><span class="r-title">${esc(e.title)}</span><span class="r-where">${esc(e.venue)}${e.area ? ", " + esc(e.area) : ""}${dist != null ? ` <span class="r-dist">about ${dist < 1 ? "under a mile" : Math.round(dist) + " mi"}</span>` : ""}</span></span>
      <span class="r-tags">${tags}</span>
      <div class="label">
        <p class="why">${esc(e.why)}</p>
        <p class="meta">${esc(ROOMS[e.chapter].replace(/\.$/, ""))}. ${multi(e) ? `${fmtD(d(e.start))} to ${fmtD(d(e.end))}` : `${fmtD(d(e.start))}, ${fmtT(d(e.start))}${e.end ? " to " + fmtT(endOf(e)) : ""}`}. ${esc(e.host)}${e.price ? ". " + esc(e.price) : ""}.${!e.end && !multi(e) ? " No end time posted." : ""}</p>
        ${rideLine(e)}
        <div class="acts">
          ${e.directions ? `<a class="btn btn-small" href="${esc(mapsURL(e))}" target="_blank" rel="noopener">Take me there</a>` : ""}
          ${e.url ? `<a class="textlink" href="${esc(e.url)}" target="_blank" rel="noopener">${host}</a>` : ""}
          <button type="button" class="textlink" data-save="${esc(e.id)}">${saved.has(e.id) ? "Remove from my week" : "Save to my week"}</button>
          <button type="button" class="textlink" data-ics="${esc(e.id)}"${o.day ? ` data-day="${esc(o.day)}"` : ""}>Add to calendar</button>
          <button type="button" class="textlink" data-share="${esc(e.id)}">Share</button>
        </div>
      </div>
    </li>`;
  }

  // ---------- live: hero line + the Now section ----------
  function liveSets() {
    const t = now(), k = keyOf(t);
    const win = new Map();
    for (const e of EV) { const w = curWin(e, t); if (w) win.set(e, w); }
    const on = [...win.keys()];
    const up = [];
    for (const e of EV) for (const dk of DAYS) { if (!onDay(e, dk)) continue; const [s] = windowOn(e, dk); if (s > t) { up.push({ e, s }); break; } }
    up.sort((a, b) => a.s - b.s);
    return { t, k, on, up, win };
  }
  const rel = (s, t) => { const m = Math.round((s - t) / 60e3); return m < 60 ? `in ${m} min` : m < 18 * 60 ? `in ${Math.round(m / 60)} h` : fmtD(s); };
  // Remember what the reader has open or focused in the live lists, so the minute refresh doesn't take it away.
  const LIVE = "#live-body, #now-list, #next-list";
  function liveState() {
    const open = $$(".row.open").filter((r) => r.closest(LIVE)).map((r) => [r.closest(LIVE).id, r.dataset.id]);
    const a = document.activeElement; let focus = null;
    if (a && a.closest && a.closest(LIVE)) {
      const row = a.closest(".row"), attr = ["save", "ics", "share", "open"].find((k) => a.dataset && a.dataset[k] !== undefined);
      focus = { list: a.closest(LIVE).id, id: row ? row.dataset.id : a.dataset.open, isRow: a === row, attr, text: a.textContent };
    }
    return { open, focus };
  }
  function restoreLive({ open, focus }) {
    const rowIn = (list, id) => document.querySelector(`#${list} .row[data-id="${CSS.escape(id)}"]`);
    for (const [list, id] of open) { const r = rowIn(list, id); if (r) { r.classList.add("open"); r.setAttribute("aria-expanded", "true"); } }
    if (!focus || !focus.id) return;
    let el = null;
    if (focus.list === "live-body") el = document.querySelector(`#live-body [data-open="${CSS.escape(focus.id)}"]`);
    else { const r = rowIn(focus.list, focus.id); if (r) el = focus.isRow ? r : focus.attr ? r.querySelector(`[data-${focus.attr}]`) : [...r.querySelectorAll("a, button")].find((x) => x.textContent === focus.text); }
    if (el) el.focus({ preventScroll: true });
  }
  function live() {
    const keep = liveState();
    const { t, on, up, win } = liveSets();
    const link = (e) => `<a href="#e-${esc(e.id)}" data-open="${esc(e.id)}">${esc(e.title)}</a>`;
    let html;
    if (t >= WEEK_END) html = "That's the week. Thank you for looking closely.";
    else if (on.length) html = `${numWord(on.length, true)} ${on.length === 1 ? "room is" : "rooms are"} open. ${on.slice(0, 2).map((e) => `${link(e)} <span class="when">until ${fmtT(win.get(e)[1])}</span>`).join("<br>")}`;
    else html = up[0] ? `Nothing open this minute. Next up: ${link(up[0].e)} <span class="when">${fmtT(up[0].s)}, ${rel(up[0].s, t)}</span>` : "Nothing scheduled.";
    $("#live-body").innerHTML = html;
    const byD = (a, b) => (distOf(a.e || a) ?? 99) - (distOf(b.e || b) ?? 99);
    const onL = on.slice().sort((a, b) => win.get(a)[1] - win.get(b)[1]);
    let upL = up.slice(0, from ? 40 : 6);
    if (from) { onL.sort(byD); upL = upL.sort(byD).slice(0, 6).sort((a, b) => a.s - b.s); }
    const cap = 6, extra = onL.length - cap;
    $("#now-list").innerHTML = onL.length ? onL.slice(0, cap).map((e) => {
      const [s, x, dk] = win.get(e), m = Math.round((x - t) / 60e3);
      return rowHTML(e, { day: dk, time: `Since ${fmtT(s)}<br><span class="r-left">${m < 60 ? m + " min left" : "until " + fmtT(x)}</span>` });
    }).join("") + (extra > 0 ? `<li class="more-row"><a class="textlink" href="#programme" data-today="1">And ${numWord(extra)} more open now, in the programme</a></li>` : "") : `<li class="empty">Nothing open this minute.${up[0] ? ` Next up at ${fmtT(up[0].s)}.` : ""}</li>`;
    $("#next-list").innerHTML = upL.map(({ e, s }) => rowHTML(e, { day: keyOf(s), time: `${fmtT(s)}<br><span class="r-dist">${rel(s, t)}</span>` })).join("") || `<li class="empty">Nothing else on the books.</li>`;
    restoreLive(keep);
  }
  const nearSel = $("#near");
  nearSel.insertAdjacentHTML("beforeend", Object.keys(NEAR).sort().map((k) => `<option>${esc(k)}</option>`).join(""));
  nearSel.addEventListener("change", () => { from = NEAR[nearSel.value] || null; fromName = nearSel.value; live(); render(); });
  $("#geo").addEventListener("click", () => {
    if (!navigator.geolocation) return toast("Location isn't available here. Pick an area.");
    navigator.geolocation.getCurrentPosition((p) => { from = [p.coords.latitude, p.coords.longitude]; fromName = "you"; nearSel.value = ""; live(); render(); toast("Sorted by distance from you"); },
      () => toast("No location shared. Pick an area instead."), { timeout: 8000 });
  });

  // ---------- picks: placards on the dark wall ----------
  $("#placards").innerHTML = EV.filter((e) => e.top).map((e) => {
    const when = multi(e) ? `Daily, ${fmtD(d(e.start)).replace(/^\w+, /, "")} to ${fmtD(d(e.end)).replace(/^\w+, /, "")}` : `${fmtD(d(e.start))}, ${fmtT(d(e.start))}`;
    return `<li class="placard">
      <p class="pl-title">${esc(e.title)}</p>
      <p class="pl-meta">${esc(ROOMS[e.chapter])} · ${when} · ${esc(e.venue)}${e.area ? ", " + esc(e.area) : ""}${e.id === "beyond-visible" ? ' · <span class="pl-mine">I\'m producing this one</span>' : ""}</p>
      <p class="pl-why">${esc(e.why)}</p><button type="button" class="textlink pl-more" data-label aria-expanded="false">Read the label</button>
      <div class="pl-acts">
        ${e.directions ? `<a class="textlink" href="${esc(mapsURL(e))}" target="_blank" rel="noopener">Take me there</a>` : ""}
        ${e.url ? `<a class="textlink" href="${esc(e.url)}" target="_blank" rel="noopener">${gated(e) || /approval/i.test(e.access) ? "Request access" : "Host page"}</a>` : ""}
        <button type="button" class="textlink" data-save="${esc(e.id)}">${saved.has(e.id) ? "Remove from my week" : "Save to my week"}</button>
      </div>
    </li>`;
  }).join("");

  // ---------- map (schematic, not to scale) ----------
  const HOODS = {
    "Little River": [165, 90], "Upper East Side": [185, 150], "Lemon City": [80, 150], "Little Haiti": [120, 210], "Design District": [175, 265],
    "Allapattah": [55, 300], "Midtown": [190, 330], "Wynwood": [120, 360], "Edgewater": [195, 400], "Overtown": [110, 450], "Hibiscus Island": [238, 470],
    "Downtown": [170, 520], "North Beach": [292, 110], "Mid-Beach": [292, 250], "Miami Beach": [292, 380], "South Beach": [292, 530],
  };
  const hoodOf = (a) => (a === "MiMo / Upper East Side" ? "Upper East Side" : a === "Brickell / Downtown" ? "Downtown" : a);
  let hood = "";
  const hoodRides = (h) => {
    const ids = [...new Set(Object.entries(AREA_RIDES).filter(([a]) => hoodOf(a) === h).flatMap(([, v]) => v))];
    return ids.length ? `<p class="small hood-rides"><strong>Free rides here:</strong> ${ids.map((id) => esc(rideLabel(id))).join(" · ")}. <a href="#rides">Hours and stops</a></p>` : "";
  };
  function drawMap() {
    const counts = {}; for (const e of EV) { const h = hoodOf(e.area); if (HOODS[h]) counts[h] = (counts[h] || 0) + 1; }
    $("#mapsvg").innerHTML = `<rect class="water" x="0" y="0" width="360" height="640"/>
      <path class="land" d="M0 0H212C216 140 208 300 216 430C220 510 208 580 202 640H0Z"/>
      <path class="land" d="M266 0H322C324 180 326 360 318 640H262C270 470 262 360 270 210C272 120 262 60 266 0Z"/>
      <ellipse class="land" cx="238" cy="470" rx="12" ry="5"/>
      <text class="wl" transform="translate(240 70) rotate(-90)" text-anchor="middle">Biscayne Bay</text>
      <path class="rl" d="M188 263C236 258 258 300 278 360"/><text class="rlt" x="244" y="340" text-anchor="middle">shuttle</text>
      <path class="rl" d="M206 398C228 389 248 383 268 379"/><text class="rlt" x="234" y="376" text-anchor="middle">water taxi</text>
      <text class="wl" transform="translate(344 330) rotate(-90)" text-anchor="middle">Atlantic</text>` +
      Object.entries(HOODS).filter(([h]) => counts[h]).map(([h, [x, y]]) => {
        const r = 10 + Math.sqrt(counts[h]) * 3.2;
        return `<g class="hd${HOODTXT[h] ? " has" : ""}${hood === h ? " on" : ""}" data-hood="${esc(h)}" tabindex="0" role="button" aria-pressed="${hood === h}" aria-label="${esc(h)}, ${counts[h]} ${counts[h] === 1 ? "room" : "rooms"}${HOODTXT[h] ? ", with history" : ""}">
          <circle cx="${x}" cy="${y}" r="${r.toFixed(1)}"/><text x="${x}" y="${y}">${counts[h]}</text>
          <text class="nm" x="${x}" y="${(y + r + 12).toFixed(1)}">${esc(h)}</text></g>`;
      }).join("");
    const items = hood ? EV.filter((e) => hoodOf(e.area) === hood) : [];
    $("#hood").innerHTML = hood ? `<h3>${esc(hood)}</h3>${HOODTXT[hood] ? `<p>${esc(HOODTXT[hood])}</p>` : ""}${hoodRides(hood)}<p class="small">${items.length} ${items.length === 1 ? "room" : "rooms"} here this week, listed below. <button type="button" class="textlink" id="hood-clear">Show the whole map</button></p>` : "";
    $("#map-hint").hidden = !!hood;
    $("#hood-list").innerHTML = items.map((e) => rowHTML(e, { time: multi(e) ? "Daily" : fmtD(d(e.start)).replace(/,.*/, "") + " " + fmtT(d(e.start)) })).join("");
  }
  const pickHood = (g) => { if (!g) return; hood = hood === g.dataset.hood ? "" : g.dataset.hood; drawMap(); fade($("#hood")); if (hood && innerWidth < 861) $("#hood").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  $("#mapsvg").addEventListener("click", (ev) => pickHood(ev.target.closest(".hd")));
  $("#mapsvg").addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pickHood(ev.target.closest(".hd")); } });
  $("#hood").addEventListener("click", (ev) => { if (ev.target.id === "hood-clear") { hood = ""; drawMap(); } });
  drawMap();

  // ---------- programme ----------
  const st = { room: "", day: "", q: "", picks: false, free: false, l305: false, night: false, open: false, saved: false };
  const fRoom = $("#f-room"), fDay = $("#f-day");
  const segBtn = (label, val, group) => `<button type="button" class="tog" data-${group}="${val}" aria-pressed="false">${label}</button>`;
  fRoom.innerHTML = segBtn("All", "", "r") + Object.entries(ROOMS).map(([k, v]) => segBtn(v, k, "r")).join("");
  fDay.innerHTML = segBtn("All week", "", "d") + DAYS.map((k) => segBtn(fmtDay(k).replace(/^(\w+), /, "$1 "), k, "d")).join("");
  const TOGS = [["f-picks", "picks"], ["f-free", "free"], ["f-305", "l305"], ["f-night", "night"], ["f-open", "open"], ["f-saved", "saved"]];
  const sync = () => {
    fRoom.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.r === st.room));
    fDay.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.d === st.day));
    for (const [id, key] of TOGS) $("#" + id).setAttribute("aria-pressed", st[key]);
  };
  fRoom.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) { st.room = b.dataset.r; render(); } });
  fDay.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) { st.day = b.dataset.d; render(); } });
  for (const [id, key] of TOGS) $("#" + id).addEventListener("click", () => { st[key] = !st[key]; render(); });
  $("#q").addEventListener("input", (ev) => { st.q = ev.target.value.trim().toLowerCase(); render(); });
  $$("[data-room]").forEach((a) => a.addEventListener("click", () => { Object.assign(st, { room: a.dataset.room, day: "", q: "", picks: false }); $("#q").value = ""; render(); }));

  function filtered() {
    return EV.filter((e) => (!st.room || e.chapter === st.room) && (!st.day || onDay(e, st.day)) && (!st.picks || e.top) && (!st.free || isFree(e)) && (!st.l305 || e.local)
      && (!st.night || isNight(e)) && (!st.open || !restricted(e)) && (!st.saved || saved.has(e.id))
      && (!st.q || [e.title, e.venue, e.area, e.host, e.why, ROOMS[e.chapter]].join(" ").toLowerCase().includes(st.q)));
  }
  // "Showing Tuesday only · Show all week": the day filter always says it's on, with one tap to clear it.
  const scope = () => (st.day ? `<li class="f-scope">Showing ${weekday(st.day)} only <span aria-hidden="true">·</span> <button type="button" class="textlink" data-allweek="1">Show all week</button></li>` : "");
  function render() {
    sync();
    const list = filtered(), prog = $("#prog");
    if (!list.length) { prog.innerHTML = scope() + `<li class="empty">Nothing fits. Loosen one thing.</li>`; $("#f-count").textContent = `0 of ${n} rooms`; return; }
    if (from) {
      const withD = list.map((e) => ({ e, m: distOf(e) ?? 999 })).sort((a, b) => a.m - b.m);
      prog.innerHTML = scope() + `<li class="day-h">Closest to ${esc(fromName)}</li>` + withD.map(({ e }) => rowHTML(e, { anchor: true })).join("");
    } else {
      const groups = new Map();
      for (const e of list) { const k = multi(e) ? "multi" : dayKey(e.start); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
      const order = [...groups.keys()].sort((a, b) => (a === "multi") - (b === "multi") || a.localeCompare(b));
      prog.innerHTML = scope() + order.map((k) => `<li class="day-h">${k === "multi" ? "All week, open daily" : weekday(k) + ", " + fmtDay(k).replace(/^\w+, /, "")}</li>` + groups.get(k).map((e) => rowHTML(e, { anchor: true })).join("")).join("");
    }
    $("#f-count").textContent = `${list.length} of ${n} rooms${from ? ", nearest first. Distances are rough." : ""}`;
  }
  const openRow = (li, scroll) => {
    if (!li) return;
    $$(".row.open").forEach((r) => { if (r !== li) { r.classList.remove("open"); r.setAttribute("aria-expanded", "false"); } });
    li.classList.add("open"); li.setAttribute("aria-expanded", "true");
    if (scroll) li.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("button, a");
    if (b && b.dataset.save) { const id = b.dataset.save; toggleSaved(id); toast(saved.has(id) ? "Saved to my week" : "Removed from my week"); if (st.saved) render(); return; }
    if (b && b.dataset.ics) { const e = EV.find((x) => x.id === b.dataset.ics); ics([slotFor(e, b.dataset.day || (b.closest("#prog") ? st.day : ""))], `${e.id}.ics`); return; }
    if (b && b.dataset.share) { copy(location.origin + location.pathname + "#e-" + b.dataset.share, "Link copied"); return; }
    if (b && b.dataset.open) {
      ev.preventDefault(); Object.assign(st, { room: "", day: "", q: "", picks: false, free: false, l305: false, night: false, open: false, saved: false }); $("#q").value = ""; render();
      openRow(document.getElementById("e-" + b.dataset.open), true); return;
    }
    if (b && b.hasAttribute("data-label")) { const pl = b.closest(".placard"), open = pl.classList.toggle("full"); b.setAttribute("aria-expanded", open); b.textContent = open ? "Fold the label" : "Read the label"; return; }
    if (b && b.dataset.allweek) { st.day = ""; render(); $("#f-day [data-d='']").focus({ preventScroll: true }); return; }
    if (b && b.dataset.today) { Object.assign(st, { room: "", day: keyOf(now()), q: "", picks: false, free: false, l305: false, night: false, open: false, saved: false }); $("#q").value = ""; render(); return; }
    if (b) return;
    const li = ev.target.closest(".row");
    if (li && !li.classList.contains("open")) openRow(li);
  });
  document.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.classList && ev.target.classList.contains("row")) { ev.preventDefault(); openRow(ev.target); } });
  addEventListener("storage", (ev) => { if (ev.key !== KEY && ev.key !== null) return; saved = readSaved(); paintSaved(); if (st.saved) render(); });
  paintSaved(); render(); live(); setInterval(live, 60e3);
  if (location.hash.startsWith("#e-")) setTimeout(() => openRow(document.getElementById(location.hash.slice(1)), true), 300);

  // ---------- plan my vibe ----------
  const todayK = keyOf(now());
  const ps = { day: DAYS.includes(todayK) ? todayK : "2026-12-03", vibe: "Social", inv: false, seed: 1 };
  if (qs.get("plan")) { const [pd, pv, pi, pz] = qs.get("plan").split("."); if (DAYS.includes(pd)) ps.day = pd; if (VIBES[pv]) ps.vibe = pv; ps.inv = pi === "1"; ps.seed = +pz || 1; }
  $("#p-vibe").innerHTML = Object.keys(VIBES).map((v) => `<button type="button" class="tog" data-pv="${v}" aria-pressed="false">${v}</button>`).join("");
  $("#p-day").innerHTML = DAYS.map((k) => `<button type="button" class="tog" data-pd="${k}" aria-pressed="false">${fmtDay(k).replace(/^(\w+), /, "$1 ")}</button>`).join("");
  $("#p-vibe").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) { ps.vibe = b.dataset.pv; ps.seed = 1; plan(); } });
  $("#p-day").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) { ps.day = b.dataset.pd; ps.seed = 1; plan(); } });
  $("#p-inv").addEventListener("click", () => { ps.inv = !ps.inv; plan(); });
  const sig = (route) => route.map((r) => r.e.id).join("|");
  $("#p-roll").addEventListener("click", () => {
    const was = sig(lastRoute), start = ps.seed; let found = false;
    for (let i = 1; i <= 60; i++) { ps.seed = start + i; if (sig(build().route) !== was) { found = true; break; } }
    if (!found) ps.seed = start;
    plan(); fade($("#route"));
    toast(found ? "A new route" : "No new route turned up this time. Try another mood or day.");
  });

  function build() {
    let a = (ps.seed * 2654435761 + DAYS.indexOf(ps.day) * 40503 + Object.keys(VIBES).indexOf(ps.vibe) * 97) >>> 0;
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const pool = EV.filter((e) => onDay(e, ps.day));
    const keep = pool.filter((e) => ps.inv || !restricted(e));
    const match = (e) => e.vibe.includes(ps.vibe);
    const long = (e) => !multi(e) && endOf(e) - d(e.start) > 4.5 * 3600e3 && !isNight(e);
    const timed = keep.filter((e) => !multi(e) && !long(e)).map((e) => ({ e, s: d(e.start), t: endOf(e), j: rnd(), w: wetOf(e, d(e.start), endOf(e)) }));
    const route = [];
    const fits = (it) => route.every((r) => it.t.getTime() + HOP <= r.s.getTime() || r.t.getTime() + HOP <= it.s.getTime());
    const key = (it) => it.t.getTime() + it.j * 240 * 60e3 + (it.w >= 50 ? 864e5 : 0); // rain likely: outdoor rooms go last
    for (const it of timed.filter((x) => match(x.e)).sort((x, y) => key(x) - key(y))) if (fits(it)) route.push(it);
    if (route.length < 3) for (const it of timed.filter((x) => !match(x.e)).sort((x, y) => key(x) - key(y))) if (route.length < 3 && fits(it)) route.push({ ...it, off: true });
    route.sort((x, y) => x.s - y.s);
    if (ps.vibe !== "Late") {
      const shows = keep.filter((e) => multi(e) || long(e)).map((e) => { const [s, t] = windowOn(e, ps.day); const w = wetOf(e, s, t); return { e, s, t, w, fill: multi(e) ? "show" : "drop", off: !match(e), j: rnd() + (match(e) ? 0 : 1) + (w >= 50 ? 3 : 0) }; }).sort((x, y) => x.j - y.j);
      const gaps = []; let c = d(ps.day + "T10:00").getTime();
      for (const r of route) { gaps.push([c, r.s.getTime() - HOP]); c = r.t.getTime() + HOP; }
      gaps.push([c, d(ps.day + "T20:00").getTime()]);
      const used = new Set();
      for (const [g0, g1] of gaps) {
        let t0 = g0;
        for (const sh of shows) {
          if (used.has(sh.e.id) || route.some((r) => r.e.venue === sh.e.venue)) continue;
          const s = Math.max(t0, sh.s.getTime()), t = Math.min(s + 90 * 60e3, sh.t.getTime(), g1);
          if (t - s >= 60 * 60e3) { route.push({ e: sh.e, s: new Date(s), t: new Date(t), w: sh.w, fill: sh.fill, ...(sh.off ? { off: true } : {}) }); used.add(sh.e.id); t0 = t + HOP; }
        }
      }
      route.sort((x, y) => x.s - y.s);
    }
    return { pool, keep, route };
  }
  // Two halves, matching the two columns below: the day's rooms scattered (Gather), then the route (Your route).
  function drawFlow(pool, route) {
    const svg = $("#flow"), per = 6, out = [];
    let seed = 11; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const P = Math.min(pool.length * per, 200), C = Math.min(route.length * per, 96);
    for (let i = 0; i < P; i++) out.push(`<rect x="${(10 + r() * 520).toFixed(1)}" y="${(10 + r() * 236).toFixed(1)}" width="12" height="12" fill="${i % 3 ? "#9aa1ad" : "#6f7783"}"/>`);
    for (let i = 0; i < C; i++) out.push(`<rect x="${616 + (i % 12) * 29}" y="${20 + Math.floor(i / 12) * 29}" width="16" height="16" fill="var(--accent)"/>`);
    svg.innerHTML = out.join("");
  }
  const ADJ = { Quiet: "quiet", Immersive: "immersive", Social: "social", Late: "late", Daytime: "sunlit" };
  let lastRoute = [];
  function plan() {
    $$("#p-vibe button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pv === ps.vibe));
    $$("#p-day button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pd === ps.day));
    $("#p-inv").setAttribute("aria-pressed", ps.inv);
    $("#p-vibe-line").textContent = VIBES[ps.vibe];
    const { pool, route } = build();
    lastRoute = route;
    drawFlow(pool, route);
    const adj = ADJ[ps.vibe];
    $("#p-gather").textContent = `${pool.length} ${pool.length === 1 ? "room is" : "rooms are"} open on ${weekday(ps.day)}.`;
    $("#p-route-n").textContent = route.length ? `${numWord(route.length, true)} ${route.length === 1 ? "stop" : "stops"} for ${/^[aeiou]/.test(adj) ? "an" : "a"} ${adj} ${weekday(ps.day)}, in order, below.` : "Nothing fits. Loosen one thing: another mood, or include invite-only.";
    $("#route").innerHTML = route.map((it, i) => {
      const how = it.fill === "show" ? "Open all day; this is just a good slot." : it.fill === "drop" ? `Drop in, open until ${fmtT(endOf(it.e))}.` : it.e.end ? `Until ${fmtT(it.t)}.` : "No end time posted.";
      return `${i ? ((ride) => `<li class="hop"${ride ? "" : ' aria-hidden="true"'}>About 30 minutes to the next one${ride ? `. <span class="hop-free">Free: ${esc(ride)}.</span>` : ""}</li>`)(hopRide(route[i - 1].e, it.e, route[i - 1].t)) : ""}<li class="stop${it.fill ? " fill" : ""}"><span class="r-time">${fmtT(it.s)}</span><span><a class="r-title" href="#e-${esc(it.e.id)}" data-open="${esc(it.e.id)}">${esc(it.e.title)}</a><span class="r-where">${esc(it.e.venue)}${it.e.area ? ", " + esc(it.e.area) : ""}. ${how}${it.off ? " A change of pace." : ""}${it.w >= 30 ? ` Outdoors: ${it.w}% chance of rain.` : ""} ${esc(it.e.access)}.</span></span></li>`;
    }).join("");
    $("#route-ics").disabled = !route.length; $("#route-poster").disabled = !route.length;
  }
  $("#route-ics").addEventListener("click", () => lastRoute.length && ics(lastRoute.map((r) => ({ e: r.e, s: r.s, t: r.t })), `jalphbasel-${ps.day}.ics`));
  $("#route-share").addEventListener("click", () => copy(`${location.origin}${location.pathname}?plan=${ps.day}.${ps.vibe}.${ps.inv ? 1 : 0}.${ps.seed}#plan`, "Plan link copied"));
  plan();

  // ---------- weather: Open-Meteo (CC BY 4.0), fetched by the visitor's browser, cached 30 minutes ----------
  // Two points, because the guide groups days by side of the bay: the mainland (Wynwood) and the Beach.
  const WX_PTS = [[25.8010, -80.1990], [25.7950, -80.1300]];
  const WX_KEY = "jb-wx", WX_TTL = 30 * 60e3;
  const toC = (f) => Math.round(((f - 32) * 5) / 9);
  const hourKey = (t) => new Date(t.getTime() - 5 * 3600e3).toISOString().slice(0, 13) + ":00";
  const SKY = (c) => (c === 0 ? "clear" : c <= 2 ? "partly cloudy" : c === 3 ? "cloudy" : c <= 48 ? "foggy" : c <= 57 ? "drizzly" : c <= 67 ? "rainy" : c <= 77 ? "cold" : c <= 82 ? "showery" : "stormy");
  function rainAt(side, s, t) {
    if (!WX) return 0;
    const h = WX[side].hourly; let m = 0;
    for (let x = s.getTime() - (s.getTime() % 3600e3); x < t.getTime(); x += 3600e3) { const i = h.idx[hourKey(new Date(x))]; if (i != null) m = Math.max(m, h.precipitation_probability[i] ?? 0); }
    return m;
  }
  function wetOf(e, s, t) { return e.outdoor ? rainAt(/Beach|Hibiscus/.test(e.area) ? "beach" : "main", s, t) : 0; }
  async function loadWx() {
    try { const c = JSON.parse(localStorage.getItem(WX_KEY) || "null"); if (c && Date.now() - c.at < WX_TTL) return c.data; } catch (_) {}
    const q = new URLSearchParams({
      latitude: WX_PTS.map((p) => p[0]).join(","), longitude: WX_PTS.map((p) => p[1]).join(","),
      hourly: "temperature_2m,precipitation_probability,weather_code",
      daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      temperature_unit: "fahrenheit", timezone: "America/New_York", start_date: DAYS[0], end_date: DAYS[DAYS.length - 1],
    });
    const r = await fetch("https://api.open-meteo.com/v1/forecast?" + q);
    if (!r.ok) throw new Error("weather " + r.status);
    const data = await r.json();
    try { localStorage.setItem(WX_KEY, JSON.stringify({ at: Date.now(), data })); } catch (_) {}
    return data;
  }
  function paintNowWx() {
    const el = $("#live-wx"), t = now();
    if (!WX || t >= WEEK_END) { el.hidden = true; return; }
    const at = (side) => { const h = WX[side].hourly, i = h.idx[hourKey(t)]; return i == null ? null : { f: Math.round(h.temperature_2m[i]), c: h.weather_code[i] }; };
    const m = at("main"), b = at("beach");
    if (!m) { el.hidden = true; return; }
    const until = new Date(Math.floor((t.getTime() + 6 * 3600e3) / 3600e3) * 3600e3), rain = Math.max(rainAt("main", t, until), rainAt("beach", t, until));
    el.innerHTML = `${m.f}°F / ${toC(m.f)}°C and ${SKY(m.c)} on the mainland${b ? `, ${b.f}°F / ${toC(b.f)}°C on the Beach` : ""}. <span class="when">Rain chance ${rain}% through ${fmtT(until)}.</span>`;
    el.hidden = false;
  }
  function paintDayWx() {
    const dl = WX.main.daily;
    for (const b of $$("#f-day button, #p-day button")) {
      const k = b.dataset.d || b.dataset.pd, i = k ? dl.time.indexOf(k) : -1;
      if (i < 0) continue;
      const hi = Math.round(dl.temperature_2m_max[i]), lo = Math.round(dl.temperature_2m_min[i]), p = dl.precipitation_probability_max[i] ?? 0;
      const long = `High ${hi}°F / ${toC(hi)}°C, low ${lo}°F / ${toC(lo)}°C, ${p}% chance of rain`;
      b.querySelector(".wx")?.remove();
      const day = b.textContent.trim();
      b.insertAdjacentHTML("beforeend", `<span class="wx" aria-hidden="true">${hi}° / ${toC(hi)}° · ${p}%</span>`);
      b.setAttribute("aria-label", `${day}. ${long}`); b.title = long;
    }
  }
  function useWx(data) {
    const arr = Array.isArray(data) ? data : [];
    if (arr.length < 2 || !arr[0].hourly || !arr[0].daily) return;
    const prep = (o) => { o.hourly.idx = {}; o.hourly.time.forEach((k, i) => (o.hourly.idx[k] = i)); return o; };
    WX = { main: prep(arr[0]), beach: prep(arr[1]) };
    paintNowWx(); paintDayWx(); plan();
  }
  const refreshWx = () => loadWx().then(useWx).catch(() => {}); // no weather is fine: the guide works without it
  refreshWx(); setInterval(paintNowWx, 60e3); setInterval(refreshWx, WX_TTL);

  // ---------- poster: the printed annual, as a story and a square ----------
  const PHOTO = { Quiet: "assets/sunset-bay.jpg", Immersive: "assets/vibrant-art-deco-district-at-night.jpg", Social: "assets/ocean-drive-in-the-miami-beach-art.jpg", Late: "assets/vibrant-art-deco-district-at-night.jpg", Daytime: "assets/miami-overtown-fl-lyric-theater01.jpg" };
  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  function wrap(ctx, text, maxW, maxLines) {
    const words = text.split(/\s+/), lines = []; let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines.length = maxLines; let l = lines[maxLines - 1]; while (ctx.measureText(l + "…").width > maxW && l.includes(" ")) l = l.replace(/\s+\S+$/, ""); lines[maxLines - 1] = l + "…"; }
    return lines;
  }
  async function drawPoster(fmt) {
    const story = fmt === "story", Wd = 1080, H = story ? 1920 : 1080, P = 72;
    const cv = Object.assign(document.createElement("canvas"), { width: Wd, height: H }), ctx = cv.getContext("2d");
    try { await Promise.all(["500 80px 'Hanken Grotesk'", "400 40px 'Hanken Grotesk'", "600 40px 'Hanken Grotesk'"].map((f) => document.fonts.load(f))); } catch (_) {}
    const F = (w, s) => `${w} ${s}px 'Hanken Grotesk', system-ui, sans-serif`;
    const track = (px) => { if ("letterSpacing" in ctx) ctx.letterSpacing = px; };
    ctx.fillStyle = "#eef0f3"; ctx.fillRect(0, 0, Wd, H);
    const ph = story ? 760 : 300, img = await loadImg(PHOTO[ps.vibe]);
    if (img) { const sc = Math.max(Wd / img.width, ph / img.height), w = img.width * sc, h = img.height * sc; ctx.filter = "grayscale(1) contrast(1.05)"; ctx.drawImage(img, (Wd - w) / 2, (ph - h) / 2, w, h); ctx.filter = "none"; }
    else { ctx.fillStyle = "#d5d9e0"; ctx.fillRect(0, 0, Wd, ph); }
    const fh = story ? 420 : 260;
    ctx.fillStyle = "#1f2de6"; ctx.fillRect(0, ph, Wd, fh);
    ctx.fillStyle = "#ffffff"; ctx.font = F(500, 34); ctx.fillText(`Miami Art Week, ${fmtDay(ps.day)}`, P, ph + 76);
    const adj = ADJ[ps.vibe], big = story ? 128 : 80;
    ctx.font = F(500, big); track(story ? "-5px" : "-4px");
    ctx.fillText(`${/^[aeiou]/.test(adj) ? "An" : "A"} ${adj}`, P, ph + 76 + big * 1.15);
    ctx.fillText(`${weekday(ps.day)}.`, P, ph + 76 + big * 2.1);
    track("0px");
    let y = ph + fh + (story ? 90 : 64);
    const max = story ? 6 : 3, tx = P + 170, tw = Wd - tx - P, gap = story ? 66 : 58;
    const fb = story ? 230 : 150, floor = H - fb - 36; // nothing drawn below this line: the footer starts at H - fb
    let drawn = 0;
    for (const [i, it] of lastRoute.slice(0, max).entries()) {
      ctx.font = F(500, 38); const lines = wrap(ctx, it.e.title, tw, story ? 2 : 1);
      const bottom = y + lines.length * 46 + 2 + 8, next = y + lines.length * 46 + gap;
      const more = i < lastRoute.length - 1; // another stop follows, so leave room for the "and N more" line
      if (bottom > floor || (story && more && next + 8 > floor)) break;
      ctx.fillStyle = "#0b0c0e"; ctx.font = F(600, 34); ctx.fillText(fmtT(it.s), P, y);
      ctx.font = F(500, 38); lines.forEach((l, j) => ctx.fillText(l, tx, y + j * 46));
      ctx.fillStyle = "#4f5662"; ctx.font = F(400, 28); ctx.fillText(wrap(ctx, [it.e.venue, it.e.area].filter(Boolean).join(", "), tw, 1)[0], tx, y + lines.length * 46 + 2);
      y = next; drawn++;
    }
    if (story && lastRoute.length > drawn) { ctx.fillStyle = "#4f5662"; ctx.font = F(400, 30); ctx.fillText(`and ${numWord(lastRoute.length - drawn)} more in the guide`, tx, y); }
    ctx.fillStyle = "#0b0c0e"; ctx.fillRect(0, H - fb, Wd, fb);
    ctx.fillStyle = "#eef0f3"; ctx.font = F(500, story ? 120 : 76); track(story ? "-6px" : "-4px");
    ctx.fillText("jalphbasel.", P - 6, H - (story ? 96 : 62)); track("0px");
    ctx.fillStyle = "#b9bfc9"; ctx.font = F(400, 28); ctx.fillText(SITE, P, H - (story ? 46 : 28));
    return new Promise((res) => cv.toBlob((b) => res(new File([b], `jalphbasel-${ps.day}-${fmt}.png`, { type: "image/png" })), "image/png"));
  }
  const files = {}, dlg = $("#poster");
  const saveFile = (f) => { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(f), download: f.name }); document.body.appendChild(a); a.click(); a.remove(); toast("Poster saved"); };
  $("#route-poster").addEventListener("click", async () => {
    if (!lastRoute.length) return toast("Draw a route first: pick a mood and a day.");
    dlg.showModal();
    $("#pv-story").removeAttribute("src"); $("#pv-square").removeAttribute("src");
    [files.story, files.square] = await Promise.all([drawPoster("story"), drawPoster("square")]);
    $("#pv-story").src = URL.createObjectURL(files.story); $("#pv-square").src = URL.createObjectURL(files.square);
  });
  $("#pv-share").addEventListener("click", async () => {
    const fs = [files.story, files.square].filter(Boolean);
    if (navigator.canShare && navigator.canShare({ files: fs })) { try { await navigator.share({ files: fs, title: "jalphbasel.", text: `My ${ADJ[ps.vibe]} ${weekday(ps.day)}. ${SITE}` }); } catch (_) {} }
    else if (files.story) saveFile(files.story);
  });
  $("#pv-save-story").addEventListener("click", () => files.story && saveFile(files.story));
  $("#pv-save-square").addEventListener("click", () => files.square && saveFile(files.square));
  $("#pv-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });

  // ---------- bar: slides away while scrolling down, returns on the way up ----------
  const bar = $(".bar"), dock = $(".dock"); let lastY = scrollY;
  addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - lastY) < 6) return; const away = y > lastY && y > 400 && !bar.contains(document.activeElement); bar.classList.toggle("away", away); dock.classList.toggle("away", away); lastY = y; }, { passive: true });

  // ---------- where am I: highlight the section in the bar and the dock ----------
  const navLinks = $$('.links a, .dock a');
  const spy = new IntersectionObserver((es) => es.forEach((x) => {
    if (!x.isIntersecting) return;
    navLinks.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === "#" + x.target.id ? "true" : "false"));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["now", "picks", "map", "programme", "plan"].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  // ---------- drag to scroll the gallery ----------
  const drag = $(".drag"); let down = null;
  drag.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = { x: e.clientX, l: drag.scrollLeft }; drag.style.cursor = "grabbing"; drag.style.scrollSnapType = "none"; });
  addEventListener("pointermove", (e) => { if (down) drag.scrollLeft = down.l - (e.clientX - down.x); });
  addEventListener("pointerup", () => { if (down) { down = null; drag.style.cursor = ""; drag.style.scrollSnapType = ""; } });

  // ---------- entrances: heading, then text, then picture, 70ms apart ----------
  const groups = [".intro-top > *", ".theses li", ".facts-line", ".now-top > *", ".picks-body > h2", ".picks-note", ".placard", ".rooms .head", ".rooms-art li", ".mosaic > *",
    ".map-text > *", ".map-art", ".prog-head", ".filters > *", ".plan-top > *", ".plan-ctrl > *", ".flow-cols > div", ".before-head > *", ".drag figure", ".days-info p", ".strip img", ".field p", ".foot-mark"];
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -6% 0px" });
  for (const g of groups) $$(g).forEach((el, i) => { el.classList.add("rv"); el.style.setProperty("--d", `${Math.min(i, 8) * 70}ms`); io.observe(el); });
  setTimeout(() => $$(".rv:not(.in)").forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add("in"); }), 2500);
})();
