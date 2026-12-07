---
title: Invoice Generator
summary: A full-stack web app that turns monthly invoicing into a few taps, reusing saved client details and producing consistent PDF invoices on any device.
# Israel confirmed (2026-12-04): Cris led the frontend, Israel the backend,
# Marcy the documentation. Their father approved the write-up.
members: [cris, israel, marcy]
type: personal
# The month the repo was created
date: 2025-07
published: false
tech:
  [
    TypeScript,
    Angular,
    Angular Material,
    SurveyJS,
    Node.js,
    Express 5,
    MongoDB (Mongoose),
    JWT,
    Playwright,
    AWS S3,
    Docker,
    Render,
    Notion,
  ]
links:
  repo: https://github.com/TheKingSnoop/project-a
  live: https://project-a-test.onrender.com/
---

### Problem

We built this app for our parents. Our father works with several clients and writes invoices for each of them every month. He used to do it in Word: copying an old document, then editing the names, addresses, dates and amounts by hand. Across many documents that was slow and laborious, it was easy to make mistakes, and the invoices didn't always look the same.

We wanted to give our parents a tool that remembered the details for them, kept every invoice in the same format, and worked from a phone as well as a computer. It was also another chance to test and develop our skills as a team, by building something genuinely useful.

### Approach

**Clear roles.** Cris led the frontend, Israel led the backend, and Marcy focused on documentation. Towards the end, the app was mostly owned by Cris and Israel.

**Decisions written down.** We used Notion as our shared reference: we logged decisions, features, functions and API endpoints, and agreed the code format, templates and structure to follow. Anyone picking up a task could see how things were meant to be done.

**Save once, reuse every month.** The user's own details, bank details and clients are saved to their account. When they start a new invoice and pick a client, the API pre-fills the form with everything it already knows, so only what changes each month needs typing: the reference, the date and the items.

**What we built:**

- **Guided invoice form:** Built with Angular and SurveyJS, the form walks through the invoice step by step: your details, who it's billed to, the invoice details, the items and the bank details. Each step is validated as you go.
- **Calculated totals:** Each item has a description, price and quantity. The app works out the subtotal, optional VAT and the final total, so there are no sums to get wrong.
- **PDF invoices:** The Node.js and Express API renders each invoice from one standard template and uses Playwright to turn it into a PDF. Every invoice comes out in the same format.
- **Secure storage on AWS S3:** The PDFs are stored in a private S3 bucket. Downloads use pre-signed links that expire after an hour, so an invoice is never publicly available.
- **Manage invoices:** Invoices can be viewed, edited and deleted from the account, and saved clients can be added or removed.
- **Accounts:** Passwords are hashed with bcrypt, and invoice routes are protected with JSON Web Tokens, with an Angular route guard and HTTP interceptors on the frontend.
- **Any device:** A responsive Angular Material interface works on mobile and desktop. The API runs in a Docker container on Render, which installs the browser Playwright needs to make the PDFs.

### Outcome

Both our parents have been using the app for their monthly invoices for three months now. Invoicing went from editing Word documents one by one to filling in a short, pre-filled form. Reusing saved details makes each invoice faster and cuts out copy-and-paste mistakes, and every invoice now has the same standard format. Because it's a web app, invoices can be created, found and downloaded from any device.

**What we'd do differently.** We should have put the app in front of our users much sooner. It was ready for a trial version well before we shared it, but we kept spending time on making it look good and run efficiently. When our parents did try it, their feedback showed us the changes that really mattered. Next time we'll get a first version to real users early, so their feedback shapes the work from the start.
