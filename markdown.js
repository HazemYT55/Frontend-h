/* Small safe Markdown renderer: escapes all HTML first, then applies Markdown.
   No raw HTML passthrough, no script execution. Links limited to http(s)/mailto. */
var MarkdownLite = (function () {
  "use strict";
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function safeUrl(u) {
    u = u.trim();
    if (/^(https?:\/\/|mailto:|#[A-Za-z0-9_-]*$)/i.test(u)) return u;
    return "#";
  }
  function inline(s) {
    s = escapeHtml(s);
    s = s.replace(/`([^`]+)`/g, function (_, c) { return "<code>" + c + "</code>"; });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, t, u) {
      var su = safeUrl(u);
      return '<a href="' + su + '"' + (su.charAt(0) === "#" ? "" : ' target="_blank" rel="noopener"') + ">" + t + "</a>";
    });
    return s;
  }
  function slugify(t) {
    return String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
  }
  function headings(src) {
    var out = [], inCode = false, seen = {};
    String(src || "").replace(/\r\n/g, "\n").split("\n").forEach(function (line) {
      if (/^```/.test(line.trim())) { inCode = !inCode; return; }
      if (inCode) return;
      var m = line.match(/^(#{1,6})\s+(.*)/);
      if (m) {
        var id = slugify(m[2]); seen[id] = (seen[id] || 0) + 1;
        if (seen[id] > 1) id += "-" + seen[id];
        out.push({ level: m[1].length, text: m[2], id: id });
      }
    });
    return out;
  }
  function render(src) {
    var seenIds = {};
    var lines = String(src || "").replace(/\r\n/g, "\n").split("\n");
    var html = [], inCode = false, listType = null, para = [], codeLines = [];
    function flushPara() {
      if (para.length) { html.push("<p>" + para.map(inline).join("<br>") + "</p>"); para = []; }
    }
    function flushList() {
      if (listType) { html.push("</" + listType + ">"); listType = null; }
    }
    lines.forEach(function (line) {
      var m;
      if (/^```/.test(line.trim())) {
        flushPara(); flushList();
        if (inCode) { html.push("<pre><code>" + codeLines.join("\n") + "</code></pre>"); codeLines = []; }
        inCode = !inCode;
        return;
      }
      if (inCode) { codeLines.push(escapeHtml(line)); return; }
      if ((m = line.match(/^(#{1,6})\s+(.*)/))) {
        flushPara(); flushList();
        var lvl = m[1].length;
        var hid = slugify(m[2]); seenIds[hid] = (seenIds[hid] || 0) + 1;
        if (seenIds[hid] > 1) hid += "-" + seenIds[hid];
        html.push("<h" + lvl + ' id="' + hid + '">' + inline(m[2]) + "</h" + lvl + ">");
        return;
      }
      if (/^\s*---+\s*$/.test(line)) { flushPara(); flushList(); html.push("<hr>"); return; }
      if ((m = line.match(/^>\s?(.*)/))) {
        flushPara(); flushList();
        html.push("<blockquote>" + inline(m[1]) + "</blockquote>");
        return;
      }
      if ((m = line.match(/^\s*[-*]\s+(.*)/))) {
        flushPara();
        if (listType !== "ul") { flushList(); html.push("<ul>"); listType = "ul"; }
        html.push("<li>" + inline(m[1]) + "</li>");
        return;
      }
      if ((m = line.match(/^\s*\d+\.\s+(.*)/))) {
        flushPara();
        if (listType !== "ol") { flushList(); html.push("<ol>"); listType = "ol"; }
        html.push("<li>" + inline(m[1]) + "</li>");
        return;
      }
      if (!line.trim()) { flushPara(); flushList(); return; }
      para.push(line);
    });
    if (inCode) html.push("<pre><code>" + codeLines.join("\n") + "</code></pre>");
    flushPara(); flushList();
    return html.join("\n");
  }
  return { render: render, headings: headings, slugify: slugify };
})();
if (typeof module !== "undefined") module.exports = MarkdownLite;
