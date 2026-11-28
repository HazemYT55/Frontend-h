# Frontend Docs (prototype for review)

A read-only documentation website for learning frontend web development: 26 short lessons in four sections (HTML, CSS, JavaScript, Frontend in practice). Anyone with the files, or the link once it is hosted, can read it. No accounts, no tracking, no editing.

Open index.html in a browser. Every lesson has its own link (#/lesson-id). Search, previous/next, on-this-page list, copy buttons on code, dark mode, and a mobile menu are included.

## Status
- Prototype built from the user's choice ("a real docs that anyone can see and read") and his curriculum outline (HTML, CSS, JS, Frontend phases). Published with GitHub Pages on 2026-11-28 at https://hazemyt55.github.io/Frontend-h/
- Lesson facts were checked against MDN pages (sources.js lists them per lesson). The text has not been reviewed by a person; the footer says so.
- Logo is a placeholder. The original logo from the user's brief is not recovered.
- Lessons live in lessons.js (Markdown strings), so content is easy to edit or extend toward the 25+ lessons per phase in his outline.

## Tests
node run-tests.mjs (content and safety checks); tests.html + ui-tests.js via headless Chrome for UI behavior.
