// src/modes/DashboardMode.jsx
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import emailjs from '@emailjs/browser'
import './DashboardMode.css'

const PHOTO_URL = '/gare.jpeg'

const LINKS = {
  linkedin: 'https://www.linkedin.com/in/gareshma/',
  github: 'https://github.com/gareshma',
  email: 'mailto:gareshma.nagalapatti@gmail.com',
}

const CONTACT = {
  phone: '(669) 340-8644',
  email: 'gareshma.nagalapatti@gmail.com',
}

/**
 * Resume download URL
 * - Use a Google Drive direct-download link:
 *   https://drive.google.com/uc?export=download&id=YOUR_FILE_ID
 * - Opens in a new tab so the portfolio stays on the current page.
 */
const RESUME_URL = 'https://drive.google.com/drive/folders/1c-cVU7aWTKF9EkEGRn7m9BuSp9wnF4Y1'

const CONTACT_FORM_ENDPOINT = '' // keep empty to use mailto fallback

// EmailJS (Vite). Put these in .env as VITE_EMAILJS_*
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_8zbcvme'
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_9mq2raf'
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'LoQW80_QFjzOumHdI'

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

const SUMMARY_LINE_1 =
  'Software Engineer with 4+ years of experience building Java/Spring microservices and real-time integrations for large-scale HR/payroll systems.'
const SUMMARY_LINE_2 =
  'Strong in Python, Java/Spring, REST APIs, SQL, and CI/CD, with recent work in agentic AI and RAG and Azure deployments.'

const EXPERIENCE = [
  {
    role: 'Software Development Engineer Intern',
    company: 'Frugal Innovation Hub',
    location: 'Santa Clara, California',
    duration: 'Apr 2025 – Present',
    highlights: [
      'Built an interactive math quiz website prototype for a local school, enabling real-time switching between English and Spanish; improved engagement among Spanish-speaking students by 20% during classroom trials.',
      'Revamped and modularized the legacy codebase into a clean, reusable architecture with dependency injection and reusable components, reducing technical debt and making future feature development easier.',
      'Implemented a CI/CD pipeline with automated testing (GitHub Actions), accelerating release cycles by 70% and reducing production rollbacks by 15% through agile and test-driven development practices.',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Mphasis',
    location: 'Chennai, India',
    duration: 'May 2023 – Aug 2024',
    highlights: [
      'Engineered a real-time integration between HR databases and Cornerstone REST APIs for 140k employees, reducing data synchronization time from 2 hours (batch jobs) to under 5 minutes.',
      'Automated error handling and recovery workflows using Java and Spring Boot, cutting manual interventions by 90% and reducing failed sync retries from hours to minutes.',
      'Led an end-to-end redesign of the data pipeline with modular microservices and RESTful API design, streamlining processes and ensuring seamless updates across large-scale employee systems.',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'MultiTech EDA Systems',
    location: 'Bangalore, India',
    duration: 'Feb 2023 – Apr 2023',
    highlights: [
      'Raised payroll accuracy to 92% by hardening PeopleSoft-to-Oracle Cloud synchronization (idempotent retries, record-level validation, reconciliation), reducing manual corrections.',
      'Preserved API performance during rapid feature growth by designing modular microservices and a normalized data model for compensation workflows, preventing performance bottlenecks.',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Aspire Systems',
    location: 'Chennai, India',
    duration: 'Jun 2018 – Oct 2019',
    highlights: [
      'Prototyped an internal email client web app (like Outlook/Gmail) using .NET and Angular, integrating with Office 365 APIs to send/receive emails and schedule meetings in the calendar.',
      'Developed a facial recognition prototype using OpenCV and custom preprocessing, achieving 98% face-match accuracy in controlled tests to authorize employee entry/exit and track in-office presence.',
    ],
  },
]

const PROJECTS = [
  {
    name: 'AI Career Coach',
    tags: ['Agentic AI', 'FastAPI'],
    repo: 'https://github.com/SCU-2025-Oct/NVIDIA',
    bullets: [
      'Built an agentic AI career assistant using NVIDIA Nemotron (NIM) to analyze resumes, identify skill gaps, and provide real-time job recommendations.',
      'Designed an agentic reasoning workflow combining resume parsing, contextual feedback, and job-matching intelligence.',
      'Integrated Nemotron via NIM’s OpenAI-compatible API to generate personalized resume feedback and interview preparation guidance.',
      'Developed a FastAPI backend and a minimal chat-based web interface for interactive career coaching.',
    ],
  },
  {
    name: 'SCU Campus Navigator',
    tags: ['RAG', 'LangChain/LangGraph'],
    repo: 'https://github.com/SCU-2025-Oct/NVIDIA',
    bullets: [
      'Created an AI chatbot using Retrieval-Augmented Generation (RAG) to help students find real-time campus resources such as food, housing, and transit support.',
      'Integrated NVIDIA Nemotron with LangChain and LangGraph to combine local data with live web information.',
      'Used FAISS and NVIDIA NeMo embeddings for local knowledge retrieval and semantic search.',
      'Added Google Custom Search API, BeautifulSoup, and httpx to fetch verified, real-time data from official SCU websites.',
    ],
  },
  {
    name: 'URL Shortener and Organizer',
    tags: ['Azure', 'GitHub Actions'],
    repo: 'https://github.com/Gareshma/URL',
    bullets: [
      'Built a Flask-based URL shortener with custom aliases and tags, improving link retrieval and organization for end users.',
      'Containerized and deployed to Azure App Service with GitHub Actions CI/CD (build/test/deploy) for consistent automated releases.',
    ],
  },
  {
    name: 'Fake Job Posting Detection System',
    tags: ['XGBoost', 'GloVe embeddings'],
    repo: 'https://github.com/Gareshma/fake_job_posting',
    bullets: [
      'Developed a scalable ML system to classify job postings as real or fake, mitigating risks such as identity theft and fraud on job platforms.',
      'Achieved 97.5% accuracy and a 0.845 F1-score using XGBoost with GloVe embeddings for semantic analysis of job descriptions.',
      'Applied a one-class SVM for anomaly detection to flag suspicious listings and improve platform safety.',
    ],
  },
]

const EDUCATION = [
  {
    school: 'Santa Clara University',
    location: 'Santa Clara, California',
    program: 'Master of Science in Computer Science and Engineering',
    when: 'Expected Jun 2026',
    score: 'CGPA: 3.9 / 4.0',
    accent: 'rgba(34,211,238,0.95)',
  },
  {
    school: 'Anna University',
    location: 'Chennai, India',
    program: 'Bachelor of Technology in Information Technology',
    when: 'Apr 2018',
    score: 'CGPA: 7.85 / 10',
    accent: 'rgba(251,113,133,0.95)',
  },
]

const SKILL_GROUPS = [
  { title: 'Languages', items: ['Java', 'Python', 'SQL', 'JavaScript', 'C/C++', 'PHP', '.NET', 'PeopleCode'] },
  {
    title: 'Backend',
    items: ['Spring Boot', 'Spring Data JPA/Hibernate', 'RESTful APIs', 'Microservices', 'Flask', 'Django', 'Angular'],
  },
  { title: 'AI/ML', items: ['LangChain', 'LangGraph', 'OpenAI API', 'FAISS', 'XGBoost', 'One-Class SVM', 'GloVe embeddings'] },
  { title: 'Cloud/DevOps', items: ['Azure App Service', 'Docker', 'GitHub Actions', 'CI/CD', 'Linux'] },
  {
    title: 'Tools',
    items: [
      'Git',
      'GitHub',
      'Postman',
      'Swagger/OpenAPI',
      'DBeaver',
      'ServiceNow',
      'VS Code',
      'Visual Studio',
      'Oracle SQL Developer',
      'Cursor',
      'GitHub Copilot',
      'OpenAI MCP',
      'Flutter (Dart)',
      'Firebase',
    ],
  },
]

function cx(...parts) {
  return parts.filter(Boolean).join(' ')
}

function useActiveSection(sectionIds) {
  const [active, setActive] = useState(sectionIds[0] || 'about')

  useEffect(() => {
    const els = sectionIds.map((id) => document.getElementById(id)).filter(Boolean)
    if (!els.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))

        if (visible[0]?.target?.id) setActive(visible[0].target.id)
      },
      {
        rootMargin: '-120px 0px -65% 0px',
        threshold: [0.08, 0.16, 0.28, 0.4, 0.55, 0.7],
      }
    )

    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [sectionIds.join('|')])

  return [active, setActive]
}

function pickImpactBadges(text) {
  const t = String(text || '')
  const rules = [
    { re: /140k/i, label: '140k employees' },
    { re: /under 5 minutes|<\s*5 minutes|5 minutes/i, label: '< 5 min sync' },
    { re: /90%/i, label: '90% fewer interventions' },
    { re: /70%/i, label: '70% faster releases' },
    { re: /92%/i, label: '92% payroll accuracy' },
    { re: /98%/i, label: '98% face-match' },
    { re: /97\.5%/i, label: '97.5% accuracy' },
    { re: /0\.845/i, label: '0.845 F1-score' },
  ]
  const out = []
  for (const r of rules) if (r.re.test(t)) out.push(r.label)
  return out.slice(0, 4)
}

function sceneTitleFrom(text, idx) {
  const raw = String(text || '').replace(/[“”]/g, '"').trim()
  if (!raw) return `Scene ${idx + 1}`
  const cut = raw.split(' ').slice(0, 7).join(' ')
  return cut.length < raw.length ? `${cut}…` : cut
}

/* ================= Icons ================= */

function Icon({ children, size = 18, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      {children}
    </svg>
  )
}

function LinkIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M10 13.2a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1.2 1.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M14 10.8a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1.2-1.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Icon>
  )
}

function ChatIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M7.2 18.2 4 20V6.8C4 5.8 4.8 5 5.8 5h12.4c1 0 1.8.8 1.8 1.8v8.4c0 1-.8 1.8-1.8 1.8H7.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8 9.2h8M8 12h6.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </Icon>
  )
}

function XIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path d="M7 7l10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17 7L7 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </Icon>
  )
}

/* ===== Skill category icons (cinematic) ===== */

function BracketsIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path d="M9 6 6 12l3 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15 6 18 12l-3 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13.2 7.4 10.8 16.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </Icon>
  )
}

function ServerIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M6 7.2c0-1 .8-1.8 1.8-1.8h8.4c1 0 1.8.8 1.8 1.8v2c0 1-.8 1.8-1.8 1.8H7.8C6.8 11 6 10.2 6 9.2v-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M6 14.8c0-1 .8-1.8 1.8-1.8h8.4c1 0 1.8.8 1.8 1.8v2c0 1-.8 1.8-1.8 1.8H7.8C6.8 18.6 6 17.8 6 16.8v-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8.6 8.4h.1M8.6 16h.1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </Icon>
  )
}

function BrainIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M10 6.2a3 3 0 0 0-3 3v.3A2.6 2.6 0 0 0 6 11.7v.6A2.7 2.7 0 0 0 8.7 15H9v1.2A2.8 2.8 0 0 0 11.8 19H12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M14 6.2a3 3 0 0 1 3 3v.3A2.6 2.6 0 0 1 18 11.7v.6A2.7 2.7 0 0 1 15.3 15H15v1.2A2.8 2.8 0 0 1 12.2 19H12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M12 6v12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
    </Icon>
  )
}

function CloudIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M8.5 18h8.2a3.3 3.3 0 0 0 .6-6.6A4.8 4.8 0 0 0 8 9.9a3.4 3.4 0 0 0 .5 6.7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Icon>
  )
}

function ToolsIcon({ size = 18, className }) {
  return (
    <Icon size={size} className={className}>
      <path
        d="M14.5 6.5a4 4 0 0 0-5 5l-4 4a1.6 1.6 0 0 0 2.3 2.3l4-4a4 4 0 0 0 5-5l-2.1 2.1-2.2-2.2 2-2.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Icon>
  )
}

function skillKindFor(title) {
  const t = String(title || '').toLowerCase()
  if (t.includes('language')) return 'lang'
  if (t.includes('backend')) return 'backend'
  if (t.includes('ai')) return 'ai'
  if (t.includes('cloud') || t.includes('devops')) return 'cloud'
  return 'tools'
}

function skillAccentFor(title) {
  const k = skillKindFor(title)
  switch (k) {
    case 'lang':
      return 'rgba(56,189,248,0.75)'
    case 'backend':
      return 'rgba(34,197,94,0.75)'
    case 'ai':
      return 'rgba(168,85,247,0.78)'
    case 'cloud':
      return 'rgba(34,211,238,0.75)'
    default:
      return 'rgba(251,191,36,0.78)'
  }
}

function SkillIcon({ title, size = 18, className }) {
  const k = skillKindFor(title)
  if (k === 'lang') return <BracketsIcon size={size} className={className} />
  if (k === 'backend') return <ServerIcon size={size} className={className} />
  if (k === 'ai') return <BrainIcon size={size} className={className} />
  if (k === 'cloud') return <CloudIcon size={size} className={className} />
  return <ToolsIcon size={size} className={className} />
}

/* ================= Chat effects (typing dots) ================= */

function TypingDots() {
  const dot = {
    width: 6,
    height: 6,
    borderRadius: 999,
    background: 'rgba(255,255,255,0.70)',
    display: 'inline-block',
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 0' }} aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          style={dot}
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
          transition={{ duration: 1.05, repeat: Infinity, delay: i * 0.14, ease: 'easeInOut' }}
        />
      ))}
    </span>
  )
}

/* ================= 2-sentence helper (same behavior) ================= */

function cleanOneLine(s = '') {
  return String(s || '').replace(/\s+/g, ' ').trim()
}

function ensurePunct(s = '') {
  const t = cleanOneLine(s)
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}

function toTwoSentences(s = '') {
  const raw = cleanOneLine(String(s || '').replace(/\n+/g, ' ').replace(/-\s+/g, ''))
  if (!raw) return ''
  const parts = raw.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []
  const two = parts.slice(0, 2).map((x) => cleanOneLine(x)).filter(Boolean)
  if (two.length === 0) return ''
  if (two.length === 1) return ensurePunct(two[0])
  return cleanOneLine(two.join(' '))
}

/* ================= Education section (fixed, non-default export) ================= */

function EducationSection({ scrollTo }) {
  const [active, setActive] = useState(0)

  return (
    <section id="education" className="dm-section">
      <div className="dm-head">
        <div className="dm-kicker">Education</div>
        <h2 className="dm-h2">Where It Started</h2>
      </div>

      <div className="dm-eduShell">
        <div className="dm-eduScene">
          <aside className="dm-eduRail" aria-label="Education timeline">
            <div className="dm-eduRailTop">
              <div>
                <div className="dm-eduRailTitle">Timeline</div>
                <div className="dm-eduRailSub">Select a milestone</div>
              </div>
              <div className="dm-eduRailBadge">Reel</div>
            </div>

            <div className="dm-eduRailTrack">
              <div className="dm-eduRailSpine" />
              <div className="dm-eduRailSpineGlow" />

              <div className="dm-eduStops" role="list">
                {EDUCATION.map((e, idx) => {
                  const on = idx === active
                  return (
                    <button
                      key={e.school}
                      type="button"
                      className={`dm-eduStop ${on ? 'dm-eduStop--on' : ''}`}
                      onClick={() => setActive(idx)}
                      style={{ '--acc': e.accent }}
                      role="listitem"
                    >
                      <span className={`dm-eduStopDot ${on ? 'dm-eduStopDot--on' : ''}`} />
                      <span className="dm-eduStopText">
                        <span className="dm-eduStopSchool">{e.school}</span>
                        <span className="dm-eduStopMeta">
                          {e.when} • {e.score}
                        </span>
                      </span>
                      <span className={`dm-eduStopPulse ${on ? 'dm-eduStopPulse--on' : ''}`} />
                    </button>
                  )
                })}
              </div>
            </div>
          </aside>

          <div className="dm-eduCards" aria-label="Education cards">
            {EDUCATION.map((e, idx) => {
              const on = idx === active
              return (
                <article
                  key={`${e.school}-${e.when}`}
                  className={`dm-eduCard ${on ? 'dm-eduCard--on' : 'dm-eduCard--dim'}`}
                  style={{ '--acc': e.accent }}
                >
                  <div className="dm-eduCardGlow" />
                  <div className="dm-eduCardTop">
                    <div className="dm-eduSchool">{e.school}</div>
                    <div className="dm-eduPill dm-eduPill--acc">{e.when}</div>
                  </div>

                  <div className="dm-eduLoc">{e.location}</div>
                  <div className="dm-eduProg">{e.program}</div>

                  <div className="dm-eduMetaRow">
                    <div className="dm-eduPill">{e.score}</div>
                  </div>

                  <div className="dm-eduFooter">
                    <span className="dm-eduFooterDot" />
                    <span className="dm-eduFooterText">Spotlight: {on ? 'On' : 'Off'}</span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        <div className="dm-projNavRow">
          <button className="dm-btn dm-btn--primary" type="button" onClick={() => scrollTo('contact')}>
            Next: Contact
          </button>
          <button className="dm-btn dm-btn--ghost" type="button" onClick={() => scrollTo('projects')}>
            Back to Projects
          </button>
        </div>
      </div>
    </section>
  )
}

/* ================= Component ================= */

export default function DashboardMode({ onBack }) {
  const ids = useMemo(() => SECTIONS.map((s) => s.id), [])
  const [active, setActive] = useActiveSection(ids)

  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 22, mass: 0.25 })

  const navRef = useRef(null)
  const [navH, setNavH] = useState(92)

  // For IntroPage hash navigation (#contact)
  const initialHashRef = useRef(null)

  useEffect(() => {
    const h = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : ''
    if (h && ids.includes(h)) initialHashRef.current = h
  }, [ids])

  // Experience
  const [xpSelected, setXpSelected] = useState(0)
  const xpJob = EXPERIENCE[Math.max(0, Math.min(EXPERIENCE.length - 1, xpSelected))]

  // Projects: tags + search + in-place focus cycling
  const tagCounts = useMemo(() => {
    const counts = new Map()
    for (const p of PROJECTS) {
      for (const t of p.tags || []) counts.set(t, (counts.get(t) || 0) + 1)
    }
    return counts
  }, [])

  const allTags = useMemo(() => {
    const tags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([t]) => t)
    return ['All', ...tags]
  }, [tagCounts])

  const [projTag, setProjTag] = useState('All')
  const [projQuery, setProjQuery] = useState('')
  const [showAllTags, setShowAllTags] = useState(false)

  const focusMode = projTag !== 'All' || projQuery.trim().length > 0

  const matches = useMemo(() => {
    const q = projQuery.trim().toLowerCase()
    return PROJECTS.map((p, idx) => ({ p, idx }))
      .filter(({ p }) => {
        const tagOk = projTag === 'All' ? true : (p.tags || []).includes(projTag)
        if (!tagOk) return false
        if (!q) return true
        const hay = `${p.name} ${(p.tags || []).join(' ')} ${(p.bullets || []).join(' ')}`.toLowerCase()
        return hay.includes(q)
      })
      .map(({ idx }) => idx)
  }, [projTag, projQuery])

  const matchesKey = useMemo(() => matches.join(','), [matches])

  const [focusIdx, setFocusIdx] = useState(-1)
  const lastPickRef = useRef(new Map())
  const prevTagRef = useRef(projTag)

  const pickNextForTag = (tag, list) => {
    if (!list.length) return -1
    const last = lastPickRef.current.get(tag)
    if (typeof last === 'number') {
      const pos = list.indexOf(last)
      const next = list[(pos + 1) % list.length]
      lastPickRef.current.set(tag, next)
      return next
    }
    const first = list[0]
    lastPickRef.current.set(tag, first)
    return first
  }

  useEffect(() => {
    if (!focusMode) {
      setFocusIdx(-1)
      prevTagRef.current = projTag
      return
    }

    if (!matches.length) {
      setFocusIdx(-1)
      prevTagRef.current = projTag
      return
    }

    const tagChanged = prevTagRef.current !== projTag
    prevTagRef.current = projTag

    if (tagChanged) {
      setFocusIdx(pickNextForTag(projTag, matches))
      return
    }

    if (focusIdx === -1 || !matches.includes(focusIdx)) {
      setFocusIdx(matches[0])
    }
  }, [focusMode, matchesKey, projTag, focusIdx, matches])

  const tagsToRender = useMemo(() => {
    if (showAllTags) return allTags
    return allTags.slice(0, 1 + 9)
  }, [allTags, showAllTags])

  const handleTagClick = (t) => {
    if (t === projTag) {
      if (!focusMode) return
      if (!matches.length) return
      setFocusIdx(pickNextForTag(projTag, matches))
      return
    }
    setProjTag(t)
  }

  const resultCount = focusMode ? matches.length : PROJECTS.length
  const hasHits = !focusMode || matches.length > 0
  const hasFocus = focusMode && matches.length > 0 && focusIdx >= 0

  // Projects: cinematic modal
  const [projModal, setProjModal] = useState(null)
  const [sceneIdx, setSceneIdx] = useState(0)
  const [autoPlay, setAutoPlay] = useState(false)

  const openProject = (p) => {
    setProjModal(p)
    setSceneIdx(0)
    setAutoPlay(true)
  }

  const closeProject = () => {
    setAutoPlay(false)
    setProjModal(null)
  }

  useEffect(() => {
    if (!projModal) return
    const onKey = (e) => {
      if (e.key === 'Escape') closeProject()
      if (e.key === 'ArrowRight') setSceneIdx((v) => Math.min(v + 1, (projModal.bullets || []).length - 1))
      if (e.key === 'ArrowLeft') setSceneIdx((v) => Math.max(v - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [projModal])

  useEffect(() => {
    if (!projModal || !autoPlay) return
    const bullets = projModal.bullets || []
    if (bullets.length <= 1) return

    const t = setInterval(() => {
      setSceneIdx((v) => {
        const next = v + 1
        if (next >= bullets.length) {
          setAutoPlay(false)
          return bullets.length - 1
        }
        return next
      })
    }, 3800)

    return () => clearInterval(t)
  }, [projModal, autoPlay])

  /* ================= Skills: cinematic running reel ================= */

  const SKILL_SCENE_MS = 3200
  const SKILL_PULSE_MS = 650

  const [skillQuery, setSkillQuery] = useState('')
  const skillQ = skillQuery.trim().toLowerCase()

  const skillGroups = useMemo(
    () =>
      SKILL_GROUPS.map((g) => ({
        ...g,
        kind: skillKindFor(g.title),
        accent: skillAccentFor(g.title),
      })),
    []
  )

  const skillAll = useMemo(() => {
    const flat = SKILL_GROUPS.flatMap((g) => g.items || [])
    return Array.from(new Set(flat))
  }, [])

  const groupStats = useMemo(() => {
    return skillGroups.map((g) => {
      const items = g.items || []
      const matchItems = !skillQ ? items : items.filter((x) => x.toLowerCase().includes(skillQ))
      return {
        ...g,
        total: items.length,
        matchCount: skillQ ? matchItems.length : items.length,
        matchItems,
      }
    })
  }, [skillGroups, skillQ])

  const [skillScene, setSkillScene] = useState(0)
  const [skillAuto, setSkillAuto] = useState(true)
  const [skillPulse, setSkillPulse] = useState(0)

  useEffect(() => {
    if (!skillQ) return
    setSkillAuto(false)
    const idx = groupStats.findIndex((g) => g.matchItems.length > 0)
    if (idx >= 0) setSkillScene(idx)
  }, [skillQ, groupStats])

  useEffect(() => {
    if (!skillAuto) return
    if (skillQ) return
    const t = setInterval(() => {
      setSkillScene((v) => (v + 1) % groupStats.length)
    }, SKILL_SCENE_MS)
    return () => clearInterval(t)
  }, [skillAuto, skillQ, groupStats.length])

  useEffect(() => {
    const current = groupStats[skillScene]
    const shown = skillQ ? current?.matchItems || [] : current?.items || []
    if (!shown.length) {
      setSkillPulse(0)
      return
    }
    const t = setInterval(() => {
      setSkillPulse((v) => (v + 1) % shown.length)
    }, SKILL_PULSE_MS)
    return () => clearInterval(t)
  }, [skillScene, skillQ, groupStats])

  useEffect(() => {
    setSkillPulse(0)
  }, [skillScene])

  const goScene = (idx, pause = true) => {
    if (pause) setSkillAuto(false)
    setSkillScene(Math.max(0, Math.min(groupStats.length - 1, idx)))
  }

  const nextScene = () => goScene((skillScene + 1) % groupStats.length)
  const prevScene = () => goScene((skillScene - 1 + groupStats.length) % groupStats.length)

  const currentGroup = groupStats[skillScene] || groupStats[0]
  const stageItems = useMemo(() => {
    if (!currentGroup) return []
    if (!skillQ) return currentGroup.items || []
    return currentGroup.matchItems.length ? currentGroup.matchItems : []
  }, [currentGroup, skillQ])

  const chipVariants = {
    hidden: { opacity: 0, y: 10 },
    show: {
      opacity: 1,
      y: 0,
      transition: { staggerChildren: 0.035, delayChildren: 0.06 },
    },
  }

  const chipItem = {
    hidden: { opacity: 0, y: 10, scale: 0.98 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: 'easeOut' } },
  }

  // Contact form
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sendState, setSendState] = useState({ status: 'idle', msg: '' })

  // Chat widget
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMsgs, setChatMsgs] = useState(() => [
    {
      id: `m-${Date.now()}-a`,
      who: 'bot',
      text: toTwoSentences('Hey, - I’m Gare👋 Want a quick tour? Say: experience, projects, skills, education, or contact.'),
      typing: false,
    },
  ])
  const chatEndRef = useRef(null)

  useEffect(() => {
    const el = navRef.current
    if (!el) return
    const measure = () => setNavH(el.offsetHeight || 92)
    measure()
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => measure())
      ro.observe(el)
      return () => ro.disconnect()
    }
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // After nav measured, honor initial hash scroll
  useEffect(() => {
    const target = initialHashRef.current
    if (!target) return
    const t = setTimeout(() => {
      scrollTo(target)
      initialHashRef.current = null
    }, 80)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navH])

  useEffect(() => {
    if (!chatOpen) return
    const t = setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 0)
    return () => clearTimeout(t)
  }, [chatOpen, chatMsgs.length])

  const scrollTo = (id) => {
    setActive(id)
    const el = document.getElementById(id)
    if (!el) return
    const y = el.getBoundingClientRect().top + window.scrollY - (navH || 92) - 14
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
  }

  const onSubmitContact = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) {
      setSendState({ status: 'error', msg: 'Please fill name, email, and message.' })
      return
    }

    setSendState({ status: 'sending', msg: 'Sending...' })

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: (form.subject || 'Portfolio contact').trim(),
      message: form.message.trim(),
    }

    try {
      if (CONTACT_FORM_ENDPOINT) {
        const res = await fetch(CONTACT_FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error(`Request failed: ${res.status}`)
        setSendState({ status: 'success', msg: 'Sent. Thank you - I will respond soon.' })
        setForm({ name: '', email: '', subject: '', message: '' })
        return
      }

      const emailjsReady = EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY
      if (emailjsReady) {
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            from_name: payload.name,
            reply_to: payload.email,
            from_email: payload.email,
            subject: payload.subject,
            message: payload.message,
            to_email: CONTACT.email,
          },
          EMAILJS_PUBLIC_KEY
        )

        setSendState({ status: 'success', msg: 'Sent. Thank you - I will respond soon.' })
        setForm({ name: '', email: '', subject: '', message: '' })
        return
      }

      const subject = encodeURIComponent(payload.subject)
      const body = encodeURIComponent(`Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}\n`)
      window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`
      setSendState({ status: 'success', msg: 'Opening your email client with a pre-filled message.' })
    } catch {
      setSendState({ status: 'error', msg: 'Could not send via EmailJS. Please email me directly.' })
    }
  }

  const chatRowAnim = {
    initial: { opacity: 0, y: 8, scale: 0.995 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -6, scale: 0.995 },
    transition: { duration: 0.18, ease: 'easeOut' },
  }

  // ===== Chatbot: restore “real” answers (2 sentences) without changing UI =====
  const normalizeChat = (s) =>
    cleanOneLine(String(s || ''))
      .toLowerCase()
      .replace(/[^\w\s/.-]+/g, '')
      .trim()

  const sectionFromChat = (q) => {
    const t = normalizeChat(q)
    const exact = t.replace(/\s+/g, ' ').trim()
    const map = {
      about: 'about',
      experience: 'experience',
      projects: 'projects',
      skills: 'skills',
      education: 'education',
      contact: 'contact',
    }
    if (map[exact]) return map[exact]
    const openIntent = /^(open|show|go|jump|take|scroll)\b/.test(exact)
    if (!openIntent) return null
    if (exact.includes('experience')) return 'experience'
    if (exact.includes('project')) return 'projects'
    if (exact.includes('skill')) return 'skills'
    if (exact.includes('education')) return 'education'
    if (exact.includes('contact')) return 'contact'
    if (exact.includes('about')) return 'about'
    return null
  }

  const projectFromChat = (q) => {
    const t = normalizeChat(q)
    if (t.includes('fake') && t.includes('job')) return PROJECTS.find((p) => p.name.toLowerCase().includes('fake job'))
    if (t.includes('url') && (t.includes('short') || t.includes('azure') || t.includes('organizer'))) return PROJECTS.find((p) => p.name.toLowerCase().includes('url shortener'))
    if (t.includes('campus') || t.includes('navigator') || t.includes('scu')) return PROJECTS.find((p) => p.name.toLowerCase().includes('campus'))
    if (t.includes('career') || t.includes('coach') || t.includes('nemotron') || t.includes('agentic')) return PROJECTS.find((p) => p.name.toLowerCase().includes('career coach'))
    if (t.includes('project')) return null
    return null
  }

  const buildBotReply = (userText) => {
    const q = normalizeChat(userText)
    const navTarget = sectionFromChat(q)
    const proj = projectFromChat(q)

    // Greetings
    if (/^(hi|hello|hey)\b/.test(q)) {
      return {
        text: 'Hi - I’m Gareshma (Gare). What do you want to see first: experience, projects, skills, education, or contact?',
        navTarget: null,
      }
    }

    // Direct contact
    if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('reach')) {
      return {
        text: `You can reach me at ${CONTACT.email} or ${CONTACT.phone}. If you prefer, I can also share my LinkedIn and GitHub from the Contact section.`,
        navTarget: navTarget || 'contact',
      }
    }

    if (q.includes('linkedin')) {
      return {
        text: `My LinkedIn is available here: ${LINKS.linkedin}. Want me to summarize my most relevant experience for the role you are hiring for?`,
        navTarget: null,
      }
    }

    if (q.includes('github') || q.includes('repo')) {
      if (proj?.repo) {
        return {
          text: `${proj.name} repo: ${proj.repo}. Want the key highlights or the architecture decisions behind it?`,
          navTarget: 'projects',
        }
      }
      return {
        text: `My GitHub is ${LINKS.github}. If you name a project (Fake Job, URL Shortener, Campus Navigator, AI Career Coach), I’ll share the exact repo link.`,
        navTarget: 'projects',
      }
    }

    // Education
    if (q.includes('education') || q.includes('scu') || q.includes('anna')) {
      return {
        text: 'I’m pursuing an MS in Computer Science and Engineering at Santa Clara University',
        navTarget: navTarget || 'education',
      }
    }

    // Skills
    if (q.includes('skills') || q.includes('stack') || q.includes('tech') || q.includes('tools')) {
      return {
        text: 'Core stack: Java/Spring Boot, Python, REST APIs, SQL, Docker, GitHub Actions, and Azure. Recently I’ve also worked on agentic AI and RAG using LangChain/LangGraph and FAISS.',
        navTarget: navTarget || 'skills',
      }
    }

    // Role-fit
    if (q.includes('backend')) {
      return {
        text: 'For backend roles, my strongest work is Java/Spring microservices, REST API integrations, and real-time data pipelines. I’ve delivered high-scale sync (140k employees) with reliability, retries, and CI/CD automation.',
        navTarget: null,
      }
    }
    if (q.includes('full stack') || q.includes('frontend')) {
      return {
        text: 'I’m strongest on backend, but I’ve also built end-to-end apps with clean UIs and APIs (Flask + Azure deployment, plus UI prototypes). Tell me the role focus and I’ll point you to the most relevant project.',
        navTarget: null,
      }
    }
    if (q.includes('ai') || q.includes('rag') || q.includes('ml')) {
      return {
        text: 'I’ve built agentic AI and RAG workflows (Nemotron via NIM, LangChain/LangGraph, FAISS) and shipped ML classification (XGBoost + GloVe, 97.5% accuracy). Want the AI projects or the ML system details?',
        navTarget: 'projects',
      }
    }

    // Experience
    if (q.includes('experience') || q.includes('mphasis') || q.includes('intern') || q.includes('aspire')) {
      return {
        text: 'I have 4+ years building Java/Spring microservices and real-time integrations, including syncing HR data for 140k employees in under 5 minutes at Mphasis. Want highlights from Mphasis, Frugal Innovation Hub, or my earlier prototypes?',
        navTarget: navTarget || 'experience',
      }
    }

    // Projects
    if (q.includes('project') || proj) {
      if (proj) {
        const first = cleanOneLine(proj.bullets?.[0] || '')
        return {
          text: `${proj.name}: ${first} Repo: ${proj.repo}. Want the highlights or the deployment/architecture behind it?`,
          navTarget: 'projects',
        }
      }
      return {
        text: 'Top projects include Fake Job Posting Detection (XGBoost + GloVe, 97.5% accuracy) and a URL Shortener deployed on Azure with GitHub Actions CI/CD. Want AI projects, ML projects, or Azure/DevOps projects?',
        navTarget: navTarget || 'projects',
      }
    }

    // Navigation commands only
    if (navTarget) {
      const label = navTarget.charAt(0).toUpperCase() + navTarget.slice(1)
      return {
        text: `Opening ${label}. Tell me what you want from it and I’ll summarize in two lines.`,
        navTarget,
      }
    }

    // Default
    return {
      text: 'Tell me what you want to see: experience, projects, skills, education, or contact. If you type one of those, I’ll jump there and summarize quickly.',
      navTarget: null,
    }
  }

  const sendChat = (text) => {
    const v = String(text || '').trim()
    if (!v) return

    const userId = `m-${Date.now()}-u`
    const typingId = `m-${Date.now()}-t`

    const userMsg = { id: userId, who: 'me', text: v, typing: false }
    const typingMsg = { id: typingId, who: 'bot', text: '', typing: true }

    setChatMsgs((prev) => [...prev, userMsg, typingMsg])

    const { text: replyText, navTarget } = buildBotReply(v)
    const finalText = toTwoSentences(replyText)

    setTimeout(() => {
      setChatMsgs((prev) => prev.map((m) => (m.id === typingId ? { ...m, typing: false, text: finalText } : m)))
      if (navTarget) setTimeout(() => scrollTo(navTarget), 180)
    }, 520)
  }

  // Modal portal root (body)
  const modalNode = typeof document !== 'undefined' ? document.body : null

  return (
    <div className="dm-root" style={{ '--dm-navH': `${navH}px` }}>
      <header ref={navRef} className="dm-nav">
        <div className="dm-navInner">
          <div className="dm-navGrid">
            <div className="dm-brand">
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  display: 'grid',
                  placeItems: 'center',
                  lineHeight: 1,
                  textAlign: 'center',
                  fontWeight: 950,
                  letterSpacing: 0.6,
                  background:
                    'linear-gradient(135deg, rgba(34,211,238,0.95), rgba(167,139,250,0.95), rgba(251,113,133,0.95))',
                  padding: 2,
                  boxShadow:
                    '0 10px 26px rgba(34,211,238,0.20), 0 10px 26px rgba(167,139,250,0.18), 0 10px 26px rgba(251,113,133,0.16)',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 10,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(8, 10, 14, 0.70)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    color: 'rgba(255,255,255,0.96)',
                  }}
                >
                  GN
                </div>
              </div>

              <div className="dm-brandText">
                <div className="dm-brandTitle">Gareshma Nagalapatti</div>
                <div className="dm-brandSub">Java/Spring • Python • Agentic AI • RAG • Azure • CI/CD</div>
              </div>
            </div>

            <nav className="dm-navLinks" aria-label="Dashboard sections">
              {SECTIONS.map((s) => {
                const isOn = active === s.id
                return (
                  <button
                    key={s.id}
                    onClick={() => scrollTo(s.id)}
                    className={cx('dm-navLinkBtn', isOn && 'dm-navLinkBtn--active')}
                    type="button"
                  >
                    {s.label}
                  </button>
                )
              })}
            </nav>

            <div className="dm-actions">
              {/* Resume: open in a new tab to keep portfolio page visible (security: noopener/noreferrer) */}
              <a className="dm-actionBtn" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                Resume
              </a>

              <button className="dm-actionBtn" onClick={onBack} type="button">
                Back to Terminal
              </button>
            </div>
          </div>
        </div>

        <motion.div className="dm-progress" style={{ scaleX: progress }} />
      </header>

      {/* IMPORTANT: main sections must exist; this is what was missing in your blank screen */}
      <main className="dm-container">
        {/* ABOUT */}
        <section id="about" className="dm-section">
          <div className="dm-head">
            <div className="dm-kicker">About</div>
            <h2 className="dm-h2">Who I Am</h2>
          </div>

          <div className="dm-aboutShell">
            <div className="dm-aboutGrid">
              <div className="dm-aboutLeft">
                <img src={PHOTO_URL} alt="Gareshma" className="dm-photo" />

                <div className="dm-factsBox">
                  <div className="dm-factsTitle">Quick facts</div>

                  <div className="dm-factRow">
                    <div className="dm-factK">Focus</div>
                    <div className="dm-factV">Software Developer</div>
                  </div>
                  <div className="dm-factRow">
                    <div className="dm-factK">Stack</div>
                    <div className="dm-factV">Java/Spring • Python</div>
                  </div>
                  <div className="dm-factRow">
                    <div className="dm-factK">Cloud</div>
                    <div className="dm-factV">Azure • Docker • CI/CD</div>
                  </div>
                  <div className="dm-factRow">
                    <div className="dm-factK">AI</div>
                    <div className="dm-factV">Agentic AI • RAG • ML</div>
                  </div>
                </div>

                <div className="dm-row">
                  <a href={LINKS.linkedin} className="dm-btn dm-btn--ghost dm-btn--link" target="_blank" rel="noreferrer">
                    <LinkIcon />
                    LinkedIn
                  </a>
                  <a href={LINKS.github} className="dm-btn dm-btn--ghost dm-btn--link" target="_blank" rel="noreferrer">
                    <LinkIcon />
                    GitHub
                  </a>

                  {/* Resume: About section shortcut (opens new tab) */}
                  <a href={RESUME_URL} className="dm-btn dm-btn--ghost dm-btn--link" target="_blank" rel="noopener noreferrer">
                    <LinkIcon />
                    Resume
                  </a>
                </div>
              </div>

              <div className="dm-aboutRight">
                <div className="dm-aboutHeadline">I build reliable backend systems and real-time data pipelines.</div>
                <div className="dm-muted">{SUMMARY_LINE_1}</div>
                <div className="dm-muted">{SUMMARY_LINE_2}</div>

                <div className="dm-chipRow">
                  <span className="dm-chip dm-chip--strong">Real-time integrations</span>
                  <span className="dm-chip">Microservices</span>
                  <span className="dm-chip">CI/CD automation</span>
                  <span className="dm-chip">RAG (FAISS)</span>
                </div>

                <div className="dm-aboutCard">
                  <div className="dm-aboutCardTitle">What you will see below</div>
                  <div className="dm-muted">
                    Experience timeline, featured projects, skills overview, and streamlined education and contact.
                  </div>
                </div>

                <div className="dm-row">
                  <button className="dm-btn dm-btn--primary" onClick={() => scrollTo('experience')} type="button">
                    View Experience
                  </button>
                  <button className="dm-btn dm-btn--ghost" onClick={() => scrollTo('projects')} type="button">
                    View Projects
                  </button>
                  <button className="dm-btn dm-btn--ghost" onClick={() => scrollTo('skills')} type="button">
                    View Skills
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience" className="dm-section">
          <div className="dm-head">
            <div className="dm-kicker">Experience</div>
            <h2 className="dm-h2">What I Owned</h2>
          </div>

          <div className="dm-xpGrid">
            <div className="dm-tlMenu">
              <div className="dm-tlMenuTop">
                <div className="dm-tlMenuTitle">Timeline</div>
                <span className="dm-tlHint">Click to inspect</span>
              </div>

              <div className="dm-tlListWrap">
                <div className="dm-tlSpineSoft" />
                <div className="dm-tlSpine" />

                {EXPERIENCE.map((job, idx) => {
                  const on = idx === xpSelected
                  return (
                    <motion.button
                      key={`${job.company}-${job.role}`}
                      type="button"
                      aria-pressed={on}
                      className={cx('dm-tlItem', on && 'dm-tlItem--active')}
                      onClick={() => setXpSelected(idx)}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.995 }}
                    >
                      <span className={cx('dm-tlDot', on && 'dm-tlDot--active')} />
                      {on && <span className="dm-tlDotRing" />}

                      <div className="dm-tlRole">
                        {job.role} - <span className="dm-tlCompany">{job.company}</span>
                      </div>
                      <div className="dm-tlMeta">{job.duration}</div>
                      <div className="dm-tlMeta">{job.location}</div>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={xpSelected}
                className="dm-xpDetail"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <div className="dm-xpDetailTop">
                  <div className="dm-xpTitle">
                    {xpJob.role} - <span className="dm-tlCompany">{xpJob.company}</span>
                  </div>
                  <div className="dm-xpSub">{xpJob.duration}</div>
                </div>

                <div className="dm-underline" />

                <div className="dm-xpLoc">{xpJob.location}</div>

                <div className="dm-badgeRow">
                  {pickImpactBadges((xpJob.highlights || []).join(' ')).map((b) => (
                    <span key={b} className="dm-pill dm-pill--neon">
                      {b}
                    </span>
                  ))}
                </div>

                <div className="dm-xpBlock">
                  <div className="dm-blockTitle">Highlights</div>
                  <ul className="dm-list">
                    {(xpJob.highlights || []).map((h) => (
                      <li key={h} className="dm-li">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="dm-row">
                  <button className="dm-btn dm-btn--primary" onClick={() => scrollTo('projects')} type="button">
                    Next: Projects
                  </button>
                  <button className="dm-btn dm-btn--ghost" onClick={() => scrollTo('skills')} type="button">
                    Jump to Skills
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="dm-section">
          <div className="dm-head">
            <div className="dm-kicker">Projects</div>
            <h2 className="dm-h2">Things I Built</h2>
          </div>

          <div className="dm-projShell">
            <div className="dm-projToolbar">
              <div className="dm-projToolbarLeft">
                <div className="dm-projToolbarTitle">Projects</div>
                <div className="dm-projToolbarMeta">
                  {resultCount} result{resultCount === 1 ? '' : 's'}
                  {projTag !== 'All' ? ` • ${projTag}` : ''}
                  {projQuery.trim() ? ' • search applied' : ''}
                </div>
              </div>

              <div className="dm-projToolbarMid">
                <input
                  className="dm-input"
                  value={projQuery}
                  onChange={(e) => setProjQuery(e.target.value)}
                  placeholder="Search projects…"
                  aria-label="Search projects"
                />
              </div>

              <div className="dm-projToolbarRight">
                <button className="dm-miniBtn" type="button" onClick={() => setShowAllTags((v) => !v)}>
                  {showAllTags ? 'Show fewer tags' : 'Show all tags'}
                </button>
                <button
                  className="dm-miniBtn dm-miniBtn--reset"
                  type="button"
                  onClick={() => {
                    setProjQuery('')
                    setProjTag('All')
                    setShowAllTags(false)
                    setFocusIdx(-1)
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="dm-tagWrap">
              <div className="dm-tagGrid">
                {tagsToRender.map((t) => {
                  const on = t === projTag
                  const count = t === 'All' ? PROJECTS.length : tagCounts.get(t) || 0
                  return (
                    <button
                      key={t}
                      type="button"
                      className={cx('dm-tagChip', on && 'dm-tagChip--on')}
                      onClick={() => handleTagClick(t)}
                      title={`${t} (${count})`}
                    >
                      {t}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className={cx('dm-projGrid', hasFocus && 'dm-projGrid--focus')}>
              {PROJECTS.map((p, i) => {
                const synopsis = (p.bullets?.[0] || '').trim()
                const highlightCount = (p.bullets || []).length

                const isFocus = hasFocus && i === focusIdx
                const dimOthers = hasFocus && i !== focusIdx

                return (
                  <motion.button
                    key={p.name}
                    type="button"
                    className={cx('dm-projCard', isFocus && 'dm-projCard--focus', dimOthers && 'dm-projCard--dim')}
                    onClick={() => openProject(p)}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.995 }}
                    layoutId={`proj-${p.name}`}
                  >
                    <div className="dm-projCardGlow" />
                    <div className="dm-projCardTop">
                      <div className="dm-projName">{p.name}</div>
                    </div>

                    <div className="dm-projTags">
                      {(p.tags || []).slice(0, 3).map((tag) => (
                        <span key={tag} className="dm-chip dm-chip--soft">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="dm-projSynopsis">{synopsis}</div>

                    <div className="dm-projCardBottom">
                      <span className="dm-projHintDot" />
                      <span className="dm-projHintText">{highlightCount} highlight{highlightCount === 1 ? '' : 's'}</span>
                      <span className="dm-projHintArrow">Click to open</span>
                    </div>
                  </motion.button>
                )
              })}

              {!hasHits && <div className="dm-empty">No results. Try Reset, remove search, or select All.</div>}
            </div>

            <div className="dm-projNavRow">
              <button className="dm-btn dm-btn--primary" type="button" onClick={() => scrollTo('skills')}>
                Next: Skills
              </button>
              <button className="dm-btn dm-btn--ghost" type="button" onClick={() => scrollTo('experience')}>
                Back to Experience
              </button>
            </div>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="dm-section">
          <div className="dm-head">
            <div className="dm-kicker">Skills</div>
            <h2 className="dm-h2">Tech I Work With</h2>
          </div>

          <div className="dm-panel">
            <div className="dm-skillTop">
              <div className="dm-muted">Search highlights matches across categories. Autoplay pauses while searching.</div>
              <input
                className="dm-input"
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="Search skills…"
                aria-label="Search skills"
              />
            </div>

            <div className="dm-skillCinema">
              <div className="dm-skillRail">
                <div className="dm-skillRailTop">
                  <div className="dm-skillRailTitle">Reel</div>
                  <button
                    type="button"
                    className={cx('dm-miniBtn', skillAuto && !skillQ && 'dm-miniBtn--on')}
                    onClick={() => setSkillAuto((v) => !v)}
                    title="Auto-play categories"
                  >
                    {skillAuto && !skillQ ? 'Pause' : 'Play'}
                  </button>
                </div>

                <div className="dm-skillRailList">
                  {groupStats.map((g, idx) => {
                    const on = idx === skillScene
                    const dim = skillQ && g.matchCount === 0
                    return (
                      <button
                        key={g.title}
                        type="button"
                        className={cx('dm-skillRailItem', on && 'dm-skillRailItem--on', dim && 'dm-skillRailItem--dim')}
                        onClick={() => goScene(idx, true)}
                      >
                        <span className="dm-skillRailIcon" style={{ color: g.accent }}>
                          <SkillIcon title={g.title} size={18} />
                        </span>
                        <span className="dm-skillRailText">
                          <span className="dm-skillRailName">{g.title}</span>
                          <span className="dm-skillRailMeta">
                            {g.matchCount} skill{g.matchCount === 1 ? '' : 's'}
                          </span>
                        </span>
                        <span className={cx('dm-skillRailDot', on && 'dm-skillRailDot--on')} style={{ '--acc': g.accent }} />
                      </button>
                    )
                  })}
                </div>

                <div className="dm-skillRailHint">Tip: click a category to “lock” it. Use Play to resume the reel.</div>
              </div>

              <div className="dm-skillStage">
                <div className="dm-skillStageTop">
                  <div className="dm-skillNow">
                    <span className="dm-skillNowDot" style={{ '--acc': currentGroup?.accent || 'rgba(255,255,255,0.6)' }} />
                    <span className="dm-skillNowText">Now playing</span>
                    <span className="dm-skillNowTitle">{currentGroup?.title}</span>
                  </div>

                  <div className="dm-skillControls">
                    <button type="button" className="dm-miniBtn" onClick={prevScene}>
                      Prev
                    </button>
                    <button type="button" className="dm-miniBtn dm-miniBtn--on" onClick={nextScene}>
                      Next
                    </button>
                  </div>
                </div>

                <div className="dm-skillStageProgress">
                  <div
                    key={`prog-${skillScene}-${skillQ ? 'q' : 'nq'}`}
                    className="dm-skillStageProgressFill"
                    style={{ '--acc': currentGroup?.accent || 'rgba(255,255,255,0.6)' }}
                  />
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${currentGroup?.title}-${skillQ ? 'search' : 'all'}`}
                    className="dm-skillStageCard"
                    style={{ '--acc': currentGroup?.accent || 'rgba(255,255,255,0.6)' }}
                    initial={{ opacity: 0, y: 10, scale: 0.992 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.992 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                  >
                    <div className="dm-skillStageHeader">
                      <div className="dm-skillStageIcon" style={{ color: currentGroup?.accent }}>
                        <SkillIcon title={currentGroup?.title} size={20} />
                      </div>
                      <div>
                        <div className="dm-skillStageTitle">{currentGroup?.title}</div>
                        <div className="dm-skillStageSub">
                          {skillQ ? (
                            <>
                              Showing matches for <span className="dm-skillStageQuery">“{skillQuery.trim()}”</span>
                            </>
                          ) : (
                            'Auto-highlighting skills - the reel never repeats the same vibe twice.'
                          )}
                        </div>
                      </div>
                    </div>

                    {skillQ && stageItems.length === 0 ? (
                      <div className="dm-skillEmpty">
                        No matches in this category. Try a different keyword (or click a category with matches on the left).
                      </div>
                    ) : (
                      <motion.div className="dm-skillChips" variants={chipVariants} initial="hidden" animate="show">
                        {stageItems.map((x, idx) => {
                          const hot = idx === skillPulse && (!skillQ || stageItems.length > 1)
                          const match = !!skillQ && x.toLowerCase().includes(skillQ)
                          return (
                            <motion.span
                              key={`${currentGroup?.title}-${x}`}
                              variants={chipItem}
                              className={cx('dm-skillChip', hot && 'dm-skillChip--hot', match && 'dm-skillChip--match')}
                              style={{ '--acc': currentGroup?.accent }}
                            >
                              {x}
                            </motion.span>
                          )
                        })}
                      </motion.div>
                    )}

                    <div className="dm-skillStageFoot">
                      <span className="dm-skillFootDot" style={{ '--acc': currentGroup?.accent }} />
                      <span className="dm-skillFootText">
                        {skillAuto && !skillQ
                          ? `Auto-play ON • scene changes every ${Math.round(SKILL_SCENE_MS / 1000)}s`
                          : 'Auto-play paused • you are in control'}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="dm-skillMarquee">
                  <div className="dm-marquee">
                    <div className="dm-marqueeTrack">
                      <div className="dm-marqueeRow">
                        {skillAll.map((s) => (
                          <span key={`m1-${s}`} className="dm-marqueeChip">
                            {s}
                          </span>
                        ))}
                      </div>
                      <div className="dm-marqueeRow" aria-hidden="true">
                        {skillAll.map((s) => (
                          <span key={`m2-${s}`} className="dm-marqueeChip">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="dm-marqueeHint">Hover to pause the ticker</div>
                </div>
              </div>
            </div>

            <div className="dm-row" style={{ marginTop: 14 }}>
              <button className="dm-btn dm-btn--primary" type="button" onClick={() => scrollTo('education')}>
                Next: Education
              </button>
              <button className="dm-btn dm-btn--ghost" type="button" onClick={() => scrollTo('contact')}>
                Contact me
              </button>
            </div>
          </div>
        </section>

        {/* EDUCATION */}
        <EducationSection scrollTo={scrollTo} />

        {/* CONTACT */}
        <section id="contact" className="dm-section">
          <div className="dm-head">
            <div className="dm-kicker">Contact</div>
            <h2 className="dm-h2">Let’s connect</h2>
          </div>

          <div className="dm-panel">
            <div className="dm-contactGrid">
              <div className="dm-contactCard">
                <div className="dm-cardTitle">Direct</div>

                <div className="dm-contactBlock">
                  <div>
                    <div className="dm-label">Email</div>
                    <div className="dm-contactValue">{CONTACT.email}</div>
                  </div>
                  <div>
                    <div className="dm-label">Phone</div>
                    <div className="dm-contactValue">{CONTACT.phone}</div>
                  </div>

                  <div className="dm-row">
                    <a href={LINKS.linkedin} className="dm-btn dm-btn--ghost dm-btn--link" target="_blank" rel="noreferrer">
                      <LinkIcon />
                      LinkedIn
                    </a>
                    <a href={LINKS.github} className="dm-btn dm-btn--ghost dm-btn--link" target="_blank" rel="noreferrer">
                      <LinkIcon />
                      GitHub
                    </a>

                    {/* Resume: Contact section shortcut (opens new tab) */}
                    <a href={RESUME_URL} className="dm-btn dm-btn--ghost dm-btn--link" target="_blank" rel="noopener noreferrer">
                      <LinkIcon />
                      Resume
                    </a>
                  </div>
                </div>
              </div>

              <div className="dm-contactCard">
                <div className="dm-cardTitle">Message</div>

                <form onSubmit={onSubmitContact} className="dm-form">
                  <div>
                    <div className="dm-label">Name</div>
                    <input
                      className="dm-field"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Your name"
                    />
                  </div>

                  <div>
                    <div className="dm-label">Email</div>
                    <input
                      className="dm-field"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <div className="dm-label">Subject</div>
                    <input
                      className="dm-field"
                      value={form.subject}
                      onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <div className="dm-label">Message</div>
                    <textarea
                      className="dm-field dm-field--area"
                      value={form.message}
                      onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Type your message…"
                    />
                  </div>

                  <div className="dm-row">
                    <button type="submit" className="dm-btn dm-btn--primary">
                      Send
                    </button>
                    <button
                      type="button"
                      className="dm-btn dm-btn--ghost"
                      onClick={() => setForm({ name: '', email: '', subject: '', message: '' })}
                    >
                      Clear
                    </button>
                  </div>

                  {sendState.status !== 'idle' && <div className="dm-status">{sendState.msg}</div>}
                </form>
              </div>
            </div>

            <div className="dm-row">
              <button className="dm-btn dm-btn--ghost" type="button" onClick={() => scrollTo('about')}>
                Back to Top
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Chat */}
      <button className="dm-chatFab" onClick={() => setChatOpen((v) => !v)} aria-label="Open chat" type="button">
        <ChatIcon />
        Ask me
      </button>

      {chatOpen && (
        <div className="dm-chatPanel" role="dialog" aria-label="Chat">
          <div className="dm-chatTop">
            <div>
              <div className="dm-chatTitle">Quick chat</div>
              <div className="dm-chatSub">Ask about experience, projects, skills, education, or contact.</div>
            </div>
            <button className="dm-miniBtn" onClick={() => setChatOpen(false)} type="button">
              Close
            </button>
          </div>

          <div className="dm-chatBody">
            <AnimatePresence initial={false}>
              {chatMsgs.map((m) => (
                <motion.div
                  key={m.id}
                  layout
                  initial={chatRowAnim.initial}
                  animate={chatRowAnim.animate}
                  exit={chatRowAnim.exit}
                  transition={chatRowAnim.transition}
                  className={cx('dm-bubbleRow', m.who === 'me' && 'dm-bubbleRow--me')}
                >
                  <div className={cx('dm-bubble', m.who === 'me' && 'dm-bubble--me')} style={{ whiteSpace: 'pre-wrap' }}>
                    {m.typing ? <TypingDots /> : m.text}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>

          <div className="dm-chatBottom">
            <div className="dm-chatInputRow">
              <input
                className="dm-chatInput"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message…"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    sendChat(chatInput)
                    setChatInput('')
                  }
                }}
              />
              <button
                className="dm-btn dm-btn--primary"
                type="button"
                onClick={() => {
                  sendChat(chatInput)
                  setChatInput('')
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT MODAL (Portal + high z-index so Close works) */}
      {projModal &&
        modalNode &&
        createPortal(
          <AnimatePresence>
            <motion.div
              className="dm-projOverlay"
              style={{ zIndex: 9999 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) closeProject()
              }}
            >
              <motion.div
                className="dm-projModal"
                layoutId={`proj-${projModal.name}`}
                initial={{ scale: 0.98 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.98 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                <div className="dm-projModalTop">
                  <div>
                    <div className="dm-projModalTitle">{projModal.name}</div>
                  </div>

                  <div className="dm-projModalTopRight">
                    {!!projModal.repo && (
                      <a
                        className="dm-miniBtn dm-miniBtn--on"
                        href={projModal.repo}
                        target="_blank"
                        rel="noreferrer"
                        title="Open GitHub repo"
                        style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
                      >
                        GitHub
                      </a>
                    )}

                    <button
                      type="button"
                      className={cx('dm-miniBtn', autoPlay && 'dm-miniBtn--on')}
                      onClick={() => setAutoPlay((v) => !v)}
                      title="Auto-play scenes"
                    >
                      {autoPlay ? 'Pause' : 'Play'}
                    </button>

                    <button type="button" className="dm-projClose" onClick={closeProject} aria-label="Close">
                      <XIcon />
                    </button>
                  </div>
                </div>

                <div className="dm-underline dm-underline--soft" />

                <div className="dm-projModalBody">
                  <div className="dm-sceneRail">
                    <div className="dm-sceneList">
                      {(projModal.bullets || []).map((b, i) => {
                        const on = i === sceneIdx
                        return (
                          <button
                            key={`${projModal.name}-scene-${i}`}
                            type="button"
                            className={cx('dm-sceneBtn', on && 'dm-sceneBtn--on')}
                            onClick={() => {
                              setSceneIdx(i)
                              setAutoPlay(false)
                            }}
                          >
                            <div className={cx('dm-sceneIndex', on && 'dm-sceneIndex--on')}>{i + 1}</div>
                            <div className="dm-sceneText">{sceneTitleFrom(b, i)}</div>
                          </button>
                        )
                      })}
                    </div>

                    <div className="dm-projModalTags">
                      {(projModal.tags || []).map((t) => (
                        <span key={t} className="dm-chip dm-chip--soft">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="dm-scenePane">
                    <div className="dm-scenePaneTop">
                      <div className="dm-scenePaneKicker">
                        Scene {sceneIdx + 1} of {(projModal.bullets || []).length}
                      </div>
                      <div className="dm-sceneProgress">
                        <div
                          className="dm-sceneProgressFill"
                          style={{
                            width: `${Math.round(((sceneIdx + 1) / Math.max(1, (projModal.bullets || []).length)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`scene-${sceneIdx}`}
                        className="dm-sceneCard"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                      >
                        <div className="dm-sceneCardTitle">
                          {sceneTitleFrom((projModal.bullets || [])[sceneIdx], sceneIdx)}
                        </div>
                        <div className="dm-sceneCardBody">{(projModal.bullets || [])[sceneIdx]}</div>
                      </motion.div>
                    </AnimatePresence>

                    <div className="dm-sceneControls">
                      <button
                        type="button"
                        className="dm-btn dm-btn--ghost"
                        onClick={() => {
                          setAutoPlay(false)
                          setSceneIdx((v) => Math.max(v - 1, 0))
                        }}
                        disabled={sceneIdx === 0}
                      >
                        Previous
                      </button>

                      <button
                        type="button"
                        className="dm-btn dm-btn--primary"
                        onClick={() => {
                          setAutoPlay(false)
                          setSceneIdx((v) => Math.min(v + 1, (projModal.bullets || []).length - 1))
                        }}
                        disabled={sceneIdx >= (projModal.bullets || []).length - 1}
                      >
                        Next
                      </button>
                    </div>

                    <div className="dm-modalHint">Tip: Esc closes • ← / → changes scenes</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>,
          modalNode
        )}
    </div>
  )
}
