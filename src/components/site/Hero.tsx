import portrait from '@/assets/portrait.webp';

const Hero = () => (
  <section
    id="home"
    className="hero relative overflow-hidden text-white lg:flex lg:h-[min(100svh,58rem)] lg:min-h-[38rem] lg:items-end"
  >
    <div className="wrap relative z-10 pt-32 lg:pb-20 lg:pt-24">
      <h1 className="hero-name">
        Vatsal
        <br />
        Agrawal
      </h1>
      <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-white/90 lg:text-xl lg:leading-relaxed">
        AI/ML engineer and co-founder of AISkillBench. I ship production AI systems end-to-end, from
        transformers built from scratch to autonomous multi-agent platforms.
      </p>
      <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 font-medium">
        <a
          href="#work"
          className="rounded-md bg-white px-6 py-3.5 text-foreground transition-colors hover:bg-white/85"
        >
          View my work
        </a>
        <a href="#contact" className="py-3 underline decoration-white/50 underline-offset-[6px] hover:decoration-white">
          Get in touch
        </a>
      </div>
    </div>
    <img
      src={portrait}
      alt="Portrait of Vatsal Agrawal"
      width={1254}
      height={1254}
      className="hero-photo -mt-6 aspect-square w-full object-cover lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-full lg:w-auto"
    />
  </section>
);

export default Hero;
