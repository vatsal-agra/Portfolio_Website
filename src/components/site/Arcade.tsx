import { Play } from 'lucide-react';
import { playableProjects } from '@/data/projects';
import { useProjectDialog } from './ProjectDialog';

const Arcade = () => {
  const { playGame } = useProjectDialog();

  return (
    <section id="arcade" className="bg-[hsl(var(--night))] py-24 text-white lg:py-36">
      <div className="wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="section-title">The Arcade</h2>
          <div className="max-w-md text-lg text-white/75">
            <p>
              These aren&rsquo;t just screenshots, they&rsquo;re the real thing. Built in Python, ported to your
              browser. Pick one and play.
            </p>
            <p className="mt-3 hidden text-base [@media(pointer:coarse)]:block">
              On a phone, go for the first two or the A* visualiser. The others need a keyboard.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-6">
          {playableProjects.map((p, i) => (
            <div
              key={p.repoName}
              className={`flex flex-col ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'} ${i === 4 ? 'sm:col-span-2' : ''}`}
            >
              <button
                onClick={() => playGame(p.gameKey!)}
                aria-label={`Play ${p.title}`}
                className={`group relative w-full overflow-hidden rounded-md ${
                  i === 4 ? 'aspect-[4/3] sm:aspect-[8/3] lg:aspect-[4/3]' : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={p.thumbnail}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-md bg-white px-3.5 py-2 text-sm font-semibold text-foreground transition-colors group-hover:bg-primary group-hover:text-white">
                  <Play size={14} fill="currentColor" aria-hidden /> Play
                </span>
              </button>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className={`font-semibold ${i < 2 ? 'text-2xl' : 'text-lg'}`}>{p.title}</h3>
                {p.github && (
                  <a
                    href={p.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${p.title} source code`}
                    className="text-white/70 underline-offset-[6px] hover:text-white hover:underline"
                  >
                    Code
                  </a>
                )}
              </div>
              {i < 2 && <p className="mt-2 max-w-xl leading-relaxed text-white/75">{p.description}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Arcade;
