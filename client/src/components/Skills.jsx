import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import openHandsImg from '../assets/portrait-open-hands.png';
import './Skills.css';

import {
  SiJavascript, SiReact, SiNodedotjs, SiExpress, SiMongodb,
  SiJsonwebtokens, SiGit, SiGithub, SiGithubactions, SiPostman,
  SiVercel, SiRender, SiSocketdotio,
} from 'react-icons/si';
import { MdSecurity, MdVpnKey } from 'react-icons/md';
import { FaAws, FaJava } from 'react-icons/fa';
import { VscVscode } from 'react-icons/vsc';
import { TbApi } from 'react-icons/tb';

const PALM_ANCHORS = {
  left: { xPct: 0.095, yPct: 0.735 },
  right: { xPct: 0.905, yPct: 0.735 },
};

const CATEGORIES = {
  fullstack: {
    id: 'fullstack',
    label: 'Full Stack',
    hand: 'left',
    darkColor: '#60A5FA',
    darkHighlight: '#F8FAFC',
    lightColor: '#1D4ED8',
    lightHighlight: '#93C5FD',
  },
  database: {
    id: 'database',
    label: 'Database',
    hand: 'left',
    darkColor: '#4ADE80',
    darkHighlight: '#F0FDF4',
    lightColor: '#15803D',
    lightHighlight: '#BBF7D0',
  },
  languages: {
    id: 'languages',
    label: 'Languages',
    hand: 'right',
    darkColor: '#FBBF24',
    darkHighlight: '#FFFBEB',
    lightColor: '#B45309',
    lightHighlight: '#FDE68A',
  },
  tools: {
    id: 'tools',
    label: 'Tools',
    hand: 'right',
    darkColor: '#A78BFA',
    darkHighlight: '#F5F3FF',
    lightColor: '#6D28D9',
    lightHighlight: '#DDD6FE',
  },
};

// Positions as % of stage (dxPct, dyPct for desktop; mxPct, myPct for mobile 2-column)
const SKILL_NODES = [
  // Left hand: Full Stack (8)
  { id: 'express', name: 'Express.js', category: 'fullstack', icon: SiExpress, color: '#ffffff', adaptive: true, dxPct: 0.08, dyPct: 0.16, mxPct: 0.14, myPct: 0.39 },
  { id: 'react', name: 'React.js', category: 'fullstack', icon: SiReact, color: '#61dafb', dxPct: 0.17, dyPct: 0.13, mxPct: 0.32, myPct: 0.39 },
  { id: 'node', name: 'Node.js', category: 'fullstack', icon: SiNodedotjs, color: '#4ade80', dxPct: 0.26, dyPct: 0.17, mxPct: 0.14, myPct: 0.48 },
  { id: 'rest', name: 'REST APIs', category: 'fullstack', icon: TbApi, color: '#38bdf8', dxPct: 0.06, dyPct: 0.30, mxPct: 0.32, myPct: 0.48 },
  { id: 'jwt', name: 'JWT Authentication', category: 'fullstack', icon: SiJsonwebtokens, color: '#f472b6', dxPct: 0.16, dyPct: 0.28, mxPct: 0.14, myPct: 0.57 },
  { id: 'oauth2', name: 'OAuth2', category: 'fullstack', icon: MdVpnKey, color: '#60A5FA', dxPct: 0.25, dyPct: 0.31, mxPct: 0.32, myPct: 0.57 },
  { id: 'rbac', name: 'RBAC', category: 'fullstack', icon: MdSecurity, color: '#34d399', dxPct: 0.08, dyPct: 0.44, mxPct: 0.14, myPct: 0.66 },
  { id: 'socketio', name: 'Socket.io', category: 'fullstack', icon: SiSocketdotio, color: '#ffffff', adaptive: true, dxPct: 0.18, dyPct: 0.43, mxPct: 0.32, myPct: 0.66 },

  // Left hand: Database (1 — MongoDB shown once)
  { id: 'mongodb', name: 'MongoDB', category: 'database', icon: SiMongodb, color: '#4ade80', dxPct: 0.15, dyPct: 0.80, mxPct: 0.23, myPct: 0.81 },

  // Right hand: Languages (2)
  { id: 'javascript', name: 'JavaScript', category: 'languages', icon: SiJavascript, color: '#facc15', dxPct: 0.78, dyPct: 0.15, mxPct: 0.68, myPct: 0.39 },
  { id: 'java', name: 'Java', category: 'languages', icon: FaJava, color: '#fb923c', dxPct: 0.89, dyPct: 0.17, mxPct: 0.86, myPct: 0.39 },

  // Right hand: Tools (9)
  { id: 'git', name: 'Git', category: 'tools', icon: SiGit, color: '#f97316', dxPct: 0.75, dyPct: 0.32, mxPct: 0.68, myPct: 0.52 },
  { id: 'github', name: 'GitHub', category: 'tools', icon: SiGithub, color: '#f1f5f9', adaptive: true, dxPct: 0.85, dyPct: 0.30, mxPct: 0.86, myPct: 0.52 },
  { id: 'ghactions', name: 'GitHub Actions (CI/CD)', category: 'tools', icon: SiGithubactions, color: '#38bdf8', dxPct: 0.94, dyPct: 0.35, mxPct: 0.68, myPct: 0.61 },
  { id: 'vscode', name: 'VS Code', category: 'tools', icon: VscVscode, color: '#38bdf8', dxPct: 0.76, dyPct: 0.46, mxPct: 0.86, myPct: 0.61 },
  { id: 'postman', name: 'Postman', category: 'tools', icon: SiPostman, color: '#fb923c', dxPct: 0.86, dyPct: 0.45, mxPct: 0.68, myPct: 0.70 },
  { id: 'compass', name: 'MongoDB Compass', category: 'tools', icon: SiMongodb, color: '#4ade80', dxPct: 0.94, dyPct: 0.50, mxPct: 0.86, myPct: 0.70 },
  { id: 'vercel', name: 'Vercel', category: 'tools', icon: SiVercel, color: '#f8fafc', adaptive: true, dxPct: 0.76, dyPct: 0.78, mxPct: 0.68, myPct: 0.79 },
  { id: 'render', name: 'Render', category: 'tools', icon: SiRender, color: '#818cf8', dxPct: 0.86, dyPct: 0.82, mxPct: 0.86, myPct: 0.79 },
  { id: 'aws', name: 'AWS EC2', category: 'tools', icon: FaAws, color: '#fbbf24', dxPct: 0.93, dyPct: 0.75, mxPct: 0.77, myPct: 0.89 },
];

function buildOrganicCurve(x1, y1, x2, y2, seed) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const sway = (seed % 2 === 0 ? 1 : -1) * 16;
  const c1x = x1 + dx * 0.34 + sway;
  const c1y = y1 + dy * 0.14 - 14;
  const c2x = x1 + dx * 0.68 - sway * 0.8;
  const c2y = y1 + dy * 0.82 + 10;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export default function Skills() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const svgRef = useRef(null);
  const canvasRef = useRef(null);
  const hasPlayedRef = useRef(false);

  const [visible, setVisible] = useState(prefersReducedMotion);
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

  const [stageSize, setStageSize] = useState({ width: 1080, height: 640 });
  const [palms, setPalms] = useState({
    left: { x: 380, y: 420 },
    right: { x: 700, y: 420 },
  });

  const [hoveredSkillId, setHoveredSkillId] = useState(null);
  const [selectedSkillId, setSelectedSkillId] = useState(null);
  const [hoveredHand, setHoveredHand] = useState(null);
  const [selectedHand, setSelectedHand] = useState(null);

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
      if (e.detail?.id === 'skills') triggerEntrance();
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
          if (entry.intersectionRatio >= 0.1) triggerEntrance();
        } else {
          hasPlayedRef.current = false;
          setHoveredSkillId(null);
          setSelectedSkillId(null);
          setHoveredHand(null);
          setSelectedHand(null);
          if (!prefersReducedMotion) setVisible(false);
        }
      },
      { threshold: [0, 0.1] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion, triggerEntrance]);

  // Measure portrait-open-hands.png and anchor branches to exact palm percentages
  const measureStage = useCallback(() => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return;

    const sRect = stage.getBoundingClientRect();
    const iRect = img.getBoundingClientRect();
    if (!sRect.width || !iRect.width) return;

    const leftX = iRect.left - sRect.left + iRect.width * PALM_ANCHORS.left.xPct;
    const leftY = iRect.top - sRect.top + iRect.height * PALM_ANCHORS.left.yPct;
    const rightX = iRect.left - sRect.left + iRect.width * PALM_ANCHORS.right.xPct;
    const rightY = iRect.top - sRect.top + iRect.height * PALM_ANCHORS.right.yPct;

    setStageSize({
      width: Math.round(sRect.width),
      height: Math.round(sRect.height),
    });
    setPalms({
      left: { x: leftX, y: leftY },
      right: { x: rightX, y: rightY },
    });
  }, []);

  useEffect(() => {
    measureStage();
    const stage = stageRef.current;
    let ro;
    if (stage && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measureStage());
      ro.observe(stage);
    }
    window.addEventListener('resize', measureStage);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measureStage);
    };
  }, [measureStage]);

  const activeSkillId = hoveredSkillId || selectedSkillId;
  const activeSkill = useMemo(
    () => SKILL_NODES.find((s) => s.id === activeSkillId) || null,
    [activeSkillId]
  );
  const activeHand = activeSkill ? null : hoveredHand || selectedHand;
  const sparksActive = Boolean(activeHand) && !prefersReducedMotion && isInView && isTabVisible;

  // Sparks canvas when a palm is hovered or tapped
  useEffect(() => {
    const canvas = canvasRef.current;
    const svg = svgRef.current;
    if (!canvas || !svg) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    if (!sparksActive || !activeHand) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(stageSize.width * dpr));
    canvas.height = Math.max(1, Math.floor(stageSize.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const paths = Array.from(svg.querySelectorAll(`path[data-hand="${activeHand}"]`));
    if (!paths.length) return undefined;

    const count = isMobile ? 16 : 26;
    const particles = Array.from({ length: count }, (_, i) => {
      const pathEl = paths[i % paths.length];
      return {
        pathEl,
        length: pathEl.getTotalLength(),
        progress: (i / count) % 1,
        speed: 0.009 + (i % 4) * 0.002,
        color: pathEl.getAttribute('data-color') || '#60A5FA',
        size: isMobile ? 2.1 : 2.5,
      };
    });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, stageSize.width, stageSize.height);
      for (const p of particles) {
        p.progress += p.speed;
        if (p.progress > 1) p.progress -= 1;
        const pt = p.pathEl.getPointAtLength(p.progress * p.length);

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isLightTheme ? p.color : '#FFFFFF';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = isLightTheme ? 6 : 10;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [sparksActive, activeHand, isMobile, isLightTheme, stageSize]);

  const categoryPositions = isMobile
    ? [
        { id: 'fullstack', x: stageSize.width * 0.23, y: stageSize.height * 0.32 },
        { id: 'database', x: stageSize.width * 0.23, y: stageSize.height * 0.74 },
        { id: 'languages', x: stageSize.width * 0.77, y: stageSize.height * 0.32 },
        { id: 'tools', x: stageSize.width * 0.77, y: stageSize.height * 0.45 },
      ]
    : [
        { id: 'fullstack', x: stageSize.width * 0.16, y: stageSize.height * 0.07 },
        { id: 'database', x: stageSize.width * 0.15, y: stageSize.height * 0.71 },
        { id: 'languages', x: stageSize.width * 0.83, y: stageSize.height * 0.07 },
        { id: 'tools', x: stageSize.width * 0.85, y: stageSize.height * 0.23 },
      ];

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="section-padding skills-hands-section"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setSelectedSkillId(null);
          setSelectedHand(null);
        }
      }}
    >
      <div className="container content-width">
        <header className="section-header skills-hands-header">
          <p className="section-label">Stack</p>
          <h2 className="section-title">Skills</h2>
          <p className="section-subtitle">
            Hover or tap any skill to trace its root to the palm, or select a palm to ignite that side.
          </p>
        </header>

        <div className="skills-hands-perspective">
          <div ref={stageRef} className="skills-hands-stage">
            <svg
              ref={svgRef}
              className="skills-hands-svg"
              viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
              width={stageSize.width}
              height={stageSize.height}
              fill="none"
              aria-hidden="true"
            >
              {SKILL_NODES.map((skill, idx) => {
                const cat = CATEGORIES[skill.category];
                const color = isLightTheme ? cat.lightColor : cat.darkColor;
                const highlight = isLightTheme ? cat.lightHighlight : cat.darkHighlight;
                const palm = palms[cat.hand];
                const nx = stageSize.width * (isMobile ? skill.mxPct : skill.dxPct);
                const ny = stageSize.height * (isMobile ? skill.myPct : skill.dyPct);
                const d = buildOrganicCurve(palm.x, palm.y, nx, ny, idx);

                const isLit =
                  activeSkill?.id === skill.id || activeHand === cat.hand;
                const isDimmed =
                  (Boolean(activeSkill) && activeSkill.id !== skill.id) ||
                  (Boolean(activeHand) && activeHand !== cat.hand);

                const animTransition = prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.65, delay: 0.1 + idx * 0.03, ease: [0.16, 1, 0.3, 1] };

                return (
                  <g key={`branch-${skill.id}`}>
                    {/* Soft glow layer */}
                    <motion.path
                      d={d}
                      stroke={color}
                      strokeWidth={isLit ? 8 : 5}
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                      animate={
                        prefersReducedMotion || visible
                          ? { pathLength: 1, opacity: isDimmed ? 0.04 : isLit ? 0.35 : 0.14 }
                          : { pathLength: 0, opacity: 0 }
                      }
                      transition={animTransition}
                    />
                    {/* Colored core */}
                    <motion.path
                      d={d}
                      data-hand={cat.hand}
                      data-color={color}
                      stroke={color}
                      strokeWidth={isLit ? 3 : 2}
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                      animate={
                        prefersReducedMotion || visible
                          ? { pathLength: 1, opacity: isDimmed ? 0.16 : isLit ? 1 : 0.72 }
                          : { pathLength: 0, opacity: 0 }
                      }
                      transition={animTransition}
                    />
                    {/* Thin bright highlight */}
                    <motion.path
                      d={d}
                      stroke={highlight}
                      strokeWidth="0.9"
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                      animate={
                        prefersReducedMotion || visible
                          ? { pathLength: 1, opacity: isDimmed ? 0.06 : isLit ? 0.9 : 0.5 }
                          : { pathLength: 0, opacity: 0 }
                      }
                      transition={animTransition}
                    />
                  </g>
                );
              })}

              {/* Category Labels */}
              {categoryPositions.map((pos) => {
                const cat = CATEGORIES[pos.id];
                const color = isLightTheme ? cat.lightColor : cat.darkColor;
                const isDimmed =
                  (Boolean(activeSkill) && activeSkill.category !== pos.id) ||
                  (Boolean(activeHand) && activeHand !== cat.hand);
                return (
                  <text
                    key={`cat-${pos.id}`}
                    x={pos.x}
                    y={pos.y}
                    fill={color}
                    className="skills-hands-cat-label"
                    textAnchor="middle"
                    style={{ opacity: isDimmed ? 0.25 : 0.95 }}
                  >
                    {cat.label}
                  </text>
                );
              })}
            </svg>

            {/* Sparks Canvas */}
            <canvas ref={canvasRef} className="skills-hands-canvas" aria-hidden="true" />

            {/* Centered Open-Hands Portrait */}
            <div className="skills-portrait-wrap">
              <img
                ref={imgRef}
                src={openHandsImg}
                alt="Rathivarman P holding out both hands for skill branches"
                className="skills-portrait-img"
                onLoad={measureStage}
              />
            </div>

            {/* Interactive Palm Hotspots (Left: Full Stack & Database, Right: Languages & Tools) */}
            {(['left', 'right']).map((hand) => {
              const isLit = activeHand === hand;
              return (
                <button
                  key={`palm-${hand}`}
                  type="button"
                  className={`skills-palm-hotspot ${isLit ? 'is-lit' : ''}`}
                  style={{ left: `${palms[hand].x}px`, top: `${palms[hand].y}px` }}
                  onMouseEnter={() => setHoveredHand(hand)}
                  onMouseLeave={() => setHoveredHand(null)}
                  onFocus={() => setHoveredHand(hand)}
                  onBlur={() => setHoveredHand(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSkillId(null);
                    setSelectedHand((prev) => (prev === hand ? null : hand));
                  }}
                  aria-label={
                    hand === 'left'
                      ? 'Light Full Stack and Database branches from left palm'
                      : 'Light Languages and Tools branches from right palm'
                  }
                  aria-pressed={selectedHand === hand}
                />
              );
            })}

            {/* Skill End Nodes */}
            <div className="skills-hands-nodes">
              {SKILL_NODES.map((skill, idx) => {
                const IconComponent = skill.icon;
                const cat = CATEGORIES[skill.category];
                const branchColor = isLightTheme ? cat.lightColor : cat.darkColor;
                const leftPct = (isMobile ? skill.mxPct : skill.dxPct) * 100;
                const topPct = (isMobile ? skill.myPct : skill.dyPct) * 100;

                const isActive = activeSkill?.id === skill.id;
                const isLit = isActive || activeHand === cat.hand;
                const isDimmed =
                  (Boolean(activeSkill) && !isActive) ||
                  (Boolean(activeHand) && activeHand !== cat.hand);

                return (
                  <motion.div
                    key={skill.id}
                    className="skills-hand-node-anchor"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      zIndex: isActive ? 25 : 6,
                    }}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.45 }}
                    animate={
                      prefersReducedMotion || visible
                        ? { opacity: isDimmed ? 0.3 : 1, scale: isActive ? 1.14 : 1 }
                        : { opacity: 0, scale: 0.45 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.3, delay: 0.45 + idx * 0.03, ease: [0.16, 1, 0.3, 1] }
                    }
                  >
                    <button
                      type="button"
                      className={`skills-hand-node-btn ${isLit ? 'is-lit' : ''}`}
                      style={{
                        borderColor: isLit ? branchColor : undefined,
                        boxShadow: isLit ? `0 0 18px ${branchColor}66` : undefined,
                      }}
                      aria-label={`${skill.name} (${cat.label})`}
                      aria-pressed={selectedSkillId === skill.id}
                      onMouseEnter={() => setHoveredSkillId(skill.id)}
                      onMouseLeave={() => setHoveredSkillId(null)}
                      onFocus={() => setHoveredSkillId(skill.id)}
                      onBlur={() => setHoveredSkillId(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedHand(null);
                        setSelectedSkillId((prev) => (prev === skill.id ? null : skill.id));
                      }}
                    >
                      <IconComponent
                        size={isMobile ? 16 : 20}
                        style={{
                          color: skill.adaptive
                            ? isLightTheme
                              ? '#0F172A'
                              : '#F8FAFC'
                            : skill.color,
                        }}
                        aria-hidden="true"
                      />
                    </button>

                    {isActive && (
                      <div className="skills-hand-tooltip" role="status">
                        {skill.name}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
