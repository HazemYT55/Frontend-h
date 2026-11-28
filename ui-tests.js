(function () {
  function report(n, ok) { var d = document.createElement("div"); d.className = "ui-test"; d.textContent = (ok ? "PASS " : "FAIL ") + n; document.body.appendChild(d); }
  function $(id) { return document.getElementById(id); }
  window.addEventListener("load", function () {
    try {
      report("home shows section cards", document.querySelectorAll(".card").length === 4);
      report("nav lists all lessons", $("nav").querySelectorAll("a").length === 26);
      location.hash = "#/css-flex";
      setTimeout(function () {
        try {
          report("hash opens lesson", document.querySelector(".article h1").textContent === "Flexbox");
          report("current lesson marked in nav", $("nav").querySelector('[aria-current="page"]').textContent === "Flexbox");
          report("document title updated", document.title.indexOf("Flexbox") === 0);
          report("code block rendered with copy button", document.querySelector(".codewrap pre code") && document.querySelector(".codewrap .copy"));
          
          var next = document.querySelector(".prevnext .next"); var prev = document.querySelector(".prevnext a:not(.next)");
          report("previous and next links", next && prev && next.textContent.indexOf("Grid") >= 0 && prev.textContent.indexOf("Colors") >= 0);
          location.hash = "#/does-not-exist";
          setTimeout(function () {
            report("unknown page shows not-found state", document.querySelector("#content h1").textContent === "Page not found");
            location.hash = "#/";
            setTimeout(function () {
              var s = $("search"); s.value = "grid"; s.dispatchEvent(new Event("input"));
              var found = $("nav").querySelectorAll("a");
              report("search narrows the nav", found.length > 0 && found.length < 26);
              s.value = "zzzzqq"; s.dispatchEvent(new Event("input"));
              report("search no-match message", $("nav").textContent.indexOf("No lessons match") >= 0);
              s.value = ""; s.dispatchEvent(new Event("input"));
              $("themeBtn").click();
              report("dark theme toggles", document.documentElement.getAttribute("data-theme") === "dark" && $("themeBtn").getAttribute("aria-pressed") === "true");
              $("themeBtn").click();
              $("menuBtn").click();
              report("menu button toggles nav (mobile)", $("nav").classList.contains("open") && $("menuBtn").getAttribute("aria-expanded") === "true");
              report("no user data or login anywhere", !document.querySelector("form, input[type=password]"));
              report("DONE", true);
            }, 50);
          }, 50);
        } catch (e) { report("crash: " + e.message, false); report("DONE", true); }
      }, 50);
    } catch (e) { report("crash: " + e.message, false); report("DONE", true); }
  });
})();
