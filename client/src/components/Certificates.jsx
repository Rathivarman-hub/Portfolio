import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { FiChevronLeft, FiChevronRight, FiPause, FiPlay, FiX } from 'react-icons/fi';
import './Certificates.css';
import CA from '../assets/CA.webp';
import OB from '../assets/OB.webp';
import TCS from '../assets/TCS.webp';
import HCI from '../assets/HCI.webp';
import cognifzy from '../assets/Cognifzy.webp';

const certs = [
  {
    id: 1,
    title: 'Human Computer Interaction (98%)',
    issuer: 'NPTEL',
    date: 'Jan–Apr 2026',
    image: HCI,
    credentialUrl: HCI,
    color: '#6366f1',
  },
  {
    id: 2,
    title: 'Organizational Behaviour (81%)',
    issuer: 'NPTEL',
    date: '2026',
    image: OB,
    credentialUrl: OB,
    color: '#3b82f6',
  },
  {
    id: 3,
    title: 'Frontend Development',
    issuer: 'CodeAlpha',
    date: 'Aug 2025',
    image: CA,
    credentialUrl: CA,
    color: '#61dafb',
  },
  {
    id: 4,
    title: 'Full Stack Development',
    issuer: 'Cognifyz Technologies',
    date: 'Jul 2026',
    image: cognifzy,
    credentialUrl: cognifzy,
    color: '#339933',
  },
  {
    id: 5,
    title: 'TCS iON Career Edge',
    issuer: 'TCS iON',
    date: '2025',
    image: TCS,
    credentialUrl: TCS,
    color: '#0ea5e9',
  },
];

const STEP_DEG = 360 / certs.length; // 72 deg
const DEG_PER_SEC = -360 / 25; // ~25 seconds per full turn

function CertificateModal({ cert, prefersReducedMotion, onClose }) {
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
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

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const showImage = Boolean(cert.image) && !imgFailed;

  return (
    <motion.div
      className="cert-modal-backdrop"
      onClick={onClose}
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
    >
      <motion.div
        ref={modalRef}
        className="cert-modal glass-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cert-modal-title"
        onClick={(e) => e.stopPropagation()}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.22, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          ref={closeBtnRef}
          type="button"
          className="cert-modal-close"
          onClick={onClose}
          aria-label="Close certificate preview"
        >
          <FiX aria-hidden="true" />
        </button>

        <div className="cert-modal-media">
          {showImage ? (
            <img
              src={cert.image}
              alt={`Certificate: ${cert.title} by ${cert.issuer}`}
              className="cert-modal-img"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="cert-modal-placeholder" aria-hidden="true">
              <span>{cert.issuer}</span>
            </div>
          )}
        </div>

        <div className="cert-modal-footer">
          <div>
            <h3 id="cert-modal-title" className="cert-modal-title">{cert.title}</h3>
            <p className="cert-modal-meta">{cert.issuer} &middot; {cert.date}</p>
          </div>
          {cert.credentialUrl && (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noreferrer"
              className="cert-view-btn"
            >
              <FaExternalLinkAlt aria-hidden="true" /> View Credential
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Certificates() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);
  const lastTriggerRef = useRef(null);

  const rotationRef = useRef(0);
  const targetRotationRef = useRef(null);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartRotRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const justDraggedRef = useRef(false);
  const isFocusPausedRef = useRef(false);

  const [paused, setPaused] = useState(prefersReducedMotion);
  const [activeCert, setActiveCert] = useState(null);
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

  const radius = isMobile ? 195 : 285;

  const applyCardTransforms = useCallback(
    (rot) => {
      certs.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;
        const base = idx * STEP_DEG;
        const rawRel = (((base + rot) % 360) + 540) % 360 - 180;
        const depth = Math.cos((rawRel * Math.PI) / 180); // 1 front, -1 back
        const norm = (depth + 1) / 2; // 0..1

        const scale = 0.8 + 0.2 * norm;
        const opacity = 0.3 + 0.7 * norm;
        const blurPx = depth < 0.65 ? (0.65 - depth) * 1.4 : 0;
        const zIndex = Math.round(norm * 100) + 1;

        el.style.transform = `translate(-50%, -50%) rotateY(${base + rot}deg) translateZ(${radius}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        el.style.zIndex = String(zIndex);
      });
    },
    [radius]
  );

  useEffect(() => {
    applyCardTransforms(rotationRef.current);
  }, [applyCardTransforms]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (targetRotationRef.current !== null) {
        const diff = targetRotationRef.current - rotationRef.current;
        if (Math.abs(diff) < 0.25) {
          rotationRef.current = targetRotationRef.current;
          targetRotationRef.current = null;
        } else {
          rotationRef.current += diff * Math.min(1, dt * 8);
        }
        applyCardTransforms(rotationRef.current);
      } else if (
        !paused &&
        !prefersReducedMotion &&
        !isDraggingRef.current &&
        !isFocusPausedRef.current &&
        isInView &&
        isTabVisible
      ) {
        rotationRef.current += DEG_PER_SEC * dt;
        applyCardTransforms(rotationRef.current);
      }

      if (isInView && isTabVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (isInView && isTabVisible) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [applyCardTransforms, isInView, isTabVisible, paused, prefersReducedMotion]);

  const bringIndexToFront = useCallback((index) => {
    const desired = -index * STEP_DEG;
    const current = rotationRef.current;
    // Shortest angular delta
    const delta = (((desired - current) % 360) + 540) % 360 - 180;
    targetRotationRef.current = current + delta;
  }, []);

  const handleStep = (dir) => {
    // dir = -1 (Prev), +1 (Next)
    const base = targetRotationRef.current !== null ? targetRotationRef.current : rotationRef.current;
    const snappedIndex = Math.round(-base / STEP_DEG);
    const nextIndex = snappedIndex + dir;
    targetRotationRef.current = -nextIndex * STEP_DEG;
  };

  const handlePointerDown = (e) => {
    if (e.button && e.button !== 0) return;
    targetRotationRef.current = null;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartRotRef.current = rotationRef.current;
    dragDistanceRef.current = 0;
    justDraggedRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dx));
    if (dragDistanceRef.current > 6) {
      justDraggedRef.current = true;
    }
    rotationRef.current = dragStartRotRef.current + dx * 0.36;
    applyCardTransforms(rotationRef.current);
  };

  const handlePointerEnd = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (justDraggedRef.current) {
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 80);
    }
  };

  const handleOpenCert = (cert, triggerEl) => {
    if (justDraggedRef.current) return;
    lastTriggerRef.current = triggerEl;
    setActiveCert(cert);
  };

  const handleCloseCert = () => {
    setActiveCert(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  return (
    <section id="certificates" ref={sectionRef} className="section-padding section-alt certs-section">
      <div className="container content-width">
        <header className="section-header">
          <p className="section-label">Achievements</p>
          <h2 className="section-title">Certificates</h2>
          <p className="section-subtitle">
            Drag, swipe, or use the controls to explore certified skills and achievements.
          </p>
        </header>

        <div
          className={`cert-carousel-stage ${activeCert ? 'is-dimmed' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          aria-roledescription="carousel"
          aria-label="Certificates 3D carousel"
        >
          <div className="cert-carousel-ring">
            {certs.map((cert, index) => (
              <div
                key={cert.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className="cert-ring-slot"
              >
                <button
                  type="button"
                  className="cert-ring-card glass-card"
                  onFocus={() => {
                    isFocusPausedRef.current = true;
                    bringIndexToFront(index);
                  }}
                  onBlur={() => {
                    isFocusPausedRef.current = false;
                  }}
                  onClick={(e) => handleOpenCert(cert, e.currentTarget)}
                  aria-label={`View certificate: ${cert.title} by ${cert.issuer}`}
                >
                  <div className="cert-ring-img-wrap">
                    <img
                      src={cert.image}
                      alt={`Certificate: ${cert.title} by ${cert.issuer}`}
                      className="cert-ring-img"
                      loading="lazy"
                      draggable={false}
                    />
                    <div className="cert-issuer-badge">{cert.issuer}</div>
                  </div>
                  <div className="cert-ring-body">
                    <div className="cert-accent" style={{ background: cert.color }} />
                    <h3 className="cert-title">{cert.title}</h3>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="cert-issuer">{cert.issuer}</span>
                      <span className="cert-date">{cert.date}</span>
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="cert-carousel-controls" role="group" aria-label="Carousel controls">
          <button
            type="button"
            className="btn-outline-grad cert-ctrl-btn"
            onClick={() => handleStep(-1)}
            aria-label="Previous certificate"
          >
            <FiChevronLeft aria-hidden="true" /> Previous
          </button>
          <button
            type="button"
            className="btn-outline-grad cert-ctrl-btn"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? 'Resume carousel rotation' : 'Pause carousel rotation'}
          >
            {paused ? (
              <>
                <FiPlay aria-hidden="true" /> Play
              </>
            ) : (
              <>
                <FiPause aria-hidden="true" /> Pause
              </>
            )}
          </button>
          <button
            type="button"
            className="btn-outline-grad cert-ctrl-btn"
            onClick={() => handleStep(1)}
            aria-label="Next certificate"
          >
            Next <FiChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {activeCert && (
          <CertificateModal
            key={activeCert.id}
            cert={activeCert}
            prefersReducedMotion={prefersReducedMotion}
            onClose={handleCloseCert}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
