/* Level 2: Spring Boot core */
ACE.modules.push(
{ id: "spring-core", short: "Spring Core: Beans & DI", title: "Spring Core: Beans, Dependency Injection & the Container", icon: "🫘", domains: [2], diagram: "ioc",
  summary: "The one idea behind everything in Spring.",
  analogy: { emoji: "🎬", text: "In a film, the <b>director</b> chooses the actors and gives each one what they need. Actors don't hire each other. Spring is the director, your objects are the actors (<b>beans</b>), and handing them what they need is <b>dependency injection</b>." },
  lessons: [
    { t: "IoC, DI and beans", h: `<ul><li><b>Bean</b>: an object that Spring creates and manages.</li><li><b>Inversion of Control</b>: Spring, not you, creates and connects objects.</li><li><b>Dependency Injection</b>: needed objects are passed in.</li></ul><p>Use <b>constructor injection</b>. Fields can be final, nothing is missing, and tests are simple. With one constructor, <code>@Autowired</code> is not needed.</p>` },
    { t: "Two ways to make a bean", h: `<table><tr><th>Way</th><th>Use for</th></tr><tr><td><code>@Component</code>, <code>@Service</code>, <code>@Repository</code>, <code>@Controller</code> on a class</td><td>Your own classes</td></tr><tr><td><code>@Bean</code> method inside <code>@Configuration</code></td><td>Classes from libraries, or beans that need special setup</td></tr></table><p>Two beans of the same type? Use <b>@Primary</b> for the default or <b>@Qualifier</b> to choose one.</p>` },
    { t: "Scopes and life cycle", h: `<ul><li><b>singleton</b> (default): one per container, shared by all requests. <b>Never keep one user's data in its fields.</b></li><li><b>prototype</b>: a new one each time it is asked for. <b>request</b>: one per web request.</li><li>Life: create → inject → <code>@PostConstruct</code> → in use → <code>@PreDestroy</code>.</li></ul><div class="warn">A needs B and B needs A? That is a <b>circular dependency</b>. Move the shared part into a third class.</div>` } ],
  walk: [ { title: "Spring connects two beans", kind: "spring", code: `interface Greeter {
    String greet(String name);
}

@Component
class FriendlyGreeter implements Greeter {
    public String greet(String name) { return "Hello " + name; }
}

@Service
class WelcomeService {
    private final Greeter greeter;

    WelcomeService(Greeter greeter) {
        this.greeter = greeter;
    }

    String welcome(String name) {
        return greeter.greet(name) + "!";
    }
}`, steps: [ ["5-6", "Spring scans and finds @Component. It creates <b>one</b> object.", { container: "friendlyGreeter" }], ["10-14", "It finds WelcomeService. Its constructor needs a Greeter."], ["14-16", "Spring looks for a Greeter bean and passes it in.", { container: "friendlyGreeter, welcomeService", "welcomeService.greeter": "friendlyGreeter" }], ["18-20", "You just use it. There was no <b>new</b> anywhere.", { 'welcome("Asha")': "Hello Asha!" }] ] } ],
  tips: ["<b>@Component vs @Bean?</b> @Component marks a class; @Bean marks a method that returns an object.", "<b>Why constructor injection?</b> Required dependencies, final fields, easy tests.", "<b>Are singleton beans thread-safe?</b> Not automatically. Keep them stateless."],
  lab: { title: "See beans being created", goal: "Watch the container work.", time: "35 min", sample: true, steps: [ { t: "Create <b>WelcomeService.java</b> next to BookService.java, using the Code Player code. Add <code>package com.example.bookshop;</code> and import <code>org.springframework.stereotype.*</code>." }, { t: "Add <code>System.out.println(\"created!\")</code> to the constructor and start the app. It prints once:", c: "mvn spring-boot:run" }, { t: "Add a second class that implements Greeter with @Component. Start again and read the error: <i>expected single matching bean but found 2</i>." }, { t: "Fix it with <code>@Primary</code> on one of them." } ] },
  quiz: [
    { q: "What is a bean?", o: ["An object managed by Spring", "Any Java class", "A JSON file", "A database row"], a: 0, e: "Beans live in the ApplicationContext." },
    { q: "Which injection style is recommended?", o: ["Field", "Constructor", "Static", "Global variable"], a: 1, e: "Constructor injection makes dependencies clear and final." },
    { q: "What is the default bean scope?", o: ["prototype", "request", "singleton", "session"], a: 2, e: "One instance per container." },
    { q: "Two beans match one parameter. What can pick one?", o: ["@Override", "@Value", "@Test", "@Qualifier"], a: 3, e: "@Qualifier selects by name; @Primary sets a default." },
    { q: "You need a bean from a library class you can't edit. What do you use?", o: ["A @Bean method", "@Component on it", "@Entity", "@Autowired"], a: 0, e: "A @Bean method returns the configured object." },
    { q: "A @Service keeps currentUser in a field. What is the risk?", o: ["Slow startup", "Users see each other's data", "It will not compile", "None"], a: 1, e: "The singleton is shared by all requests." } ] },

{ id: "boot-basics", short: "Boot: Startup & Config", title: "Spring Boot: Starters, Auto-configuration, Settings & Profiles", icon: "🚀", domains: [2], diagram: "boot",
  summary: "Why Spring Boot needs so little setup, and how to control it.",
  analogy: { emoji: "🏠", text: "Plain Spring is an empty house: you install everything. <b>Spring Boot</b> is a furnished house: lights, kitchen and bed are ready. Bring your own sofa, and the old one is taken away (<b>your bean replaces the default</b>)." },
  lessons: [
    { t: "@SpringBootApplication is three things", h: `<ul><li><b>@SpringBootConfiguration</b>: this class can define beans.</li><li><b>@EnableAutoConfiguration</b>: set up defaults from what is on the classpath.</li><li><b>@ComponentScan</b>: find beans in this package and below.</li></ul><div class="warn">Put the main class in the <b>top package</b>. Classes outside it are not found, which is a very common beginner problem.</div>` },
    { t: "Settings from outside", h: `<p>Strongest first (simplified): command line → environment variables → <code>application-prod.yml</code> → <code>application.yml</code> → defaults in code.</p><p>The property <code>shop.max-items</code> becomes the environment variable <code>SHOP_MAXITEMS</code>. Keep secrets in environment variables or a secret manager, never in Git.</p>` },
    { t: "Profiles and typed settings", h: `<p>A <b>profile</b> is a named set of settings: dev, test, prod. Switch it on with <code>--spring.profiles.active=prod</code>.</p><p><b>@ConfigurationProperties</b> groups settings in one typed record and can be validated. It is better than many <code>@Value</code> fields.</p>` } ],
  walk: [ { title: "Typed settings", kind: "spring", code: `// application.yml has:  shop.name: Spring Books   and  shop.max-items: 5
@ConfigurationProperties("shop")
record ShopSettings(String name, @DefaultValue("3") int maxItems) { }

@Configuration
@EnableConfigurationProperties(ShopSettings.class)
class ShopConfig {

    @Bean
    CommandLineRunner showSettings(ShopSettings settings) {
        return args -> System.out.println(settings.name() + " allows " + settings.maxItems());
    }
}`, steps: [ ["1", "The settings live in a file, not in code.", { "shop.name": "Spring Books", "shop.max-items": "5" }], ["2-3", "The record collects everything that starts with <b>shop</b>. <code>max-items</code> matches <code>maxItems</code>.", { settings: "ShopSettings[Spring Books, 5]" }], ["3", "If the setting is missing, 3 is used."], ["5-7", "This registers the record as a bean."], ["9-12", "A <b>CommandLineRunner</b> runs once after startup.", { screen: "Spring Books allows 5" }] ] } ],
  tips: ["<b>How does auto-configuration work?</b> Conditions check classes, beans and properties, then create defaults.", "<b>How do you see what it did?</b> Start with <code>--debug</code>.", "<b>@Value vs @ConfigurationProperties?</b> One value vs a typed, validated group."],
  lab: { title: "Control the app from outside", goal: "Change behaviour without changing code.", time: "35 min", sample: true, steps: [ { t: "Start on another port:", c: "mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=9090" }, { t: "Do the same with an environment variable:", c: "SERVER_PORT=9091 mvn spring-boot:run" }, { t: "Create <code>application-dev.yml</code> with <code>server.port: 8085</code> and start with the profile:", c: "mvn spring-boot:run -Dspring-boot.run.profiles=dev" }, { t: "See the auto-configuration report:", c: "mvn spring-boot:run -Dspring-boot.run.arguments=--debug" } ] },
  quiz: [
    { q: "What does a starter give you?", o: ["A matching set of libraries", "A finished website", "A faster JVM", "A database server"], a: 0, e: "Starters group dependencies that work together." },
    { q: "Your @Service is not found at startup. What is a likely cause?", o: ["It is public", "It is outside the main class's package", "It has a constructor", "It is too small"], a: 1, e: "Component scanning starts at the main class's package." },
    { q: "Which normally wins for the same property?", o: ["application.yml", "A default in code", "A command-line argument", "All are combined"], a: 2, e: "Command-line arguments have high priority." },
    { q: "Where should a production database password be?", o: ["Git", "application.yml", "A comment", "A secret manager or environment variable"], a: 3, e: "Keep secrets outside code and version control." },
    { q: "You define your own JsonMapper bean. What does Boot normally do?", o: ["Its default steps back", "It fails", "It ignores yours", "It creates a second app"], a: 0, e: "Many defaults use @ConditionalOnMissingBean." },
    { q: "Which flag prints the conditions report?", o: ["--verbose", "--debug", "--report", "--info"], a: 1, e: "--debug prints matched and unmatched auto-configuration." } ] },

{ id: "rest", short: "REST APIs", title: "Build REST APIs: Controllers, DTOs & Layers", icon: "🌍", domains: [2], diagram: "rest",
  summary: "Create clean endpoints and understand the whole journey of a request.",
  analogy: { emoji: "🍜", text: "The <b>DispatcherServlet</b> is the receptionist who sends you to the right table. The <b>controller</b> is the waiter who takes the order. The <b>service</b> is the chef who knows the recipes. The <b>repository</b> is the store keeper who fetches ingredients." },
  lessons: [
    { t: "The main annotations", h: `<table><tr><th>Annotation</th><th>Reads from</th></tr><tr><td><code>@PathVariable</code></td><td>/books/<b>5</b></td></tr><tr><td><code>@RequestParam</code></td><td>/books?<b>text=java</b></td></tr><tr><td><code>@RequestBody</code></td><td>JSON body</td></tr><tr><td><code>@RequestHeader</code></td><td>HTTP header</td></tr></table><p><code>@RestController</code> = @Controller + @ResponseBody: what you return becomes the response body.</p>` },
    { t: "DTOs protect you", h: `<p>A <b>DTO</b> is a small object just for the API. Don't return JPA entities directly: you could leak private fields, cause endless loops in relations, and break clients when a table changes.</p><p>Keep the layers: controller = web, service = rules, repository = data.</p>` },
    { t: "Good API design", h: `<ul><li>Use nouns: <code>/api/books/5</code>, not <code>/getBook</code>.</li><li>Return <b>201</b> and a Location header after creating.</li><li>Use <b>pages</b> for long lists (<code>Pageable</code>).</li><li>Plan for versions, for example <code>/api/v1/books</code> or a header.</li><li>Describe the API with OpenAPI so others can use it.</li></ul>` } ],
  walk: [ { title: "A small controller", kind: "spring", code: `record Note(long id, String text) { }
record NewNote(String text) { }

@RestController
@RequestMapping("/api/notes")
class NoteController {
    private final Map<Long, Note> notes = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();

    @GetMapping("/{id}")
    ResponseEntity<Note> one(@PathVariable long id) {
        return ResponseEntity.of(Optional.ofNullable(notes.get(id)));
    }

    @PostMapping
    ResponseEntity<Note> add(@RequestBody NewNote body) {
        Note note = new Note(ids.incrementAndGet(), body.text());
        notes.put(note.id(), note);
        return ResponseEntity.created(URI.create("/api/notes/" + note.id())).body(note);
    }
}`, steps: [ ["1-2", "Two DTOs. The client sends only the text; the server chooses the id."], ["4-5", "Every address in this class starts with /api/notes."], ["7-8", "Thread-safe types, because many requests share this one controller."], ["15-16", "POST arrives. Jackson turns JSON into NewNote.", { body: 'NewNote[text=Buy milk]' }], ["17-18", "Create and store it.", { notes: "1 → Buy milk" }], ["19", "Answer with 201 and the new address.", { status: "201 Created", Location: "/api/notes/1" }], ["10-12", "GET one: found gives 200, missing gives 404.", { "GET /api/notes/1": "200", "GET /api/notes/9": "404" }] ] } ],
  tips: ["<b>@Controller vs @RestController?</b> The second writes return values straight to the body.", "<b>What is DispatcherServlet?</b> The front controller that receives every MVC request.", "<b>MVC or WebFlux?</b> MVC suits most apps. WebFlux is for reactive, streaming or very high-concurrency needs across a fully non-blocking stack."],
  lab: { title: "Create your own endpoint", goal: "Build the Notes API.", time: "45 min", sample: true, steps: [ { t: "Create <b>NoteController.java</b> with the Code Player code. Let your editor add the imports (<code>java.util.*</code>, <code>java.net.URI</code>, concurrent classes, Spring web)." }, { t: "Start the app. The sample has security, so sign in as admin:", c: "curl -i -u admin:learn-only -H 'Content-Type: application/json' -d '{\"text\":\"Buy milk\"}' localhost:8080/api/notes" }, { t: "Read it back:", c: "curl -i -u admin:learn-only localhost:8080/api/notes/1" }, { t: "Challenge: add a DELETE that returns 204." } ] },
  quiz: [
    { q: "Which annotation reads JSON from the body?", o: ["@RequestBody", "@PathVariable", "@RequestParam", "@ResponseBody"], a: 0, e: "@RequestBody converts the body into an object." },
    { q: "Where do business rules belong?", o: ["Controller", "Service", "Entity mapper", "pom.xml"], a: 1, e: "Controllers should stay thin." },
    { q: "Which URL is better REST style for deleting book 5?", o: ["GET /deleteBook?id=5", "POST /book/remove/5", "DELETE /api/books/5", "GET /api/books/5/delete"], a: 2, e: "The method is the verb; the URL names the resource." },
    { q: "Why avoid returning entities directly?", o: ["They can't become JSON", "It is illegal", "They are too small", "It can leak fields and tie the API to tables"], a: 3, e: "DTOs separate the API from storage." },
    { q: "Which component receives every Spring MVC request first?", o: ["DispatcherServlet", "JpaRepository", "BeanFactory", "Flyway"], a: 0, e: "It is the front controller." },
    { q: "A list endpoint returns 200,000 rows. What should you add?", o: ["More controllers", "Pagination", "A longer timeout only", "XML"], a: 1, e: "Return data in pages." } ] },

{ id: "errors", short: "Validation & Errors", title: "Validation and Friendly Error Handling", icon: "🛟", domains: [2], diagram: "errors",
  summary: "Refuse bad input and explain problems clearly.",
  analogy: { emoji: "🛂", text: "<b>@Valid</b> is the airport check-in desk: wrong passport, no boarding. <b>@RestControllerAdvice</b> is the help desk: whatever goes wrong anywhere, one team gives you a calm, clear answer." },
  lessons: [
    { t: "Validation rules", h: `<table><tr><th>Rule</th><th>Meaning</th></tr><tr><td>@NotNull</td><td>Must exist</td></tr><tr><td>@NotBlank</td><td>Text with at least one real character</td></tr><tr><td>@Size, @Min, @Max</td><td>Limits</td></tr><tr><td>@Positive</td><td>More than zero</td></tr><tr><td>@Email, @Pattern</td><td>Format</td></tr></table><div class="warn">Without <code>@Valid</code> on the @RequestBody parameter, these rules are <b>not checked</b>. For nested objects, add @Valid on the field too.</div>` },
    { t: "One place for errors", h: `<p><b>ProblemDetail</b> is a standard error format (RFC 9457) with type, title, status and detail.</p><p>Map each exception to the right code: not found 404, conflict 409, bad input 400. For unexpected errors, log the details and send a short 500 message.</p>` },
    { t: "A new trap in Spring Boot 4", h: `<p>Spring Boot 4 uses <b>Jackson 3</b>. If a JSON field is missing for a primitive such as <code>int stock</code>, reading the JSON fails with HttpMessageNotReadableException <b>before</b> validation runs.</p><p>Use <code>Integer</code> with <code>@NotNull</code> when you want a friendly validation message. This really happened while the sample project was being built.</p>` } ],
  walk: [ { title: "Validate, then explain", kind: "spring", code: `record SignUp(@NotBlank String name, @Email @NotBlank String email, @NotNull @Min(18) Integer age) { }

@RestController
class SignUpController {
    @PostMapping("/api/signup")
    String join(@Valid @RequestBody SignUp form) {
        return "Welcome " + form.name();
    }
}

@RestControllerAdvice
class SignUpErrors {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail invalid(MethodArgumentNotValidException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setDetail(ex.getBindingResult().getFieldErrors().stream()
            .map(e -> e.getField() + " " + e.getDefaultMessage())
            .collect(Collectors.joining(", ")));
        return problem;
    }
}`, steps: [ ["1", "The rules sit next to the data."], ["5-6", "A bad request arrives. <b>@Valid</b> checks it.", { form: "name=Sam, email=abc, age=15" }], ["6", "Two rules are broken, so join() <b>never runs</b>.", { thrown: "MethodArgumentNotValidException" }], ["11-14", "The advice catches it."], ["15-18", "It builds a readable message.", { status: 400, detail: "email must be a well-formed email address, age must be greater than or equal to 18" }] ] } ],
  tips: ["<b>@NotNull vs @NotEmpty vs @NotBlank?</b> Not null; not null or empty; not null, empty or only spaces.", "<b>@ControllerAdvice vs @RestControllerAdvice?</b> The second also writes the result to the body.", "<b>Never</b> send stack traces to clients."],
  lab: { title: "Break the API on purpose", goal: "See each kind of error.", time: "30 min", sample: true, steps: [ { t: "Start the app, then send bad input:", c: "curl -i -u admin:learn-only -H 'Content-Type: application/json' -d '{\"title\":\"\",\"price\":-1,\"stock\":1,\"author\":\"\"}' localhost:8080/api/books" }, { t: "Leave out <b>stock</b> and compare the answer:", c: "curl -i -u admin:learn-only -H 'Content-Type: application/json' -d '{\"title\":\"A\",\"price\":1,\"author\":\"B\"}' localhost:8080/api/books" }, { t: "Try to buy too many:", c: "curl -i -u admin:learn-only -X POST 'localhost:8080/api/books/1/sales?quantity=99'" }, { t: "Open <b>ApiErrors.java</b> and match each answer to its method." } ] },
  quiz: [
    { q: "Rules on a @RequestBody record are ignored. What is missing?", o: ["@Valid", "@Bean", "@Entity", "@Primary"], a: 0, e: "@Valid (or @Validated) triggers the check." },
    { q: "Which rule rejects a text of only spaces?", o: ["@NotNull", "@NotEmpty", "@NotBlank", "@Size(min=1)"], a: 2, e: "@NotBlank needs a non-space character." },
    { q: "Which code fits 'email already used'?", o: ["200", "409", "500", "301"], a: 1, e: "409 Conflict describes a clash with existing state." },
    { q: "What does @RestControllerAdvice provide?", o: ["Faster JSON", "Security", "Routing", "Shared error handling for controllers"], a: 3, e: "It applies across controllers." },
    { q: "What should a client see for an unexpected error?", o: ["A short safe message", "The stack trace", "The SQL", "The password"], a: 0, e: "Details belong in the logs." },
    { q: "In Boot 4, the JSON misses a field mapped to a primitive int. What happens by default?", o: ["It becomes null", "Reading the JSON fails", "Validation says must not be null", "The app stops"], a: 1, e: "Jackson 3 fails on null for primitives by default, as the sample project showed." } ] }
);
