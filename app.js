/* ==========================================================================
   DATA DUMMY AWAL (Untuk Pengujian Lokal Sebelum Integrasi Supabase)
   ========================================================================== */
const DUMMY_PORTFOLIOS = [
  {
    id: "dummy-1",
    title: "Crimson Citadel: Worldbuilding & Lore",
    category: "Game Story",
    summary:
      "Perancangan konsep dunia benteng digital bernuansa crimson lengkap dengan faksi, sejarah, dan alur cerita utama.",
    content:
      "Proyek eksplorasi narasi bertema Crimson Digital Fortress. Di dunia ini, setiap benteng menyimpan fragmen data kuno yang dijaga oleh para penjaga sistem. Konsep ini menggabungkan atmosfer misterius game RPG dengan struktur arsitektur pertahanan yang rapi dan strategis.",
    image_url: "",
    created_at: "2026-12-10T08:00:00Z",
  },
  {
    id: "dummy-2",
    title: "Codex Karakter: Sang Penjaga Gerbang",
    category: "Karakter & Konsep",
    summary:
      "Profil karakter orisinal dengan latar belakang taktis, peran cerita, dan dinamika konflik dalam dunia digital.",
    content:
      "Terinspirasi dari game berbasis cerita yang memiliki karakter kuat dan unik, dokumen codex ini memetakan motivasi, kekuatan, kelemahan, serta hubungan antarkarakter agar alur dunia terasa hidup dan konsisten.",
    image_url: "https://placehold.co/600x400?text=Codex+Karakter",
    created_at: "2026-12-11T09:30:00Z",
  },
  {
    id: "dummy-3",
    title: "Prototipe Antarmuka Crimson Fortress",
    category: "Web Development",
    summary:
      "Eksperimen struktur halaman web statis menggunakan HTML5, CSS3, dan JavaScript yang ringan serta terstruktur.",
    content:
      "Eksplorasi membangun fondasi web portofolio tanpa framework eksternal. Fokus utama berada pada kerapian struktur DOM, aksesibilitas elemen semantik, fallback gambar otomatis, dan pemisahan halaman publik serta mini CMS.",
    image_url: "https://placehold.co/600x400?text=Web+Prototype",
    created_at: "2026-12-12T14:15:00Z",
  },
];

// Kredensial simulasi untuk pengujian login lokal sebelum integrasi Supabase Auth
const DUMMY_ADMIN_CREDENTIALS = {
  email: "admin@fortress.dev",
  password: "admin123",
};

const FALLBACK_IMAGE_URL = "https://placehold.co/600x400";
const LOCAL_STORAGE_DATA_KEY = "crimson_fortress_portfolios";
const LOCAL_STORAGE_AUTH_KEY = "crimson_fortress_dummy_session";

/* ==========================================================================
   KONFIGURASI SUPABASE
   // TODO: INTEGRASI SUPABASE - Isi URL & Anon Key dari Project Settings Supabase
   ========================================================================== */
const SUPABASE_URL = "https://kanypmqtiwnqzyeycqzl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Kc3XGwNQAIZeXuwRYB431w__tIsoH8E";

const isSupabaseConfigured =
  typeof window.supabase !== "undefined" &&
  SUPABASE_URL !== "https://YOUR_PROJECT_ID.supabase.co" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY";

const supabaseClient = isSupabaseConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/* ==========================================================================
   HELPER PENYIMPANAN LOKAL (MODE DUMMY)
   ========================================================================== */
function getLocalPortfolios() {
  const saved = localStorage.getItem(LOCAL_STORAGE_DATA_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    } catch (_) {
      // Fallback ke data dummy jika JSON lokal rusak
    }
  }
  localStorage.setItem(LOCAL_STORAGE_DATA_KEY, JSON.stringify(DUMMY_PORTFOLIOS));
  return [...DUMMY_PORTFOLIOS];
}

function saveLocalPortfolios(items) {
  localStorage.setItem(LOCAL_STORAGE_DATA_KEY, JSON.stringify(items));
}

function resolveImageUrl(url) {
  if (typeof url === "string" && url.trim() !== "") {
    return url.trim();
  }
  return FALLBACK_IMAGE_URL;
}

/* ==========================================================================
   FUNGSI ASYNC DATA & AUTENTIKASI (SIAP INTEGRASI SUPABASE)
   ========================================================================== */

// TODO: INTEGRASI SUPABASE - Mengambil seluruh data dari tabel `portfolios`
async function fetchPortfolios() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("portfolios")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return data || [];
  }

  // Fallback mode dummy lokal
  return getLocalPortfolios();
}

// TODO: INTEGRASI SUPABASE - Menambahkan data baru ke tabel `portfolios`
async function createPortfolio(payload) {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("portfolios")
      .insert([payload])
      .select();

    if (error) {
      throw new Error(error.message);
    }
    return data ? data[0] : null;
  }

  // Fallback mode dummy lokal
  const current = getLocalPortfolios();
  const newItem = {
    id: `dummy-${Date.now()}`,
    title: payload.title,
    category: payload.category,
    summary: payload.summary,
    content: payload.content,
    image_url: payload.image_url || "",
    created_at: new Date().toISOString(),
  };
  current.unshift(newItem);
  saveLocalPortfolios(current);
  return newItem;
}

// TODO: INTEGRASI SUPABASE - Menghapus data berdasarkan `id` dari tabel `portfolios`
async function deletePortfolio(id) {
  if (supabaseClient) {
    const { error } = await supabaseClient
      .from("portfolios")
      .delete()
      .eq("id", id);

    if (error) {
      throw new Error(error.message);
    }
    return true;
  }

  // Fallback mode dummy lokal
  const filtered = getLocalPortfolios().filter((item) => item.id !== id);
  saveLocalPortfolios(filtered);
  return true;
}

// TODO: INTEGRASI SUPABASE - Mengecek sesi login Supabase Auth
async function checkAuthSession() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) return null;
    return data.session;
  }

  // Fallback mode dummy lokal
  return localStorage.getItem(LOCAL_STORAGE_AUTH_KEY) === "authenticated"
    ? { user: { email: DUMMY_ADMIN_CREDENTIALS.email } }
    : null;
}

// TODO: INTEGRASI SUPABASE - Login admin menggunakan Email & Password
async function loginAdmin(email, password) {
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }
    return data.session;
  }

  // Simulasi login dummy lokal
  if (
    email === DUMMY_ADMIN_CREDENTIALS.email &&
    password === DUMMY_ADMIN_CREDENTIALS.password
  ) {
    localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, "authenticated");
    return { user: { email } };
  }

  throw new Error("Email atau password salah. (Mode Dummy: admin@fortress.dev / admin123)");
}

// TODO: INTEGRASI SUPABASE - Logout admin dari sesi saat ini
async function logoutAdmin() {
  if (supabaseClient) {
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
    return;
  }

  // Fallback mode dummy lokal
  localStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
}

/* ==========================================================================
   LOGIKA HALAMAN PUBLIK (index.html)
   ========================================================================== */
function openDetailModal(item) {
  const modal = document.getElementById("detail-modal");
  const modalImage = document.getElementById("modal-image");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalContent = document.getElementById("modal-content");

  if (!modal || !modalImage || !modalCategory || !modalTitle || !modalContent) {
    return;
  }

  modalImage.onerror = function () {
    this.onerror = null;
    this.src = FALLBACK_IMAGE_URL;
  };
  modalImage.src = resolveImageUrl(item.image_url);
  modalImage.alt = item.title || "Gambar karya portofolio";

  modalCategory.textContent = item.category || "Umum";
  modalTitle.textContent = item.title || "Tanpa Judul";
  modalContent.textContent = item.content || "";

  modal.classList.remove("hidden");
}

function closeDetailModal() {
  const modal = document.getElementById("detail-modal");
  if (modal) {
    modal.classList.add("hidden");
  }
}

function renderPublicPortfolios(items) {
  const grid = document.getElementById("portfolio-grid");
  const emptyState = document.getElementById("portfolio-empty-state");
  if (!grid) return;

  grid.innerHTML = "";

  if (!items || items.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");

  items.forEach((item) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "portfolio-card";

    const img = document.createElement("img");
    img.className = "portfolio-card-img";
    img.alt = item.title || "Gambar sampul karya";
    img.onerror = function () {
      this.onerror = null;
      this.src = FALLBACK_IMAGE_URL;
    };
    img.src = resolveImageUrl(item.image_url);

    const body = document.createElement("div");
    body.className = "portfolio-card-body";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "badge";
    categoryBadge.textContent = item.category || "Umum";

    const titleEl = document.createElement("h3");
    titleEl.className = "portfolio-card-title";
    titleEl.textContent = item.title || "Tanpa Judul";

    const summaryEl = document.createElement("p");
    summaryEl.className = "portfolio-card-summary";
    summaryEl.textContent = item.summary || "";

    body.appendChild(categoryBadge);
    body.appendChild(titleEl);
    body.appendChild(summaryEl);

    card.appendChild(img);
    card.appendChild(body);

    card.addEventListener("click", () => openDetailModal(item));
    grid.appendChild(card);
  });
}

async function initPublicPage() {
  const portfolioGrid = document.getElementById("portfolio-grid");
  if (!portfolioGrid) return;

  try {
    const items = await fetchPortfolios();
    renderPublicPortfolios(items);
  } catch (error) {
    portfolioGrid.innerHTML = `<p class="status-message error">Gagal memuat data: ${error.message}</p>`;
  }

  const closeBtn = document.getElementById("modal-close-btn");
  const backdrop = document.getElementById("modal-backdrop");

  if (closeBtn) {
    closeBtn.addEventListener("click", closeDetailModal);
  }

  if (backdrop) {
    backdrop.addEventListener("click", closeDetailModal);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDetailModal();
    }
  });
}

/* ==========================================================================
   LOGIKA HALAMAN ADMIN MINI CMS (admin.html)
   ========================================================================== */
function setAdminView(isAuthenticated) {
  const loginSection = document.getElementById("login-section");
  const cmsDashboard = document.getElementById("cms-dashboard");
  const logoutBtn = document.getElementById("logout-btn");

  if (!loginSection || !cmsDashboard || !logoutBtn) return;

  if (isAuthenticated) {
    loginSection.classList.add("hidden");
    cmsDashboard.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
  } else {
    loginSection.classList.remove("hidden");
    cmsDashboard.classList.add("hidden");
    logoutBtn.classList.add("hidden");
  }
}

function showStatusMessage(elementId, message, type) {
  const el = document.getElementById(elementId);
  if (!el) return;

  el.textContent = message;
  el.classList.remove("hidden", "error", "success");
  if (type) {
    el.classList.add(type);
  }
}

function renderAdminContentList(items) {
  const listContainer = document.getElementById("admin-content-list");
  const emptyState = document.getElementById("admin-empty-state");
  if (!listContainer) return;

  listContainer.innerHTML = "";

  if (!items || items.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "admin-list-item";

    const info = document.createElement("div");
    info.className = "admin-list-info";

    const title = document.createElement("p");
    title.className = "admin-list-title";
    title.textContent = item.title || "Tanpa Judul";

    const meta = document.createElement("p");
    meta.className = "admin-list-meta";
    meta.textContent = `${item.category || "Umum"} — ${item.summary || ""}`;

    info.appendChild(title);
    info.appendChild(meta);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-danger";
    deleteBtn.textContent = "Hapus";

    deleteBtn.addEventListener("click", async () => {
      try {
        await deletePortfolio(item.id);
        await refreshAdminList();
      } catch (error) {
        alert(`Gagal menghapus konten: ${error.message}`);
      }
    });

    row.appendChild(info);
    row.appendChild(deleteBtn);
    listContainer.appendChild(row);
  });
}

async function refreshAdminList() {
  const listContainer = document.getElementById("admin-content-list");
  if (!listContainer) return;

  try {
    const items = await fetchPortfolios();
    renderAdminContentList(items);
  } catch (error) {
    listContainer.innerHTML = `<p class="status-message error">Gagal memuat daftar konten: ${error.message}</p>`;
  }
}

async function initAdminPage() {
  const loginForm = document.getElementById("login-form");
  const addContentForm = document.getElementById("add-content-form");
  const logoutBtn = document.getElementById("logout-btn");

  // Pastikan halaman ini benar-benar halaman admin sebelum memasang listener
  if (!loginForm && !addContentForm) return;

  // Auth Guard: Cek sesi login saat halaman admin dibuka
  const session = await checkAuthSession();
  const isLoggedIn = Boolean(session);
  setAdminView(isLoggedIn);

  if (isLoggedIn) {
    await refreshAdminList();
  }

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const emailInput = document.getElementById("login-email");
      const passwordInput = document.getElementById("login-password");
      const loginError = document.getElementById("login-error");

      if (loginError) loginError.classList.add("hidden");

      const email = emailInput ? emailInput.value.trim() : "";
      const password = passwordInput ? passwordInput.value : "";

      try {
        await loginAdmin(email, password);
        setAdminView(true);
        loginForm.reset();
        await refreshAdminList();
      } catch (error) {
        showStatusMessage("login-error", error.message, "error");
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await logoutAdmin();
        setAdminView(false);
      } catch (error) {
        alert(`Gagal logout: ${error.message}`);
      }
    });
  }

  if (addContentForm) {
    addContentForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const titleInput = document.getElementById("input-title");
      const categoryInput = document.getElementById("input-category");
      const imageUrlInput = document.getElementById("input-image-url");
      const summaryInput = document.getElementById("input-summary");
      const contentInput = document.getElementById("input-content");

      const payload = {
        title: titleInput ? titleInput.value.trim() : "",
        category: categoryInput ? categoryInput.value.trim() : "",
        image_url: imageUrlInput ? imageUrlInput.value.trim() : "",
        summary: summaryInput ? summaryInput.value.trim() : "",
        content: contentInput ? contentInput.value.trim() : "",
      };

      try {
        await createPortfolio(payload);
        addContentForm.reset();
        showStatusMessage("form-status", "Konten berhasil ditambahkan.", "success");
        await refreshAdminList();
      } catch (error) {
        showStatusMessage("form-status", `Gagal menyimpan konten: ${error.message}`, "error");
      }
    });
  }
}

/* ==========================================================================
   INISIALISASI APLIKASI
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
  if (document.getElementById("portfolio-grid")) {
    await initPublicPage();
  }

  if (document.getElementById("login-section")) {
    await initAdminPage();
  }
});
