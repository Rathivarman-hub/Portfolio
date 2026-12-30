import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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

const skillCategories = [
  {
    name: 'Full Stack',
    skills: [
      { name: 'MongoDB', icon: SiMongodb, color: '#47a248' },
      { name: 'Express.js', icon: SiExpress, color: '#6366f1', adaptive: true },
      { name: 'React.js', icon: SiReact, color: '#61dafb' },
      { name: 'Node.js', icon: SiNodedotjs, color: '#339933' },
      { name: 'REST APIs', icon: TbApi, color: '#007ACC' },
      { name: 'JWT Authentication', icon: SiJsonwebtokens, color: '#d63aff' },
      { name: 'OAuth2', icon: MdVpnKey, color: '#60A5FA' },
      { name: 'RBAC', icon: MdSecurity, color: '#4CAF50' },
      { name: 'Socket.io', icon: SiSocketdotio, color: '#ffffff', adaptive: true },
    ],
  },
  {
    name: 'Languages',
    skills: [
      { name: 'JavaScript', icon: SiJavascript, color: '#f7df1e' },
      { name: 'Java', icon: FaJava, color: '#f89820' },
    ],
  },
  {
    name: 'Database',
    skills: [
      { name: 'MongoDB', icon: SiMongodb, color: '#47a248' },
    ],
  },
  {
    name: 'Tools',
    skills: [
      { name: 'Git', icon: SiGit, color: '#f05032' },
      { name: 'GitHub', icon: SiGithub, color: '#e0e0e0', adaptive: true },
      { name: 'GitHub Actions (CI/CD)', icon: SiGithubactions, color: '#2088FF' },
      { name: 'VS Code', icon: VscVscode, color: '#007ACC' },
      { name: 'Postman', icon: SiPostman, color: '#FF6C37' },
      { name: 'MongoDB Compass', icon: SiMongodb, color: '#47a248' },
      { name: 'Vercel', icon: SiVercel, color: '#d0d0d0', adaptive: true },
      { name: 'Render', icon: SiRender, color: '#4351E8' },
      { name: 'AWS EC2', icon: FaAws, color: '#FF9900' },
    ],
  },
];

function SkillTag({ skill, indexInGroup, visible, isMobile, prefersReducedMotion }) {
  const IconComponent = typeof skill.icon === 'function' ? skill.icon : null;
  const startRotateX = isMobile ? -32 : -75;

  return (
    <motion.div
      className="skill-card-reveal"
      initial={prefersReducedMotion ? false : { opacity: 0, rotateX: startRotateX, y: isMobile ? 8 : 14 }}
      animate={
        prefersReducedMotion
          ? { opacity: 1, rotateX: 0, y: 0 }
          : visible
            ? { opacity: 1, rotateX: 0, y: 0 }
            : { opacity: 0, rotateX: startRotateX, y: isMobile ? 8 : 14 }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : {
              duration: 0.42,
              delay: indexInGroup * 0.055,
              ease: [0.16, 1, 0.3, 1],
            }
      }
      style={{ transformPerspective: 800, transformOrigin: 'top center' }}
    >
      <div className="skill-card">
        <div className="skill-card-left">
          {IconComponent && (
            <IconComponent
              size={20}
              className="skill-card-icon"
              data-adaptive={skill.adaptive || undefined}
              style={{ color: skill.adaptive ? undefined : skill.color }}
              aria-hidden="true"
            />
          )}
        </div>
        <div className="skill-card-body">
          <div className="skill-card-title">{skill.name}</div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Skills() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const hasPlayedRef = useRef(false);
  const [visible, setVisible] = useState(prefersReducedMotion);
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

  return (
    <section id="skills" ref={sectionRef} className="section-padding skills-section section-alt">
      <div className="container content-width">
        <header className="section-header">
          <p className="section-label">Stack</p>
          <h2 className="section-title">Skills</h2>
          <p className="section-subtitle">
            Technologies and tools I use to build and ship MERN applications.
          </p>
        </header>

        <div className="skills-grid">
          {skillCategories.map((category) => (
            <div key={category.name} className="skill-category-block">
              <h3 className="skill-category-label">{category.name}</h3>
              <div className="skill-tags row gx-2 gx-sm-3 gy-2 gy-sm-3">
                {category.skills.map((skill, idx) => (
                  <div className="col-6 col-md-3" key={`${category.name}-${skill.name}`}>
                    <SkillTag
                      skill={skill}
                      indexInGroup={idx}
                      visible={visible}
                      isMobile={isMobile}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
