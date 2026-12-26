import { ProjectDialogProvider } from '@/components/site/ProjectDialog';
import Header from '@/components/site/Header';
import Hero from '@/components/site/Hero';
import Work from '@/components/site/Work';
import Arcade from '@/components/site/Arcade';
import About from '@/components/site/About';
import Contact from '@/components/site/Contact';

const App = () => (
  <ProjectDialogProvider>
    <Header />
    <main>
      <Hero />
      <Work />
      <Arcade />
      <About />
      <Contact />
    </main>
  </ProjectDialogProvider>
);

export default App;
