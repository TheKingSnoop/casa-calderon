---
title: Climate and Heritage Dashboards for UNESCO Sites
summary: "A bilingual survey platform that helps UNESCO sites in the UK gather consistent evidence on how climate change affects their heritage."
members: [israel]
type: professional
confidential: false
date: 2024-07
published: true
featured: false
tech:
  [Angular, Elasticsearch, Kibana, AWS, Amazon Cognito, Azure DevOps (CI/CD)]
links:
  caseStudy: https://www.niaxo.co/case-studies/climate-and-heritage-dashboards/
---

### Problem

Climate and heritage data in the UK is spread across many organisations. The people who look after UNESCO sites rely on national datasets they often can't easily reach, and nobody had a clear picture of how climate change is being measured across these landscapes.

The UK National Commission for UNESCO wanted to change that, starting with three pilot sites that between them cover every kind of designation: North Devon Biosphere, Fforest Fawr Geopark and Hadrian's Wall World Heritage Site.

### Approach

I joined the project at Niaxo in July 2024, when the funded phase began, and worked on it until November 2024. For this first phase we were a team of five: myself and another software engineer, a senior engineer, our director, and an AWS Solutions Architect. Alongside a data audit of national and local stakeholders, we built the platform that would collect the evidence.

- **A custom survey platform:** Off-the-shelf survey tools had been inflexible on earlier work, so we built our own: an Angular single-page app with a REST API, storing answers in Elasticsearch so results could be analysed in real time without exporting anything. I worked mostly on the frontend and also contributed to the backend.
- **English and Welsh:** Fforest Fawr is in Wales, where communication needs to be in both languages. I built the multi-language support, with a language toggle across the whole app and the survey itself, translated by the Geopark's official translation service.
- **Security and access:** Users could share sensitive information about their organisations, so we added multi-factor sign-in (one-time codes from an authenticator app, via Amazon Cognito) and role-based access for administrators, national bodies and site teams. I worked on both as part of the team.
- **Built to the Government Service Standard:** The wider Niaxo team ran the project to the Government Service Standard, through discovery, alpha and beta with the Commission and the pilot sites, and led the accessibility testing against WCAG 2.1 AA and the security scanning of every change.
- **Deployment:** I was involved in deploying the platform, at first through Azure DevOps pipelines deploying to AWS in the London region, so all data stayed in the UK.
- **Working with our geospatial expert:** I worked closely with our cartographer, mostly as a facilitator: in meetings I helped match what the sites needed with what our team could deliver, and reported back to the team on what had been agreed.

### Outcome

The survey platform went live in English and Welsh for the three pilot sites and their stakeholders, and the evidence it gathered fed into the next phases: a data catalogue, threat assessment dashboards and an open-source toolkit for each site, which Niaxo delivered into 2025.

For me, it was a lesson in building for real users who aren't technical: small things like a clear explanation of why sign-in needs a second step, or being able to answer in your own language, made a real difference to whether people took part.
