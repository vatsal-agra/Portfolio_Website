import skills from '@/data/skillsData.json';
import { facts, RESUME } from '@/data/site';

const groups = [
  { title: 'AI & ML', cat: 'AI/ML' },
  { title: 'Development', cat: 'Development' },
  { title: 'Languages', cat: 'Language' },
  { title: 'Design', cat: 'Design' },
  { title: 'Working style', cat: 'Soft Skills' },
].map(({ title, cat }) => ({ title, items: skills.filter((s) => s.cat === cat).map((s) => s.name) }));

const About = () => (
  <section id="about" className="wrap py-24 lg:py-36">
    <h2 className="section-title">The story so far</h2>

    <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-8">
      <div className="max-w-[42rem] space-y-6 text-lg leading-relaxed lg:col-span-7 lg:text-xl lg:leading-relaxed">
        <p>
          Hey, I&rsquo;m Vatsal Agrawal, a Computer Science (AI &amp; ML) undergrad at VIT Chennai and co-founder of
          AISkillBench.
        </p>
        <p>
          I design and ship production-grade AI systems end-to-end: from a transformer language model built from
          scratch in PyTorch, to autonomous multi-agent LLM platforms and full-stack SaaS, several already deployed to
          production.
        </p>
        <p>
          My work spans deep learning, LLM agents &amp; RAG, computer vision, and full-stack + mobile development. I
          love taking a raw idea all the way to a live, polished product, and obsessing over the details in between.
        </p>
        <p>
          A relentless solo builder with 30+ projects shipped, I recently took 2nd Place at the GDG FlutterSprint
          Hackathon with MockMate, a multimodal AI interview coach.
        </p>
        <a
          href={RESUME}
          target="_blank"
          rel="noopener noreferrer"
          className="!mt-10 inline-block rounded-md bg-primary px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-[hsl(var(--clay-deep))]"
        >
          View full resume
        </a>
      </div>

      <dl className="self-start border-t lg:col-span-4 lg:col-start-9">
        {facts.map((f) => (
          <div key={f.label} className="grid grid-cols-[6rem_1fr] gap-4 border-b py-4">
            <dt className="text-muted-foreground">{f.label}</dt>
            <dd className="font-medium">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>

    <h3 className="display mt-24 text-3xl lg:mt-32 lg:text-4xl">Skills</h3>
    <dl className="mt-10 border-t">
      {groups.map((g) => (
        <div key={g.title} className="grid gap-x-8 gap-y-2 border-b py-6 lg:grid-cols-12">
          <dt className="text-lg font-semibold lg:col-span-3">{g.title}</dt>
          <dd className="text-lg leading-relaxed text-muted-foreground lg:col-span-9">{g.items.join(', ')}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export default About;
