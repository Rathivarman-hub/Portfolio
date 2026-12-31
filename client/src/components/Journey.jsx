import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { FaGraduationCap } from 'react-icons/fa';
import { FiBriefcase, FiBookOpen } from 'react-icons/fi';
import { projects } from '../data/projects';
import './Journey.css';

const milestones = [
  {
    id: 'sslc',
    kind: 'education',
    badge: 'Education',
    year: '2020 – 2021',
    title: 'Secondary (SSLC)',
    org: 'Karaikal Ammaiyar Govt Aided Secondary School',
    bullets: [],
  },
  {
    id: 'hsc',
    kind: 'education',
    badge: 'Education',
    year: '2021 – 2023',
    title: 'Higher Secondary (HSC)',
    org: 'Thanthai Periyar Govt HR Secondary School',
    bullets: [],
  },
  {
    id: 'btech',
    kind: 'education',
    badge: 'Education · Ongoing',
    year: '2023 – 2027',
    title: 'B.Tech Computer Science and Business Systems',
    org: 'E.G.S Pillay Engineering College — CGPA: 7.9 (Zero Backlogs)',
    bullets: [],
  },
  {
    id: 'experience',
    kind: 'internship',
    badge: 'Internship · Frontend',
    year: 'Aug 2025',
    title: 'Frontend Developer Intern',
    org: 'CodeAlpha',
    bullets: [
      'Developed responsive, interactive UIs with HTML, CSS, and JavaScript for internship deliverables.',
      'Translated design requirements into reusable components with consistent spacing and mobile-first layouts.',
      'Used Git for version control and iterative feature delivery across the internship timeline.',
    ],
  },
  {
    id: 'cognifyz',
    kind: 'internship',
    badge: 'Internship · Full Stack',
    year: 'Jul 2026',
    title: 'Full Stack Development Intern',
    org: 'Cognifyz Technologies',
    bullets: [
      'Built 5 task-based MERN apps (PulseBoard, ServerPulse, AuthVault, ShopNest, FormFlow) covering authentication, REST APIs, and database models.',
      'Implemented JWT-based auth and role-aware flows aligned with real-world access control patterns.',
      'Deployed full-stack applications to cloud platforms (Vercel, Render) with MongoDB Atlas as the database layer.',
    ],
  },
];

const DESKTOP_ROOT_PATH =
  'M 50 16 C 62 120, 38 220, 50 320 C 64 420, 36 520, 50 620 C 62 720, 38 820, 50 984';
const MOBILE_ROOT_PATH =
  'M 20 16 C 28 140, 12 280, 20 420 C 28 560, 12 720, 20 984';

export default function Journey() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const timelineRef = useRef(null);
  const corePathRef = useRef(null);
  const lightDotRef = useRef(null);

  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );
  const [isLightTheme, setIsLightTheme] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'light'
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767.98px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsLightTheme(document.documentElement.getAttribute('data-theme') === 'light');
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scroll-driven downward draw
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 82%', 'end 68%'],
  });
  const pathLength = useTransform(scrollYProgress, [0, 1], [0.05, 1]);

  // Traveling light along the root path (no sparks)
  useEffect(() => {
    const pathEl = corePathRef.current;
    const dotEl = lightDotRef.current;
    if (!pathEl || !dotEl || prefersReducedMotion || !isInView || !isTabVisible) {
      return undefined;
    }

    const totalLen = pathEl.getTotalLength();
    let progress = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      progress = (progress + dt * 0.16) % 1;
      const pt = pathEl.getPointAtLength(progress * totalLen);
      dotEl.setAttribute('cx', pt.x.toFixed(2));
      dotEl.setAttribute('cy', pt.y.toFixed(2));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, isInView, isTabVisible, isMobile]);

  const pathColor = isLightTheme ? '#1D4ED8' : '#60A5FA';
  const highlightColor = isLightTheme ? '#93C5FD' : '#F8FAFC';
  const rootPathD = isMobile ? MOBILE_ROOT_PATH : DESKTOP_ROOT_PATH;
  const svgViewBox = isMobile ? '0 0 40 1000' : '0 0 100 1000';

  const stats = [
    { value: `${projects.length}`, label: 'Projects Shipped' },
    { value: '2', label: 'Internships' },
    { value: 'MERN', label: 'Core Stack' },
  ];

  const depthInitial = prefersReducedMotion
    ? false
    : { opacity: 0, scale: 0.96, y: isMobile ? 8 : 16, filter: isMobile ? 'blur(3px)' : 'blur(6px)' };

  return (
    <section id="about" ref={sectionRef} className="section-padding journey-section">
      <div className="container content-width">
        {/* Top: Photo-free About text & stats */}
        <div className="journey-about-block">
          <motion.header
            className="section-header"
            initial={depthInitial}
            whileInView={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
            }
          >
            <p className="section-label">Background &amp; Experience</p>
            <h2 className="section-title">My Journey</h2>
          </motion.header>

          <div className="journey-bio">
            <motion.p
              className="journey-desc"
              initial={depthInitial}
              whileInView={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.25 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }
              }
            >
              I&apos;m a B.Tech CSBS student (2023–2027) who learned full-stack development by building
              and deploying real projects — not just following tutorials. VendorBridge taught me
              procurement workflows and multi-role RBAC; my booking platform reinforced OTP auth and
              slot management; StockZen sharpened inventory logic and dashboard design.
            </motion.p>
            <motion.p
              className="journey-desc"
              initial={depthInitial}
              whileInView={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.25 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }
              }
            >
              Through internships at Cognifyz Technologies and CodeAlpha, I worked on production-style
              features across the stack. Outside feature work, I dedicate time to Data Structures &amp;
              Algorithms and system design fundamentals to prepare for product-based engineering interviews.
            </motion.p>
          </div>

          <div className="journey-stats">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                className="journey-stat glass-card"
                initial={prefersReducedMotion ? false : { opacity: 0, rotateX: -90 }}
                whileInView={{ opacity: 1, rotateX: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { duration: 0.45, delay: 0.15 + idx * 0.12, ease: [0.16, 1, 0.3, 1] }
                }
                style={{ transformPerspective: 600, transformOrigin: 'bottom center' }}
              >
                <span className="journey-stat-number">{stat.value}</span>
                <span className="journey-stat-label">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Below: Glowing Root Timeline */}
        <div ref={timelineRef} className="journey-timeline">
          <svg
            className="journey-root-svg"
            viewBox={svgViewBox}
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            {/* Soft wide glow */}
            <motion.path
              d={rootPathD}
              stroke={pathColor}
              strokeWidth={10}
              strokeLinecap="round"
              opacity={0.2}
              style={{ pathLength: prefersReducedMotion ? 1 : pathLength }}
            />
            {/* Colored core */}
            <motion.path
              ref={corePathRef}
              d={rootPathD}
              stroke={pathColor}
              strokeWidth={3.2}
              strokeLinecap="round"
              style={{ pathLength: prefersReducedMotion ? 1 : pathLength }}
            />
            {/* Thin bright center */}
            <motion.path
              d={rootPathD}
              stroke={highlightColor}
              strokeWidth={1.1}
              strokeLinecap="round"
              opacity={0.8}
              style={{ pathLength: prefersReducedMotion ? 1 : pathLength }}
            />
            {/* Small traveling light */}
            {!prefersReducedMotion && (
              <circle
                ref={lightDotRef}
                cx={isMobile ? 20 : 50}
                cy={16}
                r={4.2}
                fill={highlightColor}
                stroke={pathColor}
                strokeWidth={2}
              />
            )}
          </svg>

          <div className="journey-milestones">
            {milestones.map((item, idx) => {
              const isLeft = !isMobile && idx % 2 === 0;
              const sideClass = isMobile ? 'is-right' : isLeft ? 'is-left' : 'is-right';
              const startRotateY = isMobile ? -14 : isLeft ? 32 : -32;
              const isInternship = item.kind === 'internship';

              return (
                <div
                  key={item.id}
                  id={item.id === 'experience' ? 'experience' : undefined}
                  className={`journey-milestone ${sideClass}`}
                >
                  <div className="journey-node" aria-hidden="true">
                    <div className="journey-node-dot" />
                  </div>

                  <motion.article
                    tabIndex={0}
                    className={`journey-card glass-card ${isInternship ? 'is-internship' : 'is-education'}`}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, rotateY: startRotateY, x: isMobile ? 12 : isLeft ? -18 : 18 }
                    }
                    whileInView={{ opacity: 1, rotateY: 0, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
                    }
                    style={{
                      transformPerspective: 900,
                      transformOrigin: isLeft ? 'right center' : 'left center',
                    }}
                  >
                    <div className="journey-card-top">
                      <span className={`journey-kind-badge ${item.kind}`}>
                        {item.id === 'btech' ? (
                          <FaGraduationCap aria-hidden="true" />
                        ) : isInternship ? (
                          <FiBriefcase aria-hidden="true" />
                        ) : (
                          <FiBookOpen aria-hidden="true" />
                        )}
                        {item.badge}
                      </span>
                      <span className="journey-year">{item.year}</span>
                    </div>

                    <h3 className="journey-card-title">{item.title}</h3>
                    <p className="journey-card-org">{item.org}</p>

                    {item.bullets.length > 0 && (
                      <ul className="journey-bullets">
                        {item.bullets.map((bullet) => (
                          <li key={bullet} className="journey-bullet">
                            <span className="journey-bullet-dot" aria-hidden="true" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
