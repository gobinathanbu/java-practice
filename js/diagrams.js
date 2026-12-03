/* Animated, step-by-step diagrams. Each diagram = SVG elements (grouped by id) + steps that reveal/highlight them. */
(function () {
  const COLORS = { gray: "#5b6475", blue: "#1a73e8", red: "#d93025", green: "#188038", purple: "#8430ce", amber: "#e37400" };
  const DEFS = `<defs>${Object.entries(COLORS).map(([k, v]) =>
    `<marker id="ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${v}"/></marker>`).join("")}</defs>`;

  /* ---------- tiny SVG helpers ---------- */
  const box = (id, x, y, w, h, c, label, sub) =>
    `<g class="d-el" data-id="${id}"><rect class="box ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
    `<text class="lbl ${c === "dark" ? "light" : ""}" x="${x + w / 2}" y="${y + h / 2 + (sub ? -3 : 5)}">${label}</text>` +
    (sub ? `<text class="sub" x="${x + w / 2}" y="${y + h / 2 + 14}">${sub}</text>` : "") + `</g>`;
  const zone = (id, x, y, w, h, c, label) =>
    `<g class="d-el" data-id="${id}"><rect class="zone ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>` +
    `<text class="zlbl ${c}" x="${x + 12}" y="${y + 20}">${label}</text></g>`;
  const ico = (id, x, y, em, label, sub) =>
    `<g class="d-el" data-id="${id}"><circle class="ico-c" cx="${x}" cy="${y}" r="28"/><text class="emoji" x="${x}" y="${y + 8}">${em}</text>` +
    `<text class="lbl" style="font-size:12.5px" x="${x}" y="${y + 46}">${label}</text>` +
    (sub ? `<text class="sub" x="${x}" y="${y + 60}">${sub}</text>` : "") + `</g>`;
  const txt = (id, x, y, s, cls = "title-txt", anchor = "start") =>
    `<g class="d-el" data-id="${id}"><text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text></g>`;
  function mid(pts) {
    let best = 0, m = pts[0];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > best) { best = len; m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    }
    return m;
  }
  // edge(id, [[x,y],...], {c, label, lp:[x,y], dash, p:true (moving packet), dur, begin, noArrow, line:false})
  function edge(id, pts, o = {}) {
    const d = "M" + pts.map((p) => p.join(" ")).join(" L");
    const c = o.c || "gray";
    let s = `<g class="d-el" data-id="${id}">`;
    if (o.line !== false) s += `<path class="edge ${c} ${o.dash ? "dash" : ""}" d="${d}" ${o.noArrow ? "" : `marker-end="url(#ar-${c})"`}/>`;
    if (o.label) { const [lx, ly] = o.lp || mid(pts); s += `<text class="elbl" x="${lx}" y="${ly - 7}">${o.label}</text>`; }
    if (o.p) s += `<circle r="5.5" class="packet ${o.pc || c}"><animateMotion dur="${o.dur || 2.2}s" begin="-${o.begin || 0}s" repeatCount="indefinite" path="${d}"/></circle>`;
    return s + "</g>";
  }

  const D = {};

  /* make(key, title, nodes, steps)
     node: [x, y, color, label, sub, width=150, height=62]; color "z-blue" draws a zone
     step: [title, caption, "node node a>b a>b:label"]  (use _ for a space in labels) */
  function make(key, title, N, S) {
    const pairs = new Set(S.flatMap((s) => s[2].split(" ").filter((t) => t.includes(">")).map((t) => t.split(":")[0])));
    const zones = [], edges = [], boxes = [];
    const g = (n) => { const [x, y, , , , w = 150, h = 62] = N[n]; return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }; };
    S.forEach((s, i) => s[2].split(" ").forEach((t) => {
      const id = "s" + i;
      if (!t.includes(">")) {
        const [x, y, c, l, sub, w = 150, h = 62] = N[t];
        if (c.startsWith("z-")) zones.push(zone(id, x, y, w, h, c.slice(2), l)); else boxes.push(box(id, x, y, w, h, c, l, sub));
        return;
      }
      const [pair, lab] = t.split(":"), [a, b] = pair.split(">"), A = g(a), B = g(b);
      const off = pairs.has(b + ">" + a) ? (a < b ? -10 : 10) : 0;
      const horiz = B.x >= A.x + A.w || A.x >= B.x + B.w;
      let p;
      if (horiz) { const r = B.x > A.x; p = [[r ? A.x + A.w : A.x, A.cy + off], [r ? B.x : B.x + B.w, B.cy + off]]; }
      else { const d = B.y > A.y; const x = Math.max(A.x, B.x) / 2 + Math.min(A.x + A.w, B.x + B.w) / 2 + off; p = [[x, d ? A.y + A.h : A.y], [x, d ? B.y : B.y + B.h]]; }
      const col = N[b][2].replace("z-", ""), c = COLORS[col] ? col : "gray";
      const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2 + (off > 0 && horiz ? 24 : 0)];
      if (!horiz) m[0] += 8 + (lab || "").length * 3.4;
      edges.push(edge(id, p, { c, p: true, label: (lab || "").replace(/_/g, " "), lp: m }));
    }));
    D[key] = { title, svg: zones.join("") + edges.join("") + boxes.join(""), steps: S.map((s, i) => ({ s: ["s" + i], t: s[0], c: s[1] })) };
  }

  make("java", "How Java code runs", { src: [30, 190, "blue", "Hello.java", "you write this"], jc: [240, 190, "amber", "javac", "compiler"], cls: [450, 190, "purple", "Hello.class", "bytecode"], jvm: [660, 40, "z-green", "JVM", "", 220, 380], int: [690, 80, "gray", "Interpreter", "runs it now", 160], jit: [690, 190, "green", "JIT compiler", "makes hot code fast", 160], gc: [690, 300, "red", "Garbage collector", "frees memory", 160] }, [
    ["You write source code", "A <b>.java</b> file is text that people can read.", "src"],
    ["The compiler checks it", "<b>javac</b> finds mistakes such as a missing semicolon or a wrong type, before the program runs.", "jc src>jc"],
    ["Bytecode is produced", "A <b>.class</b> file contains bytecode. It runs on any computer that has a JVM: write once, run anywhere.", "cls jc>cls"],
    ["The JVM runs it", "The <b>Java Virtual Machine</b> reads the bytecode and starts running it.", "jvm int cls>int"],
    ["Hot code gets faster", "Code used often is turned into machine code by the <b>JIT</b>. That is why Java apps speed up after warm-up.", "jit int>jit"],
    ["Memory cleans itself", "The <b>garbage collector</b> removes objects that nothing uses any more.", "gc"]]);
  make("oop", "Classes, objects and interfaces", { c: [60, 60, "blue", "class Car", "the blueprint", 180], o1: [30, 220, "green", "Car object", "colour = red", 140], o2: [190, 220, "green", "Car object", "colour = blue", 140], i: [560, 50, "purple", "interface Payment", "pay(amount)", 200], card: [430, 210, "amber", "CardPayment", "implements", 160], upi: [710, 210, "amber", "UpiPayment", "implements", 160], shop: [560, 370, "gray", "Shop", "knows only Payment", 200] }, [
    ["A class is a blueprint", "It lists the data (<b>fields</b>) and the actions (<b>methods</b>). By itself it is not a car.", "c"],
    ["Objects are the real things", "<code>new Car()</code> builds one. Each object has its own data.", "o1 o2 c>o1:new c>o2:new"],
    ["An interface is a promise", "It says <b>what</b> can be done, not <b>how</b>.", "i"],
    ["Classes keep the promise", "Each class does it in its own way. This is <b>polymorphism</b>.", "card upi card>i upi>i"],
    ["Code depends on the promise", "The Shop doesn't care which payment it gets. Spring is built on this idea.", "shop shop>card shop>upi"]]);
  make("core", "A stream pipeline", { l: [20, 190, "blue", "List of books", "5 items", 140], f: [200, 190, "amber", "filter", "price < 30", 140], m: [380, 190, "purple", "map", "book → title", 140], s: [560, 190, "green", "sorted", "A to Z", 140], r: [740, 190, "blue", "toList", "the result", 140], lz: [290, 340, "gray", "Nothing runs until the last step", "streams are lazy", 320] }, [
    ["Start with a collection", "A <b>List</b> keeps order. A <b>Set</b> has no duplicates. A <b>Map</b> finds a value by its key.", "l"],
    ["filter keeps some", "The lambda <code>b -> b.price() < 30</code> answers yes or no for each item.", "f l>f"],
    ["map changes each one", "Every book becomes its title. The number of items stays the same.", "m f>m"],
    ["sorted puts them in order", "Each step passes items on. The original list never changes.", "s m>s"],
    ["toList collects the result", "This <b>terminal</b> step starts the work. Without it, nothing happens.", "r s>r lz"]]);
  make("web", "From your code to a web request", { pom: [30, 50, "amber", "pom.xml", "shopping list"], mvn: [260, 50, "blue", "Maven", "builds the project"], cen: [490, 50, "purple", "Maven Central", "library store", 160], jar: [260, 180, "green", "app.jar", "one runnable file"], cl: [30, 340, "gray", "Client", "browser or curl"], ap: [430, 340, "green", "Your app", "port 8080", 160] }, [
    ["pom.xml lists what you need", "It names your project, its Java version and its <b>dependencies</b>.", "pom"],
    ["Maven downloads libraries", "It also fetches the libraries that your libraries need.", "mvn cen pom>mvn mvn>cen"],
    ["Maven builds a jar", "<code>mvn package</code> compiles, tests and packs everything.", "jar mvn>jar"],
    ["A client sends a request", "An HTTP request has a <b>method</b> (GET, POST), a <b>path</b>, headers and sometimes a body.", "cl ap cl>ap:GET_/api/books"],
    ["The app answers", "The response has a <b>status code</b> and often <b>JSON</b>.", "ap>cl:200_OK_+_JSON"]]);
  make("ioc", "Inversion of Control: Spring connects your objects", { ctx: [250, 30, "z-green", "ApplicationContext (the container)", "", 620, 400], scan: [30, 90, "gray", "@ComponentScan", "finds your classes", 170], repo: [300, 90, "amber", "BookRepository", "bean", 170], svc: [300, 220, "blue", "BookService", "bean", 170], ctl: [300, 350, "purple", "BookController", "bean", 170], px: [620, 220, "red", "Proxy", "adds @Transactional", 190] }, [
    ["Spring looks for classes", "It scans your package for <b>@Component</b>, <b>@Service</b>, <b>@Repository</b> and <b>@Controller</b>.", "scan"],
    ["The container starts", "The <b>ApplicationContext</b> creates and keeps your objects. An object it manages is a <b>bean</b>.", "ctx repo scan>repo"],
    ["Dependencies are injected", "BookService asks for a repository in its constructor. Spring passes it in: <b>dependency injection</b>.", "svc repo>svc:inject"],
    ["The chain is complete", "You never wrote <code>new BookService(...)</code>. That is <b>inversion of control</b>.", "ctl svc>ctl:inject"],
    ["Some beans get a proxy", "For features such as @Transactional, Spring wraps the bean in a <b>proxy</b> that does extra work around your method.", "px px>svc"]]);
  make("boot", "What happens when Spring Boot starts", { main: [20, 60, "blue", "main()", "SpringApplication.run", 170], env: [250, 60, "amber", "Read settings", "yml, env, profile", 170], auto: [480, 60, "purple", "Auto-configuration", "checks the classpath", 180], beans: [480, 220, "green", "Create beans", "yours + defaults", 180], tom: [250, 220, "red", "Start Tomcat", "port 8080", 170], rdy: [20, 220, "green", "Ready!", "accepts requests", 170], cond: [700, 60, "gray", "Your bean?", "default steps back", 170], st: [250, 370, "blue", "Starter = a ready set of libraries", "for example starter-webmvc", 320] }, [
    ["main starts everything", "One line: <code>SpringApplication.run(...)</code>.", "main"],
    ["Settings are loaded", "From application.yml, profile files, environment variables and command-line arguments. <b>Later ones win.</b>", "env main>env"],
    ["Auto-configuration decides", "It sees which libraries are present and sets up sensible defaults. <b>Starters</b> put those libraries there.", "auto env>auto st"],
    ["You stay in charge", "If you define your own bean, many defaults step back (<b>@ConditionalOnMissingBean</b>).", "cond auto>cond"],
    ["Beans are created", "Your classes and the defaults are connected together.", "beans auto>beans"],
    ["The web server starts", "Tomcat lives <b>inside</b> your app, so you only run one jar.", "tom rdy beans>tom tom>rdy"]]);
  make("rest", "The journey of a REST request", { cl: [10, 200, "gray", "Client", "", 110], ds: [160, 200, "blue", "DispatcherServlet", "the receptionist", 170], hm: [160, 60, "amber", "HandlerMapping", "which method?", 170], ct: [380, 200, "purple", "@RestController", "web work only"], sv: [570, 200, "green", "@Service", "business rules", 140], rp: [750, 200, "amber", "@Repository", "data", 130], db: [750, 350, "blue", "Database", "", 130], js: [160, 350, "red", "Jackson", "object ↔ JSON", 170] }, [
    ["A request arrives", "<code>GET /api/books/1</code>. Every request first meets the <b>DispatcherServlet</b>.", "cl ds cl>ds"],
    ["Find the right method", "It looks up the method whose <code>@GetMapping</code> fits the path.", "hm ds>hm"],
    ["The controller is called", "Spring turns <code>/1</code> into a Long for <code>@PathVariable</code>.", "ct ds>ct"],
    ["The service does the thinking", "Business rules belong here, not in the controller.", "sv ct>sv"],
    ["The repository gets data", "It talks to the database and returns an entity.", "rp db sv>rp rp>db"],
    ["The answer becomes JSON", "<b>Jackson</b> turns your record into JSON, and the client gets <b>200 OK</b>.", "js ds>js ds>cl"]]);
  make("errors", "Good input, bad input", { cl: [20, 200, "gray", "Client", "sends JSON", 130], v: [210, 200, "amber", "@Valid", "checks the rules"], ct: [440, 200, "blue", "Controller", ""], sv: [680, 200, "green", "Service", "", 160], ex: [680, 360, "red", "throw exception", "book not found", 160], ad: [380, 360, "purple", "@RestControllerAdvice", "one place for errors", 210], pd: [20, 360, "red", "ProblemDetail", "clear JSON error", 170] }, [
    ["Input arrives", "Never trust input, even from your own web page.", "cl v cl>v"],
    ["Good input passes", "Every rule such as <b>@NotBlank</b> and <b>@Positive</b> is met, so the controller runs.", "ct v>ct"],
    ["The service may still fail", "The input looks right, but the book may not exist.", "sv ex ct>sv sv>ex"],
    ["One class handles errors", "<b>@RestControllerAdvice</b> catches exceptions from all controllers.", "ad ex>ad"],
    ["The client gets a clear answer", "400 for bad input, 404 for missing, 409 for a conflict. Never a stack trace.", "pd ad>pd"]]);
  make("jpa", "How JPA turns objects into rows", { en: [20, 60, "blue", "Book object", "@Entity", 150], rp: [230, 60, "amber", "JpaRepository", "save, findById", 170], hb: [470, 60, "purple", "Hibernate", "writes the SQL", 160], db: [710, 60, "green", "books table", "rows", 160], pc: [470, 220, "red", "Persistence context", "remembers loaded objects", 200], fw: [710, 360, "amber", "Flyway", "versioned table changes", 170], dc: [160, 220, "gray", "Dirty checking", "notices changes", 190] }, [
    ["An entity is a class for a table", "Each field is a column. Each object is a row.", "en"],
    ["The repository is an interface", "You write the interface. Spring Data creates the code.", "rp en>rp"],
    ["Hibernate writes SQL", "<b>JPA</b> is the standard. <b>Hibernate</b> is the library that does the work.", "hb db rp>hb hb>db:SQL"],
    ["Loaded objects are remembered", "Inside a transaction, asking twice for the same id gives the same object.", "pc hb>pc"],
    ["Changes save themselves", "Change a loaded entity in a transaction, and Hibernate sends an UPDATE at commit.", "dc pc>dc"],
    ["Flyway builds the tables", "SQL files V1, V2, V3 run once, in order. Every computer gets the same tables.", "fw fw>db"]]);
  make("tx", "A transaction: all or nothing", { cl: [20, 180, "gray", "Caller", "", 120], px: [190, 180, "purple", "Proxy", "@Transactional"], a: [430, 60, "blue", "1. Reduce stock", "", 170], b: [430, 180, "blue", "2. Save order", "", 170], c: [430, 300, "red", "3. Payment fails!", "RuntimeException", 170], ok: [700, 60, "green", "COMMIT", "keep everything", 160], rb: [700, 300, "red", "ROLLBACK", "undo everything", 160], self: [150, 350, "amber", "this.save()", "skips the proxy!", 190] }, [
    ["The proxy opens a transaction", "The caller really talks to the <b>proxy</b>, which begins the transaction.", "cl px cl>px"],
    ["Your steps run", "Both changes belong to the same transaction.", "a b px>a px>b"],
    ["All good? Commit", "Every change becomes permanent together.", "ok a>ok"],
    ["Something fails? Roll back", "A <b>RuntimeException</b> undoes step 1 and step 2 too. By default a <b>checked</b> exception does not roll back.", "c rb px>c c>rb"],
    ["The famous trap", "Calling <code>this.save()</code> inside the same class <b>skips the proxy</b>, so @Transactional on it is ignored.", "self"]]);
  make("security", "The security filter chain", { cl: [10, 190, "gray", "Request", "with a token", 120], fc: [160, 60, "z-red", "SecurityFilterChain", "", 430, 270], au: [185, 190, "amber", "Authentication", "who are you?", 170], az: [400, 190, "purple", "Authorization", "are you allowed?", 170], ct: [690, 190, "green", "Controller", "", 160], e1: [185, 370, "red", "401", "not signed in", 170], e2: [400, 370, "red", "403", "signed in, not allowed", 170], sc: [185, 90, "blue", "SecurityContext", "current user", 170] }, [
    ["Security stands at the door", "Filters run <b>before</b> your controller. With the starter added, everything is locked by default.", "cl fc"],
    ["Who are you?", "<b>Authentication</b> checks a password or a token.", "au e1 cl>au au>e1"],
    ["The user is remembered", "The result goes in the <b>SecurityContext</b> for this request.", "sc au>sc"],
    ["Are you allowed?", "<b>Authorization</b> checks roles, for example only ADMIN may create books.", "az e2 au>az az>e2"],
    ["Now the controller runs", "Only a safe request arrives here.", "ct az>ct"]]);
  make("testing", "The test pyramid", { u: [150, 350, "green", "Unit tests: many, very fast", "plain Java, no Spring", 600, 70], s: [250, 245, "blue", "Slice tests: some, fast", "@WebMvcTest, @DataJpaTest", 400, 70], i: [320, 140, "amber", "Integration tests: few", "@SpringBootTest", 260, 70], e: [370, 35, "red", "End-to-end", "very few", 160, 70] }, [
    ["Start with unit tests", "Test one class without Spring. Thousands can run in seconds.", "u"],
    ["Slice tests", "Start only one layer: the web layer with <b>@WebMvcTest</b>, the database with <b>@DataJpaTest</b>.", "s"],
    ["Integration tests", "<b>@SpringBootTest</b> starts the whole app. Use <b>Testcontainers</b> for a real database.", "i"],
    ["End-to-end tests", "Test like a user. They are slow and break easily, so keep only the most important.", "e"]]);
  make("obs", "Seeing inside a running app", { ap: [30, 190, "green", "Your app", "with Actuator"], l: [270, 50, "blue", "Logs", "what happened"], m: [270, 190, "amber", "Metrics", "how much, how fast"], t: [270, 330, "purple", "Traces", "where time went"], pr: [490, 190, "red", "Prometheus", "stores metrics"], gr: [710, 190, "green", "Grafana", "charts + alerts", 160], h: [30, 350, "gray", "/actuator/health", "am I OK?", 170] }, [
    ["Actuator opens a window", "It adds endpoints such as <b>/actuator/health</b>. Expose only what you need.", "ap h ap>h"],
    ["Logs tell the story", "Use levels: ERROR, WARN, INFO, DEBUG. Never log passwords.", "l ap>l"],
    ["Metrics give numbers", "<b>Micrometer</b> counts requests, errors and response times.", "m ap>m"],
    ["Traces follow one request", "A <b>trace id</b> connects the work across many services.", "t ap>t"],
    ["Charts and alerts", "Prometheus collects the metrics, and Grafana draws them and warns you.", "pr gr m>pr pr>gr"]]);
  make("perf", "Cache, retry and threads", { cl: [20, 80, "gray", "Request", "", 120], ca: [210, 80, "green", "Cache", "@Cacheable"], db: [480, 80, "amber", "Database", "slow"], rt: [210, 220, "purple", "@Retryable", "try again"], ex: [480, 220, "red", "Remote service", "sometimes fails"], vt: [210, 360, "blue", "Virtual threads", "cheap waiting"], io: [480, 360, "gray", "Many slow calls", "waiting on network"], ev: [700, 80, "red", "@CacheEvict", "remove old data"] }, [
    ["First request: a miss", "Nothing in the cache, so the database is asked, and the answer is kept.", "cl ca db cl>ca ca>db:miss"],
    ["Second request: a hit", "The cache answers straight away. The database does nothing.", "ca>cl:hit"],
    ["Remove old answers", "When data changes, <b>@CacheEvict</b> removes the stale copy.", "ev"],
    ["Retry small failures", "Wait a little longer each time (<b>backoff</b>). Retry only work that is <b>safe to repeat</b>.", "rt ex rt>ex"],
    ["Virtual threads (Java 21+)", "Great when many requests <b>wait</b>. They don't speed up heavy calculation.", "vt io vt>io"]]);
  make("msg", "Messaging with Kafka", { os: [20, 190, "blue", "Order service", "producer"], tp: [240, 60, "z-amber", "Topic: orders", "", 240, 330], p0: [270, 100, "amber", "Partition 0", "1 2 3 4", 180], p1: [270, 200, "amber", "Partition 1", "1 2 3", 180], em: [600, 80, "green", "Email service", "group: email"], st: [600, 200, "purple", "Stock service", "group: stock"], dl: [600, 340, "red", "Dead-letter topic", "failed messages"] }, [
    ["Something happened", "The order service announces <b>OrderPlaced</b>. It doesn't wait for anyone.", "os"],
    ["The message goes to a topic", "A topic is split into <b>partitions</b>. Order is kept only inside one partition. The same key goes to the same partition.", "tp p0 p1 os>p0"],
    ["Each group gets every message", "Email and stock are different <b>consumer groups</b>, so both receive it, from all partitions.", "em st p0>em p1>em p0>st p1>st"],
    ["Some messages fail", "After a few retries, put the message in a <b>dead-letter topic</b> and look at it later.", "dl p1>dl"],
    ["Expect duplicates", "A message can arrive twice. Make consumers <b>idempotent</b>: check whether you already handled that id.", "st"]]);
  make("micro", "Microservices working together", { cl: [10, 190, "gray", "Client", "", 110], gw: [165, 190, "blue", "API gateway", "one front door", 150], or: [390, 80, "green", "Order service", ""], bk: [390, 300, "green", "Book service", ""], d1: [710, 60, "amber", "Orders DB", "", 140], d2: [710, 320, "amber", "Books DB", "", 140], cb: [590, 190, "red", "Circuit breaker", "stops calling a sick service", 200] }, [
    ["One front door", "The <b>gateway</b> routes requests and can check tokens and limits.", "cl gw cl>gw"],
    ["Small services, one job each", "Each can be changed and released separately.", "or bk gw>or gw>bk"],
    ["Each owns its data", "Other services ask through its API and never read its tables.", "d1 d2 or>d1 bk>d2"],
    ["Services call each other", "Use <b>RestClient</b>, always with a <b>timeout</b>.", "or>bk:HTTP"],
    ["Protect against failure", "After many failures the <b>circuit opens</b>, and calls fail fast until the service recovers.", "cb"]]);
  make("deploy", "From your laptop to production", { cd: [10, 80, "gray", "git push", "", 120], ci: [170, 80, "blue", "CI pipeline", "build + test"], im: [370, 80, "amber", "Docker image", "app + Java"], rg: [570, 80, "purple", "Registry", "stores images", 140], pr: [750, 80, "green", "Production", "Cloud Run, K8s", 140], cf: [750, 230, "red", "Secrets + config", "from outside", 140], pb: [480, 350, "blue", "Health probes", "ready? alive?"], gs: [700, 350, "amber", "Graceful shutdown", "finish requests first", 180] }, [
    ["You push code", "Everything begins with version control.", "cd"],
    ["The pipeline builds and tests", "If one test fails, nothing is released.", "ci cd>ci"],
    ["An image is made", "The image holds your jar and Java, so it runs the same everywhere.", "im rg ci>im im>rg"],
    ["It runs in production", "The <b>same image</b> goes to test and production. Only the settings change.", "pr cf rg>pr cf>pr"],
    ["Health and shutdown", "<b>Readiness</b>: can I get traffic? <b>Liveness</b>: should I be restarted? On stop, running requests finish first.", "pb gs"]]);
  make("internals", "How Spring's magic works", { cl: [20, 80, "gray", "Caller", "", 120], px: [200, 80, "purple", "Proxy", "made by Spring"], ad: [430, 80, "amber", "Advice", "log, time, tx, cache"], tg: [680, 80, "green", "Your real bean", "", 160], im: [20, 280, "blue", "AutoConfiguration.imports", "list of classes", 210], co: [300, 280, "amber", "@Conditional checks", "class? bean? property?", 190], yb: [600, 220, "red", "Not matched", "skipped", 130], ok: [600, 350, "green", "Matched", "bean created", 130] }, [
    ["You call a proxy", "Spring gives out a wrapper in place of your real bean.", "cl px cl>px"],
    ["Advice runs around your method", "This is <b>AOP</b>: the same extra work in many places, written once.", "ad px>ad"],
    ["Then your method runs", "@Transactional, @Cacheable and @Retryable usually work this way.", "tg ad>tg"],
    ["Auto-configuration reads a list", "Each library lists its configuration classes in one file.", "im"],
    ["Conditions decide", "Start with <code>--debug</code> to print a report of what matched and why.", "co yb ok im>co co>yb co>ok"]]);


  window.DIAGRAMS = D;

  /* ---------- player ---------- */
  window.renderDiagram = function (el, key, onComplete) {
    const d = D[key];
    if (!d) { el.innerHTML = "<p>Diagram not found.</p>"; return; }
    el.innerHTML = `<div class="diagram-wrap">
      <div class="diagram-stage"><svg viewBox="0 0 900 ${d.h || 480}" role="img" aria-label="${d.title}">${DEFS}${d.svg}</svg></div>
      <div class="diagram-caption"><span class="step-no"></span><div><b class="st"></b><div class="sc muted" style="margin-top:4px"></div></div></div>
      <div class="diagram-controls">
        <button class="btn" data-a="prev">← Back</button>
        <button class="btn primary" data-a="next">Next →</button>
        <button class="btn" data-a="play">▶ Play</button>
        <button class="btn" data-a="all">Show all</button>
        <div class="dots">${d.steps.map((_, i) => `<i data-i="${i}"></i>`).join("")}</div>
        <div class="spacer"></div><span class="muted small">${d.title}</span>
      </div></div>`;
    const all = new Set(d.steps.flatMap((s) => s.s));
    let cur = 0, timer = null;
    const groups = el.querySelectorAll(".d-el");
    function show(i, showAll) {
      cur = Math.max(0, Math.min(d.steps.length - 1, i));
      const vis = new Set(d.steps.slice(0, cur + 1).flatMap((s) => s.s));
      const hl = new Set(showAll ? [] : d.steps[cur].s);
      groups.forEach((g) => {
        const id = g.dataset.id;
        g.classList.toggle("hidden", !showAll && all.has(id) && !vis.has(id));
        g.classList.toggle("hl", hl.has(id));
      });
      const st = d.steps[cur];
      el.querySelector(".step-no").textContent = showAll ? "All" : `${cur + 1}/${d.steps.length}`;
      el.querySelector(".st").textContent = showAll ? d.title : st.t;
      el.querySelector(".sc").innerHTML = showAll ? "Every step is shown at once. Press Back or Next to walk through it again." : st.c;
      el.querySelectorAll(".dots i").forEach((x, k) => x.classList.toggle("on", k <= cur));
      if (cur === d.steps.length - 1 || showAll) onComplete && onComplete();
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a="play"]').textContent = "▶ Play"; }
    el.querySelector(".diagram-controls").addEventListener("click", (e) => {
      const a = e.target.dataset.a, di = e.target.dataset.i;
      if (di !== undefined) { stop(); return show(+di); }
      if (a === "prev") { stop(); show(cur - 1); }
      if (a === "next") { stop(); show(cur + 1); }
      if (a === "all") { stop(); show(d.steps.length - 1, true); }
      if (a === "play") {
        if (timer) return stop();
        if (cur === d.steps.length - 1) show(0);
        e.target.textContent = "⏸ Pause";
        timer = setInterval(() => {
          if (!document.body.contains(el)) return clearInterval(timer);
          if (cur >= d.steps.length - 1) return stop();
          show(cur + 1);
        }, 5500);
      }
    });
    show(0);
  };
})();
