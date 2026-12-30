import { lazy, Suspense, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Home from '../components/Home';
import Footer from '../components/Footer';
import { FiArrowUp } from 'react-icons/fi';

const Projects = lazy(() => import('../components/Projects'));
const Experience = lazy(() => import('../components/Experience'));
const About = lazy(() => import('../components/About'));
const Skills = lazy(() => import('../components/Skills'));
const Certificates = lazy(() => import('../components/Certificates'));
const Contact = lazy(() => import('../components/Contact'));

function SectionFallback() {
  return (
    <div className="section-padding section-fallback" aria-hidden="true">
      <div className="container content-width">
        <div className="page-loader">
          <div className="spinner-grad" />
        </div>
      </div>
    </div>
  );
}

export default function Portfolio() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const handler = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Home />
        <Suspense fallback={<SectionFallback />}>
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Certificates />
          <Contact />
        </Suspense>
      </main>
      <Footer />

      <button
        id="back-to-top"
        className={showTop ? 'visible' : ''}
        onClick={scrollTop}
        aria-label="Back to top"
      >
        <FiArrowUp aria-hidden="true" />
      </button>
    </>
  );
}
