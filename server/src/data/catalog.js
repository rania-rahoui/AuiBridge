// AUI undergraduate courses used for course matching.
// Codes, titles and credits come from the AUI Academic Catalog 2024-2025 (aui.ma).
// Descriptions are short summaries of the catalog text; school coordinators can replace them
// with the full official syllabus from the "AUI courses" page in the app.

const SSE = 'SSE', SBA = 'SBA', SHSS = 'SHSS';

export const auiCourses = [
  // School of Science and Engineering: Computer Science
  { code: 'CSC 1401', title: 'Computer Programming', school: SSE, credits: 4, syllabus: 'Algorithms and problem solving, basic data structures, programming in C with labs: variables, control structures, functions, arrays, strings, pointers. Ethics in computing.' },
  { code: 'CSC 1402', title: 'Computer Programming for Engineers', school: SSE, credits: 4, syllabus: 'Introduction to programming in Python for students with no background: data types, control flow, functions, lists and dictionaries, files, basic object-oriented ideas.' },
  { code: 'CSC 2302', title: 'Data Structures', school: SSE, credits: 3, syllabus: 'Lists, stacks, queues, trees, graphs and hash tables and their algorithms (searching, sorting, traversal), with attention to memory versus CPU time trade-offs and complexity.' },
  { code: 'CSC 2305', title: 'Computer Organization and Architecture', school: SSE, credits: 3, syllabus: 'Structure and operation of digital computers: logic design, data representation, instruction sets, CPU architecture, memory hierarchy and input/output.' },
  { code: 'CSC 2306', title: 'Object Oriented Programming', school: SSE, credits: 3, syllabus: 'Object-oriented design principles in Java: classes, objects, encapsulation, inheritance, polymorphism, interfaces, exceptions, collections and UML class diagrams.' },
  { code: 'CSC 3308', title: 'Data Analysis', school: SSE, credits: 3, syllabus: 'Data preprocessing and cleaning, exploratory analysis, visualization and basic machine learning using Python libraries such as pandas and scikit-learn.' },
  { code: 'CSC 3309', title: 'Introduction to Artificial Intelligence', school: SSE, credits: 3, syllabus: 'Search, planning, knowledge representation and reasoning, introduction to machine learning, computer vision and natural language processing.' },
  { code: 'CSC 3315', title: 'Languages and Compilers', school: SSE, credits: 3, syllabus: 'Programming language design and the translation process: lexical analysis, parsing, semantic analysis, code generation; survey of programming paradigms.' },
  { code: 'CSC 3323', title: 'Analysis of Algorithms', school: SSE, credits: 3, syllabus: 'Algorithm design techniques (divide and conquer, greedy, dynamic programming), sorting and searching, graph algorithms, complexity analysis and complexity classes.' },
  { code: 'CSC 3324', title: 'Software Engineering', school: SSE, credits: 3, syllabus: 'Software process models, requirements engineering, modeling with UML, software architecture and design, testing, project management and teamwork on a professional software project.' },
  { code: 'CSC 3326', title: 'Database Systems', school: SSE, credits: 3, syllabus: 'Relational model and design, entity-relationship modeling, normalization, SQL, transactions and concurrency, with lab projects building database applications.' },
  { code: 'CSC 3347', title: 'Machine Learning and Data Mining', school: SSE, credits: 3, syllabus: 'Supervised and unsupervised learning algorithms for finding patterns in large datasets: classification, regression, clustering, association rules, model evaluation.' },
  { code: 'CSC 3351', title: 'Operating Systems', school: SSE, credits: 3, syllabus: 'Operating system structure, processes and threads, concurrency and synchronization, CPU scheduling, deadlocks, memory management and virtual memory, file systems.' },
  { code: 'CSC 3371', title: 'Computer Communications and Networks', school: SSE, credits: 3, syllabus: 'LAN and WAN technologies, the TCP/IP protocol stack, routing, transport protocols, and application protocols such as DNS, SMTP and HTTP.' },
  { code: 'CSC 3373', title: 'Cloud Computing', school: SSE, credits: 3, syllabus: 'Cloud architectures, virtualization, IaaS, PaaS and SaaS service models, deploying and managing applications in the cloud.' },
  { code: 'CSC 3374', title: 'Advanced and Distributed Programming Paradigms', school: SSE, credits: 3, syllabus: 'Client/server, service-oriented, multithreaded, functional and distributed programming in Python, JavaScript and Java.' },
  { code: 'CSC 4307', title: 'Agile Software Engineering and DevOps', school: SSE, credits: 3, syllabus: 'Agile methods such as Scrum, continuous integration and delivery, containers, and cloud-based team projects.' },
  { code: 'CSC 4308', title: 'Cyber Security', school: SSE, credits: 3, syllabus: 'Cryptography, authentication and access control, public key infrastructure, and security protocols such as TLS and IPsec.' },
  { code: 'CSC 4309', title: 'Enterprise Cloud and Mobile Application Architecture, Design and Development', school: SSE, credits: 3, syllabus: 'Full-stack, microservices-based and mobile-first application development through a team project.' },
  { code: 'CSC 4352', title: 'Big Data Analytics', school: SSE, credits: 3, syllabus: 'Building analytical models on massive datasets using parallel and distributed processing methods and tools.' },
  // School of Science and Engineering: Mathematics
  { code: 'MTH 1303', title: 'Calculus I: Differential and Integral Calculus', school: SSE, credits: 3, syllabus: 'Single-variable calculus: limits, continuity, derivatives, extrema, integration, trigonometric, logarithmic and exponential functions, integration techniques.' },
  { code: 'MTH 1304', title: 'Discrete Mathematics for Engineers', school: SSE, credits: 3, syllabus: 'Logic, sets, relations, functions, number representation, graphs and counting, and their use in probabilistic reasoning.' },
  { code: 'MTH 2301', title: 'Calculus II: Multivariable Calculus', school: SSE, credits: 3, syllabus: 'Vectors and surfaces, partial differentiation, multiple integrals and vector calculus, including Green\'s and Stokes\' theorems.' },
  { code: 'MTH 2304', title: 'Differential Equations', school: SSE, credits: 3, syllabus: 'First-order and higher-order differential equations, series solutions, Laplace transforms and numerical methods.' },
  { code: 'MTH 2320', title: 'Linear and Matrix Algebra', school: SSE, credits: 3, syllabus: 'Linear systems, linear transformations, matrix decomposition, determinants, subspaces, eigenvalues and eigenvectors, orthogonality, applications to computing and engineering.' },
  { code: 'MTH 3301', title: 'Probability and Statistics for Engineers', school: SSE, credits: 3, syllabus: 'Calculus-based probability and statistics: random variables, common distributions, expectation and variance, law of large numbers, central limit theorem, sampling distributions.' },
  // School of Business Administration
  { code: 'ACC 2301', title: 'Accounting Principles I', school: SBA, credits: 3, syllabus: 'Financial accounting cycle, recording transactions, adjusting entries, preparing financial statements, assets and liabilities.' },
  { code: 'ACC 2302', title: 'Accounting Principles II', school: SBA, credits: 3, syllabus: 'Continuation of financial accounting and introduction to managerial accounting: equity, cash flows, costing and budgeting.' },
  { code: 'ECO 2301', title: 'Microeconomics', school: SBA, credits: 3, syllabus: 'Supply and demand, consumer and producer behavior, market structures, prices, efficiency and market failures.' },
  { code: 'ECO 2302', title: 'Macroeconomics', school: SBA, credits: 3, syllabus: 'National income, growth, unemployment, inflation, money and banking, fiscal and monetary policy, open economy.' },
  { code: 'FIN 3301', title: 'Principles of Finance', school: SBA, credits: 3, syllabus: 'Financial management of businesses, linking accounting and economics: time value of money, valuation, risk and return, financial decisions.' },
  { code: 'FIN 3302', title: 'Money and Banking', school: SBA, credits: 3, syllabus: 'Monetary and banking policy, money supply, commercial banks, central banking and monetary stabilization.' },
  { code: 'FIN 3303', title: 'Corporate Financial Management', school: SBA, credits: 3, syllabus: 'Advanced ratio analysis, capital budgeting, capital structure, dividend policy, portfolio basics, mergers and dissolution.' },
  { code: 'GBU 2301', title: 'Business Statistics', school: SBA, credits: 3, syllabus: 'Descriptive statistics, probability, sampling distributions, confidence intervals and hypothesis testing for business.' },
  { code: 'MGT 3301', title: 'Principles of Management', school: SBA, credits: 3, syllabus: 'Management theory, planning, decision-making, organizing, leading and controlling, foundations of strategic management.' },
  { code: 'MGT 3302', title: 'Entrepreneurship', school: SBA, credits: 3, syllabus: 'Starting and financing a business, business plans, sources of capital and financial planning for new ventures.' },
  { code: 'MGT 3305', title: 'Organizational Behavior', school: SBA, credits: 3, syllabus: 'Personality, motivation, communication, leadership, teams, conflict and organizational culture.' },
  { code: 'MIS 3301', title: 'Management Information Systems', school: SBA, credits: 3, syllabus: 'Information systems concepts, computer-based technologies in organizations and how managers use information for decisions.' },
  { code: 'MKT 3301', title: 'Principles of Marketing', school: SBA, credits: 3, syllabus: 'Core marketing concepts, consumer behavior, segmentation, targeting and positioning, marketing mix, international and ethical marketing.' },
  { code: 'MKT 3302', title: 'Advertising and Promotion Management', school: SBA, credits: 3, syllabus: 'Planning and budgeting promotional campaigns, advertising, public relations and sales promotion.' },
  { code: 'MKT 3303', title: 'Consumer Behavior', school: SBA, credits: 3, syllabus: 'Consumer decision-making and how psychology, sociology and anthropology inform marketing decisions.' },
  { code: 'MKT 3304', title: 'Fundamentals of Services Marketing', school: SBA, credits: 3, syllabus: 'Service concepts, the services marketing mix, customer loyalty and service recovery.' },
  { code: 'SCM 3301', title: 'Introduction to Management Science', school: SBA, credits: 3, syllabus: 'Optimization and modeling: linear and integer programming, queuing, simulation and decisions under uncertainty.' },
  // School of Humanities and Social Sciences
  { code: 'COM 1301', title: 'Public Speaking', school: SHSS, credits: 3, syllabus: 'Preparing and delivering informative and persuasive speeches, audience analysis, organization, delivery and use of visual aids.' },
  { code: 'COM 2301', title: 'Professional Communication', school: SHSS, credits: 3, syllabus: 'Written and oral communication in professional settings: reports, presentations, meetings and workplace correspondence.' },
  { code: 'COM 3301', title: 'Public Relations Communication', school: SHSS, credits: 3, syllabus: 'Principles and practice of public relations, campaigns, media relations, crisis communication.' },
  { code: 'COM 3320', title: 'Communication Theories', school: SHSS, credits: 3, syllabus: 'Major theories of interpersonal, group, organizational and mass communication.' },
  { code: 'ENG 2301', title: 'Critical Thinking and Written Communication', school: SHSS, credits: 3, syllabus: 'Argumentative writing, analyzing arguments, integrating research sources and avoiding logical fallacies.' },
  { code: 'GEO 1301', title: 'Introduction to Geography', school: SHSS, credits: 3, syllabus: 'Human geography, spatial analysis and maps, development, migration and environmental issues.' },
  { code: 'HIS 1301', title: 'History of the Arab World', school: SHSS, credits: 3, syllabus: 'Arab history from the rise of Islam to the present, with a social and cultural focus.' },
  { code: 'HRD 3302', title: 'Ethics in Professional Contexts', school: SHSS, credits: 3, syllabus: 'Professional obligations and ethical theories applied to workplace cases, including cross-cultural issues.' },
  { code: 'HRD 3303', title: 'Training and Development', school: SHSS, credits: 3, syllabus: 'Assessing training needs, designing and evaluating development programs, technology in training.' },
  { code: 'INS 2301', title: 'Theories of International Relations', school: SHSS, credits: 3, syllabus: 'Realism, liberalism, Marxism and constructivism; power, sovereignty and the international system.' },
  { code: 'INS 2302', title: 'International Organizations', school: SHSS, credits: 3, syllabus: 'States, NGOs and other actors in global governance, with emphasis on the United Nations.' },
  { code: 'INS 3303', title: 'International Law', school: SHSS, credits: 3, syllabus: 'Sources of international law, sovereignty, international courts, human rights and environmental law.' },
  { code: 'PSY 1301', title: 'Introduction to Psychology', school: SHSS, credits: 3, syllabus: 'Major areas and models of psychology: development, learning, memory, emotion and personality.' },
  { code: 'PSY 2301', title: 'Applied Psychology to Culture', school: SHSS, credits: 3, syllabus: 'How culture shapes thinking, feeling and behavior, in multicultural settings.' },
  { code: 'PSY 2302', title: 'Cognitive Sciences and Cognitive Psychology', school: SHSS, credits: 3, syllabus: 'Perception, attention, problem solving, decision-making and language, linking mind and brain.' },
  { code: 'PSY 3301', title: 'Child and Adolescent Psychology', school: SHSS, credits: 3, syllabus: 'Cognitive, emotional, social and physical development from infancy through adolescence.' },
  { code: 'PSY 3302', title: 'Social and Organizational Psychology', school: SHSS, credits: 3, syllabus: 'Social influence on attitudes and behavior, applied to people in work organizations.' },
  { code: 'SSC 1310', title: 'Introduction to Anthropology', school: SHSS, credits: 3, syllabus: 'Cultural anthropology, ethnographic methods and ethics, with links to Morocco and the MENA region.' },
  { code: 'SSC 2301', title: 'Arab Society', school: SHSS, credits: 3, syllabus: 'Shared and regional cultural practices and beliefs across the Arab world and contemporary issues.' },
  { code: 'STA 2301', title: 'Introduction to Statistics', school: SHSS, credits: 3, syllabus: 'Organizing data, central tendency and dispersion, probability, correlation, regression, descriptive and inferential statistics.' },
];

// Undergraduate majors by school (AUI Academic Catalog 2024-2025)
export const majors = {
  SSE: ['Computer Science', 'Engineering and Management Science', 'General Engineering', 'Renewable Energy Systems Engineering'],
  SBA: ['Business Administration'],
  SHSS: ['International Studies', 'Communication Studies', 'Environmental Studies and Sustainability', 'Psychology', 'Territorial Planning and Management', 'Human Resource Development'],
};
