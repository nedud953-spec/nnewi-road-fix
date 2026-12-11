/* ANAMBRA FIX ROAD — vanilla JavaScript demo */
(() => {
  "use strict";

  const STORAGE = {
    reports: "afr_reports_v1",
    users: "afr_users_v1",
    currentUser: "afr_current_user_v1",
    messages: "afr_messages_v1",
    theme: "afr_theme_v1",
    votes: "afr_votes_v1",
  };

  const LGAS = [
    "Aguata",
    "Anambra East",
    "Anambra West",
    "Anaocha",
    "Awka North",
    "Awka South",
    "Ayamelum",
    "Dunukofia",
    "Ekwusigo",
    "Idemili North",
    "Idemili South",
    "Ihiala",
    "Njikoka",
    "Nnewi North",
    "Nnewi South",
    "Ogbaru",
    "Onitsha North",
    "Onitsha South",
    "Orumba North",
    "Orumba South",
    "Oyi",
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];

  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  };

  const write = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));

  const escapeHTML = (value = "") =>
    String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );

  const sampleReports = [
    {
      id: "sample-1",
      roadName: "Enugu–Onitsha Expressway",
      lga: "Njikoka",
      community: "Abagana",
      issueType: "Pothole",
      severity: "High",
      description:
        "Several deep potholes are affecting vehicles along this stretch, especially after rainfall.",
      status: "Under review",
      createdAt: "2026-11-18T10:00:00.000Z",
      votes: 12,
      images: [],
      sample: true,
    },
    {
      id: "sample-2",
      roadName: "Nnobi–Ihiala Road",
      lga: "Ihiala",
      community: "Nnobi",
      issueType: "Road erosion",
      severity: "Critical",
      description:
        "Erosion has damaged part of the road shoulder and is making it difficult for larger vehicles to pass safely.",
      status: "Pending",
      createdAt: "2026-11-20T09:00:00.000Z",
      votes: 24,
      images: [],
      sample: true,
    },
    {
      id: "sample-3",
      roadName: "Zik Avenue",
      lga: "Awka South",
      community: "Awka",
      issueType: "Blocked drainage",
      severity: "Medium",
      description:
        "Drainage channels appear blocked and water collects near the roadside during heavy rainfall.",
      status: "In progress",
      createdAt: "2026-11-22T12:00:00.000Z",
      votes: 8,
      images: [],
      sample: true,
    },
  ];

  let reports = read(STORAGE.reports, null);

  if (!Array.isArray(reports)) {
    reports = sampleReports;
    write(STORAGE.reports, reports);
  }

  let selectedImages = [];
  let authMode = "login";
  let toastTimer;

  function toast(message) {
    const node = $("#toast");

    if (!node) return;

    node.textContent = message;
    node.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => node.classList.remove("show"), 3000);
  }

  function populateLgas() {
    const filter = $("#lgaFilter");
    const form = $("#reportLga");

    LGAS.forEach((lga) => {
      if (filter) filter.add(new Option(lga, lga));
      if (form) form.add(new Option(lga, lga));
    });

    const chips = $("#lgaChips");

    if (chips) {
      chips.innerHTML = LGAS.map(
        (lga) =>
          `<button class="lga-chip" type="button" data-lga="${escapeHTML(lga)}">${escapeHTML(lga)}</button>`,
      ).join("");
    }
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  function statusClass(status) {
    if (status === "Completed") return "completed";
    if (status === "In progress") return "in-progress";
    return "";
  }

  function renderReports() {
    const grid = $("#reportsGrid");

    if (!grid) return;

    const query = ($("#reportSearch")?.value || "").trim().toLowerCase();
    const status = $("#statusFilter")?.value || "all";
    const lga = $("#lgaFilter")?.value || "all";

    const filtered = reports.filter((report) => {
      const haystack = [
        report.roadName,
        report.lga,
        report.community,
        report.issueType,
        report.description,
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!query || haystack.includes(query)) &&
        (status === "all" || report.status === status) &&
        (lga === "all" || report.lga === lga)
      );
    });

    grid.innerHTML = filtered
      .map((report) => {
        const image = report.images && report.images[0];

        const imageMarkup = image
          ? `<img src="${image}" alt="Road condition reported at ${escapeHTML(report.roadName)}">`
          : "";

        const imageClass = report.issueType.toLowerCase().includes("flood")
          ? "image-flood"
          : report.issueType.toLowerCase().includes("erosion")
            ? "image-erosion"
            : report.issueType.toLowerCase().includes("drainage")
              ? "image-drainage"
              : "";

        return `
        <article class="report-card">
          <div class="report-image ${imageClass}">
            ${imageMarkup}
            <span class="status-pill ${statusClass(report.status)}">
              ${escapeHTML(report.status)}
            </span>
          </div>

          <div class="report-card-body">
            <div class="report-meta">
              <span>${escapeHTML(report.issueType.toUpperCase())}</span>
              <span>${formatDate(report.createdAt)}</span>
            </div>

            <h3>${escapeHTML(report.roadName)}</h3>

            <div class="report-location">
              ⌖ ${escapeHTML(report.community ? report.community + ", " : "")}${escapeHTML(report.lga)}, Anambra
            </div>

            <p>${escapeHTML(report.description)}</p>

            <div class="report-card-bottom">
              <span class="severity ${report.severity.toLowerCase()}">
                ${escapeHTML(report.severity.toUpperCase())} SEVERITY
              </span>

              <button
                class="report-votes"
                type="button"
                data-vote="${escapeHTML(report.id)}"
                aria-label="Support this report"
              >
                ↑ ${Number(report.votes) || 0} support
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");

    $("#emptyReports")?.classList.toggle("hidden", filtered.length !== 0);

    grid.classList.toggle("hidden", filtered.length === 0);

    renderStats();
  }

  function renderStats() {
    const total = reports.length;

    if ($("#statTotal")) {
      $("#statTotal").textContent = total.toLocaleString("en-NG");
    }

    if ($("#statPending")) {
      $("#statPending").textContent = reports
        .filter((r) => r.status === "Pending")
        .length.toLocaleString("en-NG");
    }

    if ($("#statResolved")) {
      $("#statResolved").textContent = reports
        .filter((r) => r.status === "Completed")
        .length.toLocaleString("en-NG");
    }
  }

  function saveReports() {
    write(STORAGE.reports, reports);
    renderReports();
  }

  function handleImageSelection(event) {
    const files = [...event.target.files];

    if (files.length > 3) {
      toast("Please select no more than 3 images.");
      event.target.value = "";
      return;
    }

    if (
      files.some(
        (file) =>
          !file.type.startsWith("image/") || file.size > 5 * 1024 * 1024,
      )
    ) {
      toast("Choose image files smaller than 5MB each.");
      event.target.value = "";
      return;
    }

    selectedImages = [];

    const previews = $("#imagePreviews");
    previews.innerHTML = "";

    files.forEach((file) => {
      const reader = new FileReader();

      reader.onload = () => {
        selectedImages.push(String(reader.result));

        const img = document.createElement("img");
        img.src = String(reader.result);
        img.alt = "Selected road photo preview";

        previews.append(img);
      };

      reader.readAsDataURL(file);
    });
  }

  function handleReportSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const report = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),

      roadName: String(data.get("roadName")).trim(),
      lga: String(data.get("lga")),
      community: String(data.get("community") || "").trim(),
      issueType: String(data.get("issueType")),
      severity: String(data.get("severity")),
      description: String(data.get("description")).trim(),
      status: "Pending",
      createdAt: new Date().toISOString(),
      votes: 0,
      images: selectedImages.slice(0, 3),
      sample: false,
    };

    reports.unshift(report);

    try {
      saveReports();

      form.reset();
      selectedImages = [];

      $("#imagePreviews").innerHTML = "";

      $("#reportFeedback").textContent =
        "Your report has been saved in this browser demo.";

      $("#reportFeedback").classList.remove("error");

      toast("Road report saved successfully.");

      $("#reports").scrollIntoView({
        behavior: "smooth",
      });
    } catch (error) {
      $("#reportFeedback").textContent =
        "Browser storage is full. Try removing some photos and submitting again.";

      $("#reportFeedback").classList.add("error");
    }
  }

  function handleVote(id) {
    const votes = read(STORAGE.votes, []);

    if (votes.includes(id)) {
      toast("You've already supported this report in this browser.");
      return;
    }

    const report = reports.find((item) => item.id === id);

    if (!report) return;

    report.votes = (Number(report.votes) || 0) + 1;

    votes.push(id);

    write(STORAGE.votes, votes);

    saveReports();

    toast("Thanks for supporting this report.");
  }

  function openAuth(mode) {
    authMode = mode;

    const modal = $("#authModal");

    if (!modal) return;

    updateAuthModal();

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    $("#authForm input")?.focus();
  }

  function closeAuth() {
    $("#authModal")?.classList.add("hidden");

    document.body.style.overflow = "";

    $("#authFeedback").textContent = "";
  }

  function updateAuthModal() {
    const register = authMode === "register";

    $("#authTitle").textContent = register
      ? "Create your account"
      : "Welcome back";

    $("#authSubtitle").textContent = register
      ? "Join the Anambra Fix Road demo community."
      : "Sign in to this browser demo.";

    $("#authNameWrap").classList.toggle("hidden", !register);

    $("#authNameWrap input").required = register;

    $("#authSubmit").textContent = register ? "Create account" : "Sign in";

    $("#authSwitch").innerHTML = register
      ? 'Already have an account? <button type="button" data-switch-auth="login">Sign in</button>'
      : 'New here? <button type="button" data-switch-auth="register">Create an account</button>';

    $("#authFeedback").textContent = "";
  }

  function handleAuthSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const email = String(data.get("email")).trim().toLowerCase();
    const password = String(data.get("password"));

    const users = read(STORAGE.users, []);

    const feedback = $("#authFeedback");

    try {
      if (authMode === "register") {
        const fullName = String(data.get("fullName")).trim();

        if (users.some((user) => user.email === email)) {
          throw new Error("An account already exists with this email.");
        }

        const user = {
          id: Date.now().toString(),
          fullName,
          email,
          password,
          createdAt: new Date().toISOString(),
        };

        users.push(user);

        write(STORAGE.users, users);

        write(STORAGE.currentUser, {
          id: user.id,
          fullName,
          email,
        });

        toast("Demo account created.");

        closeAuth();
        form.reset();
      } else {
        const user = users.find(
          (item) => item.email === email && item.password === password,
        );

        if (!user) {
          throw new Error(
            "Email or password is incorrect. Create a demo account first.",
          );
        }

        write(STORAGE.currentUser, {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
        });

        toast(`Welcome back, ${user.fullName.split(" ")[0]}.`);

        closeAuth();
        form.reset();
      }

      updateAuthButtons();
    } catch (error) {
      feedback.textContent = error.message || "Something went wrong.";
      feedback.classList.add("error");
    }
  }

  function updateAuthButtons() {
    const user = read(STORAGE.currentUser, null);

    $$("[data-open-auth]").forEach((button) => {
      if (user) {
        button.textContent = "Hi, " + user.fullName.split(" ")[0];
        button.dataset.openAuth = "account";
      } else {
        button.textContent =
          button.dataset.openAuth === "register" ? "Get started ↗" : "Sign in";
      }
    });
  }

  function handleContactSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const messages = read(STORAGE.messages, []);

    messages.push({
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      message: String(data.get("message")).trim(),
      createdAt: new Date().toISOString(),
    });

    write(STORAGE.messages, messages);

    form.reset();

    $("#contactFeedback").textContent =
      "Thank you. Your feedback has been saved in this browser.";

    toast("Feedback saved locally.");
  }

  function setTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    write(STORAGE.theme, theme);

    $("#themeToggle").textContent = theme === "dark" ? "☾" : "☼";
  }

  function initNavigation() {
    const toggle = $("#menuToggle");
    const nav = $("#mainNav");

    toggle?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");

      toggle.setAttribute("aria-expanded", String(open));
    });

    $$("#mainNav a").forEach((link) =>
      link.addEventListener("click", () => {
        nav.classList.remove("open");

        toggle?.setAttribute("aria-expanded", "false");
      }),
    );

    const links = $$(".nav-link");

    const sections = links
      .map((link) => $(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) =>
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              links.forEach((link) => {
                link.classList.toggle(
                  "active",
                  link.getAttribute("href") === "#" + entry.target.id,
                );
              });
            }
          }),
        {
          rootMargin: "-30% 0px -60% 0px",
        },
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  function bindEvents() {
    $("#reportSearch")?.addEventListener("input", renderReports);

    $("#statusFilter")?.addEventListener("change", renderReports);

    $("#lgaFilter")?.addEventListener("change", renderReports);

    $("#clearFilters")?.addEventListener("click", () => {
      $("#reportSearch").value = "";
      $("#statusFilter").value = "all";
      $("#lgaFilter").value = "all";

      renderReports();
    });

    $("#reportsGrid")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-vote]");

      if (button) handleVote(button.dataset.vote);
    });

    $("#reportImages")?.addEventListener("change", handleImageSelection);

    $("#reportForm")?.addEventListener("submit", handleReportSubmit);

    $("#contactForm")?.addEventListener("submit", handleContactSubmit);

    $("#authForm")?.addEventListener("submit", handleAuthSubmit);

    $$("[data-open-auth]").forEach((button) =>
      button.addEventListener("click", () => {
        const mode = button.dataset.openAuth;

        if (mode === "account") {
          toast("You are signed in to this browser demo.");
          return;
        }

        openAuth(mode);
      }),
    );

    $("#closeAuth")?.addEventListener("click", closeAuth);

    $("#authModal")?.addEventListener("click", (event) => {
      if (event.target.id === "authModal") closeAuth();
    });

    $("#authSwitch")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-switch-auth]");

      if (button) {
        authMode = button.dataset.switchAuth;
        updateAuthModal();
      }
    });

    $("#themeToggle")?.addEventListener("click", () =>
      setTheme(document.body.classList.contains("dark") ? "light" : "dark"),
    );

    $("#lgaChips")?.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-lga]");

      if (!chip) return;

      $("#lgaFilter").value = chip.dataset.lga;

      renderReports();

      $("#reports").scrollIntoView({
        behavior: "smooth",
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeAuth();
    });
  }

  function init() {
    populateLgas();
    initNavigation();
    bindEvents();

    setTheme(read(STORAGE.theme, "light"));

    renderReports();
    updateAuthButtons();

    $("#year").textContent = new Date().getFullYear();
  }

  document.addEventListener("DOMContentLoaded", init);
})();