import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import openHandsImg from '../assets/portrait-open-hands.webp';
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

const SKILL_NODES = [
  // Left hand: Full Stack (8) — 3-3-2 arc grid (row, col)
  { id: 'express', name: 'Express.js', category: 'fullstack', icon: SiExpress, color: '#ffffff', adaptive: true, row: 0, col: 0 },
  { id: 'react', name: 'React.js', category: 'fullstack', icon: SiReact, color: '#61dafb', row: 0, col: 1 },
  { id: 'node', name: 'Node.js', category: 'fullstack', icon: SiNodedotjs, color: '#4ade80', row: 0, col: 2 },
  { id: 'rest', name: 'REST APIs', category: 'fullstack', icon: TbApi, color: '#38bdf8', row: 1, col: 0 },
  { id: 'jwt', name: 'JWT Authentication', category: 'fullstack', icon: SiJsonwebtokens, color: '#f472b6', row: 1, col: 1 },
  { id: 'oauth2', name: 'OAuth2', category: 'fullstack', icon: MdVpnKey, color: '#60A5FA', row: 1, col: 2 },
  { id: 'rbac', name: 'RBAC', category: 'fullstack', icon: MdSecurity, color: '#34d399', row: 2, col: 0 },
  { id: 'socketio', name: 'Socket.io', category: 'fullstack', icon: SiSocketdotio, color: '#ffffff', adaptive: true, row: 2, col: 1 },

  // Left hand: Database (1)
  { id: 'mongodb', name: 'MongoDB', category: 'database', icon: SiMongodb, color: '#4ade80', row: 0, col: 0 },

  // Right hand: Languages (2)
  { id: 'javascript', name: 'JavaScript', category: 'languages', icon: SiJavascript, color: '#facc15', row: 0, col: 0 },
  { id: 'java', name: 'Java', category: 'languages', icon: FaJava, color: '#fb923c', row: 0, col: 1 },

  // Right hand: Tools (9) — 3x3 even grid
  { id: 'git', name: 'Git', category: 'tools', icon: SiGit, color: '#f97316', row: 0, col: 0 },
  { id: 'github', name: 'GitHub', category: 'tools', icon: SiGithub, color: '#f1f5f9', adaptive: true, row: 0, col: 1 },
  { id: 'ghactions', name: 'GitHub Actions (CI/CD)', category: 'tools', icon: SiGithubactions, color: '#38bdf8', row: 0, col: 2 },
  { id: 'vscode', name: 'VS Code', category: 'tools', icon: VscVscode, color: '#38bdf8', row: 1, col: 0 },
  { id: 'postman', name: 'Postman', category: 'tools', icon: SiPostman, color: '#fb923c', row: 1, col: 1 },
  { id: 'compass', name: 'MongoDB Compass', category: 'tools', icon: SiMongodb, color: '#4ade80', row: 1, col: 2 },
  { id: 'vercel', name: 'Vercel', category: 'tools', icon: SiVercel, color: '#f8fafc', adaptive: true, row: 2, col: 0 },
  { id: 'render', name: 'Render', category: 'tools', icon: SiRender, color: '#818cf8', row: 2, col: 1 },
  { id: 'aws', name: 'AWS EC2', category: 'tools', icon: FaAws, color: '#fbbf24', row: 2, col: 2 },
];

const SKILLS_BY_CATEGORY = {
  fullstack: SKILL_NODES.filter((s) => s.category === 'fullstack'),
  database: SKILL_NODES.filter((s) => s.category === 'database'),
  languages: SKILL_NODES.filter((s) => s.category === 'languages'),
  tools: SKILL_NODES.filter((s) => s.category === 'tools'),
};

function fmt(n) {
  return n.toFixed(1);
}

/**
 * Desktop branch path: routes from palm center to the exact center of the icon button
 * without crossing other groups, headings, or sibling icons/labels.
 */
function buildDesktopBranchPath(skill, palm, target, bounds) {
  const x1 = palm.x;
  const y1 = palm.y;
  const x2 = target.x;
  const y2 = target.y;

  if (skill.category === 'database') {
    const c1x = x1 - Math.max(40, (x1 - x2) * 0.38);
    const c1y = y1 + 14;
    const c2x = x2 + Math.max(36, (x1 - x2) * 0.32);
    const c2y = y2 - 12;
    return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(c1x)} ${fmt(c1y)}, ${fmt(c2x)} ${fmt(c2y)}, ${fmt(x2)} ${fmt(y2)}`;
  }

  if (skill.category === 'fullstack') {
    const gutterX = bounds.leftGutterX ?? (x1 + x2) * 0.5;
    // Row 2 (bottom): Socket.io direct; RBAC routes slightly below Socket.io's label
    if (skill.row === 2) {
      if (skill.col === 1) {
        return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(x1 - 32)} ${fmt(y1 - 45)}, ${fmt(x2 + 48)} ${fmt(y2 + 26)}, ${fmt(x2)} ${fmt(y2)}`;
      }
      // RBAC: sweep under row 2 labels then up into icon center
      const underY = y2 + 46;
      return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(x1 - 36)} ${fmt(y1 - 10)}, ${fmt(x2 + 44)} ${fmt(underY)}, ${fmt(x2)} ${fmt(y2)}`;
    }

    // Row 1 & Row 0: travel up the inner gutter, then curve horizontally through the open lane
    // between rows (below row labels, above next row icons) before rising into the icon center.
    const laneY = y2 + 64;
    if (skill.col === 2) {
      return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(gutterX)} ${fmt(y1 - 60)}, ${fmt(x2 + 52)} ${fmt(y2 + 12)}, ${fmt(x2)} ${fmt(y2)}`;
    }
    const midX = gutterX;
    return (
      `M ${fmt(x1)} ${fmt(y1)} ` +
      `C ${fmt(x1 - 18)} ${fmt(y1 - 65)}, ${fmt(midX + 18)} ${fmt(laneY + 32)}, ${fmt(midX)} ${fmt(laneY)} ` +
      `C ${fmt(midX - 24)} ${fmt(laneY)}, ${fmt(x2 + 18)} ${fmt(laneY)}, ${fmt(x2)} ${fmt(y2)}`
    );
  }

  if (skill.category === 'languages') {
    // Route up the inner corridor between portrait and Tools column, then curve right into Languages
    const corridorX = bounds.rightCorridorX ?? x1 + 26;
    const entryY = bounds.toolsHeadingTop ? bounds.toolsHeadingTop - 18 : y2 + 42;
    if (skill.col === 0) {
      return (
        `M ${fmt(x1)} ${fmt(y1)} ` +
        `C ${fmt(x1 + 14)} ${fmt(y1 - 80)}, ${fmt(corridorX - 10)} ${fmt(entryY + 55)}, ${fmt(corridorX)} ${fmt(entryY)} ` +
        `C ${fmt(corridorX + 8)} ${fmt(entryY - 22)}, ${fmt(x2 - 28)} ${fmt(y2 + 14)}, ${fmt(x2)} ${fmt(y2)}`
      );
    }
    // Java (col 1): stay in the gap below JavaScript's label and above Tools heading, then curve up into Java
    const laneY = Math.min(entryY, y2 + 46);
    return (
      `M ${fmt(x1)} ${fmt(y1)} ` +
      `C ${fmt(x1 + 16)} ${fmt(y1 - 85)}, ${fmt(corridorX - 12)} ${fmt(laneY + 50)}, ${fmt(corridorX)} ${fmt(laneY)} ` +
      `C ${fmt(corridorX + 35)} ${fmt(laneY - 4)}, ${fmt(x2 - 34)} ${fmt(laneY + 6)}, ${fmt(x2)} ${fmt(y2)}`
    );
  }

  // Tools (3x3 grid): col 0 direct; col 1 & col 2 route through open lane below row labels
  if (skill.col === 0) {
    return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(x1 + 36)} ${fmt(y1 + (y2 - y1) * 0.2)}, ${fmt(x2 - 42)} ${fmt(y2)}, ${fmt(x2)} ${fmt(y2)}`;
  }

  const laneY = skill.row === 2 ? y2 + 58 : y2 + 64;
  const entryX = bounds.toolsLeft ? bounds.toolsLeft - 14 : x1 + 36;
  return (
    `M ${fmt(x1)} ${fmt(y1)} ` +
    `C ${fmt(x1 + 26)} ${fmt(y1 + (laneY - y1) * 0.3)}, ${fmt(entryX - 16)} ${fmt(laneY)}, ${fmt(entryX)} ${fmt(laneY)} ` +
    `C ${fmt(entryX + 24)} ${fmt(laneY)}, ${fmt(x2 - 18)} ${fmt(laneY)}, ${fmt(x2)} ${fmt(y2)}`
  );
}

/**
 * Tablet / Mobile (<1200px) short branch path: routes from palm to each group heading
 * keeping >= 24px inside the panel and never crossing icons, labels, or sibling branches.
 */
function buildHeadingBranchPath(catId, hand, palm, target, stageWidth, isMobile) {
  const x1 = palm.x;
  const y1 = palm.y;
  const x2 = target.x;
  const y2 = target.y;

  if (isMobile) {
    // Full Stack heading sits directly below the portrait: short direct curve to top-center
    if (catId === 'fullstack') {
      return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(x1 - 12)} ${fmt(y1 + 24)}, ${fmt(x2 - 12)} ${fmt(y2 - 20)}, ${fmt(x2)} ${fmt(y2)}`;
    }
    // Database (left), Languages & Tools (right) route in distinct lanes >= 26px inside panel
    const laneX =
      hand === 'left'
        ? 26
        : catId === 'languages'
          ? stageWidth - 32
          : stageWidth - 26;
    const c1x = hand === 'left' ? Math.min(x1 - 24, laneX + 28) : Math.max(x1 + 24, laneX - 28);
    const c1y = y1 + 26;
    const c2x = laneX;
    const c2y = y2 - 18;
    return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(c1x)} ${fmt(c1y)}, ${fmt(laneX)} ${fmt(y1 + (y2 - y1) * 0.45)}, ${fmt(laneX)} ${fmt(y1 + (y2 - y1) * 0.65)} S ${fmt(c2x)} ${fmt(c2y)}, ${fmt(x2)} ${fmt(y2)}`;
  }

  // Tablet 2-column: top headings (fullstack, languages) connect near top-center;
  // lower headings (database, tools) route >= 28px inside the outer margin to the heading's side
  if (catId === 'fullstack' || catId === 'languages') {
    const dir = hand === 'left' ? -1 : 1;
    return `M ${fmt(x1)} ${fmt(y1)} C ${fmt(x1 + dir * 24)} ${fmt(y1 + 28)}, ${fmt(x2 - dir * 18)} ${fmt(y2 - 24)}, ${fmt(x2)} ${fmt(y2)}`;
  }

  const laneX = hand === 'left' ? 28 : stageWidth - 28;
  return (
    `M ${fmt(x1)} ${fmt(y1)} ` +
    `C ${fmt(laneX)} ${fmt(y1 + 24)}, ${fmt(laneX)} ${fmt(y1 + (y2 - y1) * 0.5)}, ${fmt(laneX)} ${fmt(y1 + (y2 - y1) * 0.72)} ` +
    `S ${fmt(laneX)} ${fmt(y2 - 12)}, ${fmt(x2)} ${fmt(y2)}`
  );
}

export default function Skills() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const svgRef = useRef(null);
  const canvasRef = useRef(null);
  const iconBtnRefs = useRef({});
  const headingRefs = useRef({});
  const toolsGroupRef = useRef(null);
  const hasPlayedRef = useRef(false);

  const [visible, setVisible] = useState(prefersReducedMotion);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 1199.98px)').matches : false
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );
  const [isLightTheme, setIsLightTheme] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-theme') === 'light'
      : false
  );

  const [layoutMetrics, setLayoutMetrics] = useState({
    width: 1120,
    height: 640,
    palms: { left: { x: 420, y: 460 }, right: { x: 700, y: 460 } },
    iconCenters: {},
    headingTargets: {},
    bounds: {},
  });

  const [hoveredSkillId, setHoveredSkillId] = useState(null);
  const [selectedSkillId, setSelectedSkillId] = useState(null);
  const [hoveredHand, setHoveredHand] = useState(null);
  const [selectedHand, setSelectedHand] = useState(null);

  useEffect(() => {
    const mqCompact = window.matchMedia('(max-width: 1199.98px)');
    const mqMobile = window.matchMedia('(max-width: 767.98px)');
    const update = () => {
      setIsCompact(mqCompact.matches);
      setIsMobile(mqMobile.matches);
    };
    update();
    mqCompact.addEventListener('change', update);
    mqMobile.addEventListener('change', update);
    return () => {
      mqCompact.removeEventListener('change', update);
      mqMobile.removeEventListener('change', update);
    };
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

  const measureStage = useCallback(() => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return;

    const sRect = stage.getBoundingClientRect();
    const iRect = img.getBoundingClientRect();
    if (!sRect.width || !iRect.width) return;

    const leftPalm = {
      x: iRect.left - sRect.left + iRect.width * PALM_ANCHORS.left.xPct,
      y: iRect.top - sRect.top + iRect.height * PALM_ANCHORS.left.yPct,
    };
    const rightPalm = {
      x: iRect.left - sRect.left + iRect.width * PALM_ANCHORS.right.xPct,
      y: iRect.top - sRect.top + iRect.height * PALM_ANCHORS.right.yPct,
    };

    const iconCenters = {};
    for (const skill of SKILL_NODES) {
      const btn = iconBtnRefs.current[skill.id];
      if (!btn) continue;
      const bRect = btn.getBoundingClientRect();
      iconCenters[skill.id] = {
        x: bRect.left - sRect.left + bRect.width / 2,
        y: bRect.top - sRect.top + bRect.height / 2,
      };
    }

    const compactNow = window.matchMedia('(max-width: 1199.98px)').matches;
    const mobileNow = window.matchMedia('(max-width: 767.98px)').matches;
    const headingTargets = {};
    for (const catId of Object.keys(CATEGORIES)) {
      const hEl = headingRefs.current[catId];
      if (!hEl) continue;
      const hRect = hEl.getBoundingClientRect();
      const hand = CATEGORIES[catId].hand;
      if ((mobileNow && catId !== 'fullstack') || (!mobileNow && compactNow && (catId === 'database' || catId === 'tools'))) {
        // Connect to the left or right edge of the heading pill with a 6px breathing gap
        headingTargets[catId] = {
          x: hand === 'left' ? hRect.left - sRect.left - 6 : hRect.right - sRect.left + 6,
          y: hRect.top - sRect.top + hRect.height / 2,
        };
      } else {
        // Connect just above the top-center of the heading
        headingTargets[catId] = {
          x: hRect.left - sRect.left + hRect.width / 2,
          y: hRect.top - sRect.top - 6,
        };
      }
    }

    const toolsEl = toolsGroupRef.current;
    const toolsRect = toolsEl ? toolsEl.getBoundingClientRect() : null;
    const toolsHeadingEl = headingRefs.current.tools;
    const toolsHeadingRect = toolsHeadingEl ? toolsHeadingEl.getBoundingClientRect() : null;

    // Compute clean corridor x-positions between portrait and side columns
    const fsRightNode = iconCenters.oauth2 || iconCenters.node;
    const leftGutterX = fsRightNode ? (fsRightNode.x + leftPalm.x) * 0.54 : leftPalm.x - 36;
    const toolsLeft = toolsRect ? toolsRect.left - sRect.left : rightPalm.x + 48;
    const rightCorridorX = rightPalm.x + Math.max(18, (toolsLeft - rightPalm.x) * 0.42);
    const toolsHeadingTop = toolsHeadingRect ? toolsHeadingRect.top - sRect.top : null;

    setLayoutMetrics({
      width: Math.round(sRect.width),
      height: Math.round(sRect.height),
      palms: { left: leftPalm, right: rightPalm },
      iconCenters,
      headingTargets,
      bounds: { leftGutterX, rightCorridorX, toolsLeft, toolsHeadingTop },
    });
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(measureStage);
    const stage = stageRef.current;
    let ro;
    if (stage && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => window.requestAnimationFrame(measureStage));
      ro.observe(stage);
    }
    window.addEventListener('resize', measureStage);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => window.requestAnimationFrame(measureStage));
    }
    return () => {
      window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measureStage);
    };
  }, [measureStage, isCompact, isMobile]);

  const activeSkillId = hoveredSkillId || selectedSkillId;
  const activeSkill = useMemo(
    () => SKILL_NODES.find((s) => s.id === activeSkillId) || null,
    [activeSkillId]
  );
  const activeHand = activeSkill ? null : hoveredHand || selectedHand;
  const sparksActive = Boolean(activeHand) && !prefersReducedMotion && isInView && isTabVisible;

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
    canvas.width = Math.max(1, Math.floor(layoutMetrics.width * dpr));
    canvas.height = Math.max(1, Math.floor(layoutMetrics.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const paths = Array.from(svg.querySelectorAll(`path[data-hand="${activeHand}"]`));
    if (!paths.length) return undefined;

    const count = isCompact ? 14 : 26;
    const particles = Array.from({ length: count }, (_, i) => {
      const pathEl = paths[i % paths.length];
      return {
        pathEl,
        length: pathEl.getTotalLength(),
        progress: (i / count) % 1,
        speed: 0.009 + (i % 4) * 0.002,
        color: pathEl.getAttribute('data-color') || '#60A5FA',
        size: isCompact ? 2.1 : 2.5,
      };
    });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, layoutMetrics.width, layoutMetrics.height);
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
  }, [sparksActive, activeHand, isCompact, isLightTheme, layoutMetrics]);

  const renderSkillNode = (skill, idx) => {
    const IconComponent = skill.icon;
    const cat = CATEGORIES[skill.category];
    const branchColor = isLightTheme ? cat.lightColor : cat.darkColor;

    const isActive = activeSkill?.id === skill.id;
    const isLit = isActive || activeHand === cat.hand;
    const isDimmed =
      (Boolean(activeSkill) && !isActive) ||
      (Boolean(activeHand) && activeHand !== cat.hand);

    return (
      <motion.div
        key={skill.id}
        className={`skills-slot skills-slot-${skill.category} ${
          skill.category === 'fullstack' ? `skills-arc-col-${skill.col} skills-arc-row-${skill.row}` : ''
        }`}
        style={{ zIndex: isActive ? 25 : 6 }}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.45 }}
        animate={
          prefersReducedMotion || visible
            ? { opacity: isDimmed ? 0.3 : 1, scale: isActive ? 1.1 : 1 }
            : { opacity: 0, scale: 0.45 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { duration: 0.3, delay: 0.35 + idx * 0.025, ease: [0.16, 1, 0.3, 1] }
        }
      >
        <button
          ref={(el) => {
            iconBtnRefs.current[skill.id] = el;
          }}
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
            size={isMobile ? 17 : 20}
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

        <span className="skills-hand-node-label">{skill.name}</span>
      </motion.div>
    );
  };

  const renderGroup = (catId) => {
    const cat = CATEGORIES[catId];
    const color = isLightTheme ? cat.lightColor : cat.darkColor;
    const isDimmed =
      (Boolean(activeSkill) && activeSkill.category !== catId) ||
      (Boolean(activeHand) && activeHand !== cat.hand);
    const items = SKILLS_BY_CATEGORY[catId];

    return (
      <div
        key={catId}
        ref={catId === 'tools' ? toolsGroupRef : undefined}
        className={`skills-group skills-group-${catId}`}
      >
        <h3
          ref={(el) => {
            headingRefs.current[catId] = el;
          }}
          className="skills-group-heading"
          style={{ color, opacity: isDimmed ? 0.25 : 0.96 }}
        >
          {cat.label}
        </h3>
        <div className={`skills-group-grid skills-grid-${catId}`}>
          {items.map((skill, idx) => renderSkillNode(skill, idx))}
        </div>
      </div>
    );
  };

  const renderBranch = (key, d, hand, color, highlight, isLit, isDimmed, idx) => {
    const animTransition = prefersReducedMotion
      ? { duration: 0.01 }
      : { duration: 0.65, delay: 0.08 + idx * 0.03, ease: [0.16, 1, 0.3, 1] };

    return (
      <g key={key}>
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
        <motion.path
          d={d}
          data-hand={hand}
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
  };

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
            {/* Branches SVG behind icons & headings */}
            <svg
              ref={svgRef}
              className="skills-hands-svg"
              viewBox={`0 0 ${layoutMetrics.width} ${layoutMetrics.height}`}
              width={layoutMetrics.width}
              height={layoutMetrics.height}
              fill="none"
              aria-hidden="true"
            >
              {!isCompact
                ? SKILL_NODES.map((skill, idx) => {
                    const target = layoutMetrics.iconCenters[skill.id];
                    if (!target) return null;
                    const cat = CATEGORIES[skill.category];
                    const color = isLightTheme ? cat.lightColor : cat.darkColor;
                    const highlight = isLightTheme ? cat.lightHighlight : cat.darkHighlight;
                    const palm = layoutMetrics.palms[cat.hand];
                    const d = buildDesktopBranchPath(skill, palm, target, layoutMetrics.bounds);
                    const isLit = activeSkill?.id === skill.id || activeHand === cat.hand;
                    const isDimmed =
                      (Boolean(activeSkill) && activeSkill.id !== skill.id) ||
                      (Boolean(activeHand) && activeHand !== cat.hand);

                    return renderBranch(`branch-${skill.id}`, d, cat.hand, color, highlight, isLit, isDimmed, idx);
                  })
                : Object.keys(CATEGORIES).map((catId, idx) => {
                    const target = layoutMetrics.headingTargets[catId];
                    if (!target) return null;
                    const cat = CATEGORIES[catId];
                    const color = isLightTheme ? cat.lightColor : cat.darkColor;
                    const highlight = isLightTheme ? cat.lightHighlight : cat.darkHighlight;
                    const palm = layoutMetrics.palms[cat.hand];
                    const d = buildHeadingBranchPath(
                      catId,
                      cat.hand,
                      palm,
                      target,
                      layoutMetrics.width,
                      isMobile
                    );
                    const isLit = activeSkill?.category === catId || activeHand === cat.hand;
                    const isDimmed =
                      (Boolean(activeSkill) && activeSkill.category !== catId) ||
                      (Boolean(activeHand) && activeHand !== cat.hand);

                    return renderBranch(`head-branch-${catId}`, d, cat.hand, color, highlight, isLit, isDimmed, idx);
                  })}
            </svg>

            {/* Sparks Canvas */}
            <canvas ref={canvasRef} className="skills-hands-canvas" aria-hidden="true" />

            {/* Left Zone: Full Stack (top) + Database (bottom) */}
            <div className="skills-zone skills-zone-left">
              {renderGroup('fullstack')}
              {renderGroup('database')}
            </div>

            {/* Center Portrait */}
            <div className="skills-portrait-wrap">
              <img
                ref={imgRef}
                src={openHandsImg}
                alt="Rathivarman P holding out both hands for skill branches"
                className="skills-portrait-img"
                onLoad={measureStage}
              />
            </div>

            {/* Right Zone: Languages (top) + Tools (lower) */}
            <div className="skills-zone skills-zone-right">
              {renderGroup('languages')}
              {renderGroup('tools')}
            </div>

            {/* Interactive Palm Hotspots */}
            {(['left', 'right']).map((hand) => {
              const isLit = activeHand === hand;
              return (
                <button
                  key={`palm-${hand}`}
                  type="button"
                  className={`skills-palm-hotspot ${isLit ? 'is-lit' : ''}`}
                  style={{
                    left: `${layoutMetrics.palms[hand].x}px`,
                    top: `${layoutMetrics.palms[hand].y}px`,
                  }}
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
          </div>
        </div>
      </div>
    </section>
  );
}
