import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { FiSun, FiMoon, FiDownload } from 'react-icons/fi';
import resume from '../assets/Resume.pdf';
import './Navbar.css';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certificates', href: '#certificates' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 40);
          setMenuOpen(false);

          const navbarHeight = document.getElementById('navbar')?.offsetHeight || 76;
          const sections = navLinks.map((l) => l.href.slice(1));
          for (let i = sections.length - 1; i >= 0; i--) {
            const el = document.getElementById(sections[i]);
            if (el && el.getBoundingClientRect().top <= navbarHeight + 36) {
              setActiveSection(sections[i]);
              break;
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 992) setMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = menuOpen ? 'hidden' : '';
    document.documentElement.style = menuOpen ? 'overflow: hidden;' : '';

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleKeydown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    if (href === '#projects') {
      window.dispatchEvent(new CustomEvent('projects:enter'));
    }
    if (href.startsWith('#') && href.length > 1) {
      window.dispatchEvent(new CustomEvent('section:enter', { detail: { id: href.slice(1) } }));
    }
    const target = document.querySelector(href);
    if (target) {
      const navbarHeight = document.getElementById('navbar')?.offsetHeight || 76;
      const targetTop = target.getBoundingClientRect().top + window.scrollY;
      const offsetTop = Math.max(targetTop - navbarHeight - 12, 0);
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  return (
    <header className={`navbar-shell ${scrolled ? 'is-scrolled' : ''}`}>
      <nav
        id="navbar"
        className={`navbar-custom ${scrolled || menuOpen ? 'scrolled' : ''}`}
        data-theme={theme}
        aria-label="Primary navigation"
      >
        <div className="navbar-inner">
          <a href="#home" className="navbar-brand-custom" onClick={(e) => handleNavClick(e, '#home')}>
            <span className="brand-text">Rathivarman P</span>
          </a>

          <div className="nav-links-desktop d-none d-lg-flex align-items-center">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.slice(1);
              return (
                <a
                  key={link.label}
                  href={link.href}
                  className={`nav-link-custom ${isActive ? 'active' : ''}`}
                  onClick={(e) => handleNavClick(e, link.href)}
                >
                  {isActive && (
                    <motion.span
                      className="nav-active-pill"
                      layoutId="nav-active-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                    />
                  )}
                  <span className="nav-link-roll">
                    <span className="nav-link-face is-front">{link.label}</span>
                    <span className="nav-link-face is-back" aria-hidden="true">{link.label}</span>
                  </span>
                </a>
              );
            })}
          </div>

          <div className="navbar-controls d-flex align-items-center gap-2">
            <a href={resume} download="Rathivarman_P_Resume.pdf" className="navbar-resume-btn d-none d-lg-inline-flex">
              <FiDownload aria-hidden="true" /> Resume
            </a>
            <button
              id="theme-toggle"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <div className={`theme-toggle-inner ${theme}`} aria-hidden="true">
                {theme === 'dark' ? <FiSun className="icon-sun" /> : <FiMoon className="icon-moon" />}
              </div>
            </button>
            <button
              className={`hamburger-btn d-lg-none ${menuOpen ? 'active' : ''}`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle Menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <div className="hamburger-lines" aria-hidden="true">
                <span className="line line1" />
                <span className="line line2" />
                <span className="line line3" />
              </div>
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="mobile-menu-backdrop d-lg-none"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
            />

            <motion.div
              id="mobile-menu"
              className="mobile-menu d-lg-none"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateX: -18, y: -10 }
              }
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateX: -14, y: -8 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.26,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ transformPerspective: 900, transformOrigin: 'top center' }}
            >
              <div className="mobile-menu-inner">
                {navLinks.map((link, i) => (
                  <motion.a
                    key={link.label}
                    href={link.href}
                    className={`mobile-nav-link ${activeSection === link.href.slice(1) ? 'active' : ''}`}
                    onClick={(e) => handleNavClick(e, link.href)}
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.2, delay: 0.04 + i * 0.04 }
                    }
                  >
                    {link.label}
                  </motion.a>
                ))}
                <motion.a
                  href={resume}
                  download="Rathivarman_P_Resume.pdf"
                  className="mobile-resume-btn"
                  onClick={() => setMenuOpen(false)}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.2, delay: 0.06 + navLinks.length * 0.04 }
                  }
                >
                  <FiDownload aria-hidden="true" /> Download Resume
                </motion.a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
