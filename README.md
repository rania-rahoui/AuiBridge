# AUIBridge

AUIBridge helps Al Akhawayn University (AUI) students plan an exchange semester, step by step. Students build a profile, discover and compare partner universities, match their AUI courses with an AI, send the matches to their school coordinator, and follow a roadmap of deadlines and documents made for their university. Coordinators make the official course decisions, and OIP staff answer the questions the AI could not answer and approve new planned leave universities.

CSC 3324 Software Engineering, Fall 2026. The interface follows the team's "Journey" prototype from the HCI & UX/UI Winter Intensive.

**Live app:** [_add the Render link here_](https://auibridge.onrender.com)

![Architecture diagram](docs/architecture.png)

## The problem

Students preparing an exchange depend on the OIP section of the AUI portal. Its list of past approved courses sometimes has mistakes, some partner universities have no approved courses at all, approval requests take a long time, and emails to advisors are sometimes not answered. Information about deadlines, costs and documents is spread across partner websites. AUIBridge puts it all in one guided journey, speeds up course equivalence with AI, and gives every question a clear path to an answer.

## Users and roles

| Role | What they do in AUIBridge |
|---|---|
| **Student** | Creates an account with an @aui.ma email, goes through the 7-step exchange journey (below), chats with the AI assistant, gets notifications |
| **School coordinator** (SSE, SBA, SHSS) | Reviews course requests for their school with the AI's match score, reasoning and both course descriptions; approves, rejects (with a comment) or undoes a decision; keeps the AUI course descriptions of their school up to date |
| **OIP staff** | Adds and edits partner universities (with AI web search to fill in deadlines, documents and costs), answers questions the AI escalated (and can "teach" the answer to the AI), approves new planned leave universities, creates staff accounts |

## Main features

**Student journey (7 steps)**
1. **Welcome and profile:** major, year, semester, preferred region, GPA, monthly budget, past exchanges, main focus.
2. **Discover universities:** search and filter by region, program (Bilateral, ISEP, Planned leave) and budget; only universities that accept the student's GPA are shown. Students can add their ISEP choice, or ask OIP to approve a new planned leave university.
3. **Compare universities:** shortlist side by side: bilateral exchange type (full, partial, tuition only), what is paid to AUI and what is paid abroad, tuition tier, monthly costs, total for the semester.
4. **AI course matching:** the student builds a wish list of AUI courses. For each one, AUIBridge shows if it was approved before at that university; otherwise the AI compares the AUI syllabus with the partner catalog and suggests the closest course with a match score and a short explanation.
5. **Review and approval:** AI matches are sent to the school coordinator; the student follows each decision.
6. **Application roadmap:** deadlines for the chosen university and semester (with sources), and a document checklist that depends on the university, the country and the program.
7. **Dashboard:** destination, courses officially approved, documents ready, monthly cost, what to do next.

**Across the app**
- **AI assistant** (floating button): answers from AUIBridge's own data; if it is not sure, the question goes to OIP and the answer comes back as a notification and in the chat.
- **Notifications** for coordinator decisions, OIP answers and OIP decisions on new universities.
- **Progress is saved** on the server, so students can log out and continue later.

**OIP and coordinators**
- **Partner university editor:** OIP adds a university with its details, deadlines, documents and course list. **"Import courses with AI"** reads a catalog web page or PDF (filtered by subject for big catalogs) and fills the course list for OIP to check. (A "Fill in with AI search" option for deadlines and documents is built in `services/ai.js` but turned off in the interface for now.)
- **Student progress:** OIP sees every student's major, destination, current step, course requests and documents.
- **AUI courses:** each school coordinator can add courses and paste the official descriptions, which the AI compares with partner courses.
- **Staff accounts:** OIP creates coordinator and OIP accounts. Students can only create student accounts.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, DM Sans, inline styles from the prototype |
| Backend | Node.js, Express 5 (REST API) |
| Database | PostgreSQL (hosted on Neon) |
| Auth | JSON Web Tokens, bcrypt password hashing, role checks on every route |
| AI | Google Gemini API or Anthropic Claude API (chosen with `AI_PROVIDER`), with a keyword fallback |
| Hosting | Render (one web service serves both the API and the built React app) |

## Software architecture

AUIBridge uses a **layered client-server architecture** with three tiers:

- **Presentation tier (client/):** a React single-page app. `useJourney.js` holds the screen logic and calls the API; `JourneyView.jsx` draws the screens.
- **Application tier (server/):** an Express REST API split into routes (one file per feature), middleware (JWT and role checks) and services (the AI service).
- **Data tier:** a PostgreSQL database. External AI providers are called only from the AI service.

**Why this pattern:**

- **Separation of concerns.** UI, business rules and data are separate, so the team could work on screens and API in parallel.
- **Security.** Role checks happen on the server (`requireRole`), not only in the UI. AI keys stay on the server and never reach the browser.
- **Replaceable parts.** All AI calls go through one service file, so switching between Gemini and Claude is one environment variable, and a keyword fallback keeps the app working if the AI is down.
- **Simple deployment.** A REST API plus a single-page app runs as one free web service with one link.

### Database tables

`users` (student, coordinator, oip) · `universities` (partners, plus universities students add) · `host_courses` (partner catalog with syllabi) · `aui_courses` · `equivalences` (course requests and decisions) · `journeys` (each student's saved progress) · `questions` · `faq` (answers OIP taught the AI) · `notifications`

## AI integration

All AI logic is in `server/src/services/ai.js`.

- **Course matching** (`POST /api/match`): for each AUI course on the wish list, the server first checks if it was approved before at that university. If not, the AI compares the AUI description with the university's course list in AUIBridge (`findBestMatch`). If there is no good match there, the AI **searches the university's catalog on the web** (`searchPartnerCourses`, using Gemini's Google Search grounding or Claude's web search), and the course it finds is saved with its link, so coordinators and OIP can check it. Every match has a 0 to 100 score and a short reason; scores under 50 are shown as "No match". Results are cached for 30 days to save AI requests. The AI never approves anything: the coordinator decides.
- **University details for OIP** (`POST /api/oip/ai-suggest`, `suggestUniversity`): the AI searches the web for the university's exchange pages and suggests city, language, deadlines (with their source), required documents and cost estimates. OIP reviews and saves.
- **Assistant** (`answerQuestion`, used by `POST /api/questions/ask`): the server builds a context from the database (universities, deadlines, costs, approved courses, the student's profile, and answers OIP taught the AI). The model must answer only from that context and say when it is not confident. Unconfident questions are escalated to OIP.
- **Fallback:** if no API key is set or the API fails, matching uses a keyword-overlap score on the stored course list, the web search is skipped, and the assistant escalates to OIP. The UI says when the keyword method was used.
- **Limits:** Gemini's free tier allows only a limited number of requests (and web searches) per day. When the limit is reached, AUIBridge shows a clear message and keeps working without AI.

## Project structure

```
auibridge/
├── client/                      React frontend
│   └── src/
│       ├── App.jsx              Login or the main app
│       ├── Login.jsx            Log in / create account
│       ├── AuthContext.jsx      Login state
│       ├── api.js               API helper (adds token, handles errors)
│       └── journey/
│           ├── useJourney.js    Screen logic and API calls
│           ├── JourneyView.jsx  All screens (student, coordinator, OIP)
│           └── css.js           Style helper
├── server/                      Express backend
│   └── src/
│       ├── index.js             App setup, serves the built frontend
│       ├── db.js                Postgres connection and schema
│       ├── seed.js              Starting data (AUI courses, partners, staff accounts)
│       ├── data/                AUI course catalog and partner university list
│       ├── middleware/auth.js   JWT and role checks
│       ├── routes/              auth, universities, aui-courses, match, equivalences,
│       │                        journey, questions, oip, notifications
│       └── services/ai.js       Gemini / Claude integration
├── docs/architecture.png
├── render.yaml                  Render deployment config
└── package.json                 Root build and start scripts
```

## Run it locally

You need Node.js 18+ and a Postgres database (a free Neon database works).

```bash
npm run install:all                     # install backend and frontend
cp server/.env.example server/.env      # then fill in DATABASE_URL, JWT_SECRET and an AI key
npm run dev:server                      # backend on port 4000 (creates tables and starting data)
npm run dev:client                      # in a second terminal: frontend on port 5173
```

Open http://localhost:5173. To wipe the database and start again from the starting data: `npm run seed --prefix server -- --reset`.

## Deploy (Neon + Render)

1. **Database:** create a free project on [neon.tech](https://neon.tech) (region: Frankfurt) and copy the connection string.
2. **AI key:** get a Gemini key from [Google AI Studio](https://aistudio.google.com/apikey) (free tier), or a Claude key from [console.anthropic.com](https://console.anthropic.com) (paid).
3. **Render:** on [render.com](https://render.com), choose **New > Blueprint** and select this repository. Fill in `DATABASE_URL`, `GEMINI_API_KEY` (or set `AI_PROVIDER` to `claude` and fill `ANTHROPIC_API_KEY`) and `STAFF_PASSWORD` (the first password of the staff accounts).
4. Open the `.onrender.com` link when the build finishes. On Render's free plan the app sleeps after 15 minutes without visits, so the first load after that can take about a minute.

## Accounts

- **Students** create their own account on the login page with an `@aui.ma` email.
- **Staff accounts** created on the first start (password = `STAFF_PASSWORD`): `oip@aui.ma` (OIP), `coordinator.sse@aui.ma`, `coordinator.sba@aui.ma`, `coordinator.shss@aui.ma`. OIP can add more staff accounts in the app.

**Data sources:** AUI course codes, titles and credits come from the AUI Academic Catalog 2024-2025; descriptions are short summaries that coordinators can replace with the full syllabi. The app launches with ten partner universities listed on AUI's exchange portal (Korea University, Universidad Carlos III de Madrid, Technical University of Munich, University of Texas at Austin, Montana State University, West Virginia University, University of Dayton, Lakehead University, Rollins College, Willamette University). They come with 188 courses across computer science, business and humanities/social sciences, collected from each university's official catalog pages (see docs/DATA_NOTES.md for what is covered and what is missing), plus deadlines and required documents where the university publishes them, and every course and university keeps the links it came from. Living costs are the official figure where the university publishes one (UT Austin), otherwise a rough estimate marked as such. All costs are shown in Moroccan dirhams (MAD). OIP adds more universities in the app, and can import a course list from a catalog web page or PDF with AI.

## API overview

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | /api/auth/register, /api/auth/login | public | Create a student account, log in |
| GET | /api/auth/me | any | Current user |
| GET | /api/universities | any | Partner universities (with approved courses) and the ones the student added |
| POST | /api/universities/custom | student | Add an ISEP choice or request a planned leave university |
| GET | /api/aui-courses | any | AUI course catalog |
| GET, PUT | /api/journey | student | Load / save the student's journey |
| POST | /api/match | student | AI course matching for the wish list |
| POST | /api/equivalences | student | Send an AI match to the coordinator |
| GET | /api/equivalences/mine | student | My requests and decisions |
| GET | /api/equivalences/review | coordinator | Requests for my school |
| PATCH | /api/equivalences/:id | coordinator | Approve, reject or undo |
| POST | /api/questions/ask | student | Ask the AI assistant |
| GET | /api/questions/mine | student | My questions and answers |
| GET, PATCH | /api/questions, /api/questions/:id | oip | Escalated questions, answer (and teach the AI) |
| GET, PATCH | /api/oip/university-requests[/:id] | oip | New planned leave universities |
| GET, PATCH | /api/oip/partners[/:id/confirm] | oip | Partner list, mark information as checked |
| GET, POST | /api/notifications, /api/notifications/seen | any | Notifications |
| GET, POST, PUT | /api/oip/universities[/:id] | oip | Read, add and edit a partner university with its deadlines, documents and courses |
| POST | /api/oip/ai-suggest | oip | AI web search for a university's details |
| GET, POST | /api/oip/staff | oip | Staff accounts |
| POST, PUT | /api/aui-courses[/:id] | coordinator | Add or edit AUI courses of their school |


