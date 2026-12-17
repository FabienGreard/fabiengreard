export const home = 'https://fabiengreard.com/';
export const name = 'Fabien Gréard';
export const handle = '@FabienGreard';
export const x = `https://x.com/${handle.slice(1)}`;

export const projects = [
  ['Foule', 'https://foule.me/en', 'A bio page for sales and bookings'],
  ['TouchGrassBar', 'https://touchgrassbar.com/', 'Codex and Claude limits on macOS'],
];

const github = 'https://github.com/FabienGreard/';
export const otherProjects = [
  ['Samedi', 'https://getsamedi.com/', 'Matches receipts to bank payments'],
  ['Baton', 'https://github.com/FabienGreard/baton', 'Tools for coordinating Codex agents'],
  ['SyncFit AI', 'https://apps.apple.com/app/syncfit-ai/id6751171805', 'Workout log and AI coach for iOS'],
  ['fakeStoreJs', github + 'fakeStoreJs', 'Mock data stores for JavaScript'],
  ['cnys', github + 'cnys', 'Sync files over SSH as they change'],
  ['RWC', github + 'RWC', 'A JavaScript compiler built with Babel'],
  ['markdown-it-rn', github + 'markdown-it-rn', 'Markdown rendering for React Native'],
];

export const work = {
  name,
  website: home,
  roles: ['Hands-on CTO', 'Product engineer', 'Full-stack developer', 'AI engineer'],
  services: [
    'I work with founders as a hands-on CTO or product engineer. To me, product taste is knowing when to cut a feature and when to spend a day on one interaction.',
    'I build full-stack products, AI agents and automated workflows.',
  ],
  expertise: ['Product engineering', 'Product taste', 'UX design', 'Full-stack development', 'AI agents', 'Workflow automation', 'Retrieval-augmented generation', 'Agent evaluation', 'Engineering leadership'],
  preferredStack: 'TypeScript',
  previousCompanies: [
    { name: 'Omi', url: 'https://www.omi.so/' },
    { name: 'Cajoo (Flink)', url: 'https://www.goflink.com/' },
    { name: 'SeLoger', url: 'https://www.seloger.com/' },
    { name: 'Orange', url: 'https://www.orange.com/en' },
  ],
  rate: { amount: 1000, currency: 'USD', unit: 'day' },
  location: 'France',
  timeZone: 'Europe/Paris',
  languages: ['English', 'French'],
  contact: {
    email: 'grd.fabien@gmail.com',
    linkedin: 'https://www.linkedin.com/in/fabiengreard/',
    x,
  },
  inquiry: 'Tell me what you’re building, where you’re stuck and when you’d like to start.',
  availability: 'Contact me to confirm dates.',
  projects: [...projects, ...otherProjects].map(([name, url, description]) => ({ name, url, description })),
  profile: home + 'work-with-me.json',
  mcp: { url: home + 'mcp', tool: 'get_work_profile', readOnly: true },
};
