---
title: Seen It
summary: A movie review app where users rate and review films, keep a watchlist and browse each other's profiles.
# From the GitHub contributors: Marcy, Cris and Israel. All three approved the write-up (2026-12-11).
members: [marcy, cris, israel]
type: personal
# The month the repo was created
date: 2023-07
published: true
tech:
  [
    React,
    Material UI,
    Node.js,
    Express,
    MongoDB (Mongoose),
    JWT,
    TMDB API,
    AWS Amplify,
    AWS EC2,
    AWS Elastic Beanstalk,
    Render,
    Trello,
  ]
links:
  repo: https://github.com/TheKingSnoop/imdb-project-ui
  live: https://main.d1lodbms672x7t.amplifyapp.com/
---

### Problem

Seen It was the first project the three of us built together. Before taking on anything bigger as a team, we wanted to find out a few things: could we work well together, would we enjoy it, and what could we learn from each other? We also wanted to understand each other's strengths.

We picked a movie rating app because films are something we already share. We watch them together and always have opinions about what we've seen, so it was a project we'd want to use ourselves. Keeping it fun mattered too: we were all working full-time, and a project we enjoyed was one we'd keep coming back to after work.

### Approach

**Clear roles, shared code.** Cris led the frontend, Marcy led the backend, and Israel led the database, deployment and project management. Each of us was accountable for our own area, but we all contributed across the full stack, so everyone got a chance to learn what the others were doing. We mixed solo coding with pair and mob programming.

**Choosing a stack to stretch us.** We agreed on a mix of tools we weren't all confident with yet. The aim was to challenge ourselves and add new tools to the team, not just to reach for what we already knew. It was also the first time Israel introduced the others to AWS. He set up AWS Amplify to deploy the frontend, and hosted the API first on an EC2 instance, then on Elastic Beanstalk, to explore AWS while staying in the free tier. Both worked, and we later moved the API to Render's free plan.

**Ways of working first.** The start was a little clunky, as it was our first time working as a team. We invested time early in agreeing how we'd work: guidelines for our code, and policies for how changes were integrated and deployed. We planned on a Trello board: together we discussed and listed what needed to be done, then Israel created the tickets and managed the board, and we all picked up cards. Informal stand-ups kept us in sync, and had to stay flexible around our jobs. Every change went through a pull request, across two repos: one for the frontend and one for the API.

**What we built:**

- **Search:** Anyone can search for films and see brief details about each one. A Node.js and Express API fetches the films and their details from the TMDB API, including top-rated and genre lists.
- **Your own film diary:** You need an account to rate and review. Users who sign up can add films they've seen with a rating, a written review, the date they watched it and whether it's a favourite. "My Movies" keeps them all in one place, with its own search.
- **Watchlist:** Films to see next can be saved to a personal watchlist.
- **Profiles:** Each user has a profile with their favourite film, quote and genre, and a film-character avatar. A users page lets you browse everyone else's profiles and see their reviews.
- **Accounts:** Sign-up is validated on the server, passwords are hashed with bcrypt, and routes that change data are protected with JSON Web Tokens. Users, reviews and watchlists are stored in MongoDB with Mongoose.
- **Frontend:** A responsive React app built with Material UI, with Formik and Yup for forms, film carousels and a dark mode.

### Outcome

Working on and off over about eight months, we got the app working end to end and deployed it, then shared it with friends and family. Seeing people actually use our fun project was a great feeling.

It also answered the questions we started with. We work well together, we enjoyed it, and we came away knowing each other's strengths, which has shaped how we've teamed up on projects since. Juggling it alongside full-time jobs wasn't easy, but picking something fun kept us going.

**What we'd do differently.** We were a little too eager to jump into the code. Even though we had an Agile manifesto, the scope was never clearly defined. It made us think hard about the main purpose of the app, and taught us how much a clear purpose matters: it's what makes a product stand out.

**What's next.** Our skills have grown a lot since then, and we're keen to pick Seen It up again, to make it more robust and add new features. The one we're most excited about is a weekly watch-together: each week one person picks a film, and everyone else commits to watching it, together or apart, then rating it and writing a short review.
