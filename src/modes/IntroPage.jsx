// src/modes/IntroPage.jsx
// Intro (Boot) screen for the portfolio.
// - Purpose: Provide a quick, cinematic “system boot” experience before routing users to Terminal/Dashboard.
// - Non-goals: No backend calls; no external state; no analytics; no styling via CSS files (inline styles only).
//
// Notes for maintainers:
// - Keep UI/behavior unchanged unless there’s a specific product/design request.
// - This file intentionally uses inline styles for portability and quick iteration.
// - All timers are cleaned up to avoid memory leaks on unmount.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

/* ===========================
   CONFIG / CONSTANTS
   =========================== */

// Idle auto-continue timer. The intro page will route to Terminal after this interval.
const TEN_MINUTES = 10 * 60 * 1000

// Local asset path for the profile photo (served from public/).
const PHOTO_URL = '/gareshma.jpeg'

// External links shown as pills/buttons.
const LINKS = {
  linkedin: 'https://www.linkedin.com/in/gareshma/',
  github: 'https://github.com/gareshma',
  email: 'mailto:gareshma.nagalapatti@gmail.com',

  // Resume (hosted externally). Keeping it in LINKS makes it easy to swap without touching UI code.
  resume: 'https://drive.google.com/drive/folders/1c-cVU7aWTKF9EkEGRn7m9BuSp9wnF4Y1',
}

// Typing cadence for “boot lines”.
const TYPE_SPEED_MS = 18
const LINE_PAUSE_MS = 220

// Boot lines emulate an OS/module initialization sequence.
const BOOT_LINES = [
  'Loading core modules…',
  'Initializing UI shell…',
  'Mounting experience timeline…',
  'Indexing projects registry…',
  'Warming up AI workflows…',
  'Establishing secure session…',
  'Ready.',
]

// Value props shown after the boot sequence completes.
const PROMISES = [
  {
    label: 'Resilient systems',
    text: 'designed with thoughtful failure handling, clear visibility, and smooth recovery.',
  },
  {
    label: 'Maintainable code',
    text: 'modular structure, clean contracts, and sensible defaults that scale with the product.',
  },
  {
    label: 'Measurable impact',
    text: 'faster workflows, fewer incidents, and a better experience for users and teams.',
  },
]

// Header typing (post-boot).
const HEADER_TEXT = 'What you get when you hire me.'
const HEADER_TYPE_MS = 22

/* ===========================
   PRECOMPUTED HELPERS
   =========================== */

// Precompute character counts to render progress smoothly.
// We compute the total amount of characters that will be typed across all lines,
// and for each line we compute the prefix sum of characters from prior lines.
const LINE_LENGTHS = BOOT_LINES.map((l) => l.length)
const PREFIX_CHARS = (() => {
  const arr = [0]
  for (let i = 0; i < LINE_LENGTHS.length; i++) arr[i + 1] = arr[i] + LINE_LENGTHS[i]
  return arr
})()
const TOTAL_CHARS = PREFIX_CHARS[PREFIX_CHARS.length - 1]

/* ===========================
   HOOKS
   =========================== */

/**
 * useMediaQuery
 * - Small utility hook used to keep the intro layout responsive.
 * - Uses matchMedia and subscribes to changes.
 */
function useMediaQuery(query) {
  const getMatch = () => {
    if (typeof window === 'undefined') return false
    return window.matchMedia(query).matches
  }

  const [matches, setMatches] = useState(getMatch)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const mq = window.matchMedia(query)
    const onChange = () => setMatches(mq.matches)

    // Initialize state immediately on mount.
    onChange()

    // Cross-browser subscription support.
    if (mq.addEventListener) mq.addEventListener('change', onChange)
    else mq.addListener(onChange)

    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange)
      else mq.removeListener(onChange)
    }
  }, [query])

  return matches
}

/* ===========================
   ICONS (INLINE SVG)
   =========================== */

// Keeping icons inline avoids extra dependencies and ensures consistent styling.
function LinkedInIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.852 3.37-1.852 3.6 0 4.266 2.368 4.266 5.455v6.288zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zM6.813 20.452H3.861V9h2.952v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

function GitHubIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.73.5.75 5.62.75 12c0 5.1 3.29 9.42 7.86 10.95.58.11.79-.26.79-.57v-2.1c-3.2.71-3.87-1.4-3.87-1.4-.52-1.36-1.27-1.72-1.27-1.72-1.04-.74.08-.73.08-.73 1.15.08 1.75 1.21 1.75 1.21 1.02 1.78 2.67 1.27 3.32.97.1-.76.4-1.27.72-1.56-2.55-.3-5.23-1.31-5.23-5.84 0-1.29.45-2.35 1.19-3.18-.12-.3-.52-1.52.11-3.17 0 0 .97-.32 3.18 1.21.92-.26 1.9-.39 2.88-.4.98.01 1.96.14 2.88.4 2.2-1.53 3.17-1.21 3.17-1.21.64 1.65.24 2.87.12 3.17.74.83 1.19 1.89 1.19 3.18 0 4.54-2.69 5.53-5.25 5.83.41.37.78 1.1.78 2.22v3.29c0 .32.21.69.8.57 4.57-1.53 7.85-5.85 7.85-10.95C23.25 5.62 18.27.5 12 .5z" />
    </svg>
  )
}

function MailIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5L4 8V6l8 5 8-5v2z" />
    </svg>
  )
}

// Resume icon for the Resume link.
function ResumeIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm1 7V3.5L19.5 9H15zM8 13h8v2H8v-2zm0 4h8v2H8v-2zm0-8h5v2H8V9z" />
    </svg>
  )
}

/* ===========================
   UI PRIMITIVES
   =========================== */

/**
 * PromiseCard
 * Small card displaying a value proposition line.
 * Keeping styles inline ensures it looks the same regardless of global CSS.
 */
function PromiseCard({ label, text }) {
  return (
    <div
      style={{
        padding: '10px 12px',
        borderRadius: 12,
        background: 'rgba(15, 19, 26, 0.55)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 0 18px rgba(124,255,178,0.08)',
        position: 'relative',
      }}
    >
      {/* Accent bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 10,
          bottom: 10,
          width: 3,
          borderRadius: 999,
          background: 'rgba(124,255,178,0.75)',
        }}
      />
      <div style={{ color: '#cbd5e1', fontSize: 13, lineHeight: 1.55, paddingLeft: 10 }}>
        <span style={{ color: 'rgba(124,255,178,1)', fontWeight: 800 }}>{label} -</span>{' '}
        {text}
      </div>
    </div>
  )
}

/**
 * Pill
 * Compact tag/badge used for quick metadata (e.g., years of experience).
 */
function Pill({ children }) {
  return (
    <span
      style={{
        fontSize: 11,
        color: '#cbd5e1',
        padding: '6px 10px',
        borderRadius: 999,
        background: 'rgba(15, 19, 26, 0.55)',
        border: '1px solid rgba(255,255,255,0.06)',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

/**
 * IconLink
 * Standardized pill-style link button used for external profile links.
 * For mailto, we do not force a new tab.
 */
function IconLink({ href, label, Icon }) {
  return (
    <a
      href={href}
      target={href.startsWith('mailto:') ? undefined : '_blank'}
      rel={href.startsWith('mailto:') ? undefined : 'noreferrer'}
      aria-label={label}
      title={label}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 11,
        color: '#cbd5e1',
        padding: '6px 10px',
        borderRadius: 999,
        background: 'rgba(15, 19, 26, 0.55)',
        border: '1px solid rgba(255,255,255,0.06)',
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease',
      }}
      onMouseEnter={(e) => {
        // Hover effect via inline style mutation (keeps this file self-contained).
        e.currentTarget.style.transform = 'translateY(-1px)'
        e.currentTarget.style.boxShadow = '0 0 14px rgba(124,255,178,0.14)'
        e.currentTarget.style.borderColor = 'rgba(124,255,178,0.25)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
      }}
    >
      <span style={{ color: 'rgba(124,255,178,1)', display: 'inline-flex' }}>
        <Icon />
      </span>
      {label}
    </a>
  )
}

/* ===========================
   PAGE COMPONENT
   =========================== */

/**
 * IntroPage
 * - Shows a boot animation (typed lines + progress bar).
 * - Once “ready”, shows profile + value props + navigation CTAs.
 *
 * Props:
 * - onDone: function -> route to Terminal mode
 * - onDashboard: function -> route to Dashboard mode
 */
export default function IntroPage({ onDone, onDashboard }) {
  // Responsive layout flags
  const isNarrow = useMediaQuery('(max-width: 860px)')
  const isTiny = useMediaQuery('(max-width: 520px)')
  const isShort = useMediaQuery('(max-height: 760px)')

  // Boot state
  const [progress, setProgress] = useState(0)
  const [typedLines, setTypedLines] = useState([''])
  const [lineIdx, setLineIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [typingDone, setTypingDone] = useState(false)
  const [ready, setReady] = useState(false)

  // Header typing state (post-boot)
  const [headerTyped, setHeaderTyped] = useState('')
  const [headerDone, setHeaderDone] = useState(false)

  // Stores the idle timeout so we can clean it up on navigation/unmount.
  const timerRef = useRef(null)

  /**
   * goTerminal / goDash
   * - Clear idle timer first, then route.
   */
  const goTerminal = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    onDone?.()
  }

  const goDash = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    onDashboard?.()
  }

  /**
   * goDashToContact
   * - Routes to dashboard and sets the hash to #contact.
   * - The dashboard page should read the hash (or let the browser scroll to the anchor).
   */
  const goDashToContact = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (typeof window !== 'undefined') window.location.hash = '#contact'
    onDashboard?.()
  }

  /**
   * On mount:
   * - Disable body scroll to keep the intro self-contained.
   * - Start idle timer to auto-route after 10 minutes.
   */
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    timerRef.current = setTimeout(() => {
      goTerminal()
    }, TEN_MINUTES)

    return () => {
      // Restore previous overflow setting and clear timers to avoid leaks.
      document.body.style.overflow = prevOverflow
      if (timerRef.current) clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /**
   * Boot typing effect:
   * - Types characters one-by-one for the current line.
   * - Advances to next line after a pause.
   * - Updates progress based on total characters typed.
   */
  useEffect(() => {
    if (typingDone) return

    const fullLine = BOOT_LINES[lineIdx] || ''
    let t

    // Safety: avoid divide-by-zero in progress calculations.
    if (TOTAL_CHARS === 0) {
      setProgress(100)
      setTypingDone(true)
      return
    }

    // Type next character in the current line.
    if (charIdx < fullLine.length) {
      t = setTimeout(() => {
        setTypedLines((prev) => {
          const next = [...prev]
          const current = next[lineIdx] || ''
          next[lineIdx] = current + fullLine[charIdx]
          return next
        })

        // Compute progress as a function of total characters typed across all lines.
        const typedSoFar = PREFIX_CHARS[lineIdx] + (charIdx + 1)
        const pct = Math.min(99, Math.round((typedSoFar / TOTAL_CHARS) * 100))
        setProgress((prev) => (pct > prev ? pct : prev))

        setCharIdx((c) => c + 1)
      }, TYPE_SPEED_MS)
    } else {
      // Line complete: ensure progress is updated, then move to next line (or finish).
      const typedSoFar = PREFIX_CHARS[lineIdx] + fullLine.length
      const pct = Math.min(99, Math.round((typedSoFar / TOTAL_CHARS) * 100))
      setProgress((prev) => (pct > prev ? pct : prev))

      t = setTimeout(() => {
        if (lineIdx < BOOT_LINES.length - 1) {
          setLineIdx((i) => i + 1)
          setCharIdx(0)
          setTypedLines((prev) => [...prev, ''])
        } else {
          setTypingDone(true)
          setProgress(100)
        }
      }, LINE_PAUSE_MS)
    }

    return () => clearTimeout(t)
  }, [charIdx, lineIdx, typingDone])

  /**
   * After boot typing completes:
   * - Small delay before revealing the “ready” content for a smoother transition.
   */
  useEffect(() => {
    if (!typingDone) return
    const t = setTimeout(() => setReady(true), 250)
    return () => clearTimeout(t)
  }, [typingDone])

  /**
   * Header typing effect after "ready" state.
   * Uses setInterval for consistent cadence; cleared when complete/unmounted.
   */
  useEffect(() => {
    if (!ready || headerDone) return

    let i = 0
    const id = setInterval(() => {
      i += 1
      setHeaderTyped(HEADER_TEXT.slice(0, i))
      if (i >= HEADER_TEXT.length) {
        clearInterval(id)
        setHeaderDone(true)
      }
    }, HEADER_TYPE_MS)

    return () => clearInterval(id)
  }, [ready, headerDone])

  /**
   * Keyboard accessibility:
   * - Enter key routes to Terminal once the page is “ready”.
   */
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!ready) return
      if (e.key === 'Enter') goTerminal()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  // Cursor is only shown while the boot typing is running.
  const showCursor = !typingDone

  // Shared hover helpers for primary CTA buttons.
  const hoverIn = (e) => {
    e.currentTarget.style.transform = 'translateY(-1px)'
    e.currentTarget.style.boxShadow = '0 0 22px rgba(124,255,178,0.25)'
  }

  const hoverOut = (e) => {
    e.currentTarget.style.transform = 'translateY(0)'
    e.currentTarget.style.boxShadow = '0 0 18px rgba(124,255,178,0.18)'
  }

  // Primary CTA style used for “Open Terminal” and “Open Dashboard”.
  const primaryBtnStyle = {
    background: 'rgba(124,255,178,1)',
    color: '#0b0d10',
    border: 'none',
    padding: '10px 14px',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 700,
    boxShadow: '0 0 18px rgba(124,255,178,0.18)',
    transition: 'transform 120ms ease, box-shadow 120ms ease',
  }

  // Photo size is responsive based on smallest breakpoints.
  const photoSize = isTiny ? 96 : 120

  return (
    <div
      style={{
        // Use modern viewport units where supported; fallback to 100vh via minHeight.
        height: '100dvh',
        minHeight: '100vh',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        alignItems: isShort ? 'flex-start' : 'center',
        justifyContent: 'center',
        background: 'radial-gradient(1200px 600px at 50% 10%, #141a25, #0b0d10)',
        color: '#e5e7eb',
        fontFamily: 'ui-monospace, Menlo, monospace',
        padding: `calc(${isTiny ? 14 : 24}px + env(safe-area-inset-top, 0px)) ${isTiny ? 14 : 24}px ${
          isTiny ? 14 : 24
        }px`,
      }}
    >
      <div
        style={{
          width: 'min(920px, 100%)',
          borderRadius: 16,
          background: 'linear-gradient(180deg, #0f131a, #0b0d10)',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 18px 60px rgba(0,0,0,0.55)',
          padding: isTiny ? 18 : 28,
          marginTop: isShort ? 12 : 0,
          marginBottom: isShort ? 18 : 0,
        }}
      >
        {/* Boot header */}
        <div style={{ marginBottom: 14, opacity: 0.9 }}>
          <div style={{ fontSize: 18, marginTop: 6 }}>Initializing Gareshma&apos;s Portfolio…</div>
        </div>

        {/* Progress bar */}
        <div
          style={{
            height: 8,
            background: '#1f2430',
            borderRadius: 999,
            overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.04)',
          }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.14 }}
            style={{
              height: '100%',
              background: 'rgba(124,255,178,1)',
              boxShadow: '0 0 16px rgba(124,255,178,0.35)',
            }}
          />
        </div>

        {/* Progress text */}
        <div style={{ marginTop: 10, fontSize: 12, color: '#9aa4b2' }}>
          {progress}% {progress < 100 ? 'booting…' : 'ready'}
        </div>

        {/* Boot terminal window */}
        <div
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 12,
            background: 'rgba(15, 19, 26, 0.6)',
            border: '1px solid rgba(255,255,255,0.06)',
            color: '#cbd5e1',
            fontSize: 13,
            lineHeight: 1.5,
            minHeight: 132,
          }}
        >
          {typedLines.map((l, i) => (
            <div key={i} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              <span style={{ color: 'rgba(124,255,178,1)' }}>{'>'}</span>{' '}
              <span>{l}</span>
              {showCursor && i === lineIdx && (
                <motion.span
                  style={{
                    display: 'inline-block',
                    marginLeft: 2,
                    color: 'rgba(124,255,178,1)',
                  }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.9 }}
                >
                  ▍
                </motion.span>
              )}
            </div>
          ))}
        </div>

        {/* Post-boot content */}
        {ready && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: '1px solid rgba(255,255,255,0.08)',
              display: 'grid',
              gridTemplateColumns: isNarrow ? '1fr' : '140px 1fr',
              gap: isTiny ? 14 : 18,
              alignItems: 'start',
            }}
          >
            {/* Left column: photo, meta, and links */}
            <div style={{ width: isNarrow ? '100%' : photoSize }}>
              <div
                style={{
                  width: photoSize,
                  height: photoSize,
                  borderRadius: 18,
                  overflow: 'hidden',
                  border: '1px solid rgba(124,255,178,0.25)',
                  boxShadow: '0 0 22px rgba(124,255,178,0.12)',
                  background: '#0b0d10',
                  margin: isNarrow ? '0 auto' : undefined,
                }}
              >
                <img
                  src={PHOTO_URL}
                  alt="Gareshma Nagalapatti"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>

              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  justifyContent: isNarrow ? 'center' : 'flex-start',
                }}
              >
                <Pill>4+ YOE</Pill>
              </div>

              <div
                style={{
                  marginTop: 10,
                  display: 'grid',
                  gap: 8,
                  justifyContent: isNarrow ? 'center' : 'stretch',
                }}
              >
                <IconLink href={LINKS.linkedin} label="LinkedIn" Icon={LinkedInIcon} />
                <IconLink href={LINKS.github} label="GitHub" Icon={GitHubIcon} />
                <IconLink href={LINKS.resume} label="Resume" Icon={ResumeIcon} />

                {/* Email -> Dashboard contact anchor */}
                <button
                  type="button"
                  onClick={goDashToContact}
                  aria-label="Email"
                  title="Email"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 11,
                    color: '#cbd5e1',
                    padding: '6px 10px',
                    borderRadius: 999,
                    background: 'rgba(15, 19, 26, 0.55)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    textDecoration: 'none',
                    cursor: 'pointer',
                    transition: 'transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px)'
                    e.currentTarget.style.boxShadow = '0 0 14px rgba(124,255,178,0.14)'
                    e.currentTarget.style.borderColor = 'rgba(124,255,178,0.25)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                  }}
                >
                  <span style={{ color: 'rgba(124,255,178,1)', display: 'inline-flex' }}>
                    <MailIcon />
                  </span>
                  Email
                </button>
              </div>
            </div>

            {/* Right column: name, headline, value props, CTAs */}
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ fontSize: 18, fontWeight: 800 }}>Gareshma Nagalapatti</div>
                <div style={{ fontSize: 12, color: '#9aa4b2' }}>
                  Software Engineer • MSCS @ Santa Clara University
                </div>
              </div>

              <div
                style={{
                  marginTop: 10,
                  marginBottom: 6,
                  height: 1,
                  width: '100%',
                  background:
                    'linear-gradient(90deg, rgba(124,255,178,0.55), rgba(255,255,255,0.10), transparent)',
                }}
              />

              <div style={{ marginTop: 14, display: 'inline-block' }}>
                <div style={{ fontSize: 15, fontWeight: 900, color: '#e5e7eb' }}>
                  {headerTyped}
                  <motion.span
                    style={{ marginLeft: 6, color: 'rgba(124,255,178,1)' }}
                    animate={{ opacity: headerDone ? [0, 1, 0] : 1 }}
                    transition={headerDone ? { repeat: Infinity, duration: 0.9 } : {}}
                  >
                    ▍
                  </motion.span>
                </div>
              </div>

              <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
                {PROMISES.map((p) => (
                  <PromiseCard key={p.label} label={p.label} text={p.text} />
                ))}
              </div>

              <div style={{ marginTop: 12, fontSize: 12, color: '#9aa4b2' }}>
                Viewers: Choose Terminal for a guided walkthrough, or Dashboard for a quick overview.
              </div>

              <div
                style={{
                  marginTop: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: isTiny ? 'stretch' : 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    width: isTiny ? '100%' : undefined,
                  }}
                >
                  <button
                    onClick={goTerminal}
                    onMouseEnter={hoverIn}
                    onMouseLeave={hoverOut}
                    style={{ ...primaryBtnStyle, width: isTiny ? '100%' : undefined }}
                  >
                    Open Terminal
                  </button>
                </div>

                <button
                  onClick={goDash}
                  onMouseEnter={hoverIn}
                  onMouseLeave={hoverOut}
                  style={{ ...primaryBtnStyle, width: isTiny ? '100%' : undefined }}
                >
                  Open Dashboard
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Footer note */}
        <div style={{ marginTop: 18, fontSize: 11, color: '#64748b' }}>
          This page will auto-continue after 10 minutes if left idle.
        </div>
      </div>
    </div>
  )
}