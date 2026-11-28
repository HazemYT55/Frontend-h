/* Frontend Docs - read-only docs site. Routes use the URL hash so any page can be linked. */
(function () {
  "use strict";
  var nav = document.getElementById("nav"), content = document.getElementById("content"), toc = document.getElementById("toc");
  var search = document.getElementById("search");
  var flat = [];
  SECTIONS.forEach(function (s) { s.lessons.forEach(function (l) { flat.push({ section: s, lesson: l }); }); });

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function find(id) { for (var i = 0; i < flat.length; i++) if (flat[i].lesson.id === id) return i; return -1; }

  function buildNav(filter) {
    nav.innerHTML = "";
    var q = (filter || "").trim().toLowerCase(), shown = 0;
    SECTIONS.forEach(function (s) {
      var items = s.lessons.filter(function (l) { return !q || l.title.toLowerCase().indexOf(q) >= 0 || l.md.toLowerCase().indexOf(q) >= 0; });
      if (!items.length) return;
      var h = el("div", "nav-sec", s.title); nav.appendChild(h);
      var ul = el("ul");
      items.forEach(function (l) {
        var li = el("li"); var a = el("a", "", l.title); a.href = "#/" + l.id; a.dataset.id = l.id;
        a.addEventListener("click", function () { closeMenu(); });
        li.appendChild(a); ul.appendChild(li); shown++;
      });
      nav.appendChild(ul);
    });
    if (!shown) nav.appendChild(el("p", "empty", "No lessons match \"" + filter + "\"."));
    markCurrent();
  }
  function markCurrent() {
    var cur = currentId();
    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a) {
      if (a.dataset.id === cur) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  function currentId() { var m = location.hash.match(/^#\/(.+)$/); return m ? m[1] : ""; }

  function home() {
    content.innerHTML = "";
    content.appendChild(el("h1", "", "Frontend Docs"));
    content.appendChild(el("p", "lead", "Learn to build web pages: start with HTML for structure, add CSS for looks, then JavaScript for behavior. " + flat.length + " short lessons, each with code you can copy."));
    SECTIONS.forEach(function (s) {
      var card = el("section", "card");
      card.appendChild(el("h2", "", s.title));
      card.appendChild(el("p", "", s.intro));
      var ul = el("ul");
      s.lessons.forEach(function (l) { var li = el("li"); var a = el("a", "", l.title); a.href = "#/" + l.id; li.appendChild(a); ul.appendChild(li); });
      card.appendChild(ul); content.appendChild(card);
    });
    var first = el("a", "btn btn-primary", "Start with lesson 1"); first.href = "#/" + flat[0].lesson.id; content.appendChild(first);
    toc.innerHTML = ""; document.title = "Frontend Docs - learn HTML, CSS and JavaScript";
  }

  function notFound(id) {
    content.innerHTML = "";
    content.appendChild(el("h1", "", "Page not found"));
    content.appendChild(el("p", "", "There is no lesson called \"" + id + "\"."));
    var a = el("a", "btn", "Back to all lessons"); a.href = "#/"; content.appendChild(a);
    toc.innerHTML = ""; document.title = "Not found - Frontend Docs";
  }

  function addCopyButtons() {
    Array.prototype.forEach.call(content.querySelectorAll("pre"), function (pre) {
      var b = el("button", "btn btn-small copy", "Copy"); b.type = "button";
      b.setAttribute("aria-label", "Copy code");
      b.addEventListener("click", function () {
        var text = pre.querySelector("code").textContent;
        function ok() { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1500); }
        function fail() { b.textContent = "Select and copy by hand"; }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fail); else fail();
      });
      pre.parentNode.insertBefore(el("div", "codewrap"), pre);
      var wrap = pre.previousSibling; wrap.appendChild(pre); wrap.appendChild(b);
    });
  }

  function lesson(i) {
    var item = flat[i], l = item.lesson;
    content.innerHTML = "";
    content.appendChild(el("div", "crumb", item.section.title + " / " + l.title));
    var body = el("article", "article"); body.innerHTML = MarkdownLite.render(l.md); content.appendChild(body);
    addCopyButtons();
    var srcs = (typeof SOURCES !== "undefined" && SOURCES[l.id]) || [];
    if (srcs.length) {
      var sd = el("div", "sources"); sd.appendChild(el("strong", "", "Checked against MDN (2026-11-28): "));
      srcs.forEach(function (u, k) { var a = el("a", "", u.split("/").pop().replace(/_/g, " ")); a.href = M + u; a.target = "_blank"; a.rel = "noopener"; if (k) sd.appendChild(document.createTextNode(", ")); sd.appendChild(a); });
      content.appendChild(sd);
    }
    var pn = el("div", "prevnext");
    if (i > 0) { var p = el("a", "btn", "Previous: " + flat[i - 1].lesson.title); p.href = "#/" + flat[i - 1].lesson.id; pn.appendChild(p); }
    if (i < flat.length - 1) { var n = el("a", "btn btn-primary next", "Next: " + flat[i + 1].lesson.title); n.href = "#/" + flat[i + 1].lesson.id; pn.appendChild(n); }
    content.appendChild(pn);
    toc.innerHTML = "";
    var hs = MarkdownLite.headings(l.md).filter(function (h) { return h.level >= 2; });
    if (hs.length) {
      toc.appendChild(el("strong", "", "On this page"));
      var ul = el("ul");
      hs.forEach(function (h) {
        var li = el("li"); var b = el("button", "linkish", h.text); b.type = "button";
        b.addEventListener("click", function () { var t = body.querySelector("#" + h.id); if (t) t.scrollIntoView(); });
        li.appendChild(b); ul.appendChild(li);
      });
      toc.appendChild(ul);
    }
    document.title = l.title + " - Frontend Docs";
  }

  function route() {
    var id = currentId();
    if (!id) home();
    else { var i = find(id); if (i < 0) notFound(id); else lesson(i); }
    markCurrent();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  search.addEventListener("input", function () { buildNav(search.value); });

  var menuBtn = document.getElementById("menuBtn");
  function closeMenu() { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });

  var themeBtn = document.getElementById("themeBtn");
  function setTheme(t, remember) {
    document.documentElement.setAttribute("data-theme", t);
    themeBtn.textContent = t === "dark" ? "Light" : "Dark";
    themeBtn.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
    if (remember) { try { localStorage.setItem("fd-theme", t); } catch (e) {} }
  }
  themeBtn.addEventListener("click", function () {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
  });
  var saved = null; try { saved = localStorage.getItem("fd-theme"); } catch (e) {}
  setTheme(saved === "dark" || saved === "light" ? saved : "light", false);

  buildNav(""); route();
})();
