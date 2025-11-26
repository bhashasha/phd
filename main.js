// MAIN JS: theme toggle, blog, admin panel, order form

document.addEventListener("DOMContentLoaded", function () {
  setupThemeToggle();
  renderBlogPosts();
  setupAdminPanel();
  setupOrderForm();
});

/* ================= THEME TOGGLE ================= */

function setupThemeToggle() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;

  // Load saved theme
  const saved = localStorage.getItem("bss_theme");
  if (saved === "dark") {
    document.body.classList.add("dark");
  }

  updateThemeButtonText(btn);

  btn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("bss_theme", isDark ? "dark" : "light");
    updateThemeButtonText(btn);
  });
}

function updateThemeButtonText(btn) {
  if (document.body.classList.contains("dark")) {
    btn.textContent = "Light Mode";
  } else {
    btn.textContent = "Dark Mode";
  }
}

/* ================= BLOG: RENDER POSTS ================= */

function renderBlogPosts() {
  const container = document.getElementById("blogPosts");
  if (!container) return;

  let posts = [];
  try {
    posts = JSON.parse(localStorage.getItem("bss_posts") || "[]");
  } catch (e) {
    posts = [];
  }

  if (!posts || posts.length === 0) {
    container.innerHTML = "<p>No blog posts added yet.</p>";
    return;
  }

  // Newest first
  posts.sort((a, b) => {
    const da = new Date(a.createdAt || 0);
    const db = new Date(b.createdAt || 0);
    return db - da;
  });

  let html = "";
  posts.forEach((p) => {
    const title = escapeHtml(p.title || "");
    const dateStr = escapeHtml(p.date || "");
    const content = escapeHtml(p.content || "").replace(/\n/g, "<br>");
    html += `
      <article class="blog-post">
        <h3>${title}</h3>
        <div class="blog-meta">${dateStr}</div>
        <p>${content}</p>
      </article>
    `;
  });
  container.innerHTML = html;
}

/* ================= ADMIN PANEL ================= */

function setupAdminPanel() {
  const loginForm = document.getElementById("adminLoginForm");
  const adminArea = document.getElementById("adminArea");
  const loginBox = document.getElementById("adminLoginBox");
  const postsList = document.getElementById("adminPostsList");
  const newPostForm = document.getElementById("newPostForm");

  if (!loginForm || !adminArea) return; // not on admin page

  const isLogged = localStorage.getItem("bss_admin_logged") === "1";
  if (isLogged) {
    showAdminArea();
  }

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const u = loginForm.username.value.trim();
    const p = loginForm.password.value.trim();

    // Basic check (NOT secure – only for simple use)
    if (u === "admin" && p === "12345") {
      localStorage.setItem("bss_admin_logged", "1");
      showAdminArea();
    } else {
      alert("Invalid username or password.");
    }
  });

  function showAdminArea() {
    if (loginBox) loginBox.style.display = "none";
    adminArea.style.display = "block";
    loadAdminPosts();
  }

  function loadAdminPosts() {
    if (!postsList) return;
    let posts = [];
    try {
      posts = JSON.parse(localStorage.getItem("bss_posts") || "[]");
    } catch (e) {
      posts = [];
    }

    if (!posts || posts.length === 0) {
      postsList.innerHTML = "<p>No posts yet.</p>";
      return;
    }

    let html = "<ul>";
    posts.forEach((p, idx) => {
      html += `<li>#${idx + 1}: ${escapeHtml(p.title || "")} (${escapeHtml(
        p.date || ""
      )})</li>`;
    });
    html += "</ul>";
    postsList.innerHTML = html;
  }

  if (newPostForm) {
    newPostForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const title = newPostForm.postTitle.value.trim();
      const date = newPostForm.postDate.value.trim();
      const content = newPostForm.postContent.value.trim();

      if (!title || !content) {
        alert("Please fill title and content.");
        return;
      }

      let posts = [];
      try {
        posts = JSON.parse(localStorage.getItem("bss_posts") || "[]");
      } catch (e) {
        posts = [];
      }

      posts.push({
        title,
        date: date || new Date().toLocaleDateString(),
        content,
        createdAt: new Date().toISOString(),
      });

      localStorage.setItem("bss_posts", JSON.stringify(posts));
      newPostForm.reset();
      alert("Post saved! It will now show on the Blog page.");
      loadAdminPosts();
    });
  }

  // Logout button
  const logoutBtn = document.getElementById("adminLogout");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      localStorage.removeItem("bss_admin_logged");
      location.reload();
    });
  }

  // Clear posts
  const clearBtn = document.getElementById("clearPosts");
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (confirm("Delete all blog posts?")) {
        localStorage.removeItem("bss_posts");
        loadAdminPosts();
      }
    });
  }
}

/* ================= ORDER FORM (WhatsApp) ================= */

function setupOrderForm() {
  const form = document.getElementById("orderForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const email = form.email.value.trim();
    const course = form.course.value.trim();
    const service = form.service.value.trim();
    const deadline = form.deadline.value.trim();
    const details = form.details.value.trim();

    let msg = `New Order Enquiry:%0A`;
    msg += `Name: ${name}%0A`;
    msg += `Phone: ${phone}%0A`;
    msg += `Email: ${email}%0A`;
    msg += `Course/Subject: ${course}%0A`;
    msg += `Service: ${service}%0A`;
    msg += `Deadline: ${deadline}%0A`;
    msg += `Details: ${details}`;

    const url = "https://wa.me/919001522068?text=" + msg;
    window.open(url, "_blank");
  });
}

/* ================= HELPERS ================= */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
