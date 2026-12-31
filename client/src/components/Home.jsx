import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { FaGithub, FaJava, FaLinkedin } from 'react-icons/fa';
import { FiArrowDown, FiDownload, FiMail } from 'react-icons/fi';
import {
  SiExpress,
  SiJavascript,
  SiLeetcode,
  SiMongodb,
  SiNodedotjs,
  SiReact,
} from 'react-icons/si';
import profileImg from '../assets/portrait.webp';
import resume from '../assets/Resume.pdf';
import './Home.css';

const ORBIT_LOGOS = [
  { id: 'mongodb', name: 'MongoDB', icon: SiMongodb, color: '#4ADE80' },
  { id: 'express', name: 'Express.js', icon: SiExpress, color: '#60A5FA', adaptive: true },
  { id: 'react', name: 'React.js', icon: SiReact, color: '#61DAFB' },
  { id: 'node', name: 'Node.js', icon: SiNodedotjs, color: '#339933' },
  { id: 'java', name: 'Java', icon: FaJava, color: '#F89820' },
  { id: 'javascript', name: 'JavaScript', icon: SiJavascript, color: '#F7DF1E' },
];

const HERO_NAME = 'Rathivarman P';

export default function Home() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionRef = useRef(null);
  const orbitRefs = useRef([]);
  const [heroInView, setHeroInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 991px)').matches : false
  );
  const [canTilt, setCanTilt] = useState(false);

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 991px)');
    const hoverMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      setIsMobile(mobileMq.matches);
      setCanTilt(hoverMq.matches);
    };
    update();
    mobileMq.addEventListener('change', update);
    hoverMq.addEventListener('change', update);
    return () => {
      mobileMq.removeEventListener('change', update);
      hoverMq.removeEventListener('change', update);
    };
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
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Mouse tilt (max 6 degrees on desktop, different amounts per layer)
  const tiltEnabled = canTilt && !isMobile && !prefersReducedMotion;
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 190, damping: 22, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // Layer 1 (back ring & backdrop)
  const ringShiftX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const ringShiftY = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  // Layer 2 (strands)
  const strandsRotateX = useTransform(smoothY, [-0.5, 0.5], [3.5, -3.5]);
  const strandsRotateY = useTransform(smoothX, [-0.5, 0.5], [-3.5, 3.5]);
  // Layer 3 (portrait cutout, max 6 degrees)
  const portraitRotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const portraitRotateY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);
  // Layer 4 (orbiting logos container)
  const orbitShiftX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const orbitShiftY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);

  // Name gentle tilt
  const nameX = useMotionValue(0);
  const nameY = useMotionValue(0);
  const smoothNameX = useSpring(nameX, springConfig);
  const smoothNameY = useSpring(nameY, springConfig);
  const nameRotateX = useTransform(smoothNameY, [-0.5, 0.5], [5, -5]);
  const nameRotateY = useTransform(smoothNameX, [-0.5, 0.5], [-5, 5]);

  const handleVisualMouseMove = (e) => {
    if (!tiltEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleVisualMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleHeroMouseMove = (e) => {
    if (!tiltEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    nameX.set((e.clientX - rect.left) / rect.width - 0.5);
    nameY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroMouseLeave = () => {
    nameX.set(0);
    nameY.set(0);
  };

  // 3D Orbiting Tech Logos (passes behind & in front without covering face)
  useEffect(() => {
    const rx = isMobile ? 92 : 195;
    const ry = isMobile ? 18 : 34;
    const yBase = isMobile ? 36 : 82;

    const positionLogos = (baseAngle) => {
      ORBIT_LOGOS.forEach((_, idx) => {
        const el = orbitRefs.current[idx];
        if (!el) return;
        const theta = baseAngle + (idx / ORBIT_LOGOS.length) * Math.PI * 2;
        const x = Math.cos(theta) * rx;
        const depth = Math.sin(theta);
        const y = yBase + depth * ry - Math.cos(theta * 2) * (isMobile ? 4 : 8);
        const scale = 0.78 + ((depth + 1) / 2) * 0.34;
        const opacity = 0.48 + ((depth + 1) / 2) * 0.52;
        const zIndex = depth >= 0 ? 5 : 1;

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      });
    };

    if (prefersReducedMotion) {
      positionLogos(0.35);
      return undefined;
    }

    if (!heroInView || !isTabVisible) {
      return undefined;
    }

    let angle = 0.35;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      angle += dt * 0.42;
      positionLogos(angle);
      rafId = window.requestAnimationFrame(tick);
    };

    positionLogos(angle);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [heroInView, isTabVisible, isMobile, prefersReducedMotion]);

  const scrollTo = (e, selector) => {
    e.preventDefault();
    if (selector === '#projects') {
      window.dispatchEvent(new CustomEvent('projects:enter'));
    }
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  const loopsPaused = !heroInView || !isTabVisible || prefersReducedMotion;

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`home-section ${loopsPaused ? 'hero-loops-paused' : ''}`}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
    >
      <div className="hero-orb hero-orb-1" aria-hidden="true" />
      <div className="hero-orb hero-orb-2" aria-hidden="true" />
      <div className="hero-orb hero-orb-3" aria-hidden="true" />

      <div className="container content-width" style={{ position: 'relative', zIndex: 1 }}>
        <div className="hero-grid">
          <div className="hero-content">
            <motion.div
              className="badge-pill"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.38, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="badge-dot" />
              <span>Available for Opportunities</span>
            </motion.div>

            <motion.h1
              className="hero-title"
              aria-label={HERO_NAME}
              style={
                tiltEnabled
                  ? {
                      transformPerspective: 800,
                      rotateX: nameRotateX,
                      rotateY: nameRotateY,
                    }
                  : undefined
              }
            >
              <span className="hero-name-3d" aria-hidden="true">
                {HERO_NAME.split('').map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    className={`hero-char ${char === ' ' ? 'is-space' : ''}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, rotateX: -85, y: 8 }}
                    animate={{ opacity: 1, rotateX: 0, y: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : {
                            duration: 0.34,
                            delay: 0.06 + idx * 0.032,
                            ease: [0.16, 1, 0.3, 1],
                          }
                    }
                    style={{ transformPerspective: 500, transformOrigin: 'bottom center' }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
              </span>
            </motion.h1>

            <div className="hero-role-wrap">
              <motion.p
                className="hero-role"
                initial={prefersReducedMotion ? false : { opacity: 0, rotateX: -90, y: 10 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { duration: 0.48, delay: 0.42, ease: [0.16, 1, 0.3, 1] }
                }
                style={{ transformPerspective: 600, transformOrigin: 'center center -12px' }}
              >
                Full Stack Developer
              </motion.p>
            </div>

            <motion.p
              className="hero-description"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.42, delay: 0.54, ease: [0.16, 1, 0.3, 1] }
              }
            >
              Focused on building scalable web applications, secure authentication systems,
              and performant user experiences. Currently strengthening DSA and system design skills for product engineering roles.
            </motion.p>

            <motion.div
              className="hero-btns"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.42, delay: 0.68, ease: [0.16, 1, 0.3, 1] }
              }
            >
              <a
                href="#projects"
                className="btn-3d-push btn-3d-primary"
                onClick={(e) => scrollTo(e, '#projects')}
              >
                View Projects <FiArrowDown className="hero-arrow-bounce" aria-hidden="true" />
              </a>
              <a
                href={resume}
                download="Rathivarman_P_Resume.pdf"
                className="btn-3d-push btn-3d-outline"
              >
                <FiDownload aria-hidden="true" /> Download Resume
              </a>
              <a
                href="#contact"
                className="btn-3d-push btn-3d-outline"
                onClick={(e) => scrollTo(e, '#contact')}
              >
                <FiMail aria-hidden="true" /> Contact
              </a>
            </motion.div>

            <motion.div
              className="hero-social-links"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.4, delay: 0.82, ease: [0.16, 1, 0.3, 1] }
              }
            >
              <a href="https://github.com/Rathivarman-hub" target="_blank" rel="noreferrer" className="hero-social-pill">
                <FaGithub aria-hidden="true" /> GitHub
              </a>
              <a href="https://www.linkedin.com/in/rathivarman-p/" target="_blank" rel="noreferrer" className="hero-social-pill">
                <FaLinkedin aria-hidden="true" /> LinkedIn
              </a>
              <a href="https://leetcode.com/u/Rathivarman_05/" target="_blank" rel="noreferrer" className="hero-social-pill">
                <SiLeetcode aria-hidden="true" /> LeetCode
              </a>
            </motion.div>
          </div>

          <div
            className="hero-visual"
            onMouseMove={handleVisualMouseMove}
            onMouseLeave={handleVisualMouseLeave}
          >
            {/* Layer 1 (Back): Glowing tilted ring + Dark rim light / Light indigo circle */}
            <motion.div
              className="hero-backdrop-layer"
              aria-hidden="true"
              style={tiltEnabled ? { x: ringShiftX, y: ringShiftY } : undefined}
            >
              <div className="hero-light-circle" />
              <div className="hero-rim-glow" />
              <div className="hero-tilted-ring" />
            </motion.div>

            {/* Layer 2: Faint glowing strands */}
            <motion.svg
              className="hero-strands-svg"
              viewBox="0 0 380 380"
              fill="none"
              aria-hidden="true"
              style={
                tiltEnabled
                  ? { transformPerspective: 900, rotateX: strandsRotateX, rotateY: strandsRotateY }
                  : undefined
              }
            >
              <path d="M 190 190 C 125 130, 75 165, 24 96" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" opacity="0.28" />
              <path d="M 190 190 C 255 125, 305 160, 356 88" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" opacity="0.25" />
              <path d="M 190 190 C 115 245, 78 265, 26 312" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" opacity="0.22" />
              <path d="M 190 190 C 260 250, 295 275, 354 316" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" opacity="0.22" />
            </motion.svg>

            {/* Layer 3: Transparent portrait cutout (rises forward once within 1s, max 6 deg tilt) */}
            <motion.div
              className="portrait-cutout-wrap"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 22 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.65, delay: 0.14, ease: [0.16, 1, 0.3, 1] }
              }
              style={
                tiltEnabled
                  ? {
                      transformPerspective: 900,
                      rotateX: portraitRotateX,
                      rotateY: portraitRotateY,
                    }
                  : undefined
              }
            >
              <img
                src={profileImg}
                alt="Rathivarman P — Full Stack Developer"
                className="portrait-cutout-img"
                fetchPriority="high"
              />
            </motion.div>

            {/* Layer 4: Floating tech logos (never cover face) */}
            <motion.div
              className="hero-orbit-layer"
              aria-hidden="true"
              style={tiltEnabled ? { x: orbitShiftX, y: orbitShiftY } : undefined}
            >
              {ORBIT_LOGOS.map((logo, idx) => {
                const IconComponent = logo.icon;
                return (
                  <div
                    key={logo.id}
                    ref={(el) => {
                      orbitRefs.current[idx] = el;
                    }}
                    className="hero-orbit-chip"
                    title={logo.name}
                  >
                    <IconComponent
                      size={isMobile ? 15 : 18}
                      className="hero-orbit-icon"
                      data-adaptive={logo.adaptive || undefined}
                      style={{ color: logo.adaptive ? undefined : logo.color }}
                    />
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
