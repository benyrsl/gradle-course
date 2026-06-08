(function () {
  "use strict";

  const STORAGE_KEY = "gradle-course-progress-v1";
  const STORAGE_CURRENT = "gradle-course-current-v1";

  const els = {
    nav: document.getElementById("lessonNav"),
    lesson: document.getElementById("lesson"),
    progressFill: document.getElementById("progressFill"),
    progressPct: document.getElementById("progressPct"),
    prevBtn: document.getElementById("prevBtn"),
    nextBtn: document.getElementById("nextBtn"),
    completeBtn: document.getElementById("completeBtn"),
    resetBtn: document.getElementById("resetProgress"),
    menuToggle: document.getElementById("menuToggle"),
    sidebar: document.getElementById("sidebar"),
    overlay: document.getElementById("overlay"),
    content: document.getElementById("content"),
  };

  let current = 0;
  let completed = loadCompleted();

  function loadCompleted() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);
    } catch (e) {
      return new Set();
    }
  }

  function saveCompleted() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  }

  function buildNav() {
    els.nav.innerHTML = "";
    COURSE.forEach((lesson, i) => {
      const btn = document.createElement("button");
      btn.className = "nav-item";
      btn.dataset.index = i;
      btn.innerHTML =
        '<span class="nav-dot">' + (completed.has(lesson.id) ? "" : i + 1) + "</span>" +
        '<span class="nav-title">' + lesson.title + "</span>";
      btn.addEventListener("click", () => goTo(i));
      els.nav.appendChild(btn);
    });
  }

  function renderLesson(i) {
    const lesson = COURSE[i];
    els.lesson.innerHTML =
      '<span class="lesson-meta">Lesson ' + (i + 1) + " of " + COURSE.length +
      " · " + lesson.minutes + " min read</span>" +
      "<h2>" + lesson.title + "</h2>" +
      (lesson.body || "");

    enhanceCodeBlocks();
    if (lesson.playground) renderPlayground();
    renderQuiz(lesson);
    updateNavState();
    updateControls();
    updateProgress();
    els.content.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  // ---------- Quiz ----------
  function renderQuiz(lesson) {
    const questions = (typeof QUIZZES !== "undefined" && QUIZZES[lesson.id]) || null;
    if (!questions || !questions.length) return;

    const section = document.createElement("div");
    section.className = "quiz";
    section.innerHTML =
      '<div class="quiz-head"><span class="quiz-badge">Quick check</span>' +
      "<h3>Test your understanding</h3>" +
      '<p class="quiz-sub">Answer all ' + questions.length +
      " to mark this lesson complete.</p></div>";

    const state = { correct: new Set() };

    questions.forEach((item, qi) => {
      const card = document.createElement("div");
      card.className = "quiz-q";
      card.innerHTML = '<p class="quiz-question"><span>' + (qi + 1) + ".</span> " + item.q + "</p>";

      const opts = document.createElement("div");
      opts.className = "quiz-opts";

      item.options.forEach((opt, oi) => {
        const b = document.createElement("button");
        b.className = "quiz-opt";
        b.textContent = opt;
        b.addEventListener("click", () => {
          if (card.classList.contains("answered")) return;
          card.classList.add("answered");
          const isRight = oi === item.answer;
          b.classList.add(isRight ? "right" : "wrong");
          if (!isRight) {
            opts.children[item.answer].classList.add("right");
          } else {
            state.correct.add(qi);
          }
          const fb = document.createElement("div");
          fb.className = "quiz-feedback " + (isRight ? "ok" : "no");
          fb.innerHTML = (isRight ? "✓ Correct. " : "✗ Not quite. ") + item.explain;
          card.appendChild(fb);

          if (state.correct.size === questions.length) {
            completed.add(lesson.id);
            saveCompleted();
            updateNavState();
            updateControls();
            updateProgress();
            section.querySelector(".quiz-done").style.display = "flex";
          }
        });
        opts.appendChild(b);
      });

      card.appendChild(opts);
      section.appendChild(card);
    });

    const done = document.createElement("div");
    done.className = "quiz-done";
    done.style.display = "none";
    done.innerHTML = "🎉 Nice — all correct! This lesson is marked complete.";
    section.appendChild(done);

    els.lesson.appendChild(section);
  }

  // =========================================================================
  // build.gradle PARSER — tolerant of Groovy & Kotlin DSL. Text in, model out.
  // =========================================================================
  function stripComments(text) {
    return text
      .replace(/\/\*[\s\S]*?\*\//g, "")   // block comments
      .replace(/\/\/[^\n]*/g, "");        // line comments
  }

  // Extract the balanced { } body of `name { ... }` (handles nested braces).
  function extractBlock(text, name) {
    const re = new RegExp(name + "\\s*\\{", "g");
    const m = re.exec(text);
    if (!m) return null;
    let i = re.lastIndex - 1; // at the opening brace
    let depth = 0;
    const start = i + 1;
    for (; i < text.length; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}") {
        depth--;
        if (depth === 0) return text.slice(start, i);
      }
    }
    return text.slice(start); // unbalanced; return rest
  }

  function parseBuild(rawText) {
    const text = stripComments(rawText);
    const model = {
      plugins: [],
      repositories: [],
      dependencies: [],   // { scope, coord }
      projectDeps: [],    // { scope, path }
      mainClass: null,
      tasks: [],
      hasPluginsBlock: /plugins\s*\{/.test(text),
      hasReposBlock: /repositories\s*\{/.test(text),
      hasDepsBlock: /dependencies\s*\{/.test(text)
    };

    // ---- plugins ----
    const pblock = extractBlock(text, "plugins") || "";
    let pm;
    const idRe = /id\s*\(?\s*['"]([^'"]+)['"]\s*\)?/g;
    while ((pm = idRe.exec(pblock))) model.plugins.push(pm[1]);
    const kotRe = /kotlin\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
    while ((pm = kotRe.exec(pblock))) model.plugins.push("org.jetbrains.kotlin." + pm[1]);
    // legacy apply plugin: 'x'
    const applyRe = /apply\s+plugin\s*:\s*['"]([^'"]+)['"]/g;
    while ((pm = applyRe.exec(text))) model.plugins.push(pm[1]);

    // ---- repositories ----
    const rblock = extractBlock(text, "repositories") || "";
    ["mavenCentral", "google", "gradlePluginPortal", "mavenLocal", "jcenter"].forEach((r) => {
      if (new RegExp(r + "\\s*\\(").test(rblock)) model.repositories.push(r);
    });
    if (/maven\s*\{/.test(rblock)) model.repositories.push("maven(custom)");

    // ---- dependencies ----
    const dblock = extractBlock(text, "dependencies") || "";
    const scope = "(\\w+)";
    // project(':x')
    const projRe = new RegExp(scope + "\\s*\\(?\\s*project\\s*\\(\\s*['\"]([^'\"]+)['\"]\\s*\\)", "g");
    let dm;
    while ((dm = projRe.exec(dblock))) {
      model.projectDeps.push({ scope: dm[1], path: dm[2] });
    }
    // coordinate group:artifact[:version]
    const coordRe = new RegExp(scope + "\\s*\\(?\\s*['\"]([\\w.\\-]+:[\\w.\\-]+(?::[\\w.\\-]+)?)['\"]", "g");
    while ((dm = coordRe.exec(dblock))) {
      model.dependencies.push({ scope: dm[1], coord: dm[2] });
    }

    // ---- application { mainClass } ----
    const mcRe = /mainClass(?:\.set\s*\(|\s*=)?\s*\(?\s*['"]([^'"]+)['"]/;
    const mcm = mcRe.exec(text);
    if (mcm) model.mainClass = mcm[1];

    // ---- tasks ----
    const treg = /tasks\.register\s*\(\s*['"]([^'"]+)['"]/g;
    let tm;
    while ((tm = treg.exec(text))) model.tasks.push(tm[1]);
    const treg2 = /(?:^|\n)\s*task\s+(\w+)/g;
    while ((tm = treg2.exec(text))) model.tasks.push(tm[1]);

    return model;
  }

  // ---- evaluate one declarative requirement check against the parsed model ----
  function evalCheck(model, check) {
    switch (check.type) {
      case "plugin":
        return model.plugins.indexOf(check.id) !== -1;
      case "repo":
        return model.repositories.indexOf(check.id) !== -1;
      case "dep":
        return model.dependencies.some((d) => {
          if (d.scope !== check.scope) return false;
          if (check.coordStartsWith) return d.coord.indexOf(check.coordStartsWith) === 0;
          if (check.coordIncludes) return d.coord.indexOf(check.coordIncludes) !== -1;
          return true;
        });
      case "depProject":
        return model.projectDeps.some((d) =>
          d.path === check.path && (!check.scope || d.scope === check.scope));
      case "mainClass":
        return model.mainClass === check.value;
      case "task":
        return model.tasks.indexOf(check.name) !== -1;
      case "noEmptyRepos":
        return model.dependencies.length === 0 || model.repositories.length > 0;
      default:
        return false;
    }
  }

  // =========================================================================
  // PLAYGROUND LAB — Challenge mode + Free play, both edit a real build.gradle
  // =========================================================================
  function renderPlayground() {
    if (typeof CHALLENGES === "undefined") return;

    const pg = document.createElement("div");
    pg.className = "pg-lab";
    pg.innerHTML =
      '<div class="lab-tabs">' +
        '<button class="lab-tab active" data-tab="challenge">🎯 Challenge mode</button>' +
        '<button class="lab-tab" data-tab="free">🧪 Free play</button>' +
        '<button class="lab-tab" data-tab="ref">📚 Reference</button>' +
      "</div>" +
      '<div class="lab-body" data-tab="challenge"></div>' +
      '<div class="lab-body" data-tab="free" style="display:none"></div>' +
      '<div class="lab-body" data-tab="ref" style="display:none"></div>';

    els.lesson.appendChild(pg);

    renderChallengeMode(pg.querySelector('.lab-body[data-tab="challenge"]'));
    renderFreePlay(pg.querySelector('.lab-body[data-tab="free"]'));
    renderReference(pg.querySelector('.lab-body[data-tab="ref"]'));

    pg.querySelectorAll(".lab-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        pg.querySelectorAll(".lab-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        pg.querySelectorAll(".lab-body").forEach((b) => {
          b.style.display = b.dataset.tab === tab.dataset.tab ? "" : "none";
        });
      });
    });
  }

  function makeEditor(initial) {
    const ta = document.createElement("textarea");
    ta.className = "lab-editor";
    ta.spellcheck = false;
    ta.value = initial;
    // Tab inserts spaces instead of moving focus.
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 4;
      }
    });
    return ta;
  }

  function renderChallengeMode(root) {
    let levelIndex = 0;

    const header = document.createElement("div");
    header.className = "lab-levels";
    CHALLENGES.forEach((lvl, i) => {
      const b = document.createElement("button");
      b.className = "lab-level" + (i === 0 ? " active" : "");
      b.textContent = lvl.name.split(" — ")[0];
      b.title = lvl.name;
      b.addEventListener("click", () => loadLevel(i));
      header.appendChild(b);
    });
    root.appendChild(header);

    const blurb = document.createElement("p");
    blurb.className = "lab-blurb";
    root.appendChild(blurb);

    const grid = document.createElement("div");
    grid.className = "lab-grid";
    grid.innerHTML =
      '<div class="lab-left">' +
        '<div class="lab-editor-head"><span class="lab-file">build.gradle</span>' +
        '<button class="lab-reset">Reset</button></div>' +
      "</div>" +
      '<div class="lab-right"></div>';
    root.appendChild(grid);

    const left = grid.querySelector(".lab-left");
    const right = grid.querySelector(".lab-right");
    let editor = makeEditor("");
    left.appendChild(editor);

    const actions = document.createElement("div");
    actions.className = "lab-actions";
    actions.innerHTML =
      '<button class="lab-check">Check my build ✓</button>' +
      '<span class="lab-score"></span>';
    left.appendChild(actions);

    function loadLevel(i) {
      levelIndex = i;
      header.querySelectorAll(".lab-level").forEach((b, bi) =>
        b.classList.toggle("active", bi === i));
      blurb.textContent = CHALLENGES[i].blurb;
      editor.value = CHALLENGES[i].starter;
      renderRequirements();
      actions.querySelector(".lab-score").textContent = "";
    }

    function renderRequirements(results) {
      const lvl = CHALLENGES[levelIndex];
      right.innerHTML = '<div class="lab-req-title">Requirements</div>';
      lvl.requirements.forEach((req, ri) => {
        const passed = results ? results[ri] : null;
        const card = document.createElement("div");
        card.className = "lab-req" +
          (passed === true ? " pass" : passed === false ? " fail" : "");
        card.innerHTML =
          '<div class="lab-req-row">' +
            '<span class="lab-req-icon">' +
              (passed === true ? "✓" : passed === false ? "✗" : (ri + 1)) +
            "</span>" +
            '<span class="lab-req-text">' + req.text + "</span>" +
            '<button class="lab-hint-btn">Hint</button>' +
          "</div>" +
          '<pre class="lab-hint" style="display:none"></pre>';
        card.querySelector(".lab-hint").textContent = req.hint;
        const hintBtn = card.querySelector(".lab-hint-btn");
        hintBtn.addEventListener("click", () => {
          const h = card.querySelector(".lab-hint");
          const show = h.style.display === "none";
          h.style.display = show ? "block" : "none";
          hintBtn.textContent = show ? "Hide" : "Hint";
        });
        right.appendChild(card);
      });
    }

    function check() {
      const lvl = CHALLENGES[levelIndex];
      const model = parseBuild(editor.value);
      const results = lvl.requirements.map((req) => evalCheck(model, req.check));
      renderRequirements(results);
      const pass = results.filter(Boolean).length;
      const total = results.length;
      const score = actions.querySelector(".lab-score");
      if (pass === total) {
        score.className = "lab-score all";
        score.textContent = "🎉 " + pass + "/" + total + " — level complete!";
        completed.add(COURSE[current].id);
        saveCompleted();
        updateNavState();
        updateControls();
        updateProgress();
      } else {
        score.className = "lab-score";
        score.textContent = pass + "/" + total + " requirements met — keep going.";
      }
    }

    actions.querySelector(".lab-check").addEventListener("click", check);
    grid.querySelector(".lab-reset").addEventListener("click", () => {
      editor.value = CHALLENGES[levelIndex].starter;
      renderRequirements();
      actions.querySelector(".lab-score").textContent = "";
    });

    loadLevel(0);
  }

  function renderFreePlay(root) {
    const grid = document.createElement("div");
    grid.className = "lab-grid";
    grid.innerHTML =
      '<div class="lab-left">' +
        '<div class="lab-editor-head"><span class="lab-file">build.gradle</span>' +
        '<span class="lab-live">live</span></div>' +
      "</div>" +
      '<div class="lab-right lab-explain"></div>';
    root.appendChild(grid);

    const left = grid.querySelector(".lab-left");
    const explain = grid.querySelector(".lab-explain");
    const editor = makeEditor(typeof FREE_PLAY_STARTER !== "undefined" ? FREE_PLAY_STARTER : "");
    left.appendChild(editor);

    let t;
    editor.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => explainBuild(editor.value, explain), 180);
    });
    explainBuild(editor.value, explain);
  }

  function kb() {
    return typeof GRADLE_KB !== "undefined" ? GRADLE_KB : { plugins: {}, notPlugins: {}, scopes: {}, deprecated: {}, repos: {} };
  }

  function explainBuild(text, container) {
    const K = kb();
    const m = parseBuild(text);
    const items = [];
    const errors = [];
    const warns = [];

    // ---- plugins ----
    const seenPlugins = {};
    m.plugins.forEach((p) => {
      if (seenPlugins[p]) {
        warns.push("Plugin '" + p + "' is applied more than once — remove the duplicate.");
        return;
      }
      seenPlugins[p] = true;

      if (K.plugins[p]) {
        items.push({ cls: "ex-plugin", head: "plugin: " + p, body: K.plugins[p].desc });
      } else if (K.notPlugins[p]) {
        errors.push(K.notPlugins[p]);
      } else if (p.indexOf(".") !== -1) {
        items.push({ cls: "ex-plugin", head: "plugin: " + p, body: "Third-party/community plugin. It applies its own tasks and conventions (make sure it has a version)." });
      } else {
        errors.push("‘" + p + "’ is not a known core Gradle plugin. Core plugins are single words like java, application, war; community plugins use a full id such as 'org.foo.bar' with a version.");
      }
    });

    // ---- repositories ----
    m.repositories.forEach((r) => {
      if (r === "jcenter") {
        errors.push(K.repos.jcenter || "jcenter() is shut down — replace it with mavenCentral().");
        return;
      }
      items.push({ cls: "ex-repo", head: "repository: " + r, body: K.repos[r] || "A place Gradle downloads dependencies from." });
    });

    // ---- dependencies ----
    m.dependencies.forEach((d) => {
      if (K.deprecated[d.scope]) {
        errors.push("'" + d.scope + " \"" + d.coord + "\"' uses a removed/invalid configuration. " + K.deprecated[d.scope]);
        return;
      }
      const known = !!K.scopes[d.scope];
      items.push({
        cls: "ex-dep",
        head: d.scope + ": " + d.coord,
        body: known ? K.scopes[d.scope] : "Custom/unknown configuration '" + d.scope + "'. If that's a typo, the standard ones are implementation, api, compileOnly, runtimeOnly, testImplementation."
      });
      if (!known) {
        warns.push("'" + d.scope + "' isn't a standard configuration — double-check the spelling (e.g. implementation, testImplementation).");
      }
    });
    m.projectDeps.forEach((d) => {
      items.push({
        cls: "ex-dep",
        head: d.scope + ": project('" + d.path + "')",
        body: "Depends on the sibling module " + d.path + " — wiring two modules of the same build together. (" + d.path + " must be listed in settings.gradle.)"
      });
    });

    // ---- mainClass ----
    if (m.mainClass) {
      items.push({ cls: "ex-app", head: "mainClass = " + m.mainClass, body: "The entry point run by the application plugin's 'run' task." });
    }

    // ---- tasks ----
    m.tasks.forEach((t) => {
      items.push({ cls: "ex-task", head: "task: " + t, body: "A custom task you defined. Run it with ./gradlew " + t + "." });
    });

    // ---- cross-cutting validation ----
    if (m.dependencies.length && m.repositories.length === 0) {
      errors.push("You declared dependencies but no repositories — Gradle has nowhere to download them from. Add a repositories { mavenCentral() } block.");
    }
    if (m.dependencies.some((d) => d.scope === "api") && m.plugins.indexOf("java-library") === -1) {
      errors.push("You used the 'api' scope, but the 'java-library' plugin isn't applied — 'api' is unavailable without it.");
    }
    if (m.mainClass && m.plugins.indexOf("application") === -1) {
      errors.push("You set a mainClass but didn't apply the 'application' plugin, so there's no 'run' task to use it.");
    }
    if (m.plugins.indexOf("application") !== -1 && !m.mainClass) {
      warns.push("The 'application' plugin is applied but no mainClass is set — ./gradlew run will fail until you add application { mainClass = '...' }.");
    }
    if (m.plugins.length === 0 && (m.dependencies.length || m.mainClass)) {
      errors.push("No plugins applied — without id 'java' (or similar) there are no compile/test/run tasks, so this build does almost nothing.");
    }

    // ---- render ----
    let html = "";
    if (errors.length) {
      html += '<div class="lab-status bad">✗ ' + errors.length + " problem" + (errors.length > 1 ? "s" : "") + " found</div>";
    } else if (items.length) {
      html += '<div class="lab-status ok">✓ No problems detected — this looks like valid Gradle</div>';
    }

    if (errors.length) {
      html += '<div class="lab-req-title err-title">Problems</div>';
      errors.forEach((e) => { html += '<div class="ex-error">✗ ' + escapeHtml(e) + "</div>"; });
    }

    html += '<div class="lab-req-title">What your build is doing</div>';
    if (items.length === 0) {
      html += '<p class="ex-empty">Start typing a build.gradle on the left…</p>';
    }
    items.forEach((it) => {
      html += '<div class="ex-item ' + it.cls + '"><code>' + escapeHtml(it.head) + "</code><p>" + escapeHtml(it.body) + "</p></div>";
    });

    if (warns.length) {
      html += '<div class="lab-req-title warn-title">Heads up</div>';
      warns.forEach((w) => { html += '<div class="ex-warn">⚠ ' + escapeHtml(w) + "</div>"; });
    }
    container.innerHTML = html;
  }

  // ---------- Reference tab: browsable catalog of plugins / scopes / repos ----------
  function renderReference(root) {
    const K = kb();
    root.innerHTML =
      '<p class="lab-blurb">A searchable catalog. Type to filter plugins, dependency scopes, and repositories.</p>' +
      '<input class="ref-search" placeholder="Search… e.g. war, api, runtimeOnly, kotlin" />' +
      '<div class="ref-list"></div>';

    const list = root.querySelector(".ref-list");
    const search = root.querySelector(".ref-search");

    const entries = [];
    // plugins grouped
    Object.keys(K.plugins).forEach((id) => {
      entries.push({ kind: "Plugin", group: K.plugins[id].group, name: id, desc: K.plugins[id].desc, cls: "ex-plugin" });
    });
    Object.keys(K.scopes).forEach((id) => {
      entries.push({ kind: "Scope", group: "Dependency configurations", name: id, desc: K.scopes[id], cls: "ex-dep" });
    });
    Object.keys(K.deprecated).forEach((id) => {
      entries.push({ kind: "Removed scope", group: "Deprecated / invalid", name: id, desc: K.deprecated[id], cls: "ex-error-ref" });
    });
    Object.keys(K.repos).forEach((id) => {
      entries.push({ kind: "Repository", group: "Repositories", name: id, desc: K.repos[id], cls: "ex-repo" });
    });
    Object.keys(K.notPlugins).forEach((id) => {
      if (!K.notPlugins[id]) return;
      entries.push({ kind: "Not a plugin", group: "Common mistakes", name: id, desc: K.notPlugins[id], cls: "ex-error-ref" });
    });

    function draw(filter) {
      const f = (filter || "").toLowerCase().trim();
      const groups = {};
      entries.forEach((e) => {
        if (f && e.name.toLowerCase().indexOf(f) === -1 && e.desc.toLowerCase().indexOf(f) === -1) return;
        (groups[e.group] = groups[e.group] || []).push(e);
      });
      const order = ["Foundation", "JVM", "Kotlin", "Android", "Spring", "Testing", "Quality", "Publishing", "Packaging", "IDE", "Dependency configurations", "Repositories", "Deprecated / invalid", "Common mistakes"];
      const keys = Object.keys(groups).sort((a, b) => {
        const ia = order.indexOf(a), ib = order.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      let html = "";
      if (keys.length === 0) html = '<p class="ex-empty">No matches.</p>';
      keys.forEach((g) => {
        html += '<div class="ref-group-title">' + escapeHtml(g) + "</div>";
        groups[g].forEach((e) => {
          html += '<div class="ex-item ' + e.cls + '">' +
            '<code>' + escapeHtml(e.name) + '</code>' +
            '<span class="ref-kind">' + e.kind + "</span>" +
            "<p>" + escapeHtml(e.desc) + "</p></div>";
        });
      });
      list.innerHTML = html;
    }

    search.addEventListener("input", () => draw(search.value));
    draw("");
  }

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function enhanceCodeBlocks() {
    els.lesson.querySelectorAll("pre").forEach((pre) => {
      if (pre.parentElement.classList.contains("code-wrap")) return;
      const wrap = document.createElement("div");
      wrap.className = "code-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      const lang = pre.getAttribute("data-lang");
      if (lang) {
        const tag = document.createElement("span");
        tag.className = "code-lang";
        tag.textContent = lang;
        wrap.appendChild(tag);
      }

      const copy = document.createElement("button");
      copy.className = "copy-btn";
      copy.textContent = "Copy";
      copy.addEventListener("click", () => {
        const text = pre.querySelector("code").innerText;
        navigator.clipboard.writeText(text).then(() => {
          copy.textContent = "Copied!";
          copy.classList.add("copied");
          setTimeout(() => {
            copy.textContent = "Copy";
            copy.classList.remove("copied");
          }, 1500);
        });
      });
      wrap.appendChild(copy);
    });
  }

  function updateNavState() {
    [...els.nav.children].forEach((btn, i) => {
      btn.classList.toggle("active", i === current);
      btn.classList.toggle("done", completed.has(COURSE[i].id));
      const dot = btn.querySelector(".nav-dot");
      if (completed.has(COURSE[i].id)) {
        dot.textContent = "";
      } else {
        dot.textContent = i + 1;
      }
    });
  }

  function updateControls() {
    els.prevBtn.disabled = current === 0;
    els.nextBtn.disabled = current === COURSE.length - 1;
    const isDone = completed.has(COURSE[current].id);
    els.completeBtn.classList.toggle("done", isDone);
    els.completeBtn.textContent = isDone ? "Completed ✓" : "Mark complete ✓";
  }

  function updateProgress() {
    const pct = Math.round((completed.size / COURSE.length) * 100);
    els.progressFill.style.width = pct + "%";
    els.progressPct.textContent = pct + "%";
  }

  function goTo(i) {
    if (i < 0 || i >= COURSE.length) return;
    current = i;
    localStorage.setItem(STORAGE_CURRENT, String(i));
    renderLesson(i);
    closeSidebar();
  }

  function toggleComplete() {
    const id = COURSE[current].id;
    if (completed.has(id)) {
      completed.delete(id);
    } else {
      completed.add(id);
    }
    saveCompleted();
    updateNavState();
    updateControls();
    updateProgress();
  }

  function openSidebar() {
    els.sidebar.classList.add("open");
    els.overlay.classList.add("show");
  }
  function closeSidebar() {
    els.sidebar.classList.remove("open");
    els.overlay.classList.remove("show");
  }

  // ---- events ----
  els.prevBtn.addEventListener("click", () => goTo(current - 1));
  els.nextBtn.addEventListener("click", () => {
    // auto-complete current lesson when moving forward
    completed.add(COURSE[current].id);
    saveCompleted();
    goTo(current + 1);
  });
  els.completeBtn.addEventListener("click", toggleComplete);
  els.resetBtn.addEventListener("click", () => {
    if (confirm("Reset all progress?")) {
      completed = new Set();
      saveCompleted();
      goTo(0);
    }
  });
  els.menuToggle.addEventListener("click", openSidebar);
  els.overlay.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "ArrowRight") els.nextBtn.click();
    if (e.key === "ArrowLeft") els.prevBtn.click();
  });

  // ---- init ----
  buildNav();
  const saved = parseInt(localStorage.getItem(STORAGE_CURRENT), 10);
  current = Number.isInteger(saved) && saved >= 0 && saved < COURSE.length ? saved : 0;
  renderLesson(current);
})();
