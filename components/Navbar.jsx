import React, { useState, useEffect, useCallback, memo } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useRouter } from "next/router";
import { motion, AnimatePresence } from "framer-motion";

const isBrowser = typeof window !== "undefined";

const NavLink = memo(({ href, external, children, onClick, className = "" }) => {
  if (!href) return null;
  const linkClassName = `hover:text-sky-500 transition-colors ${className}`.trim();
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={linkClassName} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} scroll={true} className={linkClassName} onClick={onClick}>
      {children}
    </Link>
  );
});
NavLink.displayName = "NavLink";

const navLinks = [
  { href: "/",     label: "Home",   id: "nav-home" },
  { href: "/work", label: "Works",  id: "nav-works" },
  { href: "/info", label: "Info",   id: "nav-about" },
  {
    href: "https://drive.google.com/file/d/1X_tJFwPZENrybc325suhonCEmZPKcGWq/view",
    label: "Resume", external: true, id: "nav-resume",
  },
];

// Framer Motion variants
const navVariants = {
  hidden:  { opacity: 0, y: -16 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.07, delayChildren: 0.5 },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2, ease: 'easeIn' } },
};

const navHomeVariants = {
  hidden:  { opacity: 0, y: 16 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.08, delayChildren: 0.5 },
  },
  exit: { opacity: 0, y: 10, transition: { duration: 0.2, ease: 'easeIn' } },
};

const itemVariants = {
  hidden:  { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

const Navbar = memo(() => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted,    setMounted]    = useState(false);
  const router     = useRouter();
  const isHomePage = router.pathname === "/";

  const handleScroll = useCallback(() => {
    if (!isBrowser) return;
    setIsScrolled(window.scrollY >= 90);
  }, []);

  useEffect(() => { setMounted(true); handleScroll(); return () => setMounted(false); }, [handleScroll]);

  useEffect(() => {
    if (!isBrowser) return;
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
    if (isBrowser) document.body.style.overflow = !isMenuOpen ? "hidden" : "";
  }, [isMenuOpen]);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    if (isBrowser) document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    if (!isBrowser || !isMenuOpen) return;
    const handleEscape = (e) => { if (e.key === "Escape") closeMenu(); };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isMenuOpen, closeMenu]);

  if (!mounted) return <header className="fixed top-0 w-full h-[72px] bg-transparent" />;

  const navbarStyles = {
    backgroundColor: isScrolled ? "rgba(0, 0, 0, 0.8)" : "transparent",
    color: "#7c9ca3",
  };

  return (
    <AnimatePresence mode="wait">
      {isHomePage ? (
        // ── HOME — centered at bottom ────────────────────────────────────────
        <motion.header
          key="nav-home"
          style={navbarStyles}
          className={`fixed bottom-[108px] w-full flex justify-center items-center z-[50] transition-all duration-300 ${isScrolled ? "backdrop-blur-sm shadow-lg" : ""}`}
          role="banner"
          variants={navHomeVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <nav role="navigation" aria-label="Main navigation">
            <ul className="flex items-center uppercase font-omiofont3 text-[12px] lg:tracking-[0.5em] md:tracking-[0.4em] sm:tracking-[0.3em] tracking-wide justify-center flex-wrap lg:gap-36 md:gap-24 sm:gap-12 gap-8">
              {navLinks
                .filter((link) => link.href !== "/")
                .map(({ href, label, external, id }) => (
                  <motion.li key={id} variants={itemVariants}>
                    <NavLink href={href} external={external} onClick={closeMenu}>
                      {label}
                    </NavLink>
                  </motion.li>
                ))}
            </ul>
          </nav>
        </motion.header>
      ) : (
        // ── OTHER PAGES — logo left, links right ─────────────────────────────
        <motion.header
          key="nav-other"
          style={navbarStyles}
          className={`fixed top-0 w-full z-[50] transition-all duration-300 ${isScrolled ? "backdrop-blur-sm shadow-lg" : ""}`}
          role="banner"
          variants={navVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <div className="flex justify-end items-center w-full h-[72px] lg:px-6 md:px-4 px-3">
            {/* All links in one row — centered, same gap as home page */}
            <nav className="hidden md:block" role="navigation" aria-label="Main navigation">
              <ul className="flex items-center font-omiofont3 text-[12px] uppercase tracking-[0.5em] lg:gap-16 md:gap-10 gap-8">
                {/* Home first */}
                <motion.li variants={itemVariants}>
                  <Link href="/" onClick={closeMenu} className="hover:text-sky-500 transition-colors">
                    Home
                  </Link>
                </motion.li>
                {navLinks
                  .filter((link) => link.href !== "/")
                  .map(({ href, label, external, id }) => (
                    <motion.li key={id} variants={itemVariants}>
                      <NavLink href={href} external={external} onClick={closeMenu}>
                        {label}
                      </NavLink>
                    </motion.li>
                  ))}
              </ul>
            </nav>

            {/* Mobile hamburger */}
            <motion.button
              variants={itemVariants}
              onClick={toggleMenu}
              className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen
                ? <X    className="h-6 w-6" aria-hidden="true" />
                : <Menu className="h-6 w-6" aria-hidden="true" />
              }
            </motion.button>
          </div>
        </motion.header>
      )}

      {/* Mobile overlay */}
      {!isHomePage && isMenuOpen && (
        <motion.div
          key="mobile-menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 bg-black z-[100] md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <button
            onClick={closeMenu}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg"
            aria-label="Close menu"
          >
            <X className="h-6 w-6" style={{ color: '#7c9ca3' }} />
          </button>
          <nav className="h-full flex items-center justify-center">
            <ul className="space-y-8 text-center">
              {navLinks
                .filter((link) => link.href !== "/")
                .map(({ href, label, external, id }, i) => (
                  <motion.li
                    key={id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07, duration: 0.4, ease: [0.22,1,0.36,1] }}
                    className="text-xl uppercase tracking-wider"
                  >
                    <NavLink href={href} external={external} onClick={closeMenu} className="block py-2 px-4">
                      {label}
                    </NavLink>
                  </motion.li>
                ))}
            </ul>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

Navbar.displayName = "Navbar";
export default Navbar;