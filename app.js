(function () {
  const KEY = "account-org-charts.v2";
  const STAGES = ["Not started", "Prospecting", "Discovery", "Qualified", "Proposal", "Negotiation", "Won", "On hold"];
  const RELS = ["Contacted", "Met", "Engaged", "Champion", "Blocker"];
  const STATUS = { verified: "Verified", corrected: "Corrected", partial: "Partly verified", unverified: "Unverified", vacant: "Vacant / TBC" };
  const POS = { leader: "Leader", sidekick: "Chief of staff", report: "Direct report", adjacent: "Influencer" };
  // Campaign domains. Tags are suggested from the job title; a person's own tags (p.domains) override them.
  const DOMAINS = [
    { id: "CIO", label: "CIO", cls: "dm-cio", re: /\bcio\b|chief information officer|chief technology|\bcto\b|general manager,? technology|group executive,? technology|executive owner – technology|data & technology|senior technology executive|chief of staff/i },
    { id: "CISO", label: "CISO", cls: "dm-ciso", re: /secur|\bciso\b|cyber|technology risk|non-financial risk/i },
    { id: "CDAO/AI", label: "CDAO / AI", cls: "dm-data", re: /\bdata\b|\bai\b|analytics|insights|\bcdaio\b|\bcdao\b/i },
    { id: "EA", label: "Enterprise architecture", short: "EA", cls: "dm-ea", re: /architect/i },
    { id: "I&O", label: "I&O", cls: "dm-io", re: /infrastructure|cloud|it operations|operations, core|technical services|service delivery|workplace|hosting|network|chief technology officer|\bcto\b/i },
  ];
  // Custom domains live in state.customDomains: { id, label, keywords } (keywords = comma-separated title words)
  const CUSTOM_CLS = ["dm-c0", "dm-c1", "dm-c2", "dm-c3", "dm-c4"];
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const kwRe = kw => { const w = String(kw || "").split(",").map(x => x.trim()).filter(Boolean); return w.length ? new RegExp(w.map(x => "\\b" + reEsc(x)).join("|"), "i") : null; };
  const doms = () => [...DOMAINS, ...(state.customDomains || []).map((d, i) => ({ ...d, cls: CUSTOM_CLS[i % CUSTOM_CLS.length], re: kwRe(d.keywords), custom: true }))];
  const dm = id => doms().find(d => d.id === id);
  const uid = () => Math.random().toString(36).slice(2, 10);

  // ---------- icons ----------
  const P = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    link: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    slides: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  };
  const ic = n => `<svg class="i" viewBox="0 0 24 24">${P[n]}</svg>`;

  // ---------- data ----------
  function seedPeople(A) {
    const mk = (p, position) => ({
      id: uid(), position, name: p.name || "", title: p.title || "", remit: p.remit || "",
      status: p.status || "unverified", evidence: p.evidence || "", isNew: !!p.isNew, highlight: !!p.highlight,
      email: p.email || "", phone: p.phone || "", linkedin: p.linkedin || "", rel: "—", note: "",
      ...(Array.isArray(p.domains) ? { domains: [...p.domains] } : {}),
    });
    return [
      ...(A.leader ? [mk(A.leader, "leader")] : []),
      ...(A.sidekick ? [mk(A.sidekick, "sidekick")] : []),
      ...(A.reports || []).map(p => mk(p, "report")),
      ...(A.adjacent || []).map(p => mk(p, "adjacent")),
    ];
  }
  function seedAccount(A) {
    return {
      id: A.id, name: A.name, asOf: A.asOf || "", source: A.source || "",
      slideTitle: A.slideTitle || `${A.name} Technology Org Chart`, supportBox: A.supportBox ?? "", footer: A.footer ?? "",
      entryOrder: [...(A.entryOrder || [])], validationNotes: [...(A.validationNotes || [])],
      people: seedPeople(A), stage: "Not started", next: "", log: [],
    };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.accounts)) {
        // add any newly published default accounts the user doesn't have yet (and hasn't deleted)
        const have = new Set(s.accounts.map(a => a.id)), gone = new Set(s.deletedSeeds || []);
        ACCOUNTS.filter(a => !have.has(a.id) && !gone.has(a.id)).forEach(a => s.accounts.push(seedAccount(a)));
        return s;
      }
    } catch {}
    return { version: 2, accounts: ACCOUNTS.map(seedAccount) };
  }
  let state = load();
  const persist = () => localStorage.setItem(KEY, JSON.stringify(state));
  persist();

  // ---------- ui state ----------
  const hash = decodeURIComponent(location.hash.slice(1)), inCamp = hash.startsWith("campaign");
  const ui = {
    mode: inCamp ? "campaign" : "account", acct: inCamp ? "" : hash, view: "chart", sel: null, q: "",
    camp: { domains: inCamp && dm(hash.slice(9)) ? [hash.slice(9)] : [], accts: [], q: "" },
  };
  const cur = () => state.accounts.find(a => a.id === ui.acct) || state.accounts[0];
  const person = id => { for (const a of state.accounts) { const p = a.people.find(p => p.id === id); if (p) return p; } };
  const acctOf = p => state.accounts.find(a => a.people.includes(p));
  const setHash = () => history.replaceState(null, "", "#" + (ui.mode === "campaign" ? "campaign" + (ui.camp.domains.length === 1 ? "/" + encodeURIComponent(ui.camp.domains[0]) : "") : ui.acct));

  // ---------- domains ----------
  const inferDomains = p => {
    const d = doms().filter(x => x.re && x.re.test(p.title || "")).map(x => x.id);
    if (p.position === "leader" && !d.includes("CIO")) d.unshift("CIO");
    return d;
  };
  const domainsOf = p => Array.isArray(p.domains) ? p.domains.filter(dm) : inferDomains(p);

  // ---------- helpers ----------
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = u => { u = String(u || "").trim(); if (!u) return ""; if (!/^https?:\/\//i.test(u)) u = "https://" + u; return /^https?:\/\/[^\s"<>]+$/i.test(u) ? u : ""; };
  const tel = t => "tel:" + String(t).replace(/[^\d+]/g, "");
  const chips = p => { const d = domainsOf(p); return d.length ? `<span class="dms">${d.map(dm).map(x => `<span class="dm ${x.cls}">${esc(x.short || x.label)}</span>`).join("")}</span>` : `<span class="none">—</span>`; };
  const relOf = p => (p.rel && p.rel !== "—" ? p.rel : "");
  const statusLabel = s => `<span class="st-label"><span class="dot d-${s}"></span>${STATUS[s] || s}</span>`;
  function toast(msg) {
    const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1400);
  }
  let saveT; const save = (quiet) => { persist(); if (!quiet) { clearTimeout(saveT); saveT = setTimeout(() => toast("Saved"), 400); } };

  // ---------- sidebar ----------
  function renderSidebar() {
    const A = ui.mode === "account" ? cur() : null;
    document.getElementById("acctList").innerHTML = state.accounts.map(a =>
      `<button class="acct-item ${a === A ? "active" : ""}" data-acct="${esc(a.id)}"><span class="nm">${esc(a.name)}</span><span class="st">${a.stage === "Not started" ? "" : esc(a.stage)}</span></button>`).join("");
    document.getElementById("addAccountBtn").innerHTML = `${ic("plus")} New account`;
    const one = ui.mode === "campaign" && ui.camp.domains.length === 1 ? ui.camp.domains[0] : null;
    document.getElementById("campList").innerHTML = doms().map(d => {
      const n = state.accounts.reduce((s, a) => s + a.people.filter(p => domainsOf(p).includes(d.id)).length, 0);
      return `<button class="acct-item camp-item ${one === d.id ? "active" : ""}" data-camp="${esc(d.id)}"><span class="sw ${d.cls}"></span><span class="nm">${esc(d.label)}</span><span class="st">${n}</span></button>`;
    }).join("") + `<button class="acct-item camp-item ${ui.mode === "campaign" && !one ? "active" : ""}" data-camp=""><span class="sw sw-all"></span><span class="nm">All domains</span></button><button class="side-btn" data-newdom>${ic("plus")} New domain</button>`;
    document.getElementById("sideFoot").innerHTML = `
      <button class="side-btn" id="exportAllBtn">${ic("slides")} Export all to PowerPoint</button>
      <button class="side-btn" id="backupBtn">${ic("download")} Download backup</button>
      <button class="side-btn" id="restoreBtn">${ic("upload")} Restore backup</button>
      <a class="side-btn" href="/logout">${ic("logout")} Sign out</a>`;
  }

  // ---------- main ----------
  function card(p, cls = "") {
    const r = relOf(p);
    const icons = [p.email && ic("mail"), p.phone && ic("phone"), p.linkedin && ic("link")].filter(Boolean).join("");
    return `<button class="card ${cls} ${p.highlight ? "hl" : ""} ${p.status === "vacant" ? "vacant" : ""} ${ui.sel === p.id ? "sel" : ""}" data-person="${p.id}">
      ${p.isNew ? `<span class="new">NEW</span>` : ""}
      <span class="nm">${esc(p.name || "Unnamed")}<span class="dot d-${p.status}" title="${esc(STATUS[p.status])}"></span></span>
      <span class="tt">${esc(p.title)}</span>
      ${r || icons ? `<span class="ft">${r ? `<span class="rel ${r}">${r}</span>` : ""}${icons ? `<span class="ci">${icons}</span>` : ""}</span>` : ""}
    </button>`;
  }

  function viewChart(A) {
    const by = pos => A.people.filter(p => p.position === pos);
    const leads = by("leader"), sides = by("sidekick"), reports = by("report"), adj = by("adjacent");
    const top = [
      ...(leads.length ? leads.map(p => card(p, "lead")) : [`<button class="add-card" data-add="leader" style="width:280px">${ic("plus")} Add leader</button>`]),
      ...sides.flatMap(p => [`<span class="link"></span>`, card(p, "side")]),
    ].join("");
    return `
      <div class="chart-top">${top}</div>
      <div class="trunk"></div>
      <div class="tier">
        <div class="cards">${reports.map(p => card(p)).join("") || `<div class="empty">No direct reports yet.</div>`}</div>
      </div>
      <div class="tier-actions"><button class="link-btn" data-add="report">${ic("plus")} Add direct report</button></div>
      <div class="tier-head"><h3>Influencers &amp; adjacent <span class="count">${adj.length || ""}</span></h3><button class="link-btn" data-add="adjacent">${ic("plus")} Add</button></div>
      <div class="cards">${adj.map(p => card(p)).join("") || `<div class="empty">None yet.</div>`}</div>
      <div class="legend">
        ${Object.keys(STATUS).map(s => statusLabel(s)).join("")}
        <span class="st-label"><span style="width:3px;height:12px;background:var(--blue);display:inline-block"></span>Highlighted</span>
      </div>`;
  }

  function viewPeople(A) {
    const q = ui.q.trim().toLowerCase();
    const order = { leader: 0, sidekick: 1, report: 2, adjacent: 3 };
    const rows = A.people
      .filter(p => !q || [p.name, p.title, p.email, p.remit].join(" ").toLowerCase().includes(q))
      .sort((a, b) => order[a.position] - order[b.position]);
    const li = p => safeUrl(p.linkedin);
    return `
      <div class="toolbar">
        <label class="search">${ic("search")}<input id="q" placeholder="Search people" value="${esc(ui.q)}"></label>
        <span style="flex:1"></span>
        <button class="btn" data-add="report">${ic("plus")} Add person</button>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Domains</th><th>Role on chart</th><th>Validation</th><th>Relationship</th><th>Email</th><th>Phone</th><th></th></tr></thead>
        <tbody>${rows.map(p => `<tr data-person="${p.id}" class="${ui.sel === p.id ? "sel" : ""}">
          <td><div class="p-name">${esc(p.name)}</div><div class="p-title">${esc(p.title)}</div></td>
          <td class="c">${chips(p)}</td>
          <td class="c">${POS[p.position]}</td>
          <td class="c">${statusLabel(p.status)}</td>
          <td class="c">${relOf(p) ? `<span class="rel ${relOf(p)}">${relOf(p)}</span>` : `<span class="none">—</span>`}</td>
          <td class="c">${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : `<span class="none">—</span>`}</td>
          <td class="c">${p.phone ? `<a href="${esc(tel(p.phone))}">${esc(p.phone)}</a>` : `<span class="none">—</span>`}</td>
          <td class="c">${li(p) ? `<a href="${esc(li(p))}" target="_blank" rel="noopener" title="LinkedIn">${ic("link")}</a>` : ""}</td>
        </tr>`).join("") || `<tr><td colspan="8" class="empty">No matches.</td></tr>`}</tbody>
      </table></div>`;
  }

  function viewNotes(A) {
    const list = (arr, tag) => arr.length ? `<${tag}>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</${tag}>` : `<div class="empty">Nothing yet.</div>`;
    return `
      <div class="notes-grid">
        <div>
          <div class="composer">
            <textarea id="noteText" placeholder="Log a meeting, call or update…"></textarea>
            <div class="bar"><span>Ctrl/⌘ + Enter to add</span><button class="btn primary" id="addNote">Add note</button></div>
          </div>
          ${A.log.length ? `<ul class="timeline">${A.log.map((n, i) => `<li>
            <div class="when"><span>${esc(new Date(n.at).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }))}</span><button class="del" data-del="${i}" title="Delete">${ic("trash")}</button></div>
            <div class="what">${esc(n.text)}</div></li>`).join("")}</ul>` : `<p class="empty" style="margin-top:18px">No notes yet. Your history with this account will show here.</p>`}
        </div>
        <div>
          <div class="panel"><h4>Entry plan <button class="link-btn" data-settings>Edit</button></h4>${list(A.entryOrder, "ol")}</div>
          <div class="panel"><h4>Open questions <button class="link-btn" data-settings>Edit</button></h4>${list(A.validationNotes, "ul")}</div>
        </div>
      </div>`;
  }

  // ---------- campaign view ----------
  function campData() {
    const C = ui.camp, q = C.q.trim().toLowerCase();
    const hit = p => { const d = domainsOf(p); return C.domains.length ? C.domains.some(x => d.includes(x)) : d.length > 0; };
    const text = p => !q || [p.name, p.title, p.email].join(" ").toLowerCase().includes(q);
    const accts = state.accounts.filter(a => !C.accts.length || C.accts.includes(a.id));
    return {
      groups: accts.map(a => ({ a, people: a.people.filter(p => hit(p) && text(p)) })),
      domainCount: id => accts.reduce((s, a) => s + a.people.filter(p => domainsOf(p).includes(id)).length, 0),
      acctCount: a => a.people.filter(hit).length,
    };
  }
  function viewCampaign() {
    const C = ui.camp, { groups, domainCount, acctCount } = campData();
    const withHits = groups.filter(g => g.people.length), without = groups.filter(g => !g.people.length);
    const total = withHits.reduce((s, g) => s + g.people.length, 0);
    const title = C.domains.length ? C.domains.map(id => dm(id).label).join(" + ") : "All domains";
    const li = p => safeUrl(p.linkedin);
    const table = g => `
      <section class="camp-acct">
        <div class="camp-head"><h3>${esc(g.a.name)}</h3><span class="count">${g.people.length}</span>${g.a.stage !== "Not started" ? `<span class="stage">${esc(g.a.stage)}</span>` : ""}<span style="flex:1"></span><button class="link-btn" data-acct="${esc(g.a.id)}">Open account ${ic("right")}</button></div>
        <div class="table-wrap"><table class="camp-table">
          <colgroup><col style="width:33%"><col style="width:17%"><col style="width:12%"><col style="width:14%"><col><col style="width:12%"><col style="width:40px"></colgroup>
          <thead><tr><th>Name</th><th>Domains</th><th>Relationship</th><th>Validation</th><th>Email</th><th>Phone</th><th></th></tr></thead>
          <tbody>${g.people.map(p => `<tr data-person="${p.id}" class="${ui.sel === p.id ? "sel" : ""}">
            <td><div class="p-name">${esc(p.name || "Unnamed")}</div><div class="p-title">${esc(p.title)}</div></td>
            <td class="c">${chips(p)}</td>
            <td class="c">${relOf(p) ? `<span class="rel ${relOf(p)}">${relOf(p)}</span>` : `<span class="none">—</span>`}</td>
            <td class="c">${statusLabel(p.status)}</td>
            <td class="c">${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : `<span class="none">—</span>`}</td>
            <td class="c">${p.phone ? `<a href="${esc(tel(p.phone))}">${esc(p.phone)}</a>` : `<span class="none">—</span>`}</td>
            <td class="c">${li(p) ? `<a href="${esc(li(p))}" target="_blank" rel="noopener" title="LinkedIn">${ic("link")}</a>` : ""}</td>
          </tr>`).join("")}</tbody>
        </table></div>
      </section>`;
    return `
      <div class="head">
        <div class="grow"><div class="eyebrow">Campaign</div><h1>${esc(title)}</h1><div class="sub">${total} ${total === 1 ? "person" : "people"} across ${withHits.length} of ${groups.length} accounts</div></div>
        ${C.domains.length === 1 && dm(C.domains[0]).custom ? `<div class="actions"><button class="btn ghost" data-editdom="${esc(C.domains[0])}">${ic("edit")} Edit domain</button></div>` : ""}
      </div>
      <div class="camp-grid">
        <div class="camp-main">
          <div class="toolbar"><label class="search">${ic("search")}<input id="cq" placeholder="Search these people" value="${esc(C.q)}"></label></div>
          ${withHits.map(table).join("") || `<p class="empty">No one matches these filters.</p>`}
          ${without.length ? `<p class="camp-empty">No ${esc(title)} contacts yet at ${without.map(g => `<button class="link-btn inline" data-acct="${esc(g.a.id)}">${esc(g.a.name)}</button>`).join(", ")}.</p>` : ""}
        </div>
        <aside class="rail">
          <div class="rail-sec"><h5>Domains</h5>
            ${doms().map(d => `<label class="chk-row"><input type="checkbox" data-cd="${esc(d.id)}" ${C.domains.includes(d.id) ? "checked" : ""}><span class="sw ${d.cls}"></span>${esc(d.label)}<span class="n">${domainCount(d.id)}</span></label>`).join("")}
            <button class="link-btn add-dom" data-newdom>${ic("plus")} New domain</button>
          </div>
          <div class="rail-sec"><h5>Accounts</h5>
            ${state.accounts.map(a => `<label class="chk-row"><input type="checkbox" data-ca="${esc(a.id)}" ${C.accts.includes(a.id) ? "checked" : ""}>${esc(a.name)}<span class="n">${acctCount(a)}</span></label>`).join("")}
          </div>
          <div class="rail-sec">
            <button class="btn" id="campCsv">${ic("download")} Export CSV</button>
            <button class="btn" id="campEmails">${ic("mail")} Copy emails</button>
            ${C.domains.length || C.accts.length || C.q ? `<button class="link-btn clear" id="campClear">Clear filters</button>` : ""}
          </div>
          <p class="hint">Tags are suggested from job titles. Click anyone to correct their tags.</p>
        </aside>
      </div>`;
  }
  function campCsv() {
    const rows = [["Account", "Name", "Title", "Domains", "Role on chart", "Relationship", "Validation", "Email", "Phone", "LinkedIn"]];
    for (const g of campData().groups) for (const p of g.people)
      rows.push([g.a.name, p.name, p.title, domainsOf(p).map(id => dm(id).label).join("; "), POS[p.position], relOf(p), STATUS[p.status], p.email, p.phone, p.linkedin]);
    const cell = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const blob = new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    const tag = ui.camp.domains.length ? ui.camp.domains.map(id => dm(id).label).join(" + ").replace(/[\\/:*?"<>|&]/g, "-") : "All domains";
    a.download = `Campaign ${tag} ${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    toast(`${rows.length - 1} contacts exported`);
  }
  async function campEmails() {
    const emails = campData().groups.flatMap(g => g.people.map(p => p.email).filter(Boolean));
    if (!emails.length) return toast("No email addresses on these people yet");
    try { await navigator.clipboard.writeText(emails.join("; ")); toast(`${emails.length} email${emails.length === 1 ? "" : "s"} copied`); }
    catch { prompt("Copy these addresses:", emails.join("; ")); }
  }

  function render() {
    renderSidebar();
    if (ui.mode === "campaign") { document.getElementById("app").innerHTML = viewCampaign(); return renderDrawer(); }
    const A = cur();
    const app = document.getElementById("app");
    if (!A) { app.innerHTML = `<p class="empty">No accounts. Use “New account” to add one.</p>`; return; }
    ui.acct = A.id;
    const n = A.people.length;
    app.innerHTML = `
      <div class="head">
        <div class="grow"><h1>${esc(A.name)}</h1><div class="sub">${[A.asOf, A.source].filter(Boolean).map(esc).join(" · ")}</div></div>
        <div class="actions">
          <button class="btn ghost" data-settings>${ic("settings")} Settings</button>
          <button class="btn primary" id="exportOne">${ic("slides")} Export slide</button>
        </div>
      </div>
      <div class="status-bar">
        <div class="field"><label for="stage">Stage</label><select id="stage" class="bare">${STAGES.map(s => `<option ${s === A.stage ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        <div class="field next"><label for="next">Next step</label><input id="next" class="bare" placeholder="What's the next move?" value="${esc(A.next)}"></div>
        <div class="field"><label>Last note</label><span style="font-weight:500">${A.log[0] ? esc(new Date(A.log[0].at).toLocaleDateString(undefined, { day: "numeric", month: "short" })) : `<span style="color:var(--faint);font-weight:400">None</span>`}</span></div>
      </div>
      <div class="tabs">
        <button data-view="chart" class="${ui.view === "chart" ? "on" : ""}">Org chart</button>
        <button data-view="people" class="${ui.view === "people" ? "on" : ""}">People <span class="count">${n}</span></button>
        <button data-view="notes" class="${ui.view === "notes" ? "on" : ""}">Notes <span class="count">${A.log.length || ""}</span></button>
      </div>
      <div class="view">${ui.view === "people" ? viewPeople(A) : ui.view === "notes" ? viewNotes(A) : viewChart(A)}</div>`;
    renderDrawer();
  }

  // ---------- drawer ----------
  function renderDrawer() {
    const d = document.getElementById("drawer"), p = ui.sel && person(ui.sel);
    document.getElementById("scrim").classList.toggle("on", !!p);
    d.classList.toggle("open", !!p);
    if (!p) return;
    const li = safeUrl(p.linkedin), A = acctOf(p), mine = Array.isArray(p.domains), tagged = domainsOf(p);
    const contacts = [
      p.email && `${ic("mail")}<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`,
      p.phone && `${ic("phone")}<a href="${esc(tel(p.phone))}">${esc(p.phone)}</a>`,
      li && `${ic("link")}<a href="${esc(li)}" target="_blank" rel="noopener">LinkedIn profile</a>`,
    ].filter(Boolean);
    d.innerHTML = `
      <div class="dr-head">
        <div class="dr-top">
          <span style="font-size:12px;color:var(--muted)">${ui.mode === "campaign" && A ? `${esc(A.name)} · ` : ""}${POS[p.position]}${p.isNew ? ` · <span style="color:var(--blue);font-weight:600">New in role</span>` : ""}</span>
          <span><button class="btn ghost icon" id="drEdit" title="Edit">${ic("edit")}</button><button class="btn ghost icon" id="drClose" title="Close">${ic("x")}</button></span>
        </div>
        <h2>${esc(p.name || "Unnamed")}</h2><div class="t">${esc(p.title)}</div>
      </div>
      <div class="dr-body">
        <div class="sec"><h5>Relationship</h5>
          <div class="seg">${RELS.map(r => `<button class="${r} ${p.rel === r ? "on" : ""}" data-rel="${r}">${r}</button>`).join("")}</div>
          <textarea class="note-area" id="pNote" placeholder="Notes on this person…">${esc(p.note)}</textarea>
        </div>
        <div class="sec"><h5>Campaign domains</h5>
          <div class="seg dseg">${doms().map(x => `<button class="${tagged.includes(x.id) ? "on" : ""}" data-dom="${esc(x.id)}">${esc(x.label)}</button>`).join("")}</div>
          <div class="dm-note">${mine ? `Tagged by you · <button class="link-btn" id="domReset">Reset to suggested</button>` : "Suggested from job title. Click to correct."} · <button class="link-btn" data-newdom="tag">New domain</button></div>
        </div>
        <div class="sec"><h5>Contact</h5>
          ${contacts.length ? `<div class="kv">${contacts.join("")}</div>` : `<button class="btn" id="drAddContact">${ic("plus")} Add contact details</button>`}
        </div>
        ${p.remit ? `<div class="sec"><h5>Remit</h5><div class="prose">${esc(p.remit)}</div></div>` : ""}
        <div class="sec"><h5>Validation</h5><div class="prose">${statusLabel(p.status)}${p.evidence ? `<div class="ev">${esc(p.evidence)}</div>` : ""}</div></div>
      </div>`;
  }
  const select = id => { ui.sel = id; render(); };

  // ---------- person dialog ----------
  const pDlg = document.getElementById("personDlg"), pForm = document.getElementById("personForm");
  document.getElementById("moveUp").innerHTML = ic("left");
  document.getElementById("moveDown").innerHTML = ic("right");
  let editing = null;
  function openPerson(p, isNew) {
    editing = { p, isNew };
    document.getElementById("personDlgTitle").textContent = isNew ? "Add person" : "Edit person";
    for (const el of pForm.elements) if (el.name) el.type === "checkbox" ? (el.checked = !!p[el.name]) : (el.value = p[el.name] ?? "");
    for (const id of ["delPerson", "moveUp", "moveDown"]) document.getElementById(id).style.display = isNew ? "none" : "";
    pDlg.showModal(); pForm.elements.name.focus();
  }
  const blank = position => ({ id: uid(), position, name: "", title: "", remit: "", status: "unverified", evidence: "", isNew: false, highlight: false, email: "", phone: "", linkedin: "", rel: "—", note: "" });
  pForm.addEventListener("submit", () => {
    const p = editing.p;
    for (const el of pForm.elements) if (el.name) p[el.name] = el.type === "checkbox" ? el.checked : el.value.trim();
    if (editing.isNew) { cur().people.push(p); ui.sel = p.id; }
    save(); render();
  });
  document.getElementById("cancelPerson").onclick = () => pDlg.close();
  document.getElementById("delPerson").onclick = () => {
    const A = acctOf(editing.p);
    if (!confirm(`Remove ${editing.p.name} from ${A.name}?`)) return;
    A.people = A.people.filter(x => x !== editing.p); if (ui.sel === editing.p.id) ui.sel = null;
    save(); pDlg.close(); render();
  };
  function move(dir) {
    const p = editing.p, A = acctOf(p), same = A.people.filter(x => x.position === p.position), j = same.indexOf(p) + dir;
    if (j < 0 || j >= same.length) return;
    const a = A.people.indexOf(p), b = A.people.indexOf(same[j]);
    [A.people[a], A.people[b]] = [A.people[b], A.people[a]]; save(true); render();
  }
  document.getElementById("moveUp").onclick = () => move(-1);
  document.getElementById("moveDown").onclick = () => move(1);

  // ---------- account dialog ----------
  const aDlg = document.getElementById("acctDlg"), aForm = document.getElementById("acctForm");
  function openAccount() {
    const A = cur(), f = aForm.elements;
    f.name.value = A.name; f.slideTitle.value = A.slideTitle || ""; f.supportBox.value = A.supportBox || ""; f.footer.value = A.footer || "";
    f.entryOrder.value = A.entryOrder.join("\n"); f.validationNotes.value = A.validationNotes.join("\n");
    document.getElementById("resetAcct").style.display = ACCOUNTS.some(x => x.id === A.id) ? "" : "none";
    aDlg.showModal();
  }
  aForm.addEventListener("submit", () => {
    const A = cur(), f = aForm.elements, lines = v => v.split("\n").map(s => s.trim()).filter(Boolean);
    A.name = f.name.value.trim() || A.name; A.slideTitle = f.slideTitle.value.trim(); A.supportBox = f.supportBox.value.trim(); A.footer = f.footer.value.trim();
    A.entryOrder = lines(f.entryOrder.value); A.validationNotes = lines(f.validationNotes.value);
    save(); render();
  });
  document.getElementById("cancelAcct").onclick = () => aDlg.close();
  document.getElementById("delAcct").onclick = () => {
    const A = cur();
    if (!confirm(`Delete ${A.name} with all its people and notes? Download a backup first if unsure.`)) return;
    if (ACCOUNTS.some(x => x.id === A.id)) (state.deletedSeeds ||= []).push(A.id);
    state.accounts = state.accounts.filter(a => a !== A); ui.acct = state.accounts[0]?.id; ui.sel = null;
    save(); aDlg.close(); render();
  };
  document.getElementById("resetAcct").onclick = () => {
    const A = cur();
    if (!confirm(`Replace ${A.name}'s people with the original validated list? Edits, contact details and per-person notes for this account will be lost. Account notes are kept.`)) return;
    A.people = seedPeople(ACCOUNTS.find(x => x.id === A.id)); ui.sel = null; save(); aDlg.close(); render();
  };

  // ---------- custom domain dialog ----------
  const dDlg = document.getElementById("domDlg"), dForm = document.getElementById("domForm");
  let domEdit = null;
  function openDomain(id, tagPerson) {
    const d = id && (state.customDomains || []).find(x => x.id === id);
    domEdit = { d, tagPerson };
    document.getElementById("domDlgTitle").textContent = d ? "Edit domain" : "New campaign domain";
    dForm.elements.label.value = d ? d.label : ""; dForm.elements.keywords.value = d ? d.keywords || "" : "";
    document.getElementById("delDom").style.display = d ? "" : "none";
    dDlg.showModal(); dForm.elements.label.focus();
  }
  dForm.addEventListener("submit", () => {
    const label = dForm.elements.label.value.trim(), keywords = dForm.elements.keywords.value.trim();
    if (!label) return;
    let { d, tagPerson } = domEdit;
    if (d) Object.assign(d, { label, keywords });
    else {
      d = { id: "c_" + uid(), label, keywords }; (state.customDomains ||= []).push(d);
      if (tagPerson) tagPerson.domains = [...domainsOf(tagPerson), d.id];
      else { ui.mode = "campaign"; ui.camp = { domains: [d.id], accts: [], q: "" }; ui.sel = null; setHash(); }
    }
    save(); render();
  });
  document.getElementById("cancelDom").onclick = () => dDlg.close();
  document.getElementById("delDom").onclick = () => {
    const d = domEdit.d;
    if (!confirm(`Delete the ${d.label} domain? People tagged with it keep their other tags.`)) return;
    state.customDomains = state.customDomains.filter(x => x !== d);
    for (const a of state.accounts) for (const p of a.people) if (Array.isArray(p.domains)) p.domains = p.domains.filter(x => x !== d.id);
    ui.camp.domains = ui.camp.domains.filter(x => x !== d.id); setHash();
    save(); dDlg.close(); render();
  };

  // ---------- export / backup ----------
  async function doExport(accts) {
    const date = new Date().toISOString().slice(0, 10);
    const name = (accts.length === 1 ? `${accts[0].name} Technology Org Chart ${date}.pptx` : `Account Org Charts ${date}.pptx`).replace(/[\\/:*?"<>|]/g, "");
    try { await exportOrgChartPptx(accts, name); toast("Slide downloaded"); } catch (err) { alert("PowerPoint export failed: " + err.message); }
  }
  function backup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `account-org-charts-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  }
  document.getElementById("importFile").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || !Array.isArray(data.accounts)) throw 0;
      if (!confirm("Replace everything in this browser with the backup?")) return;
      state = data; ui.acct = state.accounts[0]?.id; ui.sel = null; save(); render();
    } catch { alert("That file isn't a valid backup."); }
    e.target.value = "";
  };

  // ---------- events ----------
  function addNote() {
    const ta = document.getElementById("noteText"), text = ta.value.trim(); if (!text) return;
    cur().log.unshift({ at: new Date().toISOString(), text }); save(); render();
  }
  document.addEventListener("click", e => {
    const t = e.target, c = s => t.closest(s);
    let el;
    if ((el = c("[data-acct]"))) { ui.mode = "account"; ui.acct = el.dataset.acct; ui.sel = null; ui.q = ""; setHash(); document.querySelector(".main").scrollTop = 0; return render(); }
    if ((el = c("[data-camp]"))) { ui.mode = "campaign"; ui.camp = { domains: el.dataset.camp ? [el.dataset.camp] : [], accts: [], q: "" }; ui.sel = null; setHash(); document.querySelector(".main").scrollTop = 0; return render(); }
    if ((el = c("[data-dom]"))) {
      const p = person(ui.sel), id = el.dataset.dom, d = domainsOf(p);
      p.domains = doms().map(x => x.id).filter(x => x === id ? !d.includes(x) : d.includes(x)); save(); return render();
    }
    if ((el = c("[data-newdom]"))) return openDomain(null, el.dataset.newdom === "tag" ? person(ui.sel) : null);
    if ((el = c("[data-editdom]"))) return openDomain(el.dataset.editdom);
    if (c("#domReset")) { delete person(ui.sel).domains; save(); return render(); }
    if (c("#campCsv")) return campCsv();
    if (c("#campEmails")) return campEmails();
    if (c("#campClear")) { ui.camp = { domains: [], accts: [], q: "" }; setHash(); return render(); }
    if ((el = c("[data-view]"))) { ui.view = el.dataset.view; return render(); }
    if ((el = c("[data-person]"))) return select(ui.sel === el.dataset.person ? null : el.dataset.person);
    if ((el = c("[data-add]"))) return openPerson(blank(el.dataset.add), true);
    if ((el = c("[data-rel]"))) { const p = person(ui.sel); p.rel = p.rel === el.dataset.rel ? "—" : el.dataset.rel; save(); return render(); }
    if ((el = c("[data-del]"))) { if (confirm("Delete this note?")) { cur().log.splice(+el.dataset.del, 1); save(); render(); } return; }
    if (c("[data-settings]")) return openAccount();
    if (c("#drEdit") || c("#drAddContact")) return openPerson(person(ui.sel), false);
    if (c("#drClose") || t.id === "scrim") return select(null);
    if (c("#exportOne")) return doExport([cur()]);
    if (c("#exportAllBtn")) return doExport(state.accounts);
    if (c("#backupBtn")) return backup();
    if (c("#restoreBtn")) return document.getElementById("importFile").click();
    if (c("#addNote")) return addNote();
    if (c("#addAccountBtn")) {
      const name = prompt("Account name"); if (!name || !name.trim()) return;
      const A = seedAccount({ id: uid(), name: name.trim(), supportBox: "Gartner Support", footer: "RESTRICTED", leader: { name: "TBD", title: "CIO", status: "vacant" } });
      state.accounts.push(A); ui.mode = "account"; ui.acct = A.id; ui.sel = null; setHash(); save(); render();
    }
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "stage") { cur().stage = t.value; save(); renderSidebar(); }
    else if (t.dataset.cd || t.dataset.ca) {
      const list = t.dataset.cd ? ui.camp.domains : ui.camp.accts, v = t.dataset.cd || t.dataset.ca;
      if (t.checked) list.push(v); else list.splice(list.indexOf(v), 1);
      if (t.dataset.cd) ui.camp.domains = doms().map(x => x.id).filter(x => list.includes(x));
      setHash(); render();
    }
  });
  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "next") { cur().next = t.value; save(); }
    else if (t.id === "pNote") { person(ui.sel).note = t.value; save(); }
    else if (t.id === "q" || t.id === "cq") {
      if (t.id === "q") ui.q = t.value; else ui.camp.q = t.value;
      const pos = t.selectionStart; render();
      const q = document.getElementById(t.id); q.focus(); q.setSelectionRange(pos, pos);
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && ui.sel && !document.querySelector("dialog[open]")) select(null);
    if (e.target.id === "noteText" && e.key === "Enter" && (e.ctrlKey || e.metaKey)) addNote();
  });

  render();
})();
