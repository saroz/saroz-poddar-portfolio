// The text of the site: work history, projects, services, headings, labels, legal pages and metadata.
// Who the site belongs to (name, address, email, profiles, pictures) is in site.config.ts.
// The game's terms are in features/play/terms/.
import type { IconName } from '@/components/Icon';
import { site } from './site.config';

const [firstName, ...otherNames] = site.name.split(/\s+/);

export const profile = {
  name: site.name,
  shortName: site.shortName,
  // Public origin (with any base path), for canonical URLs, the sitemap and social cards.
  url: site.url,
  role: site.role,
  experience: '15+ years',
  location: `${site.city}, ${site.country}`,
  timeZone: site.timeZone,
  github: site.github,
  linkedin: site.linkedin,
  dribbble: site.dribbble,
  email: site.email,
};

export type StackArea = {
  icon: IconName;
  title: string;
  body: string;
  tags: string[];
};

// Plain titles and descriptions for a business owner; the technical names stay in the tags.
export const stack: StackArea[] = [
  {
    icon: 'frontend',
    title: 'Websites and web apps',
    body: 'The screens people see and click, built to stay fast as the product grows. Shared building blocks keep every new page consistent with the last.',
    tags: ['React', 'TypeScript', 'Next.js', 'HTML', 'CSS', 'Zustand', 'TanStack Query', 'Tailwind', 'Vite', 'Webpack'],
  },
  {
    icon: 'blocks',
    title: 'WordPress',
    body: 'Sites your team can update without breaking the design. I build custom blocks and page layouts, so editing is simple and the pages stay tidy.',
    tags: ['Gutenberg', 'FSE', 'theme.json', 'Block patterns', 'ACF', 'WooCommerce', 'WP REST API'],
  },
  {
    icon: 'html',
    title: 'Design and ease of use',
    body: 'I plan each screen in Figma first, so we agree on it before it\'s built. The same colours, type and spacing carry through to the finished product.',
    tags: ['Figma', 'Wireframing', 'UX prototyping', 'Design systems', 'Design tokens', 'Newsletter design', 'SASS'],
  },
  {
    icon: 'server',
    title: 'Data and connections',
    body: 'Connecting your website or app to accounts, business data and other software, including updates that appear on screen as they happen.',
    tags: ['Python', 'Node.js', 'PHP', 'REST API', 'WebSocket', 'Neo4j'],
  },
  {
    icon: 'container',
    title: 'Hosting and updates',
    body: 'Packaging the software so it runs the same everywhere, and releasing updates safely.',
    tags: ['Docker', 'Kubernetes', 'Git', 'JIRA', 'Confluence'],
  },
  {
    icon: 'cloud',
    title: 'Cloud, logins and AI',
    body: 'Hosting on AWS, sign-in with company accounts, and AI features that save time, like searching and explaining a large codebase.',
    tags: ['AWS EKS', 'OIDC SSO', 'GenAI'],
  },
  {
    icon: 'team',
    title: 'Leading a team',
    body: 'I plan the work, keep design, back-end and mobile teams moving together, and spot risks early. Every release is checked against the design, on every screen size, before it goes out.',
    tags: ['Team leadership', 'Sprint planning', 'Code review', 'Mentoring', 'Design QA', 'Accessibility', 'Performance', 'Risk management'],
  },
];

export type Filter = 'react' | 'wordpress' | 'python' | 'cloud';

export const filters: { id: Filter | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'react', label: 'React' },
  { id: 'wordpress', label: 'WordPress' },
  { id: 'python', label: 'Python' },
  { id: 'cloud', label: 'Cloud' },
];

export type Project = {
  slug: string;
  /** Left out where I have not confirmed the year. */
  year?: number;
  kind: string;
  title: string;
  /** Short name for the career graph's node and buttons. */
  short: string;
  /** Matches `company` in `experience` when the project was built in that job. */
  company?: string;
  icon: IconName;
  summary: string;
  tags: string[];
  filters: Filter[];
  status: 'in progress' | 'shipped' | 'case study soon';
  /** Paragraphs for the case study page. Empty means "write-up coming". */
  story: { heading: string; body: string }[];
};

// Client and enterprise work first, my own projects last.
export const projects: Project[] = [
  {
    slug: 'knowledge-graph-explorer',
    kind: 'AI product',
    title: 'Code map with AI search',
    short: 'Graph Explorer',
    company: 'Devfinity, LLC',
    icon: 'frontend',
    summary:
      'A tool that shows how the parts of a large codebase connect. I built the screen: a clickable map of 60,000+ items, with search and AI explanations in the same place.',
    tags: ['React', 'TypeScript', 'Neo4j', 'Qdrant', 'GenAI'],
    filters: ['react', 'cloud'],
    status: 'case study soon',
    story: [],
  },
  {
    slug: 'rbac-platform',
    kind: 'Business platform',
    title: 'One platform, many companies',
    short: 'RBAC platform',
    company: 'Devfinity, LLC',
    icon: 'cloud',
    summary:
      'A business platform where each customer company gets its own private space and decides who sees what. I designed the front end: sign-in with company accounts, permissions set per team, and notifications that arrive live.',
    tags: ['React', 'TypeScript', 'WebSocket', 'OIDC SSO', 'Feature-Sliced Design'],
    filters: ['react', 'cloud'],
    status: 'case study soon',
    story: [],
  },
  {
    slug: 'isp-erp',
    year: 2026,
    kind: 'Business software',
    title: 'Software for internet providers',
    short: 'ISP ERP',
    icon: 'server',
    summary:
      'Customer, billing and operations software that lets an internet provider run the business from one place. I built the screens staff use, connected them to other systems and made the product\'s website.',
    tags: ['React', 'TypeScript', 'Python'],
    filters: ['react', 'python', 'cloud'],
    status: 'case study soon',
    story: [],
  },
  {
    slug: 'oidc-sso',
    year: 2026,
    kind: 'Staff sign-in',
    title: 'One-click company login',
    short: 'OIDC sign-on',
    icon: 'container',
    summary: 'Staff sign in to a business web app with the company account they already use, so there is no extra password to remember. I connected the app to Microsoft Azure to make that work.',
    tags: ['OIDC', 'Azure', 'AWS EKS'],
    filters: ['react', 'cloud'],
    status: 'case study soon',
    story: [],
  },
  {
    slug: 'sportswear-customiser',
    year: 2015,
    kind: 'Client platform',
    title: 'Design your own team kit',
    short: 'Sportswear',
    company: 'View9',
    icon: 'html',
    summary:
      'An Australian sportswear company wanted customers to design kits online and see every change in a live preview. I led the development and design team and showed the client our progress every week.',
    tags: ['Angular', 'JavaScript', 'Gulp'],
    filters: [],
    status: 'shipped',
    story: [],
  },
  {
    slug: 'portfolio-blocks',
    year: 2026,
    kind: 'WordPress plugin',
    title: 'WordPress plugin for portfolios',
    short: 'Portfolio Blocks',
    icon: 'blocks',
    summary:
      'A WordPress plugin I\'m building so portfolio pages are easy to edit. Each piece of content has its own field, and projects and skills are kept as separate lists.',
    tags: ['React', 'Gutenberg', 'PHP'],
    filters: ['wordpress', 'react'],
    status: 'in progress',
    story: [
      {
        heading: 'Editors are users too',
        body: 'The introduction block gives each piece of content its own field, with the layout handled by the block. I built it with React and the WordPress block API. Projects and skills have separate content types, exposed through the WordPress API. The plugin is still in development; the aim is to make routine portfolio updates straightforward for the person editing them.',
      },
    ],
  },
  {
    slug: 'portfolio',
    year: 2026,
    kind: 'Personal site',
    title: 'This website',
    short: 'This site',
    icon: 'frontend',
    summary:
      'The site you are reading. Every page is built ahead of time, so it loads fast; the interactive parts, like the career explorer and the word game, run in your browser.',
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'Vitest'],
    filters: ['react'],
    status: 'in progress',
    story: [
      {
        heading: 'Why this architecture',
        body: 'A portfolio does not need a server to build the same page for every visitor. Next.js generates the pages as HTML before deployment to Hostinger. React handles the interactive parts, including the career explorer and word game. That gives me a static site with room for features that need to respond to the visitor.',
      },
      {
        heading: 'Content in one place',
        body: 'The main copy, metadata and project details live in content/resume.ts. Updating a project there also updates its entry in the career explorer and its own page. The game\'s term definitions are maintained separately. A WordPress connection is planned for a later version.',
      },
      {
        heading: 'What I test',
        body: 'Automated tests cover the word game and its term bank, while TypeScript checks how the code fits together. Layout and interaction changes also need browser checks, including keyboard controls, mobile screens and both colour themes. Those checks serve different purposes; passing the code tests alone does not tell me whether a page is easy to use.',
      },
    ],
  },
];

export type Route = {
  title: string;
  sub: string;
  /** Who the service suits, under copy.help.goodFor: a short list, each with its own icon. */
  goodFor: { icon: IconName; label: string }[];
  /** One fact from my own work that shows I have done this, shown after copy.help.proof. */
  proof: string;
  /** Somewhere to see it done: a link under the timeline. */
  example: { label: string; href: string };
  /** What the quote button asks (its tooltip). It goes to the contact section at the foot of the page. */
  ask: string;
  /**
   * How a project of this kind goes, first talk to delivery: the timeline behind "Know more"
   * (ServiceFlow.tsx). `note` is the line under the step.
   */
  flow: { step: string; note: string }[];
};

// The service cards. Each says what the client gets, who it suits and that I have done it before.
// Every card has the same two actions: know more (how the project goes, and an example), and ask for
// a quote.
export const routes: Route[] = [
  {
    title: 'A business website that brings in customers',
    sub: `Web design and development from ${profile.location}, for clients worldwide. A site that looks good on phones, loads fast and shows up when people search for you on Google. Visitors can call, send a message, book or buy in a couple of taps.`,
    goodFor: [
      { icon: 'restaurant', label: 'Restaurants' },
      { icon: 'hotel', label: 'Hotels' },
      { icon: 'clinic', label: 'Clinics' },
      { icon: 'school', label: 'Schools' },
      { icon: 'plane', label: 'Travel agencies' },
      { icon: 'shop', label: 'Shops' },
    ],
    proof: 'I\'ve built websites for more than 15 years, for clients in the US, Europe and Asia-Pacific',
    example: { label: 'See how this website is built', href: '/work/portfolio/' },
    ask: 'Ask for a quote on a website like this',
    flow: [
      { step: 'Discuss what you need', note: 'A free chat about your business and what the site should do.' },
      { step: 'Sign the contract', note: 'Scope, price and dates in writing before work starts.' },
      { step: 'Logo and design', note: 'You see the look of the pages and approve it first.' },
      { step: 'Development, phase by phase', note: 'I build in stages and show you each one.' },
      { step: 'SEO and content', note: 'Text, photos and the set-up Google needs to find you.' },
      { step: 'Delivery', note: 'The site goes live, and I show you how to use it.' },
    ],
  },
  {
    title: 'A WordPress website you can update yourself',
    sub: 'WordPress development with custom editing blocks. Change prices, add photos or post news without calling a developer. I set up WordPress so the edit screen is simple and your design stays tidy, whoever edits it.',
    goodFor: [
      { icon: 'news', label: 'News' },
      { icon: 'doc', label: 'Menus' },
      { icon: 'percent', label: 'Offers' },
      { icon: 'calendar', label: 'Events' },
    ],
    proof: 'I\'ve worked with WordPress since my first web job, and I build custom editing blocks for it today',
    example: { label: 'See the WordPress plugin I\'m building', href: '/work/portfolio-blocks/' },
    ask: 'Ask for a quote on a site you can edit yourself',
    flow: [
      { step: 'Discuss what you need', note: 'What you will change yourself, and how often.' },
      { step: 'Sign the contract', note: 'Scope, price and dates in writing before work starts.' },
      { step: 'Design', note: 'The look of the pages, approved by you first.' },
      { step: 'Build the pages and edit screens', note: 'Pages, plus simple edit screens made for your content.' },
      { step: 'Show you how to edit', note: 'A walk-through, so you can update it without me.' },
      { step: 'Delivery', note: 'The site goes live, with your own logins.' },
    ],
  },
  {
    title: 'A web app or system to run your business',
    sub: 'Custom web apps built with React and TypeScript. Bookings, billing, stock, customer records, staff dashboards. If the business runs on spreadsheets, paper and phone calls, I can turn that into one simple system that works on any phone or computer. I add AI where it saves real time.',
    goodFor: [
      { icon: 'chart', label: 'Growing businesses' },
      { icon: 'wifi', label: 'Internet providers' },
      { icon: 'briefcase', label: 'Agencies' },
      { icon: 'pin', label: 'Field staff' },
    ],
    proof: 'I built the staff screens of the software an internet provider uses for customers, billing and operations',
    example: { label: 'See the software for internet providers', href: '/#work-isp-erp' },
    ask: 'Ask for a quote on a system for your business',
    flow: [
      { step: 'Discuss how you work today', note: 'I learn the steps, the paperwork and where time is lost.' },
      { step: 'Sign the contract', note: 'Scope, price and dates in writing before work starts.' },
      { step: 'Plan the screens', note: 'Simple drawings of each screen, agreed before I build.' },
      { step: 'Development, phase by phase', note: 'The most useful part first, then the rest in stages.' },
      { step: 'Test with your staff', note: 'The people who will use it try it, and I fix what they find.' },
      { step: 'Delivery', note: 'The system goes live and your staff start using it.' },
    ],
  },
  {
    title: 'Fix or speed up your current website',
    sub: 'Website speed-up and fixes, including WordPress sites. Slow, broken on mobile, not showing on Google, or hard to update? I\'ll check it, explain what\'s wrong in plain language, and fix what matters most first.',
    goodFor: [
      { icon: 'clock', label: 'Slow websites' },
      { icon: 'phone', label: 'Broken on phones' },
      { icon: 'search', label: 'Not on Google' },
      { icon: 'pencil', label: 'Hard to update' },
    ],
    proof: 'I\'ve maintained client websites for years, and I check every release on every screen size before it goes out',
    example: { label: 'See how we would work together', href: '/#process' },
    ask: 'Ask for a quote to check and fix your website',
    flow: [
      { step: 'Discuss what is going wrong', note: 'You tell me what is slow, broken or hard to do.' },
      { step: 'Check the website', note: 'I test speed, phones, Google and the code behind it.' },
      { step: 'Report and price', note: 'A plain-language list of problems, with a price for each.' },
      { step: 'Fix what matters first', note: 'The problems that cost you customers come first.' },
      { step: 'Test on phones and on Google', note: 'I check every fix on each screen size and in search.' },
      { step: 'Delivery', note: 'The fixes go live, with a note of what changed.' },
    ],
  },
  {
    title: 'SEO and digital marketing for your business',
    sub: 'Search engine optimisation and local SEO. A good website is no use if nobody finds it. I set up your pages so Google understands them, put your business on Google Maps, and plan the content and campaigns that bring in people who are ready to buy.',
    goodFor: [
      { icon: 'eye', label: 'Too few visitors' },
      { icon: 'mail', label: 'Too few enquiries' },
      { icon: 'pin', label: 'Not on Google Maps' },
    ],
    proof: 'I set up this website for search myself: page titles and descriptions, a sitemap, and the details Google shows about me',
    example: { label: 'See how this website is built', href: '/work/portfolio/' },
    ask: 'Ask for a quote on marketing and SEO',
    flow: [
      { step: 'Discuss your goals', note: 'Who you want to reach, and what counts as a result.' },
      { step: 'Sign the contract', note: 'Scope, price and dates in writing before work starts.' },
      { step: 'Check where you stand on Google', note: 'What people search for, and where you show up today.' },
      { step: 'Fix the website for search', note: 'Titles, speed and page set-up, so Google reads it right.' },
      { step: 'Content and campaigns', note: 'Pages, posts and campaigns planned around those searches.' },
      { step: 'A report every month', note: 'What was done, what changed, what comes next.' },
    ],
  },
  {
    title: 'A front-end lead for your team',
    sub: 'A React and TypeScript front-end team lead for hire. For software companies and in-house teams. I plan the work, review code and keep releases on time, guide your developers through hard problems, and keep managers updated without the jargon.',
    goodFor: [
      { icon: 'server', label: 'IT companies' },
      { icon: 'rocket', label: 'Startups' },
      { icon: 'team', label: 'Product teams' },
    ],
    proof: 'I lead the front-end team at Devfinity, and earlier led the team behind an Australian sportswear platform',
    example: { label: 'See my experience leading teams', href: '/#experience' },
    ask: 'Ask for a quote on leading your team',
    flow: [
      { step: 'Discuss what the team needs', note: 'Where the work is stuck, and what you expect from a lead.' },
      { step: 'Sign the contract', note: 'Scope, hours and price in writing before I start.' },
      { step: 'Meet the developers', note: 'I learn the code, the people and how they work.' },
      { step: 'Plan the work', note: 'Tasks in order, with dates the team agrees to.' },
      { step: 'Review code every week', note: 'Regular reviews, so problems are caught early.' },
      { step: 'Releases on time', note: 'Steady releases, and plain updates for managers.' },
    ],
  },
];

// What happens after someone gets in touch.
export const workSteps: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'message',
    title: 'A free 30-minute chat',
    body: 'You tell me about your business and what you want. I ask questions and tell you honestly whether I\'m the right fit.',
  },
  {
    icon: 'doc',
    title: 'A simple plan and a clear price',
    body: 'Within a few days you get a short written plan: what I\'ll build, how long it takes and what it costs. No hidden extras.',
  },
  {
    icon: 'eye',
    title: 'I build, you see progress every week',
    body: 'You get a preview link you can open on your phone, and a short update in plain language.',
  },
  {
    icon: 'rocket',
    title: 'Launch, training and support',
    body: 'I put it live, show you how to update it, and stay around for fixes. You own everything: the code, the domain and the content.',
  },
];

// Planned build notes for developers. Not shown on the home page until at least three are published
// (components/Notes.tsx is kept, unrendered).
export const notes = [
  'How I planned a portfolio\'s content from my resume',
  'Building a portfolio header and hero in Next.js',
  'Making a bottom menu that follows your scroll',
  'Keeping animations smooth on cheap phones',
  'Building a drag-and-drop word game in React',
  'My first WordPress block plugin with React',
  'Organising WordPress content with custom post types',
];

// What a client can expect from me.
export const principles = [
  {
    quote: 'You\'ll always know where things stand.',
    note: 'A short update every week, in plain language, with a link you can open and try.',
  },
  {
    quote: 'Your business first, technology second.',
    note: 'I start by learning who your customers are and what they need to get done. The technical choices follow from that.',
  },
  {
    quote: 'Finished properly, not just working.',
    note: 'Before anything goes live, I check it on phones, against the design and for the gaps a real user would hit.',
  },
];

export type Role = {
  start: string;
  end: string;
  title: string;
  company: string;
  where?: string;
  summary: string;
  /** The title held before a promotion within the same company. */
  previous?: { title: string; start: string; end: string };
  /** A short responsibility label and supporting detail for the role. */
  metric: { value: string; label: string };
  tags: string[];
};

// Newest first. Taken from the resume; the bullets that were pasted twice there are written once here.
export const experience: Role[] = [
  {
    start: 'Mar 2022',
    end: 'Present',
    title: 'Manager, Front-end Engineering',
    // `start` is when I joined Devfinity (the graph's ring and badge). I became manager in September 2026,
    // when the previous title ended; the role card dates the title from there.
    previous: { title: 'Principal Software Developer', start: 'Mar 2022', end: 'Sep 2026' },
    company: 'Devfinity, LLC',
    where: '',
    summary:
      'Since September 2026 I lead the front-end team across Devfinity\'s internal products: planning the work, setting the standards and making sure every release is finished properly, not just working. Before that, as Principal Software Developer, I led front-end architecture and built the shared components and WordPress blocks behind our enterprise applications.',
    metric: {
      value: 'Manager',
      label: 'Front-end team, delivery and quality across internal products',
    },
    tags: ['Team leadership', 'Delivery planning', 'Code review', 'React', 'TypeScript', 'Design systems', 'WordPress ( FSE )', 'Gutenberg', 'Neo4j'],
  },
  {
    start: 'Sep 2016',
    end: 'Feb 2022',
    title: 'Front-end Developer, UI/UX & Product Owner',
    company: 'Optimum Futurist Tech',
    summary:
      'I owned the roadmap and backlog for three internal products alongside front-end development. I mentored junior developers and worked on page speed through code splitting, lazy loading and image optimisation.',
    metric: {
      value: 'Product planning',
      label: 'Roadmap and backlog responsibilities alongside development',
    },
    tags: ['React', 'Redux', 'Gatsby', 'WordPress', 'Figma'],
  },
  {
    start: 'Jul 2015',
    end: 'Jun 2016',
    title: 'Front-end Developer & Team Lead',
    company: 'View9',
    summary:
      'I led the development and design team behind a sportswear customisation platform for an Australian client. Weekly calls and demos kept the client involved as we built the live product previews.',
    metric: {
      value: 'Team lead',
      label: 'Development, design coordination and client demonstrations',
    },
    tags: ['Angular', 'JavaScript', 'Gulp', 'Sketch'],
  },
  {
    start: 'Oct 2014',
    end: 'Jun 2015',
    title: 'HTML5 / Front-end Developer',
    company: 'Procab Studio SA',
    where: 'Remote',
    summary:
      'I built responsive websites for European clients while working remotely across time zones. The work included cross-browser testing and maintaining WordPress and Drupal sites.',
    metric: {
      value: 'Remote',
      label: 'Website work for European clients',
    },
    tags: ['jQuery', 'Bootstrap', 'SASS', 'Drupal'],
  },
  {
    start: 'Oct 2013',
    end: 'Jun 2015',
    title: 'Sr. Web Designer / Front-end Developer',
    company: 'EBPearls',
    summary:
      'I designed and built websites for e-commerce, hospitality and education clients, taking visual designs through to working pages across screen sizes.',
    metric: {
      value: 'Client websites',
      label: 'Projects in e-commerce, hospitality and education',
    },
    tags: ['HTML5', 'SASS', 'WordPress', 'Photoshop'],
  },
];

// Three more companies. They have no headline number, so they
// are kept apart from `experience`; the career graph on the home page draws both lists.
export const otherRoles: Omit<Role, 'metric'>[] = [
  {
    start: 'Jul 2016',
    end: 'Aug 2016',
    title: 'UI Designer & UX Consultant',
    company: 'Tootle',
    summary:
      'I designed the brand and logo, worked on the app design, and built the public website. The role brought visual identity and interface design together in the same product.',
    tags: ['Branding', 'HTML', 'SASS', 'jQuery', 'Gulp'],
  },
  {
    start: 'Apr 2011',
    end: 'Sep 2013',
    title: 'Frontend Engineer',
    company: 'Neolinx',
    summary:
      'I built and maintained website interfaces and WordPress themes. This was where I developed much of my grounding in responsive layouts and cross-browser development.',
    tags: ['HTML', 'CSS', 'WordPress', 'Responsive design'],
  },
  {
    start: 'Feb 2010',
    end: 'Mar 2011',
    title: 'Jr. Web Designer',
    company: 'Himalayan Host Pvt. Ltd.',
    summary: 'My first web design role covered website templates and pages built with HTML, CSS and JavaScript. I also customised Joomla and WordPress sites.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Joomla', 'WordPress'],
  },
];

export const credentials = [
  {
    kind: 'Award',
    title: 'Best Design, Islington Nationwide Web Competition',
    issuer: 'Computer Association of Nepal (CAN) & Sastra Creations',
    date: 'Apr 2013',
  },
  {
    kind: 'Certificate',
    title: "Certificat d'études françaises",
    issuer: 'Alliance Française de Katmandou',
    date: 'Jul 2019',
  },
  {
    kind: 'Education',
    title: 'Bachelor of Education in Information & Communication Technology',
    issuer: 'Tribhuvan University, Sanothimi Campus',
    date: '',
  },
];

// "3 moves", "1 move".
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Every other line of text on the site: section heads, buttons, labels, messages and metadata.
// Components import `copy` and hold no wording of their own. A function is used where a line has a
// number or a name in it.
export const copy = {
  meta: {
    title: `${profile.name} | Front-end Architect & Web Consultant`,
    titleTemplate: `%s · ${profile.name}`,
    // Page-specific summary; search engines may display a different snippet or length.
    description: `Front-end architect and web consultant in ${profile.location}. ${profile.experience} building React and WordPress products, leading teams and working directly with clients.`,
    keywords: [site.name, 'front-end architect', `web consultant ${site.country}`, 'React developer', 'TypeScript', 'WordPress development', 'front-end manager', 'front-end engineering manager', 'front-end team lead', site.city],
    firstName,
    lastName: otherNames.join(' '),
    knowsAbout: ['React', 'TypeScript', 'WordPress', 'Gutenberg', 'Full Site Editing', 'Python', 'Kubernetes', 'Front-end architecture', 'Engineering management', 'Code review', 'Web accessibility'],
    cardAlt: `${profile.name}, ${profile.role}`,
    skipLink: 'Skip to content',
  },
  header: {
    home: `${profile.name}, home`,
    socials: [
      { href: profile.github, label: 'GitHub', icon: 'github' },
      { href: profile.linkedin, label: 'LinkedIn', icon: 'linkedin' },
    ].filter((s) => s.href) as { href: string; label: string; icon: IconName }[],
    newTab: (label: string) => `${label} (opens in a new tab)`,
    toLightTheme: 'Switch to light theme',
    toDarkTheme: 'Switch to dark theme',
    // The colour switch (ColorSwitch.tsx): the name of each colour, and the button's label.
    colors: { red: 'Red', blue: 'Blue', green: 'Green' },
    switchColor: (now: string, next: string) => `Colour: ${now}. Switch to ${next}`,
  },
  dock: {
    name: 'Primary',
    // `id` is the id of the section on the home page. `wide` links are hidden on narrow screens.
    links: [
      { id: 'help', label: 'Solutions' },
      { id: 'work', label: 'Work' },
      { id: 'experience', label: 'About', wide: true },
      { id: 'contact', label: 'Contact' },
    ] as { id: string; label: string; wide?: boolean }[],
    top: 'Back to top',
    email: `Email ${site.shortName}`,
  },
  hero: {
    // The hero renders profile.experience before body, so body starts with a space.
    title: 'Fast, reliable web products that grow',
    titleEnd: 'with your\u00a0business.',
    body: ' helping companies across the US, Europe and Asia-Pacific build and improve their web products. I lead front-end development with React, TypeScript and WordPress, from technical planning through to launch. Bring me in to build, advise on a difficult decision, or lead the work with your team.',
    cta: 'See my work',
    portraitAlt: `Anime-style portrait of ${profile.name} in a double-breasted suit`,
  },
  help: {
    label: 'Digital Solutions',
    // In a section title, "|" ends the extra-bold opening words; the rest is set light (InkTitle in SectionHead.tsx).
    title: 'What can I | build for you?',
    intro: 'Not sure what you need yet? That\'s normal. Tell me what you want to change, like more customers, less paperwork or an easier way to take orders, and I\'ll suggest the simplest thing that works. I build it myself, or work with your team.',
    goodFor: 'Good for',
    proof: 'Done before:',
    more: 'Know more',
    back: 'Back',
    flowTitle: 'How the project goes',
  },
  howItWorks: {
    label: 'How it works',
    title: 'How we\'ll | work together',
    intro: 'No jargon, no surprises. Here\'s what happens after you get in touch.',
  },
  graph: {
    label: 'My experience',
    arrange: 'Arrange the graph',
    modes: { roles: 'Jobs', areas: 'Skills', projects: 'Projects' },
    // `count` arrives as a word ("Eight"); `year` is the first role's two-digit year.
    roles: {
      lead: 'Each job,',
      rest: 'and what it taught me.',
      hint: (count: string, year: string) => `${count} companies since 20${year}. Pick one to see the work and the tools behind it.`,
      choose: 'Choose a job',
    },
    areas: {
      lead: (count: string) => `${count} skill areas,`,
      rest: 'and what is in each.',
      hint: 'My main work is the part of a website or app people see and use. I also handle the design, the data behind it and putting it online. Pick an area to explore.',
      choose: 'Choose a skill area',
    },
    projects: {
      lead: (count: string) => `${count} projects,`,
      rest: 'and what each was built with.',
      hint: 'Pick a project to see what it does, my contribution and the tools I used.',
      choose: 'Choose a project',
    },
    numbers: ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'],
    areaKicker: 'Skill area',
    // The dates on a role: "Mar 2022 to now".
    dates: (start: string, end: string) => `${start} to ${end === 'Now' ? 'now' : end}`,
    // Under the company name when a role was a promotion.
    promoted: (title: string, start: string, end: string) => `Promoted from ${title} (${start} to ${end})`,
  },
  work: {
    name: 'Work',
    label: 'Projects I\'ve built',
    caseStudy: 'Read the full story',
    // Links to the contact section, for projects with no write-up.
    pending: 'Ask me about this project',
  },
  termGame: {
    label: 'Learn',
    // "\n" starts the second line of the heading.
    title: 'Tech words,\nmade simple',
    intro: 'Know what your developer is talking about. Read the clue and put the letters in order to see a short, plain explanation. Drag a letter, or tap it and then its new position. Your solved words are saved in this browser.',
    loading: 'Picking a word…',
    allSolved: 'You have solved every term here.',
    playFull: 'Play Dev Scramble',
    next: 'Next word',
    reveal: 'Show answer',
    fullGame: 'Full game',
    moves: (n: number) => `${n} ${n === 1 ? 'move' : 'moves'}`,
    status: (moves: string, placed: number, total: number) => `${moves} · ${placed}/${total} in place`,
    solvedIn: (term: string, moves: string) => `${term} in ${moves}`,
    itWas: (term: string) => `It was ${term}`,
    // Read out by screen readers.
    sayNew: (letters: number, clue: string) => `New word: ${letters} letters. Clue: ${clue}`,
    saySolved: (term: string, moves: string, explain: string) => `Solved: ${term}, in ${moves}. ${explain}`,
    sayMoved: (char: string, position: number, placed: number, total: number) =>
      `Moved ${char} to position ${position}. ${placed} of ${total} letters in place.`,
    sayRevealed: (term: string, explain: string) => `The word was ${term}. ${explain}`,
  },
  credentials: {
    label: 'Credentials',
    title: 'Awards | & education',
  },
  notes: {
    label: 'Writing',
    title: 'Build notes, in order',
    intro: 'Planned notes on the decisions behind this portfolio and its WordPress plugin. The topics below are not published yet.',
    status: 'Unpublished',
  },
  // The About band: who I am, in three short cells. Also what a search for my name (or the other spelling) should find.
  about: {
    label: 'About',
    title: 'The person | behind the work',
    cells: [
      {
        heading: 'Who I am',
        body: `I’m ${site.name}${site.alternateName ? ` (sometimes written ${site.alternateName.split(' ')[0]})` : ''}, a front-end architect and web consultant based in ${profile.location}.`,
      },
      {
        heading: 'What I’ve done',
        body: 'Since 2010 I’ve built websites and web apps, from junior web designer to leading front-end teams. Since September 2026 I’m Manager, Front-end Engineering at Devfinity.',
      },
      {
        heading: 'Who I work with',
        body: 'Companies across the US, Europe and Asia-Pacific. I work on Nepal time (GMT+5:45) and reply within one working day.',
      },
    ],
  },
  principles: {
    label: 'How I work',
    title: 'What you can | expect from me',
    mark: '”',
  },
  // The contact section is a form written as sentences the visitor finishes (Contact.tsx, ContactForm.tsx).
  contact: {
    label: 'Contact',
    // The heading, in the same style as the other section titles: bold up to the "|", then a thin second line.
    title: 'Let\'s talk | about your project',
    intro: ['Tell me about the project.', 'I reply within one working day.'],
    // On the red half beside the form: the time where I am (top right), then my address and email.
    panel: {
      timeLabel: 'My time now',
      zone: 'Nepal time, GMT+5:45',
    },
    directTitle: 'Reach me directly',
    locationLabel: 'Location',
    location: profile.location,
    emailLabel: 'E-mail',
    // Read out after the label of a question that must be answered (shown as a red *).
    required: 'required',
    need: {
      label: 'I need…',
      options: ['a website', 'a WooCommerce store', 'an app or system', 'digital marketing', 'SEO', 'an ad campaign'],
    },
    // An amount the visitor types, with its currency. Optional: an empty field means "not sure yet".
    // The first currency is the one chosen to begin with. contact.php accepts any three-letter code.
    budget: {
      label: 'My budget is…',
      placeholder: 'An amount, if you have one in mind',
      currencyLabel: 'Currency',
      currencies: ['USD', 'NPR', 'EUR', 'GBP', 'AUD'],
    },
    name: { label: 'My name is…', placeholder: 'Your name' },
    email: { label: 'Reach me at…', placeholder: 'you@example.com' },
    message: {
      label: 'What I\'m picturing…',
      placeholder: 'Tell me about your business, what you\'d like to build, and when you need it.',
    },
    attach: 'Attach a brief',
    removeFile: 'Remove the file',
    source: {
      label: 'I found you through…',
      options: ['Google search', 'LinkedIn', 'someone who worked with me'],
    },
    // The submit button, then under it `consent` with the privacy link set straight after it.
    send: 'Let\'s make it happen',
    consent: 'By sending, you agree to my',
    rights: (year: number) => `© ${year} ${profile.name}. All rights reserved`,
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    // What the form says while it sends (on the button), after it has sent (a green alert in place of the
    // form), and when it could not send (a red alert under the button). Each alert is a title and a line.
    // `fallback` is the button that opens the answers as an email.
    status: {
      sending: 'Sending…',
      sentTitle: 'Message sent',
      sentBody: 'Thank you. I reply within one working day.',
      again: 'Send another message',
      invalid: { title: 'Some answers need a look', body: 'Please check your answers and try again.' },
      file: { title: 'That file can\'t be attached', body: 'Use a PDF, a Word document (.docx), a text file or an image, up to 5 MB.' },
      failed: { title: 'Message not sent', body: 'Something went wrong on my side. Your answers are still here.' },
      fallback: 'Send it as an email instead',
    },
    // A field hidden from people; only spam scripts fill it. Read out if a screen reader ever reaches it.
    trap: 'Leave this field empty',
    // The email the form opens when it cannot send on its own: a subject, then one line per answer.
    mail: {
      subject: (name: string) => `Project enquiry from ${name}`,
      attachNote: (file: string) => `Please attach your brief to this email: ${file}`,
    },
  },
  // The cookie banner (CookieBanner.tsx). `link` is set straight after `body` and goes to the privacy page.
  // `settings` is the link at the foot of a page that opens the banner again.
  consent: {
    name: 'Cookies',
    body: 'I use cookies to see which pages are useful and fix what isn\'t. Nothing is sold or shared for ads.',
    link: 'Privacy and cookies',
    accept: 'Accept',
    decline: 'Decline',
    settings: 'Cookie settings',
  },
  // The terms and privacy pages (app/terms, app/privacy, LegalPage.tsx). Each section is a heading and paragraphs.
  legal: {
    updated: (date: string) => `Last updated ${date}`,
    date: '23 December 2026',
    back: 'Back to the homepage',
    // The contact email is set straight after this, then a full stop.
    questions: 'Questions about this page? Write to',
    terms: {
      title: 'Terms of Service',
      // The page heading, on one line: the "|" ends the bold part (the title above is for the browser tab and search results).
      heading: 'Terms | of Service',
      description: `The terms for using ${profile.name}'s website.`,
      intro: 'These terms cover your use of this website. Any project we agree to do together has its own written agreement, which takes priority over this page.',
      sections: [
        {
          heading: 'Using this website',
          body: ['You\'re welcome to read the site, play the word game and contact me. Please don\'t try to break the site, overload it, or use it to send spam.'],
        },
        {
          heading: 'What the site says',
          body: [
            'I keep the information here accurate and up to date, but it is general information, not a promise or professional advice for your situation.',
            'The budget you enter on the contact form is only a guide. A price is agreed in writing before any work starts.',
          ],
        },
        {
          heading: 'Contacting me',
          body: ['Sending a message doesn\'t commit either of us to anything. I reply to genuine enquiries, usually within one working day.'],
        },
        {
          heading: 'Ownership',
          body: [
            'The code of this website is open source, under the MIT licence. The text, the pictures and my name are mine, and the licence does not cover them. Client work is shown with permission, and the names and logos of other companies belong to them.',
            'Please ask before you reuse the text or the pictures.',
          ],
        },
        {
          heading: 'Links to other websites',
          body: ['Some links lead to websites I don\'t control. I\'m not responsible for what they publish or how they handle your data.'],
        },
        {
          heading: 'Liability',
          body: ['The site is provided as it is. As far as the law allows, I\'m not liable for any loss that comes from using it or relying on what it says.'],
        },
        {
          heading: 'Changes',
          body: ['I may update these terms. The date at the top shows the latest version.'],
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      heading: 'Privacy | Policy',
      description: `What ${profile.name}'s website collects and how it is used.`,
      intro: 'This page explains what this website collects about you and what I do with it. The short version: what you send me, to reply to you, and visit statistics that don\'t identify you.',
      sections: [
        {
          heading: 'What you send me',
          body: [
            'When you use the contact form or email me, I receive what you write: your name, your email address, what you tell me about your project and budget, and any file you attach.',
            'The form is sent through Hostinger\'s mail service to my inbox. An attached file travels with the email and is not kept on the website. To stop spam, the server keeps a scrambled copy of your IP address for one hour after you send the form.',
            'I use it to reply to you and, if we work together, to do the work. I don\'t sell it, share it for advertising, or add you to a mailing list.',
          ],
        },
        {
          heading: 'What is saved in your browser',
          body: [
            'The site saves four things on your own device: your choice of light or dark theme, your choice of colour, your progress in the word game, and your answer to the cookie question. They stay in your browser and are not sent to me.',
            'You can remove them at any time by clearing this site\'s data in your browser.',
          ],
        },
        {
          heading: 'Visitor statistics without cookies',
          body: [
            'I use Umami to count visits: which pages are opened, which website a visit came from, the country, the type of device, and actions such as reaching a section or sending the contact form. It also measures how fast the pages load.',
            'Umami sets no cookies and doesn\'t identify you. It doesn\'t store your IP address, and it can\'t follow you from one website to another. Because nothing personal is collected, it runs for every visitor.',
          ],
        },
        {
          heading: 'Cookies, only if you accept',
          body: [
            'If you choose Accept on the cookie banner, two more tools are loaded. If you choose Decline, or don\'t answer, they are never loaded and no cookies are set.',
            'Google Analytics shows me how visitors move through the site and which pages lead to an enquiry. It sets cookies that last up to two years, and Google keeps the visit data for two months. Advertising features are switched off.',
            'Microsoft Clarity shows me where people click and how far they scroll, as heatmaps and replays of a visit. What you type in the contact form is hidden in those replays. It sets cookies that last up to one year, and Microsoft keeps replays for 30 days.',
            'Both companies process this data on their own servers, which may be outside your country. Neither receives your name, your email address or your message.',
            'You can change your answer at any time with the Cookie settings link at the foot of the page. I ask again after six months.',
          ],
        },
        {
          heading: 'Hosting',
          body: ['The site is hosted by Hostinger. Like any web host, it keeps short-term technical logs, such as IP addresses and the pages requested, to keep the service secure.'],
        },
        {
          heading: 'How long I keep messages',
          body: ['I keep an enquiry for as long as we\'re talking or working together, and delete it afterwards on request.'],
        },
        {
          heading: 'Your choices',
          body: ['You can ask me what I hold about you, to correct it, or to delete it. Email me and I\'ll do it.'],
        },
      ],
    },
  },
  workPage: {
    back: 'All work',
    type: 'Type',
    year: 'Year',
    status: 'Status',
    stack: 'Technologies',
    pendingTitle: 'More about this project',
    // The page sets pendingEmail as a mail link straight after pendingBody, then a full stop.
    pendingBody: 'I can\'t share every detail of client work in public. To hear what I did and how it went,',
    pendingEmail: 'send me an email',
    next: 'Next project',
  },
  notFound: {
    label: '404',
    title: 'This page couldn\'t be found',
    body: 'The link may have changed, or the page may no longer be available.',
    back: 'Back to the homepage',
  },
  playPage: {
    name: 'Dev Scramble',
    title: 'Dev Scramble: a game for learning tech terms',
    description: (terms: number) => `Practise ${terms} technical terms with a word puzzle, clues and explanations. Topics include web development, generative AI and engineering management.`,
    heading: 'Learn the words of the trade',
    intro: 'Read the clue and put the letters in order. Each answer comes with an explanation. Choose a topic to practise, or try the daily challenge.',
    browse: 'Browse every term',
    glossary: (track: string) => `${track} glossary`,
  },
  glossaryPage: {
    title: (track: string, terms: number) => `${track} glossary: ${terms} terms explained`,
    description: (blurb: string) => `${blurb} Plain-language definitions from beginner to lead level, from Dev Scramble.`,
    name: (track: string) => `${track} glossary`,
    back: 'Dev Scramble',
    count: (terms: number) => `Glossary · ${terms} terms`,
    play: 'Learn them by playing',
    docs: 'Read the reference',
  },
  // Dev Scramble, the full game on /play/ (features/play/ui).
  game: {
    round: {
      mixed: 'Mixed',
      allLevels: 'All levels',
      practiceTitle: (track: string, level: string) => `${track} · ${level}`,
      dailyTitle: (date: string | null) => `Daily challenge · ${date}`,
      progress: (word: number, total: number, score: number) => ` · word ${word}/${total} · ${score} pts`,
      focus: 'Focus',
      exitFocus: 'Exit focus',
      quit: 'Quit',
      results: 'Round results',
      practiceAgain: 'Practice a track',
      playAgain: 'Play again',
    },
    // Read out by screen readers.
    say: {
      word: (n: number, total: number, clue: string) => `Word ${n} of ${total}. Clue: ${clue}`,
      answer: (term: string, explain: string) => `The answer is ${term}. ${explain}`,
      solved: (term: string, points: number, explain: string) => `Solved: ${term}, ${points} points. ${explain}`,
      moved: (char: string, position: number, placed: number, total: number) =>
        `Moved ${char} to position ${position}. ${placed} of ${total} in place.`,
      hint: (char: string, position: number) => `Hint: ${char} goes in position ${position}.`,
      complete: (total: number) => `Round complete: ${total} points.`,
    },
    share: {
      shared: 'Shared.',
      copied: 'Result copied to the clipboard.',
      failed: 'Couldn’t share. Try again.',
      daily: (date: string | null) => `Daily ${date}`,
      text: (title: string, squares: string, score: number, max: number, url: string) => `Dev Scramble · ${title}\n${squares} ${score}/${max}\n${url}`,
    },
    setup: {
      dailyLabel: (date: string | null) => `Daily challenge${date ? ` · ${date}` : ''}`,
      dailyTitle: "Today's five",
      dailyIntro: 'Five terms from five tracks, getting harder as you go. Everyone gets the same words today, so compare scores with your team.',
      // The score is set in bold between these two.
      doneBefore: 'Done today: ',
      doneAfter: ' points',
      resultsLabel: 'results',
      shareResult: 'Share result',
      newWords: 'New words at 00:00 UTC.',
      playDaily: "Play today's five",
      streak: (days: number) => `Streak: ${plural(days, 'day')} · `,
      learned: (n: number, total: number) => `${n} of ${total} terms solved`,
      practiceTitle: 'Choose a topic to practise',
      track: 'Topic',
      mixed: 'Mixed',
      allTracks: 'All topics',
      level: 'Level',
      all: 'All',
      everyLevel: 'Every level',
      start: 'Start practice',
      perRound: (words: number) => `${words} words per round`,
    },
    playing: {
      meta: (track: string, level: string, letters: number) => `${track} · ${level} · ${plural(letters, 'letter')}`,
      boardLabel: (letters: number, clue: string) => `Scrambled term, ${letters} letters. Clue: ${clue}`,
      revealed: 'Revealed · 0 points',
      scored: (points: number, moves: number, par: number, hints: number) =>
        `+${points} points · ${plural(moves, 'move')} (par ${par})${hints ? ` · ${plural(hints, 'hint')}` : ''}`,
      status: (moves: number, par: number, placed: number, total: number) => `${plural(moves, 'move')} · par ${par} · ${placed}/${total} in place`,
      seeResults: 'See results',
      nextWord: 'Next word',
      learnMore: 'Learn more',
      hint: (left: number) => `Hint (${left} left)`,
      reveal: 'Show answer',
    },
    summary: {
      solved: (solved: number, total: number) => `${solved} of ${total} solved`,
      best: (best: number) => ` · best ${best}`,
      share: 'Share',
      menu: 'Menu',
      learned: 'Review the answers',
      learnMore: 'Learn more',
    },
    board: {
      label: (letters: number) => `Scrambled word, ${letters} letters`,
      help: 'Press Space to pick up a letter, arrow keys to move it, and Space again to drop it.',
      tile: (char: string, position: number, inPlace: boolean) => `${char}, position ${position}${inPlace ? ', in place' : ''}`,
      picked: (char: string) => `Picked ${char}. Tap where it should go.`,
      putBack: 'Put back.',
      pickedUp: (char: string) => `Picked up ${char}. Use the arrow keys to move it, Space to drop.`,
      dropped: (char: string, position: number) => `Dropped ${char} at position ${position}.`,
    },
  },
};
