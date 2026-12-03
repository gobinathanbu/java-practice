/* Level 5: architecture & internals */
ACE.modules.push(
{ id: "microservices", short: "Microservices", title: "Microservices: Gateway, HTTP Clients & Circuit Breakers", icon: "🕸️", domains: [5], diagram: "micro",
  summary: "When to split an app, how the parts talk, and how to survive failures.",
  analogy: { emoji: "🏙️", text: "A <b>monolith</b> is one big shop that sells everything. <b>Microservices</b> are a street of small shops. Each can renovate alone, but now you need roads, signs and traffic rules. If you are a small team, one tidy shop is usually better." },
  lessons: [
    { t: "Start with a tidy monolith", h: `<table><tr><th>Choose</th><th>When</th></tr><tr><td><b>Modular monolith</b> (Spring Modulith can check the borders)</td><td>Small team, young product</td></tr><tr><td><b>Microservices</b></td><td>Many teams, separate releases, very different scaling</td></tr></table><p>Split by <b>business area</b> (orders, payments), not by technical layer.</p>` },
    { t: "Talking to each other", h: `<ul><li><b>RestClient</b>: the modern blocking client. <b>RestTemplate is deprecated</b> in Boot 4.2. <b>WebClient</b>: reactive.</li><li><b>@HttpExchange</b> interfaces: describe the remote API and let Spring write the client.</li><li><b>Spring Cloud Gateway</b>: one front door. <b>Service discovery</b>: find addresses (Kubernetes does this already).</li></ul>` },
    { t: "Failure and data", h: `<p><b>Circuit breaker</b> (Resilience4j): <b>closed</b> = normal, <b>open</b> = fail fast, <b>half-open</b> = test a few calls.</p><p>One transaction can't easily cover two databases. A <b>saga</b> is a chain of local transactions, with a <b>compensating</b> action when one fails, for example refund the payment. Users may see <b>eventual consistency</b>: correct after a short time.</p>` } ],
  walk: [ { title: "A client with a timeout and a fallback", kind: "spring", code: `record Stock(long bookId, int amount) { }

interface StockApi {
    @GetExchange("/stock/{id}")
    Stock find(@PathVariable long id);
}

@Configuration
class StockClientConfig {
    @Bean
    StockApi stockApi() {
        var requests = new SimpleClientHttpRequestFactory();
        requests.setConnectTimeout(Duration.ofSeconds(1));
        requests.setReadTimeout(Duration.ofSeconds(2));
        RestClient client = RestClient.builder()
            .baseUrl("http://stock-service").requestFactory(requests).build();
        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(client))
            .build().createClient(StockApi.class);
    }
}

@Service
class StockLookup {
    private final StockApi api;
    StockLookup(StockApi api) { this.api = api; }

    Stock find(long id) {
        try {
            return api.find(id);
        } catch (RestClientException ex) {
            return new Stock(id, 0);
        }
    }
}`, steps: [ ["3-6", "We only <b>describe</b> the other service's API."], ["12-14", "Never wait forever.", { connect: "1 s", read: "2 s" }], ["15-18", "Spring creates the real client from the interface."], ["29", "Use it like a normal method.", { request: "GET http://stock-service/stock/7" }], ["30-31", "The service is down, so we give a safe <b>fallback</b>. Choose it with the business: is 'zero' honest here?", { result: "Stock[7, 0]" }] ] } ],
  tips: ["<b>Monolith or microservices?</b> Start modular; split for a real reason.", "<b>What is a saga?</b> Local transactions plus compensating steps.", "<b>Shared database between services?</b> Avoid it: it ties them together."],
  lab: { title: "Draw, then call", goal: "Think in boundaries and write a client.", time: "45 min", sample: true, steps: [ { t: "On paper, split the bookshop into business areas. Which data belongs to which?" }, { t: "Create a tiny class with a <code>main</code> method in the sample project that calls the running app:", c: "var client = org.springframework.web.client.RestClient.create(\"http://localhost:8080\");\nSystem.out.println(client.get().uri(\"/api/books/1\").retrieve().body(String.class));" }, { t: "Stop the app and run it again. Read the exception, then handle it." }, { t: "Add a timeout, as in the Code Player." } ] },
  quiz: [
    { q: "A two-person team starts a new product. What is usually wise?", o: ["Modular monolith", "40 microservices", "No tests", "One class"], a: 0, e: "Less operational work, with clean borders." },
    { q: "An open circuit breaker…", o: ["Sends more calls", "Fails fast without calling", "Deletes data", "Restarts the database"], a: 1, e: "It protects both sides." },
    { q: "Payment succeeded but shipping failed. What does a saga do?", o: ["Ignores it", "Uses one global lock", "Runs a compensating action", "Deletes the service"], a: 2, e: "For example, it refunds the payment." },
    { q: "Which client should new blocking code use in Boot 4.2?", o: ["RestTemplate", "HttpURLConnection", "Feign only", "RestClient"], a: 3, e: "RestTemplate is deprecated." },
    { q: "What is the best way to split services?", o: ["By business area", "By class size", "By alphabet", "By layer"], a: 0, e: "Each service should own a business capability." },
    { q: "Eventual consistency means…", o: ["Data is never right", "Data becomes right after a short time", "Data is always locked", "Only one user"], a: 1, e: "Updates spread with a delay." } ] },

{ id: "deploy", short: "Docker & Deployment", title: "Docker, CI/CD, Kubernetes & Production Readiness", icon: "🐳", domains: [5], diagram: "deploy",
  summary: "Ship your app safely, again and again.",
  analogy: { emoji: "📦", text: "'It works on my machine' ends with <b>Docker</b>: you ship the machine too. The <b>pipeline</b> is a conveyor belt with inspectors: a box that fails one check never reaches the customer." },
  lessons: [
    { t: "Good images", h: `<ul><li>Easiest: <code>mvn spring-boot:build-image</code>, with no Dockerfile.</li><li>With a Dockerfile: use a JRE image, run as a <b>non-root</b> user, and extract the jar into <b>layers</b> so rebuilds are quick.</li><li>In Boot 4.1 the old <code>layertools</code> mode was removed. Use <code>-Djarmode=tools</code>.</li></ul>` },
    { t: "Config, health and shutdown", h: `<ul><li>Build <b>once</b>, and change only environment settings.</li><li>Probes: <code>/actuator/health/liveness</code> and <code>/actuator/health/readiness</code>.</li><li>Graceful shutdown lets running requests finish.</li><li>Memory: set container limits and use <code>-XX:MaxRAMPercentage=75</code>.</li></ul>` },
    { t: "Releasing, and faster startup", h: `<p><b>Rolling</b>: replace copies one by one. <b>Blue/green</b>: switch all traffic. <b>Canary</b>: try with a few users.</p><div class="warn">During a rolling release, old and new code use the <b>same database</b>. Add a column first, use it later, and remove the old one last.</div><p><b>GraalVM native image</b>: starts in milliseconds with less memory, but builds slowly and limits reflection. A service such as Cloud Run is one good place to run it.</p>` } ],
  walk: [ { title: "A layered Dockerfile", kind: "docker", code: `FROM eclipse-temurin:25-jre AS builder
WORKDIR /build
COPY target/*.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination extracted

FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system spring
COPY --from=builder /build/extracted/dependencies/ ./
COPY --from=builder /build/extracted/spring-boot-loader/ ./
COPY --from=builder /build/extracted/snapshot-dependencies/ ./
COPY --from=builder /build/extracted/application/ ./
USER spring
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]`, steps: [ ["1-3", "Stage 1 is a temporary work room."], ["4", "Split the jar into layers.", { layers: "dependencies, application, …" }], ["6-8", "Stage 2 is the final image, with a normal user."], ["9-12", "Libraries rarely change, so they come <b>first</b> and stay in Docker's cache. Your code comes last.", { rebuild: "only the small layer changes" }], ["13", "Not root. A break-in does less harm."], ["14", "Start, using at most 75% of the container's memory for the heap."] ] } ],
  tips: ["<b>Why layers?</b> Faster builds and smaller downloads.", "<b>Fat jar vs war?</b> The jar includes the web server; a war goes into an external one.", "Never put secrets into an image: anyone with the image can read them."],
  lab: { title: "Put the bookshop in a container", goal: "Build and run an image.", time: "45 min", sample: true, steps: [ { t: "Start Docker Desktop. Build the jar:", c: "mvn clean package" }, { t: "Save the Code Player Dockerfile as <b>Dockerfile</b> in the project folder and build:", c: "docker build -t bookshop ." }, { t: "Run it with a password from outside:", c: "docker run --rm -p 8080:8080 -e ADMIN_PASSWORD=choose-your-own bookshop" }, { t: "Test it:", c: "curl localhost:8080/actuator/health" }, { t: "Change one Java line, rebuild, and see how many steps say CACHED." } ] },
  quiz: [
    { q: "Why copy dependencies before application code in Docker?", o: ["Better cache reuse", "Java needs it", "Security only", "Smaller source"], a: 0, e: "Layers that don't change are reused." },
    { q: "Which probe decides whether to send traffic?", o: ["Liveness", "Readiness", "Startup log", "Metrics"], a: 1, e: "Not ready means no traffic, but no restart." },
    { q: "You send 5% of users to the new version. What is this called?", o: ["Big bang", "Rollback", "Canary", "Blue/green"], a: 2, e: "A canary limits the damage." },
    { q: "How do you rename a column safely with rolling releases?", o: ["Rename at once", "Drop the table", "Stop all users", "Add new, copy, switch, then remove old"], a: 3, e: "Old and new code must both work." },
    { q: "What is a main benefit of a native image?", o: ["Very fast startup", "Faster builds", "More reflection", "No testing"], a: 0, e: "It suits scale-to-zero platforms." },
    { q: "Where should secrets come from in production?", o: ["The image", "A secret manager at run time", "Git", "README"], a: 1, e: "Keep them outside the image." } ] },

{ id: "internals", short: "Spring Internals", title: "Expert: AOP, Proxies & Your Own Auto-configuration", icon: "🧙", domains: [5], diagram: "internals",
  summary: "Understand the magic so you can fix it when it breaks.",
  analogy: { emoji: "🎭", text: "A <b>proxy</b> is a personal assistant. Everyone talks to the assistant, who writes down the time, checks permission, and then passes the message to you. If you talk to <b>yourself</b>, the assistant isn't involved: that is the self-invocation trap." },
  lessons: [
    { t: "AOP words", h: `<table><tr><th>Word</th><th>Meaning</th></tr><tr><td>Aspect</td><td>The class with the extra work</td></tr><tr><td>Advice</td><td>The extra work: before, after, around</td></tr><tr><td>Pointcut</td><td>Which methods it applies to</td></tr></table><p>Spring makes proxies in two ways: <b>JDK proxy</b> (through an interface) or <b>CGLIB</b> (a subclass; Boot's default for most features). So <b>final</b> classes, final methods and private methods can't be advised by CGLIB. In Boot 4 the starter is <b>spring-boot-starter-aspectj</b>.</p>` },
    { t: "Build your own starter", h: `<ol><li>Write a class with <b>@AutoConfiguration</b>.</li><li>Guard beans with <b>@ConditionalOnMissingBean</b>, <b>@ConditionalOnClass</b> or <b>@ConditionalOnProperty</b>.</li><li>List the class in <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code>.</li><li>Test it with <b>ApplicationContextRunner</b>.</li></ol>` },
    { t: "Finding problems like an expert", h: `<table><tr><th>Symptom</th><th>First look</th></tr><tr><td>Slow requests</td><td>Trace, SQL log, connection pool</td></tr><tr><td>App frozen</td><td>Thread dump (<code>jstack</code>)</td></tr><tr><td>Memory grows</td><td>Heap dump, unlimited caches</td></tr><tr><td>CPU high</td><td>Java Flight Recorder</td></tr><tr><td>Bean missing</td><td><code>--debug</code> report, package scan</td></tr></table><p>Read the <b>last "Caused by"</b> in a stack trace first. The bean life cycle hooks experts know: <b>BeanFactoryPostProcessor</b> changes definitions, <b>BeanPostProcessor</b> changes objects (this is where proxies are made).</p>` } ],
  walk: [ { title: "Your own @Timed-like annotation", kind: "spring", code: `@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Stopwatch { }

@Aspect
@Component
class StopwatchAspect {

    @Around("@annotation(Stopwatch)")
    Object measure(ProceedingJoinPoint call) throws Throwable {
        long start = System.nanoTime();
        try {
            return call.proceed();
        } finally {
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println(call.getSignature().getName() + " took " + ms + " ms");
        }
    }
}

@Service
class SlowService {
    @Stopwatch
    public String work() { return "done"; }
}`, steps: [ ["1-3", "Create an annotation that still exists at run time."], ["5-9", "The <b>aspect</b> applies around every method marked @Stopwatch."], ["23-24", "Someone calls work(). They really call the proxy.", { caller: "→ proxy" }], ["11", "The proxy runs the advice first.", { start: "now" }], ["13", "<b>proceed()</b> runs the real method.", { result: "done" }], ["14-16", "finally always runs, even after an error.", { screen: "work took 0 ms" }] ] },
    { title: "A tiny auto-configuration", kind: "spring", code: `interface Clockwork {
    String tick();
}

@AutoConfiguration
@ConditionalOnProperty(name = "clockwork.enabled", matchIfMissing = true)
class ClockworkAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    Clockwork clockwork() {
        return () -> "tick";
    }
}`, steps: [ ["5", "A configuration class that Boot loads from the imports file, not from scanning."], ["6", "Users can switch it off with a property.", { "clockwork.enabled": "true if missing" }], ["9-13", "Create a default, but only if the user has none.", { "user has own bean": "default skipped", "user has none": "default created" }] ] } ],
  tips: ["<b>BeanFactory vs ApplicationContext?</b> Basic container vs the full one with events, resources and more.", "<b>JDK proxy vs CGLIB?</b> Interface based vs subclass.", "<b>How do you debug auto-configuration?</b> The --debug report or /actuator/conditions."],
  lab: { title: "Write an aspect", goal: "Build the magic yourself.", time: "60 min", sample: true, steps: [ { t: "Add <code>spring-boot-starter-aspectj</code> to pom.xml (no version needed)." }, { t: "Create the three classes from the Code Player and put <code>@Stopwatch</code> on <code>BookService.search</code>. Start and call the API." }, { t: "Call a @Stopwatch method from another method of the same class. No time is printed: that is self-invocation." }, { t: "Take a thread dump of the running app. Find its id with jps:", c: "jps -l" }, { t: "Then (replace PID):", c: "jstack PID | head -40" } ] },
  quiz: [
    { q: "Why can't CGLIB advise a final method?", o: ["It can't be overridden in a subclass", "It is too fast", "It has no name", "It is static"], a: 0, e: "CGLIB proxies are subclasses." },
    { q: "Which annotation lets a user's bean replace your default?", o: ["@Primary", "@ConditionalOnMissingBean", "@Lazy", "@Order"], a: 1, e: "The default is created only if none exists." },
    { q: "Where does Boot find auto-configuration classes?", o: ["web.xml", "pom.xml", "AutoConfiguration.imports files", "The main method"], a: 2, e: "Each library lists its classes there." },
    { q: "What does proceed() do in around advice?", o: ["Ends the app", "Starts Spring", "Skips the method", "Calls the real method"], a: 3, e: "Without it, the method never runs." },
    { q: "The app is frozen and doesn't answer. What do you collect first?", o: ["Thread dump", "New logo", "Javadoc", "Git history"], a: 0, e: "It shows what each thread is waiting for." },
    { q: "Which hook can wrap beans in proxies?", o: ["CommandLineRunner", "BeanPostProcessor", "@Value", "ServletContext"], a: 1, e: "It can replace a bean after creation." } ] }
);
