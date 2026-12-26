import { ArrowUpRight } from 'lucide-react';
import { featuredProjects, GITHUB_PROFILE, type Project } from '@/data/projects';
import { useProjectDialog } from './ProjectDialog';

const Shot = ({ project, name }: { project: Project; name: string }) => {
  const { openProject } = useProjectDialog();
  return (
    <button
      onClick={() => openProject(project)}
      aria-label={`How ${name} works`}
      className="group block w-full overflow-hidden rounded-md border"
    >
      <img
        src={project.thumbnail}
        alt=""
        width={1400}
        height={875}
        loading="lazy"
        className="aspect-[16/10] w-full object-cover object-left-top transition-transform duration-500 group-hover:scale-[1.02]"
      />
    </button>
  );
};

const Links = ({ project }: { project: Project }) => {
  const { openProject } = useProjectDialog();
  const href = project.demo ?? project.github;
  return (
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
  );
};

const Work = () => {
  const [lead, ...rest] = featuredProjects;

  return (
    <section id="work" className="wrap py-24 lg:py-36">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="section-title">What I&rsquo;ve built</h2>
        <p className="max-w-md text-lg text-muted-foreground">
          From production AI platforms to browser-playable games. A curated selection, with 30+ more on GitHub.
        </p>
      </div>

      <article className="mt-14 grid items-center gap-x-12 gap-y-6 lg:mt-20 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Shot project={lead} name={lead.title} />
        </div>
        <div className="lg:col-span-4">
          <h3 className="display text-3xl lg:text-4xl">{lead.title}</h3>
          <p className="mt-3 font-medium">{lead.tag}</p>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{lead.description}</p>
          <Links project={lead} />
        </div>
      </article>

      <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:mt-24 lg:gap-x-12 lg:gap-y-20">
        {rest.map((p) => {
          const [name, subtitle] = p.title.split(' — ');
          return (
            <article key={p.repoName}>
              <Shot project={p} name={name} />
              <div className="mt-6 flex items-baseline justify-between gap-6">
                <h3 className="text-2xl font-semibold leading-tight tracking-tight">{name}</h3>
                <p className="shrink-0 font-medium">{p.tag}</p>
              </div>
              {subtitle && <p className="mt-1.5 text-muted-foreground">{subtitle}</p>}
              <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">{p.description}</p>
              <Links project={p} />
            </article>
          );
        })}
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
};

export default Work;
