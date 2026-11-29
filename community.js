const API_URL = "https://script.google.com/macros/s/AKfycbwT_Epz1zX3KMwqaOFW9kuSskO9XPmcm7sgNcoqWb79gmUxSGfH7tujWDMwB7r9XYd4Xw/exec"
;(function () {
  const rawSlug = window.location.pathname.split("/").pop() || "";
  const slug = decodeURIComponent(rawSlug).toLowerCase();
  if (!slug || slug === "index.html") return;

  function isPageDark() {
    const bg = window.getComputedStyle(document.body).backgroundColor || "";
    const match = bg.match(/\d+/g);
    if (!match || match.length < 3) return false;
    const r = Number(match[0]);
    const g = Number(match[1]);
    const b = Number(match[2]);
    const a = match.length >= 4 ? Number(match[3]) : 1;
    if (a === 0) return false;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 128;
  }

  const dark = isPageDark();
  const voteStorageKey = "biosci_vote_" + slug;
  const cooldownKey = "biosci_comment_cd_" + slug;

  const style = document.createElement("style");
  style.textContent =
    ".bsb-comm{margin:1.75rem 0 1.25rem;padding:1.5rem;border-radius:18px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;" +
    (dark
      ? "background:#0e1628;border:1px solid rgba(148,163,184,0.22);color:#e2e8f0;}"
      : "background:#ffffff;border:1.5px solid #cbd5e1;color:#0f172a;box-shadow:0 4px 16px rgba(15,23,42,0.04);}") +
    ".bsb-comm-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.85rem;padding-bottom:1rem;margin-bottom:1.1rem;" +
    (dark ? "border-bottom:1px solid rgba(148,163,184,0.18);}" : "border-bottom:1px solid #e2e8f0;}") +
    ".bsb-comm-title{font-size:1.15rem;font-weight:800;margin:0;}" +
    ".bsb-comm-sub{font-size:0.82rem;margin-top:0.15rem;" + (dark ? "color:#94a3b8;}" : "color:#64748b;}") +
    ".bsb-vote-group{display:flex;gap:0.5rem;flex-wrap:wrap;}" +
    ".bsb-vote-btn{display:inline-flex;align-items:center;gap:0.45rem;padding:0.5rem 0.9rem;border-radius:10px;font-size:0.84rem;font-weight:700;cursor:pointer;transition:all 0.15s;" +
    (dark
      ? "background:#142038;border:1px solid rgba(148,163,184,0.25);color:#e2e8f0;}"
      : "background:#f8fafc;border:1.5px solid #cbd5e1;color:#0f172a;}") +
    ".bsb-vote-btn:hover{border-color:#0d9488;}" +
    ".bsb-vote-btn.active-like{background:#059669;border-color:#059669;color:#ffffff;}" +
    ".bsb-vote-btn.active-dislike{background:#dc2626;border-color:#dc2626;color:#ffffff;}" +
    ".bsb-form{display:flex;flex-direction:column;gap:0.65rem;margin-bottom:1.25rem;}" +
    ".bsb-input,.bsb-textarea{width:100%;padding:0.7rem 0.9rem;border-radius:10px;font-family:inherit;font-size:0.88rem;outline:none;" +
    (dark
      ? "background:#070b14;border:1px solid rgba(148,163,184,0.25);color:#f8fafc;}"
      : "background:#f8fafc;border:1.5px solid #cbd5e1;color:#0f172a;}") +
    ".bsb-input:focus,.bsb-textarea:focus{border-color:#0d9488;}" +
    ".bsb-textarea{min-height:84px;resize:vertical;}" +
    ".bsb-form-foot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;}" +
    ".bsb-submit{background:#0d9488;color:#ffffff;border:none;padding:0.58rem 1.15rem;border-radius:10px;font-size:0.85rem;font-weight:700;cursor:pointer;}" +
    ".bsb-submit:hover:not(:disabled){background:#0f766e;}" +
    ".bsb-submit:disabled{opacity:0.55;cursor:not-allowed;}" +
    ".bsb-msg{font-size:0.82rem;font-weight:600;}" +
    ".bsb-msg.ok{color:#10b981;}" +
    ".bsb-msg.err{color:#ef4444;}" +
    ".bsb-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;}" +
    ".bsb-list{display:flex;flex-direction:column;gap:0.7rem;}" +
    ".bsb-item{padding:0.85rem 1rem;border-radius:12px;" +
    (dark
      ? "background:rgba(7,11,20,0.65);border:1px solid rgba(148,163,184,0.16);}"
      : "background:#f8fafc;border:1px solid #e2e8f0;}") +
    ".bsb-item-top{display:flex;justify-content:space-between;align-items:baseline;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.3rem;}" +
    ".bsb-author{font-size:0.85rem;font-weight:700;}" +
    ".bsb-time{font-size:0.75rem;" + (dark ? "color:#94a3b8;}" : "color:#64748b;}") +
    ".bsb-body{font-size:0.87rem;white-space:pre-wrap;word-break:break-word;margin:0;}" +
    ".bsb-empty{font-size:0.85rem;text-align:center;padding:1rem;" + (dark ? "color:#94a3b8;}" : "color:#64748b;}");
  document.head.appendChild(style);

  const section = document.createElement("section");
  section.className = "bsb-comm";
  section.id = "komentar-pembaca";
  section.innerHTML =
    '<div class="bsb-comm-head">' +
      '<div>' +
        '<h2 class="bsb-comm-title">Tanggapan &amp; Diskusi Pembaca</h2>' +
        '<div class="bsb-comm-sub">Beri penilaian atau tulis komentar tanpa perlu login.</div>' +
      '</div>' +
      '<div class="bsb-vote-group">' +
        '<button type="button" class="bsb-vote-btn" id="bsb-like-btn">👍 Suka <span id="bsb-like-cnt">0</span></button>' +
        '<button type="button" class="bsb-vote-btn" id="bsb-dislike-btn">👎 Kurang <span id="bsb-dislike-cnt">0</span></button>' +
      '</div>' +
    '</div>' +
    '<form class="bsb-form" id="bsb-comment-form">' +
      '<input type="text" class="bsb-hp" id="bsb-hp" tabindex="-1" autocomplete="off" />' +
      '<input type="text" class="bsb-input" id="bsb-name" maxlength="50" placeholder="Nama Anda (opsional, biarkan kosong untuk Anonim)" />' +
      '<textarea class="bsb-textarea" id="bsb-text" maxlength="600" required placeholder="Tulis pertanyaan, diskusi, atau pendapat Anda tentang riset ini..."></textarea>' +
      '<div class="bsb-form-foot">' +
        '<span class="bsb-msg" id="bsb-status"></span>' +
        '<button type="submit" class="bsb-submit" id="bsb-submit">Kirim Komentar</button>' +
      '</div>' +
    '</form>' +
    '<div class="bsb-list" id="bsb-list"><div class="bsb-empty">Memuat tanggapan pembaca...</div></div>';

  const footer = document.querySelector("footer");
  if (footer && footer.parentNode) {
    footer.parentNode.insertBefore(section, footer);
  } else {
    const main = document.querySelector("main") || document.body;
    main.appendChild(section);
  }

  const likeBtn = document.getElementById("bsb-like-btn");
  const dislikeBtn = document.getElementById("bsb-dislike-btn");
  const likeCntEl = document.getElementById("bsb-like-cnt");
  const dislikeCntEl = document.getElementById("bsb-dislike-cnt");
  const formEl = document.getElementById("bsb-comment-form");
  const nameEl = document.getElementById("bsb-name");
  const textEl = document.getElementById("bsb-text");
  const hpEl = document.getElementById("bsb-hp");
  const statusEl = document.getElementById("bsb-status");
  const submitBtn = document.getElementById("bsb-submit");
  const listEl = document.getElementById("bsb-list");

  let likes = 0;
  let dislikes = 0;
  let currentVote = "";
  let comments = [];
  let votingBusy = false;

  try {
    currentVote = localStorage.getItem(voteStorageKey) || "";
  } catch (e) {}

  function formatTimeIndo(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function renderVotes() {
    likeCntEl.textContent = String(likes);
    dislikeCntEl.textContent = String(dislikes);
    likeBtn.classList.toggle("active-like", currentVote === "like");
    dislikeBtn.classList.toggle("active-dislike", currentVote === "dislike");
  }

  function renderComments() {
    listEl.innerHTML = "";
    if (!comments || comments.length === 0) {
      const empty = document.createElement("div");
      empty.className = "bsb-empty";
      empty.textContent = "Belum ada komentar. Jadilah yang pertama berdiskusi di sini!";
      listEl.appendChild(empty);
      return;
    }

    comments.forEach(function (c) {
      const item = document.createElement("div");
      item.className = "bsb-item";

      const top = document.createElement("div");
      top.className = "bsb-item-top";

      const author = document.createElement("span");
      author.className = "bsb-author";
      author.textContent = c.name || "Pembaca Anonim";

      const time = document.createElement("span");
      time.className = "bsb-time";
      time.textContent = formatTimeIndo(c.time);

      const body = document.createElement("p");
      body.className = "bsb-body";
      body.textContent = c.message || "";

      top.appendChild(author);
      top.appendChild(time);
      item.appendChild(top);
      item.appendChild(body);
      listEl.appendChild(item);
    });
  }

  async function postToApi(payload) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Gagal menghubungi server");
    return res.json();
  }

  async function handleVote(target) {
    if (votingBusy) return;
    if (API_URL.indexOf("http") !== 0) {
      statusEl.className = "bsb-msg err";
      statusEl.textContent = "URL Apps Script belum diisi di community.js.";
      return;
    }

    votingBusy = true;
    const prevVote = currentVote;
    const nextVote = currentVote === target ? "" : target;

    if (prevVote === "like") likes = Math.max(0, likes - 1);
    if (prevVote === "dislike") dislikes = Math.max(0, dislikes - 1);
    if (nextVote === "like") likes += 1;
    if (nextVote === "dislike") dislikes += 1;
    currentVote = nextVote;
    renderVotes();

    try {
      const res = await postToApi({
        action: "vote",
        slug: slug,
        prevVote: prevVote,
        nextVote: nextVote
      });
      if (res && res.ok) {
        likes = Number(res.likes) || 0;
        dislikes = Number(res.dislikes) || 0;
        try { localStorage.setItem(voteStorageKey, nextVote); } catch (e) {}
        renderVotes();
      }
    } catch (e) {
      statusEl.className = "bsb-msg err";
      statusEl.textContent = "Gagal menyimpan suara. Coba lagi.";
    } finally {
      votingBusy = false;
    }
  }

  likeBtn.addEventListener("click", function () { handleVote("like"); });
  dislikeBtn.addEventListener("click", function () { handleVote("dislike"); });

  formEl.addEventListener("submit", async function (evt) {
    evt.preventDefault();
    if (API_URL.indexOf("http") !== 0) {
      statusEl.className = "bsb-msg err";
      statusEl.textContent = "URL Apps Script belum diisi di community.js.";
      return;
    }

    const msg = textEl.value.trim();
    if (!msg) return;

    try {
      const lastSent = Number(localStorage.getItem(cooldownKey) || 0);
      if (Date.now() - lastSent < 20000) {
        statusEl.className = "bsb-msg err";
        statusEl.textContent = "Tunggu sebentar sebelum mengirim komentar berikutnya.";
        return;
      }
    } catch (e) {}

    submitBtn.disabled = true;
    submitBtn.textContent = "Mengirim...";
    statusEl.textContent = "";

    try {
      const res = await postToApi({
        action: "comment",
        slug: slug,
        name: nameEl.value.trim(),
        message: msg,
        website: hpEl.value
      });

      if (res && res.ok && res.comment) {
        comments.unshift(res.comment);
        renderComments();
        textEl.value = "";
        statusEl.className = "bsb-msg ok";
        statusEl.textContent = "Komentar berhasil dikirim!";
        try { localStorage.setItem(cooldownKey, String(Date.now())); } catch (e) {}
      } else {
        throw new Error("Respons tidak valid");
      }
    } catch (e) {
      statusEl.className = "bsb-msg err";
      statusEl.textContent = "Gagal mengirim komentar. Coba muat ulang halaman.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Kirim Komentar";
    }
  });

  async function loadInitial() {
    renderVotes();
    if (API_URL.indexOf("http") !== 0) {
      listEl.innerHTML = '<div class="bsb-empty">Menunggu pemasangan URL Apps Script di file community.js.</div>';
      return;
    }

    try {
      const res = await fetch(API_URL + "?slug=" + encodeURIComponent(slug));
      if (!res.ok) throw new Error("Gagal memuat");
      const data = await res.json();
      if (data && data.ok) {
        likes = Number(data.likes) || 0;
        dislikes = Number(data.dislikes) || 0;
        comments = Array.isArray(data.comments) ? data.comments : [];
        renderVotes();
        renderComments();
      }
    } catch (e) {
      listEl.innerHTML = '<div class="bsb-empty">Belum dapat memuat komentar saat ini.</div>';
    }
  }

  loadInitial();
})();
