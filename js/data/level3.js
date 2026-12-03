/* Level 3: data, security & testing */
ACE.modules.push(
{ id: "jpa", short: "Databases with JPA", title: "Databases: Entities, Repositories, Relations & Flyway", icon: "🗃️", domains: [3], diagram: "jpa",
  summary: "Save and load objects, and understand the SQL that runs underneath.",
  analogy: { emoji: "🗣️", text: "Java speaks <b>objects</b>, and databases speak <b>tables</b>. <b>Hibernate</b> is the translator between them. A good engineer still listens to the translation (<b>the SQL</b>), because translators can be very wordy." },
  lessons: [
    { t: "Entities and repositories", h: `<ul><li><b>@Entity</b> marks the class, <b>@Id</b> the key. JPA needs an empty constructor.</li><li>Extend <b>JpaRepository</b> and you get save, findById, findAll, deleteById and paging.</li><li>Method names become queries: <code>findByTitleContainingIgnoreCase</code>. For complex ones, use <b>@Query</b>.</li></ul><div class="warn">Always use parameters (<code>:title</code>). Joining user text into SQL opens the door to <b>SQL injection</b>.</div>` },
    { t: "Relations and the N+1 problem", h: `<p><b>@ManyToOne</b>: many books, one author. Make relations <b>LAZY</b>, and load them when needed.</p><p><b>N+1:</b> 1 query loads 100 books, then 100 more queries load each author. <b>Fix:</b> <code>@EntityGraph</code>, <code>join fetch</code>, or a query that returns only a DTO.</p><p><b>LazyInitializationException</b> means you touched a lazy relation after the session closed. Load what you need inside the service.</p>` },
    { t: "Change tables safely", h: `<p>Use <b>Flyway</b> (or Liquibase): <code>V1__create_tables.sql</code>, <code>V2__add_isbn.sql</code>. Never edit a migration that has already run; add a new one.</p><p>In production set <code>ddl-auto: validate</code>, never <code>update</code> or <code>create</code>. In Boot 4 use <b>spring-boot-starter-flyway</b>. <b>HikariCP</b> keeps a pool of open database connections. An <b>index</b> speeds up searching but slows writing a little.</p>` } ],
  walk: [ { title: "Entity and repository", kind: "spring", code: `@Entity
class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    private boolean done;

    protected Task() { }
    Task(String title) { this.title = title; }

    Long getId() { return id; }
    void finish() { done = true; }
}

interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByDoneFalse();

    @Query("select t from Task t where t.title like concat('%', :text, '%')")
    List<Task> search(@Param("text") String text);
}`, steps: [ ["1-2", "One class, one table: <b>task</b>."], ["3-5", "The database chooses the id.", { "new Task(\"Learn\").id": "null" }], ["9-10", "JPA uses the empty constructor when it loads rows."], ["16", "An interface with no body. Spring Data writes the class.", { "after save": "id = 1" }], ["17", "The method name becomes a query.", { SQL: "select … from task where not done" }], ["19-20", "Your own JPQL query with a <b>safe parameter</b>."] ] } ],
  tips: ["<b>JPA vs Hibernate vs Spring Data JPA?</b> The standard; a library that implements it; a layer that writes repositories for you.", "<b>What is N+1 and how do you fix it?</b> Expect this in most Spring interviews.", "<b>Lazy vs eager?</b> Load when needed vs load at once. @ManyToOne is eager by default, so set LAZY."],
  lab: { title: "Watch the SQL", goal: "See N+1 with your own eyes, then remove it.", time: "45 min", sample: true, steps: [ { t: "Start the app (show-sql is on) and search:", c: "curl -s 'localhost:8080/api/books'" }, { t: "Count the select statements in the app's terminal. There is <b>one</b>, with a join." }, { t: "Remove <code>@EntityGraph</code> from BookRepository, restart and call again. Now there are extra queries for authors. That is N+1." }, { t: "Put it back. Then add <code>V2__add_isbn.sql</code> with <code>alter table books add column isbn varchar(20);</code> and restart. Flyway logs the migration." } ] },
  quiz: [
    { q: "One query loads 50 orders and 50 more load customers. What is this?", o: ["Deadlock", "N+1 problem", "Dirty read", "Rollback"], a: 1, e: "1 query plus N extra ones." },
    { q: "Which can fix N+1?", o: ["@EntityGraph or join fetch", "More memory", "EAGER everywhere", "Removing the id"], a: 0, e: "They load the relation in the same query." },
    { q: "What should ddl-auto be in production with Flyway?", o: ["create", "update", "validate", "create-drop"], a: 2, e: "Flyway changes tables; Hibernate only checks them." },
    { q: "V1 already ran in production and needs a fix. What do you do?", o: ["Edit V1", "Delete the history table", "Rename V1", "Add a new migration"], a: 3, e: "Flyway checks the checksum of old migrations." },
    { q: "How do you avoid SQL injection in @Query?", o: ["Use bound parameters", "Use capital letters", "Join strings carefully", "Use EAGER"], a: 0, e: "Parameters are never treated as SQL." },
    { q: "LazyInitializationException usually means…", o: ["The table is missing", "A relation was read after the session closed", "The password is wrong", "The id is null"], a: 1, e: "Load the data while the transaction is open." } ] },

{ id: "transactions", short: "Transactions", title: "Transactions: All or Nothing", icon: "🤝", domains: [3], diagram: "tx",
  summary: "Keep data correct when something fails or two people act at once.",
  analogy: { emoji: "🏧", text: "Moving money has two steps: take from A, give to B. If the power fails after step one, money disappears. A <b>transaction</b> says: either <b>both</b> steps happen, or <b>neither</b> does." },
  lessons: [
    { t: "ACID in plain words", h: `<ul><li><b>Atomic</b>: all or nothing.</li><li><b>Consistent</b>: rules stay true.</li><li><b>Isolated</b>: others don't see half-finished work.</li><li><b>Durable</b>: saved means saved.</li></ul><p>Put <b>@Transactional</b> on service methods. Use <code>readOnly = true</code> for reading.</p>` },
    { t: "Three traps", h: `<ol><li><b>Self-invocation</b>: calling another method of the same object skips the proxy.</li><li><b>Checked exceptions</b> don't roll back by default. Use <code>rollbackFor</code>.</li><li><b>Catching the exception</b> inside the method hides it, so the transaction commits.</li></ol><div class="warn">Don't call slow remote services inside a transaction. You hold a database connection while waiting.</div>` },
    { t: "Propagation, isolation and locking", h: `<table><tr><th>Propagation</th><th>Meaning</th></tr><tr><td>REQUIRED (default)</td><td>Join the current one, or start one</td></tr><tr><td>REQUIRES_NEW</td><td>Pause the current one and start a separate one</td></tr></table><p>Two people buy the last book at once? <b>Optimistic lock</b>: add a <code>@Version</code> field, and the second save fails. <b>Pessimistic lock</b>: lock the row so others wait. Optimistic suits rare conflicts.</p>` } ],
  walk: [ { title: "Transfer with rollback", kind: "spring", code: `@Entity
class Account {
    @Id Long id;
    int balance;
    @Version Long version;
}

interface AccountRepository extends JpaRepository<Account, Long> { }

@Service
class TransferService {
    private final AccountRepository accounts;

    TransferService(AccountRepository accounts) { this.accounts = accounts; }

    @Transactional
    public void transfer(long from, long to, int amount) {
        Account a = accounts.findById(from).orElseThrow();
        Account b = accounts.findById(to).orElseThrow();
        b.balance += amount;
        a.balance -= amount;
        if (a.balance < 0) {
            throw new IllegalStateException("Not enough money");
        }
    }
}`, steps: [ ["16-17", "The proxy begins a transaction.", { transaction: "open" }], ["18-19", "Two accounts are loaded.", { "a.balance": 100, "b.balance": 50 }], ["20-21", "We move 150. Only in memory so far.", { "a.balance": -50, "b.balance": 200 }], ["22-24", "The rule is broken, so we throw.", { thrown: "IllegalStateException" }], ["16", "The proxy sees the RuntimeException and rolls back.", { "database A": 100, "database B": 50 }], ["5", "<b>@Version</b> protects against two transfers at the same moment."] ] } ],
  tips: ["<b>Why is my @Transactional ignored?</b> Self-invocation, a private method, or an object not created by Spring.", "<b>When does it roll back?</b> RuntimeException and Error by default.", "<b>Optimistic vs pessimistic?</b> Detect the conflict at save vs block others first."],
  lab: { title: "Prove the rollback", goal: "Make a sale fail and check that nothing changed.", time: "35 min", sample: true, steps: [ { t: "In <b>BookService.sell</b>, after <code>book.sell(quantity)</code> add:", c: "if (quantity == 2) throw new IllegalStateException(\"test\");" }, { t: "Restart, buy 2, then read the stock. It is unchanged:", c: "curl -s -u admin:learn-only -X POST 'localhost:8080/api/books/1/sales?quantity=2'; curl -s localhost:8080/api/books/1" }, { t: "Look at the log: the <b>SaleListener</b> printed nothing, because it runs only after a commit." }, { t: "Remove the test line." } ] },
  quiz: [
    { q: "Which exception rolls back by default?", o: ["IOException", "RuntimeException", "Any checked exception", "None"], a: 1, e: "Unchecked exceptions and errors roll back." },
    { q: "Method A calls this.b(), and only b has @Transactional. What happens?", o: ["b runs without the proxy, so no new transaction", "Two transactions start", "A compile error", "b runs twice"], a: 0, e: "Self-invocation bypasses the proxy." },
    { q: "Which field enables optimistic locking?", o: ["@Id", "@Lob", "@Version", "@Column"], a: 2, e: "The version is checked at update." },
    { q: "An audit record must be saved even if the main work rolls back. Which propagation helps?", o: ["REQUIRED", "SUPPORTS", "MANDATORY", "REQUIRES_NEW"], a: 3, e: "It uses a separate transaction. Call it through another bean." },
    { q: "Why avoid HTTP calls inside a transaction?", o: ["They hold a connection while waiting", "Spring forbids them", "They remove indexes", "They disable JSON"], a: 0, e: "A slow service can empty the connection pool." },
    { q: "You catch the RuntimeException inside the method and continue. What happens?", o: ["Always a rollback", "It normally commits", "The app stops", "The database locks"], a: 1, e: "The proxy never sees the exception." } ] },

{ id: "security", short: "Security", title: "Spring Security: Login, Roles, JWT & OAuth2", icon: "🔐", domains: [3], diagram: "security",
  summary: "Know who is calling and what they may do.",
  analogy: { emoji: "🎟️", text: "At a concert, the gate checks your ticket (<b>authentication</b>). A second guard checks if it is a VIP ticket (<b>authorization</b>). A <b>JWT</b> is a wristband with a seal: guards can check the seal without calling the office, but everyone can <b>read</b> what is written on it." },
  lessons: [
    { t: "The filter chain", h: `<p>Security is a row of filters before your controllers. Adding the starter locks everything. You then write a <b>SecurityFilterChain</b> bean.</p><ul><li>Rules are checked <b>from top to bottom; the first match wins</b>.</li><li>End with <code>anyRequest().authenticated()</code>.</li><li><code>hasRole("ADMIN")</code> looks for the authority <code>ROLE_ADMIN</code>.</li><li><b>@PreAuthorize</b> protects single methods (turn on with @EnableMethodSecurity).</li></ul>` },
    { t: "Passwords, CSRF and CORS", h: `<ul><li>Store passwords only as a <b>slow hash</b> such as bcrypt or Argon2. Never as plain text.</li><li><b>CSRF</b>: another website tricks your browser into sending your cookie. Keep protection on when you use cookies or sessions. An API that reads a token from a header can turn it off.</li><li><b>CORS</b>: which other websites' JavaScript may read your API. List exact origins.</li></ul>` },
    { t: "JWT and OAuth2", h: `<p>A JWT is <b>header.payload.signature</b>. It is signed, <b>not secret</b>. Keep it short-lived.</p><table><tr><th>Role</th><th>Example</th></tr><tr><td>Authorization server</td><td>Keycloak, Okta, Google</td></tr><tr><td>Resource server</td><td>Your Spring API</td></tr><tr><td>Client</td><td>Web or mobile app</td></tr></table><p>Don't write your own token system for real products. Use an identity provider and make your API a <b>resource server</b>.</p>` } ],
  walk: [ { title: "An API that accepts JWTs", kind: "spring", code: `@Configuration
@EnableMethodSecurity
class ApiSecurity {

    @Bean
    SecurityFilterChain chain(HttpSecurity http) throws Exception {
        return http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/public/**").permitAll()
                .requestMatchers("/admin/**").hasAuthority("SCOPE_admin")
                .anyRequest().authenticated())
            .oauth2ResourceServer(oauth -> oauth.jwt(withDefaults()))
            .csrf(csrf -> csrf.disable())
            .build();
    }
}

@Service
class ReportService {
    @PreAuthorize("hasAuthority('SCOPE_reports')")
    public String secretReport() { return "numbers"; }
}`, steps: [ ["8-9", "Rule 1: /public is open to everyone."], ["10", "Rule 2: /admin needs the admin scope.", { "token scope": "admin → SCOPE_admin" }], ["11", "Everything else needs a valid token."], ["12", "Check JWTs. Set <code>spring.security.oauth2.resourceserver.jwt.issuer-uri</code> so Spring can get the public keys.", { "bad or missing token": "401" }], ["13", "Safe here because the token comes in a header, not a cookie."], ["20-21", "A second lock on the method itself.", { "valid token, wrong scope": "403" }] ] } ],
  tips: ["<b>Authentication vs authorization?</b> Who you are vs what you may do.", "<b>Can a JWT be read by others?</b> Yes. Don't put secrets in it.", "<b>How do you cancel a JWT?</b> Use short lifetimes with refresh tokens, or a deny list."],
  lab: { title: "401, 403 and 201", goal: "Feel the difference between the answers.", time: "35 min", sample: true, steps: [ { t: "Start the app. Try to create a book without signing in (401):", c: "curl -i -H 'Content-Type: application/json' -d '{\"title\":\"X\",\"price\":1,\"stock\":1,\"author\":\"Y\"}' localhost:8080/api/books" }, { t: "Now as admin (201):", c: "curl -i -u admin:learn-only -H 'Content-Type: application/json' -d '{\"title\":\"X\",\"price\":1,\"stock\":1,\"author\":\"Y\"}' localhost:8080/api/books" }, { t: "Change <code>roles: ADMIN</code> to <code>USER</code> in application.yml, restart, and try again (403). Change it back." }, { t: "Use your own password through the environment, not the file:", c: "ADMIN_PASSWORD=choose-your-own mvn spring-boot:run" } ] },
  quiz: [
    { q: "A valid user lacks the needed role. Which answer is returned?", o: ["403", "401", "404", "400"], a: 0, e: "Known user, not allowed." },
    { q: "How should passwords be stored?", o: ["Encrypted with one key", "Base64", "Plain text in a private table", "Slow salted hash such as bcrypt"], a: 3, e: "Slow hashes resist guessing." },
    { q: "anyRequest().authenticated() is written before permitAll rules. What happens?", o: ["All rules combine", "Configuration is rejected", "permitAll wins", "Nothing is secured"], a: 1, e: "Spring Security doesn't allow matchers after anyRequest. Put specific rules first." },
    { q: "Which statement about a normal signed JWT is true?", o: ["It is encrypted", "It can't expire", "Anyone holding it can read the payload", "It must be in a cookie"], a: 2, e: "The signature prevents changes, not reading." },
    { q: "When is CSRF protection most important?", o: ["When browsers send session cookies", "For command-line tools only", "For GET only", "Never"], a: 0, e: "Cookies are sent automatically by the browser." },
    { q: "In OAuth2, what is your Spring REST API usually?", o: ["Authorization server", "Resource server", "Browser", "Certificate"], a: 1, e: "It protects resources and checks tokens." } ] },

{ id: "testing", short: "Testing", title: "Testing: Unit, Slice, Integration & Testcontainers", icon: "🧪", domains: [3], diagram: "testing",
  summary: "Change code without fear.",
  analogy: { emoji: "🚗", text: "A car factory tests each bolt (<b>unit</b>), then the engine alone (<b>slice</b>), then drives the whole car (<b>integration</b>). Nobody drives the full car to check every bolt: it would take forever." },
  lessons: [
    { t: "Unit tests first", h: `<ul><li><b>JUnit</b> runs tests, <b>AssertJ</b> checks results, <b>Mockito</b> creates pretend objects.</li><li>Shape: <b>given → when → then</b>.</li><li>Constructor injection makes this easy: <code>new BookService(fakeRepo)</code>. No Spring needed.</li></ul>` },
    { t: "Slices in Spring Boot 4", h: `<table><tr><th>Annotation</th><th>Starts</th><th>Starter</th></tr><tr><td>@WebMvcTest</td><td>Web layer</td><td>starter-webmvc-test</td></tr><tr><td>@DataJpaTest</td><td>JPA, rolls back</td><td>starter-data-jpa-test</td></tr><tr><td>@SpringBootTest</td><td>Everything</td><td>any of them</td></tr></table><div class="warn"><b>Changed in Boot 4:</b> <code>@MockBean</code> is gone, so use <code>@MockitoBean</code>. Test annotations moved to new packages, for example <code>org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest</code>. @SpringBootTest needs <code>@AutoConfigureMockMvc</code> for MockMvc.</div>` },
    { t: "Real databases and fast tests", h: `<p><b>Testcontainers</b> starts a real PostgreSQL in Docker for your test. With <code>@ServiceConnection</code>, Boot connects to it by itself. H2 behaves differently from your real database.</p><p>Spring <b>reuses</b> the context between tests with the same setup. Many different mocks mean many slow starts.</p><div class="note"><b>Real trap:</b> @EnableCaching on the main class broke the sample project's slice tests, because they had no CacheManager. The fix was a separate @Configuration class.</div>` } ],
  walk: [ { title: "A unit test with a mock", kind: "test", code: `interface Rates {
    int percentFor(String customer);
}

class PriceCalculator {
    private final Rates rates;
    PriceCalculator(Rates rates) { this.rates = rates; }
    int finalPrice(String customer, int price) {
        return price - price * rates.percentFor(customer) / 100;
    }
}

@ExtendWith(MockitoExtension.class)
class PriceCalculatorTest {
    @Mock Rates rates;

    @Test
    void loyalCustomerGetsDiscount() {
        when(rates.percentFor("asha")).thenReturn(10);
        int price = new PriceCalculator(rates).finalPrice("asha", 200);
        assertThat(price).isEqualTo(180);
        verify(rates).percentFor("asha");
    }
}`, steps: [ ["5-11", "The class we want to test."], ["13-15", "Mockito makes a <b>pretend</b> Rates object.", { rates: "mock" }], ["19", "<b>Given</b>: teach the mock an answer.", { 'percentFor("asha")': 10 }], ["20", "<b>When</b>: run the real code.", { price: "200 - 20 = 180" }], ["21-22", "<b>Then</b>: check the result, and that the mock was asked.", { test: "passed ✓" }] ] } ],
  tips: ["<b>@Mock vs @MockitoBean?</b> Plain Mockito object vs a mock that replaces a bean in the Spring context.", "<b>Mock vs spy?</b> Fully pretend vs a real object you can partly override.", "Test behaviour, not private methods."],
  lab: { title: "Write your own test", goal: "Read, run and extend the tests.", time: "45 min", sample: true, steps: [ { t: "Run one test class:", c: "mvn test -Dtest=BookTest" }, { t: "Open all four test classes in src/test/java. Match each to a layer of the pyramid." }, { t: "Write a test: after selling 1 of 2 books, 1 is left." }, { t: "Break <code>Book.sell</code> on purpose (change - to +) and run the tests. They should catch it. Fix it." } ] },
  quiz: [
    { q: "Which test starts only the web layer?", o: ["@DataJpaTest", "@WebMvcTest", "@SpringBootTest", "@Test"], a: 1, e: "It loads controllers and MVC parts." },
    { q: "What replaces @MockBean in Spring Boot 4?", o: ["@MockitoBean", "@Mock", "@FakeBean", "@Stub"], a: 0, e: "It comes from Spring Framework's test support." },
    { q: "Most of your tests should be…", o: ["End-to-end", "Manual", "Unit tests", "Load tests"], a: 2, e: "They are fast and precise." },
    { q: "Why use Testcontainers?", o: ["To avoid writing tests", "To speed up the JVM", "To replace Maven", "To test against the real database type"], a: 3, e: "It avoids differences between H2 and production." },
    { q: "What does @DataJpaTest do after each test by default?", o: ["Rolls back", "Commits", "Drops the JVM", "Calls the API"], a: 0, e: "Tests stay independent." },
    { q: "What does when(x).thenReturn(y) do?", o: ["Checks a result", "Tells a mock what to answer", "Starts Spring", "Waits for y"], a: 1, e: "This is called stubbing." } ] }
);
