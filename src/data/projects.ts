export type GameKey = 'flappy-ai' | 'obby' | 'space-invaders' | 'pathfinder' | 'traffic-rider';

export interface Project {
  title: string;
  repoName: string;
  description: string;
  tech: string[];
  /** omit for private repos — the "View on GitHub" button is hidden when absent */
  github?: string;
  demo?: string;
  /** short status pill, e.g. "Live", "GDG 2nd Place", "Co-Founder" */
  tag?: string;
  featured: boolean;
  /** present when the project can be played live in the browser */
  gameKey?: GameKey;
  /** 16:10 screenshot path */
  thumbnail: string;
  /** three tall app screens, shown in phones instead of a laptop (middle one in front) */
  phoneScreens?: [string, string, string];
  /** backdrop colour behind the device in the work section */
  stage?: string;
}

export const GITHUB_PROFILE = 'https://github.com/vatsal-agra';

export const projects: Project[] = [
  // ===== FEATURED — current flagship work =====
  {
    title: 'AISkillBench',
    repoName: 'aiskillbench',
    description:
      'EdTech platform (live) that generates personalized AI-skill learning paths across 640+ courses, 50+ roles and 180+ skills, with QR-verified certifications and three production AI agents.',
    tech: ['React', 'TypeScript', 'Supabase', 'FastAPI', 'Python', 'LLM Agents'],
    demo: 'https://aiskillbench.org',
    tag: 'Live · Co-Founder',
    featured: true,
    thumbnail: '/work/aiskillbench.webp',
    stage: '#8a472e',
  },
  {
    title: 'Dice Alley — Real-Time Multiplayer Platform',
    repoName: 'dice-alley',
    description:
      'Browser game-night platform with 9 multiplayer games synced via a host-authoritative engine over Supabase Realtime, plus from-scratch WebRTC voice chat, XP, achievements, and leaderboards.',
    tech: ['Next.js', 'TypeScript', 'Supabase', 'WebRTC', 'Realtime'],
    demo: 'https://dice-alley.netlify.app',
    tag: 'Live',
    featured: true,
    thumbnail: '/work/dice-alley.webp',
    stage: '#4a4622',
  },
  {
    title: 'AUTOTING — Autonomous AI Marketing Platform',
    repoName: 'autoting',
    description:
      "Full-stack marketing SaaS that crawls a company's site to infer a structured \"Brand Soul\" (Golden Circle), then runs an agentic content + image pipeline and a 9-tool SEO suite.",
    tech: ['Next.js', 'FastAPI', 'Supabase', 'Gemini', 'AI Agents', 'SEO'],
    tag: 'AI SaaS',
    featured: true,
    thumbnail: '/work/autoting.webp',
    stage: '#dccbbd',
  },
  {
    title: 'Autonomous AI Newsletter Platform',
    repoName: 'ai-newsletter',
    description:
      'A LangGraph multi-agent pipeline (Scout → Anchor → Copy Editor → Publisher) that researches, writes, adversarially reviews, and publishes weekly newsletters autonomously.',
    tech: ['Next.js', 'FastAPI', 'LangGraph', 'Supabase', 'RAG'],
    tag: 'Live',
    featured: true,
    thumbnail: '/work/newsletter.webp',
    stage: '#c08a70',
  },
  {
    title: 'Verified Code-Optimization Engine (From-Scratch SLM)',
    repoName: 'verified-code-optimizer',
    description:
      'A 33.9M-parameter decoder-only transformer built from scratch in PyTorch (BPE, RoPE, RMSNorm, SwiGLU), wrapped in a verification engine that proves each code rewrite is behaviorally identical and faster.',
    tech: ['Python', 'PyTorch', 'Transformers', 'Compilers'],
    github: 'https://github.com/vatsal-agra/SLM-code-optimizer',
    tag: 'From Scratch',
    featured: true,
    thumbnail: '/work/code-optimizer.webp',
    stage: '#cfcbb0',
  },
  {
    title: 'Jarvis — AI Voice Assistant & Autonomous Agent',
    repoName: 'jarvis-agent',
    description:
      'A ~5,300-line Windows desktop agent exposing ~100 callable tools across voice, vision, web automation (Playwright), and desktop control — running on Gemini free tier at zero cost.',
    tech: ['Python', 'Gemini', 'Playwright', 'Automation'],
    tag: 'Agentic',
    featured: true,
    thumbnail: '/work/jarvis.webp',
    stage: '#d9a184',
  },
  {
    title: 'MockMate — Multimodal AI Interview Coach',
    repoName: 'MockMate',
    description:
      'Multimodal mock-interview app that generates role-specific questions from a CV/JD via Gemini, records video answers, and uses ML Kit to analyze facial expression and vocal confidence.',
    tech: ['Flutter', 'Gemini AI', 'ML Kit', 'Multimodal'],
    github: 'https://github.com/vatsal-agra/MockMate',
    tag: 'GDG 2nd Place',
    featured: true,
    thumbnail: '/work/mockmate-home.webp',
    phoneScreens: ['/work/mockmate-tips.webp', '/work/mockmate-home.webp', '/work/mockmate-results.webp'],
    stage: '#5d5930',
  },

  // ===== ARCADE — browser-playable games (Python, ported to the web) =====
  {
    title: 'Flappy Bird AI',
    repoName: 'flappy-bird-ai',
    description:
      'Watch twenty neural networks teach themselves Flappy Bird through evolution, then race the best one yourself.',
    tech: ['Python', 'NEAT', 'Pygame'],
    github: 'https://github.com/vatsal-agra/flappy-bird-ai',
    featured: false,
    gameKey: 'flappy-ai',
    thumbnail: '/arcade/flappy-ai.webp',
  },
  {
    title: '3D Obstacle Course',
    repoName: '3d-obstacle-course-ursina',
    description:
      'A first-person obstacle course with four levels. Find the hidden trigger among the decoys to open each path.',
    tech: ['Python', 'Ursina'],
    github: 'https://github.com/vatsal-agra/3d-obstacle-course-ursina',
    featured: false,
    gameKey: 'obby',
    thumbnail: '/arcade/obby.webp',
  },
  {
    title: 'Space Invaders',
    repoName: 'space-invaders-pygame',
    description:
      'Feature-complete Space Invaders arcade game — multi-level progression, coin economy, speed upgrades, and full sound effects built with Python and Pygame.',
    tech: ['Python', 'Pygame'],
    github: 'https://github.com/vatsal-agra/space-invaders-pygame',
    featured: false,
    gameKey: 'space-invaders',
    thumbnail: '/arcade/space-invaders.webp',
  },
  {
    title: 'A* Pathfinder Visualiser',
    repoName: 'astar-pathfinding-visualiser',
    description:
      'Interactive real-time visualisation of the A* search algorithm — place a start, end, and barriers on a grid, then watch A* find the shortest path step by step.',
    tech: ['Python', 'Pygame', 'Algorithms'],
    github: 'https://github.com/vatsal-agra/astar-pathfinding-visualiser',
    featured: false,
    gameKey: 'pathfinder',
    thumbnail: '/arcade/pathfinder.webp',
  },
  {
    title: 'Traffic Rider',
    repoName: 'traffic-rider-game',
    description:
      'Fast-paced top-down car racing game where you dodge oncoming traffic and cover as much distance as possible.',
    tech: ['Python', 'Pygame'],
    featured: false,
    gameKey: 'traffic-rider',
    thumbnail: '/arcade/traffic-rider.webp',
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const playableProjects = projects.filter((p) => p.gameKey);
