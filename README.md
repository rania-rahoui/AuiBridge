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

| Table
