---
title: Scenario Planning for Safer Public Spaces
summary: "A DASA-funded platform that helps security planners model threats to public spaces on real maps, run simulations and produce evidence reports."
members: [israel]
type: professional
confidential: false
date: 2024-11
published: false
featured: false
tech:
  [
    Angular,
    Node.js,
    PostgreSQL,
    MongoDB,
    AWS,
    Infrastructure as code,
    Azure DevOps (CI/CD),
    Ordnance Survey maps,
    Unreal Engine,
  ]
links:
  caseStudy: https://www.niaxo.co/case-studies/scenario-planning-for-safer-public-spaces/
---

### Problem

Protecting places the public can freely walk into, such as stations, stadiums and high streets, has traditionally depended on scarce specialist expertise. Planning exercises are expensive to run and hard to repeat, so preparing for a threat often comes down to a room full of experts and their judgement on the day.

The Defence and Security Accelerator (DASA) funded Niaxo to change the economics of that work: a scenario-planning platform that lets a non-specialist operator do what previously needed those experts.

### Approach

I was on the project from the beginning and worked across the whole stack over a two-year R&D programme, delivered in thirty-three two-week sprints with retrospectives throughout.

**What the platform does:**

- **Scenarios from expert knowledge:** Planners compose a scenario from a curated knowledge catalogue and versioned expert playbooks, so specialist knowledge is captured once and reused many times.
- **Real places:** Scenarios sit on Ordnance Survey mapping, so planners pick a real location and its surroundings.
- **Simulation:** Scenarios run through pluggable simulation models, including generative synthetic data and a 3D crowd simulation on a games engine. The simulation runs headless in the cloud, with parameters such as crowd size and timing scripted for each run.
- **Evidence reports:** Each run produces a report, so decisions are backed by repeatable analysis rather than judgement alone.

**My part:**

- **Full stack, as part of a close team:** Working alongside colleagues I got on really well with, I contributed to and learned from every aspect of the platform, from the scenario builder and maps to the simulation runs and reports. That meant working across the Angular frontend, the Node.js backend, and data in PostgreSQL and MongoDB.
- **Cloud and delivery:** After the first deployment, I became more involved with the AWS infrastructure, which was defined as code from day one. I started by working alongside our Solutions Architect, and grew into setting up and debugging the CI/CD pipelines in Azure DevOps and investigating issues directly in AWS.
- **Testing and debugging:** I wrote tests and tracked down issues across the frontend, backend and deployments.
- **Tech lead:** I led the team as Tech Lead for several sprints, setting development priorities with the Scrum Master.
- **Demos:** I ran the demo of the platform's first version for national security stakeholders, and showcased it to potential clients on the Niaxo stand at DSEI 2023, the defence and security exhibition at ExCeL London.

### Outcome

The platform was delivered across multiple funded phases, with live demonstrations to the customer community throughout the programme. It showed that planning for public-space security can be repeatable and evidence-based without a room full of specialists for every exercise.

For me, it was two years of building a product from an empty repository to a working platform: contributing across the stack as part of a great team, growing into the cloud and delivery side, leading sprints and explaining the product to people who might use it.
