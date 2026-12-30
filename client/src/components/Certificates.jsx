import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FaExternalLinkAlt } from 'react-icons/fa';
import { FiX } from 'react-icons/fi';
import './Certificates.css';
import CA from '../assets/CA.png';
import OB from '../assets/OB.png';
import TCS from '../assets/TCS.png';
import HCI from '../assets/HCI.webp';
import cognifzy from '../assets/Cognifzy.png';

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

function CertificateCard({ cert, index, visible, isMobile, prefersReducedMotion, onOpen }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(cert.image) && !imgFailed;
  const startRotateY = isMobile ? 90 : 180;

  return (
    <div className="cert-flip-scene">
      <motion.div
        className="cert-flip-wrapper h-100"
        initial={prefersReducedMotion ? false : { rotateY: startRotateY, opacity: isMobile ? 0 : 1 }}
        animate={
          prefersReducedMotion || visible
            ? { rotateY: 0, opacity: 1 }
            : { rotateY: startRotateY, opacity: isMobile ? 0 : 1 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : {
                duration: 0.52,
                delay: index * 0.16,
                ease: [0.16, 1, 0.3, 1],
              }
        }
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Card Back (visible while face-down) */}
        <div className="cert-card-back glass-card" aria-hidden="true">
          <div className="cert-back-emblem">
            <span>{cert.issuer}</span>
          </div>
        </div>

        {/* Card Front */}
        <div
          role="button"
          tabIndex={0}
          className="cert-card cert-card-front glass-card interactive-card overflow-hidden h-100 d-flex flex-column"
          onClick={(e) => onOpen(cert, e.currentTarget)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen(cert, e.currentTarget);
            }
          }}
          aria-label={`View larger certificate: ${cert.title} by ${cert.issuer}`}
        >
          <div className="cert-img-wrap">
            {showImage ? (
              <img
                src={cert.image}
                alt={`Certificate: ${cert.title} by ${cert.issuer}`}
                className="cert-img"
                loading="lazy"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div className="cert-img-placeholder" aria-hidden="true">
                <span>{cert.issuer}</span>
              </div>
            )}
            <div className="cert-issuer-badge">{cert.issuer}</div>
          </div>

          <div className="cert-body p-4 d-flex flex-column flex-grow-1">
            <div className="cert-accent" style={{ background: cert.color }} />
            <h3 className="cert-title">{cert.title}</h3>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="cert-issuer">{cert.issuer}</span>
              <span className="cert-date">{cert.date}</span>
            </div>
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noreferrer"
                className="cert-view-btn mt-auto"
                onClick={(e) => e.stopPropagation()}
                aria-label={`View credential: ${cert.title}`}
              >
                <FaExternalLinkAlt aria-hidden="true" /> View Credential
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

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
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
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
  const hasPlayedRef = useRef(false);
  const lastTriggerRef = useRef(null);
  const [visible, setVisible] = useState(prefersReducedMotion);
  const [activeCert, setActiveCert] = useState(null);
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
      if (e.detail?.id === 'certificates') triggerEntrance();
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

  const handleOpenCert = (cert, triggerEl) => {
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
            Certified skills and continuous learning achievements
          </p>
        </header>

        <div className="row g-4">
          {certs.map((cert, i) => (
            <div key={cert.id} className="col-lg-4 col-md-6">
              <CertificateCard
                cert={cert}
                index={i}
                visible={visible}
                isMobile={isMobile}
                prefersReducedMotion={prefersReducedMotion}
                onOpen={handleOpenCert}
              />
            </div>
          ))}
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
