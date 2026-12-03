/* Level 1: Java foundations */
window.ACE = { modules: [], mock: [] };
ACE.modules.push(
{ id: "java-start", short: "Java: First Steps", title: "Java First Steps: How Code Runs, Variables, Loops & Methods", icon: "☕", domains: [1], diagram: "java",
  summary: "Start from nothing. Write, run and understand your first Java programs.",
  analogy: { emoji: "📜", text: "Your code is a <b>recipe</b>. The <b>compiler</b> checks the recipe for mistakes and rewrites it in a shared language (<b>bytecode</b>). The <b>JVM</b> is the cook, and there is one for every kind of kitchen: Mac, Windows or Linux." },
  lessons: [
    { t: "Words you need", h: `<ul><li><b>JDK</b>: the full toolbox for writing Java. <b>JVM</b>: the part that runs it.</li><li><b>Class</b>: a container for code. <b>Method</b>: a named action. <b>Statement</b>: one instruction, ending with <code>;</code></li><li><code>main</code>: the method where a program starts.</li></ul>` },
    { t: "Variables are labelled boxes", h: `<table><tr><th>Type</th><th>Holds</th><th>Example</th></tr><tr><td>int / long</td><td>Whole numbers</td><td><code>int age = 25;</code></td></tr><tr><td>double</td><td>Decimals (not for money)</td><td><code>double km = 2.5;</code></td></tr><tr><td>BigDecimal</td><td>Money</td><td><code>new BigDecimal("19.99")</code></td></tr><tr><td>boolean</td><td>true or false</td><td><code>boolean paid = true;</code></td></tr><tr><td>String</td><td>Text</td><td><code>String name = "Asha";</code></td></tr></table>
      <p>Small types like int are <b>primitives</b>: the box holds the value. Others are <b>references</b>: the box holds an arrow to an object. An arrow to nothing is <b>null</b>, and using it causes a <b>NullPointerException</b>.</p><div class="warn">Compare text with <code>a.equals(b)</code>, not <code>a == b</code>. <code>==</code> asks "is it the same object?"</div>` },
    { t: "Decisions and loops", h: `<ul><li><code>if / else</code>: choose a path.</li><li><code>for (String n : names)</code>: do something for every item.</li><li><code>while (condition)</code>: repeat as long as it is true.</li><li><code>switch</code>: choose between many values.</li></ul><p>A <b>method</b> takes <b>parameters</b> and may <b>return</b> an answer. <code>void</code> means no answer.</p>` } ],
  walk: [ { title: "Add up prices", kind: "java", code: `public class Main {
    public static void main(String[] args) {
        int[] prices = {10, 20, 30};
        int total = sum(prices);
        if (total > 50) {
            System.out.println("Big order: " + total);
        }
    }

    static int sum(int[] numbers) {
        int result = 0;
        for (int n : numbers) {
            result = result + n;
        }
        return result;
    }
}`, out: "Big order: 60", steps: [
    ["1-2", "Java looks for <b>main</b> and starts there."], ["3", "An <b>array</b> holds several numbers.", { prices: "[10, 20, 30]" }], ["4,10", "We call <b>sum</b>. Java jumps into that method.", { numbers: "[10, 20, 30]" }], ["11", "A new box starts at zero.", { result: 0 }], ["12-13", "First time round the loop.", { n: 10, result: 10 }], ["12-13", "Second time.", { n: 20, result: 30 }], ["12-13", "Third time.", { n: 30, result: 60 }], ["15,4", "<b>return</b> sends the answer back.", { total: 60 }], ["5-6", "60 is more than 50, so it prints.", { screen: "Big order: 60" }] ] } ],
  tips: ["<b>Why is Java platform independent?</b> It compiles to bytecode, and any JVM can run that.", "<b>Is Java pass-by-value?</b> Always. For objects, the value passed is a copy of the arrow.", "<b>== vs equals?</b> == compares references for objects; equals compares meaning."],
  lab: { title: "Run your first program", goal: "Write and run Java on your own computer.", time: "30 min", steps: [ { t: "Check Java:", c: "java -version" }, { t: "Make a folder:", c: "mkdir -p ~/java-practice && cd ~/java-practice" }, { t: "Copy the code from the Code Player into a file named <b>Main.java</b>, then run it:", c: "java Main.java" }, { t: "Remove one <code>;</code> and run again. Read the error: it tells you the line. Fix it." }, { t: "Challenge: add a method <code>max</code> that returns the biggest price." } ] },
  quiz: [
    { q: "What does javac produce?", o: ["Bytecode", "Machine code", "HTML", "A database"], a: 0, e: "javac compiles .java into .class bytecode." },
    { q: "Which type should hold money?", o: ["double", "float", "BigDecimal", "boolean"], a: 2, e: "double can't store many decimals exactly. BigDecimal can." },
    { q: "How do you check that two Strings have the same text?", o: ["a == b", "a.equals(b)", "a = b", "a.same(b)"], a: 1, e: "equals compares content." },
    { q: "What does void mean?", o: ["The method is private", "The method returns nothing", "The method is empty", "The method never ends"], a: 1, e: "void means there is no return value." },
    { q: "What is the value of 7 / 2 with two ints?", o: ["3.5", "4", "3", "An error"], a: 2, e: "Integer division drops the fraction." },
    { q: "Calling a method on a null variable causes…", o: ["ClassCastException", "NullPointerException", "A compile error, always", "Nothing"], a: 1, e: "There is no object to call the method on." } ] },

{ id: "java-oop", short: "Java: Objects", title: "Objects, Interfaces, Records & Clean Classes", icon: "🧱", domains: [1], diagram: "oop",
  summary: "The way of thinking that Spring depends on.",
  analogy: { emoji: "🔌", text: "An <b>interface</b> is a wall socket. Any lamp or charger with the right plug works, and the wall doesn't care which one it is. A <b>class</b> is the design of one device, and an <b>object</b> is the actual device in your hand." },
  lessons: [
    { t: "Four big ideas", h: `<table><tr><th>Idea</th><th>Simple meaning</th></tr><tr><td><b>Encapsulation</b></td><td>Keep data private and protect it with methods</td></tr><tr><td><b>Abstraction</b></td><td>Show what it does, hide how</td></tr><tr><td><b>Inheritance</b></td><td>A class builds on another with <code>extends</code></td></tr><tr><td><b>Polymorphism</b></td><td>One type, many behaviours</td></tr></table><p>Prefer <b>composition</b> (has a) to inheritance (is a). It is easier to change.</p>` },
    { t: "Records: small data carriers", h: `<pre>public record Book(String title, int price) { }</pre><p>This one line gives you a constructor, <code>title()</code>, <code>price()</code>, <code>equals</code>, <code>hashCode</code> and <code>toString</code>. The fields can't be reassigned. Records are ideal for API requests and responses, but not for JPA entities.</p>` },
    { t: "Access words", h: `<ul><li><b>private</b>: this class only. <b>(no word)</b>: same package. <b>protected</b>: package and subclasses. <b>public</b>: everyone.</li><li><b>static</b>: belongs to the class, not to one object. <b>final</b>: can't be changed (variable), overridden (method) or extended (class).</li></ul><div class="note">If you override <code>equals</code>, also override <code>hashCode</code>. Otherwise HashMap and HashSet misbehave.</div>` } ],
  walk: [ { title: "One shop, two ways to pay", kind: "java", code: `public class Main {
    public static void main(String[] args) {
        Shop shop = new Shop(new UpiPayment());
        System.out.println(shop.checkout(500));
    }
}

interface Payment {
    String pay(int amount);
}

record CardPayment() implements Payment {
    public String pay(int amount) { return "Card paid " + amount; }
}

record UpiPayment() implements Payment {
    public String pay(int amount) { return "UPI paid " + amount; }
}

class Shop {
    private final Payment payment;

    Shop(Payment payment) { this.payment = payment; }

    String checkout(int amount) { return payment.pay(amount); }
}`, out: "UPI paid 500", steps: [ ["8-10", "The <b>interface</b> is a promise: every Payment can pay."], ["12-18", "Two classes keep that promise in different ways."], ["20-23", "Shop asks for <b>any</b> Payment in its constructor. This is <b>dependency injection</b>, the heart of Spring."], ["3", "We choose UPI and hand it to the Shop.", { shop: "Shop object", "shop.payment": "UpiPayment object" }], ["4,25", "Shop calls pay without knowing the type.", { amount: 500 }], ["17", "Java picks the UpiPayment version at run time.", { screen: "UPI paid 500" }] ] } ],
  tips: ["<b>Interface vs abstract class?</b> A class can implement many interfaces but extend one class. An abstract class can hold state.", "<b>Overloading vs overriding?</b> Overloading: same name, different parameters. Overriding: a subclass replaces a method.", "<b>Why are Strings immutable?</b> Safe sharing between threads, caching and reliable map keys."],
  lab: { title: "Add a new payment type", goal: "Extend the program without touching Shop.", time: "30 min", steps: [ { t: "Save the Code Player code as <b>Main.java</b> in a new folder and run it:", c: "mkdir -p ~/java-practice/shop && cd ~/java-practice/shop\njava Main.java" }, { t: "Add a <code>CashPayment</code> record and use it in main." }, { t: "Notice that <b>Shop did not change</b>. That is good design: open for extension, closed for modification." }, { t: "Challenge: create a record <code>Discount(Payment inner)</code> that takes 10% off and then calls inner. You just built the same wrapping idea Spring proxies use." } ] },
  quiz: [
    { q: "What does an interface describe?", o: ["What can be done", "How memory works", "A database table", "One object's data"], a: 0, e: "It defines behaviour that classes promise to provide." },
    { q: "Which keyword lets a class fulfil an interface?", o: ["extends", "implements", "imports", "inherits"], a: 1, e: "Classes implement interfaces." },
    { q: "Which is NOT generated for a record?", o: ["equals", "toString", "Setters", "Accessors"], a: 2, e: "Record fields are final, so there are no setters." },
    { q: "You override equals. What else must you override?", o: ["clone", "finalize", "toString", "hashCode"], a: 3, e: "Equal objects must have equal hash codes." },
    { q: "A private field can be read directly from…", o: ["The same class", "Any class", "Any subclass", "The same package"], a: 0, e: "private limits access to the class itself." },
    { q: "Why should Shop depend on Payment and not UpiPayment?", o: ["It runs faster", "You can swap the implementation", "It uses less memory", "Java requires it"], a: 1, e: "Depending on the abstraction keeps the code flexible and testable." } ] },

{ id: "java-core", short: "Java: Collections & Streams", title: "Collections, Generics, Exceptions, Lambdas & Streams", icon: "🌊", domains: [1], diagram: "core",
  summary: "The everyday Java you will use inside every Spring service.",
  analogy: { emoji: "🏭", text: "A <b>stream</b> is a factory belt. Items roll past stations: one removes the bad ones (<b>filter</b>), one repaints them (<b>map</b>), and a box at the end collects them (<b>toList</b>). The belt only starts when there is a box at the end." },
  lessons: [
    { t: "Which collection?", h: `<table><tr><th>Need</th><th>Use</th></tr><tr><td>Ordered list</td><td>ArrayList</td></tr><tr><td>No duplicates</td><td>HashSet</td></tr><tr><td>Find by key</td><td>HashMap</td></tr><tr><td>Sorted keys</td><td>TreeMap</td></tr><tr><td>Map shared by threads</td><td>ConcurrentHashMap</td></tr></table><p><b>Generics</b> such as <code>List&lt;String&gt;</code> say what is inside, so mistakes are found while compiling.</p>` },
    { t: "Exceptions", h: `<ul><li><b>Checked</b> (IOException): the compiler forces you to handle or declare it.</li><li><b>Unchecked</b> (RuntimeException): usually a bug or a broken rule. Spring apps mostly use these.</li><li><b>try-with-resources</b> closes files and connections for you.</li></ul><div class="warn">Never write an empty <code>catch</code>. It hides the problem.</div>` },
    { t: "Lambdas and Optional", h: `<p>A <b>lambda</b> is a short method without a name: <code>book -> book.price() &lt; 30</code>. A <b>method reference</b> is even shorter: <code>Book::title</code>.</p><p><b>Optional</b> says "maybe there is a value". Use <code>orElseThrow</code> or <code>orElse</code>. Avoid calling <code>get()</code> blindly.</p>` } ],
  walk: [ { title: "Cheap books, sorted", kind: "java", code: `import java.util.*;

public class Main {
    record Book(String title, int price) { }

    public static void main(String[] args) {
        List<Book> books = List.of(
            new Book("Spring", 35),
            new Book("Java", 20),
            new Book("Docker", 25));

        List<String> cheap = books.stream()
            .filter(b -> b.price() < 30)
            .map(Book::title)
            .sorted()
            .toList();
        System.out.println(cheap);

        Optional<Book> found = books.stream()
            .filter(b -> b.title().equals("Python"))
            .findFirst();
        System.out.println(found.map(Book::title).orElse("not found"));
    }
}`, out: "[Docker, Java]\nnot found", steps: [ ["4", "A record describes one book."], ["7-10", "A list that can't be changed.", { books: "Spring 35, Java 20, Docker 25" }], ["12-13", "<b>filter</b> keeps books under 30.", { "passing through": "Java 20, Docker 25" }], ["14", "<b>map</b> turns each book into its title.", { "passing through": "Java, Docker" }], ["15-16", "Sort, then collect.", { cheap: "[Docker, Java]" }], ["19-21", "Looking for something that may not exist.", { found: "Optional.empty" }], ["22", "<b>orElse</b> gives a safe default.", { screen: "not found" }] ] } ],
  tips: ["<b>ArrayList vs LinkedList?</b> ArrayList is the right choice nearly always.", "<b>How does HashMap work?</b> hashCode chooses a bucket; equals finds the exact key inside it.", "<b>map vs flatMap?</b> map gives one result per item; flatMap flattens nested results."],
  lab: { title: "Practise streams", goal: "Answer questions about data using streams.", time: "35 min", steps: [ { t: "Save the Code Player code as <b>Main.java</b> in a new folder and run it:", c: "mkdir -p ~/java-practice/streams && cd ~/java-practice/streams\njava Main.java" }, { t: "Print the total price. Hint:", c: "books.stream().mapToInt(Book::price).sum()" }, { t: "Print the most expensive book. Hint: <code>max(Comparator.comparingInt(Book::price))</code>" }, { t: "Remove <code>.toList()</code> and put <code>peek(System.out::println)</code> before it. Nothing prints, because streams are lazy." } ] },
  quiz: [
    { q: "Which collection rejects duplicates?", o: ["ArrayList", "HashSet", "LinkedList", "An array"], a: 1, e: "A Set holds unique elements." },
    { q: "When does a stream start working?", o: ["At filter", "At stream()", "At the terminal operation", "At map"], a: 2, e: "Intermediate steps are lazy." },
    { q: "What is the best way to handle an empty Optional that must not be empty?", o: ["get()", "Return null", "Ignore it", "orElseThrow()"], a: 3, e: "It fails with a clear exception." },
    { q: "Which exception must be caught or declared?", o: ["IOException", "NullPointerException", "IllegalArgumentException", "RuntimeException"], a: 0, e: "IOException is checked." },
    { q: "What does List<Book> tell the compiler?", o: ["The list is sorted", "Only Books belong in it", "It has one Book", "It is thread-safe"], a: 1, e: "Generics give type safety." },
    { q: "Many threads update one map. Which type is designed for it?", o: ["HashMap", "TreeMap", "ConcurrentHashMap", "LinkedHashMap"], a: 2, e: "It supports safe concurrent updates." } ] },

{ id: "web-tools", short: "Maven, HTTP & JSON", title: "Build Tools, HTTP, JSON & Git", icon: "🛠️", domains: [1], diagram: "web",
  summary: "The tools around the code, and the language the web speaks.",
  analogy: { emoji: "🛒", text: "<b>Maven</b> is a helper with a shopping list (<b>pom.xml</b>). It buys every library you need, and the things those libraries need, then packs everything into one box (<b>a jar</b>)." },
  lessons: [
    { t: "Maven in five minutes", h: `<ul><li>A library is named by <b>groupId, artifactId, version</b>.</li><li>Order of work: <b>compile → test → package → verify → install</b>. Running one runs all before it.</li><li><b>Scopes</b>: <code>test</code> only for tests; <code>runtime</code> needed only when running.</li><li>Folders: <code>src/main/java</code>, <code>src/main/resources</code>, <code>src/test/java</code>.</li></ul><p><b>Gradle</b> does the same job with build scripts.</p>` },
    { t: "HTTP methods and status codes", h: `<table><tr><th>Method</th><th>Meaning</th><th>Safe to repeat?</th></tr><tr><td>GET</td><td>Read</td><td>Yes</td></tr><tr><td>POST</td><td>Create</td><td>No</td></tr><tr><td>PUT</td><td>Replace</td><td>Yes</td></tr><tr><td>PATCH</td><td>Change part</td><td>Not always</td></tr><tr><td>DELETE</td><td>Remove</td><td>Yes</td></tr></table><p>200 OK · 201 Created · 204 No content · 400 Bad input · 401 Not signed in · 403 Not allowed · 404 Not found · 409 Conflict · 500 Server error</p>` },
    { t: "JSON and Git", h: `<pre>{ "title": "Java", "price": 20, "tags": ["code"] }</pre><p>JSON has text, numbers, true/false, null, lists and objects.</p><p><b>Git</b> saves versions: <code>git add</code> chooses changes, <code>git commit</code> saves them, <code>git push</code> shares them. Never commit passwords.</p>` } ],
  walk: [ { title: "A pom.xml, explained", kind: "text", code: `<project>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.0</version>
  </parent>
  <groupId>com.example</groupId>
  <artifactId>bookshop</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
  </dependencies>
</project>`, steps: [ ["2-6", "The <b>parent</b> chooses tested versions of hundreds of libraries, so they fit together."], ["7-9", "The name and version of <b>your</b> project."], ["10-15", "What you need. There is <b>no version</b> here because the parent decides it."], ["13", "In Spring Boot 4 the web starter is <b>starter-webmvc</b>. Older tutorials say starter-web, which is deprecated."] ] } ],
  tips: ["<b>PUT vs PATCH?</b> PUT replaces the whole resource; PATCH changes part of it.", "<b>What is idempotent?</b> Doing it twice leaves the same result as doing it once.", "<b>401 vs 403?</b> 401: I don't know you. 403: I know you, but no."],
  lab: { title: "Build and run the sample project", goal: "Use Maven and curl for real.", time: "30 min", sample: true, steps: [ { t: "Run the tests. The first time downloads libraries:", c: "mvn test" }, { t: "Start the app:", c: "mvn spring-boot:run" }, { t: "In a second terminal, read all books:", c: "curl -i localhost:8080/api/books" }, { t: "Ask for a missing book and look at the status code:", c: "curl -i localhost:8080/api/books/99" }, { t: "See the full tree of libraries. Stop the app first with Ctrl+C.", c: "mvn dependency:tree" } ] },
  quiz: [
    { q: "Which status code means 'created'?", o: ["200", "201", "204", "302"], a: 1, e: "201 Created." },
    { q: "mvn package also runs…", o: ["Only compile", "Deployment", "Compile and tests first", "Nothing else"], a: 2, e: "Maven runs all earlier phases." },
    { q: "Which method should never change data?", o: ["POST", "PATCH", "DELETE", "GET"], a: 3, e: "GET is safe: read only." },
    { q: "Where does application.yml belong?", o: ["src/main/resources", "src/main/java", "target", "src/test/java"], a: 0, e: "Resources go on the classpath from there." },
    { q: "Why can a Spring Boot dependency have no version?", o: ["It uses a random one", "The parent manages it", "It isn't needed", "Java includes it"], a: 1, e: "The parent's dependency management supplies it." },
    { q: "A signed-in user lacks permission. Which code fits?", o: ["401", "404", "403", "500"], a: 2, e: "403 Forbidden." } ] }
);
