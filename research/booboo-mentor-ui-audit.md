# Booboo mentor and interface audit — December 23, 2026

## Changes

- Added a bottom-right chat icon using the approved illustration. The sleeping cat remains above the wordmark as a second entry point. Both launch the same conversation.
- Added a dismissible, one-time-per-tab “A little sleepy… Need help?” prompt after four seconds. It skips active forms, open dialogs and visitors already scrolling, disappears after ten seconds, and does not repeat after dismissal or opening chat. Reduced-motion preferences are respected.
- Kept the dock inside mobile safe areas and hid it while any dialog is open. Added bottom page clearance so footer actions remain scrollable. Fixed a mobile header alignment issue that could clip Hide cat when sign-in is unavailable.
- Shortened the ranking disclosure title, footer blurb, directory link, funding calculator instructions/result and guest-tracker status. Kept ranking methodology, source dates, missing-data states, aid/SAT limitations, binding-ED explanations, account deletion text and privacy details because they affect decisions.
- Reworked the server prompt around experienced admissions mentoring: direct answers, priorities, reasons, one to three next steps and at most one useful follow-up. Booboo remains identified as an AI guide and does not claim to represent an admissions office.
- Added a generated reference index of 200 LAC and 200 university records from existing public data. This is not new verification or complete coverage of every policy. At most two recently named schools supply context; historical years, nulls, conflicts and verification labels are preserved. University-specific UI-only exceptions are not inferred when missing from these source records.
- Added clickable source links from server-selected directory records, rather than trusting model-generated URLs. No profile, saved notes or documents are appended to the model request.

## Validation

Worker authentication/request-limit tests pass, including reference lookup, missing aid averages, official source URLs, acronym matching and a false-match check for state names. Browser checks cover the bottom-right dock, first-visit prompt, dismissal/reload behavior, mobile bounds, hidden controls during dialogs, reduced motion and existing tracking/account flows.

Two synthetic real-model samples were checked through the existing free Cloudflare account. A Pomona query used the recorded cycle/date and no-merit policy while acknowledging the snapshot; a ten-day application scenario prioritized recommendations and aid deadlines. These examples are not live school verification or a quality/capacity guarantee. No paid service was enabled.
