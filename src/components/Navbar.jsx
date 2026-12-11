"use client";
import React, { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { img } from '../assets/assest'
import { NavLink, useLocation } from '@/lib/react-router-dom-compat'
import { usePageTransition } from './TransitionProvider'
import { useLenis } from 'lenis/react'
import dynamic from 'next/dynamic'

const DotLottieReact = dynamic(
  () => import('@lottiefiles/dotlottie-react').then((mod) => mod.DotLottieReact),
  { ssr: false, loading: () => <div style={{ width: 22, height: 22 }} /> }
)

const defaultNavLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/service', label: 'Services' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
]


const ACCENT = '#f97316'
const LAYER_COLORS = ['#f97316', '#95257b']
const syneBase = { fontFamily: "'Syne', sans-serif", fontWeight: 400 }

const glassStyle = {
  background: 'rgba(255, 255, 255, 0.15)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
}

const LottieIcon = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setMounted(true), { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    } else {
      const id = setTimeout(() => setMounted(true), 1200);
      return () => clearTimeout(id);
    }
  }, []);

  if (!mounted) return <div style={{ width: 22, height: 22 }} />;

  return (
    <DotLottieReact
      src="/lottie/nav-icon.lottie"
      autoplay
      loop
      style={{ width: 22, height: 22 }}
    />
  );
};


const Navbar = () => {
  const { navigateTo } = usePageTransition()
  const location = useLocation()
  const isHome = location.pathname === "/"
  const activeNavLinks = defaultNavLinks;

  const [menuOpen, setMenuOpen] = useState(false)
  const lenis = useLenis();

  const handleNavClick = useCallback((e, to) => {
    const hash = to.includes('#') ? to.substring(to.indexOf('#') + 1) : null;
    const isEnquiryPage = location.pathname === '/enquiry' || location.pathname === '/enquiry/';
    if (hash && isEnquiryPage) {
      e.preventDefault();
      const el = document.getElementById(hash);
      if (el) {
        if (lenis) {
          lenis.scrollTo(el);
        } else {
          el.scrollIntoView({ behavior: 'smooth' });
        }
        if (menuOpen) setMenuOpen(false);
        return;
      }
    }

    if (menuOpen) {
      e.preventDefault();
      setMenuOpen(false);
      setTimeout(() => navigateTo(to), 300);
    }
  }, [location.pathname, menuOpen, navigateTo, lenis]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    }
  }, [menuOpen]);

  return (
    <>
      <style>{`
        .navbar-syne, .navbar-syne * {
          font-family: var(--font-syne, 'Syne'), sans-serif !important;
        }
      `}</style>

      {/* ══ DESKTOP & TABLET (md+) ══ */}
      <div className="navbar-syne hidden md:flex fixed top-0 left-0 right-0 z-50 justify-center items-center w-full pointer-events-none px-3 sm:px-5 md:px-6 lg:px-17 xl:px-18">
        <nav
          className="pointer-events-auto relative flex flex-row items-center justify-between w-full max-w-335 lg:max-w-none"
          style={{
            paddingLeft: '22px',
            paddingRight: '22px',
            paddingTop: '10px',
            paddingBottom: '10px',
            marginTop: '10px',
            backgroundColor: 'rgba(255,255,255,0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: '50px',
            boxShadow: '0 4px 30px rgba(0,0,0,0.08)'
          }}
        >
          <div className="shrink-0 flex items-center">
            <Image
              src={img.myndpixel}
              alt="Mind Pixel Logo"
              width={112}
              height={32}
              priority
              className="w-24 sm:w-26 md:w-28 h-auto cursor-pointer"
              onClick={() => navigateTo('/')}
            />
          </div>
          <div className="flex-1 flex justify-center px-2 sm:px-4">
            <ul className="flex flex-row gap-3 sm:gap-4 md:gap-5 lg:gap-7 items-center m-0 p-0">
              {activeNavLinks.map(({ to, label }) => (
                <li key={to}>
                  <NavLink to={to} onClick={(e) => handleNavClick(e, to)}
                    className={({ isActive }) => isActive ? 'text-black text-xs sm:text-xs md:text-[13px] lg:text-sm font-semibold' : 'text-gray-600 hover:text-black transition-colors text-xs sm:text-xs md:text-[13px] lg:text-sm'}
                    style={syneBase}>{label}</NavLink>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            aria-label="Contact us"
            className="shrink-0 rounded-full p-2 cursor-pointer transition-transform hover:scale-105 border-0 bg-transparent"
            style={glassStyle}
            onClick={() => navigateTo('/contact')}
          >
            <LottieIcon />
          </button>
        </nav>
      </div>

      {/*  MOBILE (below md)  */}
      <div className="navbar-syne md:hidden">

        <div
          className="fixed top-0 left-0 right-0 flex items-center justify-between px-4 py-3"
          style={{
            zIndex: 60,
            backgroundColor: 'rgba(255,255,255,0.97)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(0,0,0,0.06)',
          }}
        >
          <Image
            src={img.myndpixel}
            alt="Mind Pixel Logo"
            width={100}
            height={28}
            priority
            className="h-7 w-auto cursor-pointer relative z-70"
            onClick={() => {
              if (menuOpen) setMenuOpen(false);
              navigateTo('/')
            }}
            draggable={false}
          />

          {/* Hamburger Toggle */}
          <button
            onClick={() => setMenuOpen(true)}
            type="button"
            aria-label="Open menu"
            className="relative z-60 p-2 text-gray-800 bg-transparent border-none outline-none focus:outline-none cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Sidebar Overlay */}
        <div
          className={`fixed inset-0 bg-black/40 z-65 transition-opacity duration-300 ${menuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setMenuOpen(false)}
        />

        {/* Sidebar Drawer (Right-to-Left) */}
        <aside
          className={`fixed top-0 right-0 bottom-0 w-full bg-white z-70 shadow-2xl transform transition-transform duration-300 ease-in-out ${menuOpen ? 'translate-x-0' : 'translate-x-full'
            } flex flex-col px-6 pb-6 overflow-y-auto`}
        >
          {/* Logo (left) + Close button (right) inside sidebar */}
          <div className="flex items-center justify-between pt-5 pb-4">
            <Image
              src={img.myndpixel}
              alt="Mind Pixel Logo"
              width={100}
              height={28}
              className="h-7 w-auto cursor-pointer"
              onClick={() => {
                setMenuOpen(false);
                navigateTo('/');
              }}
              draggable={false}
            />
            <button
              onClick={() => setMenuOpen(false)}
              type="button"
              aria-label="Close menu"
              className="p-2 -mr-2 text-gray-800 bg-transparent border-none outline-none focus:outline-none cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <ul className="flex flex-col gap-2 list-none p-0 m-0">
            {activeNavLinks.map((it) => (
              <li key={it.to} className="border-b border-gray-100 pb-2">
                <NavLink
                  to={it.to}
                  onClick={(e) => handleNavClick(e, it.to)}
                  className="block text-2xl font-bold text-gray-900 no-underline transition-colors hover:text-[#f97316] uppercase"
                  style={{ fontFamily: "'Syne', sans-serif", letterSpacing: '-1px' }}
                >
                  {it.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  )
}

export default Navbar