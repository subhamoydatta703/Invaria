import type { DesignExercisePayload } from "../src/types/design";

export interface LldFoundationSeed {
  slug: string;
  track: "lld_foundations";
  code: string;
  name: string;
  description: string;
  coreTradeoff: string;
  invariaNote: string;
  linkedLldSlug?: string;
  orderIndex: number;
  lesson: {
    slug: string;
    title: string;
    contentMd: string;
    diagramMermaid: string;
  };
  exercise: {
    slug: string;
    title: string;
    kind: "concept" | "scenario";
    promptMd: string;
    payload: DesignExercisePayload;
    referenceMd: string;
  };
}

export const LLD_FOUNDATION_MODULES: LldFoundationSeed[] = [
  {
    slug: "b1-oop-foundations",
    track: "lld_foundations",
    code: "B1",
    name: "Java OOP Foundations & Class Relationships",
    description:
      "Master all 4 OOP pillars in Java (Encapsulation, Abstraction, Inheritance, Polymorphism), abstract class vs interface, and UML relationships (Association, Aggregation, Composition).",
    coreTradeoff:
      "Inheritance (quick code reuse, tight coupling to base class) vs. Composition (extra delegation boilerplate, flexible runtime behavior)",
    invariaNote:
      "Invaria's code runner isolates language harnesses behind a common interface instead of subclassing a monolithic runner — adding a new language never breaks existing ones.",
    linkedLldSlug: "parking-lot-system",
    orderIndex: 1,
    lesson: {
      slug: "b1-oop-foundations-lesson",
      title: "4 Pillars of OOP in Java, Interfaces & UML Relationships",
      diagramMermaid: `classDiagram
  class PricingPolicy {
    <<interface>>
    +calculateFee(hours int) double
  }
  class FlatRatePolicy {
    +calculateFee(hours int) double
  }
  class SurgeRatePolicy {
    +calculateFee(hours int) double
  }
  class ParkingLot {
    -List~ParkingFloor~ floors
    -PricingPolicy policy
    +checkout(hours int) double
  }
  class ParkingFloor {
    -int floorNumber
  }
  PricingPolicy <|.. FlatRatePolicy
  PricingPolicy <|.. SurgeRatePolicy
  ParkingLot *-- ParkingFloor : Composition (owns lifecycle)
  ParkingLot o-- PricingPolicy : Aggregation (injected)`,
      contentMd: `### 1. The 4 Pillars of OOP in Java (How They Actually Work)
1. **Encapsulation (Protecting Invariants):** Bundle state (\`private\` fields) and the methods that validate/mutate it inside one class. Never let external code directly modify \`account.balance = -500\`; expose \`withdraw(amount)\` so the invariant \`balance >= 0\` can never be broken.
2. **Abstraction (\`interface\` vs \`abstract class\`):** Hide *how* something works behind *what* it does.
   - Use **\`interface\`** for capabilities/contracts (\`PaymentGateway\`, \`PricingPolicy\`, \`Comparable\`) — a class can implement **many** interfaces.
   - Use **\`abstract class\`** when closely related subclasses share **common state (fields)** and partial implementation (\`AbstractVehicle\` holding \`licensePlate\`).
3. **Inheritance (\`extends\` — IS-A):** Subclass inherits fields & methods from a parent. Keep inheritance shallow (1–2 levels max).
4. **Polymorphism (One Interface, Many Forms):**
   - **Compile-time (Method Overloading):** Same method name, different parameter lists (\`pay(double amount)\` vs \`pay(double amount, String coupon)\`). Resolved by the compiler.
   - **Runtime (Method Overriding / Dynamic Dispatch):** Calling \`policy.calculate(hours)\` invokes \`FlatRatePolicy\` or \`SurgeRatePolicy\` based on the **actual object at runtime** via the JVM vtable — zero \`if/else\` chains!

### 2. UML Class Relationships (Asked in Every LLD Interview)
- **Association (USES-A):** Two independent objects interact (e.g., \`Driver\` uses \`Car\`). Neither owns the other's lifecycle.
- **Aggregation (HAS-A, weak ownership):** Whole contains parts that can exist independently (e.g., \`Department\` has \`Teacher\`s — deleting the department does not delete teachers).
- **Composition (PART-OF, strong ownership):** Whole owns the lifecycle of its parts (e.g., \`Order\` owns \`OrderLineItem\`s, \`ParkingLot\` owns \`ParkingFloor\`s — deleting the parent destroys the children).

### 3. Real Problems & How to Solve Them
- **Problem — Fragile Base Class / Diamond Explosion:** Building \`Vehicle → ElectricVehicle → AutonomousElectricTruck\` breaks the moment you need \`AutonomousGasCar\`. **Fix:** Prefer **Composition over Inheritance** — inject \`Engine\`, \`DrivingMode\`, and \`PricingPolicy\` interfaces via the constructor.
- **Problem — Leaking Internal Collections:** Returning \`return this.items;\` lets callers mutate your internal list with \`list.clear()\`. **Fix:** Return \`Collections.unmodifiableList(this.items)\` or \`List.copyOf(this.items)\`.

### 4. Complete Java Implementation (All 4 Pillars + Composition)
\`\`\`java
import java.util.*;

// 1. ABSTRACTION: Contract for any pricing behavior
interface PricingPolicy {
    double calculate(int hours);
}

// 2. POLYMORPHISM (Runtime Overriding): Two concrete strategies
class HourlyPolicy implements PricingPolicy {
    private final double ratePerHour;
    HourlyPolicy(double ratePerHour) { this.ratePerHour = ratePerHour; }

    @Override
    public double calculate(int hours) { return hours * ratePerHour; }
}

class WeekendSurgePolicy implements PricingPolicy {
    private final double baseRate;
    WeekendSurgePolicy(double baseRate) { this.baseRate = baseRate; }

    @Override
    public double calculate(int hours) { return hours * baseRate * 1.5; }
}

// 3. ENCAPSULATION + COMPOSITION: Protects invariants & composes PricingPolicy
class BankWallet {
    private double balance; // private state — invariant: balance >= 0

    public BankWallet(double initial) {
        if (initial < 0) throw new IllegalArgumentException("Initial balance < 0");
        this.balance = initial;
    }

    public double getBalance() { return balance; }

    public void debit(double amount) {
        if (amount <= 0 || amount > balance) {
            throw new IllegalStateException("Insufficient funds or invalid amount");
        }
        this.balance -= amount;
    }
}

class ParkingCheckout {
    private PricingPolicy policy; // Composition (HAS-A) — swappable at runtime

    public ParkingCheckout(PricingPolicy policy) { this.policy = policy; }
    public void setPolicy(PricingPolicy next) { this.policy = next; }

    // Compile-time polymorphism (Overloading)
    public double charge(BankWallet wallet, int hours) { return charge(wallet, hours, 0.0); }
    public double charge(BankWallet wallet, int hours, double discount) {
        double fee = Math.max(0.0, policy.calculate(hours) - discount);
        wallet.debit(fee);
        return fee;
    }
}
\`\`\``,
    },
    exercise: {
      slug: "b1-oop-check",
      title: "Composition vs. Inheritance Check",
      kind: "concept",
      promptMd:
        "You are designing a notification sender in Java that supports **Email**, **SMS**, and **Push**, and each message can optionally be **Encrypted**, **Logged**, or **Retried**. Why is **composition** better than inheritance here?",
      payload: {
        kind: "concept",
        question:
          "Which issue does composition avoid when combining channels (Email/SMS/Push) with cross-cutting behaviors (Encrypt/Log/Retry)?",
        options: [
          {
            id: "a",
            label:
              "Combinatorial class explosion (e.g., EncryptedLoggedRetriedEmailSender) and inability to toggle behaviors dynamically at runtime",
          },
          {
            id: "b",
            label: "Composition always runs 10x faster than inheritance at the CPU level",
          },
          {
            id: "c",
            label: "Java does not support interfaces with inheritance",
          },
          {
            id: "d",
            label: "Composition removes the need for unit tests",
          },
        ],
        correctOptionId: "a",
        explanation:
          "Composing independent behaviors avoids exponential subclass combinations (3 × 2^3 = 24 classes) and lets you toggle encryption/logging/retries at runtime.",
      },
      referenceMd:
        "With 3 channels × 3 optional behaviors, inheritance requires up to `3 × 2^3 = 24` subclasses. Composing behaviors (e.g. Decorator/Strategy interfaces) keeps each concern in one small class and lets you stack them freely at runtime.",
    },
  },
  {
    slug: "b2-solid-principles",
    track: "lld_foundations",
    code: "B2",
    name: "SOLID Principles in Java (Before → After Code)",
    description:
      "Master SRP, OCP, LSP, ISP, and Dependency Inversion with side-by-side Java violation vs. refactored code for every single principle.",
    coreTradeoff:
      "Upfront abstraction (more small interfaces/classes) vs. fast initial prototyping (god classes that become painful to change later)",
    invariaNote:
      "Invaria's AI Tutor and AI Interviewer depend on a shared `generateAiTutorReply` abstraction (DIP) so switching between Groq and OpenRouter never touches route handlers.",
    linkedLldSlug: "splitwise-expense-manager",
    orderIndex: 2,
    lesson: {
      slug: "b2-solid-principles-lesson",
      title: "All 5 SOLID Principles in Java: Violations & Clean Refactors",
      diagramMermaid: `flowchart LR
  Service["OrderService (High-Level)"] --> Port["PaymentPort <<interface>>"]
  Stripe["StripeAdapter (Low-Level)"] -.->|implements| Port
  Razorpay["RazorpayAdapter (Low-Level)"] -.->|implements| Port`,
      contentMd: `### 1. S — Single Responsibility Principle (SRP)
**Rule:** A class should have **one reason to change**.
\`\`\`java
// BAD: Invoice mixes tax math, SQL persistence, and email delivery
class BadInvoice {
    double calculateTotal() { return 100.0; }
    void saveToPostgres() { /* JDBC SQL */ }
    void emailCustomer() { /* SMTP */ }
}

// GOOD: Each class has one clear owner & reason to change
class InvoiceCalculator { double calculateTotal(Order o) { return o.subtotal() * 1.18; } }
class InvoiceRepository { void save(Invoice inv) { /* DB only */ } }
class InvoiceMailer     { void send(Invoice inv) { /* Email only */ } }
\`\`\`

### 2. O — Open/Closed Principle (OCP)
**Rule:** Open for extension, closed for modification. Never edit a core \`if/else\` every time a new type arrives.
\`\`\`java
// GOOD (OCP): Add PercentageSplit without modifying ExpenseSplitter
interface SplitStrategy {
    Map<String, Double> split(double amount, List<String> users);
}

class EqualSplit implements SplitStrategy {
    public Map<String, Double> split(double amount, List<String> users) {
        double share = amount / users.size();
        Map<String, Double> out = new HashMap<>();
        for (String u : users) out.put(u, share);
        return out;
    }
}
\`\`\`

### 3. L — Liskov Substitution Principle (LSP)
**Rule:** Subclasses must be substitutable for their base type without breaking caller assumptions or throwing \`UnsupportedOperationException\`.
\`\`\`java
// BAD: ReadOnlyDocument extends Document and throws on save() -> breaks callers!
// GOOD: Separate ReadableDocument and WritableDocument interfaces
interface ReadableDocument { String read(); }
interface WritableDocument extends ReadableDocument { void save(String content); }
\`\`\`

### 4. I — Interface Segregation Principle (ISP)
**Rule:** Split fat interfaces so classes aren't forced to implement dummy methods.
\`\`\`java
// BAD: Worker forces RobotWorker to implement eat() and sleep()
// GOOD: Focused capability interfaces
interface Workable { void work(); }
interface Feedable { void eat(); }
class HumanWorker implements Workable, Feedable { public void work() {} public void eat() {} }
class RobotWorker implements Workable { public void work() {} }
\`\`\`

### 5. D — Dependency Inversion Principle (DIP)
**Rule:** High-level business logic depends on **interfaces**, not concrete SDKs.
\`\`\`java
// GOOD (DIP): CheckoutService never imports StripeClient directly
interface PaymentGateway { boolean charge(String userId, double amount); }

class StripeGateway implements PaymentGateway {
    public boolean charge(String userId, double amount) { return true; }
}

class CheckoutService {
    private final PaymentGateway gateway; // Injected via constructor -> trivial to unit test!
    CheckoutService(PaymentGateway gateway) { this.gateway = gateway; }
    boolean checkout(String userId, double total) { return gateway.charge(userId, total); }
}
\`\`\``,
    },
    exercise: {
      slug: "b2-solid-check",
      title: "Identifying SOLID Violations",
      kind: "scenario",
      promptMd:
        "Your `ReportGenerator` class currently queries PostgreSQL directly, formats the data into CSV/PDF using a 5-branch `if/else`, and emails it via SendGrid. A teammate asks to add Excel export and Slack delivery.",
      payload: {
        kind: "scenario",
        question:
          "Which refactoring best applies SRP, OCP, and DIP together without over-engineering?",
        options: [
          {
            id: "a",
            label:
              "Split into ReportRepository (data), ReportFormatter interface (CSV/PDF/Excel), and DeliveryChannel interface (Email/Slack) injected into ReportService",
            rationale:
              "Applies SRP (one responsibility per class), OCP (new formatters/channels don't modify ReportService), and DIP (depends on interfaces).",
          },
          {
            id: "b",
            label:
              "Add two more else-if branches inside ReportGenerator so all code stays in one file",
            rationale:
              "Violates both SRP and OCP — every new format or channel forces editing and re-testing the core class.",
          },
          {
            id: "c",
            label:
              "Create a single static utility class with 20 global helper methods",
            rationale:
              "Static god-classes tightly couple callers to concrete implementations and make unit testing/mocking hard.",
          },
        ],
        recommendedOptionId: "a",
        minJustificationChars: 20,
      },
      referenceMd:
        "**SRP** separates data fetching, formatting, and delivery; **OCP** lets you add a new `JsonFormatter` without modifying `ReportService`; **DIP** decouples `ReportService` from SendGrid/Postgres so each piece is independently testable.",
    },
  },
  {
    slug: "b3-creational-patterns",
    track: "lld_foundations",
    code: "B3",
    name: "Creational Patterns in Java (Singleton, Factory, Builder)",
    description:
      "Complete Java implementations of Thread-Safe Singleton (Double-Checked Locking & Enum), Factory Method, and Immutable Builder.",
    coreTradeoff:
      "Decoupled, readable object construction vs. extra factory/builder wrapper classes",
    invariaNote:
      "Invaria uses a Singleton Prisma client (`globalThis.prisma`) to prevent DB connection leaks on hot reload, and a Factory to pick Java/TS/Python execution harnesses.",
    linkedLldSlug: "vending-machine-system",
    orderIndex: 3,
    lesson: {
      slug: "b3-creational-patterns-lesson",
      title: "Thread-Safe Singleton, Factory & Builder in Java",
      diagramMermaid: `flowchart LR
  Client["Caller"] --> Factory["NotifierFactory.create(channel)"]
  Factory -->|sms| SMS["SmsNotifier"]
  Factory -->|email| Email["EmailNotifier"]
  Factory -->|push| Push["PushNotifier"]`,
      contentMd: `### 1. Thread-Safe Singleton in Java (Double-Checked Locking)
**Why \`volatile\` is mandatory:** Without \`volatile\`, CPU instruction reordering can let Thread B observe a partially constructed object before its constructor finishes!
\`\`\`java
public final class ConfigRegistry {
    private static volatile ConfigRegistry instance; // volatile prevents partial-init visibility!

    private ConfigRegistry() {}

    public static ConfigRegistry getInstance() {
        if (instance == null) {                     // 1st check (lock-free fast path)
            synchronized (ConfigRegistry.class) {
                if (instance == null) {             // 2nd check (inside lock)
                    instance = new ConfigRegistry();
                }
            }
        }
        return instance;
    }
}
// Even simpler in Java: enum ConfigSingleton { INSTANCE; } (JVM guarantees thread safety + serialization safety!)
\`\`\`

### 2. Factory Pattern (Decoupling Object Creation)
Centralizes \`new\` creation so callers never depend on concrete subclasses.
\`\`\`java
interface Notifier { void send(String to, String msg); }
class EmailNotifier implements Notifier { public void send(String to, String msg) { /* SMTP */ } }
class SmsNotifier   implements Notifier { public void send(String to, String msg) { /* Twilio */ } }

class NotifierFactory {
    public static Notifier create(String channel) {
        return switch (channel.toUpperCase()) {
            case "EMAIL" -> new EmailNotifier();
            case "SMS"   -> new SmsNotifier();
            default -> throw new IllegalArgumentException("Unknown channel: " + channel);
        };
    }
}
\`\`\`

### 3. Immutable Builder Pattern (Solving Telescoping Constructors)
\`\`\`java
public final class RateLimitRule {
    private final String key;
    private final int maxRequests;
    private final int windowSeconds;
    private final boolean failOpen;

    private RateLimitRule(Builder b) {
        this.key = b.key;
        this.maxRequests = b.maxRequests;
        this.windowSeconds = b.windowSeconds;
        this.failOpen = b.failOpen;
    }

    public static class Builder {
        private final String key;
        private int maxRequests = 100;
        private int windowSeconds = 60;
        private boolean failOpen = true;

        public Builder(String key) { this.key = key; }
        public Builder maxRequests(int n) { this.maxRequests = n; return this; }
        public Builder windowSeconds(int s) { this.windowSeconds = s; return this; }
        public Builder failOpen(boolean f) { this.failOpen = f; return this; }
        public RateLimitRule build() {
            if (maxRequests <= 0 || windowSeconds <= 0) throw new IllegalStateException("Invalid rule");
            return new RateLimitRule(this);
        }
    }
}
// Usage: new RateLimitRule.Builder("api:login").maxRequests(5).windowSeconds(60).failOpen(false).build();
\`\`\``,
    },
    exercise: {
      slug: "b3-creational-check",
      title: "Choosing the Right Creational Pattern",
      kind: "concept",
      promptMd:
        "You are designing an `HttpClientConfig` object in Java with 2 required fields (`baseUrl`, `serviceName`) and 7 optional fields (`timeoutMs`, `retries`, `backoffMs`, `headers`, `tlsVerify`, `proxyUrl`, `keepAlive`). You want it to be immutable after creation.",
      payload: {
        kind: "concept",
        question: "Which creational pattern is the best fit?",
        options: [
          { id: "a", label: "Builder pattern with validation inside build()" },
          { id: "b", label: "Singleton pattern" },
          { id: "c", label: "Abstract Factory with 9 subclasses" },
          { id: "d", label: "Prototype pattern via deep JSON cloning" },
        ],
        correctOptionId: "a",
        explanation:
          "Builder handles many optional parameters cleanly, validates invariants inside build(), and returns an immutable config object.",
      },
      referenceMd:
        "**Builder** handles many optional parameters cleanly, avoids telescoping constructors, validates invariants in `build()`, and produces a thread-safe immutable object.",
    },
  },
  {
    slug: "b4-structural-patterns",
    track: "lld_foundations",
    code: "B4",
    name: "Structural Patterns in Java (Adapter, Decorator, Proxy, Facade)",
    description:
      "Wrap third-party SDKs cleanly, stack cross-cutting behaviors dynamically, add transparent caching/auth proxies, and simplify complex subsystems in Java.",
    coreTradeoff:
      "Clean separation of cross-cutting concerns vs. deeper call stacks when debugging wrapped objects",
    invariaNote:
      "Invaria's remote runner (`src/lib/runner/remote.ts`) acts as a Proxy/Adapter over the local runner interface — adding HTTP transport, shared-secret auth, and 502 retry-with-backoff transparently.",
    linkedLldSlug: "lru-cache-lld",
    orderIndex: 4,
    lesson: {
      slug: "b4-structural-patterns-lesson",
      title: "Adapter, Decorator, Proxy & Facade in Java",
      diagramMermaid: `flowchart LR
  Caller["App Service"] --> Proxy["CachingProxy (implements Store)"]
  Proxy -->|Cache Hit| Fast["Return from Redis / Map"]
  Proxy -->|Cache Miss| Real["PostgresStore (implements Store)"]`,
      contentMd: `### 1. Adapter Pattern (Isolating Third-Party SDKs)
Converts an incompatible vendor API into the clean interface your domain expects.
\`\`\`java
interface PaymentProcessor { boolean pay(String userId, int cents); }

// Legacy third-party SDK with incompatible method signature
class LegacyStripeSdk { void makeCharge(String acct, double dollars) {} }

class StripeAdapter implements PaymentProcessor {
    private final LegacyStripeSdk sdk;
    StripeAdapter(LegacyStripeSdk sdk) { this.sdk = sdk; }

    @Override
    public boolean pay(String userId, int cents) {
        sdk.makeCharge(userId, cents / 100.0); // Translates signature + units
        return true;
    }
}
\`\`\`

### 2. Decorator Pattern (Stacking Behaviors Dynamically)
Java's own \`new BufferedReader(new InputStreamReader(fileStream))\` is Decorator in action!
\`\`\`java
interface DataSource { void write(String data); }
class FileDataSource implements DataSource { public void write(String d) { /* write file */ } }

class EncryptionDecorator implements DataSource {
    private final DataSource wrappee;
    EncryptionDecorator(DataSource wrappee) { this.wrappee = wrappee; }
    public void write(String data) { wrappee.write("ENC(" + data + ")"); }
}

class CompressionDecorator implements DataSource {
    private final DataSource wrappee;
    CompressionDecorator(DataSource wrappee) { this.wrappee = wrappee; }
    public void write(String data) { wrappee.write("ZIP(" + data + ")"); }
}
// Stack freely at runtime: new EncryptionDecorator(new CompressionDecorator(new FileDataSource()));
\`\`\`

### 3. Caching Proxy Pattern (Same Interface, Transparent Acceleration)
\`\`\`java
interface UserRepo { String findName(String id); }

class CachingUserRepoProxy implements UserRepo {
    private final UserRepo dbRepo;
    private final Map<String, String> cache = new ConcurrentHashMap<>();

    CachingUserRepoProxy(UserRepo dbRepo) { this.dbRepo = dbRepo; }

    @Override
    public String findName(String id) {
        return cache.computeIfAbsent(id, dbRepo::findName);
    }
}
\`\`\`

### 4. Facade Pattern (One Clean Entry Point Over a Complex Subsystem)
Hide multi-step orchestration (\`InventoryService\`, \`PaymentService\`, \`ShippingService\`) behind a single \`OrderFacade.placeOrder(cart)\` method so controllers stay thin and readable.`,
    },
    exercise: {
      slug: "b4-structural-check",
      title: "Adapter vs. Decorator vs. Proxy vs. Facade",
      kind: "concept",
      promptMd:
        "You already have a working `VideoUploader` interface in Java. Now you want to add **virus scanning** and **compression** before uploading — and some endpoints need both, while internal admin uploads need neither.",
      payload: {
        kind: "concept",
        question: "Which structural pattern lets you stack virus scanning and compression selectively without modifying the base uploader?",
        options: [
          { id: "a", label: "Decorator — wrap VideoUploader in ScanningUploader / CompressingUploader" },
          { id: "b", label: "Singleton — keep one global uploader with mutable boolean flags" },
          { id: "c", label: "Adapter — change the method names of VideoUploader" },
          { id: "d", label: "Builder — only useful for constructing config objects" },
        ],
        correctOptionId: "a",
        explanation:
          "Decorator wraps objects implementing the same VideoUploader interface so scanning and compression can be stacked dynamically per endpoint.",
      },
      referenceMd:
        "**Decorator** wraps objects sharing the same interface (`VideoUploader`) so you can compose `new ScanningUploader(new CompressingUploader(baseUploader))` dynamically per endpoint.",
    },
  },
  {
    slug: "b5-behavioral-patterns",
    track: "lld_foundations",
    code: "B5",
    name: "Behavioral Patterns in Java (Strategy, Observer, State, Command)",
    description:
      "The #1 patterns asked in LLD machine-coding interviews — complete Java implementations of Strategy, Observer, State (Vending Machine), and Undoable Command.",
    coreTradeoff:
      "Clean, isolated state/algorithm classes vs. indirection across multiple small files",
    invariaNote:
      "LLD machine-coding interviews LOVE Strategy (Rate Limiter algorithms, Parking pricing) and State (Vending Machine, Elevator, Order lifecycle).",
    linkedLldSlug: "rate-limiter-lld",
    orderIndex: 5,
    lesson: {
      slug: "b5-behavioral-patterns-lesson",
      title: "Strategy, Observer, State & Command in Java",
      diagramMermaid: `stateDiagram-v2
  [*] --> Idle
  Idle --> HasMoney : insertCoin()
  HasMoney --> Dispensing : selectItem()
  HasMoney --> Idle : cancel()
  Dispensing --> Idle : dispenseComplete()`,
      contentMd: `### 1. Strategy Pattern (Swappable Algorithms at Runtime)
\`\`\`java
interface RateLimitStrategy { boolean allow(String userId, long nowMs); }

class ApiGateway {
    private RateLimitStrategy strategy;
    ApiGateway(RateLimitStrategy strategy) { this.strategy = strategy; }
    void setStrategy(RateLimitStrategy next) { this.strategy = next; }
    boolean handle(String userId) { return strategy.allow(userId, System.currentTimeMillis()); }
}
\`\`\`

### 2. Observer Pattern (Event-Driven Pub/Sub Inside an App)
\`\`\`java
interface OrderListener { void onOrderPlaced(String orderId); }

class OrderPublisher {
    private final List<OrderListener> listeners = new ArrayList<>();
    void subscribe(OrderListener l) { listeners.add(l); }

    void placeOrder(String orderId) {
        for (OrderListener l : listeners) l.onOrderPlaced(orderId);
    }
}
// Subscribe EmailListener, InventoryListener, AnalyticsListener — OrderPublisher knows none of them!
\`\`\`

### 3. State Pattern (Vending Machine / Order Lifecycle Without Giant Switches)
\`\`\`java
interface VendingState {
    void insertCoin(VendingMachine vm, int cents);
    void dispense(VendingMachine vm);
}

class IdleState implements VendingState {
    public void insertCoin(VendingMachine vm, int cents) {
        vm.addBalance(cents);
        vm.setState(new HasMoneyState());
    }
    public void dispense(VendingMachine vm) {
        throw new IllegalStateException("Insert coin first!");
    }
}

class HasMoneyState implements VendingState {
    public void insertCoin(VendingMachine vm, int cents) { vm.addBalance(cents); }
    public void dispense(VendingMachine vm) {
        vm.releaseItem();
        vm.setState(new IdleState());
    }
}
\`\`\`

### 4. Command Pattern (Encapsulating Actions with Undo)
\`\`\`java
interface Command { void execute(); void undo(); }

class CommandHistory {
    private final Deque<Command> stack = new ArrayDeque<>();
    void run(Command cmd) { cmd.execute(); stack.push(cmd); }
    void undoLast() { if (!stack.isEmpty()) stack.pop().undo(); }
}
\`\`\``,
    },
    exercise: {
      slug: "b5-behavioral-check",
      title: "Strategy vs. State vs. Observer",
      kind: "concept",
      promptMd:
        "You are building a **Vending Machine** in Java with states `IDLE`, `HAS_MONEY`, `DISPENSING`, and `OUT_OF_STOCK`. Pressing `selectItem()` behaves differently in every state and triggers specific state transitions.",
      payload: {
        kind: "concept",
        question: "Which behavioral pattern models this cleanly?",
        options: [
          { id: "a", label: "State pattern — one class per machine state encapsulating legal transitions" },
          { id: "b", label: "Singleton pattern — one global switch statement" },
          { id: "c", label: "Facade pattern — hide all states behind one boolean" },
          { id: "d", label: "Adapter pattern — rename selectItem() to buy()" },
        ],
        correctOptionId: "a",
        explanation:
          "The State pattern encapsulates each machine state's legal actions and transitions in its own class, eliminating fragile giant switch statements.",
      },
      referenceMd:
        "The **State pattern** gives each state (`IdleState`, `HasMoneyState`, `DispensingState`) its own class so illegal operations (like dispensing with $0 inserted) are rejected cleanly and adding a new state never bloats a central `switch`.",
    },
  },
  {
    slug: "b7-concurrency-basics",
    track: "lld_foundations",
    code: "B7",
    name: "Java Concurrency & Thread Safety Deep Dive",
    description:
      "Master AtomicInteger (CAS), synchronized vs ReentrantLock, ReadWriteLock, ExecutorService thread pools, deadlock prevention, and Bounded Blocking Queues in Java.",
    coreTradeoff:
      "Coarse-grained locking (simple, lower throughput) vs. fine-grained / lock-free concurrency (higher throughput, deadlock & complexity risk)",
    invariaNote:
      "Invaria's Render runner uses a bounded FIFO concurrency lock (`withExecutionLock`, max 8 waiting, HTTP 429) so concurrent Java compiles never race for RAM and OOM-crash the container.",
    linkedLldSlug: "rate-limiter-lld",
    orderIndex: 6,
    lesson: {
      slug: "b7-concurrency-basics-lesson",
      title: "Locks, CAS Atomics, ReadWriteLock, Thread Pools & Blocking Queues",
      diagramMermaid: `sequenceDiagram
  participant P as Producer Thread
  participant Q as BoundedBlockingQueue (cap=N)
  participant C as Consumer Thread
  P->>Q: enqueue(item) [waits if full]
  Q-->>P: signalNotEmpty()
  C->>Q: dequeue() [waits if empty]
  Q-->>C: return item + signalNotFull()`,
      contentMd: `### 1. Choosing the Right Java Concurrency Primitive
| Tool | How It Works | When to Use |
|---|---|---|
| **\`AtomicInteger\` / \`AtomicLong\`** | Lock-free CPU **Compare-And-Swap (CAS)** | Counters, metrics, sequence IDs |
| **\`synchronized\`** | Intrinsic monitor lock (auto-released) | Simple critical sections on a single object |
| **\`ReentrantLock\`** | Explicit lock with \`tryLock(timeout)\`, fairness & multiple \`Condition\`s | Bounded queues, lock timeouts to prevent hangs |
| **\`ReentrantReadWriteLock\`** | Many readers OR 1 exclusive writer | Read-heavy in-memory caches / config maps |
| **\`ConcurrentHashMap\`** | Bucket-level striped locking + CAS | Thread-safe maps (always use \`computeIfAbsent\` / \`merge\`) |
| **\`ExecutorService\`** | Managed thread pool (\`newFixedThreadPool\`) | Bounded async background work (never spawn raw \`new Thread()\` per request!) |

### 2. Deadlock Prevention & ReadWriteLock in Java
\`\`\`java
// 1. Deadlock-free money transfer: ALWAYS acquire locks in sorted accountId order!
void transfer(Account a, Account b, long amount) {
    Account first  = a.id < b.id ? a : b;
    Account second = a.id < b.id ? b : a;
    synchronized (first) {
        synchronized (second) {
            a.withdraw(amount);
            b.deposit(amount);
        }
    }
}

// 2. ReadWriteLock: allow 100 concurrent readers, block only during writes
class ThreadSafeCache<K, V> {
    private final Map<K, V> map = new HashMap<>();
    private final ReadWriteLock rw = new ReentrantReadWriteLock();

    public V get(K key) {
        rw.readLock().lock();
        try { return map.get(key); } finally { rw.readLock().unlock(); }
    }

    public void put(K key, V val) {
        rw.writeLock().lock();
        try { map.put(key, val); } finally { rw.writeLock().unlock(); }
    }
}
\`\`\`

### 3. Producer-Consumer Bounded Blocking Queue (Classic Java Interview Question)
\`\`\`java
import java.util.*;
import java.util.concurrent.locks.*;

public class BoundedBlockingQueue<T> {
    private final Queue<T> q = new ArrayDeque<>();
    private final int capacity;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public BoundedBlockingQueue(int capacity) { this.capacity = capacity; }

    public void enqueue(T item) throws InterruptedException {
        lock.lock();
        try {
            while (q.size() == capacity) notFull.await(); // ALWAYS while, never if (spurious wakeups!)
            q.add(item);
            notEmpty.signal();
        } finally { lock.unlock(); }
    }

    public T dequeue() throws InterruptedException {
        lock.lock();
        try {
            while (q.isEmpty()) notEmpty.await();
            T item = q.poll();
            notFull.signal();
            return item;
        } finally { lock.unlock(); }
    }
}
\`\`\``,
    },
    exercise: {
      slug: "b7-concurrency-check",
      title: "Deadlock & Race Condition Prevention",
      kind: "scenario",
      promptMd:
        "Two concurrent threads call `transfer(accountA, accountB, 100)` and `transfer(accountB, accountA, 50)` at the exact same millisecond. Each transfer locks `fromAccount` first, then `toAccount`.",
      payload: {
        kind: "scenario",
        question: "What bug can occur and what is the cleanest deadlock-free fix?",
        options: [
          {
            id: "a",
            label:
              "Deadlock — fix by always acquiring locks in deterministic ascending accountId order (minId first, then maxId)",
            rationale:
              "Acquiring locks in a strict global order breaks the circular-wait condition required for deadlock.",
          },
          {
            id: "b",
            label:
              "No bug — Java automatically resolves circular lock waits",
            rationale:
              "The JVM does not break deadlocks; both threads will block forever until the process is killed.",
          },
          {
            id: "c",
            label:
              "Remove both locks and use plain int fields for balance",
            rationale:
              "Removing synchronization causes lost updates and corrupted account balances under concurrency.",
          },
        ],
        recommendedOptionId: "a",
        minJustificationChars: 20,
      },
      referenceMd:
        "Deadlock requires a **circular wait**. Acquiring locks in a global deterministic order (ascending `accountId`) guarantees both threads lock the lower-ID account first, breaking circular wait completely.",
    },
  },
];
