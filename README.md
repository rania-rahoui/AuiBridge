# AUIBridge

**Your exchange journey, organized in one place.**

AUIBridge helps Al Akhawayn University (AUI) students plan an exchange semester. Students discover and compare partner universities, get AI-suggested course equivalencies, send them to their school coordinator, and follow a roadmap of deadlines and documents.

CSC 3324 Software Engineering · Fall 2026 · Al Akhawayn University

[Live application](https://auibridge.onrender.com) · [Testing guide](docs/TESTING.md) · [Data notes](docs/DATA_NOTES.md)

## The problem

Exchange information is scattered across many websites, some partner universities have incomplete course equivalencies, approvals take time, and questions to advisors can go unanswered. AUIBridge brings the process into one guided journey and keeps humans in charge of every official decision.

## Users and roles

| Role | What they can do |
|---|---|
| **Student** | Register with an `@aui.ma` email, follow the exchange journey, ask the AI assistant, receive notifications |
| **School coordinator** (SSE, SBA, SHSS) | Approve, reject or undo course requests for their school, and manage AUI course descriptions |
| **OIP staff** | Manage partner universities, import course catalogs, answer escalated questions, review planned-leave requests, follow student progress, create staff accounts |

## Features

### Student journey

1. **Profile:** major, year, semester, region, GPA, budget, past exchanges and main focus.
2. **Discover:** filter universities by region, program and budget, with GPA eligibility applied. Students can add an ISEP choice or request a new planned-leave university.
3. **Compare:** exchange type, tuition paid at AUI and abroad, monthly costs and semester total, in Moroccan dirhams (MAD).
4. **Match courses:** AI suggests equivalent partner courses with a score and an explanation.
5. **Review:** matches go to the school coordinator. Students can also propose a course themselves, with its description and a link, and follow each decision.
6. **Roadmap:** deadlines and a document checklist for the chosen university, country and program. Upcoming deadlines can be exported to a calendar file (.ics) with a reminder one week before.
7. **Dashboard:** destination, approved courses, document progress, costs and next steps.

### Across the platform

- **AI assistant** that answers from AUIBridge data and escalates uncertain questions to OIP.
- **AI catalog import** that lets OIP fill a course list from a web page or PDF, then check it.
- **Notifications** for coordinator decisions and OIP replies.
- **Saved progress**, so students can log out and continue later.
- **Student search** for OIP, by name, email, major or destination.
- **Show/hide password** on the login page.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| Backend | Node.js, Express 5 (REST API) |
| Database | PostgreSQL, hosted on Neon |
| Authentication | JSON Web Tokens, bcrypt password hashing, server-side role checks |
| AI | Google Gemini API or Anthropic Claude API |
| Deployment | Render |

## Architecture

AUIBridge uses a layered client-server architecture:

- **Presentation (`client/`):** a React single-page app.
- **Application (`server/`):** an Express API organized into routes, middleware and services.
- **Data:** a PostgreSQL database.

![AUIBridge architecture](docs/architecture.png)

This separates the interface, business rules and data. Role checks and AI keys stay on the server, and all AI calls go through one service, so the provider can be changed by configuration.

### Database tables

| Table | Stores |
|---|---|
| `users` | Students, coordinators and OIP staff |
| `universities` | Partner universities and student-submitted choices |
| `host_courses` | Partner university courses |
| `aui_courses` | AUI courses and descriptions |
| `equivalences` | Course requests and decisions |
| `journeys` | Each student's saved progress |
| `questions` | Student questions, including escalated ones |
| `faq` | OIP answers the assistant can reuse |
| `notifications` | In-app notifications |

## AI integration

All AI logic is in `server/src/services/ai.js`. Choose the provider with `AI_PROVIDER`.

- **Course matching:** the server first looks for an earlier approval. Otherwise the AI compares the AUI course description with the partner's courses and, if needed, searches the university's catalog on the web. Scores run from 0 to 100, scores below 50 show as "No match", and results are cached for 30 days.
- **Catalog import:** the AI reads a catalog page or PDF and fills a course list for OIP to check.
- **Assistant:** answers using platform data and escalates to OIP when it is not confident.
- **University details:** AI web search for deadlines, documents and costs is built but currently turned off in the interface.
- **Fallback:** without a working AI provider, matching uses keyword overlap on stored courses and assistant questions go to OIP.

**The AI only recommends. The coordinator makes the official decision.**

## Project structure

```text
AuiBridge/
├── client/src/
│   ├── App.jsx, Login.jsx, AuthContext.jsx, api.js
│   └── journey/          Screens and screen logic
├── server/src/
│   ├── index.js, db.js, seed.js
│   ├── data/             Starting courses and universities
│   ├── middleware/       Authentication and role checks
│   ├── routes/           One file per feature
│   └── services/ai.js    AI integration
├── docs/                 Architecture, testing and data notes
├── package.json
└── render.yaml
```

## Getting started

**Prerequisites:** Node.js 20.19+ or 22.12+, npm, and a PostgreSQL database (a free Neon database works). An AI API key is optional.

```bash
git clone https://github.com/rania-rahoui/AuiBridge.git
cd AuiBridge
npm run install:all
cp .env.example server/.env    # then edit server/.env
```

Start the backend and frontend in two terminals:

```bash
npm run dev:server    # http://localhost:4000
npm run dev:client    # http://localhost:5173
```

Open http://localhost:5173. Tables and starting data are created when the server first starts.

To reset the database (**this deletes application data**):

```bash
npm run seed --prefix server -- --reset
```

### Environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Long random string used to sign login tokens |
| `AI_PROVIDER` | `gemini` (default) or `claude` |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini settings |
| `ANTHROPIC_API_KEY`, `CLAUDE_MODEL` | Claude settings |
| `PORT` | Backend port (default `4000`) |
| `STAFF_PASSWORD` | Initial password for the seeded staff accounts |

Never commit `.env` files, passwords or API keys.

## Deployment

1. Create a PostgreSQL database on [Neon](https://neon.tech) and copy its connection string.
2. Get an API key from [Google AI Studio](https://aistudio.google.com) or the [Anthropic Console](https://console.anthropic.com).
3. On [Render](https://render.com), choose **New → Web Service** and select this repository (region Frankfurt, Node, free instance).
4. Set the build command to `npm run build` and the start command to `npm start`.
5. Add the environment variables: `DATABASE_URL`, `JWT_SECRET` (a long random string), `STAFF_PASSWORD`, `AI_PROVIDER`, your AI key and `NODE_VERSION` = `20`. To use Claude, set `AI_PROVIDER` to `claude`.

The repository also has a `render.yaml` for **New → Blueprint**, but Render may ask for a card to use Blueprints.

On Render's free plan, the first visit after a period of inactivity can be slow.

## Accounts

Students register in the app with an `@aui.ma` email. These staff accounts are created on first start, using `STAFF_PASSWORD`:

- `oip@aui.ma`
- `coordinator.sse@aui.ma`
- `coordinator.sba@aui.ma`
- `coordinator.shss@aui.ma`

## How to test the app

Open https://auibridge.onrender.com (the first load can take about a minute). The staff password is given in the project report.

1. **Student:** click "Create an account" and sign up with any @aui.ma email (for example test.student@aui.ma). Choose the major Computer Science.
2. **Discover and compare:** shortlist 2 universities (for example University of Texas at Austin and Universidad Carlos III de Madrid), then compare them and choose one.
3. **Course matching:** add 2 or 3 AUI courses (for example CSC 3326 and CSC 3351) and run the matching. Send one match to the coordinator. If a course says "Can't compare", click "Propose a course" in Review and approval.
4. **Roadmap:** check the deadlines and documents, and click "Add deadlines to my calendar".
5. **Coordinator:** log out and log in as coordinator.sse@aui.ma. Open the request, compare both syllabi and approve or reject it with a comment.
6. **Student again:** log back in as the student and check the notification and the decision.
7. **OIP:** log in as oip@aui.ma. Open "Student progress" and search for the student, answer questions in "Student questions", and open "Partner universities" to see or edit a university.

More detailed test cases are in [docs/TESTING.md](docs/TESTING.md).

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Service and AI status |
| POST | `/api/auth/register`, `/api/auth/login` | Public | Register, log in |
| GET | `/api/auth/me` | Signed in | Current user |
| GET | `/api/universities` | Signed in | List universities |
| POST | `/api/universities/custom` | Student | Add a university choice |
| GET | `/api/aui-courses` | Signed in | List AUI courses |
| POST, PUT | `/api/aui-courses`, `/api/aui-courses/:id` | Coordinator | Add or update AUI courses |
| GET, PUT | `/api/journey` | Student | Load or save progress |
| POST | `/api/match` | Student | Match courses |
| POST | `/api/equivalences`, `/api/equivalences/propose` | Student | Submit or propose equivalencies |
| GET | `/api/equivalences/mine` | Student | Own requests |
| GET | `/api/equivalences/review` | Coordinator | Requests to review |
| PATCH | `/api/equivalences/:id` | Coordinator | Approve, reject or undo |
| POST | `/api/questions/ask` | Student | Ask the assistant |
| GET | `/api/questions/mine` | Student | Own questions |
| GET, PATCH | `/api/questions`, `/api/questions/:id` | OIP | List and answer questions |
| GET, PATCH | `/api/oip/university-requests`, `/api/oip/university-requests/:id` | OIP | Planned-leave requests |
| GET | `/api/oip/partners` | OIP | List partners |
| PATCH | `/api/oip/partners/:id/confirm` | OIP | Confirm a partner |
| GET, POST, PUT | `/api/oip/universities`, `/api/oip/universities/:id` | OIP | View, add or edit universities |
| POST | `/api/oip/ai-courses`, `/api/oip/ai-suggest` | OIP | AI catalog import and suggestions |
| GET | `/api/oip/students` | OIP | Student progress |
| GET, POST | `/api/oip/staff` | OIP | Staff accounts |
| GET | `/api/notifications` | Signed in | List notifications |
| POST | `/api/notifications/seen` | Signed in | Mark as seen |

## Data

AUI course codes, titles and credits come from the AUI Academic Catalog 2024–2025. The starting data includes ten partner universities: Korea University, Universidad Carlos III de Madrid, Technical University of Munich, University of Texas at Austin, Montana State University, West Virginia University, University of Dayton, Lakehead University, Rollins College and Willamette University. Sources and gaps are described in the [data notes](docs/DATA_NOTES.md).

## Limitations and future work

- The starting dataset covers a limited set of universities and disciplines.
- Some course descriptions are summaries, not full syllabi.
- AI matches can be wrong and need human review.
- AI quotas can limit requests.
- Some costs are estimates, and deadlines need regular verification.

Planned improvements include more universities and courses, better matching, automated data checks, coordinator and OIP analytics, and multilingual support.
