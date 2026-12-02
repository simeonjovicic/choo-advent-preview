(function () {
  "use strict";
  const TAGE = window.TAGE || [];
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const ICON = {
    dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>',
    photos: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.6"/></svg>',
    zip: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M11 9h2M11 12h2M11 15h2"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>'
  };

  // Heute (Wiener Zeit) innerhalb 1.–24.12.2026
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Vienna" }).format(new Date());
  const heute = ymd.startsWith("2026-12-") ? Number(ymd.slice(8, 10)) : 0;

  // Bilder als Dateien teilen (Handy: "Bilder sichern" in Fotos) — nur wo der Browser das kann
  const touch = window.matchMedia("(pointer: coarse)").matches;
  let canShareFiles = false;
  try {
    canShareFiles = touch && !!navigator.canShare && navigator.canShare({ files: [new File([new Blob()], "x.jpg", { type: "image/jpeg" })] });
  } catch (e) { canShareFiles = false; }

  const toastEl = $("#toast");
  let toastT = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function chips() {
    const el = $("#chips");
    el.innerHTML = TAGE.map((d) => {
      const cls = ["chip", d.status, d.n === heute ? "heute" : ""].join(" ");
      const label = d.status === "sonntag" ? "So" : d.n;
      const title = d.status === "sonntag" ? `${d.datum} geschlossen` : `Tag ${d.n} · ${d.datum}` + (d.status === "in_arbeit" ? " (in Arbeit)" : "");
      return `<a class="${cls}" href="#tag-${pad(d.n)}" title="${esc(title)}">${label}</a>`;
    }).join("");
  }

  function dayCard(d) {
    const art = document.createElement("article");
    art.id = `tag-${pad(d.n)}`;
    const badge = d.n === heute ? '<span class="badge">Heute</span>' : "";
    const offer = d.angebote.length ? `<div class="doffer">${d.angebote.map(esc).join(" · ")}</div>` : "";
    if (d.status === "sonntag") {
      art.className = "day mini sonntag";
      art.innerHTML = `<div class="dhead"><span class="dnum">${d.n}</span><span class="ddate">${esc(d.datum)}</span>${badge}<span class="state">Sonntag · geschlossen, kein Post</span></div>`;
      return art;
    }
    if (d.status !== "fertig") {
      art.className = "day mini in_arbeit";
      art.innerHTML = `<div class="dhead"><span class="dnum">Tag ${d.n}</span><span class="ddate">${esc(d.datum)}</span>${badge}<span class="state">wird gerade erstellt</span>${offer}</div>`;
      return art;
    }
    art.className = "day";
    const k = d.slides.length;
    const imgs = d.slides.map((s, i) => `<img src="${s}" alt="Tag ${d.n}, Slide ${i + 1}" draggable="false" loading="lazy" decoding="async">`).join("");
    const dots = d.slides.map((_, i) => `<span class="${i ? "" : "on"}"></span>`).join("");
    const singles = d.slides.map((s, i) => `<a href="${s}" download>Slide ${i + 1}</a>`).join("");
    art.innerHTML = `
      <div class="dhead"><span class="dnum">Tag ${d.n}</span><span class="ddate">${esc(d.datum)}</span>${badge}${offer}</div>
      <div class="dbody">
        <div class="car">
          <div class="track">${imgs}</div>
          <button class="cbtn l" aria-label="Vorherige Slide" hidden>‹</button>
          <button class="cbtn r" aria-label="Nächste Slide">›</button>
          <div class="cbar"><span class="count">1/${k}</span><div class="dots">${dots}</div><a class="slidedl" href="${d.slides[0]}" download>${ICON.dl}<span>Slide 1 laden</span></a></div>
        </div>
        <div class="side">
          <div class="btns">
            ${canShareFiles ? `<button class="btn primary grow share">${ICON.photos}In Fotos sichern <small>(${k} Slides)</small></button>` : ""}
            <a class="btn ${canShareFiles ? "" : "primary "}grow" href="${d.zip}" download>${ICON.zip}Alle Slides (ZIP) <small>${String(d.zip_mb).replace(".", ",")} MB</small></a>
          </div>
          <div class="single">Einzeln: ${singles}</div>
          <div class="capbox">
            <div class="caphead"><span>Caption</span><button class="btn copy">${ICON.copy}<span>Kopieren</span></button></div>
            <pre class="cap">${esc(d.caption)}</pre>
          </div>
        </div>
      </div>`;

    // Karussell
    const track = $(".track", art), L = $(".cbtn.l", art), R = $(".cbtn.r", art), cnt = $(".count", art), dl = $(".slidedl", art);
    const ds = art.querySelectorAll(".dots span");
    const upd = () => {
      const i = Math.max(0, Math.min(k - 1, Math.round(track.scrollLeft / track.clientWidth)));
      L.hidden = i <= 0;
      R.hidden = i >= k - 1;
      cnt.textContent = `${i + 1}/${k}`;
      ds.forEach((x, j) => x.classList.toggle("on", j === i));
      dl.href = d.slides[i];
      dl.querySelector("span").textContent = `Slide ${i + 1} laden`;
    };
    track.addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true });
    L.onclick = () => track.scrollBy({ left: -track.clientWidth, behavior: "smooth" });
    R.onclick = () => track.scrollBy({ left: track.clientWidth, behavior: "smooth" });

    // Caption kopieren
    const copyBtn = $(".copy", art);
    copyBtn.onclick = async () => {
      const ok = await copyText(d.caption);
      if (ok) {
        copyBtn.classList.add("done");
        copyBtn.querySelector("span").textContent = "Kopiert";
        toast(`Caption Tag ${d.n} kopiert`);
        setTimeout(() => { copyBtn.classList.remove("done"); copyBtn.querySelector("span").textContent = "Kopieren"; }, 2500);
      } else {
        selectText($(".cap", art));
        toast("Text markiert – jetzt kopieren");
      }
    };

    // In Fotos sichern (Teilen-Menü mit den Original-Dateien)
    const shareBtn = $(".share", art);
    if (shareBtn) {
      let files = null;
      const load = () => (files = files || Promise.all(d.slides.map(async (s, i) => {
        const r = await fetch(s);
        if (!r.ok) throw new Error(s);
        return new File([await r.blob()], `Choo_Tag${pad(d.n)}_${i + 1}.jpg`, { type: "image/jpeg" });
      })));
      art.preload = load;
      shareBtn.onclick = async () => {
        try {
          const f = await load();
          await navigator.share({ files: f });
        } catch (e) {
          if (e && e.name === "AbortError") return;
          files = null;
          toast("Teilen nicht möglich – bitte ZIP oder einzelne Slides laden");
        }
      };
    }
    return art;
  }

  async function copyText(t) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(t);
        return true;
      }
    } catch (e) { /* Fallback unten */ }
    const ta = document.createElement("textarea");
    ta.value = t;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, t.length);
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function selectText(el) {
    const r = document.createRange();
    r.selectNodeContents(el);
    const s = window.getSelection();
    s.removeAllRanges();
    s.addRange(r);
  }

  function render() {
    chips();
    const box = $("#days");
    box.innerHTML = "";
    TAGE.forEach((d) => box.appendChild(dayCard(d)));
    // Dateien fuers Teilen vorladen, sobald ein Tag sichtbar ist (damit das Teilen-Menue sofort aufgeht)
    if (canShareFiles && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && e.target.preload) { e.target.preload().catch(() => {}); io.unobserve(e.target); }
      }), { rootMargin: "200px" });
      box.querySelectorAll(".day").forEach((c) => c.preload && io.observe(c));
    }
  }

  function jump(smooth) {
    let id = location.hash.slice(1);
    if (!id) {
      // ohne Link: zum heutigen Tag (bzw. zum naechsten Posttag) springen
      const next = TAGE.find((d) => d.n >= heute && d.status !== "sonntag");
      if (!heute || !next) return;
      id = `tag-${pad(next.n)}`;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }

  render();
  window.addEventListener("hashchange", () => jump(true));
  requestAnimationFrame(() => jump(false));
})();
