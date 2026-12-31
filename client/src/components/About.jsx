import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FaFlagCheckered, FaGraduationCap } from 'react-icons/fa';
import { FiBookOpen, FiBriefcase } from 'react-icons/fi';
import { projects } from '../data/projects';
import './About.css';

const milestones = [
  {
    id: 'sslc',
    stopNumber: 1,
    kind: 'education',
    badge: 'Education · Start',
    year: '2020 – 2021',
    title: 'Secondary (SSLC)',
    org: 'Karaikal Ammaiyar Govt Aided Secondary School',
    bullets: [],
  },
  {
    id: 'hsc',
    stopNumber: 2,
    kind: 'education',
    badge: 'Education',
    year: '2021 – 2023',
    title: 'Higher Secondary (HSC)',
    org: 'Thanthai Periyar Govt HR Secondary School',
    bullets: [],
  },
  {
    id: 'btech',
    stopNumber: 3,
    kind: 'education',
    badge: 'Education · Ongoing',
    year: '2023 – 2027',
    title: 'B.Tech Computer Science and Business Systems',
    org: 'E.G.S Pillay Engineering College — CGPA: 7.9 (Zero Backlogs)',
    bullets: [],
  },
  {
    id: 'codealpha',
    stopNumber: 4,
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
    stopNumber: 5,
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

function MilestoneBadge({ item }) {
  return (
    <span className={`about-kind-badge ${item.kind}`}>
      {item.id === 'btech' ? (
        <FaGraduationCap aria-hidden="true" />
      ) : item.kind === 'internship' ? (
        <FiBriefcase aria-hidden="true" />
      ) : (
        <FiBookOpen aria-hidden="true" />
      )}
      {item.badge}
    </span>
  );
}

function buildSmoothRoadPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dy = p1.y - p0.y;
    const c1x = p0.x;
    const c1y = p0.y + dy * 0.45;
    const c2x = p1.x;
    const c2y = p0.y + dy * 0.55;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function findLengthAtY(pathEl, targetY, totalLen) {
  let lo = 0;
  let hi = totalLen;
  for (let i = 0; i < 18; i += 1) {
    const mid = (lo + hi) / 2;
    const pt = pathEl.getPointAtLength(mid);
    if (pt.y < targetY) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export default function About() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const roadWrapRef = useRef(null);
  const rowRefs = useRef([]);
  const flagRef = useRef(null);

  const surfacePathRef = useRef(null);
  const litPathRef = useRef(null);
  const markerRef = useRef(null);

  const stopPointsRef = useRef([]);
  const stopLengthsRef = useRef([]);
  const totalLengthRef = useRef(0);

  const [svgSize, setSvgSize] = useState({ width: 960, height: 900 });
  const [pathD, setPathD] = useState('');
  const [pinPositions, setPinPositions] = useState([]);
  const [revealed, setRevealed] = useState(() =>
    milestones.map(() => prefersReducedMotion)
  );
  const [flagLit, setFlagLit] = useState(prefersReducedMotion);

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

  const updateScroll = useCallback(() => {
    const wrap = roadWrapRef.current;
    const pathEl = surfacePathRef.current;
    const litEl = litPathRef.current;
    if (!wrap || !pathEl || !litEl) return;

    const totalLen = totalLengthRef.current || pathEl.getTotalLength();
    if (!totalLen) return;

    if (prefersReducedMotion) {
      litEl.style.strokeDasharray = `${totalLen}`;
      litEl.style.strokeDashoffset = '0';
      setRevealed(milestones.map(() => true));
      setFlagLit(true);
      return;
    }

    const rect = wrap.getBoundingClientRect();
    const targetY = window.innerHeight * 0.6 - rect.top;
    const firstY = stopPointsRef.current[0]?.y ?? 0;
    const lastY = stopPointsRef.current[stopPointsRef.current.length - 1]?.y ?? rect.height;

    let drawnLen = 0;
    if (targetY <= firstY) {
      drawnLen = 0;
    } else if (targetY >= lastY) {
      drawnLen = totalLen;
    } else {
      drawnLen = findLengthAtY(pathEl, targetY, totalLen);
    }

    litEl.style.strokeDasharray = `${totalLen}`;
    litEl.style.strokeDashoffset = `${Math.max(0, totalLen - drawnLen)}`;

    if (markerRef.current) {
      const pt = pathEl.getPointAtLength(drawnLen);
      markerRef.current.setAttribute('cx', pt.x.toFixed(1));
      markerRef.current.setAttribute('cy', pt.y.toFixed(1));
      markerRef.current.style.opacity = drawnLen > 2 ? '1' : '0';
    }

    const lengths = stopLengthsRef.current;
    setRevealed((prev) => {
      let changed = false;
      const next = prev.map((was, idx) => {
        if (was) return true;
        const stopLen = lengths[idx] ?? 0;
        const rowTop = rowRefs.current[idx]?.getBoundingClientRect().top ?? Infinity;
        if (drawnLen >= stopLen - 10 || rowTop <= window.innerHeight * 0.65) {
          changed = true;
          return true;
        }
        return false;
      });
      return changed ? next : prev;
    });

    if (drawnLen >= totalLen - 16) {
      setFlagLit(true);
    }
  }, [prefersReducedMotion]);

  const measureAndBuildRoad = useCallback(() => {
    const wrap = roadWrapRef.current;
    if (!wrap) return;

    const wRect = wrap.getBoundingClientRect();
    const width = Math.max(1, Math.round(wRect.width));
    const height = Math.max(1, Math.round(wRect.height));

    const points = milestones.map((_, idx) => {
      const row = rowRefs.current[idx];
      const rRect = row ? row.getBoundingClientRect() : null;
      const y = rRect ? rRect.top - wRect.top + Math.min(42, rRect.height * 0.4) : 60 + idx * 140;

      if (isMobile) {
        const x = idx % 2 === 0 ? 24 : 38;
        return { x, y };
      }

      const center = width / 2;
      const sway = Math.min(54, width * 0.055);
      const x = idx % 2 === 0 ? center - sway : center + sway;
      return { x, y };
    });

    const fRect = flagRef.current?.getBoundingClientRect();
    const flagPoint = {
      x: isMobile ? 30 : width / 2,
      y: fRect ? fRect.top - wRect.top + 8 : height - 48,
    };

    const allPoints = [...points, flagPoint];
    stopPointsRef.current = allPoints;
    setSvgSize({ width, height });
    setPinPositions(points);
    setPathD(buildSmoothRoadPath(allPoints));
  }, [isMobile]);

  useEffect(() => {
    measureAndBuildRoad();
    const wrap = roadWrapRef.current;
    let ro;
    if (wrap && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measureAndBuildRoad());
      ro.observe(wrap);
    }

    const onUpdate = () => measureAndBuildRoad();
    window.addEventListener('resize', onUpdate);
    window.addEventListener('load', onUpdate);
    if (document.fonts?.ready) {
      document.fonts.ready.then(onUpdate).catch(() => {});
    }

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', onUpdate);
      window.removeEventListener('load', onUpdate);
    };
  }, [measureAndBuildRoad]);

  useEffect(() => {
    const pathEl = surfacePathRef.current;
    if (!pathEl || !pathD) return;
    const totalLen = pathEl.getTotalLength();
    totalLengthRef.current = totalLen;
    stopLengthsRef.current = pinPositions.map((pt) => findLengthAtY(pathEl, pt.y, totalLen));
    updateScroll();
  }, [pathD, pinPositions, updateScroll]);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateScroll();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [updateScroll]);

  const stats = [
    { value: `${projects.length}`, label: 'Projects Shipped' },
    { value: '2', label: 'Internships' },
    { value: 'MERN', label: 'Core Stack' },
  ];

  const roadWidth = isMobile ? 26 : 44;
  const roadEdgeColor = isLightTheme ? '#CBD5E1' : '#64748B';
  const roadSurfaceColor = isLightTheme ? '#334155' : '#1E293B';
  const roadLitColor = isLightTheme ? '#1D4ED8' : '#60A5FA';

  return (
    <section id="about" className="section-padding about-section">
      <div className="container content-width">
        {/* Intro and Stats */}
        <div className="about-intro-block">
          <header className="section-header">
            <p className="section-label">Background &amp; Experience</p>
            <h2 className="section-title">About</h2>
          </header>

          <div className="about-bio-col">
            <p className="about-desc">
              I&apos;m a B.Tech CSBS student (2023–2027) who learned full-stack development by building
              and deploying real projects — not just following tutorials. VendorBridge taught me
              procurement workflows and multi-role RBAC; my booking platform reinforced OTP auth and
              slot management; StockZen sharpened inventory logic and dashboard design.
            </p>
            <p className="about-desc">
              Through internships at Cognifyz Technologies and CodeAlpha, I worked on production-style
              features across the stack. Outside feature work, I dedicate time to Data Structures &amp;
              Algorithms and system design fundamentals to prepare for product-based engineering interviews.
            </p>
          </div>

          <div className="about-stats-grid">
            {stats.map((stat) => (
              <div key={stat.label} className="about-stat-card glass-card">
                <span className="about-stat-number">{stat.value}</span>
                <span className="about-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Wide S-Shaped Road */}
        <div ref={roadWrapRef} className="about-road-wrap">
          {pathD && (
            <svg
              className="about-road-svg"
              viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
              width={svgSize.width}
              height={svgSize.height}
              fill="none"
              aria-hidden="true"
            >
              {/* Light edges */}
              <path
                d={pathD}
                stroke={roadEdgeColor}
                strokeWidth={roadWidth + 4}
                strokeLinecap="round"
              />
              {/* Dark road surface */}
              <path
                ref={surfacePathRef}
                d={pathD}
                stroke={roadSurfaceColor}
                strokeWidth={roadWidth}
                strokeLinecap="round"
              />
              {/* Lit blue road behind marker */}
              <path
                ref={litPathRef}
                d={pathD}
                stroke={roadLitColor}
                strokeWidth={roadWidth - 4}
                strokeLinecap="round"
                opacity="0.38"
              />
              {/* Dashed center line */}
              <path
                d={pathD}
                stroke="#E2E8F0"
                strokeWidth="2"
                strokeDasharray="10 10"
                strokeLinecap="round"
                opacity="0.75"
              />
              {/* Glowing marker at road tip */}
              {!prefersReducedMotion && (
                <circle
                  ref={markerRef}
                  cx="0"
                  cy="0"
                  r={isMobile ? 6 : 8}
                  fill="#F8FAFC"
                  stroke={roadLitColor}
                  strokeWidth="3.5"
                  className="about-road-marker"
                />
              )}
            </svg>
          )}

          {/* 3D Map Pins on exact road coordinates */}
          <div className="about-pins-layer" aria-hidden="true">
            {pinPositions.map((pos, idx) => {
              const isShown = prefersReducedMotion || revealed[idx];
              return (
                <motion.div
                  key={`pin-${idx}`}
                  className={`about-map-pin ${isShown ? 'is-active' : ''}`}
                  style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -18, scale: 0.6 }}
                  animate={
                    isShown
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: -18, scale: 0.6 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 340, damping: 22 }
                  }
                >
                  <span>{idx + 1}</span>
                </motion.div>
              );
            })}
          </div>

          {/* 5 Milestone Cards */}
          <div className="about-stops-list">
            {milestones.map((item, idx) => {
              const isLeft = !isMobile && idx % 2 === 0;
              const sideClass = isMobile ? 'is-right' : isLeft ? 'is-left' : 'is-right';
              const isShown = prefersReducedMotion || revealed[idx];

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  className={`about-stop-row ${sideClass}`}
                >
                  <motion.article
                    className="about-stop-card glass-card"
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, scale: 0.9, rotateX: -14, y: 12 }
                    }
                    animate={
                      isShown
                        ? { opacity: 1, scale: 1, rotateX: 0, y: 0 }
                        : { opacity: 0, scale: 0.9, rotateX: -14, y: 12 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.42, ease: [0.16, 1, 0.3, 1] }
                    }
                    style={{ transformPerspective: 850, transformOrigin: 'bottom center' }}
                  >
                    <div className="about-card-top">
                      <MilestoneBadge item={item} />
                      <span className="about-year">{item.year}</span>
                    </div>
                    <h3 className="about-card-title">{item.title}</h3>
                    <p className="about-card-org">{item.org}</p>
                    {item.bullets.length > 0 && (
                      <ul className="about-bullets">
                        {item.bullets.map((bullet) => (
                          <li key={bullet} className="about-bullet">
                            <span className="about-bullet-dot" aria-hidden="true" />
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

          {/* End Flag */}
          <div ref={flagRef} className={`about-end-flag ${flagLit ? 'is-lit' : ''}`}>
            <FaFlagCheckered aria-hidden="true" />
            <span>Next: Full Stack Developer</span>
          </div>
        </div>
      </div>
    </section>
  );
}
