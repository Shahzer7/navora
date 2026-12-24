# Shavora interface improvements — December 16, 2026

| Priority | Drawback | Implemented change |
| --- | --- | --- |
| 1 | Long opening delays the college search | Short heading, one sentence, one action; removed repeated path cards and promotional notes. Tulip has a single entrance with reduced-motion support. |
| 2 | Dense comparison hides useful choices | Compact college cards; application round including RD, international merit, top rank and sourced city filters. Shared URL filters survive reload. Glass controls retain readable backgrounds. |
| 3 | Application and decision dates can be confused | Separate notification fields and section. Selected-round notifications appear on cards and the deadline comparison. Unverified notifications remain explicit. |
| 4 | Official evidence is hard to reach | Dedicated Common Data Set link in cards, comparison and college details when located. Aid/SAT, document requirements and source caveats expand on demand. |
| 5 | A saved list cannot show application progress | Existing saved IDs migrate into My applications. Choose a round, progress stage, personal due date and notes. Personal deadlines are clearly separate from published application dates. Removed download controls from both interfaces. |

## Other requirements and remaining limitations

- All 200 records remain available. City coverage is 25/200; the city selector shows coverage and can include unverified locations. Sources are stored per location. Additional cities need official-address verification.
- Decision calendars are transcribed for three colleges: Wellesley, Barnard and Bates. These notification rows do not independently identify the entry year; confirm in the applicant portal. Remaining colleges are not assigned guessed notification dates.
- H6 means remain available for 12 colleges and C9 SAT for 14. Remaining CDS, aid, SAT and document research is unfinished. SAT values refer to enrolled score submitters across citizenships; aid means refer to aided nonresident undergraduates.
- CDS links appear only where an official report has been located. Otherwise the interface states “CDS not yet located.”
- Tracker data stays in browser storage. It does not sync, submit applications, verify portal status or send reminders. Clearing site storage removes it. Browser storage failures show a notice.
- Full screen-reader and real-device testing remain advisable. Native keyboard controls, focus styles, reduced-motion rules and mobile checks are retained.
- Local Chrome launch was blocked by the execution environment. A Chromium workflow checks card rendering, filters, details, tracker restoration, mobile bounds at 320/390px, glass styling, reduced motion and removed download controls.
- Local archival JSON/CSV remain in the repository for maintainability; there are no user-facing download controls.

Developed by Hasan Nawaz Shahzer · Designed by Jannatul Ferdous Rawha.
