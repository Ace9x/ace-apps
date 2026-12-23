(function () {
  const nav = document.querySelector(".nav");
  const menuBtn = document.querySelector(".menu-btn");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  const clock = document.querySelector("[data-nyc-clock]");
  if (clock) {
    const tick = function () {
      const now = new Date();
      const time = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now);
      clock.textContent = "NYC · " + time + " ET";
    };
    tick();
    setInterval(tick, 30000);
  }

  const items = Array.from(document.querySelectorAll("[data-work]"));
  const preview = document.querySelector("[data-work-preview]");
  const previewImg = preview && preview.querySelector("img");
  const previewKicker = preview && preview.querySelector("[data-kicker]");
  const previewTitle = preview && preview.querySelector("[data-title]");
  const previewCopy = preview && preview.querySelector("[data-copy]");
  const previewLink = preview && preview.querySelector("[data-link]");

  function showWork(btn) {
    if (!btn || !previewImg) return;
    items.forEach(function (el) {
      if (el === btn) el.setAttribute("aria-current", "true");
      else el.removeAttribute("aria-current");
    });
    previewImg.src = btn.dataset.img;
    previewImg.alt = btn.dataset.alt || btn.dataset.title;
    if (previewKicker) previewKicker.textContent = btn.dataset.kicker;
    if (previewTitle) previewTitle.textContent = btn.dataset.title;
    if (previewCopy) previewCopy.textContent = btn.dataset.copy;
    if (previewLink) {
      previewLink.href = btn.dataset.href;
      previewLink.setAttribute("aria-label", "Open " + btn.dataset.title);
      if (btn.dataset.blank === "1") {
        previewLink.target = "_blank";
        previewLink.rel = "noopener";
      } else {
        previewLink.removeAttribute("target");
        previewLink.removeAttribute("rel");
      }
    }
  }

  items.forEach(function (btn) {
    btn.addEventListener("mouseenter", function () { showWork(btn); });
    btn.addEventListener("focus", function () { showWork(btn); });
    btn.addEventListener("click", function () {
      showWork(btn);
    });
  });
  if (items[0]) showWork(items[0]);

  const form = document.getElementById("inquiry");
  if (!form) return;

  const SB = "https://czjwiudbasqwlwvezmaz.supabase.co";
  const KEY = "sb_publishable_I9N8lydmQ1h6NQD6JT-jDQ_PQkjsBAK";
  const DESK = "adjrodriguez94@gmail.com";
  const status = document.getElementById("inquiry-status");
  const done = document.getElementById("inquiry-done");
  const fields = document.getElementById("inquiry-fields");
  const fallback = document.getElementById("inquiry-fallback");
  const mail = document.getElementById("inquiry-mail");

  function val(name) {
    return ((form.elements[name] && form.elements[name].value) || "").trim();
  }

  function text() {
    return [
      "Ace Apps inquiry",
      "",
      "Name: " + (val("name") || "(not filled in)"),
      "Email: " + (val("email") || "(not filled in)"),
      "Project: " + (val("project") || "(not filled in)"),
      "",
      val("message") || "(no message)",
    ].join("\n");
  }

  function mailto() {
    return "mailto:" + DESK
      + "?subject=" + encodeURIComponent("Ace Apps inquiry — " + (val("project") || "studio"))
      + "&body=" + encodeURIComponent(text());
  }

  function setStatus(message, bad) {
    if (!status) return;
    status.textContent = message || "";
    status.classList.toggle("bad", !!bad);
  }

  if (mail) {
    mail.addEventListener("pointerdown", function () { mail.href = mailto(); });
    mail.addEventListener("focus", function () { mail.href = mailto(); });
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (val("website")) {
      if (fields) fields.hidden = true;
      if (done) done.hidden = false;
      return;
    }
    if (!val("name")) { setStatus("Add your name.", true); form.elements.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email"))) { setStatus("Add a real email.", true); form.elements.email.focus(); return; }
    if (!val("project")) { setStatus("Choose the kind of project.", true); form.elements.project.focus(); return; }
    if (val("message").length < 8) { setStatus("Tell us a little about the work.", true); form.elements.message.focus(); return; }

    if (mail) mail.href = mailto();
    if (fallback) fallback.hidden = true;
    setStatus("Sending…");
    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    try {
      const response = await fetch(SB + "/rest/v1/portfolio_leads", {
        method: "POST",
        headers: {
          apikey: KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          name: val("name"),
          email: val("email"),
          project: val("project"),
          message: text(),
        }),
      });
      if (!response.ok) {
        if (fallback) fallback.hidden = false;
        setStatus("That did not save from this browser. Email the studio and we will pick it up.", true);
        return;
      }
      if (fields) fields.hidden = true;
      if (done) done.hidden = false;
      form.reset();
    } catch (err) {
      if (fallback) fallback.hidden = false;
      setStatus("That did not save from this browser. Email the studio and we will pick it up.", true);
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
})();
