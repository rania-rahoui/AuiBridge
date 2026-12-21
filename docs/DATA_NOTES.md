# Starting data: what is included and what is missing

Use this for the "limitations" part of the report.

## What the app launches with
- 64 AUI courses from the three schools (SSE, SBA, SHSS), from the AUI Academic Catalog 2024-2025.
- 10 partner universities from AUI's exchange portal, with 188 partner courses in total.
- Every partner course keeps the link to the official page it came from.

| University | Courses | CS | Business | Humanities / social sciences |
|---|---|---|---|---|
| Korea University | 17 | yes | yes | no |
| UC3M (Madrid) | 22 | yes | yes | yes (communication, sociology, politics) |
| TUM (Munich) | 13 | yes | yes | no |
| UT Austin | 21 | yes | yes | yes (psychology, communication) |
| Montana State | 22 | yes | yes | yes (psychology, public speaking) |
| West Virginia University | 14 | yes | yes | no |
| University of Dayton | 25 | yes | yes | yes (psychology, communication) |
| Lakehead University | 13 | yes | no | no |
| Rollins College | 23 | yes | yes | yes (economics, public speaking, psychology) |
| Willamette University | 18 | yes | no (only economics found) | yes (economics, psychology) |

## Limitations and why
1. **Not the full catalogs.** Each university offers hundreds of courses. We loaded the ones AUI students are most likely to match (core CS, business core, intro psychology and communication). Loading everything by hand was not realistic in the project time, and most courses would never be matched.
2. **Short descriptions, not full syllabi.** Course descriptions are short summaries of the official catalog text. Real equivalence decisions need the full syllabus, so coordinators can replace them in the app.
3. **Some subjects are missing.** We could not find public course lists for Lakehead's business and humanities courses, for business at Willamette, or for humanities at Korea University, TUM and WVU. Students in those areas will see "Course list not in AUIBridge yet" until OIP imports the list (PDF or web page import).
4. **Some credits are missing.** Lakehead, Rollins and TUM pages did not show credits for every course.
5. **Deadlines.** Only 4 universities publish clear exchange deadlines online (Korea University, UC3M, TUM, UT Austin). The others show "not known" instead of a made-up date.
6. **Living costs are estimates.** Only UT Austin publishes an official figure. The other costs are rough estimates by the team, converted to MAD at about 10.8 MAD per euro, and labelled as estimates in the app.
7. **Some sources are older or third-party.** A few pages are archived catalogs (Rollins major maps) or a partner school's page about the university (USC's page for Korea University's business courses). The link is always shown so a coordinator can check it.
8. **Data gets old.** Catalogs change every year. OIP can edit any university, and the "last checked" date shows how fresh each one is.
