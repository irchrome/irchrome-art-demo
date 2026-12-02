/* Progressive enhancement only: mobile nav keyboard escape + gallery lightbox.
   All links, navigation (<details>), and full-resolution images work without JS. */
(function () {
  "use strict";

  var isRu = ((document.documentElement.lang || "").toLowerCase().indexOf("ru") === 0);

  // Close native <details> mobile menu on Escape or link click
  var navDetails = document.querySelector(".nav-mobile");
  if (navDetails) {
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navDetails.hasAttribute("open")) {
        navDetails.removeAttribute("open");
      }
    });
    navDetails.addEventListener("click", function (e) {
      if (e.target && e.target.closest("a")) {
        navDetails.removeAttribute("open");
      }
    });
  }

  // Lightbox for series gallery plates
  var links = Array.prototype.slice.call(
    document.querySelectorAll("a[data-lightbox]")
  );
  if (!links.length || typeof HTMLDialogElement === "undefined") {
    return;
  }

  var dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", isRu ? "Просмотр фотографии" : "Photograph viewer");
  dialog.innerHTML =
    '<div class="lightbox__inner">' +
    '  <div class="lightbox__top">' +
    '    <span class="eyebrow" data-lb-counter></span>' +
    '    <button type="button" class="btn btn--ghost" data-lb-close>' + (isRu ? "Закрыть" : "Close") + '</button>' +
    "  </div>" +
    '  <div class="lightbox__stage"><img alt="" data-lb-img></div>' +
    '  <div class="lightbox__bottom">' +
    '    <p class="lightbox__caption" data-lb-caption></p>' +
    '    <div class="lightbox__controls">' +
    '      <button type="button" class="btn btn--ghost" data-lb-prev>' + (isRu ? "Назад" : "Prev") + '</button>' +
    '      <button type="button" class="btn btn--ghost" data-lb-next>' + (isRu ? "Вперёд" : "Next") + '</button>' +
    "    </div>" +
    "  </div>" +
    "</div>";
  document.body.appendChild(dialog);

  var imgEl = dialog.querySelector("[data-lb-img]");
  var capEl = dialog.querySelector("[data-lb-caption]");
  var cntEl = dialog.querySelector("[data-lb-counter]");
  var current = 0;

  function show(index) {
    current = (index + links.length) % links.length;
    var a = links[current];
    imgEl.src = a.getAttribute("href");
    imgEl.alt = a.getAttribute("data-alt") || "";
    capEl.textContent = a.getAttribute("data-caption") || a.getAttribute("data-alt") || "";
    cntEl.textContent = (isRu ? "Кадр " : "Plate ") + (current + 1) + " / " + links.length;
  }

  links.forEach(function (a, idx) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(idx);
      dialog.showModal();
    });
  });

  dialog.querySelector("[data-lb-close]").addEventListener("click", function () {
    dialog.close();
  });
  dialog.querySelector("[data-lb-prev]").addEventListener("click", function () {
    show(current - 1);
  });
  dialog.querySelector("[data-lb-next]").addEventListener("click", function () {
    show(current + 1);
  });
  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) dialog.close();
  });
})();

/* Progressive enhancement: live search & section filter on /bibliography/.
   All 194 entries remain fully readable and indexed without JS. */
(function () {
  "use strict";

  var isRu = ((document.documentElement.lang || "").toLowerCase().indexOf("ru") === 0);
  var root = document.querySelector("[data-bib-root]");
  if (!root) return;

  var toolbar = root.querySelector("[data-bib-toolbar]");
  var input = root.querySelector("[data-bib-input]");
  var resetBtn = root.querySelector("[data-bib-reset]");
  var statusEl = root.querySelector("[data-bib-status]");
  var pills = Array.prototype.slice.call(root.querySelectorAll("[data-bib-filter]"));
  var sections = Array.prototype.slice.call(root.querySelectorAll("[data-bib-section]"));
  var entries = Array.prototype.slice.call(root.querySelectorAll("[data-bib-entry]"));

  if (!toolbar || !input || !entries.length) return;
  toolbar.removeAttribute("hidden");

  var activeSection = "all";
  var total = entries.length;

  function applyFilter() {
    var q = (input.value || "").trim().toLowerCase();
    var shown = 0;

    sections.forEach(function (sec) {
      var secId = sec.getAttribute("data-bib-section");
      var secMatches = activeSection === "all" || activeSection === secId;
      var secEntries = Array.prototype.slice.call(sec.querySelectorAll("[data-bib-entry]"));
      var secVisible = 0;

      secEntries.forEach(function (li) {
        var textMatch = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
        var visible = secMatches && textMatch;
        if (visible) {
          li.removeAttribute("hidden");
          secVisible += 1;
          shown += 1;
        } else {
          li.setAttribute("hidden", "");
        }
      });

      var countEl = sec.querySelector("[data-bib-sec-count]");
      if (countEl) countEl.textContent = String(secVisible);

      if (secVisible > 0) {
        sec.removeAttribute("hidden");
      } else {
        sec.setAttribute("hidden", "");
      }
    });

    if (statusEl) {
      statusEl.textContent = isRu
        ? ("Показано " + shown + " из " + total + " записей")
        : ("Showing " + shown + " of " + total + " entries");
    }
  }

  input.addEventListener("input", applyFilter);

  pills.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeSection = btn.getAttribute("data-bib-filter") || "all";
      pills.forEach(function (p) {
        p.classList.toggle("is-active", p === btn);
      });
      applyFilter();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      input.value = "";
      activeSection = "all";
      pills.forEach(function (p) {
        p.classList.toggle("is-active", p.getAttribute("data-bib-filter") === "all");
      });
      applyFilter();
    });
  }
})();
