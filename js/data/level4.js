/* Level 4: production skills */
ACE.modules.push(
{ id: "observability", short: "Logs, Metrics & Health", title: "Observability: Actuator, Logs, Metrics & Traces", icon: "📈", domains: [4], diagram: "obs",
  summary: "Know what your app is doing when users are on it.",
  analogy: { emoji: "🏥", text: "<b>Health</b> is asking 'are you alive?'. <b>Metrics</b> are pulse and temperature. <b>Logs</b> are the patient's diary. <b>Traces</b> follow one drop of blood through the whole body." },
  lessons: [
    { t: "Actuator", h: `<p>Useful endpoints: <code>/health</code>, <code>/info</code>, <code>/metrics</code>, <code>/loggers</code>, <code>/threaddump</code>, <code>/conditions</code>.</p><div class="warn">Expose only what you need, and protect it. <code>/env</code> and <code>/heapdump</code> can reveal sensitive data.</div>` },
    { t: "Good logs", h: `<ul><li>Use SLF4J with placeholders: <code>log.info("Sold book {}", id)</code>.</li><li><b>ERROR</b>: someone must act. <b>WARN</b>: odd but working. <b>INFO</b>: business events. <b>DEBUG</b>: details.</li><li>Pass the exception as the last argument to keep the stack trace.</li><li>Use structured (JSON) logs in production: <code>logging.structured.format.console=ecs</code>.</li></ul>` },
    { t: "Four golden signals", h: `<p><b>Latency, traffic, errors, saturation.</b> Look at percentiles: p99 = 2s means 1 in 100 requests takes 2 seconds or more. Averages hide slow users.</p><p><b>Micrometer</b> collects metrics, and Micrometer Tracing or OpenTelemetry carries the trace id between services. Don't use user ids as metric tags: too many values make metrics expensive.</p>` } ],
  walk: [ { title: "A counter and a timer", kind: "spring", code: `@Service
class CheckoutService {
    private static final Logger log = LoggerFactory.getLogger(CheckoutService.class);
    private final Counter orders;
    private final Timer timer;

    CheckoutService(MeterRegistry registry) {
        this.orders = registry.counter("shop.orders", "type", "online");
        this.timer = registry.timer("shop.checkout.time");
    }

    void checkout(long orderId) {
        timer.record(() -> {
            orders.increment();
            log.info("Checkout finished for order {}", orderId);
        });
    }
}`, steps: [ ["3", "One logger for each class."], ["7-9", "Spring injects the <b>MeterRegistry</b>. We create a counter and a timer.", { "shop.orders": 0 }], ["13", "The timer measures everything inside.", { timer: "running" }], ["14", "Count one order.", { "shop.orders": 1 }], ["15", "A clear log line with the id.", { log: "INFO Checkout finished for order 42" }], ["9", "See it at /actuator/metrics/shop.orders.", { "shop.checkout.time": "count=1" }] ] } ],
  tips: ["<b>Liveness vs readiness?</b> Restart me? vs Send me traffic?", "<b>Logs vs metrics vs traces?</b> Events, numbers, and the path of one request.", "Don't make liveness depend on the database: one database problem would restart every app."],
  lab: { title: "Look inside the running app", goal: "Use Actuator.", time: "25 min", sample: true, steps: [ { t: "Start the app and check health:", c: "curl -s localhost:8080/actuator/health" }, { t: "List metrics (needs sign-in):", c: "curl -s -u admin:learn-only localhost:8080/actuator/metrics" }, { t: "Call the API a few times, then read the request timer:", c: "curl -s localhost:8080/api/books; curl -s -u admin:learn-only localhost:8080/actuator/metrics/http.server.requests" }, { t: "Add CheckoutService from the Code Player, call it from a controller, and find <b>shop.orders</b>." } ] },
  quiz: [
    { q: "Which Actuator endpoint can reveal secrets and must be protected?", o: ["/heapdump", "/health without details", "/info", "None"], a: 0, e: "A heap dump contains memory, including secrets." },
    { q: "p95 latency is 800 ms. What does it mean?", o: ["The average is 800 ms", "95% of requests take 800 ms or less", "95 requests failed", "5% are faster"], a: 1, e: "Percentiles show the spread." },
    { q: "What follows one request across services?", o: ["A counter", "A log level", "A trace", "A profile"], a: 2, e: "The trace id links the work." },
    { q: "Which is a poor metric tag?", o: ["HTTP method", "Status code", "Region", "User id"], a: 3, e: "It has too many different values." },
    { q: "Which log call is best?", o: ["log.error(\"Failed for {}\", id, ex)", "System.out.println(ex)", "log.info(password)", "ex.printStackTrace()"], a: 0, e: "It has context and the stack trace." },
    { q: "Should liveness fail when the shared database is down?", o: ["Yes, always", "Usually no", "Only on Monday", "It must check all services"], a: 1, e: "Restarting your app will not fix the database." } ] },

{ id: "performance", short: "Cache, Async & Resilience", title: "Performance: Caching, Async, Virtual Threads & Retries", icon: "⚡", domains: [4], diagram: "perf",
  summary: "Make it fast, and keep it working when others fail.",
  analogy: { emoji: "📌", text: "A <b>cache</b> is a sticky note with an answer you need often. If the answer changes, throw the note away (<b>evict</b>). A <b>retry</b> is calling a busy number again after waiting. If everybody redials at once, the line never gets free, so wait longer each time." },
  lessons: [
    { t: "Caching", h: `<ul><li><code>@Cacheable</code> read and keep, <code>@CacheEvict</code> remove, <code>@CachePut</code> update.</li><li>The default cache lives in one app's memory with no limit. For real use, choose <b>Caffeine</b> (local, with limits) or <b>Redis</b> (shared).</li><li>Always set a size limit and a lifetime. Cache things that are read often and change rarely.</li></ul>` },
    { t: "Async and virtual threads", h: `<p><b>@Async</b> runs a method on another thread (enable with @EnableAsync). <b>@Scheduled</b> runs it at set times. With several app copies, a schedule runs in <b>every</b> copy unless you add a lock.</p><p><b>Virtual threads</b> (Java 21+): set <code>spring.threads.virtual.enabled=true</code>. Good for waiting, not for heavy calculation. The database pool is still a limit.</p>` },
    { t: "Resilience is built in now", h: `<p>Spring Framework 7 has <b>@Retryable</b> and <b>@ConcurrencyLimit</b>; switch on with <b>@EnableResilientMethods</b>. Older tutorials use the separate Spring Retry library.</p><ul><li><b>Timeout</b> first, always.</li><li><b>Retry</b> only temporary errors and safe-to-repeat work.</li><li><b>Backoff with jitter</b>: wait longer, with some randomness.</li></ul>` } ],
  walk: [ { title: "Retry with backoff", kind: "spring", code: `@Component
class WeatherClient {
    private int calls = 0;

    @Retryable(includes = IllegalStateException.class, maxRetries = 3, delay = 100, multiplier = 2)
    public String today() {
        calls++;
        if (calls < 3) {
            throw new IllegalStateException("busy");
        }
        return "sunny";
    }

    @ConcurrencyLimit(5)
    public String heavyReport() {
        return "report";
    }
}`, steps: [ ["5-6", "The proxy is ready to retry up to 3 times after the first call."], ["7-9", "First call fails.", { calls: 1, wait: "100 ms" }], ["7-9", "Second call fails. The wait doubles.", { calls: 2, wait: "200 ms" }], ["7,11", "Third call works. The caller never saw an error.", { calls: 3, result: "sunny" }], ["14-15", "At most 5 callers at once. The others wait."] ] } ],
  tips: ["<b>When not to retry?</b> Bad input (4xx), or work that isn't idempotent, such as charging a card without an idempotency key.", "<b>Why did @Async or @Cacheable do nothing?</b> Self-invocation again, or the @Enable... annotation is missing.", "Measure before you optimise."],
  lab: { title: "See the cache work", goal: "Compare a cache miss with a hit.", time: "30 min", sample: true, steps: [ { t: "Start the app and call the same book twice:", c: "curl -s localhost:8080/api/books/1; echo; curl -s localhost:8080/api/books/1" }, { t: "Look at the SQL in the log: only the <b>first</b> call asked the database." }, { t: "Sell one, then read again. The stock is right because of @CacheEvict:", c: "curl -s -u admin:learn-only -X POST localhost:8080/api/books/1/sales; echo; curl -s localhost:8080/api/books/1" }, { t: "Remove @CacheEvict and repeat. You get <b>old data</b>. Put it back." }, { t: "Run the retry test:", c: "mvn test -Dtest=BookshopApplicationTest#retriesUntilItWorks" } ] },
  quiz: [
    { q: "Data changes but readers see the old value. What was forgotten?", o: ["@CacheEvict", "@Entity", "@GetMapping", "@Primary"], a: 0, e: "Remove or update the cached value on change." },
    { q: "Virtual threads help most when…", o: ["Calculating prime numbers", "Many requests wait for I/O", "Memory is full", "There is one user"], a: 1, e: "Waiting becomes cheap." },
    { q: "Which failure should you NOT retry?", o: ["Timeout on a GET", "503 Service Unavailable", "400 Bad Request", "Connection reset on a GET"], a: 2, e: "The same bad request fails again." },
    { q: "Three copies of an app each send the daily email. Why?", o: ["Cache is full", "Wrong time zone", "Too many beans", "@Scheduled runs in every copy"], a: 3, e: "Use a distributed lock or an external scheduler." },
    { q: "What should every remote call have?", o: ["A timeout", "A cache", "A transaction", "A profile"], a: 0, e: "Otherwise threads can wait for a very long time." },
    { q: "Several app copies must share cached data. Which fits?", o: ["HashMap", "Redis", "Local variable", "@PostConstruct"], a: 1, e: "Redis is a shared cache." } ] },

{ id: "messaging", short: "Events & Kafka", title: "Messaging: Spring Events, Kafka & RabbitMQ", icon: "📨", domains: [4], diagram: "msg",
  summary: "Let services work together without waiting for each other.",
  analogy: { emoji: "📮", text: "A phone call needs both people at the same time (<b>HTTP</b>). A letter waits in the post box until the reader is ready (<b>messaging</b>). Sometimes the post office delivers the same letter twice, so write a number on it and check." },
  lessons: [
    { t: "Inside one app: Spring events", h: `<p>Publish with <b>ApplicationEventPublisher</b>, listen with <b>@EventListener</b>. Use <b>@TransactionalEventListener</b> to run only after a commit. Normal listeners run in the same thread. If the app crashes, such events are lost.</p>` },
    { t: "Kafka or RabbitMQ?", h: `<table><tr><th></th><th>Kafka</th><th>RabbitMQ</th></tr><tr><td>Idea</td><td>A log you can read again</td><td>A smart queue</td></tr><tr><td>Good for</td><td>Streams, huge volume, replay</td><td>Tasks, flexible routing</td></tr><tr><td>After reading</td><td>Message stays until its retention ends</td><td>Normally removed</td></tr></table><p>In Boot 4.2 use <b>spring-boot-starter-rabbitmq</b> for classic RabbitMQ. The starter-amqp name now means generic AMQP 1.0.</p>` },
    { t: "The outbox pattern", h: `<p><b>Problem:</b> you save an order, then the app crashes before sending the message.</p><ol><li>In <b>one transaction</b>, save the order and a row in an <b>outbox</b> table.</li><li>A separate job reads the outbox and sends the messages.</li><li>It marks them as sent. Duplicates are possible, so consumers must be idempotent.</li></ol>` } ],
  walk: [ { title: "Kafka producer and consumer", kind: "spring", code: `record OrderPlaced(String id, int amount) { }

@Service
class OrderPublisher {
    private final KafkaTemplate<String, OrderPlaced> kafka;

    OrderPublisher(KafkaTemplate<String, OrderPlaced> kafka) { this.kafka = kafka; }

    void publish(OrderPlaced event) {
        kafka.send("orders", event.id(), event);
    }
}

@Component
class EmailListener {
    private final Set<String> handled = ConcurrentHashMap.newKeySet();

    @KafkaListener(topics = "orders", groupId = "email")
    void on(OrderPlaced event) {
        if (!handled.add(event.id())) {
            return;
        }
        System.out.println("Email for order " + event.id());
    }
}`, steps: [ ["1", "The event says what <b>happened</b>, in the past tense."], ["9-10", "Send to the topic. The <b>key</b> is the order id, so all events of one order stay in order.", { topic: "orders", key: "A1" }], ["18-19", "The listener in group <b>email</b> receives it.", { event: "OrderPlaced[A1, 500]" }], ["20,23", "The id is new, so send the email.", { handled: "A1", screen: "Email for order A1" }], ["20-22", "The same message comes again. We skip it: <b>idempotent</b>. In real apps, keep the ids in a database, not in memory.", { screen: "(nothing)" }] ] } ],
  tips: ["<b>How is order kept in Kafka?</b> Only within a partition; the same key gives the same partition.", "<b>At-least-once?</b> No loss, but duplicates can happen.", "More consumers than partitions in one group means some sit idle."],
  lab: { title: "Events inside the app", goal: "See decoupling without installing Kafka.", time: "30 min", sample: true, steps: [ { t: "Open <b>BookService.sell</b> and <b>SaleListener</b>. Find who publishes and who listens." }, { t: "Start the app, sell a book, and find the log line <i>Sold 1 of book 1</i>:", c: "curl -s -u admin:learn-only -X POST localhost:8080/api/books/1/sales" }, { t: "Add a second listener that prints <i>Reorder!</i> when quantity is above 2. Notice that BookService didn't change." }, { t: "Optional, with Docker: add <code>spring-boot-starter-kafka</code> from start.spring.io and try the Code Player example." } ] },
  quiz: [
    { q: "Kafka guarantees order within…", o: ["A partition", "The whole cluster", "All topics", "A consumer group"], a: 0, e: "Use a key to choose the partition." },
    { q: "A message may be delivered twice. What should the consumer be?", o: ["Faster", "Idempotent", "Larger", "Stateless only"], a: 1, e: "Handling it twice must be harmless." },
    { q: "Which pattern avoids losing a message after saving to the database?", o: ["Singleton", "Builder", "Outbox", "Facade"], a: 2, e: "Data and message are saved in one transaction." },
    { q: "A topic has 4 partitions and one group has 6 consumers. How many are idle?", o: ["0", "4", "6", "2"], a: 3, e: "Each partition goes to at most one consumer in a group." },
    { q: "Where do messages go that keep failing?", o: ["Dead-letter topic or queue", "Cache", "Profile", "Gateway"], a: 0, e: "Keep them for inspection." },
    { q: "Which listener waits for a successful commit?", o: ["@EventListener", "@TransactionalEventListener", "@Scheduled", "@PostConstruct"], a: 1, e: "AFTER_COMMIT is its default phase." } ] }
);
