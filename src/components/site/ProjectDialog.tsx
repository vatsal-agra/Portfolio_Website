import { createContext, lazy, Suspense, useCallback, useContext, useState, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { GameKey, Project } from '@/data/projects';

// Games load only when someone presses Play.
const GAMES = {
  'flappy-ai': lazy(() => import('@/components/FlappyAIGame')),
  obby: lazy(() => import('@/components/Obby3DGame')),
  'space-invaders': lazy(() => import('@/components/SpaceInvadersGame')),
  'traffic-rider': lazy(() => import('@/components/TrafficRiderGame')),
  pathfinder: lazy(() => import('@/components/PathfinderGame')),
} satisfies Record<GameKey, unknown>;

const ProjectDetails = lazy(() => import('./ProjectDetails'));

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
        <DialogContent className="project-dialog flex flex-col gap-0 max-h-[94svh] w-[calc(100%-1.5rem)] max-w-5xl overflow-y-auto rounded-xl border-0 p-0">
          <DialogTitle className="sr-only">{project?.title}</DialogTitle>
          <DialogDescription className="sr-only">{project?.description}</DialogDescription>
          <Suspense fallback={<div className="h-[60vh]" />}>{project && <ProjectDetails project={project} />}</Suspense>
        </DialogContent>
      </Dialog>
    </Ctx.Provider>
  );
};
