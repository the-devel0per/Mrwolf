import React, { useState, useEffect, useCallback, memo, useRef } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useRouter } from "next/router";
import gsap from "gsap";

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
  { href: "/",    label: "Home",   id: "nav-home" },
  { href: "/work", label: "Works", id: "nav-works" },
  { href: "/info", label: "Info",  id: "nav-about" },
  {
    href: "https://drive.google.com/file/d/1X_tJFwPZENrybc325suhonCEmZPKcGWq/view",
    label: "Resume", external: true, id: "nav-resume",
  },
];

const Navbar = memo(({ setSelectedProject }) => {
  const [isScrolled,  setIsScrolled]  = useState(false);
  const [isMenuOpen,  setIsMenuOpen]  = useState(false);
  const [mounted,     setMounted]     = useState(false);
  const router    = useRouter();
  const navRef    = useRef(null);
  const linksRef  = useRef([]);
  const isHomePage = router.pathname === "/";

  // ── Initial entrance animation ─────────────────────────────────────────────
  useEffect(() => {
    if (!navRef.current) return;
    const nav   = navRef.current;
    const links = linksRef.current.filter(Boolean);

    // Start hidden
    gsap.set(nav,   { opacity: 0, y: isHomePage ? 20 : -20 });
    gsap.set(links, { opacity: 0, y: isHomePage ? 10 : -10 });

    // Fade in after loader exits (~1.6s)
    const tl = gsap.timeline({ delay: 1.6 });
    tl.to(nav,   { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
      .to(links, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06 }, '-=0.4');
  }, [mounted]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Route change — animate out then in ────────────────────────────────────
  useEffect(() => {
    const nav   = navRef.current;
    const links = linksRef.current.filter(Boolean);
    if (!nav) return;

    const onStart = () => {
      gsap.to(links, { opacity: 0, y: -6, duration: 0.25, ease: 'power2.in', stagger: 0.03 });
      gsap.to(nav,   { opacity: 0.4,      duration: 0.25, ease: 'power2.in' });
    };

    const onComplete = () => {
      gsap.to(nav,   { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', delay: 0.1 });
      gsap.to(links, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.05, delay: 0.2 });
    };

    router.events.on('routeChangeStart',    onStart);
    router.events.on('routeChangeComplete', onComplete);
    return () => {
      router.events.off('routeChangeStart',    onStart);
      router.events.off('routeChangeComplete', onComplete);
    };
  }, [router.events]);

  // ── Scroll detection ───────────────────────────────────────────────────────
  const handleScroll = useCallback(() => {
    if (!isBrowser) return;
    setIsScrolled(window.scrollY >= 90);
  }, []);

  useEffect(() => {
    setMounted(true);
    handleScroll();
    return () => setMounted(false);
  }, [handleScroll]);

  useEffect(() => {
    if (!isBrowser) return;
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // ── Mobile menu ────────────────────────────────────────────────────────────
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

  if (!mounted) {
    return <header className="fixed top-0 w-full h-[72px] bg-transparent" />;
  }

  const navbarStyles = {
    backgroundColor: isScrolled ? "rgba(0, 0, 0, 0.8)" : "transparent",
    color: "#7c9ca3",
  };

  return (
    <header
      ref={navRef}
      style={navbarStyles}
      className={`
        fixed ${isHomePage ? "bottom-[108px]" : "top-0"}
        w-full transition-all duration-300 ease-in-out
        flex justify-${isHomePage ? "center" : "between"} items-center
        lg:px-4 md:px-4 sm:px-2 px-2 z-[50]
        ${isScrolled ? "backdrop-blur-sm shadow-lg" : ""}
      `}
      role="banner"
    >
      {/* Logo — hidden on home */}
      {!isHomePage && (
        <div className="text-[12px] font-omiofont3 relative z-10">
          <Link href="/" onClick={closeMenu}>
            <span className="hover:text-sky-500 transition-colors" />
          </Link>
        </div>
      )}

      {/* Desktop nav */}
      <nav
        className={`${isHomePage ? "block" : "hidden md:block"}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <ul
          className={`flex justify-end items-center ${
            isHomePage
              ? "uppercase font-omiofont3 lg:text-[12px] md:text-[12px] sm:text-[12px] text-[12px] lg:tracking-[0.5em] md:tracking-[0.4em] sm:tracking-[0.3em] tracking-wide justify-center flex-wrap lg:gap-36 md:gap-24 sm:gap-12 gap-8"
              : "space-x-6 md:space-x-8 font-omiofont3 text-[12px] uppercase tracking-[0.5em] h-[72px]"
          }`}
        >
          {navLinks
            .filter((link) => !isHomePage || link.href !== "/")
            .map(({ href, label, external, id }, i) => (
              <li key={id} ref={(el) => (linksRef.current[i] = el)}>
                <NavLink
                  href={href}
                  external={external}
                  onClick={closeMenu}
                >
                  {label}
                </NavLink>
              </li>
            ))}
        </ul>
      </nav>

      {/* Mobile menu button */}
      {!isHomePage && (
        <button
          onClick={toggleMenu}
          className="md:hidden relative z-10 p-2 hover:bg-white/10 rounded-lg transition-colors"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen
            ? <X    className="h-6 w-6" aria-hidden="true" />
            : <Menu className="h-6 w-6" aria-hidden="true" />
          }
        </button>
      )}

      {/* Mobile nav overlay */}
      {!isHomePage && isMenuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-0 bg-black z-50 md:hidden animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <nav className="h-full flex items-center justify-center" role="navigation" aria-label="Mobile navigation">
            <ul className="space-y-8 text-center">
              {navLinks
                .filter((link) => !isHomePage || link.href !== "/")
                .map(({ href, label, external, id }) => (
                  <li key={id} className="text-xl uppercase tracking-wider">
                    <NavLink href={href} external={external} onClick={closeMenu} className="block py-2 px-4">
                      {label}
                    </NavLink>
                  </li>
                ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
});

Navbar.displayName = "Navbar";
export default Navbar;