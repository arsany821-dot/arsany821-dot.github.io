/* ============================================================
   Arsany Co. — site interactions (vanilla JS, no dependencies)
   ============================================================ */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky nav: background transition on scroll ---------- */
  const header = document.getElementById("site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  const closeMenu = () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  };
  navToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------- Scroll spy: highlight active nav link ---------- */
  const sections = ["home", "problem", "product", "about", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((l) =>
          l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- Scroll-triggered reveals ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // small stagger for elements entering together
            setTimeout(() => entry.target.classList.add("in"), Math.min(i * 80, 320));
            ro.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => ro.observe(el));
  }

  /* ---------- Hero dashboard: animated counters (demo only) ---------- */
  const animateCount = (el, target, suffix, duration) => {
    if (!el) return;
    if (prefersReducedMotion) { el.textContent = target + suffix; return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const dash = document.getElementById("dash");
  if (dash) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animateCount(document.getElementById("kpi-health"), 92, "%", 1600);
          animateCount(document.getElementById("kpi-rows"), 4128, "", 1800);
          animateCount(document.getElementById("kpi-issues"), 37, "", 1400);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(dash);
  }

  /* ---------- Product preview tabs ---------- */
  const tabs = document.querySelectorAll(".p-tab");
  const panes = document.querySelectorAll(".p-pane");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      panes.forEach((p) => p.classList.toggle("active", p.dataset.pane === tab.dataset.tab));
    });
  });

  /* Review pane: approve/skip micro-interactions (demo) */
  document.querySelectorAll(".review-actions").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".mini-btn");
      if (!btn) return;
      const item = btn.closest(".review-item");
      if (btn.classList.contains("approve")) {
        item.style.background = "rgba(22,163,74,0.08)";
        item.style.borderColor = "rgba(22,163,74,0.35)";
        group.innerHTML = '<span class="pill pill-ok">Approved</span>';
      } else {
        item.style.opacity = "0.45";
        group.innerHTML = '<span class="pill pill-warn">Skipped</span>';
      }
    });
  });

  /* ---------- "Join the Early Access List" pre-fills the message ---------- */
  document.querySelectorAll('[data-intent="early-access"]').forEach((link) => {
    link.addEventListener("click", () => {
      const msg = document.getElementById("cf-message");
      if (msg && !msg.value.trim()) {
        msg.value = "Hi Arsany Co. — I'd like to join the early access list for Arsany Catalog Flow.";
      }
    });
  });

  /* ---------- Contact form (frontend demo validation) ---------- */
  const form = document.getElementById("contact-form");
  const demoOut = document.getElementById("form-demo-out");

  const setValidity = (input, valid) => {
    input.closest(".form-field").classList.toggle("invalid", !valid);
    return valid;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("cf-name");
    const email = document.getElementById("cf-email");
    const message = document.getElementById("cf-message");

    const okName = setValidity(name, name.value.trim().length >= 2);
    const okEmail = setValidity(email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()));
    const okMsg = setValidity(message, message.value.trim().length >= 10);

    if (!(okName && okEmail && okMsg)) {
      demoOut.style.color = "#E11D48";
      demoOut.textContent = "Please fix the highlighted fields.";
      return;
    }

    /* No backend: acknowledge locally and explain how to go live. */
    demoOut.style.color = "#16A34A";
    demoOut.textContent =
      "Thanks, " + name.value.trim().split(" ")[0] + "! (Demo mode — connect a backend or form service to receive this message.)";
    form.reset();
  });

  /* Clear error state as the user types */
  form.querySelectorAll("input, textarea").forEach((field) => {
    field.addEventListener("input", () => field.closest(".form-field").classList.remove("invalid"));
  });
})();
