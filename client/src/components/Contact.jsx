import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
} from 'react-icons/fa';
import { FiSend, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import api from '../utils/api';
import './Contact.css';

const contactInfo = [
  {
    icon: <FaEnvelope />,
    label: 'Email',
    value: 'rathivarma2005@gmail.com',
    href: 'mailto:rathivarma2005@gmail.com',
    color: '#8b5cf6',
  },
  {
    icon: <FaPhoneAlt />,
    label: 'Phone',
    value: '+91 9360648874',
    href: 'tel:+919360648874',
    color: '#0077b5',
  },
  {
    icon: <FaMapMarkerAlt />,
    label: 'Location',
    value: 'Karaikal, Puducherry, India',
    color: '#10b981',
  },
];

function ContactInfoCard({ info, index, visible, isMobile, canTilt, prefersReducedMotion }) {
  const tiltEnabled = canTilt && !isMobile && !prefersReducedMotion;
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 24, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);

  const handleMouseMove = (e) => {
    if (!tiltEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const startRotateY = isMobile ? -22 : -68;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, rotateY: startRotateY }}
      animate={
        prefersReducedMotion || visible
          ? { opacity: 1, rotateY: 0 }
          : { opacity: 0, rotateY: startRotateY }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : {
              duration: 0.48,
              delay: 0.1 + index * 0.16,
              ease: [0.16, 1, 0.3, 1],
            }
      }
      style={{ transformPerspective: 800, transformOrigin: 'left center' }}
    >
      <motion.div
        className="contact-info-item glass-card p-3"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          tiltEnabled
            ? { transformPerspective: 700, rotateX, rotateY }
            : undefined
        }
      >
        <div
          className="contact-icon"
          aria-hidden="true"
          style={{
            color: info.color,
            background: `${info.color}18`,
          }}
        >
          {info.icon}
        </div>
        <div>
          <div className="contact-label">{info.label}</div>
          {info.href ? (
            <a href={info.href} className="contact-value">
              {info.value}
            </a>
          ) : (
            <span className="contact-value">{info.value}</span>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Contact() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const hasPlayedRef = useRef(false);

  const [visible, setVisible] = useState(prefersReducedMotion);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767.98px)').matches : false
  );
  const [canTilt, setCanTilt] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [planeKey, setPlaneKey] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767.98px)');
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
      if (e.detail?.id === 'contact') triggerEntrance();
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
        if (entry.isIntersecting && entry.intersectionRatio >= 0.12) {
          triggerEntrance();
        }
      },
      { threshold: [0, 0.12] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [triggerEntrance]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.length < 2)
      errs.name = 'Name must be at least 2 characters';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email))
      errs.email = 'Valid email is required';
    if (!form.message.trim() || form.message.length < 10)
      errs.message = 'Message must be at least 10 characters';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      if (!prefersReducedMotion) setShakeCount((c) => c + 1);
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      const response = await api.post('/contact', form);
      if (response.data?.success) {
        setStatus('success');
        setForm({ name: '', email: '', message: '' });
        if (!prefersReducedMotion) setPlaneKey((k) => k + 1);
      } else {
        setStatus('error');
        if (!prefersReducedMotion) setShakeCount((c) => c + 1);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setStatus('error');
      if (!prefersReducedMotion) setShakeCount((c) => c + 1);
    } finally {
      setLoading(false);
    }
  };

  const letterStartRotateX = isMobile ? -24 : -72;

  return (
    <section id="contact" ref={sectionRef} className="section-padding contact-section">
      <div className="container content-width">
        <header className="section-header">
          <p className="section-label">Let&apos;s Talk</p>
          <h2 className="section-title">Get In Touch</h2>
          <p className="section-subtitle">
            Open to full-time roles and freelance projects. I typically respond within 24 hours.
          </p>
        </header>

        <div className="row g-4 align-items-start">
          <div className="col-lg-5">
            <h3 className="contact-heading mb-3">Let&apos;s connect</h3>
            <p className="contact-intro">
              Reach out for product engineering roles, internships, or collaboration
              on MERN stack projects. Feel free to contact me directly via email or phone.
            </p>

            <div className="contact-info-list">
              {contactInfo.map((info, i) => (
                <ContactInfoCard
                  key={info.label}
                  info={info}
                  index={i}
                  visible={visible}
                  isMobile={isMobile}
                  canTilt={canTilt}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          </div>

          <div className="col-lg-7">
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, rotateX: letterStartRotateX, y: isMobile ? 10 : 18 }
              }
              animate={
                prefersReducedMotion || visible
                  ? { opacity: 1, rotateX: 0, y: 0 }
                  : { opacity: 0, rotateX: letterStartRotateX, y: isMobile ? 10 : 18 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { duration: 0.62, delay: 0.12, ease: [0.16, 1, 0.3, 1] }
              }
              style={{ transformPerspective: 950, transformOrigin: 'top center' }}
            >
              <motion.div
                key={`shake-${shakeCount}`}
                className="contact-form-card glass-card p-3 p-md-4"
                animate={
                  shakeCount > 0 && !prefersReducedMotion
                    ? { x: [0, -8, 8, -5, 5, 0] }
                    : undefined
                }
                transition={{ duration: 0.38 }}
              >
                <h3 className="contact-form-title mb-3">Send a Message</h3>

                {status === 'success' && (
                  <div className="alert-custom alert-success-custom mb-3" role="status">
                    <FiCheckCircle aria-hidden="true" /> Message sent successfully! I&apos;ll be in touch soon.
                  </div>
                )}
                {status === 'error' && (
                  <div className="alert-custom alert-error-custom mb-3" role="alert">
                    <FiAlertCircle aria-hidden="true" />{' '}
                    <span>
                      Something went wrong. Please try again or{' '}
                      <a href="mailto:rathivarma2005@gmail.com" style={{ color: 'inherit', textDecoration: 'underline' }}>
                        email me directly
                      </a>
                      .
                    </span>
                  </div>
                )}

                <form onSubmit={handleSubmit} id="contact-form" noValidate>
                  <div className="mb-3">
                    <label htmlFor="name" className="form-label-custom">Your Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      autoComplete="name"
                      maxLength={100}
                      className={`form-input-custom ${errors.name ? 'is-invalid' : ''}`}
                      placeholder="John Doe"
                      value={form.name}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                    />
                    {errors.name && (
                      <div id="name-error" className="field-error" role="alert">
                        {errors.name}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="email" className="form-label-custom">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      autoComplete="email"
                      maxLength={254}
                      className={`form-input-custom ${errors.email ? 'is-invalid' : ''}`}
                      placeholder="john@example.com"
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                    {errors.email && (
                      <div id="email-error" className="field-error" role="alert">
                        {errors.email}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="message" className="form-label-custom">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      maxLength={2000}
                      className={`form-input-custom ${errors.message ? 'is-invalid' : ''}`}
                      placeholder="Tell me about your project..."
                      value={form.message}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'message-error' : undefined}
                    />
                    {errors.message && (
                      <div id="message-error" className="field-error" role="alert">
                        {errors.message}
                      </div>
                    )}
                  </div>

                  <div className="contact-submit-wrap">
                    <button
                      type="submit"
                      id="submit-btn"
                      className="btn-3d-push btn-3d-primary w-100 justify-content-center"
                      disabled={loading}
                    >
                      {loading ? (
                        <span className="d-flex align-items-center gap-2 justify-content-center">
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                          Sending...
                        </span>
                      ) : (
                        <span className="d-flex align-items-center gap-2 justify-content-center">
                          <FiSend aria-hidden="true" /> Send Message
                        </span>
                      )}
                    </button>

                    <AnimatePresence>
                      {planeKey > 0 && !prefersReducedMotion && (
                        <motion.span
                          key={planeKey}
                          className="contact-paper-plane"
                          aria-hidden="true"
                          initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
                          animate={{
                            opacity: [1, 1, 0],
                            x: [0, 85, 200],
                            y: [0, -48, -115],
                            scale: [1, 1.2, 0.55],
                            rotate: [0, -14, -28],
                          }}
                          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <FiSend />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
