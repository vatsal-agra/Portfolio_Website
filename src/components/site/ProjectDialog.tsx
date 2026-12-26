import { createContext, lazy, Suspense, useCallback, useContext, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowUpRight } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { GameKey, Project } from '@/data/projects';

// Games load only when someone presses Play.
const GAMES = {
  'space-invaders': lazy(() => import('@/components/SpaceInvadersGame')),
  'brick-breaker': lazy(() => import('@/components/BrickBreakerGame')),
  'traffic-rider': lazy(() => import('@/components/TrafficRiderGame')),
  'tic-tac-toe': lazy(() => import('@/components/TicTacToeGame')),
  pathfinder: lazy(() => import('@/components/PathfinderGame')),
} satisfies Record<GameKey, unknown>;

interface ProjectDialogAPI {
  openProject: (p: Project) => void;
  playGame: (key: GameKey) => void;
}

const Ctx = createContext<ProjectDialogAPI>({ openProject: () => {}, playGame: () => {} });
export const useProjectDialog = () => useContext(Ctx);

export const ProjectDialogProvider = ({ children }: { children: ReactNode }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [game, setGame] = useState<GameKey | null>(null);

  const close = useCallback(() => {
    setProject(null);
    setGame(null);
  }, []);

  const Game = game && GAMES[game];

  return (
    <Ctx.Provider value={{ openProject: setProject, playGame: setGame }}>
      {children}

      <Dialog open={!!game} onOpenChange={(o) => !o && close()}>
        {/* Each game draws its own close button, so the dialog's is hidden. */}
        <DialogContent className="game-stage max-h-[96vh] max-w-4xl overflow-y-auto border-0 bg-black p-0 [&>button]:hidden">
          <DialogTitle className="sr-only">{game?.replace(/-/g, ' ')}</DialogTitle>
          <DialogDescription className="sr-only">Playable browser game. Press Escape to exit.</DialogDescription>
          <Suspense fallback={<p className="p-16 text-center text-white">Loading game...</p>}>
            {Game && <Game onClose={close} />}
          </Suspense>
        </DialogContent>
      </Dialog>

      <Dialog open={!!project} onOpenChange={(o) => !o && close()}>
        <DialogContent className="block max-h-[92vh] max-w-3xl overflow-y-auto p-6 sm:p-12">
          {project && <ProjectDetails project={project} />}
        </DialogContent>
      </Dialog>
    </Ctx.Provider>
  );
};

const ProjectDetails = ({ project }: { project: Project }) => (
  <>
    <DialogTitle className="display pr-8 text-3xl leading-[1.1] sm:text-4xl">{project.title}</DialogTitle>
    <DialogDescription className="mt-5 text-lg leading-relaxed">{project.description}</DialogDescription>

    {(project.demo || project.github) && (
      <div className="mt-6 flex gap-7 font-medium text-primary">
        {project.demo && (
          <a
            href={project.demo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline-offset-[6px] hover:underline"
          >
            Visit site <ArrowUpRight size={18} aria-hidden />
          </a>
        )}
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline-offset-[6px] hover:underline"
          >
            View on GitHub <ArrowUpRight size={18} aria-hidden />
          </a>
        )}
      </div>
    )}

    <div className="readme mt-8 border-t pt-8 leading-relaxed">
      {/* The dialog already shows the title, so drop the README's own heading. */}
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{project.readme.replace(/^# .*\n+/, '')}</ReactMarkdown>
    </div>
  </>
);
