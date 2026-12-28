/* ═══════════════════════════════════════════════════════════════════
   ORG India: SITE CONTENT  (assets/js/data.js)
   All the words, lists and people shown by the JavaScript-built parts of the site live here.
   You can edit text in this file without touching any other code. Keep the quotes and commas as they are.

   WHAT IS IN HERE            WHERE IT SHOWS
     contact ................ footer, contact page, case pages
     sectors, methods ....... Work page filters, Services page
     projects ............... Work page, home page, case pages
     clientGroups ........... Work page (Clients & Partners)
     updates ................ home "What's new", Updates page, Events & Media
     blogs, insights ........ home cards and Events & Media
     perspectives ........... Events & Media
     roles .................. Careers page
     team ................... About page (team + pop-up profiles)
     journey ................ About page timeline

   Page headings and fixed paragraphs are NOT here: they are in the .html files.
   Menu items are in main.js (MENUS).
   Sources: ORG India Website Designer Brief (11 Dec 2026) and orgindia.com.
   Items marked sample:true are design-sample copy from the brief and need client approval.
   ═══════════════════════════════════════════════════════════════════ */
window.ORG = {
  /* ───── CONTACT DETAILS ───── */
  /* Used in the footer, contact page, case pages and the email fallback of the forms. Change the phone, email, address or branch list here and it updates everywhere. */
  contact: {
    email: "priyashi@softoffice.com",
    phone: "+91 33 2283 0663 / 0742",
    address: ["Operations Research Guild India Private Limited", "32/1, Broad Street", "Kolkata 700019, India"],
    branches: ["Kolkata", "Vadodara", "Mumbai", "Pune", "New Delhi"]
  },

  /* ───── SECTORS ───── */
  /* Shown on the Work page (sector tiles + gallery filter) and Services. id = short code used by projects below; name = label shown; icon = one of the icon names in main.js (landmark, cart, plane, people, leaf, pulse, chip). */
  sectors: [
    { id: "govt", name: "Government & Public Policy", icon: "landmark" },
    { id: "fmcg", name: "FMCG & Retail", icon: "cart" },
    { id: "infra", name: "Infrastructure & Transport", icon: "plane" },
    { id: "dev", name: "Development & Social Impact", icon: "people" },
    { id: "rural", name: "Rural and Agriculture", icon: "leaf" },
    { id: "health", name: "Pharmaceutical and Healthcare", icon: "pulse" },
    { id: "tech", name: "Technology & Digital Services", icon: "chip" }
  ],

  /* ───── RESEARCH METHODS ───── */
  /* Options of the "All methods" filter on the Work page. A project's "method" must match one of these exactly. */
  methods: ["Survey", "M&E", "Tracer study", "Impact assessment", "Customer satisfaction"],

  /* ───── PROJECTS (Work page, home page, case pages) ───── */
  /* One block per study. id = used in the page address (case.html?id=...); sector = a sector id above; method = a method above; the first 8 projects appear on the home page and all of them in the Work page carousel and gallery; fy = financial year (leave "" if unknown). */
  /* To add a project: copy one block, give it a new unique id, and fill every field. To remove one: delete its block. */
  projects: [
    { id: "aai-csi", client: "Airports Authority of India", title: "Customer Satisfaction Survey, 58 Airports", sector: "infra", method: "Customer satisfaction", fy: "2026-27", scale: "80,000+ flyers over two years",
      summary: "Ongoing survey covering more than 80,000 passengers across domestic and international terminals.",
      question: "How satisfied are passengers with services and facilities at each airport, and where should the Authority act first?",
      coverage: "58 airports; 80,000+ flyers over two years", spotlight: true },
    { id: "strive", client: "Ministry of Skill Development / Deloitte", title: "STRIVE ITI Trainees Study", sector: "dev", method: "Tracer study", fy: "2025-26", scale: "7,035 graduates and 150 employers",
      summary: "Nationwide fieldwork among ITI graduates and employers to assess career outcomes under the STRIVE skills programme.",
      question: "What employment outcomes did ITI graduates experience?",
      coverage: "7,035 graduates and 150 employers", spotlight: true },
    { id: "pngrb-csat", client: "Gas Distribution Companies (PNGRB Guidelines)", title: "Customer Satisfaction Survey as per PNGRB Guidelines", sector: "infra", method: "Customer satisfaction", fy: "2025-26", scale: "Several gas distribution companies",
      summary: "Customer satisfaction surveys conducted as per PNGRB Guidelines for several Gas Distribution Companies.",
      question: "How satisfied are piped-gas consumers, measured to regulator-prescribed guidelines?",
      coverage: "Several gas distribution companies", spotlight: true },
    { id: "pmuy", client: "DMEO, NITI Aayog (consortium with Deloitte)", title: "Evaluation Study of Pradhan Mantri Ujjwala Yojana", sector: "govt", method: "M&E", fy: "2025-26", scale: "PMUY & targeted subsidy sub-scheme",
      summary: "Evaluation of the PMUY scheme and the Targeted Subsidy to PMUY Consumers sub-scheme, as a consortium partner with Deloitte.",
      question: "How effective are PMUY and its targeted subsidy for beneficiary households?",
      coverage: "PMUY scheme and Targeted Subsidy sub-scheme", spotlight: true },
    { id: "suraksha", client: "Crop insurance schemes (PMFBY & RWBCIS)", title: "Project Suraksha: 360-degree Impact Assessment", sector: "rural", method: "Impact assessment", fy: "2025-26", scale: "PMFBY & RWBCIS, pan-India",
      summary: "360-degree impact assessment of the Pradhan Mantri Fasal Bima Yojana and the Restructured Weather Based Crop Insurance Scheme.",
      question: "What impact have crop insurance schemes had on farmers across India?",
      coverage: "PMFBY and RWBCIS", spotlight: true },
    { id: "pmusp", client: "DMEO, NITI Aayog", title: "Evaluation of PM-USP Scheme", sector: "govt", method: "M&E", fy: "2025-26", scale: "National scheme evaluation",
      summary: "Evaluation study of the Pradhan Mantri Uchchatar Shiksha Protsahan (PM-USP) Scheme for DMEO, NITI Aayog.",
      question: "How is the PM-USP scheme performing against its objectives?",
      coverage: "PM-USP scheme", spotlight: true },
    { id: "wb-punjab", client: "World Bank", title: "Punjab Road User Satisfaction Survey", sector: "infra", method: "Survey", fy: "", scale: "9,760 interviews",
      summary: "Road user satisfaction survey for the World Bank in Punjab.",
      question: "How satisfied are road users with the state's road network?",
      coverage: "9,760 interviews", spotlight: true },
    { id: "brap", client: "DPIIT, Government of India", title: "BRAP 2022 Feedback Study", sector: "govt", method: "Survey", fy: "2022", scale: "59,400 business units",
      summary: "Feedback survey for the Business Reform Action Plan 2022 across states and union territories.",
      question: "Have business reforms made a difference for the businesses they target?",
      coverage: "59,400 business units across 36 states and UTs", spotlight: true },
    { id: "accsdp", client: "World Bank / Assam Government", title: "ACCSDP Baseline and Monitoring", sector: "dev", method: "M&E", fy: "", scale: "54,000 citizens and government offices",
      summary: "Baseline and monitoring surveys covering governance and public service delivery in Assam.",
      question: "How are citizens experiencing public service delivery, and how is it changing over time?",
      coverage: "54,000 citizens and government offices", spotlight: true },
    { id: "ev-bus", client: "Megha Engineering and Infrastructure Ltd", title: "EV Bus Passenger Research, 25 Cities", sector: "infra", method: "Survey", fy: "2026", scale: "5,000+ passengers across 25 cities",
      summary: "Survey among inter-city bus passengers to design an enhanced service using electric buses.",
      question: "What do inter-city passengers expect from an EV bus service?",
      coverage: "25 cities; 5,000+ passengers", spotlight: true },
    { id: "ageing-2025", client: "HelpAge India", title: "Survey on Ageing in India, 2025", sector: "dev", method: "Survey", fy: "2025", scale: "4,000+ respondents, 10 cities",
      summary: "A study of intergenerational bonds and the emotional and psychological dimensions of ageing across metro and non-metro cities.",
      question: "How do older people and their families experience care, connection and challenge?",
      coverage: "4,000+ respondents across 10 urban cities", spotlight: true },
    { id: "cor", client: "DPIIT, Government of India", title: "Measurement of Cost of Regulation in India", sector: "govt", method: "Survey", fy: "", scale: "Nationwide business survey",
      summary: "Survey to measure the administrative cost of regulation for businesses in India.",
      question: "What does it cost businesses to comply with regulation?",
      coverage: "Nationwide", spotlight: true },
    { id: "tpcodl", client: "TP Central Odisha Distribution Company", title: "Electricity Customer Satisfaction Survey", sector: "infra", method: "Customer satisfaction", fy: "", scale: "Multiple customer segments",
      summary: "Customer satisfaction survey across different consumer segments of an electricity distribution company.",
      question: "How satisfied are electricity customers across segments?",
      coverage: "Different user segments", spotlight: true },
    { id: "coal", client: "Adani Enterprises Ltd", title: "Customer's Voice Survey on Coal Business in India", sector: "tech", method: "Survey", fy: "", scale: "B2B customer survey",
      summary: "Customer voice survey on the coal business in India for a leading enterprise.",
      question: "What do customers value, and where do they see gaps, in the coal supply business?",
      coverage: "India", spotlight: true }
  ],

  /* ───── CLIENT GROUPS (Work page, "Clients & Partners") ───── */
  /* Each group has a title and a list of names. */
  clientGroups: [
    { title: "Government", items: ["Airports Authority of India", "DPIIT", "Ministry of Skill Development and Entrepreneurship", "Ministry of DoNER", "NITI Aayog", "Assam Government"] },
    { title: "Development agencies and multilaterals", items: ["World Bank", "WWF", "NABARD"] },
    { title: "Corporate and consulting", items: ["Deloitte Touche Tohmatsu India", "ITC"] }
  ],

  /* ───── UPDATES / NEWS (home "What's new", Updates page, Events & Media) ───── */
  /* id = page address (update.html?id=...); year + sector drive the filters; excerpt = short card text; body = list of paragraphs on the full article page. */
  /* The newest items should come first: the first 4 appear in the home hero panel, the first 3 as cards on the home page. */
  updates: [
    { id: "aai-renewal", year: 2026, sector: "Infrastructure & Transport", title: "ORG India Awarded Renewal of Airports Authority of India CSI Programme",
      excerpt: "ORG India will continue to lead the Customer Satisfaction Index programme across 58 domestic and international airports for a further two-year cycle, covering more than 80,000 passenger interviews annually.",
      body: ["ORG India will continue to lead the Customer Satisfaction Index programme across 58 domestic and international airports for a further two-year cycle, covering more than 80,000 passenger interviews annually.", "The programme gives the Airports Authority of India a consistent, traceable measure of passenger experience, so that service improvements can be prioritised with evidence."] },
    { id: "digital", year: 2026, sector: "Technology & Digital Services", title: "ORG India Expands Digital Transformation Initiatives", sample: true,
      excerpt: "New investments in computer vision, AI-enabled validation and real-time dashboards across ORG's field-to-insight workflow.",
      body: ["ORG India is extending its use of computer vision, AI-enabled validation and real-time dashboards across its field-to-insight workflow.", "The aim is simple: faster, more traceable research that clients can trust and act on."] },
    { id: "sustain", year: 2025, sector: "Infrastructure & Transport", title: "ORG India Launches Sustainability Program for Airports", sample: true,
      excerpt: "A new programme to help airport operators measure and improve the passenger experience of sustainability initiatives.",
      body: ["ORG India has launched a research programme to help airport operators understand how passengers perceive and respond to sustainability initiatives.", "Details of the programme will be published here once approved by ORG India."] },
    { id: "ev-bus", year: 2026, sector: "Infrastructure & Transport", title: "EV Bus Passenger Research Concludes Across 25 Cities",
      excerpt: "A study of 5,000 passengers across 25 cities has concluded, informing the design of an enhanced inter-city service using electric buses.",
      body: ["ORG India has concluded a passenger study across 25 cities, covering more than 5,000 passengers of inter-city bus services.", "The research was commissioned to inform the design of an enhanced service using electric buses, and examined what travellers expect on comfort, reliability, safety and price."] },
    { id: "nigeria", year: 2025, sector: "FMCG & Retail", title: "ORG India Celebrates First Retail Audit Report in Nigeria",
      excerpt: "In collaboration with INICIO Insight and Consulting, the first comprehensive retail audit report for the Nigerian market has been released.",
      body: ["In a successful collaboration with INICIO Insight and Consulting, the first comprehensive retail audit report for the Nigerian market has been officially released.", "The milestone marks ORG India's entry into the West African market and extends an international footprint that already includes retail audit operations in Nepal and Sri Lanka."] },
    { id: "ageing", year: 2025, sector: "Development & Social Impact", title: "HelpAge India's Survey on Ageing in India, 2025, Released",
      excerpt: "The study spans 4,000+ respondents across 10 urban cities, exploring the emotional and relational dimensions of intergenerational bonds.",
      body: ["HelpAge India's 2025 Survey on Ageing in India, fielded by ORG India, encompassed over 4,000 respondents across 10 urban cities, both metro and non-metro.", "It looks at the emotional, relational and psychological dimensions of intergenerational bonds, highlighting both enduring family ties and persistent challenges."] }
  ],

  /* ───── BLOG POSTS (cards on the home page) ───── */
  /* id also picks the picture (see TOPIC in main.js); cat = small label under the title. */
  blogs: [
    { id: "traceability", cat: "Retail Research", title: "Why Traceability Is the New Currency of Research Trust", excerpt: "As AI augments every stage of the research pipeline, the ability to trace a finding back to a verified respondent has become the defining marker of credibility.", date: "12 July 2026", read: "6 min read", art: 1 },
    { id: "computer-vision", cat: "Retail Research", title: "Computer Vision in Retail Audits: A Practical View", excerpt: "Image-based shelf measurement has matured from a curiosity to a production capability. Here is what works, what doesn't, and where the human auditor remains indispensable.", date: "12 July 2026", read: "6 min read", art: 2 },
    { id: "tier-cities", cat: "Retail Research", title: "Field Research in Tier 2 and Tier 3 Cities: What's Changing", excerpt: "The story of Indian consumption is increasingly being written outside the metros. Field research design has to keep up.", date: "12 July 2026", read: "6 min read", art: 3 }
  ],

  /* ───── INSIGHTS ARCHIVE (Events & Media page) ───── */
  /* Three article cards: title, summary and cat (label). */
  insights: [
    { title: "The New Research Infrastructure: Integrating Field Intelligence, Data Science and AI", summary: "How a nationwide field network, data science teams and AI-enabled validation combine into one research system.", cat: "Report" },
    { title: "What Large-Scale Business Feedback Reveals About Regulatory Reform", summary: "Lessons from feedback surveys of tens of thousands of business units on the pace and experience of reform.", cat: "Report" },
    { title: "What 80,000+ Passenger Responses Reveal About Airport Experience", summary: "What two years of passenger satisfaction data say about what travellers value most in an airport.", cat: "Article" }
  ],

  /* ───── LEADERSHIP PERSPECTIVES (Events & Media page) ───── */
  /* Author, role and article title shown as small cards. */
  perspectives: [
    { author: "Sukanya Pal", role: "Director", title: "Understanding Consumers Across Markets" },
    { author: "Abhik Gupta", role: "Director, Academic, Mentor, Consultant", title: "Research Across Markets: Why Context Matters" },
    { author: "Tapan Bose", role: "Managing Director", title: "From Data to Decision: The Role of Data Science in Large-Scale Research" }
  ],

  /* ───── CAREERS: OPEN ROLES (Careers page) ───── */
  /* title, loc (location), exp (experience), resp (one-line responsibility). The "Apply now" button opens the contact form with the role filled in. */
  roles: [
    { title: "Research Manager", loc: "Kolkata / Mumbai / Delhi NCR", exp: "5\u20138 years", resp: "Lead study design and delivery." },
    { title: "Data Analyst", loc: "Kolkata / Mumbai", exp: "2\u20135 years", resp: "Validate datasets and develop dashboards." },
    { title: "Field Operations Manager", loc: "Multiple locations across India", exp: "5+ years", resp: "Coordinate field teams and quality checks." }
  ],

  /* ───── TEAM (About page accordion + profile pop-ups) ───── */
  /* Group name = accordion heading. Each person: name, role, cred (qualifications), bio (pop-up text), photo (optional image path; initials are shown when there is none). */
  team: {
    "Board of Directors": [
      { name: "Amit Roy", photo: "assets/img/team/amit-roy.jpg", role: "Chairperson", cred: "BE, PGDM (IIM Calcutta), LLB", bio: "Over three decades in market research and consulting. Past President, AC Nielsen ORG MARG; Manager, Management Consultancy, S.B. Billimoria & Co; Senior Engineer-Projects, Eicher Goodearth Ltd. and Tata Motors." },
      { name: "Tapan Bose", photo: "assets/img/team/tapan-bose.jpg", role: "Managing Director", cred: "BSc (Calcutta University), MBA", bio: "Over 25 years in market research. Past Executive Director, Data Science, Nielsen; Research Director, ORG-MARG." },
      { name: "Amrita Biswas", photo: "assets/img/team/amrita-biswas.jpg", role: "Director", cred: "BSc (Calcutta University), MBA (Madras University)", bio: "Over 25 years in market research. Past Executive Director, IPSOS; Director, Nielsen; Research Director, ORG-MARG." },
      { name: "Chandramouli Guin", photo: "assets/img/team/chandramouli-guin.jpg", role: "Director", cred: "B.Com, ICWA, MBA", bio: "Over 20 years in market research. Director, Nielsen; Director, MRSS; Research Director, ORG-MARG; Consultant, S.B. Billimoria & Co." },
      { name: "Devasis Gupta", photo: "assets/img/team/devasis-gupta.jpg", role: "Director", cred: "B.Tech (IIT Kharagpur), PGDM (IIM Calcutta)", bio: "Over 40 years in software and consulting. Past Managing Director, Binary Fusion International; Management Consultancy at ABC Consultants, Grindlays Bank, Maser and Operations Research Group." },
      { name: "Ravish Khare", role: "Director", cred: "BA (Math, Eco), MBA", bio: "Former Chief Data Science Officer, Vumonic; Director, Data Science, Nielsen; Associate Director, ORG-MARG. Holds a US patent for an eCommerce estimation model." },
      { name: "Sukanya Pal", photo: "assets/img/team/sukanya-pal.png", role: "Director", cred: "MSc (Eco) Calcutta University, MBA Jadavpur University", bio: "Over 25 years in market research. Past Executive Director, IPSOS; Client Service Head, Retail Measurement Services, Nielsen; VP, ORG-MARG." }
    ],
    "Advisors": [
      { name: "Prof. Asok Banerjee", role: "Senior Professor, IEM", cred: "", bio: "Dean, Heritage Business School; Programme Coordinator, NIS Sparta Business Academy; HOD, IISWBM; Dean, Institute of Modern Management." },
      { name: "Dr. P.M. Gujarathi", role: "Advisor", cred: "PhD, Agronomy (Patrice Lumumba University, Russia)", bio: "Former VP, Admin, Nielsen; VP, Social Research, Nielsen; GM, Social & Public Systems Research, ORG-MARG." },
      { name: "Shri Sraban Kumar Singh", role: "Advisor", cred: "BSc, MBA", bio: "Former Head of Field Operations for SE Asia, Middle East and Africa, Nielsen." },
      { name: "Shri Sisir Kumar Neogi", role: "Secretary General, Institution of Public Health Engineers, India", cred: "BE, MEPH", bio: "Member, Arsenic & Fluoride Taskforce Committee, Govt. of West Bengal; Member, West Bengal Housing Board." },
      { name: "Shri Gautam B. Pandya", role: "Advisor", cred: "BSc, MBA", bio: "Former General Manager, Pharmaceutical Research, ORG-MARG." },
      { name: "Shri A.M. Jadeja", role: "Advisor", cred: "BSc", bio: "Former Head of West Zone Field Operations, Nielsen India; Supervisory Lead, Nielsen Sri Lanka." }
    ],
    "Consultants": [
      { name: "Abhik Gupta", role: "Director, Academic, Mentor, Consultant", cred: "", bio: "Profile copy to be supplied and approved by ORG India before publication." },
      { name: "Smaran Roychaudhury", role: "Technical Associate", cred: "BE (Mech), MTech (Ind Engg, IIT KGP)", bio: "40 years of experience. Specialisation: production process and project management." },
      { name: "Debjit Biswas", role: "Technical Associate", cred: "BTech (Elect), IIT Kanpur", bio: "25 years of experience. Specialisation: IT and software applications." },
      { name: "Parthasarathy Sahoo", role: "Technical Associate", cred: "BSc, MCA", bio: "25 years of experience. Specialisation: cloud architecture and DBA applications." },
      { name: "R.D. Maisuria", role: "Technical Associate", cred: "BSc, BE Electronics", bio: "40 years of experience in software application development for market research, large-volume data analysis and cloud-based governance platforms; developed the system for retail audit data processing." }
    ]
  },

  /* ───── JOURNEY TIMELINE (About page) ───── */
  /* y = year label, t = heading, d = description; now:true highlights the entry (the orange "current era" marker). */
  journey: [
    { y: "1962", t: "Operations Research Group", d: "Founded by Dr. Vikram Sarabhai, with a mission to bring statistical rigour and modern computing to Indian business and governance." },
    { y: "1963\u20131990", t: "Building the Discipline", d: "Pioneered retail audits in India. Established ORG as the country's foremost market research institution." },
    { y: "1991\u20132001", t: "Establishing ORG-MARG", d: "A period of restructuring and management transition led to the merger of ORG and MARG, forming ORG-MARG. Retail audits were established in Nepal, Bangladesh and Sri Lanka." },
    { y: "2002", t: "AC Nielsen ORG-MARG", d: "AC Nielsen acquired ORG-MARG in India to form AC Nielsen ORG-MARG, creating a dominant market research entity." },
    { y: "2004", t: "Re-established", d: "Senior professionals came together to re-establish ORG India. Same founding mission. New tools. New era.", now: true },
    { y: "2020\u2013Present", t: "Modern Intelligence", d: "Field network of 51 locations across India with international expansion into Bangladesh, Sri Lanka and Nepal. Collaboration in Nigeria; shop census and retail audit started in the country." }
  ]
};
