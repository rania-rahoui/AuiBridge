# AUIBridge

AUIBridge helps Al Akhawayn University (AUI) students plan an exchange semester, step by step. Students build a profile, discover and compare partner universities, match their AUI courses with an AI, send the matches to their school coordinator, and follow a roadmap of deadlines and documents made for their university. Coordinators make the official course decisions, and OIP staff answer the questions the AI could not answer and approve new planned leave universities.

CSC 3324 Software Engineering, Fall 2026. The interface follows the team's "Journey" prototype from the HCI & UX/UI Winter Intensive.

**Live app:** https://auibridge.onrender.com

![Architecture diagram](docs/architecture.png)

## The problem

Students preparing an exchange depend on the OIP section of the AUI portal. Its list of past approved courses sometimes has mistakes, some partner universities have no approved courses at all, approval requests take a long time, and emails to advisors are sometimes not answered. Information about deadlines, costs and documents is spread across partner websites. AUIBridge puts it all in one guided journey, speeds up course equivalence with AI, and gives every question a clear path to an answer.

## Users and roles

| Role | What they do in AUIBridge |
|---|---|
| **Student** | Creates an account with an @aui.ma email, goes through the 7-step exchange journey (below), chats with the AI assistant, gets notifications |
| **School coordinator** (SSE, SBA, SHSS) | Reviews course requests for their school with the AI's match score, reasoning and both course descriptions; approves, rejects (with a comment) or undoes a decision; keeps the AUI course descriptions of their school up to date |
| **OIP staff** | Adds and edits partner universities (and can import their course lists with AI), answers questions the AI escalated (and can "teach" the answer to the AI), approves new planned leave universities, creates staff accounts |

## Main features

**Student journey (7 steps)**
1. **Welcome and profile:** major, year, semester, preferred region, GPA, monthly budget, past exchanges, main focus.
2. **Discover universities:** search and filter by region, program (Bilateral, ISEP, Planned leave) and budget; only universities that accept the student's GPA are shown. Students can add their ISEP choice, or ask OIP to approve a new planned leave university.
3. **Compare universities:** shortlist side by side: bilateral exchange type (full, partial, tuition only), what is paid to AUI and what is paid abroad, tuition tier, monthly costs, total for the semester.
4. **AI course matching:** the student builds a wish list of AUI courses. For each one, AUIBridge shows if it was approved before at that university; otherwise the AI compares the AUI syllabus with the partner catalog and suggests the closest course with a match score and a short explanation.
5. **Review and approval:** AI matches are sent to the school coordinator; the student can also propose a course themselves, with its description and a link. The student follows each decision.
6. **Application roadmap:** deadlines for the chosen university and semester (with sources), which can be exported to a calendar file (.ics) with a reminder one week before, and a document checklist that depends on the university, the country
