import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './Experience.css';

const experiences = [
  {
    year: 'Jul 2026',
    duration: '1 month',
    title: 'Full Stack Development Intern',
    org: 'Cognifyz Technologies',
    type: 'Full Stack',
    color: '#6366f1',
    bullets: [
      'Built 5 task-based MERN apps (PulseBoard, ServerPulse, AuthVault, ShopNest, FormFlow) covering authentication, REST APIs, and database models.',
      'Implemented JWT-based auth and role-aware flows aligned with real-world access control patterns.',
      'Deployed full-stack applications to cloud platforms (Vercel, Render) with MongoDB Atlas as the database layer.',
    ],
  },
  {
    year: 'Aug 2025',
    duration: '1 month',
    title: 'Frontend Developer Intern',
    org: 'CodeAlpha',
    type: 'Frontend',
    color: '#06b6d4',
    bullets: [
      'Developed responsive, interactive UIs with HTML, CSS, and JavaScript for internship deliverables.',
      'Translated design requirements into reusable components with consistent spacing and mobile-first layouts.',
      'Used Git for version control and iterative feature delivery across the internship timeline.',
    ],
  },
];

export default function Experience() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const hasPlayedRef = useRef(false);
  const [visible, setVisible] = useState(prefersReducedMotion);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767.98px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const triggerEntrance = useCallback(() => {
    if (prefersReducedMotion) {
      setVisible(true);
      return;
    }
    if (hasPlayedRef.current) return;
    hasPlayedRef.current = true;
    setVisible(true);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const onSectionEnter = (e) => {
      if (e.detail?.id === 'experience') triggerEntrance();
    };
    window.addEventListener('section:enter', onSectionEnter);
    return () => window.removeEventListener('section:enter', onSectionEnter);
  }, [triggerEntrance]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          if (entry.intersectionRatio >= 0.12) triggerEntrance();
        } else {
          hasPlayedRef.current = false;
          if (!prefersReducedMotion) setVisible(false);
        }
      },
      { threshold: [0, 0.12] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion, triggerEntrance]);

  const startX = isMobile ? 14 : 32;
  const startRotateY = isMobile ? -16 : -38;
  const loopsPaused = !isInView || !isTabVisible || prefersReducedMotion;

  return (
    <section
      id="experience"
      ref={sectionRef}
      className={`section-padding experience-section ${loopsPaused ? 'exp-loops-paused' : ''}`}
    >
      <div className="container content-width">
        <header className="section-header">
          <p className="section-label">Work</p>
          <h2 className="section-title">Experience</h2>
          <p className="section-subtitle">
            Internships focused on shipping full-stack and frontend features.
          </p>
        </header>

        <div className="exp-timeline">
          <motion.div
            className="exp-timeline-line"
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { scaleY: 0 }}
            animate={prefersReducedMotion || visible ? { scaleY: 1 } : { scaleY: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
            }
          />

          {experiences.map((item, index) => {
            const reachDelay = 0.22 + index * 0.34;
            return (
              <div key={`${item.year}-${item.org}`} className="exp-timeline-item">
                {/* Timeline node */}
                <motion.div
                  className="exp-node"
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }}
                  animate={
                    prefersReducedMotion || visible
                      ? { scale: [0.6, 1.22, 1], opacity: 1 }
                      : { scale: 0.6, opacity: 0 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.4, delay: reachDelay, ease: [0.16, 1, 0.3, 1] }
                  }
                >
                  <div className="exp-node-dot" />
                </motion.div>

                {/* Short horizontal branch */}
                <svg
                  className="exp-branch-svg"
                  viewBox="0 0 28 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <motion.line
                    x1="0"
                    y1="6"
                    x2="28"
                    y2="6"
                    stroke="url(#expBranchGrad)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                    animate={
                      prefersReducedMotion || visible
                        ? { pathLength: 1, opacity: 1 }
                        : { pathLength: 0, opacity: 0 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.24, delay: reachDelay + 0.08, ease: [0.16, 1, 0.3, 1] }
                    }
                  />
                  <defs>
                    <linearGradient id="expBranchGrad" x1="0" y1="0" x2="28" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#60A5FA" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Card */}
                <motion.article
                  tabIndex={0}
                  className="exp-card glass-card"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: startX, rotateY: startRotateY }
                  }
                  animate={
                    prefersReducedMotion || visible
                      ? { opacity: 1, x: 0, rotateY: 0 }
                      : { opacity: 0, x: startX, rotateY: startRotateY }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : {
                          duration: 0.48,
                          delay: reachDelay + 0.16,
                          ease: [0.16, 1, 0.3, 1],
                        }
                  }
                  style={{ transformPerspective: 900, transformOrigin: 'left center' }}
                >
                  <div className="exp-card-header">
                    <div className="exp-card-meta">
                      <span className="exp-year">{item.year}</span>
                      <span
                        className="exp-type-badge"
                        style={{
                          color: item.color,
                          background: `${item.color}18`,
                          borderColor: `${item.color}35`,
                        }}
                      >
                        {item.type}
                      </span>
                    </div>
                    <div className="exp-org-row">
                      <h3 className="exp-title">{item.title}</h3>
                      <span className="exp-org">{item.org}</span>
                    </div>
                  </div>

                  <ul className="exp-bullets">
                    {item.bullets.map((bullet) => (
                      <li key={bullet} className="exp-bullet">
                        <span className="exp-bullet-dot" style={{ background: item.color }} aria-hidden="true" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
