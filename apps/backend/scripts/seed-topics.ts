// ============================================================================
// TOPICS SEED — Seeds 10 web-development topics with 20 subtopics each.
// Run with `pnpm db:seed:topics`.
// ============================================================================
import "dotenv/config";
import { connectDb } from "../src/lib/db.js";
import { TopicModel, SubtopicModel } from "../src/models/index.js";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const TOPICS: { name: string; subtopics: string[] }[] = [
  {
    name: "HTML Fundamentals",
    subtopics: [
      "Semantic Elements",
      "Forms & Input Types",
      "Tables & Data Lists",
      "Media: Audio & Video",
      "Links & Navigation",
      "Head & Meta Tags",
      "HTML Entities & Symbols",
      "Images & Alt Text",
      "Iframes & Embeds",
      "HTML Enums & Progress",
      "Details & Dialog Elements",
      "Web Components Basics",
      "Accessibility Attributes",
      "Open Graph & SEO Tags",
      "Document Outline & Headings",
      "Block vs Inline Elements",
      "HTML Templates",
      "Drag and Drop API",
      "HTML Performance Tips",
      "Validating HTML Structure",
    ],
  },
  {
    name: "CSS Fundamentals",
    subtopics: [
      "Selectors & Specificity",
      "The Box Model",
      "Colors & Opacity",
      "Typography & Font Properties",
      "Units: rem, em, vh, vw",
      "Pseudo-classes & Pseudo-elements",
      "CSS Custom Properties",
      "Cascade & Inheritance",
      "Display Property",
      "Overflow & Clipping",
      "Visibility & Opacity",
      "Z-Index & Stacking Context",
      "Transitions & Easing",
      "Basic Animations",
      "Media Queries Basics",
      "CSS Layers & Specificity",
      "Scroll Snap",
      "Object Fit & Position",
      "Filter & Backdrop Filter",
      "Variable Fonts",
    ],
  },
  {
    name: "JavaScript Basics",
    subtopics: [
      "Variables: let, const, var",
      "Data Types & Primitives",
      "Functions & Arrow Functions",
      "Arrays & Array Methods",
      "Objects & Destructuring",
      "Template Literals",
      "Conditional Logic",
      "Loops & Iteration",
      "Spread & Rest Operators",
      "Promises & Async/Await",
      "Error Handling with Try/Catch",
      "DOM Manipulation",
      "Event Listeners & Delegation",
      "Closures & Scope",
      "Prototypes & Classes",
      "Modules: Import & Export",
      "JSON Parsing",
      "Regular Expressions",
      "Map, Filter, Reduce",
      "Optional Chaining & Nullish",
    ],
  },
  {
    name: "React & Components",
    subtopics: [
      "JSX Syntax & Expressions",
      "Props & Prop Types",
      "State with useState",
      "useEffect & Side Effects",
      "Component Composition",
      "Conditional Rendering",
      "Lists & Keys",
      "Forms & Controlled Inputs",
      "useContext for Global State",
      "useRef & DOM Access",
      "Custom Hooks",
      "React.memo & Memoization",
      "useCallback & useMemo",
      "Error Boundaries",
      "Portals & Modals",
      "Suspense & Lazy Loading",
      "Context API Deep Dive",
      "Refs & Forward Refs",
      "Server Components Basics",
      "React Patterns & Anti-patterns",
    ],
  },
  {
    name: "Node.js & Backend",
    subtopics: [
      "Node.js Runtime Basics",
      "Express.js Setup & Routing",
      "Middleware Patterns",
      "REST API Design",
      "Request & Response Objects",
      "File System Operations",
      "Environment Variables",
      "Error Handling Middleware",
      "Database Connection with Mongoose",
      "CRUD Operations",
      "Input Validation",
      "Authentication with JWT",
      "Session Management",
      "Rate Limiting",
      "Logging & Debugging",
      "CORS Configuration",
      "File Uploads with Multer",
      "WebSockets Basics",
      "Task Scheduling with Cron",
      "API Testing & Documentation",
    ],
  },
  {
    name: "CSS Layouts",
    subtopics: [
      "Flexbox Fundamentals",
      "Flexbox Alignment",
      "Flexbox Wrapping & Order",
      "CSS Grid Basics",
      "Grid Template Areas",
      "Grid Auto Flow & Sizing",
      "Position: Relative & Absolute",
      "Position: Fixed & Sticky",
      "Float Layout Legacy",
      "Responsive Design Principles",
      "Mobile-First Approach",
      "Container Queries",
      "Aspect Ratio Control",
      "Holy Grail Layout",
      "Sidebar Layout Patterns",
      "Card Grid Layouts",
      "Centering Techniques",
      "Full-Height Layouts",
      "Dashboard Layout Patterns",
      "CSS Subgrid",
    ],
  },
  {
    name: "TypeScript",
    subtopics: [
      "Basic Types & Annotations",
      "Interfaces & Type Aliases",
      "Union & Intersection Types",
      "Function Type Signatures",
      "Generic Functions",
      "Generic Interfaces & Classes",
      "Utility Types: Partial, Required",
      "Utility Types: Pick, Omit",
      "Type Guards & Narrowing",
      "Enum & Const Enums",
      "Modules & Namespaces",
      "Declaration Files",
      "Type Assertions & Casting",
      "Mapped Types",
      "Conditional Types",
      "Template Literal Types",
      "Type Inference & Best Practices",
      "Strict Mode & Compiler Options",
      "TypeScript with React",
      "TypeScript with Node.js",
    ],
  },
  {
    name: "Web Security",
    subtopics: [
      "CORS Policy & Headers",
      "XSS Prevention Techniques",
      "CSRF Token Protection",
      "Content Security Policy",
      "SQL & NoSQL Injection",
      "Password Hashing with bcrypt",
      "JWT Security Best Practices",
      "OAuth 2.0 Flows",
      "HTTPS & TLS",
      "Secure Cookie Attributes",
      "Input Sanitization",
      "Rate Limiting & Throttling",
      "Security Headers (Helmet)",
      "Open Redirect Prevention",
      "API Key Management",
      "Dependency Vulnerability Scanning",
      "Browser Security Sandbox",
      "Subresource Integrity",
      "Clickjacking Prevention",
      "Security Auditing Checklist",
    ],
  },
  {
    name: "Performance",
    subtopics: [
      "Lazy Loading Images",
      "Code Splitting & Chunks",
      "Browser Caching Strategies",
      "CDN Usage & Benefits",
      "Image Optimization Formats",
      "Minification & Compression",
      "Critical Rendering Path",
      "Resource Hints: Preload & Prefetch",
      "Service Workers & Caching",
      "Virtual Scrolling",
      "Debouncing & Throttling",
      "Web Vitals: LCP, FID, CLS",
      "Bundle Analysis",
      "Server-Side Rendering Benefits",
      "Static Site Generation",
      "Tree Shaking",
      "Font Loading Strategies",
      "Intersection Observer API",
      "Offscreen Rendering",
      "Performance Profiling Tools",
    ],
  },
  {
    name: "DevOps & Deployment",
    subtopics: [
      "Git Branching Strategies",
      "Git Hooks & Linting",
      "Docker Container Basics",
      "Docker Compose Multi-Service",
      "CI/CD Pipeline Setup",
      "GitHub Actions Workflows",
      "Environment Management",
      "Cloud Hosting: Vercel & Netlify",
      "Cloud Hosting: AWS Basics",
      "Database Deployment & Migrations",
      "SSL Certificate Setup",
      "Domain & DNS Configuration",
      "Monitoring & Alerting",
      "Log Aggregation",
      "Blue-Green Deployments",
      "Canary Releases",
      "Infrastructure as Code",
      "Container Orchestration",
      "Cost Optimization",
      "Disaster Recovery Planning",
    ],
  },
];

function slugifyName(s: string): string {
  return slugify(s);
}

async function main() {
  await connectDb();

  // Clear existing topics and subtopics
  await TopicModel.deleteMany({});
  await SubtopicModel.deleteMany({});

  let topicCount = 0;
  let subtopicCount = 0;

  for (const t of TOPICS) {
    const slug = slugifyName(t.name);
    const topic = await TopicModel.create({ name: t.name, slug });
    topicCount++;

    for (let i = 0; i < t.subtopics.length; i++) {
      await SubtopicModel.create({
        topicId: topic._id,
        name: t.subtopics[i],
        order: i,
        validEngines: [],
      });
      subtopicCount++;
    }

    process.stdout.write(
      `  ✓ ${t.name} — ${t.subtopics.length} subtopics\n`,
    );
  }

  process.stdout.write(
    `\nSeeded ${topicCount} topics with ${subtopicCount} subtopics total.\n`,
  );
  process.exit(0);
}

main().catch((err) => {
  process.stderr.write(`Topic seed failed: ${String(err)}\n`);
  process.exit(1);
});
