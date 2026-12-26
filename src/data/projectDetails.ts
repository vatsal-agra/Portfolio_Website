import {
  Bot, Brain, CalendarDays, Coins, CreditCard, Database, Drama, Dna, Eye, FileCheck, FileText, Fingerprint,
  Gauge, Globe, GraduationCap, History, Image, LifeBuoy, Lock, Mail, MessageSquareText, Mic, Monitor,
  MonitorSmartphone, Newspaper, Plug, Puzzle, Radar, RefreshCw, Scale, ScanFace, Server, ShieldCheck, Smile, Smartphone,
  Sparkles, Trophy, Workflow, Zap, type LucideIcon,
} from 'lucide-react';

export interface ProjectDetail {
  stats: { value: string; label: string }[];
  flowTitle: string;
  flow: { name: string; text: string }[];
  highlights: { icon: LucideIcon; title: string; text: string }[];
  /** plain list shown under the highlights */
  extra?: { title: string; items: string[] };
  /** names from brandIcons, or from fallbackIcons when no brand mark exists */
  tech: string[];
}

export const fallbackIcons: Record<string, LucideIcon> = {
  Playwright: Drama,
  ChromaDB: Database,
  'ML Kit': ScanFace,
};

/** Keyed by a project's repoName. */
export const projectDetails: Record<string, ProjectDetail> = {
  aiskillbench: {
    stats: [
      { value: '180+', label: 'AI skills mapped' },
      { value: '3', label: 'AI agents in production' },
      { value: '5-layer', label: 'LLM guardrails' },
    ],
    flowTitle: 'From a goal to a certificate',
    flow: [
      { name: 'Field', text: 'Choose the area you want to work in.' },
      { name: 'Role', text: 'Pick the job you are aiming for.' },
      { name: 'Skills', text: 'See what that role needs, ranked by your goal.' },
      { name: 'Courses', text: 'Learn, get assessed and earn a QR-verified certificate.' },
    ],
    highlights: [
      { icon: GraduationCap, title: 'Learning coach', text: "An AI coach that answers from each learner's own live path." },
      { icon: LifeBuoy, title: 'Support bot', text: 'Finds answers with RAG, and looks up payments and progress directly so it never guesses them.' },
      { icon: Mail, title: 'Email agent', text: 'Runs across several LLMs, with one sub-agent to classify and another to review.' },
      { icon: ShieldCheck, title: 'Guardrails', text: 'Five layers of LLM safety checks, backed by a regression suite.' },
      { icon: CreditCard, title: 'Payments', text: 'Multi-currency checkout through Razorpay, PhonePe and Stripe.' },
      { icon: Server, title: 'Self-hosted', text: 'Runs on an Ubuntu VPS with separate development and production databases.' },
    ],
    tech: ['React', 'TypeScript', 'Supabase', 'Python', 'FastAPI', 'ChromaDB', 'NGINX', 'Ubuntu', 'Stripe', 'Razorpay', 'PhonePe'],
  },
  'dice-alley': {
    stats: [
      { value: '9', label: 'multiplayer games' },
      { value: '30+', label: 'achievements' },
      { value: '1 code', label: 'to get friends in' },
    ],
    flowTitle: 'How a game night starts',
    flow: [
      { name: 'Party', text: 'Start a party in the browser, as a member or a guest.' },
      { name: 'Invite', text: 'Send one code or link to your friends.' },
      { name: 'Vote', text: 'Everyone votes on what to play.' },
      { name: 'Play', text: 'The game opens for the whole party, with voice chat.' },
    ],
    highlights: [
      { icon: Workflow, title: 'Host-authoritative engine', text: "One player's game is the source of truth, and every move syncs over Supabase Realtime." },
      { icon: RefreshCw, title: 'Drop out, drop back in', text: 'Late joiners catch up, and reconnecting players resume from a snapshot.' },
      { icon: Mic, title: 'Voice chat from scratch', text: 'Peer-to-peer audio over a WebRTC mesh, with no third-party voice service.' },
      { icon: Bot, title: 'Bots for empty seats', text: 'Each game is its own TypeScript state machine with AI players.' },
      { icon: Trophy, title: 'Reasons to return', text: 'XP, levels, daily streaks, a live leaderboard and spectator mode.' },
      { icon: Lock, title: 'Safe guest play', text: 'Anonymous sign-in, protected by Postgres row-level security.' },
    ],
    extra: {
      title: 'The games',
      items: ['Property Empire', 'Naval Clash', 'Hexland', 'Color Clash', "Texas Hold'em Poker", 'Mystery Manor', 'Quick Draw', 'Doodle Dash', 'Spymaster'],
    },
    tech: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'WebRTC', 'Tailwind CSS', 'Three.js'],
  },
  autoting: {
    stats: [
      { value: '1 brief', label: 'becomes posts for 5 platforms' },
      { value: '4', label: 'agents in the content pipeline' },
      { value: '9', label: 'SEO tools' },
    ],
    flowTitle: 'Four agents, one campaign',
    flow: [
      { name: 'Brand archaeologist', text: "Reads a company's site to work out what it stands for." },
      { name: 'Strategist', text: 'Turns that into an angle for the campaign.' },
      { name: 'Copywriter', text: 'Writes each post for the platform it will live on.' },
      { name: 'Film director', text: 'Plans the visual scene that goes with it.' },
    ],
    highlights: [
      { icon: Fingerprint, title: 'Brand Soul', text: "Captures belief, audience, voice and look using Simon Sinek's Golden Circle, so content leads with why." },
      { icon: Image, title: 'Images that get judged', text: 'A two-stage image engine makes several versions and a vision model scores them.' },
      { icon: CalendarDays, title: 'Content calendar', text: 'Give it a goal and it plans up to a month of posts, captions included.' },
      { icon: Radar, title: 'Competitor radar', text: 'Watches competitor pages, flags changes and drafts a counter-campaign.' },
      { icon: Zap, title: 'Autopilot', text: 'Point it at any website and it suggests campaign ideas on its own.' },
      { icon: Lock, title: 'Built to be safe', text: 'Guarded crawling, and user API keys encrypted at rest.' },
    ],
    tech: ['Next.js', 'TypeScript', 'Python', 'FastAPI', 'Supabase', 'Gemini', 'Claude', 'Buffer', 'Tailwind CSS'],
  },
  'ai-newsletter': {
    stats: [
      { value: '~150', label: 'stories scanned per issue' },
      { value: '5–7', label: 'make the cut' },
      { value: '8.5/10', label: 'pass mark for a draft' },
    ],
    flowTitle: 'Four agents put out each issue',
    flow: [
      { name: 'Scout', text: 'Pulls from Hacker News, RSS and Reddit, then narrows it to the best few.' },
      { name: 'Anchor', text: 'Finds the themes and writes the issue.' },
      { name: 'Copy Editor', text: 'Checks facts, tone and structure, and sends weak drafts back.' },
      { name: 'Publisher', text: 'Tests every link, adds a hero image and publishes.' },
    ],
    highlights: [
      { icon: Scale, title: 'An editor that pushes back', text: 'Drafts are scored against their sources and rewritten up to three times.' },
      { icon: Brain, title: 'Remembers past issues', text: 'ChromaDB memory across issues keeps it from repeating itself.' },
      { icon: Monitor, title: 'Live control room', text: 'An admin panel shows what every agent is doing in real time.' },
      { icon: Coins, title: 'Knows what it costs', text: 'Every API call is logged by agent, model and day, with a monthly forecast.' },
      { icon: Newspaper, title: 'Breaking news mode', text: 'Give it a topic and it produces a special issue off schedule.' },
      { icon: Mail, title: 'Seven sections', text: 'Readers subscribe only to the topics they care about.' },
    ],
    tech: ['Next.js', 'TypeScript', 'Python', 'FastAPI', 'LangGraph', 'Supabase', 'Gemini', 'DeepSeek', 'ChromaDB', 'Resend', 'Tailwind CSS'],
  },
  'verified-code-optimizer': {
    stats: [
      { value: '33.9M', label: 'parameters, no pretrained weights' },
      { value: '30,089', label: 'training examples' },
      { value: '4 GB', label: 'laptop GPU, about 30 hours' },
    ],
    flowTitle: 'No rewrite is accepted without proof',
    flow: [
      { name: 'Scan', text: 'Reads the code structure to find slow spots.' },
      { name: 'Propose', text: 'Suggests a faster version of the function.' },
      { name: 'Verify', text: 'Runs both versions on hundreds of random inputs and compares results.' },
      { name: 'Measure', text: 'Times them and fits complexity curves to confirm the gain.' },
    ],
    highlights: [
      { icon: Puzzle, title: 'Tokenizer by hand', text: 'A custom byte-pair encoder with an 8,000-token vocabulary.' },
      { icon: Dna, title: 'Modern architecture', text: 'Eight layers with rotary positions, RMSNorm and SwiGLU, each written from scratch.' },
      { icon: Gauge, title: 'Trained to 0.157 loss', text: 'Fitted into 4 GB using mixed precision and gradient accumulation.' },
      { icon: Plug, title: 'Swap the brain', text: 'Suggestions can come from the local model, the Claude API or plain rules.' },
      { icon: FileCheck, title: 'Shows its evidence', text: 'HTML reports put before, after and timings side by side.' },
      { icon: Workflow, title: 'Fits real projects', text: 'Scans whole repos, applies safe fixes and runs in CI.' },
    ],
    tech: ['Python', 'PyTorch', 'Flask', 'Claude', 'Gemini', 'GitHub Actions'],
  },
  'jarvis-agent': {
    stats: [
      { value: '~100', label: 'tools it can call' },
      { value: '~5,300', label: 'lines of Python' },
      { value: '$0', label: 'to run, on free-tier Gemini' },
    ],
    flowTitle: 'What happens after "Jarvis…"',
    flow: [
      { name: 'Listen', text: 'Hears the wake word, or takes a typed command.' },
      { name: 'Plan', text: 'Breaks the goal into steps you can watch tick off.' },
      { name: 'Act', text: 'Works through the browser, desktop apps or its own tools.' },
      { name: 'Verify', text: 'Looks at the screen to check it actually worked.' },
    ],
    highlights: [
      { icon: Globe, title: 'Uses any website', text: 'Numbers everything clickable on a page, so no site needs custom code.' },
      { icon: MonitorSmartphone, title: 'Controls Windows apps', text: 'Works native apps through the Windows accessibility layer.' },
      { icon: Brain, title: 'Long-term memory', text: 'Remembers your preferences and recalls the relevant ones before each command.' },
      { icon: Smartphone, title: 'Runs from your phone', text: 'Send a Telegram text or voice note and it does the task on the PC.' },
      { icon: Sparkles, title: 'Teaches itself', text: 'Can write a new tool, load it and keep using it.' },
      { icon: Eye, title: 'Live display', text: 'Shows what it heard, what it is doing and how much quota is left.' },
    ],
    tech: ['Python', 'Gemini', 'Playwright', 'OpenCV', 'Telegram'],
  },
  MockMate: {
    stats: [
      { value: '2nd', label: 'place, GDG FlutterSprint' },
      { value: '0–100', label: 'score for every session' },
      { value: '5', label: 'coaching tips each time' },
    ],
    flowTitle: 'One practice round',
    flow: [
      { name: 'Set up', text: 'Add the role, your CV or a job description.' },
      { name: 'Answer', text: 'Respond to tailored questions on camera.' },
      { name: 'Analyse', text: 'ML Kit reads your delivery while Gemini reviews what you said.' },
      { name: 'Improve', text: 'Get a score and specific things to work on.' },
    ],
    highlights: [
      { icon: Eye, title: 'Eye contact', text: 'Tracks how well you stay engaged with the camera.' },
      { icon: Smile, title: 'Expression and posture', text: 'Measures smile, head movement and whether you stay in frame.' },
      { icon: MessageSquareText, title: 'Filler words', text: 'Counts every "um", "uh" and "like".' },
      { icon: Gauge, title: 'Tone', text: 'Tells you if you came across as confident, enthusiastic or hesitant.' },
      { icon: FileText, title: 'Transcript', text: 'Turns each answer into text you can read back.' },
      { icon: History, title: 'Progress', text: 'Keeps past sessions so you can see scores move.' },
    ],
    tech: ['Flutter', 'Dart', 'Gemini', 'ML Kit'],
  },
};
