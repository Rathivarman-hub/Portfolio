import { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import { FiArrowRight, FiBookOpen, FiX } from 'react-icons/fi';
import api from '../utils/api';
import { projects as defaultProjects } from '../data/projects';
import ProjectCaseStudyModal from './ProjectCaseStudyModal';
import Reveal from './Reveal';
import './Projects.css';

const FAN_ANGLES = [-8, -4, 0, 4, 8];
const FAN_Y_OFFSETS = [18, 5, 0, 5, 18];

const getProjectSlug = (project) =>
  project.slug ||
  project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function resolveProjectImage(apiImage, fallback) {
  if (typeof apiImage === 'string' && apiImage.trim()) return apiImage.trim();
  if (fallback) return fallback;
  return null;
}

function findDefaultProject(apiProject) {
  return defaultProjects.find(
    (p) =>
      p._id === apiProject._id ||
      p.title === apiProject.title ||
      p.slug === apiProject.slug ||
      (p.githubLink && apiProject.githubLink && p.githubLink === apiProject.githubLink) ||
      (p.liveLink && apiProject.liveLink && p.liveLink === apiProject.liveLink)
  );
}

function mergeProjectDetails(apiProject) {
  const match = findDefaultProject(apiProject);
  const image = resolveProjectImage(apiProject.image, match?.image);

  if (!match) {
    return { ...apiProject, image };
  }

  return {
    ...match,
    ...apiProject,
    problem: apiProject.problem ?? match.problem,
    features: apiProject.features ?? match.features,
    challenges: apiProject.challenges ?? match.challenges,
    tagline: apiProject.tagline ?? match.tagline,
    description: apiProject.description || match.description,
    readmeLink: apiProject.readmeLink ?? match.readmeLink,
    featured: match.featured !== undefined ? match.featured : apiProject.featured,
    image,
  };
}

function FanProjectCard({
  project,
  index,
  entrancePhase,
  entranceKey,
  isDesktopFan,
  prefersReducedMotion,
  isAnimating,
  isOpen,
  onMouseEnter,
  onMouseLeave,
  onClick,
  onKeyDown,
}) {
  const imageSrc = resolveProjectImage(project.image, findDefaultProject(project)?.image);
  const fanAngle = isDesktopFan && !prefersReducedMotion ? (FAN_ANGLES[index] ?? 0) : 0;
  const fanY = isDesktopFan && !prefersReducedMotion ? (FAN_Y_OFFSETS[index] ?? 0) : 0;
  const startOrbitDeg = index * 72;

  const isVisible = entrancePhase !== 'idle';

  const getAnimateProps = () => {
    if (prefersReducedMotion) {
      return { opacity: isOpen ? 0.35 : 1, y: 0, rotate: 0, rotateY: 0, scale: 1 };
    }
    if (!isVisible) {
      return { opacity: 0, y: 24, rotate: 0, rotateY: isDesktopFan ? startOrbitDeg : 0, scale: 0.92 };
    }
    if (!isDesktopFan) {
      return { opacity: isOpen ? 0.35 : 1, y: 0, rotate: 0, rotateY: 0, scale: 1 };
    }
    if (entrancePhase === 'carousel') {
      return {
        opacity: 1,
        y: -12,
        rotate: 0,
        rotateY: startOrbitDeg + 360,
        scale: 0.92,
      };
    }
    return {
      opacity: isOpen ? 0.35 : 1,
      y: fanY,
      rotate: fanAngle,
      rotateY: 0,
      scale: 1,
    };
  };

  const getTransition = () => {
    if (prefersReducedMotion) return { duration: 0.01 };
    if (!isDesktopFan) {
      return { duration: 0.35, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] };
    }
    if (entrancePhase === 'carousel') {
      return { duration: 0.95, ease: [0.45, 0, 0.55, 1] };
    }
    return {
      duration: 0.45,
      delay: index * 0.15,
      ease: [0.16, 1, 0.3, 1],
    };
  };

  return (
    <motion.div
      key={`${project._id}-${entranceKey}`}
      className={`fan-card-slot ${isOpen ? 'is-active-slot' : ''} ${entrancePhase === 'carousel' && isDesktopFan ? 'is-carouseling' : ''}`}
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: 24, rotate: 0, rotateY: isDesktopFan ? startOrbitDeg : 0, scale: 0.92 }
      }
      animate={getAnimateProps()}
      transition={getTransition()}
      style={{
        zIndex: isOpen ? 20 : index + 1,
        transformPerspective: 1100,
        pointerEvents: isAnimating ? 'none' : 'auto',
      }}
    >
      <div
        role="button"
        tabIndex={isAnimating ? -1 : 0}
        className="project-card fan-card glass-card"
        aria-label={`Open ${project.title} details`}
        aria-expanded={isOpen}
        aria-disabled={isAnimating}
        onMouseEnter={(e) => !isAnimating && onMouseEnter(project, e.currentTarget)}
        onMouseLeave={onMouseLeave}
        onClick={(e) => !isAnimating && onClick(project, e.currentTarget)}
        onKeyDown={(e) => !isAnimating && onKeyDown(e, project, e.currentTarget)}
      >
        <div className="project-img-wrap">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={`Screenshot of ${project.title}`}
              className="project-img"
              loading="lazy"
            />
          ) : (
            <div className="project-img-placeholder" aria-hidden="true">
              <span>{project.title}</span>
            </div>
          )}
          {project.featured && <div className="featured-badge">Featured</div>}
        </div>

        <div className="project-body">
          <div className="project-meta">
            <span className="category-badge-inline">{project.category}</span>
          </div>
          <h3 className="project-title">{project.title}</h3>
          <p className="project-problem">{project.tagline || project.problem}</p>
        </div>
      </div>
    </motion.div>
  );
}

function OpenProjectCard({
  project,
  prefersReducedMotion,
  onClose,
  onMouseEnter,
  onMouseLeave,
  onViewCaseStudy,
}) {
  const cardRef = useRef(null);
  const closeBtnRef = useRef(null);
  const imageSrc = resolveProjectImage(project.image, findDefaultProject(project)?.image);

  useEffect(() => {
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && cardRef.current) {
        const focusable = cardRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      className="open-card-backdrop"
      onClick={onClose}
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
    >
      <motion.div
        ref={cardRef}
        className="open-card glass-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="open-card-title"
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          ref={closeBtnRef}
          type="button"
          className="open-card-close"
          onClick={onClose}
          aria-label="Close project preview"
        >
          <FiX aria-hidden="true" />
        </button>

        <div className="open-card-grid">
          <div className="open-card-media">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={`Screenshot of ${project.title}`}
                className="open-card-img"
              />
            ) : (
              <div className="open-card-placeholder" aria-hidden="true">
                <span>{project.title}</span>
              </div>
            )}
          </div>

          <div className="open-card-content">
            <span className="category-badge-inline">{project.category}</span>
            <h3 id="open-card-title" className="open-card-title">{project.title}</h3>
            <p className="open-card-desc">
              {project.description || project.tagline || project.problem}
            </p>

            {(project.technologies || []).length > 0 && (
              <div className="project-tech">
                {project.technologies.map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
              </div>
            )}

            <div className="open-card-actions">
              {project.liveLink && (
                <a
                  href={project.liveLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary-grad"
                >
                  <FaExternalLinkAlt aria-hidden="true" /> Live Demo
                </a>
              )}
              {project.githubLink && (
                <a
                  href={project.githubLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-grad"
                >
                  <FaGithub aria-hidden="true" /> GitHub
                </a>
              )}
              {project.readmeLink && (
                <a
                  href={project.readmeLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-grad"
                >
                  <FiBookOpen aria-hidden="true" /> README
                </a>
              )}
              <button
                type="button"
                className="btn-outline-grad"
                onClick={() => onViewCaseStudy(project)}
              >
                View Case Study <FiArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState(defaultProjects);
  const [openProject, setOpenProject] = useState(null);
  const [activeCaseStudy, setActiveCaseStudy] = useState(null);
  const [isDesktopFan, setIsDesktopFan] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches
      : true
  );

  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const [entrancePhase, setEntrancePhase] = useState(prefersReducedMotion ? 'settled' : 'idle');
  const [entranceKey, setEntranceKey] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const hasPlayedThisVisitRef = useRef(false);
  const timersRef = useRef([]);
  const hoverTimerRef = useRef(null);
  const openMethodRef = useRef(null); // 'hover' | 'click' | 'keyboard'
  const hasEnteredOpenCardRef = useRef(false);
  const cooldownUntilMoveRef = useRef(false);
  const lastTriggerRef = useRef(null);

  const clearEntranceTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const triggerEntrance = useCallback(() => {
    if (prefersReducedMotion) {
      setEntrancePhase('settled');
      setIsAnimating(false);
      return;
    }
    if (hasPlayedThisVisitRef.current) return;
    hasPlayedThisVisitRef.current = true;
    clearEntranceTimers();

    setOpenProject(null);
    setIsAnimating(true);
    setEntranceKey((k) => k + 1);

    if (!isDesktopFan) {
      setEntrancePhase('settled');
      const doneTimer = setTimeout(() => setIsAnimating(false), 750);
      timersRef.current.push(doneTimer);
      return;
    }

    setEntrancePhase('carousel');
    const settleTimer = setTimeout(() => {
      setEntrancePhase('settled');
    }, 950);
    const doneTimer = setTimeout(() => {
      setIsAnimating(false);
    }, 2100);
    timersRef.current.push(settleTimer, doneTimer);
  }, [clearEntranceTimers, isDesktopFan, prefersReducedMotion]);

  useEffect(() => {
    const onEnterEvent = () => triggerEntrance();
    window.addEventListener('projects:enter', onEnterEvent);
    return () => window.removeEventListener('projects:enter', onEnterEvent);
  }, [triggerEntrance]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setEntrancePhase('settled');
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (entry.intersectionRatio >= 0.15) {
            triggerEntrance();
          }
        } else {
          hasPlayedThisVisitRef.current = false;
          clearEntranceTimers();
          setIsAnimating(false);
          if (!prefersReducedMotion) {
            setEntrancePhase('idle');
          }
        }
      },
      { threshold: [0, 0.15] }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      clearEntranceTimers();
    };
  }, [clearEntranceTimers, prefersReducedMotion, triggerEntrance]);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    const update = () => setIsDesktopFan(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    api.get('/projects')
      .then((res) => {
        if (res.data.success && res.data.data?.length > 0) {
          const apiProjects = res.data.data.map(mergeProjectDetails);
          const missingDefaults = defaultProjects.filter(
            (dp) =>
              !apiProjects.some((ap) => {
                const match = findDefaultProject(ap);
                return match && match._id === dp._id;
              })
          );
          const combinedProjects = [...apiProjects, ...missingDefaults];

          const seenIds = new Set();
          const seenTitles = new Set();
          const seenGithubLinks = new Set();
          const seenLiveLinks = new Set();

          const uniqueProjects = combinedProjects.filter((project) => {
            const isDuplicate =
              seenIds.has(project._id) ||
              seenTitles.has(project.title) ||
              (project.githubLink && seenGithubLinks.has(project.githubLink)) ||
              (project.liveLink && seenLiveLinks.has(project.liveLink));

            if (!isDuplicate) {
              seenIds.add(project._id);
              seenTitles.add(project.title);
              if (project.githubLink) seenGithubLinks.add(project.githubLink);
              if (project.liveLink) seenLiveLinks.add(project.liveLink);
            }
            return !isDuplicate;
          });

          uniqueProjects.sort((a, b) => {
            const matchA = findDefaultProject(a);
            const matchB = findDefaultProject(b);
            const indexA = matchA ? defaultProjects.indexOf(matchA) : -1;
            const indexB = matchB ? defaultProjects.indexOf(matchB) : -1;
            if (indexA === -1 && indexB === -1) return 0;
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
          });

          setProjects(uniqueProjects);
        }
      })
      .catch((err) => {
        console.error('Error fetching projects:', err.message);
      });
  }, []);

  // Hash & Browser Back sync for Case Study modal
  const openCaseStudyModal = (project) => {
    const slug = getProjectSlug(project);
    setOpenProject(null);
    setActiveCaseStudy(project);
    if (window.location.hash !== `#${slug}`) {
      window.history.pushState({ caseStudy: slug }, '', `#${slug}`);
    }
  };

  const closeCaseStudyModal = () => {
    const slug = activeCaseStudy ? getProjectSlug(activeCaseStudy) : '';
    setActiveCaseStudy(null);
    if (slug && window.location.hash === `#${slug}`) {
      if (window.history.state?.caseStudy === slug) {
        window.history.back();
      } else {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      }
    }
    lastTriggerRef.current?.focus();
  };

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) {
        setActiveCaseStudy(null);
        return;
      }
      const match = projects.find((p) => getProjectSlug(p) === hash);
      if (match) {
        setActiveCaseStudy(match);
      } else {
        setActiveCaseStudy(null);
      }
    };

    syncFromHash();
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [projects]);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const closeOpenCard = useCallback(() => {
    clearHoverTimer();
    setOpenProject(null);
    openMethodRef.current = null;
    hasEnteredOpenCardRef.current = false;
    cooldownUntilMoveRef.current = true;
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const handleCardMouseEnter = (project, triggerEl) => {
    if (!isDesktopFan || openProject || activeCaseStudy || cooldownUntilMoveRef.current) return;
    clearHoverTimer();
    hoverTimerRef.current = setTimeout(() => {
      lastTriggerRef.current = triggerEl;
      openMethodRef.current = 'hover';
      hasEnteredOpenCardRef.current = false;
      setOpenProject(project);
    }, 150);
  };

  const handleCardMouseLeave = () => {
    clearHoverTimer();
  };

  const handleCardClick = (project, triggerEl) => {
    clearHoverTimer();
    lastTriggerRef.current = triggerEl;
    openMethodRef.current = 'click';
    hasEnteredOpenCardRef.current = true;
    setOpenProject(project);
  };

  const handleCardKeyDown = (e, project, triggerEl) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      clearHoverTimer();
      lastTriggerRef.current = triggerEl;
      openMethodRef.current = 'keyboard';
      hasEnteredOpenCardRef.current = true;
      setOpenProject(project);
    }
  };

  const handleOpenCardMouseEnter = () => {
    hasEnteredOpenCardRef.current = true;
  };

  const handleOpenCardMouseLeave = () => {
    if (openMethodRef.current === 'hover' && hasEnteredOpenCardRef.current) {
      closeOpenCard();
    }
  };

  const handleSectionPointerMove = () => {
    if (!openProject && cooldownUntilMoveRef.current) {
      cooldownUntilMoveRef.current = false;
    }
  };

  const handleSectionMouseLeave = () => {
    clearHoverTimer();
    if (openProject && openMethodRef.current === 'hover') {
      closeOpenCard();
    }
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="section-padding projects-section"
      onPointerMove={handleSectionPointerMove}
      onMouseLeave={handleSectionMouseLeave}
    >
      <div className="container content-width">
        <Reveal>
          <header className="section-header">
            <p className="section-label">Work</p>
            <h2 className="section-title">Projects</h2>
            <p className="section-subtitle">
              Production-style MERN applications — hover or select a card to inspect details and case studies.
            </p>
          </header>
        </Reveal>

        {projects.length > 0 && (
          <div className="projects-fan" role="list">
            {projects.slice(0, 5).map((project, index) => (
              <FanProjectCard
                key={project._id}
                project={project}
                index={index}
                entrancePhase={entrancePhase}
                entranceKey={entranceKey}
                isDesktopFan={isDesktopFan}
                prefersReducedMotion={prefersReducedMotion}
                isAnimating={isAnimating}
                isOpen={openProject?._id === project._id}
                onMouseEnter={handleCardMouseEnter}
                onMouseLeave={handleCardMouseLeave}
                onClick={handleCardClick}
                onKeyDown={handleCardKeyDown}
              />
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {openProject && (
          <OpenProjectCard
            key={openProject._id}
            project={openProject}
            prefersReducedMotion={prefersReducedMotion}
            onClose={closeOpenCard}
            onMouseEnter={handleOpenCardMouseEnter}
            onMouseLeave={handleOpenCardMouseLeave}
            onViewCaseStudy={openCaseStudyModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeCaseStudy && (
          <ProjectCaseStudyModal
            key={activeCaseStudy._id}
            project={activeCaseStudy}
            onClose={closeCaseStudyModal}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
