// Gradle Mastery — course content.
// Each lesson is { id, title, minutes, body }. `body` is HTML.
// Use <pre data-lang="..."><code>...</code></pre> for code blocks (copy button auto-added).
// Use <div class="callout tip|warn|info|key">...</div> for highlighted notes.

const COURSE = [
  {
    id: "what-is-gradle",
    title: "1. What is Gradle, really?",
    minutes: 6,
    body: `
      <p class="lead">Gradle is a <strong>build automation tool</strong>. Its job is to take your source code and turn it into something runnable or shippable — compiling code, downloading libraries, running tests, and packaging the result (a JAR, an APK, a WAR, etc.).</p>

      <p>You could do all of that by hand with a long list of terminal commands. Gradle lets you describe the process <em>once</em>, in a build script, and then run it reliably with a single command.</p>

      <div class="callout key">
        <strong>The one-sentence mental model:</strong> Gradle reads small "recipe" files in your project, figures out a list of <em>tasks</em> to run (compile → test → package), and executes them in the correct order.
      </div>

      <h3>What Gradle actually does for you</h3>
      <ul>
        <li><strong>Dependency management</strong> — automatically downloads the libraries your project needs (and the libraries <em>those</em> need).</li>
        <li><strong>Compilation</strong> — turns <code>.java</code> / <code>.kt</code> source into bytecode.</li>
        <li><strong>Testing</strong> — runs your unit/integration tests.</li>
        <li><strong>Packaging</strong> — bundles everything into a distributable artifact.</li>
        <li><strong>Automation</strong> — any custom task you define (generate code, deploy, lint, etc.).</li>
      </ul>

      <h3>Where you'll meet Gradle</h3>
      <p>Gradle is the default build tool for <strong>Android</strong>, and extremely common for <strong>Java</strong>, <strong>Kotlin</strong>, and JVM projects in general (Spring Boot, etc.). If you've ever opened an Android Studio project and seen files ending in <code>.gradle</code>, that's this.</p>

      <h3>Gradle vs. the alternatives</h3>
      <table class="data-table">
        <thead><tr><th>Tool</th><th>Ecosystem</th><th>Config style</th></tr></thead>
        <tbody>
          <tr><td>Gradle</td><td>JVM / Android</td><td>Code (Groovy or Kotlin)</td></tr>
          <tr><td>Maven</td><td>JVM</td><td>XML (<code>pom.xml</code>)</td></tr>
          <tr><td>npm / yarn</td><td>JavaScript</td><td>JSON (<code>package.json</code>)</td></tr>
        </tbody>
      </table>

      <div class="callout tip">
        Unlike Maven's rigid XML, a Gradle build file is <em>real code</em>. That makes it flexible and powerful — but also means understanding the file structure (this course!) really pays off.
      </div>
    `
  },

  {
    id: "project-anatomy",
    title: "2. Project anatomy: where files live",
    minutes: 8,
    body: `
      <p class="lead">Before touching individual files, you need the map. Here is what a typical Gradle project looks like on disk, and <strong>where each thing is saved</strong>.</p>

      <pre data-lang="text"><code>my-app/                  ← project ROOT directory
├── settings.gradle       ← defines the project + its modules  (ROOT only)
├── build.gradle          ← the build script for the ROOT project
├── gradle.properties     ← optional config values (JVM args, versions)
├── gradlew               ← Gradle Wrapper script (macOS/Linux)
├── gradlew.bat           ← Gradle Wrapper script (Windows)
├── gradle/
│   └── wrapper/
│       ├── gradle-wrapper.jar
│       └── gradle-wrapper.properties   ← pins the Gradle VERSION
│
├── app/                  ← a MODULE (subproject)
│   ├── build.gradle      ← build script for THIS module
│   └── src/
│       ├── main/
│       │   ├── java/     ← your production code
│       │   └── resources/← config files, assets
│       └── test/
│           └── java/     ← your test code
│
└── build/                ← GENERATED output (never edit, safe to delete)</code></pre>

      <div class="callout key">
        <strong>Key idea — root vs. module:</strong> A Gradle build has one <strong>root project</strong> (the top folder) and zero or more <strong>modules</strong> (subprojects, like <code>app/</code>). The root has a <code>settings.gradle</code>; <em>every</em> buildable project/module has its own <code>build.gradle</code>.
      </div>

      <h3>Who saves what, and where</h3>
      <table class="data-table">
        <thead><tr><th>File / folder</th><th>Where it lives</th><th>You edit it?</th></tr></thead>
        <tbody>
          <tr><td><code>settings.gradle</code></td><td>Root only</td><td>Yes (rarely)</td></tr>
          <tr><td><code>build.gradle</code></td><td>Root + each module</td><td>Yes (often)</td></tr>
          <tr><td><code>gradle.properties</code></td><td>Root (or <code>~/.gradle/</code>)</td><td>Yes</td></tr>
          <tr><td><code>gradlew</code> / <code>gradle/</code></td><td>Root</td><td>No (generated)</td></tr>
          <tr><td><code>src/</code></td><td>Each module</td><td>Yes — your code</td></tr>
          <tr><td><code>build/</code></td><td>Each module</td><td>No — generated</td></tr>
        </tbody>
      </table>

      <div class="callout warn">
        <strong>Never commit <code>build/</code> to git.</strong> It is regenerated on every build. The same goes for <code>.gradle/</code> (Gradle's local cache). Both belong in your <code>.gitignore</code>.
      </div>

      <h3>The "single source" reflex</h3>
      <p>When you wonder "where do I put X?", ask: <em>is X about which projects exist?</em> → <code>settings.gradle</code>. <em>Is X about how to build one project?</em> → that project's <code>build.gradle</code>. That single question resolves 90% of confusion. We'll prove it in the next lessons.</p>
    `
  },

  {
    id: "settings-gradle",
    title: "3. settings.gradle — the project blueprint",
    minutes: 7,
    body: `
      <p class="lead"><code>settings.gradle</code> answers one question: <strong>"Which projects make up this build?"</strong> It runs first, before any build script, and there is exactly <strong>one</strong> per build (in the root).</p>

      <h3>The minimal version</h3>
      <pre data-lang="groovy"><code>// settings.gradle  (Groovy DSL)
rootProject.name = 'my-app'</code></pre>

      <p>That just names the build. The more important job is declaring <strong>modules</strong>:</p>

      <pre data-lang="groovy"><code>rootProject.name = 'my-app'

include 'app'            // includes the ./app module
include 'core'           // includes the ./core module
include 'feature:login'  // nested: ./feature/login</code></pre>

      <div class="callout key">
        <code>include</code> is the signature of <code>settings.gradle</code>. Every module folder you want Gradle to know about must be listed here. No <code>include</code> = Gradle ignores that folder.
      </div>

      <h3>It also configures where dependencies come from</h3>
      <p>Modern Gradle centralizes repository and plugin sources here, so every module shares them:</p>

      <pre data-lang="groovy"><code>pluginManagement {
    repositories {
        gradlePluginPortal()
        google()
        mavenCentral()
    }
}

dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = 'my-app'
include 'app'</code></pre>

      <div class="callout info">
        <strong>Why it runs first:</strong> Gradle must know the full set of projects <em>before</em> it can configure any of them. This "initialization" phase reads <code>settings.gradle</code>, builds the project tree, and only then evaluates each <code>build.gradle</code>.
      </div>

      <h3>Remember it like this</h3>
      <p><code>settings.gradle</code> = the <strong>table of contents</strong> of your build. It lists the chapters (modules); it does <em>not</em> write the chapters.</p>
    `
  },

  {
    id: "build-gradle",
    title: "4. build.gradle — the build recipe",
    minutes: 9,
    body: `
      <p class="lead"><code>build.gradle</code> answers: <strong>"How do I build <em>this</em> specific project?"</strong> There is one per buildable project — the root may have one, and each module has its own.</p>

      <h3>A typical module build.gradle</h3>
      <pre data-lang="groovy"><code>// app/build.gradle

// 1. Plugins — add capabilities (e.g. "build a Java app")
plugins {
    id 'java'
    id 'application'
}

// 2. Where to find libraries
repositories {
    mavenCentral()
}

// 3. The libraries this project needs
dependencies {
    implementation 'com.google.guava:guava:33.0.0-jre'
    testImplementation 'org.junit.jupiter:junit-jupiter:5.10.0'
}

// 4. Project-specific configuration
application {
    mainClass = 'com.example.App'
}</code></pre>

      <h3>The four building blocks</h3>
      <table class="data-table">
        <thead><tr><th>Block</th><th>Purpose</th></tr></thead>
        <tbody>
          <tr><td><code>plugins { }</code></td><td>Adds tasks & conventions. <code>java</code> teaches Gradle how to compile Java; <code>application</code> adds a <code>run</code> task.</td></tr>
          <tr><td><code>repositories { }</code></td><td>The download sources for dependencies (Maven Central, Google's repo, etc.).</td></tr>
          <tr><td><code>dependencies { }</code></td><td>The actual libraries you depend on.</td></tr>
          <tr><td>config blocks</td><td>Settings for plugins, e.g. <code>application { }</code>, <code>android { }</code>, <code>tasks { }</code>.</td></tr>
        </tbody>
      </table>

      <div class="callout key">
        <strong>Plugins are the engine.</strong> An empty <code>build.gradle</code> can barely do anything. Applying <code>id 'java'</code> instantly adds tasks like <code>compileJava</code>, <code>test</code>, and <code>jar</code>. Plugins bring the verbs.
      </div>

      <h3>Defining a custom task</h3>
      <p>Because the file is code, you can add your own automation:</p>
      <pre data-lang="groovy"><code>tasks.register('hello') {
    doLast {
        println 'Hello from Gradle!'
    }
}</code></pre>
      <p>Run it with <code>./gradlew hello</code>.</p>

      <div class="callout tip">
        Think of <code>build.gradle</code> as the recipe card for one dish. <code>plugins</code> = the appliances you'll use, <code>repositories</code> = the grocery stores, <code>dependencies</code> = the ingredients, and config blocks = the cooking instructions.
      </div>
    `
  },

  {
    id: "settings-vs-build",
    title: "5. settings.gradle vs build.gradle",
    minutes: 6,
    body: `
      <p class="lead">This is the comparison you specifically asked about. They sound similar but do <strong>completely different jobs</strong>. Here it is side by side.</p>

      <table class="data-table compare">
        <thead><tr><th></th><th>settings.gradle</th><th>build.gradle</th></tr></thead>
        <tbody>
          <tr><td><strong>Answers</strong></td><td>"Which projects exist?"</td><td>"How do I build this project?"</td></tr>
          <tr><td><strong>How many</strong></td><td>Exactly one (root)</td><td>One per project/module</td></tr>
          <tr><td><strong>Location</strong></td><td>Root directory only</td><td>Root and/or each module</td></tr>
          <tr><td><strong>Runs during</strong></td><td>Initialization (first)</td><td>Configuration (after)</td></tr>
          <tr><td><strong>Key keyword</strong></td><td><code>include</code></td><td><code>dependencies</code>, <code>plugins</code></td></tr>
          <tr><td><strong>Contains deps?</strong></td><td>No (only repo sources)</td><td>Yes — the actual libraries</td></tr>
          <tr><td><strong>Edit frequency</strong></td><td>Rarely (when adding a module)</td><td>Often (deps, config)</td></tr>
        </tbody>
      </table>

      <div class="callout key">
        <strong>One-liner to remember forever:</strong><br>
        <code>settings.gradle</code> = <em>the guest list</em> (who's invited to the build).<br>
        <code>build.gradle</code> = <em>what each guest does</em> at the party.
      </div>

      <h3>A concrete example</h3>
      <p>Say you add a new <code>core</code> module. You touch <strong>both</strong> files, for different reasons:</p>

      <pre data-lang="groovy"><code>// settings.gradle — REGISTER the new module
include 'core'</code></pre>

      <pre data-lang="groovy"><code>// core/build.gradle — DESCRIBE how to build it
plugins { id 'java-library' }

repositories { mavenCentral() }

dependencies {
    implementation 'org.apache.commons:commons-lang3:3.14.0'
}</code></pre>

      <p>And if <code>app</code> wants to use <code>core</code>, that's a dependency line in <em>app's</em> build file:</p>
      <pre data-lang="groovy"><code>// app/build.gradle
dependencies {
    implementation project(':core')   // depend on a sibling module
}</code></pre>

      <div class="callout info">
        Notice the flow: you <strong>register</strong> a module in settings, you <strong>describe</strong> it in its own build file, and you <strong>wire modules together</strong> via dependencies. Three distinct responsibilities.
      </div>
    `
  },

  {
    id: "dependencies",
    title: "6. Dependencies, deeply",
    minutes: 11,
    body: `
      <p class="lead">A <strong>dependency</strong> is external code your project uses. Gradle finds it, downloads it, caches it, and puts it on the right classpath. Let's break down the full anatomy.</p>

      <h3>Anatomy of one dependency line</h3>
      <pre data-lang="groovy"><code>implementation 'com.google.guava:guava:33.0.0-jre'
//   │                  │         │        │
//   │                  │         │        └── version
//   │                  │         └── artifact (name)
//   │                  └── group (org/company)
//   └── configuration (the "scope")</code></pre>

      <p>That coordinate <code>group:artifact:version</code> is universal across Gradle and Maven. Gradle looks it up in your declared <code>repositories</code>.</p>

      <h3>Repositories: where they're downloaded from</h3>
      <pre data-lang="groovy"><code>repositories {
    mavenCentral()   // the big public JVM repository
    google()         // Google/Android libraries
    // maven { url 'https://my-company.com/repo' }  // private repo
}</code></pre>

      <h3>Configurations (a.k.a. scopes) — this matters</h3>
      <p>The first word tells Gradle <em>when</em> and <em>where</em> the library is needed. Picking the right one keeps builds fast and clean.</p>

      <table class="data-table">
        <thead><tr><th>Configuration</th><th>Meaning</th></tr></thead>
        <tbody>
          <tr><td><code>implementation</code></td><td>Needed to compile <em>and</em> run. Hidden from other modules. <strong>Your default.</strong></td></tr>
          <tr><td><code>api</code></td><td>Like implementation, but <em>leaked</em> to modules that depend on you (library authors).</td></tr>
          <tr><td><code>compileOnly</code></td><td>Needed at compile time only, not at runtime (e.g. annotations).</td></tr>
          <tr><td><code>runtimeOnly</code></td><td>Needed at runtime only, not to compile (e.g. a DB driver).</td></tr>
          <tr><td><code>testImplementation</code></td><td>Only for test code (e.g. JUnit).</td></tr>
        </tbody>
      </table>

      <div class="callout tip">
        <strong>Rule of thumb:</strong> reach for <code>implementation</code> by default. Only use <code>api</code> when you're building a library and want consumers to also see that dependency.
      </div>

      <h3>Transitive dependencies</h3>
      <p>If you depend on library A, and A depends on B, Gradle automatically pulls B too. That chain is <strong>transitive resolution</strong> — you don't list B yourself.</p>

      <pre data-lang="text"><code>your-app  →  retrofit  →  okhttp  →  okio
          (you ask)     (auto)     (auto)</code></pre>

      <h3>Inspecting what you actually got</h3>
      <pre data-lang="bash"><code># See the full dependency tree
./gradlew app:dependencies

# Just the runtime classpath
./gradlew app:dependencies --configuration runtimeClasspath</code></pre>

      <h3>Version catalogs (the modern way)</h3>
      <p>Large projects centralize versions in <code>gradle/libs.versions.toml</code> so they're defined once:</p>
      <pre data-lang="toml"><code># gradle/libs.versions.toml
[versions]
guava = "33.0.0-jre"

[libraries]
guava = { module = "com.google.guava:guava", version.ref = "guava" }</code></pre>
      <pre data-lang="groovy"><code>// build.gradle — reference it by alias
dependencies {
    implementation libs.guava
}</code></pre>

      <div class="callout key">
        Dependencies live in <strong><code>build.gradle</code></strong> (per project). Their <strong>download sources</strong> live in <code>repositories</code> (in the build file, or centralized in <code>settings.gradle</code>). Keep those two ideas separate in your head.
      </div>
    `
  },

  {
    id: "tasks-lifecycle",
    title: "7. Tasks & the build lifecycle",
    minutes: 8,
    body: `
      <p class="lead">Everything Gradle does is a <strong>task</strong>: <code>compileJava</code>, <code>test</code>, <code>jar</code>, <code>build</code>. A build is just running tasks in dependency order.</p>

      <h3>The three phases of every Gradle run</h3>
      <table class="data-table">
        <thead><tr><th>Phase</th><th>What happens</th><th>Reads</th></tr></thead>
        <tbody>
          <tr><td>1. Initialization</td><td>Determine which projects are in the build</td><td><code>settings.gradle</code></td></tr>
          <tr><td>2. Configuration</td><td>Evaluate build scripts, build the task graph</td><td>every <code>build.gradle</code></td></tr>
          <tr><td>3. Execution</td><td>Run the requested tasks in order</td><td>the task graph</td></tr>
        </tbody>
      </table>

      <div class="callout key">
        This is <em>why</em> <code>settings.gradle</code> must exist and runs first — phase 1 literally cannot proceed without knowing the project list.
      </div>

      <h3>Common built-in tasks (from the java plugin)</h3>
      <pre data-lang="bash"><code>./gradlew build      # compile + test + assemble everything
./gradlew test       # run tests only
./gradlew clean      # delete the build/ folder
./gradlew jar        # create the JAR
./gradlew tasks      # list all available tasks
./gradlew run        # run the app (needs 'application' plugin)</code></pre>

      <h3>Task dependencies & ordering</h3>
      <p>Tasks declare what must run before them. Asking for <code>build</code> triggers a chain:</p>
      <pre data-lang="text"><code>build
 ├── assemble
 │    └── jar
 │         └── compileJava
 └── check
      └── test
           └── compileTestJava</code></pre>

      <h3>Incremental builds & caching</h3>
      <p>Gradle is smart: if nothing changed since last time, a task is marked <code>UP-TO-DATE</code> and skipped. This is why second builds are fast.</p>
      <pre data-lang="bash"><code>$ ./gradlew build
> Task :compileJava UP-TO-DATE
> Task :test UP-TO-DATE
BUILD SUCCESSFUL in 600ms</code></pre>

      <div class="callout tip">
        Use <code>./gradlew tasks --all</code> to discover every task in your project. It's the fastest way to learn what a build can do.
      </div>
    `
  },

  {
    id: "wrapper",
    title: "8. The Gradle Wrapper (gradlew)",
    minutes: 6,
    body: `
      <p class="lead">You'll almost always type <code>./gradlew</code> instead of <code>gradle</code>. The <strong>wrapper</strong> is a small script that downloads and uses an <em>exact, pinned</em> Gradle version for the project — so everyone on the team (and CI) builds identically.</p>

      <h3>The wrapper files</h3>
      <pre data-lang="text"><code>gradlew                              ← run this (macOS/Linux)
gradlew.bat                          ← run this (Windows)
gradle/wrapper/gradle-wrapper.jar    ← the tiny launcher
gradle/wrapper/gradle-wrapper.properties  ← pins the version</code></pre>

      <pre data-lang="properties"><code># gradle/wrapper/gradle-wrapper.properties
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.7-bin.zip</code></pre>

      <div class="callout key">
        <strong>Why it exists:</strong> "Works on my machine" build failures usually come from different Gradle versions. The wrapper eliminates that — the version is committed with the code.
      </div>

      <h3>How to use it</h3>
      <pre data-lang="bash"><code># Always prefer the wrapper:
./gradlew build          # macOS / Linux
gradlew.bat build        # Windows

# Upgrade the pinned version:
./gradlew wrapper --gradle-version 8.7</code></pre>

      <div class="callout warn">
        <strong>Do commit</strong> <code>gradlew</code>, <code>gradlew.bat</code>, and the <code>gradle/wrapper/</code> folder to git. They're meant to be shared. (But still ignore <code>build/</code> and <code>.gradle/</code>.)
      </div>

      <div class="callout info">
        On the very first run, the wrapper downloads Gradle (one time) into <code>~/.gradle/</code>, then reuses it. That's why the first build is slower.
      </div>
    `
  },

  {
    id: "groovy-vs-kotlin",
    title: "9. Groovy vs Kotlin DSL (.gradle vs .gradle.kts)",
    minutes: 6,
    body: `
      <p class="lead">You'll see two file extensions in the wild. They do the same thing in different languages.</p>

      <table class="data-table">
        <thead><tr><th></th><th>Groovy DSL</th><th>Kotlin DSL</th></tr></thead>
        <tbody>
          <tr><td>File name</td><td><code>build.gradle</code></td><td><code>build.gradle.kts</code></td></tr>
          <tr><td>Settings</td><td><code>settings.gradle</code></td><td><code>settings.gradle.kts</code></td></tr>
          <tr><td>Language</td><td>Groovy</td><td>Kotlin</td></tr>
          <tr><td>IDE help</td><td>OK</td><td>Excellent (autocomplete, type-safe)</td></tr>
          <tr><td>Style</td><td>Looser, fewer quotes</td><td>Stricter, more explicit</td></tr>
        </tbody>
      </table>

      <h3>The same dependency, both ways</h3>
      <pre data-lang="groovy"><code>// Groovy — build.gradle
dependencies {
    implementation 'com.google.guava:guava:33.0.0-jre'
}</code></pre>

      <pre data-lang="kotlin"><code>// Kotlin — build.gradle.kts
dependencies {
    implementation("com.google.guava:guava:33.0.0-jre")
}</code></pre>

      <p>The differences are mostly syntax: Kotlin requires <strong>parentheses</strong> and <strong>double quotes</strong>, and assignments use <code>=</code> (<code>mainClass = "..."</code> rather than <code>mainClass '...'</code>).</p>

      <div class="callout tip">
        <strong>Which should you use?</strong> New projects increasingly prefer <strong>Kotlin DSL</strong> for its IDE autocomplete and type safety. But tons of existing projects (and most Android tutorials) use Groovy. Learn to read both — the concepts are identical.
      </div>

      <div class="callout key">
        Don't let the extension confuse you. <code>build.gradle</code> and <code>build.gradle.kts</code> play the exact same role; only the programming language differs.
      </div>
    `
  },

  {
    id: "multi-project",
    title: "10. Multi-project builds in practice",
    minutes: 8,
    body: `
      <p class="lead">Real apps are split into modules for faster builds and cleaner boundaries. Here's how the files fit together across a multi-module build.</p>

      <pre data-lang="text"><code>shop/
├── settings.gradle          ← lists ALL modules
├── build.gradle             ← shared/root config (optional)
├── app/
│   └── build.gradle
├── core/
│   └── build.gradle
└── payments/
    └── build.gradle</code></pre>

      <h3>1) Register every module in settings</h3>
      <pre data-lang="groovy"><code>// settings.gradle
rootProject.name = 'shop'
include 'app'
include 'core'
include 'payments'</code></pre>

      <h3>2) Share config from the root (optional)</h3>
      <pre data-lang="groovy"><code>// build.gradle (root) — apply common setup to every subproject
subprojects {
    apply plugin: 'java'
    repositories { mavenCentral() }
}</code></pre>

      <h3>3) Wire modules together</h3>
      <pre data-lang="groovy"><code>// app/build.gradle
dependencies {
    implementation project(':core')      // app uses core
    implementation project(':payments')  // app uses payments
}</code></pre>

      <pre data-lang="groovy"><code>// payments/build.gradle
dependencies {
    implementation project(':core')      // payments uses core too
}</code></pre>

      <div class="callout key">
        The <code>project(':core')</code> syntax is how one module depends on another — instead of a <code>group:artifact:version</code> coordinate, you point at a sibling by its Gradle path.
      </div>

      <h3>Running tasks on specific modules</h3>
      <pre data-lang="bash"><code>./gradlew build              # build everything
./gradlew app:build          # build just the app module
./gradlew core:test          # test just the core module
./gradlew :payments:clean    # clean just payments</code></pre>

      <div class="callout tip">
        The colon (<code>:</code>) is Gradle's path separator. <code>:app</code> means the <code>app</code> module from the root; <code>:feature:login</code> means the <code>login</code> module nested under <code>feature</code>.
      </div>
    `
  },

  {
    id: "playground",
    title: "11. Playground: build a build.gradle",
    minutes: 5,
    playground: true,
    body: `
      <p class="lead">Time to actually write Gradle. This is a hands-on lab with two modes — you edit a real <code>build.gradle</code> and the app reads it back.</p>
      <ul>
        <li><strong>Challenge mode</strong> — I give you requirements (in 3 levels, easy → advanced). You edit <em>only</em> the build file to satisfy them, hit <strong>Check my build</strong>, and I tell you exactly what passes and what's missing. Stuck? Reveal a hint.</li>
        <li><strong>Free play</strong> — a sandbox where you can write anything, and I explain line by line what your build is doing (and warn you about mistakes), so you understand it deeply.</li>
      </ul>
      <div class="callout tip">Everything here is parsed from the text you type — exactly like editing the file in a real project. No checkboxes, just Gradle.</div>
    `
  },

  {
    id: "cheatsheet",
    title: "12. Cheat sheet & next steps",
    minutes: 5,
    body: `
      <p class="lead">You now have the full mental model. Here's a one-page reference to keep.</p>

      <h3>File responsibilities</h3>
      <table class="data-table">
        <thead><tr><th>File</th><th>Owns</th></tr></thead>
        <tbody>
          <tr><td><code>settings.gradle</code></td><td>Which modules exist (<code>include</code>) + central repo sources</td></tr>
          <tr><td><code>build.gradle</code></td><td>Plugins, dependencies, tasks for one project</td></tr>
          <tr><td><code>gradle.properties</code></td><td>Tuning values (JVM memory, flags, versions)</td></tr>
          <tr><td><code>gradle-wrapper.properties</code></td><td>The pinned Gradle version</td></tr>
          <tr><td><code>libs.versions.toml</code></td><td>Centralized dependency versions</td></tr>
        </tbody>
      </table>

      <h3>Commands you'll use daily</h3>
      <pre data-lang="bash"><code>./gradlew build              # compile + test + package
./gradlew clean build        # fresh build from scratch
./gradlew test               # run tests
./gradlew run                # run the app
./gradlew tasks              # list available tasks
./gradlew app:dependencies   # show the dependency tree
./gradlew --refresh-dependencies   # force re-download deps</code></pre>

      <h3>The decision tree (your reflex)</h3>
      <pre data-lang="text"><code>Need to add a new module?         → settings.gradle (include)
Need to add a library?            → build.gradle (dependencies)
Library not found?                → check repositories {}
One module needs another?         → implementation project(':x')
Build behaves differently per dev? → use ./gradlew (the wrapper)
Build is slow?                    → it caches; 2nd run is faster</code></pre>

      <div class="callout key">
        <strong>The whole course in two sentences:</strong> <code>settings.gradle</code> declares <em>which</em> projects exist; each <code>build.gradle</code> declares <em>how</em> to build one project (its plugins, dependencies, and tasks). Everything else is detail layered on top of that.
      </div>

      <h3>Where to go next</h3>
      <ul>
        <li>Create a real project: <code>gradle init</code> scaffolds everything above.</li>
        <li>Read the official <a href="https://docs.gradle.org/current/userguide/userguide.html" target="_blank" rel="noopener">Gradle User Guide</a>.</li>
        <li>Explore plugins for your stack (Spring Boot, Android, Kotlin Multiplatform).</li>
      </ul>

      <div class="callout tip">
        Congrats — you've finished the course! Hit <strong>Reset progress</strong> anytime to review from the top.
      </div>
    `
  }
];

// ---------------------------------------------------------------------------
// QUIZZES — keyed by lesson id. Each question: { q, options[], answer, explain }
// `answer` is the 0-based index of the correct option.
// ---------------------------------------------------------------------------
const QUIZZES = {
  "what-is-gradle": [
    {
      q: "In one phrase, what is Gradle's core job?",
      options: [
        "A text editor for code",
        "A build automation tool that compiles, tests, and packages your project",
        "A version control system like git",
        "A cloud hosting service"
      ],
      answer: 1,
      explain: "Gradle automates the build: compiling source, managing dependencies, running tests, and packaging artifacts."
    },
    {
      q: "How is a Gradle build script different from a Maven pom.xml?",
      options: [
        "Gradle uses XML, Maven uses code",
        "They are identical",
        "Gradle scripts are real code (Groovy/Kotlin); Maven uses XML",
        "Gradle cannot manage dependencies"
      ],
      answer: 2,
      explain: "A Gradle build file is executable code, which makes it far more flexible than Maven's static XML."
    }
  ],
  "project-anatomy": [
    {
      q: "Which folder is GENERATED output that you should never commit to git?",
      options: ["src/", "gradle/", "build/", "app/"],
      answer: 2,
      explain: "build/ is regenerated on every build. It (and .gradle/) belong in .gitignore."
    },
    {
      q: "Where does a module like app/ keep its production source code?",
      options: ["app/build/", "app/src/main/", "app/src/test/", "app/resources/"],
      answer: 1,
      explain: "Production code lives in src/main/; tests live in src/test/."
    }
  ],
  "settings-gradle": [
    {
      q: "What is the signature keyword of settings.gradle?",
      options: ["dependencies", "include", "plugins", "repositories"],
      answer: 1,
      explain: "include registers a module so Gradle knows it's part of the build."
    },
    {
      q: "How many settings.gradle files does a build have?",
      options: ["One per module", "Exactly one, in the root", "One per dependency", "None — it's optional everywhere"],
      answer: 1,
      explain: "There is exactly one settings.gradle, in the root. It runs first, during initialization."
    }
  ],
  "build-gradle": [
    {
      q: "What do plugins like `id 'java'` give you?",
      options: [
        "Nothing — they're decorative",
        "They list which modules exist",
        "Tasks and conventions, e.g. compileJava, test, jar",
        "They download the Gradle wrapper"
      ],
      answer: 2,
      explain: "Plugins bring the verbs: applying the java plugin instantly adds compile/test/jar tasks."
    },
    {
      q: "Which block declares the libraries your project uses?",
      options: ["plugins { }", "repositories { }", "dependencies { }", "application { }"],
      answer: 2,
      explain: "dependencies { } lists the actual libraries; repositories { } only says where to download them from."
    }
  ],
  "settings-vs-build": [
    {
      q: "Which file answers 'WHICH projects make up this build?'",
      options: ["build.gradle", "settings.gradle", "gradle.properties", "gradlew"],
      answer: 1,
      explain: "settings.gradle = the guest list (which projects exist). build.gradle = what each one does."
    },
    {
      q: "You add a new `core` module. Which files do you touch?",
      options: [
        "Only settings.gradle",
        "Only core/build.gradle",
        "settings.gradle (include it) AND core/build.gradle (describe it)",
        "Neither — Gradle auto-detects modules"
      ],
      answer: 2,
      explain: "Register the module in settings.gradle, then describe how to build it in core/build.gradle."
    },
    {
      q: "How does the app module depend on the core module?",
      options: [
        "implementation 'core:core:1.0'",
        "include 'core'",
        "implementation project(':core')",
        "apply plugin: 'core'"
      ],
      answer: 2,
      explain: "Use project(':core') to depend on a sibling module by its Gradle path."
    }
  ],
  "dependencies": [
    {
      q: "In 'com.google.guava:guava:33.0.0-jre', what is 'guava'?",
      options: ["The group", "The artifact (name)", "The version", "The configuration"],
      answer: 1,
      explain: "The coordinate is group:artifact:version → com.google.guava : guava : 33.0.0-jre."
    },
    {
      q: "Which configuration should be your default for most libraries?",
      options: ["api", "compileOnly", "implementation", "runtimeOnly"],
      answer: 2,
      explain: "implementation is the sensible default. Use api only when building a library that should leak the dependency to consumers."
    },
    {
      q: "Library A depends on B, and you depend on A. Do you list B yourself?",
      options: [
        "Yes, always list every library",
        "No — Gradle resolves B transitively",
        "Only if B is on Maven Central",
        "Only in settings.gradle"
      ],
      answer: 1,
      explain: "Transitive resolution means Gradle automatically pulls B (and B's deps) for you."
    }
  ],
  "tasks-lifecycle": [
    {
      q: "What are the three phases of a Gradle run, in order?",
      options: [
        "Configuration → Initialization → Execution",
        "Initialization → Configuration → Execution",
        "Execution → Configuration → Initialization",
        "Compile → Test → Package"
      ],
      answer: 1,
      explain: "Initialization (reads settings.gradle) → Configuration (reads build scripts) → Execution (runs tasks)."
    },
    {
      q: "Why is a second build often much faster than the first?",
      options: [
        "It skips testing",
        "Gradle marks unchanged tasks UP-TO-DATE and skips them",
        "It uses less memory",
        "It deletes the build folder first"
      ],
      answer: 1,
      explain: "Incremental builds: if inputs didn't change, the task is UP-TO-DATE and skipped."
    }
  ],
  "wrapper": [
    {
      q: "What problem does the Gradle Wrapper (./gradlew) solve?",
      options: [
        "It speeds up compilation",
        "It pins an exact Gradle version so everyone builds identically",
        "It replaces dependencies",
        "It hosts your app"
      ],
      answer: 1,
      explain: "The wrapper downloads and uses a pinned Gradle version, eliminating 'works on my machine' version drift."
    },
    {
      q: "Which of these SHOULD you commit to git?",
      options: [
        "build/",
        ".gradle/",
        "gradlew, gradlew.bat, and gradle/wrapper/",
        "None of them"
      ],
      answer: 2,
      explain: "Commit the wrapper files so the team shares the version. Still ignore build/ and .gradle/."
    }
  ],
  "groovy-vs-kotlin": [
    {
      q: "Which file extension indicates the Kotlin DSL?",
      options: ["build.gradle", "build.gradle.kts", "build.kotlin", "build.gradle.kt"],
      answer: 1,
      explain: "Kotlin DSL files end in .kts (e.g. build.gradle.kts, settings.gradle.kts)."
    },
    {
      q: "What's the main practical difference when writing dependencies in Kotlin DSL?",
      options: [
        "You can't use Maven Central",
        "It requires parentheses and double quotes",
        "Dependencies go in settings.gradle.kts",
        "There are no dependencies in Kotlin DSL"
      ],
      answer: 1,
      explain: "Kotlin DSL uses implementation(\"...\") with parentheses and double quotes; Groovy is looser."
    }
  ],
  "multi-project": [
    {
      q: "What does the colon mean in `./gradlew app:build`?",
      options: [
        "It's a typo",
        "It separates the module path — build the 'app' module",
        "It runs two tasks",
        "It selects a Gradle version"
      ],
      answer: 1,
      explain: "The colon is Gradle's path separator. app:build runs the build task on the app module."
    },
    {
      q: "Where do you register all modules in a multi-project build?",
      options: [
        "In each module's build.gradle",
        "In the root settings.gradle via include",
        "In gradle.properties",
        "Gradle finds them automatically"
      ],
      answer: 1,
      explain: "settings.gradle lists every module with include; that's the single source of the project tree."
    }
  ],
  "cheatsheet": [
    {
      q: "The whole course in one line — which is correct?",
      options: [
        "build.gradle declares which projects exist; settings.gradle builds them",
        "settings.gradle declares which projects exist; each build.gradle declares how to build one",
        "Both files do exactly the same thing",
        "gradle.properties replaces both files"
      ],
      answer: 1,
      explain: "settings.gradle = which projects exist. build.gradle = how to build one project (plugins, deps, tasks)."
    }
  ]
};

// ---------------------------------------------------------------------------
// CHALLENGES — hands-on levels. You edit a real build.gradle; the app parses it
// and checks each requirement. Checks are DECLARATIVE; the engine lives in app.js.
//
// Check types:
//   { type:"plugin", id }                         plugin applied
//   { type:"repo", id }                           repository present
//   { type:"dep", scope, coordStartsWith|coordIncludes }   library dependency
//   { type:"depProject", scope?, path }           module dependency project(':x')
//   { type:"mainClass", value }                   application { mainClass }
//   { type:"task", name }                         custom task registered
//   { type:"noEmptyRepos" }                       has deps => must have repos
// ---------------------------------------------------------------------------
const CHALLENGES = [
  {
    id: "lvl1",
    name: "Level 1 — Your first build",
    blurb: "Stand up a basic Java project: a plugin, a place to fetch libraries, and two dependencies.",
    starter:
      "// build.gradle — Level 1\n" +
      "// Edit ONLY this file to satisfy the requirements on the right.\n" +
      "// Tip: press the Hint button on any requirement if you get stuck.\n\n" +
      "plugins {\n\n}\n",
    requirements: [
      {
        text: "Apply the <code>java</code> plugin so Gradle can compile Java.",
        hint: "Inside the plugins { } block, add a line:  id 'java'",
        check: { type: "plugin", id: "java" }
      },
      {
        text: "Add a <code>repositories</code> block that uses <code>mavenCentral()</code>.",
        hint: "Below the plugins block add:\nrepositories {\n    mavenCentral()\n}",
        check: { type: "repo", id: "mavenCentral" }
      },
      {
        text: "Add <strong>Guava</strong> as an <code>implementation</code> dependency.",
        hint: "Add a dependencies { } block, then:\nimplementation 'com.google.guava:guava:33.0.0-jre'",
        check: { type: "dep", scope: "implementation", coordStartsWith: "com.google.guava:guava" }
      },
      {
        text: "Add <strong>JUnit 5</strong> as a <em>test-only</em> dependency (right scope matters!).",
        hint: "Test libraries use testImplementation, not implementation:\ntestImplementation 'org.junit.jupiter:junit-jupiter:5.10.0'",
        check: { type: "dep", scope: "testImplementation", coordIncludes: "junit-jupiter" }
      }
    ]
  },
  {
    id: "lvl2",
    name: "Level 2 — Make it runnable",
    blurb: "Turn the project into an executable app and use more precise dependency scopes.",
    starter:
      "// build.gradle — Level 2\n" +
      "// Goal: a runnable application with correctly-scoped dependencies.\n\n" +
      "plugins {\n    id 'java'\n}\n\n" +
      "repositories {\n    mavenCentral()\n}\n\n" +
      "dependencies {\n\n}\n",
    requirements: [
      {
        text: "Apply the <code>application</code> plugin (keep <code>java</code> too).",
        hint: "Add another line in plugins { }:  id 'application'",
        check: { type: "plugin", id: "application" }
      },
      {
        text: "Configure the main class to <code>com.example.App</code>.",
        hint: "Add a block:\napplication {\n    mainClass = 'com.example.App'\n}",
        check: { type: "mainClass", value: "com.example.App" }
      },
      {
        text: "Add the <strong>PostgreSQL driver</strong> as <code>runtimeOnly</code> (needed to run, not to compile).",
        hint: "runtimeOnly 'org.postgresql:postgresql:42.7.1'",
        check: { type: "dep", scope: "runtimeOnly", coordStartsWith: "org.postgresql:postgresql" }
      },
      {
        text: "Add <strong>Lombok</strong> as <code>compileOnly</code> (needed to compile, not at runtime).",
        hint: "compileOnly 'org.projectlombok:lombok:1.18.30'",
        check: { type: "dep", scope: "compileOnly", coordStartsWith: "org.projectlombok:lombok" }
      }
    ]
  },
  {
    id: "lvl3",
    name: "Level 3 — Library & modules",
    blurb: "Advanced: build a reusable library, expose an api dependency, depend on a sibling module, and write a task.",
    starter:
      "// build.gradle — Level 3 (this module is a reusable library)\n" +
      "// Assume a sibling module ':core' exists in settings.gradle.\n\n" +
      "plugins {\n\n}\n\n" +
      "repositories {\n    mavenCentral()\n}\n\n" +
      "dependencies {\n\n}\n",
    requirements: [
      {
        text: "Apply the <code>java-library</code> plugin (this enables the <code>api</code> scope).",
        hint: "id 'java-library'",
        check: { type: "plugin", id: "java-library" }
      },
      {
        text: "Expose <strong>Commons Lang3</strong> to consumers using <code>api</code> (not implementation).",
        hint: "api 'org.apache.commons:commons-lang3:3.14.0'\nUse api when a library should leak a dependency to its consumers.",
        check: { type: "dep", scope: "api", coordStartsWith: "org.apache.commons:commons-lang3" }
      },
      {
        text: "Depend on the sibling module <code>:core</code> via the project() syntax.",
        hint: "implementation project(':core')",
        check: { type: "depProject", path: ":core" }
      },
      {
        text: "Register a custom task named <code>printVersion</code>.",
        hint: "tasks.register('printVersion') {\n    doLast { println 'v1.0' }\n}",
        check: { type: "task", name: "printVersion" }
      }
    ]
  }
];

// Starter buffer for the free-play sandbox.
const FREE_PLAY_STARTER =
  "// Free play — write ANY build.gradle here.\n" +
  "// As you type, the panel explains what each part does.\n\n" +
  "plugins {\n" +
  "    id 'java'\n" +
  "    id 'application'\n" +
  "}\n\n" +
  "repositories {\n" +
  "    mavenCentral()\n" +
  "}\n\n" +
  "dependencies {\n" +
  "    implementation 'com.google.guava:guava:33.0.0-jre'\n" +
  "    testImplementation 'org.junit.jupiter:junit-jupiter:5.10.0'\n" +
  "}\n\n" +
  "application {\n" +
  "    mainClass = 'com.example.App'\n" +
  "}\n";

// ---------------------------------------------------------------------------
// GRADLE_KB — knowledge base used by the explainer, validator, and Reference tab.
// `plugins`  : real core/common plugins -> what they do.
// `notPlugins`: things people mistake for plugins (they're tasks) -> why it's wrong.
// `scopes`   : valid dependency configurations -> meaning.
// `deprecated`: removed/invalid scopes -> what to use instead.
// `repos`    : repository methods -> what they are.
// ---------------------------------------------------------------------------
const GRADLE_KB = {
  plugins: {
    // --- core JVM ---
    "java": { group: "JVM", desc: "Compiles Java source and adds the core tasks: compileJava, processResources, test, jar, javadoc." },
    "java-library": { group: "JVM", desc: "For reusable libraries. Everything 'java' has, plus the 'api' configuration to expose deps to consumers." },
    "application": { group: "JVM", desc: "Makes the project an executable app. Adds the 'run' task and distribution tasks; requires a mainClass." },
    "war": { group: "JVM", desc: "Builds a WAR (web archive) for servlet/JSP web apps. Adds the 'war' task; src/main/webapp becomes web content." },
    "ear": { group: "JVM", desc: "Builds an EAR (enterprise archive) for Java EE applications." },
    "groovy": { group: "JVM", desc: "Compiles Groovy (and Java) source via the 'compileGroovy' task." },
    "scala": { group: "JVM", desc: "Compiles Scala (and Java) source." },
    "antlr": { group: "JVM", desc: "Generates parsers/lexers from ANTLR grammar files." },
    "java-platform": { group: "JVM", desc: "Defines a platform/BOM to align dependency versions across modules. Contains no code." },
    "java-test-fixtures": { group: "JVM", desc: "Lets this module publish test fixtures that other modules can reuse in their tests." },
    "distribution": { group: "Packaging", desc: "Bundles arbitrary files into .zip/.tar distributions." },
    "base": { group: "Foundation", desc: "Adds the lifecycle tasks (clean, assemble, check, build). Most other plugins build on it." },

    // --- publishing & quality ---
    "maven-publish": { group: "Publishing", desc: "Publishes your artifacts (jars, POMs) to Maven repositories." },
    "ivy-publish": { group: "Publishing", desc: "Publishes artifacts to Ivy repositories." },
    "signing": { group: "Publishing", desc: "Signs artifacts with GPG, required for publishing to Maven Central." },
    "jacoco": { group: "Quality", desc: "Measures test code coverage and generates reports." },
    "checkstyle": { group: "Quality", desc: "Runs Checkstyle static analysis to enforce Java code style." },
    "pmd": { group: "Quality", desc: "Runs PMD static analysis to find likely bugs and bad patterns." },
    "codenarc": { group: "Quality", desc: "Runs CodeNarc static analysis for Groovy code." },
    "jvm-test-suite": { group: "Testing", desc: "Declarative test suites (e.g. separate unit/integration suites)." },

    // --- IDE ---
    "idea": { group: "IDE", desc: "Generates IntelliJ IDEA project files (.ipr/.iml)." },
    "eclipse": { group: "IDE", desc: "Generates Eclipse project files (.project/.classpath)." },

    // --- Kotlin ---
    "org.jetbrains.kotlin.jvm": { group: "Kotlin", desc: "Compiles Kotlin targeting the JVM. Written as kotlin(\"jvm\") in Kotlin DSL." },
    "org.jetbrains.kotlin.android": { group: "Kotlin", desc: "Kotlin support for Android projects." },
    "org.jetbrains.kotlin.multiplatform": { group: "Kotlin", desc: "Kotlin Multiplatform — share code across JVM, JS, Native, etc." },
    "org.jetbrains.kotlin.plugin.spring": { group: "Kotlin", desc: "Makes Spring-annotated Kotlin classes open (all-open) so Spring can proxy them." },
    "org.jetbrains.kotlin.kapt": { group: "Kotlin", desc: "Kotlin annotation processing (for libraries that use annotation processors)." },

    // --- Android ---
    "com.android.application": { group: "Android", desc: "Builds an Android app (APK/AAB). The main Android app plugin." },
    "com.android.library": { group: "Android", desc: "Builds an Android library (AAR) consumed by app modules." },

    // --- Spring ---
    "org.springframework.boot": { group: "Spring", desc: "Spring Boot: builds executable fat jars and adds bootRun/bootJar tasks." },
    "io.spring.dependency-management": { group: "Spring", desc: "Maven-style dependency management (BOM import) often paired with Spring Boot." }
  },

  notPlugins: {
    "jar": "‘jar’ is a TASK provided by the java plugin, not a plugin. Apply id 'java' — the jar task comes with it.",
    "war": null, // handled: war IS a real plugin (left here as a reminder it's valid)
    "test": "‘test’ is a TASK from the java plugin, not a plugin.",
    "build": "‘build’ is a lifecycle TASK, not a plugin.",
    "clean": "‘clean’ is a TASK (from base), not a plugin.",
    "assemble": "‘assemble’ is a lifecycle TASK, not a plugin.",
    "check": "‘check’ is a lifecycle TASK, not a plugin.",
    "run": "‘run’ is a TASK added by the application plugin, not a plugin itself. Apply id 'application'.",
    "javadoc": "‘javadoc’ is a TASK from the java plugin, not a plugin.",
    "compileJava": "‘compileJava’ is a TASK, not a plugin.",
    "classes": "‘classes’ is a TASK, not a plugin.",
    "wrapper": "‘wrapper’ is a TASK (./gradlew wrapper), not a plugin you apply.",
    "dependencies": "‘dependencies’ is a TASK that prints the dependency tree, not a plugin.",
    "tasks": "‘tasks’ is a TASK that lists tasks, not a plugin.",
    "kotlin": "Bare ‘kotlin’ isn't a plugin id. Use id 'org.jetbrains.kotlin.jvm' (or kotlin(\"jvm\") in Kotlin DSL)."
  },

  scopes: {
    "implementation": "Needed to compile AND run; hidden from other modules. The usual default.",
    "api": "Like implementation, but LEAKED to modules that depend on this one. Requires the java-library plugin.",
    "compileOnly": "Needed only to compile, not at runtime (e.g. Lombok, annotations).",
    "compileOnlyApi": "compileOnly that is also exposed to consumers (java-library).",
    "runtimeOnly": "Needed only at runtime, not to compile (e.g. a JDBC driver).",
    "testImplementation": "Available only to test code (e.g. JUnit).",
    "testCompileOnly": "Compile-only for test code.",
    "testRuntimeOnly": "Runtime-only for test code (e.g. a test engine).",
    "annotationProcessor": "An annotation processor run during compilation (e.g. Lombok's processor).",
    "testAnnotationProcessor": "Annotation processor for test compilation.",
    "developmentOnly": "Spring Boot: tools needed only in development (e.g. devtools).",
    "testFixturesImplementation": "Dependencies for test fixtures (java-test-fixtures).",
    "testFixturesApi": "Test-fixture deps exposed to consumers of the fixtures."
  },

  deprecated: {
    "compile": "Removed in Gradle 7. Use implementation (or api for libraries).",
    "testCompile": "Removed in Gradle 7. Use testImplementation.",
    "runtime": "Removed in Gradle 7. Use runtimeOnly (or implementation).",
    "testRuntime": "Removed in Gradle 7. Use testRuntimeOnly.",
    "provided": "That's a Maven scope, not a Gradle configuration. Use compileOnly.",
    "compileClasspath": "This is a resolvable classpath, not something you declare deps on. Use implementation."
  },

  repos: {
    "mavenCentral": "The big public JVM repository — where most libraries live.",
    "google": "Google's repository (Android & Google libraries).",
    "gradlePluginPortal": "Where Gradle community plugins are published.",
    "mavenLocal": "Your local ~/.m2 cache. Handy for testing locally-published artifacts.",
    "jcenter": "Bintray's old repo — SHUT DOWN. Remove it and use mavenCentral().",
    "maven(custom)": "A custom Maven repository, e.g. a private company repo via maven { url '...' }."
  }
};
