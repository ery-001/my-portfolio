// Everything the site says lives here. Edit this file, not the components.

export const person = {
  name: ["Erioluwa", "Ajayi"],
  role: "Full-stack and DevOps engineer",
  intro:
    "I build whole systems, from the database to the last pixel. So far: an award-winning health patch, a coach booking service, an X-ray model and a tool for shipping other people’s code.",
  github: "https://github.com/ery-001",
  linkedin: "https://www.linkedin.com/in/ajayiery",
  // Shown publicly. The contact form saves to the database and doesn't use it, except as a fallback.
  email: "ajayiery@gmail.com",
  // Phone number removed from this copy.
  cv: "/erioluwa-ajayi-cv.pdf",
};

// The About section, straight after the name. Every fact here is also shown, with its source, further down.
export const about = {
  lead: "I build whole products, not just parts of them: the code on the device, the backend, the model, the app, and the pipeline that ships it.",
  story: [
    "I studied Computer Science at Thomas Adewumi University in Kwara State and graduated in 2026. Before I finished, I was already working: as a full-stack engineer at Waterpoints Multiconcepts, a software engineer at Pavilion Labs and Nairanest Finance, and an AI researcher at the university. I also served as Assistant Software Director of NACOS, the computing students’ association.",
    "My best-known work is MedPatch, a wearable patch that looks for early signs of illnesses like malaria and diabetes. As the team’s lead software engineer, I built all of its software, from the circuits and microcontroller code to the APIs, the machine learning model and the app. Our team came second of 102 at the AFRETEC-UNILAG Innovation-in-Health Challenge, won a ₦1.5m grant, reached the grand finale of the NextGen Innovation Challenge in London, and became a company, MedPatch Technologies Ltd, which I co-founded.",
    "Today I’m a software engineer at Pavilion Labs, building full-stack applications, APIs and the pipelines that ship them. On the infrastructure side I work with AWS, Docker, Kubernetes and Helm, Terraform and Ansible, Jenkins, GitHub Actions and GitLab CI, and Prometheus and Grafana for monitoring. I hold IBM’s DevOps and Software Engineering professional certificate and a technical writing certificate, so I document what I build. I’m based in Abuja, Nigeria.",
  ],
  highlights: [
    { value: "2nd of 102", label: "teams at the AFRETEC-UNILAG Innovation-in-Health Challenge, 2025" },
    { value: "₦1.5m", label: "grant won by Team MedPatch" },
    { value: "Finalist", label: "NextGen Innovation Challenge grand finale, London, 2026" },
    { value: "Co-founder", label: "MedPatch Technologies Ltd" },
    { value: "88%", label: "of abnormal X-rays caught by my fracture detection model" },
    { value: "IBM", label: "DevOps and Software Engineering professional certificate, 2026" },
    { value: "BSc", label: "Computer Science, Thomas Adewumi University, 2026" },
  ],
};

export type Project = {
  id: string;
  name: string;
  line: string;
  body: string;
  facts: { value: string; label: string }[];
  stack: string;
  link?: { href: string; label: string };
  note?: string;
};

// Order matters: each project is paired with a particle scene of the same index.
export const projects: Project[] = [
  {
    id: "patch",
    name: "MedPatch",
    line: "A wearable patch that looks for disease early",
    body: "Tiny needles read markers in the fluid just under the skin, and machine learning looks for early signs of illnesses like malaria and diabetes. I built all the software: the microcontroller code and serial reader that take data off the patch, the APIs, the model and the app. Oluwatodunni Obafemi led our team of four, with two nursing researchers.",
    facts: [
      { value: "2nd", label: "of 102 teams in the AFRETEC-UNILAG health challenge" },
      { value: "₦1.5m", label: "grant won by the team" },
      { value: "2026", label: "NextGen Innovation Challenge grand finalist" },
    ],
    stack: "C++, Arduino, ESP32, Node.js, FastAPI, React Native",
    link: { href: "https://tau.edu.ng/news-page.php?i=336", label: "Read the announcement" },
    note: "Working prototype, now a company: MedPatch Technologies Ltd, which I co-founded.",
  },
  {
    id: "road",
    name: "EKSTA Booking",
    line: "Coach tickets for Ekiti State, from seat map to boarding gate",
    body: "Passengers pick a date, pay and choose a seat. Staff scan the QR pass at the door. Two people can never buy the same seat, because the database refuses it, not just the interface.",
    facts: [
      { value: "15", label: "seats on every coach, each sold once" },
      { value: "3", label: "staff roles, checked on every action" },
      { value: "90%", label: "refund a day ahead, sent automatically" },
    ],
    stack: "Next.js, TypeScript, PostgreSQL, Prisma, Paystack",
    note: "Pre-launch. Fares and timetables are still provisional.",
  },
  {
    id: "bone",
    name: "Fracture detection",
    line: "A model that reads hand and wrist X-\u2060rays, and shows where it looked",
    body: "DenseNet121 with an attention layer, trained on Stanford’s MURA dataset. I tuned it to miss as little as possible. The price is false alarms: only about half of its flags are right, so it is research, not a diagnosis.",
    facts: [
      { value: "88%", label: "of abnormal X-rays caught" },
      { value: "52%", label: "of its flags are correct" },
      { value: "1,119", label: "unseen test images" },
    ],
    stack: "Python, TensorFlow, OpenCV, Grad-CAM",
    link: { href: "https://github.com/ery-001/hand-wrist-fracture-detection", label: "Read the code" },
  },
  {
    id: "ship",
    name: "DevDeploy",
    line: "Connect a GitHub repo, get a running app",
    body: "It builds your Dockerfile, ships it to Kubernetes and hands back a URL. If a build fails, the last healthy release stays up. If a good build turns out bad, one click rolls it back.",
    facts: [
      { value: "3", label: "environments, with approval for production" },
      { value: "4", label: "team roles, enforced in the API" },
      { value: "1", label: "click to roll back" },
    ],
    stack: "FastAPI, Next.js, Docker, Kubernetes, PostgreSQL, Redis",
    link: { href: "https://github.com/ery-001/genesis-devdeploy", label: "Read the code" },
    note: "Runs on a local cluster. Cloud deploys are still mocked.",
  },
];

// href is optional: without one the entry shows as plain text.
export const more: { name: string; what: string; href?: string; year: string }[] = [
  { name: "Face Recognition", what: "Names registered people live on a webcam feed and marks everyone else as unknown, with Python and OpenCV", year: "2025" },
  { name: "Promage", what: "Project management API with live task updates over WebSockets", href: "https://github.com/ery-001/project-management-system", year: "2025" },
  { name: "JWT Auth", what: "Sign-up, email activation and password reset, ready to drop into Django", href: "https://github.com/ery-001/Authentication-BasicAuth-SImpleJWT", year: "2025" },
  { name: "Social Network", what: "A social networking platform with sign-in, feeds, friend requests, groups and media uploads", year: "2024" },
];

// Each tool is listed with the work that proves it.
export const tools = [
  { name: "Next.js", used: ["EKSTA Booking", "DevDeploy", "Waterpoints", "Nairanest", "This site"] },
  { name: "TypeScript", used: ["EKSTA Booking", "DevDeploy", "This site"] },
  { name: "Node.js", used: ["MedPatch", "Waterpoints", "Nairanest"] },
  { name: "FastAPI", used: ["DevDeploy", "MedPatch", "Waterpoints", "Nairanest"] },
  { name: "React Native", used: ["MedPatch", "Waterpoints"] },
  { name: "PostgreSQL", used: ["EKSTA Booking", "DevDeploy", "Waterpoints", "Nairanest"] },
  { name: "Docker", used: ["DevDeploy", "Waterpoints", "Nairanest"] },
  { name: "Kubernetes", used: ["DevDeploy"] },
  { name: "AWS", used: ["Nairanest"] },
  { name: "TensorFlow", used: ["Fracture detection"] },
  { name: "Three.js", used: ["This site"] },
  { name: "Python", used: ["MedPatch", "Fracture detection", "DevDeploy", "Promage", "JWT Auth", "Face Recognition"] },
];

// Newest first. A section stays hidden until it has an entry.
export type Entry = { title: string; org?: string; what?: string; when?: string; href?: string };
export const experience: Entry[] = [
  { title: "Co-Founder", org: "MedPatch Technologies Ltd", what: "The company behind the MedPatch wearable above." },
  { title: "Software Engineer", org: "Pavilion Labs", what: "Full-stack applications, REST APIs and the pipelines that ship them.", when: "Apr 2026 – now" },
  { title: "Software Engineer", org: "Nairanest Finance", what: "A loan approval system with one-time-password sign-in, a custom CMS, and automated releases to AWS.", when: "Jun – Aug 2026" },
  { title: "AI Researcher", org: "Thomas Adewumi University", what: "Undergraduate research behind the fracture detection model above.", when: "Jan – Aug 2026" },
  { title: "Full Stack Engineer", org: "Waterpoints Multiconcepts", what: "A learning platform for web and mobile, with AI that processes documents and drafts assessments.", when: "Sep 2025 – Nov 2026" },
  { title: "Student Intern", org: "Ekiti State Water and Sanitation Regulatory Agency", when: "Aug – Nov 2025" },
  { title: "Assistant Software Director", org: "NACOS, the computing students’ association, Thomas Adewumi University", when: "Nov 2024 – Jul 2025" },
  { title: "Student Intern", org: "Ekiti State Bureau of ICT", when: "Aug – Nov 2024" },
];
export const education: Entry[] = [
  { title: "BSc Computer Science", org: "Thomas Adewumi University, Kwara State", when: "2022 – 2026" },
];
export const awards: Entry[] = [
  { title: "NextGen Grand Finalist", org: "National Board for Technology Incubation (NBTI)", what: "For MedPatch, at the NextGen Innovation Challenge. The grand finale was in London.", when: "2026" },
  {
    title: "First runner-up",
    org: "AFRETEC-UNILAG Innovation-in-Health Challenge",
    what: "With Team MedPatch, second of 102 teams from 24 universities.",
    when: "June 2025",
    href: "https://tau.edu.ng/news-page.php?i=336",
  },
];
// The row of cards under the awards. A card without an image shows the drawn trophy.
export type Card = { title: string; what: string; href?: string; image?: { src: string; width: number; height: number; alt: string; whole?: boolean } };
export const cards: Card[] = [
  {
    title: "NextGen Grand Finalist",
    what: "NBTI, 2026",
    image: {
      src: "/nextgen-award.jpg", width: 800, height: 450,
      alt: "Award plaque presented to MedPatch for reaching the grand finale of the NextGen Innovation Challenge 2026",
    },
  },
  {
    title: "Second prize, ₦1.5m",
    what: "AFRETEC-UNILAG finale, 2025",
    href: "https://tau.edu.ng/news-page.php?i=336",
    image: {
      src: "/medpatch-team.jpg", width: 900, height: 472,
      alt: "Team MedPatch on stage, holding a large cheque marked second team prize, 1,500,000 naira",
    },
  },
  {
    title: "IBM DevOps certificate",
    what: "14 courses, 2026",
    href: "https://cognitiveclass.ai/certificates/b8a7596c-d422-4188-aa38-865b97b5cd79",
    image: {
      src: "/ibm-devops-certificate.jpg", width: 1200, height: 870, whole: true,
      alt: "IBM DevOps and Software Engineering Professional Certificate, awarded to Ajayi Erioluwa",
    },
  },
];
// Add href with the credential link to each one so visitors can verify it.
export const certifications: Entry[] = [
  {
    title: "DevOps and Software Engineering",
    org: "IBM Professional Certificate",
    what: "14 courses, from Agile and testing to application security and monitoring, with a capstone project.",
    when: "Oct 2026",
    href: "https://cognitiveclass.ai/certificates/b8a7596c-d422-4188-aa38-865b97b5cd79",
  },
  { title: "Scalable Web Applications on Kubernetes", org: "IBM, on Cognitive Class", when: "Oct 2026", href: "https://courses.cognitiveclass.ai/certificates/1d20c51a1a654f0a925ec45c8225a5c3" },
  { title: "Docker Essentials", org: "IBM, on Cognitive Class", when: "Oct 2026", href: "https://courses.cognitiveclass.ai/certificates/4fc8069af3c04e6a826370d956477641" },
  { title: "Technical Writing Essentials", org: "Alison", when: "Oct 2026" },
  { title: "Introduction to Modern Database Systems", org: "Saylor Academy, CS403", when: "Aug 2026" },
  { title: "Microsoft Office Specialist", org: "Microsoft, Excel 2013", when: "Jun 2019" },
];
