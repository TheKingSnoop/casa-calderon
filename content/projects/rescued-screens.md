---
title: Rescued Screens
summary: A 2012 Nexus 7 brought back as the family's shared to-do list, fed by Google Calendar and run by a small server on the home network.
members: [israel]
type: personal
# Started December 2026; the move to a Raspberry Pi is next.
date: 2026-12
published: false
tech:
  - Node.js
  - Express
  - EJS
  - Google Calendar API
  - Open-Meteo
  - ES5 JavaScript
# Photos are cropped to the tablet. The stand photo and the screenshot are
# from demo mode (DEMO_TASKS=true): made-up tasks and weather.
images:
  - src: /images/israel/rescued-screens-before-1280.webp
    alt: "The Nexus 7 lying on a table among loose cables before the project, on its lock screen with the battery at 8% and the clock reset to 00:02 on Saturday 1 January."
  - src: /images/israel/rescued-screens-stand-1280.webp
    alt: "The Nexus 7 standing upright in a wooden stand between two house plants, showing the today list: the date, a large clock, the weather line and six tasks, one ticked off."
  - src: /images/israel/rescued-screens-today-1280.webp
    alt: "The today list on a dark screen: Wednesday, December 30, 5 to do, a large clock and a weather line. Below are five unticked tasks, the first marked overdue since December 28, and one ticked task, crossed out, with an Undo button."
---

### Problem

We had two retired tablets in a drawer: a 2012 Nexus 7 stuck on Android 5.1.1 and Chrome 95, and a Surface 2 running Windows RT with Internet Explorer 11. Both screens still worked well, so instead of recycling them I wanted to give each one a single useful job. The first job: a shared household to-do list that we add to from our phones and tick off on the tablet, because that's quicker than getting a phone out.

The catch was the browsers. The Surface couldn't even load a modern secure test page, so the usual approach of a hosted web app was out.

### Approach

- **A home server does the hard work:** a small Node server on the home network makes all the secure calls to Google and sends the tablets plain HTML. The displays hold no credentials, and the server is never exposed to the internet.
- **Google Calendar as the database:** tasks are all-day events on a shared "Home tasks" calendar, so the family adds them with an app we already use. A service account can edit that one calendar and nothing else.
- **Written for 2012-era browsers:** HTML rendered on the server with Express and EJS, ES5 JavaScript with `XMLHttpRequest`, no CSS grid or variables, polling instead of WebSockets, and large, high-contrast tap targets.
- **Ticking off feels instant:** a tap crosses the task out straight away and saves in the background, restoring it with a message if saving fails. Ticked tasks slide to the bottom a couple of seconds after the last tap, so rows don't jump between quick taps.
- **Real-life calendar rules:** overdue tasks from the last two weeks come first, a repeating chore only changes that day's copy, and the server, not the tablet's clock, decides what "today" is.
- **Small extras:** a weather line from Open-Meteo (free, no key), and the page reloads itself when its files change, so the tablet never needs touching after an update.

### Outcome

The Nexus 7 now opens the list full screen from a Home screen icon. A task added on a phone shows up within 30 seconds, and ticking it on the tablet shows on our phones. Next, the server moves from my laptop to a Raspberry Pi 4 so it runs all day, and then the Surface 2 gets its own job.
