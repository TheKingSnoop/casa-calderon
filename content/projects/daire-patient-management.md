---
title: Daire - Patient Management System
summary: "A proof-of-concept patient management system for a psychology practice in Catalonia."
members: [israel]
type: professional
confidential: true
date: 2026-03
published: false
featured: true
tech:
  [
    Angular 15,
    Angular Material,
    SurveyJS,
    Node.js,
    Express,
    MongoDB Atlas (Mongoose),
    AWS S3,
    Puppeteer,
    JWT,
    Render,
    GitHub Copilot,
  ]
---

### Problem

[Daire](https://dairepsicologia.com/es/) is a psychology practice whose team of professionals works with children, adolescents and families. All of their patient information lived in handwritten notes and an Excel spreadsheet. The spreadsheet was saved on a USB stick and passed between staff.

That setup had real problems:

- **No single source of truth:** Copies of the spreadsheet drifted out of date, and nobody could be sure they had the latest version.
- **Sensitive data at risk:** Clinical records on a portable USB stick, with no access control or audit, are a serious data protection risk.
- **Slow admin:** Working out sessions, payments and outstanding balances meant cross-referencing paper notes against the spreadsheet by hand.
- **Scattered documents:** Consent forms, reports and genograms were stored separately from the patient record they belonged to.

The practice approached me to modernise how they record and manage patient data.

### Approach

I designed and built the full stack on my own, as a proof of concept that models how the practice actually works. It covers a patient's journey from their first visit through every session, coordination meeting and payment, all behind secure, role-based access.

**What I built:**

- **Patient records:** One profile per patient holds personal details, guardians, school, treatment types, assigned professionals, diagnosis, notes and full history. Each patient gets a unique code automatically, and the patient list is paginated, searchable and filterable.
- **Clinical workflow:** Structured forms cover first visits, sessions, clinical reports and coordinations, meaning meetings with schools and other professionals. Every entry can be viewed, edited or deleted from the patient's profile.
- **Form-driven design:** Forms are defined as JSON schemas and rendered with SurveyJS. The practice's paperwork can change without rewriting the UI, which matters at a stage where requirements are still being shaped with the client.
- **Digital consent:** Patients sign the data protection consent form digitally. The backend uses Puppeteer to render it as a PDF and stores it in AWS S3, attached to the patient record.
- **Secure document storage:** Documents and genograms are uploaded to a private S3 bucket and opened through short-lived pre-signed URLs, so files are never publicly accessible.
- **Roles and permissions:** Logins use JWT and bcrypt, with two roles: administrators and professionals. Route guards, permission directives and server-side role checks keep sensitive views, such as practice-wide session analysis, admin-only. Professionals get their own "My patients" and "My sessions" views.
- **Session security:** An inactivity timer warns users before their session expires and logs them out automatically if they don't respond. This matters on shared clinic computers.
- **Payments and reporting:** Each session records its payment method and status. Admins can see payment summaries and session analysis across the practice, filter by professional, month or treatment, and export the results to CSV.

**How I worked:** I released in monthly iterations, tracked tasks in Trello and put every change through a GitHub pull request. Each release was demoed to the practice, and their feedback shaped the next one. Towards the end I brought in GitHub Copilot to speed up the newer features, building on patterns already established in the codebase.

### Outcome

The proof of concept was trialled by around 20 members of staff, using a realistic dataset of about 900 dummy patient records. That was enough to test the system at the scale of a real working practice without exposing any real patient data. In one place, staff could find a patient's full history, clinical notes, signed consent and payments. Admin work that used to mean hours of cross-referencing came down to a filter and an export.

The practice gave very positive feedback, and the next step is a polished, production-ready version built on what the proof of concept taught us. That version will tighten security further for real clinical data, and I plan to build it with Claude as my AI pair programmer.

This project taught me how to turn a non-technical client's real workflow into software. That meant learning their vocabulary, which happens to be Spanish and Catalan. It meant designing around sensitive health data from day one, and iterating closely with the people who use the system every day.
