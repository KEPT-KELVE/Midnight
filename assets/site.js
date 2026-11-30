// Midnight website: mobile menu, the tabbed showcase, FAQ expand/collapse, and the banner from warning.txt.
(function () {
  "use strict";

  // the header gets a hairline and shadow once the page scrolls under it
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 4); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  document.querySelectorAll("[data-showcase]").forEach(function (root) {
    var slides = root.querySelectorAll(".slide");
    var tabs = root.querySelectorAll(".showcase-tabs button");
    var count = root.querySelector(".count");
    var index = 0;
    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.hidden = k !== index; });
      tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === index ? "true" : "false"); });
      if (count) count.textContent = (index + 1) + " of " + slides.length;
    }
    root.querySelector(".prev").addEventListener("click", function () { show(index - 1); });
    root.querySelector(".next").addEventListener("click", function () { show(index + 1); });
    tabs.forEach(function (t, k) { t.addEventListener("click", function () { show(k); }); });
    show(0);
  });

  document.querySelectorAll("[data-faq]").forEach(function (root) {
    var all = root.querySelectorAll("details");
    var expand = root.querySelector("[data-expand]");
    var collapse = root.querySelector("[data-collapse]");
    if (expand) expand.addEventListener("click", function () { all.forEach(function (d) { d.open = true; }); });
    if (collapse) collapse.addEventListener("click", function () { all.forEach(function (d) { d.open = false; }); });
  });

  // warning.txt (next to index.html): "Level: Note | Warning | Alert" and one or more "Note: ..." lines.
  // Lines starting with # are ignored; no note text means no banner. Read fresh every time, never cached.
  var alertBox = document.getElementById("site-alert");
  var LEVELS = { note: "Note", warning: "Warning", alert: "Alert" };
  var ICONS = {
    note: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="1.1" class="dot"/>',
    warning: '<path d="M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r="1.1" class="dot"/>',
    alert: '<path d="M8.1 2.8h7.8l5.3 5.3v7.8l-5.3 5.3H8.1l-5.3-5.3V8.1z"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.3" r="1.1" class="dot"/>'
  };
  function parseWarning(text) {
    var level = "note", lines = [];
    text.replace(/^﻿/, "").split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line || line.charAt(0) === "#") return;
      var m = /^level\s*:\s*(.*)$/i.exec(line);
      if (m) {
        var wanted = m[1].trim().toLowerCase();
        if (LEVELS[wanted]) level = wanted;
        return;
      }
      m = /^note\s*:\s*(.*)$/i.exec(line);
      lines.push(m ? m[1].trim() : line);
    });
    lines = lines.filter(function (l) { return l.length > 0; });
    return lines.length ? { level: level, text: lines.join("\n") } : null;
  }
  function showWarning(w) {
    alertBox.className = "site-alert " + w.level;
    alertBox.setAttribute("role", w.level === "alert" ? "alert" : "status");
    var inner = document.createElement("div");
    inner.className = "container";
    var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = ICONS[w.level];                // fixed shapes from this file, never from warning.txt
    var label = document.createElement("b");
    label.textContent = LEVELS[w.level];
    var body = document.createElement("span");
    body.textContent = w.text;                      // plain text only: nothing in the file can run as code
    var head = document.createElement("span");
    head.className = "head";
    head.appendChild(icon);
    head.appendChild(label);
    inner.appendChild(head);
    inner.appendChild(body);
    alertBox.textContent = "";
    alertBox.appendChild(inner);
    alertBox.hidden = false;
  }
  if (alertBox && window.fetch) {
    fetch("warning.txt", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (t) { var w = parseWarning(t); if (w) showWarning(w); })
      .catch(function () { /* no file, or opened from disk: no banner */ });
  }
})();
