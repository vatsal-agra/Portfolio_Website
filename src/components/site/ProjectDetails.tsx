import { ArrowUpRight } from 'lucide-react';
import { brandIcons } from '@/data/brandIcons';
import { fallbackIcons, projectDetails } from '@/data/projectDetails';
import type { Project } from '@/data/projects';
import { Device } from './Device';

/** Whether white text reads better than dark text on this hex colour. */
const isDark = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 < 120;
};

const TechLogo = ({ name }: { name: string }) => {
  const brand = brandIcons[name];
  const Fallback = fallbackIcons[name];
  return (
    <li className="flex items-center gap-2.5 font-medium">
      {brand ? (
        <svg viewBox="0 0 24 24" width={26} height={26} fill={brand.color} aria-hidden>
          <path d={brand.path} />
        </svg>
      ) : (
        Fallback && <Fallback size={26} strokeWidth={1.75} className="text-primary" aria-hidden />
      )}
      {name}
    </li>
  );
};

const ProjectDetails = ({ project }: { project: Project }) => {
  const detail = projectDetails[project.repoName];
  const [name, subtitle] = project.title.split(' — ');
  const stage = project.stage ?? '#8a472e';
  const dark = isDark(stage);

  return (
    <>
      <header
        style={{ backgroundColor: stage }}
        className={`grid shrink-0 items-center overflow-clip gap-x-10 gap-y-8 p-6 pt-14 sm:p-10 md:grid-cols-2 lg:p-12 ${
          dark ? 'text-white' : 'text-foreground'
        }`}
      >
        <div>
          <p className="font-medium">{project.tag}</p>
          <p className="display mt-3 text-3xl leading-[1.05] sm:text-4xl">{name}</p>
          {subtitle && <p className="mt-3 text-lg font-medium">{subtitle}</p>}
          <p className="mt-4 leading-relaxed">{project.description}</p>
          <div className="mt-6 flex flex-wrap gap-3 font-medium empty:hidden">
            {project.demo && <HeaderLink href={project.demo} label="Visit site" />}
            {project.github && <HeaderLink href={project.github} label="View on GitHub" />}
          </div>
        </div>
        <Device project={project} />
      </header>

      {detail && (
        <div className="space-y-12 p-6 sm:p-10 lg:space-y-14 lg:p-12">
          <dl className="grid gap-y-6 sm:grid-cols-3 sm:divide-x">
            {detail.stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse justify-end gap-1.5 sm:px-6 sm:first:pl-0">
                <dt className="text-muted-foreground">{s.label}</dt>
                <dd className="display text-4xl text-primary">{s.value}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h3 className="text-xl font-semibold tracking-tight">{detail.flowTitle}</h3>
            <ol className="mt-6 grid gap-y-6 md:grid-cols-4">
              {detail.flow.map((step, i) => (
                <li key={step.name} className="flow-step relative pl-12 md:pl-0 md:pr-6 md:pt-14">
                  <span className="absolute left-0 top-0 z-10 grid h-9 w-9 place-items-center rounded-full bg-primary font-semibold text-white">
                    {i + 1}
                  </span>
                  <p className="font-semibold">{step.name}</p>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h3 className="text-xl font-semibold tracking-tight">Under the hood</h3>
            <ul className="mt-6 grid gap-x-10 gap-y-7 md:grid-cols-2">
              {detail.highlights.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <Icon size={24} strokeWidth={1.75} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {detail.extra && (
            <section>
              <h3 className="text-xl font-semibold tracking-tight">{detail.extra.title}</h3>
              <ul className="mt-5 flex flex-wrap gap-2.5">
                {detail.extra.items.map((item) => (
                  <li key={item} className="rounded-md bg-secondary px-3.5 py-2 font-medium">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h3 className="text-xl font-semibold tracking-tight">Built with</h3>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-5">
              {detail.tech.map((t) => (
                <TechLogo key={t} name={t} />
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
};

const HeaderLink = ({ href, label }: { href: string; label: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1.5 rounded-md bg-white px-5 py-3 text-foreground transition-colors hover:bg-white/85"
  >
    {label} <ArrowUpRight size={18} aria-hidden />
  </a>
);

export default ProjectDetails;
