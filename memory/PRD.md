# My Strength Coach — PRD

## Original Problem Statement
AI fitness coaching webapp by Dr. Ashu (India's first plant-based bodybuilder, Fit India Movement). Generates safe, personalized, science-based, time-efficient workout plans for users 14–60. Multi-step intake (basics, experience, goals/targets, duration/location/equipment, medical conditions). Plan output: greeting, session overview, safety notice (when applicable), warm-up table, main workout table (Exercise/Muscle/Sets/Reps/Tempo/Rest/HowTo), cool-down table, closing motivation, disclaimer, PDF/PNG downloads. Mobile responsive (Android & iPhone). Tone: warm, motivational, Indian-context aware, Hinglish-friendly.

## Stack & Architecture
- **Backend**: FastAPI + MongoDB + emergentintegrations LlmChat (Claude Sonnet 4.5 via EMERGENT_LLM_KEY)
- **Frontend**: React + Tailwind + shadcn/ui + lucide-react + sonner; html2canvas + jspdf for downloads
- **Auth**: None — anonymous session_id in localStorage (`msc_session_id`)
- **Design**: Dark/black background (#050505) with green text/accents (#22C55E / #4ADE80). Bebas Neue headings + Manrope body.

## User Personas
1. Busy professional (25–45) wanting time-efficient plans
2. Beginner / first-time exerciser
3. Injury-recovery / post-pregnancy users
4. Plant-based / Fit India enthusiasts
5. Intermediate gym-goers & athletes

## Implemented (Feb 2026)
- Multi-step intake form with validation (age 14–60, goal/target requirements, conditional equipment list)
- AI plan generation via Claude Sonnet 4.5 with JSON-schema prompt
- Severe medical condition detection → red doctor-notice banner + safer alternatives
- Plan persistence per session in MongoDB
- PlanResult page with tables for warm-up / main workout / cool-down + closing quote + disclaimer
- PDF + PNG export of the plan
- History page (list / open / delete)
- Mobile-first responsive layout, sticky header
- Dr. Ashu philosophy quote on landing + closing

## Backlog
### P1
- "New Plan" pre-fills last intake values for quick re-generation
- Share plan via public link
- Daily streak / consistency tracker
### P2
- Email plan via Resend integration
- AI image generation per exercise (Gemini Nano Banana)
- Native PWA install prompt
- User account + cross-device sync (Emergent Google Auth)
- Hindi / Hinglish toggle
