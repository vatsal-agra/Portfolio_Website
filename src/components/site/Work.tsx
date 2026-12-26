import { ArrowUpRight, Plus } from 'lucide-react';
import { featuredProjects, GITHUB_PROFILE } from '@/data/projects';
import { useProjectDialog } from './ProjectDialog';

const live = featuredProjects.filter((p) => p.thumbnail);
const rest = featuredProjects.filter((p) => !p.thumbnail);

const Work = () => {
  const { openProject } = useProjectDialog();

  return (
    <section id="work" className="wrap py-24 lg:py-36">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="section-title">What I&rsquo;ve built</h2>
        <p className="max-w-md text-lg text-muted-foreground">
          From production AI platforms to browser-playable games. A curated selection, with 30+ more on GitHub.
        </p>
      </div>

      <div className="mt-14 grid gap-x-8 gap-y-14 lg:mt-20 lg:grid-cols-12">
        {live.map((p, i) => {
          const [name] = p.title.split(' — ');
          return (
            <article key={p.repoName} className={i === 0 ? 'lg:col-span-7' : 'lg:col-span-5'}>
              <a
                href={p.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${name}`}
                className="group block overflow-hidden rounded-md border"
              >
                <img
                  src={p.thumbnail}
                  alt={`${name} home page`}
                  width={1440}
                  height={900}
                  className="aspect-[16/10] w-full object-cover object-left-top transition-transform duration-500 group-hover:scale-[1.02] lg:aspect-auto lg:h-[27rem]"
                />
              </a>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{p.title}</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">{p.description}</p>
              <div className="mt-5 flex gap-7 font-medium">
                <a
                  href={p.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary underline-offset-[6px] hover:underline"
                >
                  Visit site <ArrowUpRight size={18} aria-hidden />
                </a>
                <button onClick={() => openProject(p)} className="underline-offset-[6px] hover:underline">
                  How it works
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ul className="mt-20 border-t lg:mt-28">
        {rest.map((p) => {
          const [name, subtitle] = p.title.split(' — ');
          return (
            <li key={p.repoName} className="border-b">
              <button
                onClick={() => openProject(p)}
                className="grid w-full gap-x-8 gap-y-3 py-8 text-left lg:grid-cols-12 lg:py-10"
              >
                <span className="lg:col-span-5">
                  <span className="row-title block text-2xl font-semibold leading-tight tracking-tight lg:text-[1.75rem]">
                    {name}
                  </span>
                  {subtitle && <span className="mt-1.5 block text-muted-foreground">{subtitle}</span>}
                </span>
                <span className="leading-relaxed text-muted-foreground lg:col-span-5">{p.description}</span>
                <span className="flex items-start justify-between gap-4 font-medium lg:col-span-2">
                  {p.tag}
                  <Plus size={22} className="shrink-0 text-primary" aria-hidden />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <a
        href={GITHUB_PROFILE}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 inline-flex items-center gap-1 font-medium text-primary underline-offset-[6px] hover:underline"
      >
        More on GitHub <ArrowUpRight size={18} aria-hidden />
      </a>
    </section>
  );
};

export default Work;
