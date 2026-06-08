# Gradle Mastery — Interactive Course

A self-contained, course-style web app that teaches Gradle from scratch:
what it is, where files live, dependencies, and the difference between
`settings.gradle` and `build.gradle` — plus tasks, the wrapper, Groovy vs
Kotlin DSL, multi-project builds, and a cheat sheet.

No build step, no frameworks — just HTML/CSS/JS.

## Who it's for

This is a **beginner-friendly tool for anyone who wants to learn Gradle in
depth** — Android, Java, Kotlin, or Spring developers who keep seeing
`build.gradle` files but never really understood them. It assumes zero prior
Gradle knowledge and builds up a complete mental model, then makes you *prove*
it: you write real `build.gradle` files in a hands-on lab and get instant,
specific feedback (including when your setup is actually wrong). It's a great
first stop before touching a real project's build files.

## Run it locally

Pick whichever you have installed. From this folder:

```bash
# Option A — Python (built in on macOS)
python3 -m http.server 8000

# Option B — Node
npx serve .          # or: npm start  (see package.json)

# Option C — the included helper
./start.sh
```

Then open the URL it prints, e.g. **http://localhost:8000**.

> You can also just double-click `index.html`. The server is only needed so
> everything (fonts, scripts) loads cleanly.

## What's inside

| File | Role |
|------|------|
| `index.html` | Page shell (sidebar + content) |
| `styles.css` | The course UI |
| `course-data.js` | Lessons, quizzes (`QUIZZES`), and playground config (`PLAYGROUND`) |
| `app.js` | Navigation, progress, quizzes, playground, copy buttons |
| `start.sh` | One-command local server |

## Features

- 12 lessons covering Gradle end to end
- **Quiz at the end of each lesson** — answer all questions to auto-complete the lesson
- **Hands-on lab** (lesson 11) — you edit a real `build.gradle` (no checkboxes):
  - *Challenge mode*: 3 difficulty levels of requirements with revealable hints; hit "Check my build" and the app parses your file and tells you exactly what passes / is missing (scope-aware — `testImplementation` ≠ `implementation`).
  - *Free play*: write anything and the app explains line-by-line what your build does, and warns about mistakes (deps with no repo, `api` without `java-library`, etc.).
- Sidebar navigation with completion checkmarks
- Progress bar saved in your browser (localStorage)
- Copy-to-clipboard on every code block
- Keyboard nav: ← / → to move between lessons
- Responsive (works on mobile)

## Add or edit lessons

Open `course-data.js`. Each lesson is an object:

```js
{
  id: "unique-id",
  title: "12. My new lesson",
  minutes: 5,
  body: `<p class="lead">...</p>`   // HTML
}
```

Helpers available in `body`:
- `<pre data-lang="groovy"><code>...</code></pre>` — code block with copy button
- `<div class="callout key|tip|warn|info">...</div>` — highlighted notes
- `<table class="data-table">...</table>` — styled table
