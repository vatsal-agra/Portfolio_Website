import { useEffect, useRef, useState } from 'react';
import type { Project } from '@/data/projects';

const Laptop = ({ src }: { src: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Open when nearly half the laptop is visible; close again only once it is fully off screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.45) setOpen(true);
        else if (!entry.isIntersecting) setOpen(false);
      },
      { threshold: [0, 0.45] },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`laptop w-full ${open ? 'is-open' : ''}`}>
      <div className="laptop-lid">
        <img src={src} alt="" width={1400} height={875} loading="lazy" className="aspect-[16/10] w-full object-cover object-left-top" />
      </div>
      <div className="laptop-base" />
    </div>
  );
};

const Phones = ({ screens }: { screens: string[] }) => (
  <div className="phones w-full">
    {screens.map((src) => (
      <div key={src} className="phone">
        <img src={src} alt="" width={382} height={850} loading="lazy" className="w-full" />
      </div>
    ))}
  </div>
);

/** The project's screenshot in a laptop, or its app screens in phones. */
export const Device = ({ project }: { project: Project }) =>
  project.phoneScreens ? <Phones screens={project.phoneScreens} /> : <Laptop src={project.thumbnail} />;
