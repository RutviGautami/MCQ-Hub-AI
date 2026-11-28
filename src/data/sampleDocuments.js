export const SAMPLE_DOCUMENTS = [
  {
    id: "dbms-normalization",
    title: "DBMS Unit 3 - Relational Normalization & Functional Dependencies",
    fileType: "pptx",
    slidesCount: 12,
    wordCount: 850,
    category: "Database Management Systems",
    description: "University course slides covering 1NF, 2NF, 3NF, BCNF, functional dependency closure, and candidate key determination.",
    content: `
[Slide 1: Title]
Unit 3: Relational Database Design & Normalization
Course: CS301 Database Management Systems
Department of Computer Science & Engineering

[Slide 2: Introduction to Normalization]
What is Normalization?
- Normalization is the process of organizing data in a database to reduce data redundancy and eliminate undesirable characteristics like Insertion, Update, and Deletion anomalies.
- Normal forms provide criteria to evaluate table structures.
- Primary Goals:
  1. Eliminate duplicate data across rows.
  2. Ensure data dependencies make logical sense (store related data together).

[Slide 3: Functional Dependencies (FD)]
- A Functional Dependency X -> Y expresses that the value of attribute set X uniquely determines attribute set Y.
- X is called the Determinant, Y is called the Dependent.
- Armstrong's Axioms for FD Inference:
  1. Reflexivity: If Y is a subset of X, then X -> Y.
  2. Augmentation: If X -> Y, then XZ -> YZ.
  3. Transitivity: If X -> Y and Y -> Z, then X -> Z.
- Attribute Closure (X+): The set of all attributes functionally determined by X under a set of dependencies F.

[Slide 4: First Normal Form (1NF)]
- A relation is in First Normal Form (1NF) if and only if:
  1. Every attribute value is atomic (indivisible).
  2. There are no repeating groups or multi-valued attributes in a row.
- Example Violation: Storing multiple phone numbers "9876543210, 9123456789" in a single Phone field.
- Solution: Split into separate rows or separate child relation.

[Slide 5: Second Normal Form (2NF)]
- A relation is in Second Normal Form (2NF) if:
  1. It is already in 1NF.
  2. All non-prime attributes are FULLY functionally dependent on the ENTIRE primary key (No Partial Dependency).
- Partial Dependency: Occurs when a non-prime attribute depends on only a proper subset of a composite primary key.
- Example: Primary Key is (StudentID, CourseID). Attribute CourseName depends ONLY on CourseID, not StudentID. Hence partial dependency exists.

[Slide 6: Third Normal Form (3NF)]
- A relation is in 3NF if:
  1. It is in 2NF.
  2. No non-prime attribute is transitively dependent on the primary key (No Transitive Dependency).
- For every non-trivial FD X -> Y:
  - Either X is a Super Key, OR
  - Y is a Prime Attribute (member of a candidate key).
- Example: StudentID -> ZipCode, and ZipCode -> City. Here StudentID -> City is a transitive dependency via ZipCode.

[Slide 7: Boyce-Codd Normal Form (BCNF)]
- BCNF is a stricter version of 3NF, often called 3.5NF.
- A relation is in BCNF if for EVERY non-trivial functional dependency X -> Y:
  - X MUST be a Super Key!
- Note: Unlike 3NF, BCNF does NOT allow Y to be a prime attribute if X is not a super key.
- Every BCNF relation is in 3NF, but not every 3NF relation is in BCNF.

[Slide 8: Lossless-Join Decomposition]
- A decomposition of relation R into R1 and R2 is Lossless-Join if and only if:
  (R1 ∩ R2) -> R1  OR  (R1 ∩ R2) -> R2
- Meaning: The common attribute(s) between R1 and R2 must form a Super Key in at least one of the decomposed relations.
- Dependency Preservation: A decomposition preserves dependencies if all original FDs can be enforced using FDs in R1 and R2 without performing joins.

[Slide 9: Code & Schema Example - Determining Candidate Keys]
Given Relation R(A, B, C, D, E) with FDs:
F = { A -> B, BC -> D, E -> C }
Let's find candidate key:
1. Compute (AE)+:
   - AE+ = {A, E} (start)
   - Using A -> B: AE+ = {A, E, B}
   - Using E -> C: AE+ = {A, E, B, C}
   - Using BC -> D: AE+ = {A, E, B, C, D}
   Since (AE)+ contains all attributes {A,B,C,D,E}, AE is a Candidate Key!

[Slide 10: Summary of Normal Forms Hierarchy]
- Unnormalized -> 1NF (Atomic values) -> 2NF (No partial dependency) -> 3NF (No transitive dependency) -> BCNF (Strict determinant is superkey) -> 4NF (No multi-valued dependency) -> 5NF (Project-join normal form).
`
  },
  {
    id: "cn-networking-basics",
    title: "Computer Networks (CN) - OSI Model, TCP/IP & Subnetting",
    fileType: "pptx",
    slidesCount: 11,
    wordCount: 950,
    category: "Computer Networks (CN)",
    description: "University lecture presentation covering the 7 OSI layers, TCP vs UDP transport protocols, IPv4 CIDR subnetting, ARP, and routing algorithms.",
    content: `
[Slide 1: Title]
Unit 4: Computer Networks & Transport Layer Architecture
Course: CS303 Computer Networks (CN)
Department of Computer Science & Engineering

[Slide 2: OSI 7-Layer Reference Model]
1. Physical Layer (Layer 1): Transmission of raw bits over physical media (Cables, Hubs).
2. Data Link Layer (Layer 2): Node-to-node framing, physical MAC addressing, error detection (Ethernet, Switches).
3. Network Layer (Layer 3): Logical IP routing and packet forwarding across networks (Routers, IPv4/IPv6).
4. Transport Layer (Layer 4): End-to-end communication, segmentation, flow control, and error recovery (TCP, UDP).
5. Session Layer (Layer 5): Dialog control and session management between applications.
6. Presentation Layer (Layer 6): Data representation, compression, and encryption (SSL/TLS, ASCII).
7. Application Layer (Layer 7): User network services and application protocols (HTTP, DNS, SMTP, FTP).

[Slide 3: Transport Protocols - TCP vs UDP]
Transmission Control Protocol (TCP):
- Connection-oriented protocol using a 3-Way Handshake (SYN, SYN-ACK, ACK).
- Provides reliable, in-order packet delivery using Sliding Window flow control and Selective Retransmission.
- Performs Congestion Control (Slow Start, Congestion Avoidance, Fast Retransmit).

User Datagram Protocol (UDP):
- Connectionless, lightweight, and unreliable protocol (no acknowledgments).
- Low latency, ideal for real-time video streaming, DNS lookups, and VoIP.

[Slide 4: IPv4 Subnetting & CIDR Notation]
- IPv4 Address: 32-bit logical address written in dotted-decimal format (e.g. 192.168.1.100).
- Classless Inter-Domain Routing (CIDR): /N denotes N bits for Network ID and (32 - N) bits for Host ID.
- Formula for Usable Hosts: (2^(32 - N)) - 2 (subtracting Network ID and Broadcast Address).
- Example: Subnet Mask 255.255.255.192 (/26) -> Host bits = 6 -> Usable Hosts = (2^6) - 2 = 62 hosts.

[Slide 5: Key Network Protocols]
1. ARP (Address Resolution Protocol): Resolves a known IP address to a local physical MAC address.
2. DHCP (Dynamic Host Configuration Protocol): Dynamically assigns IP addresses and gateways to client hosts.
3. DNS (Domain Name System): Resolves human-readable domain names (e.g. google.com) to IP addresses.
4. ICMP (Internet Control Message Protocol): Handles network error reporting and diagnostic tools (Ping, Traceroute).
`
  },
  {
    id: "python-oop-advanced",

    title: "Python 3 - Object-Oriented Architecture, Decorators & Memory",
    fileType: "pdf",
    slidesCount: 10,
    wordCount: 920,
    category: "Python Programming",
    description: "Comprehensive lecture notes on Python class structure, MRO, decorators, generators, and reference counting garbage collection.",
    content: `
[Page 1: Python OOP Foundations]
Python Object-Oriented Programming (OOP) Deep Dive
Course: CS204 Advanced Python Programming

1. Everything in Python is an Object:
In Python, functions, modules, integers, strings, classes, and even code objects are first-class objects (instances of type).

2. Class Definition and Constructor:
class BankAccount:
    interest_rate = 0.05  # Class Variable

    def __init__(self, owner: str, balance: float = 0.0):
        self.owner = owner          # Instance Variable
        self._balance = balance     # Protected convention
        self.__pin = 1234           # Private (Name Mangling: _BankAccount__pin)

[Page 2: Methods - Instance, Class, and Static]
- Instance Method: Takes 'self' as first argument. Accesses instance state.
- Class Method (@classmethod): Takes 'cls' as first argument. Factory constructors or modifying class state.
- Static Method (@staticmethod): Takes no implicit first argument. Pure utility functions within class scope.

Example:
class Employee:
    @classmethod
    from_string(cls, emp_str):
        name, pay = emp_str.split('-')
        return cls(name, float(pay))

    @staticmethod
    is_workday(day_enum):
        return day_enum.weekday() < 5

[Page 3: Inheritance & Method Resolution Order (MRO)]
- Python supports multiple inheritance using C3 Linearization algorithm.
- super() returns a proxy object delegating method calls to a parent or sibling class in the MRO list.
- MRO can be inspected via ClassName.__mro__ or ClassName.mro().

Diamond Problem Example:
    A
   / \\
  B   C
   \\ /
    D
Class D MRO: D -> B -> C -> A -> object.

[Page 4: Python Decorators]
A decorator is a higher-order function that takes a function as argument and returns a modified wrapper function without modifying the original source.

Syntax:
def timer_decorator(func):
    import time
    def wrapper(*args, **kwargs):
        t1 = time.time()
        res = func(*args, **kwargs)
        t2 = time.time()
        print(f"{func.__name__} took {t2-t1:.4f}s")
        return res
    return wrapper

@timer_decorator
def compute_heavy_task(n):
    return sum(i * i for i in range(n))

[Page 5: Python Memory Management & Garbage Collection]
1. Reference Counting:
- Primary GC mechanism. Every object maintains an 'ob_refcnt' field.
- Incremented on assignment/passing; decremented on del or variable going out of scope.
- When ref count drops to 0, memory is immediately deallocated.

2. Cyclic Garbage Collector:
- Handles cyclic references (e.g. A references B, B references A, but neither reachable from root).
- Uses generational garbage collection (Generations 0, 1, 2).

3. Global Interpreter Lock (GIL):
- Mutex lock that prevents multiple native threads from executing Python bytecodes simultaneously in CPython.
- Consequence: CPU-bound multithreading does not achieve true parallelism; use multiprocessing module instead.
`
  },
  {
    id: "os-cpu-scheduling",
    title: "Operating Systems - CPU Scheduling & Deadlock Prevention",
    fileType: "pptx",
    slidesCount: 9,
    wordCount: 780,
    category: "Operating Systems",
    description: "University lecture presentation detailing FCFS, SJF, Round Robin scheduling, Gantt chart calculations, and Banker's Algorithm.",
    content: `
[Slide 1: CPU Scheduling Overview]
Course: CS302 Operating Systems
Topic: CPU Scheduling & Deadlock Avoidance

- CPU Scheduler (Short-Term Scheduler) selects a process from ready queue to execute on the CPU.
- Key Metrics:
  1. CPU Utilization: Percentage of time CPU is busy.
  2. Throughput: Processes completed per unit time.
  3. Turnaround Time (TAT): Exit Time - Arrival Time.
  4. Waiting Time (WT): Turnaround Time - Burst Time.
  5. Response Time: Time from submission until first CPU response.

[Slide 2: Scheduling Algorithms]
1. First-Come, First-Served (FCFS):
   - Non-preemptive.
   - Suffers from Convoy Effect (short processes waiting behind a long CPU-bound process).

2. Shortest Job First (SJF):
   - Optimal for minimizing average waiting time.
   - Preemptive version is called Shortest Remaining Time First (SRTF).
   - Starvation possible for long processes.

3. Round Robin (RR):
   - Preemptive, designed for time-sharing systems.
   - Uses a fixed Time Quantum (Q).
   - If Quantum is too large, RR behaves like FCFS. If Quantum is too small, context switch overhead dominates!

4. Priority Scheduling:
   - Solution to starvation: Aging (gradually increasing priority of waiting processes).

[Slide 3: Deadlocks Characterization]
A deadlock situation arises if ALL FOUR Coffman conditions hold simultaneously:
1. Mutual Exclusion: At least one resource must be held in a non-shareable mode.
2. Hold and Wait: A process must hold at least one resource and wait for additional resources held by others.
3. No Preemption: Resources cannot be forcibly taken from a process.
4. Circular Wait: A closed chain of processes exists, where each process holds resources needed by the next.

[Slide 4: Banker's Algorithm for Deadlock Avoidance]
- Designed by Edsger Dijkstra for safe resource allocation.
- Inputs:
  - Available[m]: Available instances of m resource types.
  - Max[n][m]: Max demand of process n for resource m.
  - Allocation[n][m]: Resources currently allocated to process n.
  - Need[n][m] = Max[n][m] - Allocation[n][m].

Safety Algorithm Logic:
1. Work = Available, Finish[i] = False for all i.
2. Find process i such that Finish[i] == False and Need[i] <= Work.
3. If found: Work = Work + Allocation[i], Finish[i] = True, repeat step 2.
4. If Finish[i] == True for all i, system is in a SAFE STATE!
`
  }
];
