// Everything the site says lives here. Edit this file, not the components.

export const person = {
  name: ["Ajayi", "Erioluwa"],
  role: "Full-stack developer",
  intro:
    "I build whole systems, from the database to the last pixel. So far: an award-winning health patch, a coach booking service, an X-ray model and a tool for shipping other people’s code.",
  github: "https://github.com/ery-001",
  linkedin: "https://www.linkedin.com/in/ajayiery",
  // Add an address here and the contact form writes to it. Until then it hands the message to LinkedIn.
  email: "",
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
    body: "Tiny needles read markers in the fluid just under the skin, and machine learning looks for early signs of illnesses like malaria and diabetes. I built all the software: the serial reader that takes data off the patch, the model, and the web app. Oluwatodunni Obafemi led our team of four, with two nursing researchers.",
    facts: [
      { value: "2nd", label: "in the AFRETEC-UNILAG health challenge, 2025" },
      { value: "102", label: "teams entered from across Nigeria" },
      { value: "₦1.5m", label: "grant won by the team" },
    ],
    stack: "Arduino, Python, machine learning",
    link: { href: "https://tau.edu.ng/news-page.php?i=336", label: "Read the announcement" },
    note: "Working prototype.",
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

export const more = [
  { name: "Promage", what: "Project management API with live task updates over WebSockets", href: "https://github.com/ery-001/project-management-system", year: "2025" },
  { name: "JWT Auth", what: "Sign-up, email activation and password reset, ready to drop into Django", href: "https://github.com/ery-001/Authentication-BasicAuth-SImpleJWT", year: "2025" },
];

// Each tool is listed with the work that proves it.
export const tools = [
  { name: "Next.js", used: ["EKSTA Booking", "DevDeploy", "This site"] },
  { name: "TypeScript", used: ["EKSTA Booking", "DevDeploy", "This site"] },
  { name: "FastAPI", used: ["DevDeploy"] },
  { name: "PostgreSQL", used: ["EKSTA Booking", "DevDeploy"] },
  { name: "Kubernetes", used: ["DevDeploy"] },
  { name: "Docker", used: ["DevDeploy"] },
  { name: "Redis", used: ["DevDeploy"] },
  { name: "TensorFlow", used: ["Fracture detection"] },
  { name: "Three.js", used: ["This site"] },
  { name: "Django", used: ["Promage", "JWT Auth"] },
];

// Copy these from LinkedIn. Each section stays hidden until it has an entry.
export type Entry = { title: string; org: string; when?: string; href?: string };
export const experience: Entry[] = [
  { title: "Assistant Software Director", org: "NACOS, the computing students’ association, Thomas Adewumi University", when: "2025" },
];
export const education: Entry[] = [
  { title: "BSc Computer Science", org: "Thomas Adewumi University, Kwara State", when: "2026" },
];
export const awards: Entry[] = [
  {
    title: "First runner-up",
    org: "AFRETEC-UNILAG Innovation-in-Health Challenge, with Team MedPatch",
    when: "June 2025",
    href: "https://tau.edu.ng/news-page.php?i=336",
  },
];
export const certifications: Entry[] = [];
