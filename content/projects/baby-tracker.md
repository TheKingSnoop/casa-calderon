---
title: Baby Tracker
summary: "A full-stack web app for logging a newborn's feeds and nappy changes, built in about a week."
members: [cristhyan, israel]
type: personal
date: 2026-06
published: false
featured: true
tech:
  [
    Angular 19,
    Angular Material,
    Node.js,
    Express 5,
    MongoDB (Mongoose),
    Render,
    GitHub Copilot,
  ]
---

### Problem

When the baby arrived, we needed to track every feed and nappy change. At almost every doctor's appointment, the first questions were how often the baby was feeding and how often the nappy was being changed: pee, poo or both. Paper notes and phone memos didn't work at 3am. They were hard to share between two tired parents, and they couldn't quickly answer _"When did they last feed?"_

We tried existing apps, but most were bloated with features we didn't need, and the better ones were behind a paywall. We wanted something simple that did exactly what we needed, that we owned, and that we could start using straight away.

### Approach

Israel started on the backend API and Cristhyan on the Angular frontend. By the end we were both working across the whole stack. We gave ourselves a tight deadline: a usable product in days, not weeks.

**Working with AI, on our terms.** We used GitHub Copilot to move faster, but not from a blank page. First we agreed on a way of working and built the first core features by hand: the project structure, the route and business-logic split, the API response format and the component patterns. Once that foundation was in place, Copilot had clear examples to follow. New features came out consistent with our existing code, so we got the speed without losing control of how the app was organised.

**What we built:**

- **Fast entry:** A single form logs the time, feed type, amount and nappy type (pee, poo or both). A "use current time" button means most entries take a few taps.
- **Time since last feed:** The API sorts each day's entries and works out the time since the last feed in UK time. It's shown at the top of the screen, so the most important question is answered at a glance.
- **Full editing:** Entries can be edited in a dialog or deleted, with snackbar confirmations. Mistakes made half-asleep are easy to fix.
- **Weekly charts:** A MongoDB aggregation pipeline gathers the last seven days into daily feed and nappy counts, broken down by type. The frontend shows these as charts.
- **Data model:** Each day is one MongoDB document holding an array of entries. Fetching a day takes one query, and individual entries are edited with positional `$set` and `$pull` updates.
- **Deployment:** Both frontend and backend are hosted on Render. The free tier puts the server to sleep when idle, so we added a `/wake-up` endpoint and a loading state to hide the cold start. CORS is restricted to an allow-list of origins set through environment variables.

### Outcome

We had a working app on our phones within about a week of starting, and we used it every day for the first four months. It became our go-to at doctor's appointments. Instead of trying to remember, we opened the app and showed exactly how often the baby was feeding and how many nappies had been changed, by type. Once the weekly charts were added, the patterns were obvious at a glance.

Building something we needed ourselves kept the scope tight: every feature came from a real moment of need, not a hypothetical one. It was also good practice in shipping quickly while keeping the code clean, in working as a pair across two repos, and in using AI tools to speed up development without giving up control of the codebase.
