import { ArrowUpRight } from 'lucide-react';
import { featuredProjects, GITHUB_PROFILE, type Project } from '@/data/projects';
import { Device } from './Device';
import { useProjectDialog } from './ProjectDialog';

const Card = ({ project, wide }: { project: Project; wide?: boolean }) => {
  const { openProject } = useProjectDialog();
  const [name, subtitle] = project.title.split(' — ');
  const href = project.demo ?? project.github;

  return (
    <article className={wide ? 'md:col-span-2' : undefined}>
      <button
        onClick={() => openProject(project)}
        aria-label={`How ${name} works`}
        style={{ backgroundColor: project.stage }}
        className={`group flex w-full items-center justify-center overflow-clip rounded-xl ${
          wide ? 'aspect-[4/3] md:aspect-[2/1]' : 'aspect-[4/3]'
        }`}
      >
        <div
          className={`transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            wide ? 'w-[92%] md:w-[70%]' : project.phoneScreens ? 'w-[84%]' : 'w-[92%]'
          }`}
        >
          <Device project={project} />
        </div>
      </button>

      <div className={wide ? 'mt-6 grid gap-x-8 md:grid-cols-2 lg:gap-x-12' : 'mt-6'}>
        <div>
          <div className="flex items-baseline justify-between gap-6">
            <h3 className="text-2xl font-semibold leading-tight tracking-tight">{name}</h3>
            <p className={`shrink-0 font-medium ${wide ? 'md:hidden' : ''}`}>{project.tag}</p>
          </div>
          {subtitle && <p className="mt-1.5 text-muted-foreground">{subtitle}</p>}
          {wide && <p className="mt-1.5 hidden font-medium md:block">{project.tag}</p>}
        </div>
        <div>
          <p className={`max-w-xl leading-relaxed text-muted-foreground ${wide ? 'mt-3 md:mt-0.5' : 'mt-3'}`}>
            {project.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3 font-medium">
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary underline-offset-[6px] hover:underline"
              >
                {project.demo ? 'Visit site' : 'View on GitHub'} <ArrowUpRight size={18} aria-hidden />
              </a>
            )}
            <button onClick={() => openProject(project)} className="underline-offset-[6px] hover:underline">
              How it works
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

const Work = () => (
  <section id="work" className="wrap py-24 lg:py-36">
    <h2 className="section-title">What I&rsquo;ve built</h2>
    <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground lg:text-xl lg:leading-relaxed">
      From production AI platforms to browser-playable games. A curated selection, with 30+ more on GitHub.
    </p>

    <div className="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:mt-16 lg:gap-x-12 lg:gap-y-20">
      {featuredProjects.map((p, i) => (
        <Card key={p.repoName} project={p} wide={i === 0} />
      ))}
    </div>

    <a
      href={GITHUB_PROFILE}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-16 inline-flex items-center gap-1 text-lg font-medium text-primary underline-offset-[6px] hover:underline lg:mt-20"
    >
      More on GitHub <ArrowUpRight size={20} aria-hidden />
    </a>
  </section>
);

export default Work;
