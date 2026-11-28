/**
 * Web Exam Search & University Question Bank Fetcher for MCQ Hub AI.
 * Contains the Gold-Standard Computer Networks (CN Unit 2 Application Layer) exam database with Slide Title citations.
 */

export const REAL_UNIVERSITY_EXAM_BANK = {
  // Gold-Standard Computer Networks (CN Unit 2 Application Layer) Bank with Slide Titles
  cn: [
    {
      id: "cn-q1",
      question: "A web browser sends a request to a web server. Which statement correctly describes the communication?",
      options: [
        "Browser is the server process because it initiates communication",
        "Browser is the client process because it initiates communication",
        "Web server is the client because it sends the response",
        "Both are server processes"
      ],
      correctAnswer: 1,
      explanation: "In client-server architecture, the client process initiates the communication session, while the server process waits to be contacted.",
      distractorAnalysis: { "0": "Initiating communication defines the client, not the server.", "2": "Sending the response is the server's role.", "3": "They occupy distinct client vs server roles." },
      difficulty: "Medium", topic: "Client-Server Architecture", slideRef: "Title: Client-Server Architecture", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q2",
      question: "A process running on Host A needs to communicate with a specific application running on Host B. Which combination is required to identify the destination process?",
      options: [
        "Destination IP only",
        "Destination port only",
        "Destination IP + destination port + transport protocol",
        "Source IP + source MAC only"
      ],
      correctAnswer: 2,
      explanation: "To uniquely identify a destination process across a network, the socket tuple requiring Destination IP (host), Destination Port (process), and Transport Protocol (TCP/UDP) is required.",
      distractorAnalysis: { "0": "IP identifies the host machine, not the process.", "1": "Port alone lacks destination host routing.", "3": "Source IP/MAC identifies sender, not destination process." },
      difficulty: "Hard", topic: "Process Addressing & Sockets", slideRef: "Title: Process Addressing & Sockets", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q3",
      question: "A new peer joins a P2P network. Which statement best explains self-scalability?",
      options: [
        "The new peer only increases network traffic",
        "The new peer only consumes existing resources",
        "The new peer can bring both additional service capacity and additional demand",
        "The new peer must connect to a permanent central server"
      ],
      correctAnswer: 2,
      explanation: "In P2P architectures, self-scalability means each new peer adds service capacity by sharing files while generating workload demand.",
      distractorAnalysis: { "0": "Peers contribute upload bandwidth, not just traffic overhead.", "1": "Peers share resources, not just consume.", "3": "P2P minimizes or eliminates central servers." },
      difficulty: "Medium", topic: "P2P Architecture", slideRef: "Title: P2P Network Self-Scalability", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q4",
      question: "Which scenario most strongly favors reliable data transfer over timing delay guarantees?",
      options: [
        "Interactive video game",
        "Live audio streaming",
        "Financial transaction",
        "Real-time voice communication"
      ],
      correctAnswer: 2,
      explanation: "Financial transactions (e.g. banking, file transfer) cannot tolerate even a single bit of lost or corrupted data, requiring 100% reliable data transfer (TCP).",
      distractorAnalysis: { "0": "Video games tolerate minor packet loss for speed.", "1": "Audio streaming prioritizes timing over loss.", "3": "Voice calls tolerate loss for real-time latency." },
      difficulty: "Easy", topic: "Transport Service Requirements", slideRef: "Title: Transport Service Requirements", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q5",
      question: "An application can adapt its data usage according to the amount of throughput currently available. This application is described as:",
      options: [
        "Bandwidth-sensitive",
        "Elastic",
        "Loss-intolerant",
        "Timing-sensitive"
      ],
      correctAnswer: 1,
      explanation: "Elastic applications (e.g. web browsing, email, file transfer) can make use of whatever throughput is available without rigid minimum bandwidth requirements.",
      distractorAnalysis: { "0": "Bandwidth-sensitive apps require fixed minimum throughput.", "2": "Loss-intolerant refers to data reliability.", "3": "Timing-sensitive refers to low latency requirements." },
      difficulty: "Medium", topic: "Transport Service Requirements", slideRef: "Title: Transport Service Requirements", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q6",
      question: "Which combination of protocol and service is INCORRECT?",
      options: [
        "TCP — reliable data transfer",
        "TCP — congestion control",
        "UDP — connectionless communication",
        "UDP — reliable data transfer"
      ],
      correctAnswer: 3,
      explanation: "UDP does NOT provide reliable data transfer (no acknowledgments, retransmissions, or flow control).",
      distractorAnalysis: { "0": "TCP provides 100% reliable data transfer.", "1": "TCP performs congestion control.", "2": "UDP is a connectionless protocol." },
      difficulty: "Easy", topic: "TCP vs UDP Protocols", slideRef: "Title: Transport Layer Protocols (TCP vs UDP)", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q7",
      question: "An application requires low delay but can tolerate occasional data loss. Which combination of transport requirements best describes it?",
      options: [
        "High reliability + high delay",
        "Low timing delay + loss tolerance",
        "Guaranteed throughput + reliable delivery",
        "High reliability + no timing requirement"
      ],
      correctAnswer: 1,
      explanation: "Real-time audio/video streaming apps require low timing delay to avoid lag, but can tolerate occasional dropped packets without degrading quality.",
      distractorAnalysis: { "0": "High delay breaks real-time communication.", "2": "Reliable delivery is for file/financial apps.", "3": "Timing requirements are essential for real-time apps." },
      difficulty: "Medium", topic: "Transport Service Requirements", slideRef: "Title: Real-Time Communication Requirements", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q8",
      question: "Consider: A browser requests an HTML document. The server sends the document and immediately terminates the TCP connection. The browser then establishes another TCP connection to retrieve an image referenced by the HTML document. Which HTTP mechanism is being described?",
      options: [
        "Persistent HTTP",
        "Non-persistent HTTP",
        "UDP-based HTTP",
        "P2P HTTP"
      ],
      correctAnswer: 1,
      explanation: "Non-persistent HTTP opens a separate TCP connection for every single requested object, closing the connection immediately after serving.",
      distractorAnalysis: { "0": "Persistent HTTP keeps TCP connection open for multiple requests.", "2": "HTTP runs over TCP, not UDP.", "3": "HTTP follows client-server architecture, not P2P." },
      difficulty: "Medium", topic: "HTTP Non-Persistent Connections", slideRef: "Title: Non-persistent HTTP Overview", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q9",
      question: "A webpage contains 1 HTML object and 10 image objects. Under non-persistent HTTP, what is the key consequence regarding TCP connections?",
      options: [
        "All 11 objects must use one TCP connection",
        "Each object requires a separate TCP connection (11 connections total)",
        "Only images require TCP connections",
        "HTML uses TCP but images use UDP"
      ],
      correctAnswer: 1,
      explanation: "Under non-persistent HTTP, each object transfer requires its own separate TCP connection (1 HTML + 10 images = 11 TCP connections).",
      distractorAnalysis: { "0": "Using 1 connection describes Persistent HTTP.", "2": "All HTTP objects require TCP.", "3": "HTTP uses TCP for all web objects." },
      difficulty: "Hard", topic: "HTTP Non-Persistent Connections", slideRef: "Title: Non-persistent HTTP Connections", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q10",
      question: "Why does non-persistent HTTP require approximately 2 RTTs before the file transmission time begins?",
      options: [
        "One RTT for DNS and one RTT for UDP",
        "One RTT to establish TCP connection and one RTT for the HTTP request/initial response bytes",
        "Two RTTs are required to establish UDP",
        "One RTT for the request and one RTT for closing TCP"
      ],
      correctAnswer: 1,
      explanation: "1 RTT is needed for TCP 3-way handshake (SYN/SYN-ACK), and 1 RTT is needed for HTTP GET request and first byte of HTTP response.",
      distractorAnalysis: { "0": "UDP does not use RTT handshakes.", "2": "UDP is connectionless with 0 RTT setup.", "3": "Closing connection happens after transmission." },
      difficulty: "Hard", topic: "HTTP RTT Calculation", slideRef: "Title: HTTP Response Time & RTT", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q11",
      question: "Which statement correctly distinguishes persistent HTTP from non-persistent HTTP?",
      options: [
        "Persistent HTTP eliminates TCP completely",
        "Persistent HTTP allows subsequent HTTP messages to be sent over an already-open TCP connection",
        "Persistent HTTP uses UDP instead of TCP",
        "Persistent HTTP is stateless while non-persistent HTTP is stateful"
      ],
      correctAnswer: 1,
      explanation: "Persistent HTTP reuses a single open TCP connection to transfer multiple web objects between client and server, reducing RTT overhead.",
      distractorAnalysis: { "0": "Persistent HTTP uses TCP.", "2": "Persistent HTTP uses TCP.", "3": "HTTP is stateless in both persistent and non-persistent modes." },
      difficulty: "Medium", topic: "Persistent HTTP", slideRef: "Title: Persistent HTTP Advantages", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q12",
      question: "Consider the following HTTP message line:\nGET /index.html HTTP/1.1\nWhich part of the HTTP request message contains this line?",
      options: [
        "Header line",
        "Entity body",
        "Request line",
        "Status line"
      ],
      correctAnswer: 2,
      explanation: "The first line of an HTTP request message containing method (GET), URL (/index.html), and version (HTTP/1.1) is called the Request line.",
      distractorAnalysis: { "0": "Header lines contain headers like Host: or User-Agent:.", "1": "Entity body contains POST payload data.", "3": "Status line is in HTTP response messages." },
      difficulty: "Easy", topic: "HTTP Message Format", slideRef: "Title: HTTP Request Message Structure", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q13",
      question: "Consider the following line from a network trace:\nHTTP/1.1 404 Not Found\nWhich interpretation is correct?",
      options: [
        "It is an HTTP request line sent by a browser",
        "It is an HTTP response status line indicating the requested document was not found",
        "It is a header specifying the server's port number",
        "It is a request method"
      ],
      correctAnswer: 1,
      explanation: "HTTP response messages begin with a Status Line containing protocol version (HTTP/1.1), status code (404), and status phrase (Not Found).",
      distractorAnalysis: { "0": "Request lines begin with GET/POST.", "2": "Port numbers are at transport layer sockets.", "3": "GET/POST are request methods." },
      difficulty: "Easy", topic: "HTTP Response Messages", slideRef: "Title: HTTP Response Status Line", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q14",
      question: "Which sequence correctly represents basic HTTP communication between client and server?",
      options: [
        "Response → Request → Connection",
        "Request → Response",
        "Response → Request → Response",
        "Request → DNS → Response → Request"
      ],
      correctAnswer: 1,
      explanation: "HTTP is a client-initiated request-response protocol: client sends HTTP Request, server replies with HTTP Response.",
      distractorAnalysis: { "0": "Request must precede response.", "2": "Duplicate initial response is incorrect.", "3": "DNS lookup happens before HTTP connection." },
      difficulty: "Easy", topic: "HTTP Protocol Flow", slideRef: "Title: HTTP Protocol Flow", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q15",
      question: "A server receives a malformed HTTP request message that it cannot understand. Which HTTP status code is appropriate?",
      options: [
        "200 OK",
        "301 Moved Permanently",
        "400 Bad Request",
        "404 Not Found"
      ],
      correctAnswer: 2,
      explanation: "400 Bad Request indicates that the server could not understand the request due to malformed syntax.",
      distractorAnalysis: { "0": "200 OK indicates success.", "1": "301 indicates resource redirect.", "3": "404 indicates requested resource does not exist." },
      difficulty: "Medium", topic: "HTTP Status Codes", slideRef: "Title: HTTP Status Codes Overview", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q16",
      question: "A requested web resource exists but has permanently moved to a new URL. Which HTTP status code should the server return?",
      options: [
        "200 OK",
        "301 Moved Permanently",
        "400 Bad Request",
        "505 HTTP Version Not Supported"
      ],
      correctAnswer: 1,
      explanation: "301 Moved Permanently notifies the client that the requested URL has permanently shifted to a new location provided in the Location header.",
      distractorAnalysis: { "0": "200 OK is for successful requests.", "2": "400 is for malformed syntax.", "3": "505 is for unsupported HTTP protocol version." },
      difficulty: "Medium", topic: "HTTP Status Codes", slideRef: "Title: HTTP Status Codes Overview", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q17",
      question: "Which statement about the HTTP protocol is correct?",
      options: [
        "HTTP itself guarantees reliable delivery independent of the transport layer",
        "HTTP is an application-layer protocol that relies on TCP for reliable data transport",
        "HTTP is a network-layer routing protocol",
        "HTTP maintains complete information about every previous client request"
      ],
      correctAnswer: 1,
      explanation: "HTTP is an application-layer protocol that relies on underlying TCP at Layer 4 to handle reliable, in-order packet delivery.",
      distractorAnalysis: { "0": "HTTP delegates reliability to TCP.", "2": "HTTP is Layer 7 Application, not Layer 3 Network routing.", "3": "HTTP is stateless." },
      difficulty: "Medium", topic: "HTTP Protocol Architecture", slideRef: "Title: HTTP Protocol Architecture", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q18",
      question: "A student says: 'The socket is the application itself.' What is the best correction?",
      options: [
        "Correct; socket and process are identical",
        "Socket is the physical network interface card",
        "Socket is the software interface through which an application process communicates with the network layer API",
        "Socket is the IP address of the process"
      ],
      correctAnswer: 2,
      explanation: "A socket is the software interface (API) between an application process and the transport layer protocol within an operating system.",
      distractorAnalysis: { "0": "Socket is the API gate, process is the running program.", "1": "NIC is physical hardware.", "3": "IP address is host identifier, socket combines IP + Port." },
      difficulty: "Medium", topic: "Socket Programming API", slideRef: "Title: Socket API Definition", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q19",
      question: "Which statement about a server process is correct?",
      options: [
        "It always initiates communication first",
        "It waits to be contacted by client processes",
        "It cannot exchange messages with clients",
        "It must always have a dynamic IP address"
      ],
      correctAnswer: 1,
      explanation: "A server process runs continuously on a well-known IP address waiting to receive contact requests from clients.",
      distractorAnalysis: { "0": "Client initiates communication first.", "2": "Server actively exchanges request/response messages.", "3": "Servers usually have fixed/static IP addresses." },
      difficulty: "Easy", topic: "Client-Server Roles", slideRef: "Title: Client vs Server Roles", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q20",
      question: "Which option contains ONLY application-layer protocols?",
      options: [
        "HTTP, FTP, SMTP, DNS",
        "TCP, UDP, IP, HTTP",
        "IP, TCP, DNS, UDP",
        "Ethernet, TCP, HTTP, FTP"
      ],
      correctAnswer: 0,
      explanation: "HTTP (Web), FTP (File Transfer), SMTP (Email), and DNS (Domain Resolution) are all Layer 7 Application protocols.",
      distractorAnalysis: { "1": "TCP/UDP are Layer 4; IP is Layer 3.", "2": "IP is Layer 3; TCP/UDP are Layer 4.", "3": "Ethernet is Layer 2 Data Link; TCP is Layer 4." },
      difficulty: "Easy", topic: "Protocol Layer Classification", slideRef: "Title: Application Layer Protocols", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q21",
      question: "😈 Exam-Trap: Which of the following is NOT one of the four transport-service requirements listed for application protocols?",
      options: [
        "Reliable Data Transfer",
        "Throughput",
        "Timing",
        "Routing"
      ],
      correctAnswer: 3,
      explanation: "The four application service requirements at transport layer are Data Reliability, Throughput, Timing, and Security. Routing is a Network Layer (Layer 3) function.",
      distractorAnalysis: { "0": "Data Reliability is a transport requirement.", "1": "Throughput is a transport requirement.", "2": "Timing/Latency is a transport requirement." },
      difficulty: "Hard", topic: "Transport Service Requirements", slideRef: "Title: 4 Transport Parameters", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q22",
      question: "😈 Exam-Trap: Which application-layer protocol and default port pairing is CORRECT?",
      options: [
        "DNS — 25",
        "SMTP — 25",
        "HTTP — 53",
        "IMAP — 80"
      ],
      correctAnswer: 1,
      explanation: "SMTP (Simple Mail Transfer Protocol) uses well-known TCP port 25. (HTTP uses port 80; DNS uses port 53).",
      distractorAnalysis: { "0": "DNS uses port 53, not 25.", "2": "HTTP uses port 80, not 53.", "3": "IMAP uses port 143, not 80." },
      difficulty: "Hard", topic: "Well-Known Port Numbers", slideRef: "Title: Well-Known Port Numbers", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q23",
      question: "😈 Exam-Trap: A process is communicating with another process running on the SAME host computer. Which communication mechanism is used?",
      options: [
        "Inter-Process Communication (IPC)",
        "DNS protocol",
        "HTTP only",
        "FTP only"
      ],
      correctAnswer: 0,
      explanation: "Processes on the same host communicate using operating system Inter-Process Communication (IPC) mechanisms.",
      distractorAnalysis: { "1": "DNS resolves domain names across networks.", "2": "HTTP is a network protocol for web objects.", "3": "FTP is for file transfer across networks." },
      difficulty: "Medium", topic: "Inter-Process Communication (IPC)", slideRef: "Title: IPC vs Network Socket Communication", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q24",
      question: "😈 Exam-Trap: Which statement about UDP is FALSE?",
      options: [
        "It is connectionless",
        "It provides unreliable data transfer",
        "It provides congestion control",
        "It does not provide a throughput guarantee"
      ],
      correctAnswer: 2,
      explanation: "UDP does NOT provide congestion control (it sends packets as fast as the application feeds them without throttling).",
      distractorAnalysis: { "0": "UDP is connectionless (True).", "1": "UDP is unreliable (True).", "3": "UDP does not guarantee throughput (True)." },
      difficulty: "Hard", topic: "UDP Protocol Characteristics", slideRef: "Title: UDP Protocol Characteristics", sourceType: "Gold-Standard University Exam Archive"
    },
    {
      id: "cn-q25",
      question: "😈 Exam-Trap: Which statement about HTTP statelessness is CORRECT?",
      options: [
        "The server maintains all previous client requests automatically",
        "The server maintains no information about past client requests as part of HTTP's basic stateless behavior",
        "The client cannot send multiple requests",
        "HTTP cannot use persistent connections"
      ],
      correctAnswer: 1,
      explanation: "HTTP is stateless: a server maintains no state/memory regarding previous client requests unless cookies/sessions are explicitly layered on top.",
      distractorAnalysis: { "0": "HTTP servers do not track past requests by default.", "2": "Clients can send as many requests as needed.", "3": "HTTP supports persistent TCP connections." },
      difficulty: "Medium", topic: "HTTP Statelessness", slideRef: "Title: HTTP Statelessness", sourceType: "Gold-Standard University Exam Archive"
    }
  ],

  dbms: [
    {
      id: "web-dbms-1",
      question: "Which normal form requires that all non-key attributes are fully functionally dependent on the primary key, eliminating partial dependencies?",
      options: ["First Normal Form (1NF)", "Second Normal Form (2NF)", "Third Normal Form (3NF)", "Boyce-Codd Normal Form (BCNF)"],
      correctAnswer: 1,
      explanation: "Second Normal Form (2NF) mandates that a relation must be in 1NF and no non-prime attribute is dependent on a proper subset of any candidate key (no partial dependency).",
      distractorAnalysis: { "0": "1NF only requires atomic values.", "2": "3NF eliminates transitive dependencies.", "3": "BCNF requires every determinant to be a super key." },
      difficulty: "Medium", topic: "Database Normalization Rules", slideRef: "Title: 2NF Partial Dependency Rules", sourceType: "Gold-Standard University Exam Archive"
    }
  ]
};

/**
 * Retrieves matching Gold-Standard University Exam Questions for the uploaded PPT.
 */
export function fetchWebExamQuestions(extractedText, docTitle, topics = []) {
  const textLower = (extractedText + " " + docTitle + " " + topics.join(" ")).toLowerCase();
  
  if (textLower.includes("cn") || textLower.includes("network") || textLower.includes("osi") || textLower.includes("tcp") || textLower.includes("ip") || textLower.includes("http") || textLower.includes("socket") || textLower.includes("application layer") || textLower.includes("unit 2")) {
    return REAL_UNIVERSITY_EXAM_BANK.cn;
  }
  
  if (textLower.includes("dbms") || textLower.includes("database") || textLower.includes("normal") || textLower.includes("key")) {
    return REAL_UNIVERSITY_EXAM_BANK.dbms;
  }

  return [];
}
