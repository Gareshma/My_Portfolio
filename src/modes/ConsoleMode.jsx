// src/modes/ConsoleMode.jsx
import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'

/* ================= CONSTANTS ================= */

/**
 * Terminal prompt string shown to the viewer.
 */
const PROMPT = "C:\\Recruiters\\Viewing\\Gareshma's-Portfolio>"

const TERMINAL_FONT = {
  fontFamily: 'ui-monospace, Menlo, monospace',
  fontSize: 14,
  lineHeight: '1.45',
}

const COLORS = {
  green: 'rgba(124, 255, 178, 1)',
  gray: '#9aa4b2',
  text: '#e5e7eb',
  red: 'rgba(255, 122, 122, 1)',
  divider: '#2f3747',
  impact: '#9ae6b4',
}

const CONTACT = {
  phone: '(669) 340-8644',
  email: 'gareshma.nagalapatti@gmail.com',
}

/**
 * Resume download URL
 * Use Google Drive "direct download" format:
 * https://drive.google.com/uc?export=download&id=YOUR_FILE_ID
 *
 * Industry note:
 * - Keeping the PDF outside the code repo is fine.
 * - Updating the file on Drive keeps your portfolio resume link always current.
 */
const RESUME_URL = 'https://drive.google.com/drive/folders/1c-cVU7aWTKF9EkEGRn7m9BuSp9wnF4Y1'

/* button typing speed */
const TYPE_SPEED_MS = 65

const NAV_BTN_STYLE = {
  appearance: 'none',
  border: '1px solid rgba(255,255,255,0.14)',
  background: 'rgba(255,255,255,0.06)',
  color: 'rgba(229,231,235,0.92)',
  padding: '8px 10px',
  borderRadius: 10,
  fontSize: 12,
  fontWeight: 800,
  cursor: 'pointer',
  letterSpacing: 0.2,
  backdropFilter: 'blur(8px)',
}

const NAV_BTN_STYLE_PRIMARY = {
  ...NAV_BTN_STYLE,
  border: '1px solid rgba(124,255,178,0.30)',
  boxShadow: '0 10px 30px rgba(0,0,0,0.22)',
}

const HINT_TEXT = 'view experience | view projects | view skills | view contact'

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

    onChange()

    if (mq.addEventListener) mq.addEventListener('change', onChange)
    else mq.addListener(onChange)

    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange)
      else mq.removeListener(onChange)
    }
  }, [query])

  return matches
}

/* ================= EXPERIENCE DATA ================= */

const EXPERIENCE = [
  {
    role: 'Software Development Engineer Intern',
    company: 'Frugal Innovation Hub',
    location: 'Santa Clara, CA',
    duration: 'Apr 2025 – Present',
    blocks: [
      {
        title: 'PLATFORM & UX',
        points: [
          {
            action:
              'Improved usability and scalability of an educational platform serving multilingual student populations.',
          },
        ],
      },
      {
        title: 'KEY CONTRIBUTIONS',
        points: [
          {
            action: 'Built a real-time English/Spanish math quiz system',
            impact: 'Increased engagement among Spanish-speaking students by 20%.',
          },
          {
            action:
              'Refactored a tightly coupled legacy codebase into a modular, reusable architecture',
            impact: 'Reduced technical debt and improved long-term maintainability.',
          },
          {
            action: 'Implemented CI/CD pipelines using GitHub Actions',
            impact: '70% faster release cycles and 15% fewer production rollbacks.',
          },
        ],
      },
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Mphasis',
    location: 'Chennai, India',
    duration: 'May 2023 – Aug 2024',
    blocks: [
      {
        title: 'ENTERPRISE SYSTEMS',
        points: [
          {
            action:
              'Built and maintained backend systems supporting payroll and HR operations where reliability was business-critical.',
          },
        ],
      },
      {
        title: 'IMPACT',
        points: [
          {
            action: 'Developed real-time HR integrations using Java, Spring Boot, and REST APIs',
            impact: 'Synchronized data for over 140,000 employees across systems.',
          },
          {
            action: 'Designed automated error-handling and recovery workflows',
            impact: 'Reduced operational effort by 90%.',
          },
        ],
      },
    ],
  },
  {
    role: 'Software Engineer',
    company: 'MultiTech EDA Systems',
    location: 'Bangalore, India',
    duration: 'Feb 2023 – Apr 2023',
    blocks: [
      {
        title: 'DATA INTEGRATION & ACCURACY',
        points: [
          {
            action:
              'Worked on payroll and cloud data synchronization pipelines between PeopleSoft and Oracle Cloud.',
          },
        ],
      },
      {
        title: 'IMPACT',
        points: [
          {
            action: 'Introduced idempotent retries and validation checks into data pipelines',
            impact: 'Improved payroll data accuracy to 92% and reduced reconciliation issues.',
          },
          {
            action: 'Designed modular microservices and normalized data models',
            impact: 'Maintained API performance and stability as new integrations were added.',
          },
        ],
      },
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Aspire Systems',
    location: 'Chennai, India',
    duration: 'Jun 2018 – Oct 2019',
    blocks: [
      {
        title: 'FULL-STACK DEVELOPMENT',
        points: [
          {
            action:
              'Built internal enterprise applications with a focus on usability and integration with Microsoft ecosystems.',
          },
        ],
      },
      {
        title: 'KEY PROJECTS',
        points: [
          {
            action: 'Developed an internal email client web application using .NET and Angular',
            impact: 'Enabled seamless integration with Office 365 APIs.',
          },
          {
            action: 'Built a facial recognition prototype using OpenCV',
            impact: 'Achieved 98% face-match accuracy in controlled environments.',
          },
        ],
      },
    ],
  },
]

/* ================= RENDERERS ================= */

const renderExperience = () => {
  const lines = [{ text: ' ' }, { text: ' EXPERIENCE', color: COLORS.red }, { text: '' }]

  EXPERIENCE.forEach((exp, idx) => {
    lines.push(
      { text: `  ▶ ${exp.role} - ${exp.company}`, color: COLORS.green },
      { text: `    ${exp.location} | ${exp.duration}`, color: COLORS.gray },
      { text: ' ' }
    )

    exp.blocks.forEach((block) => {
      lines.push({ text: `   ▸ ${block.title}`, color: COLORS.gray })
      block.points.forEach((pt) => {
        lines.push({ text: `     - ${pt.action}`, color: COLORS.text })
        if (pt.impact) lines.push({ text: `       → ${pt.impact}`, color: COLORS.impact })
      })
      lines.push({ text: '' })
    })

    if (idx !== EXPERIENCE.length - 1) {
      lines.push(
        {
          text: '     ──────────────────────────────────────────────────────────────────────────────────────────',
          color: COLORS.divider,
        },
        { text: ' ' }
      )
    }
  })

  return lines
}

/* ================= PROJECTS ================= */

const PROJECTS = [
  {
    name: 'Interactive Audio Indexing and Navigation Tool',
    meta: 'Research Project | Aug 2017 – Jun 2018 | Chennai, India',
    blocks: [
      {
        title: 'PROBLEM',
        points: [
          {
            action:
              'Learners spend significant time manually scrubbing through long lecture recordings to find specific concepts.',
          },
        ],
      },
      {
        title: 'APPROACH',
        points: [
          {
            action:
              'Designed an ASR-driven system to convert audio into searchable transcripts with precise timestamps.',
          },
          {
            action:
              'Built a modular Python pipeline for audio preprocessing, transcription, and keyword extraction.',
          },
        ],
      },
      {
        title: 'IMPACT',
        points: [
          {
            action: 'Enabled fast retrieval of lecture content through timestamp-based navigation',
            impact: 'Improved video discoverability and navigation efficiency by 40%.',
          },
          {
            action: 'Optimized end-to-end audio processing workflow',
            impact: 'Reduced overall processing time by 35%.',
          },
        ],
      },
    ],
  },
  {
    name: 'AI Career Coach',
    meta: 'Oct 2025 | GitHub',
    link: 'https://github.com/SCU-2025-Oct/coach',
    blocks: [
      {
        title: 'PROBLEM',
        points: [
          {
            action:
              'Job seekers struggle to identify skill gaps and align resumes with real job requirements.',
          },
        ],
      },
      {
        title: 'SOLUTION',
        points: [
          {
            action:
              'Built an agentic AI career assistant using NVIDIA Nemotron (via NIM) to analyze resumes and recommend jobs.',
          },
          {
            action:
              'Designed an agentic reasoning workflow combining resume parsing, contextual feedback, and job-matching intelligence.',
          },
        ],
      },
      {
        title: 'IMPACT',
        points: [
          {
            action: 'Generated personalized resume feedback and interview preparation guidance',
            impact: 'Provided real-time, role-specific career insights for job seekers.',
          },
          {
            action: 'Developed a FastAPI backend with a minimal chat-based web interface',
            impact: 'Made advanced AI-powered career coaching accessible to non-technical users.',
          },
        ],
      },
    ],
  },
  {
    name: 'SCU Campus Navigator',
    meta: 'Oct 2025 | GitHub',
    link: 'https://github.com/SCU-2025-Oct/NVIDIA',
    blocks: [
      {
        title: 'PROBLEM',
        points: [
          {
            action:
              'Students face difficulty locating accurate, up-to-date campus resources scattered across multiple platforms.',
          },
        ],
      },
      {
        title: 'SOLUTION',
        points: [
          {
            action:
              'Built an AI chatbot using Retrieval-Augmented Generation (RAG) to combine local campus data with live web information.',
          },
          {
            action:
              'Integrated NVIDIA Nemotron with LangChain and LangGraph to orchestrate multi-step reasoning.',
          },
        ],
      },
      {
        title: 'IMPACT',
        points: [
          {
            action: 'Implemented semantic search using FAISS and NVIDIA NeMo embeddings',
            impact: 'Enabled fast and accurate retrieval of campus-related information.',
          },
          {
            action: 'Integrated Google Custom Search API, BeautifulSoup, and httpx',
            impact: 'Fetched verified, real-time data from official SCU websites.',
          },
        ],
      },
    ],
  },
  {
    name: 'URL Shortener and Organizer',
    meta: 'Aug 2025 | GitHub',
    link: 'https://github.com/Gareshma/URL',
    blocks: [
      {
        title: 'PROBLEM',
        points: [
          {
            action:
              'Managing and retrieving frequently used links becomes inefficient without structured organization.',
          },
        ],
      },
      {
        title: 'SOLUTION',
        points: [{ action: 'Built a Flask-based URL shortener supporting custom aliases and tagging.' }],
      },
      {
        title: 'IMPACT',
        points: [
          {
            action: 'Enabled fast and reliable link sharing with improved organization',
            impact: 'Enhanced usability for end users.',
          },
          {
            action:
              'Containerized the application and deployed to Azure App Service with GitHub Actions CI/CD',
            impact: 'Ensured consistent, automated build-test-deploy workflows.',
          },
        ],
      },
    ],
  },
  {
    name: 'Fake Job Posting Detection System',
    meta: 'May 2025 | GitHub',
    link: 'https://github.com/Gareshma/fake_job_posting',
    blocks: [
      {
        title: 'PROBLEM',
        points: [
          { action: 'Fraudulent job postings expose candidates to identity theft and financial scams.' },
        ],
      },
      {
        title: 'SOLUTION',
        points: [
          {
            action:
              'Developed a scalable ML system to classify job postings as real or fake using semantic analysis.',
          },
        ],
      },
      {
        title: 'IMPACT',
        points: [
          {
            action: 'Trained XGBoost models with GloVe embeddings',
            impact: 'Achieved 97.5% accuracy and a 0.845 F1-score.',
          },
          {
            action: 'Applied One-Class SVM for anomaly detection',
            impact: 'Flagged suspicious listings and improved platform safety.',
          },
        ],
      },
    ],
  },
]

const renderProjects = () => {
  const lines = [{ text: ' ' }, { text: ' PROJECTS', color: COLORS.red }, { text: '' }]

  PROJECTS.forEach((proj, idx) => {
    lines.push({ text: ` ▶ ${proj.name}`, color: COLORS.green })

    if (proj.link && typeof proj.meta === 'string' && proj.meta.includes('GitHub')) {
      const [before, ...rest] = proj.meta.split('GitHub')
      const after = rest.join('GitHub')
      lines.push({
        color: COLORS.gray,
        parts: [
          { text: `   ${before}` },
          { text: 'GitHub', href: proj.link, underline: true },
          { text: after },
        ],
      })
    } else {
      lines.push({ text: `   ${proj.meta}`, color: COLORS.gray })
    }

    lines.push({ text: ' ' })

    proj.blocks.forEach((block) => {
      lines.push({ text: `   ▸ ${block.title}`, color: COLORS.gray })
      block.points.forEach((pt) => {
        lines.push({ text: `     - ${pt.action}`, color: COLORS.text })
        if (pt.impact) lines.push({ text: `       → ${pt.impact}`, color: COLORS.impact })
      })
      lines.push({ text: '' })
    })

    if (idx !== PROJECTS.length - 1) {
      lines.push(
        {
          text: '     ──────────────────────────────────────────────────────────────────────────────────────────',
          color: COLORS.divider,
        },
        { text: ' ' }
      )
    }
  })

  return lines
}

const renderSkills = () => {
  const lines = [{ text: ' ' }, { text: ' SKILLS', color: COLORS.red }, { text: '' }]

  const sections = [
    ['Languages', 'Java, Python, SQL, JavaScript, C/C++, PHP, .NET, PeopleCode'],
    ['Backend', 'Spring Boot, JPA/Hibernate, REST APIs, Microservices, Flask, Django, Angular'],
    ['AI / ML', 'LangChain, LangGraph, OpenAI API, FAISS, XGBoost, One-Class SVM, GloVe'],
    ['Cloud / DevOps', 'Azure App Service, Docker, GitHub Actions, CI/CD, Linux'],
    ['Tools', 'Git, GitHub, Postman, Swagger, DBeaver, ServiceNow, VS Code, Oracle SQL Dev'],
    ['Other', 'Cursor, Claude, GitHub Copilot, Cline, OpenAI MCP, Agentic AI, Flutter, Firebase'],
  ]

  sections.forEach(([title, items]) => {
    lines.push(
      { text: `  ▶ ${title}`, color: COLORS.green },
      { text: `      ${items}`, color: COLORS.text },
      { text: '' }
    )
  })

  return lines
}

const renderContact = () => {
  const lines = [{ text: ' ' }, { text: ' CONTACT', color: COLORS.red }, { text: '' }]

  lines.push(
    { text: `  ▶ Phone`, color: COLORS.green },
    { text: `      ${CONTACT.phone}`, color: COLORS.text },
    { text: '' },
    { text: `  ▶ Email`, color: COLORS.green },
    { text: `      ${CONTACT.email}`, color: COLORS.text },
    { text: ' ' }
  )

  return lines
}

/**
 * Resume renderer.
 * Shows a clickable link as a fallback in case a browser blocks programmatic popups.
 */
const renderResume = () => {
  const lines = [{ text: ' ' }, { text: ' RESUME', color: COLORS.red }, { text: '' }]

  lines.push(
    { text: `  ▶ Download`, color: COLORS.green },
    {
      color: COLORS.gray,
      parts: [{ text: '      ' }, { text: 'Resume', href: RESUME_URL, underline: true }],
    },
    { text: ' ' }
  )

  return lines
}

/* ================= COMPONENT ================= */

export default function ConsoleMode({ onOpenDashboard, onHome }) {
  const isNarrow = useMediaQuery('(max-width: 900px)')
  const isTiny = useMediaQuery('(max-width: 520px)')

  const [history, setHistory] = useState([])
  const [command, setCommand] = useState('')

  const terminalScrollRef = useRef(null)
  const inputRef = useRef(null)

  // typing cancellation token
  const typeTokenRef = useRef(0)

  // scroll animation cancellation token
  const scrollTokenRef = useRef(0)

  // fades
  const [fade, setFade] = useState({ top: false, bottom: false })

  // scroll feel (scanline sheen + breathing fades)
  const [scrollDir, setScrollDir] = useState('down')
  const [scrollSpeed, setScrollSpeed] = useState(0)
  const [isScrolling, setIsScrolling] = useState(false)

  const lastScrollTopRef = useRef(0)
  const lastScrollTsRef = useRef(0)
  const speedRef = useRef(0)
  const scrollStopTimerRef = useRef(null)

  // run: down -> up after each new command render
  const runScrollSequenceOnNextRenderRef = useRef(false)

  /**
   * Tracks whether we already opened the resume tab from a direct click.
   * Industry note:
   * - Many browsers block window.open if it happens after an async delay.
   * - We open the tab immediately on button click (synchronously), then run the typing animation.
   */
  const resumePreopenedRef = useRef(false)

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

  // Handlers inside component (so props exist)
  const goHome = () => {
    if (typeof onHome === 'function') onHome()
  }

  const openDashboard = () => {
    if (typeof onOpenDashboard === 'function') onOpenDashboard()
  }

  /**
   * Opens the resume in a new tab without navigating away from the portfolio.
   * Returns true if the browser allowed opening a new tab.
   */
  const openResumeInNewTab = () => {
    if (typeof window === 'undefined') return false
    const w = window.open(RESUME_URL, '_blank', 'noopener,noreferrer')
    return Boolean(w)
  }

  /* ---------- LOCK PAGE SCROLL ---------- */
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    return () => {
      if (scrollStopTimerRef.current) clearTimeout(scrollStopTimerRef.current)
    }
  }, [])

  /* ---------- SCROLL STATE + EFFECTS ---------- */
  const computeScrollState = () => {
    const el = terminalScrollRef.current
    if (!el) return

    const threshold = 8
    const canScroll = el.scrollHeight > el.clientHeight + 1
    const atTop = el.scrollTop <= threshold
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - threshold

    setFade({
      top: canScroll && !atTop,
      bottom: canScroll && !atBottom,
    })

    const now = performance.now()
    const prevTop = lastScrollTopRef.current
    const prevTs = lastScrollTsRef.current || now

    const delta = el.scrollTop - prevTop
    const dt = Math.max(16, now - prevTs)
    const v = Math.abs(delta) / dt

    if (Math.abs(delta) > 0.5) setScrollDir(delta > 0 ? 'down' : 'up')

    const smoothed = speedRef.current * 0.85 + v * 0.15
    speedRef.current = smoothed
    setScrollSpeed(smoothed)

    lastScrollTopRef.current = el.scrollTop
    lastScrollTsRef.current = now

    setIsScrolling(true)
    if (scrollStopTimerRef.current) clearTimeout(scrollStopTimerRef.current)
    scrollStopTimerRef.current = setTimeout(() => setIsScrolling(false), 120)
  }

  /* ---------- MANUAL SMOOTH SCROLL (down -> up) ---------- */
  const smoothScrollTo = (el, targetTop, durationMs, token) => {
    const maxTop = Math.max(0, el.scrollHeight - el.clientHeight)
    const clampedTarget = Math.min(maxTop, Math.max(0, targetTop))

    const startTop = el.scrollTop
    const delta = clampedTarget - startTop

    if (Math.abs(delta) < 1) {
      el.scrollTop = clampedTarget
      computeScrollState()
      return Promise.resolve()
    }

    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
    const startTime = performance.now()

    return new Promise((resolve) => {
      const tick = (now) => {
        if (scrollTokenRef.current !== token) return

        const elapsed = now - startTime
        const t = Math.min(1, elapsed / durationMs)
        const eased = easeInOut(t)

        el.scrollTop = startTop + delta * eased
        computeScrollState()

        if (t < 1) requestAnimationFrame(tick)
        else resolve()
      }
      requestAnimationFrame(tick)
    })
  }

  const runScrollSequence = async () => {
    const el = terminalScrollRef.current
    if (!el) return

    scrollTokenRef.current += 1
    const token = scrollTokenRef.current

    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    if (scrollTokenRef.current !== token) return

    const maxTop = Math.max(0, el.scrollHeight - el.clientHeight)

    await smoothScrollTo(el, maxTop, 520, token)
    if (scrollTokenRef.current !== token) return

    await sleep(140)
    if (scrollTokenRef.current !== token) return

    await smoothScrollTo(el, 0, 720, token)
  }

  useEffect(() => {
    computeScrollState()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    requestAnimationFrame(() => computeScrollState())

    if (runScrollSequenceOnNextRenderRef.current) {
      runScrollSequenceOnNextRenderRef.current = false
      runScrollSequence()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history])

  /* ---------- COMMAND EXEC (CLEARS HISTORY) ---------- */
  const executeCommand = (cmd) => {
    if (!cmd) return

    const normalized = cmd.trim().toLowerCase()
    let output = []

    if (normalized === 'view experience') output = renderExperience()
    else if (normalized === 'view projects') output = renderProjects()
    else if (normalized === 'view skills') output = renderSkills()
    else if (normalized === 'view contact') output = renderContact()
    else if (normalized === 'download resume' || normalized === 'view resume' || normalized === 'resume') {
      output = renderResume()

      // If the resume tab was not already opened from a direct click, attempt now.
      // Note: opening here can be blocked if triggered after async typing.
      if (!resumePreopenedRef.current) {
        openResumeInNewTab()
      }

      // Always reset after handling.
      resumePreopenedRef.current = false
    } else output = [{ text: 'Unknown command.', color: COLORS.gray }]

    runScrollSequenceOnNextRenderRef.current = true

    setHistory([{ text: `${PROMPT} ${cmd}`, color: COLORS.green }, { text: '' }, ...output, { text: ' ' }])
    setCommand('')
  }

  /* ---------- BUTTON: TYPE COMMAND THEN EXECUTE ---------- */
  const typeAndExecute = async (cmd) => {
    if (!cmd) return

    // Industry standard: if you want a guaranteed new tab, open it synchronously
    // in the click call stack (before any awaits), otherwise popup blockers may block it.
    const normalized = cmd.trim().toLowerCase()
    const isResumeCmd = normalized === 'download resume' || normalized === 'view resume' || normalized === 'resume'
    if (isResumeCmd) {
      resumePreopenedRef.current = openResumeInNewTab()
    }

    typeTokenRef.current += 1
    const token = typeTokenRef.current

    if (inputRef.current) inputRef.current.focus()
    setCommand('')

    for (let i = 1; i <= cmd.length; i++) {
      if (typeTokenRef.current !== token) return
      setCommand(cmd.slice(0, i))
      // eslint-disable-next-line no-await-in-loop
      await sleep(TYPE_SPEED_MS)
    }

    if (typeTokenRef.current !== token) return
    executeCommand(cmd)
  }

  // sheen strength (subtle)
  const sheenOpacity = isScrolling ? Math.min(0.14, scrollSpeed * 0.85) : 0
  const sheenTravel = isScrolling ? (scrollDir === 'down' ? 10 : -10) : 0

  const navBtnStyle = isTiny ? { ...NAV_BTN_STYLE, padding: '7px 9px', fontSize: 11 } : NAV_BTN_STYLE
  const navBtnStylePrimary = isTiny
    ? { ...NAV_BTN_STYLE_PRIMARY, padding: '7px 9px', fontSize: 11 }
    : NAV_BTN_STYLE_PRIMARY

  return (
    <div
      style={{
        height: '100dvh',
        minHeight: '100vh',
        overflow: 'hidden',
        display: 'flex',
        justifyContent: 'center',
        paddingTop: isTiny ? 18 : isNarrow ? 48 : 80,
        paddingLeft: isTiny ? 10 : 0,
        paddingRight: isTiny ? 10 : 0,
      }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{
          width: isTiny ? '100%' : '90%',
          maxWidth: 950,
          height: isTiny ? '88dvh' : '85vh',
          background: 'linear-gradient(180deg, #0f131a, #0b0d10)',
          borderRadius: 14,
          padding: isTiny ? 18 : isNarrow ? 24 : 32,
          paddingBottom: isTiny ? 120 : 96,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          ...TERMINAL_FONT,
        }}
      >
        {/* RIGHT CORNER NAV BUTTONS */}
        <div
          style={{
            position: 'absolute',
            top: isTiny ? 12 : 18,
            right: isTiny ? 12 : 18,
            display: 'flex',
            gap: isTiny ? 8 : 10,
            alignItems: 'center',
            zIndex: 5,
            flexWrap: 'wrap',
          }}
        >
          <button type="button" style={navBtnStylePrimary} onClick={openDashboard}>
            Open Dashboard
          </button>

          <button type="button" style={navBtnStyle} onClick={goHome}>
            Home
          </button>
        </div>

        <style>{`
          .terminal-scroll::-webkit-scrollbar { width: 10px; }
          .terminal-scroll::-webkit-scrollbar-track { background: transparent; }
          .terminal-scroll::-webkit-scrollbar-thumb {
            background: rgba(154, 164, 178, 0.25);
            border-radius: 999px;
            border: 2px solid rgba(0,0,0,0);
            background-clip: padding-box;
          }
          .terminal-scroll::-webkit-scrollbar-thumb:hover {
            background: rgba(154, 164, 178, 0.42);
            border: 2px solid rgba(0,0,0,0);
            background-clip: padding-box;
          }
          .terminal-scroll {
            scrollbar-color: rgba(154,164,178,0.35) transparent;
            scrollbar-width: thin;
          }
        `}</style>

        {/* HEADER (replaces dotted/dashed lines) */}
        <div
          style={{
            marginBottom: 14,
            padding: '10px 14px',
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.10)',
            background: 'rgba(255,255,255,0.03)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: COLORS.green,
              boxShadow: '0 0 14px rgba(124,255,178,0.35)',
              flex: '0 0 auto',
            }}
          />
          <span style={{ color: 'rgba(229,231,235,0.92)' }}>
            Interactive session started - Click or type the commands to know more about ME!
          </span>
        </div>

        {/* TERMINAL SCROLL AREA (single scrollbar only) */}
        <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
          <div
            ref={terminalScrollRef}
            onScroll={computeScrollState}
            className="terminal-scroll"
            style={{
              height: '100%',
              overflowY: 'auto',
              overflowX: 'hidden',
              paddingRight: isTiny ? 4 : 8,
            }}
          >
            {history.map((line, i) => (
              <pre
                key={i}
                style={{
                  margin: 0,
                  color: line.color || COLORS.text,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'anywhere',
                  paddingLeft: 24,
                  textIndent: -24,
                }}
              >
                {line.parts ? (
                  line.parts.map((p, idx) =>
                    p.href ? (
                      <a
                        key={`${i}-p-${idx}`}
                        href={p.href}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          color: 'inherit',
                          textDecoration: p.underline ? 'underline' : 'none',
                        }}
                      >
                        {p.text}
                      </a>
                    ) : (
                      <span key={`${i}-p-${idx}`}>{p.text}</span>
                    )
                  )
                ) : (
                  line.text
                )}
              </pre>
            ))}

            {/* INPUT ROW */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflowWrap: 'anywhere',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ color: COLORS.green }}>{PROMPT}</span>

              <input
                ref={inputRef}
                value={command}
                onChange={(e) => {
                  typeTokenRef.current += 1
                  setCommand(e.target.value)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    typeTokenRef.current += 1
                    executeCommand(command)
                  }
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: COLORS.text,
                  padding: 0,
                  margin: 0,
                  width: `${Math.max(command.length, 1)}ch`,
                  minWidth: 0,
                  ...TERMINAL_FONT,
                }}
              />

              <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                ▍
              </motion.span>

              {/* gray hint placeholder when empty */}
              {command.trim().length === 0 && (
                <span style={{ color: COLORS.gray, opacity: 0.72, marginLeft: 8 }}>
                  {HINT_TEXT}
                </span>
              )}
            </div>
          </div>

          {/* Scanline sheen while scrolling (subtle, readable) */}
          <motion.div
            animate={{ opacity: sheenOpacity, y: sheenTravel }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            style={{
              pointerEvents: 'none',
              position: 'absolute',
              left: 0,
              right: 0,
              top: '28%',
              height: 150,
              background:
                'linear-gradient(180deg, rgba(154,164,178,0), rgba(154,164,178,0.14), rgba(154,164,178,0))',
              filter: 'blur(2px)',
            }}
          />

          {/* TOP FADE (breathes when scrolling up) */}
          {fade.top && (
            <motion.div
              animate={{
                opacity: 1,
                height: 18 + (isScrolling && scrollDir === 'up' ? Math.min(12, scrollSpeed * 80) : 0),
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              style={{
                pointerEvents: 'none',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(180deg, rgba(11,13,16,0.95), rgba(11,13,16,0))',
              }}
            />
          )}

          {/* BOTTOM FADE (breathes when scrolling down) */}
          {fade.bottom && (
            <motion.div
              animate={{
                opacity: 1,
                height: 18 + (isScrolling && scrollDir === 'down' ? Math.min(12, scrollSpeed * 80) : 0),
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              style={{
                pointerEvents: 'none',
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(0deg, rgba(11,13,16,0.95), rgba(11,13,16,0))',
              }}
            />
          )}
        </div>

        {/* COMMAND BUTTONS (bottom-right) */}
        <div
          style={{
            position: 'absolute',
            right: isTiny ? 12 : 18,
            left: isTiny ? 12 : undefined,
            bottom: isTiny ? 12 : 18,
            display: 'flex',
            gap: 10,
            justifyContent: isTiny ? 'center' : 'flex-end',
            alignItems: 'center',
            flexWrap: 'wrap',
            zIndex: 5,
          }}
        >
          <button onClick={() => typeAndExecute('view experience')}>View Experience</button>
          <button onClick={() => typeAndExecute('view projects')}>View Projects</button>
          <button onClick={() => typeAndExecute('view skills')}>View Skills</button>
          <button onClick={() => typeAndExecute('view contact')}>View Contact</button>

          {/* Download Resume: opens Google Drive in a new tab and keeps portfolio page intact */}
          <button onClick={() => typeAndExecute('download resume')}>Download Resume</button>
        </div>
      </motion.div>
    </div>
  )
}
