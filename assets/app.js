(function () {
  "use strict";
  const POSTS = window.POSTS || [];
  const SECTIONS = window.SECTIONS || [];
  const $ = (s, el = document) => el.querySelector(s);
  const ICON = {
    multi: '<svg class="multi" viewBox="0 0 24 24" fill="#fff"><path d="M19 3H9a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z"/><path d="M5 7v12a2 2 0 0 0 2 2h12" fill="none" stroke="#fff" stroke-width="2"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4Z"/></svg>',
    comment: '<svg viewBox="0 0 24 24"><path d="M20.7 16.9A9 9 0 1 0 17 20.6L21 21Z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M22 3 9.2 10.1M22 3l-7 18-3.8-8.9L2 9.6Z"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V3h14Z"/></svg>'
  };

  let section = SECTIONS[0] ? SECTIONS[0].id : "";
  let view = "grid";
  let current = -1;

  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtCaption = (t) => esc(t).replace(/([#@][\wäöüÄÖÜß.]+[\wäöüÄÖÜß])/g, '<span class="h">$1</span>');
  const inSection = () => POSTS.filter((p) => p.section === section);

  function stats() {
    const n = (id) => POSTS.filter((p) => p.section === id).length;
    const slides = POSTS.reduce((a, p) => a + p.slides.length, 0);
    $("#stats").innerHTML =
      `<li><b>${n("ankuendigung")}</b> Ankündigungen</li><li><b>${n("tuerchen")}</b> Tagesposts</li><li><b>${slides}</b> Slides</li>`;
  }

  function highlights() {
    const el = $("#highlights");
    el.innerHTML = "";
    SECTIONS.forEach((s) => {
      const first = POSTS.find((p) => p.section === s.id);
      if (!first) return;
      const b = document.createElement("button");
      b.className = "hl" + (s.id === section ? " active" : "");
      b.innerHTML = `<div class="ring"><img src="${first.thumb}" alt=""></div><span>${esc(s.label)}</span>`;
      b.onclick = () => setSection(s.id);
      el.appendChild(b);
    });
  }

  function tabs() {
    const el = $("#tabs");
    el.innerHTML = "";
    SECTIONS.forEach((s) => {
      if (!POSTS.some((p) => p.section === s.id)) return;
      const b = document.createElement("button");
      b.className = "tab" + (s.id === section ? " active" : "");
      b.setAttribute("role", "tab");
      b.textContent = s.label;
      b.onclick = () => setSection(s.id);
      el.appendChild(b);
    });
    const s = SECTIONS.find((x) => x.id === section);
    $("#secinfo").textContent = s ? s.info : "";
  }

  function grid() {
    const el = $("#grid");
    el.innerHTML = "";
    inSection().forEach((p) => {
      const t = document.createElement("button");
      t.className = "tile";
      t.setAttribute("aria-label", p.title);
      t.innerHTML = `<img src="${p.thumb}" alt="${esc(p.title)}" loading="lazy">${ICON.multi}` +
        (p.tag ? `<span class="tag">${esc(p.tag)}</span>` : "") + `<span class="label">${esc(p.title)}</span>`;
      t.onclick = () => openPost(POSTS.indexOf(p));
      el.appendChild(t);
    });
  }

  function card(p, inModal) {
    const art = document.createElement("article");
    art.className = "post";
    const imgs = p.slides.map((s, i) => `<img src="${s}" alt="${esc(p.title)} – Slide ${i + 1}" draggable="false" ${i && !inModal ? 'loading="lazy"' : ""}>`).join("");
    const dots = p.slides.map((_, i) => `<span class="dot${i ? "" : " on"}"></span>`).join("");
    const long = p.caption.split("\n").length > 2 || p.caption.length > 110;
    art.innerHTML = `
      <div class="phead"><img src="img/avatar.jpg" alt=""><div><div class="who">choo.asiamarket</div><div class="loc">Choo Foodstore · Wien</div></div></div>
      <div class="car">
        <div class="track">${imgs}</div>
        <span class="count">1/${p.slides.length}</span>
        <button class="cbtn l" aria-label="Zurück" hidden>‹</button>
        <button class="cbtn r" aria-label="Weiter">›</button>
      </div>
      <div class="pbody">
        <div class="actions">
          <button class="like" aria-label="Gefällt mir">${ICON.heart}</button>${ICON.comment}${ICON.share}
          <div class="sp">${dots}</div>${ICON.save}
        </div>
        <div class="caption${long && !inModal ? " clamp" : ""}"><b>choo.asiamarket</b> ${fmtCaption(p.caption)}</div>
        ${long && !inModal ? '<button class="more">mehr</button>' : ""}
        <div class="note"><b>${esc(p.title)}</b><br>${esc(p.note)}</div>
        <div class="when">Entwurf · nicht veröffentlicht</div>
      </div>`;
    const track = $(".track", art), L = $(".cbtn.l", art), R = $(".cbtn.r", art), cnt = $(".count", art);
    const ds = art.querySelectorAll(".dot");
    const idx = () => Math.round(track.scrollLeft / track.clientWidth);
    const upd = () => {
      const i = idx();
      L.hidden = i <= 0;
      R.hidden = i >= p.slides.length - 1;
      cnt.textContent = `${i + 1}/${p.slides.length}`;
      ds.forEach((d, k) => d.classList.toggle("on", k === i));
    };
    track.addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true });
    L.onclick = () => track.scrollBy({ left: -track.clientWidth, behavior: "smooth" });
    R.onclick = () => track.scrollBy({ left: track.clientWidth, behavior: "smooth" });
    art.slide = (d) => track.scrollBy({ left: d * track.clientWidth, behavior: "smooth" });
    const like = $(".like", art);
    like.onclick = () => like.classList.toggle("on");
    track.addEventListener("dblclick", () => like.classList.add("on"));
    const more = $(".more", art);
    if (more) more.onclick = () => { $(".caption", art).classList.remove("clamp"); more.remove(); };
    return art;
  }

  function feed() {
    const el = $("#feed");
    el.innerHTML = "";
    inSection().forEach((p) => el.appendChild(card(p, false)));
  }

  function render() {
    highlights(); tabs();
    $("#grid").hidden = view !== "grid";
    $("#feed").hidden = view !== "feed";
    if (view === "grid") grid(); else feed();
    document.querySelectorAll(".vbtn").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  }

  function setSection(id) {
    section = id;
    render();
    $(".tabbar").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Modal
  const modal = $("#modal"), mbody = $("#mbody");
  let mcard = null;
  const isMobile = () => window.matchMedia("(max-width: 760px)").matches;
  let io = null;
  function openPost(i) {
    current = i;
    const p = POSTS[i];
    mbody.innerHTML = "";
    if (io) { io.disconnect(); io = null; }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (isMobile()) {
      // Wie Instagram am Handy: Feed ab dem angetippten Post, hoch/runter wischen zwischen Posts
      const list = inSection().includes(p) ? inSection() : [p];
      const s = SECTIONS.find((x) => x.id === p.section);
      $("#mtitle").textContent = s ? s.label : "Beiträge";
      modal.classList.add("asfeed");
      list.forEach((q) => {
        const c = card(q, false);
        c.dataset.id = q.id;
        mbody.appendChild(c);
      });
      mcard = mbody.querySelector(`[data-id="${p.id}"]`);
      modal.scrollTop = 0;
      requestAnimationFrame(() => { if (mcard) modal.scrollTop = mcard.offsetTop - $("#mbar").offsetHeight; });
      io = new IntersectionObserver((es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            const k = POSTS.findIndex((x) => x.id === e.target.dataset.id);
            if (k >= 0) { current = k; mcard = e.target; history.replaceState(null, "", "#" + POSTS[k].id); }
          }
        });
      }, { root: modal, threshold: 0.6 });
      mbody.querySelectorAll(".post").forEach((c) => io.observe(c));
    } else {
      modal.classList.remove("asfeed");
      mcard = card(p, true);
      mbody.appendChild(mcard);
      modal.scrollTop = 0;
    }
    if (location.hash !== "#" + p.id) history.replaceState(null, "", "#" + p.id);
    const list = inSection().length ? inSection() : POSTS;
    const k = list.indexOf(p);
    $("#mprev").hidden = k <= 0;
    $("#mnext").hidden = k < 0 || k >= list.length - 1;
  }
  function closePost() {
    if (io) { io.disconnect(); io = null; }
    modal.classList.remove("asfeed");
    modal.hidden = true;
    mbody.innerHTML = "";
    mcard = null;
    document.body.style.overflow = "";
    history.replaceState(null, "", location.pathname + location.search);
  }
  function step(d) {
    const list = inSection();
    const k = list.indexOf(POSTS[current]);
    const n = list[k + d];
    if (n) openPost(POSTS.indexOf(n));
  }
  $("#mclose").onclick = closePost;
  $("#mback").onclick = closePost;
  $("#mprev").onclick = () => step(-1);
  $("#mnext").onclick = () => step(1);
  modal.addEventListener("click", (e) => { if (e.target === modal) closePost(); });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") closePost();
    else if (e.key === "ArrowRight") mcard && mcard.slide(1);
    else if (e.key === "ArrowLeft") mcard && mcard.slide(-1);
    else if (e.key === "ArrowDown") step(1);
    else if (e.key === "ArrowUp") step(-1);
  });

  document.querySelectorAll(".vbtn").forEach((b) => (b.onclick = () => { view = b.dataset.view; render(); }));

  stats();
  render();
  function fromHash() {
    const h = location.hash.slice(1);
    if (!h) return;
    const i = POSTS.findIndex((p) => p.id === h);
    if (i >= 0 && i !== current) { section = POSTS[i].section; render(); openPost(i); }
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
