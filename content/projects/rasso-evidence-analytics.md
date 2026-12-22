---
title: Digital Evidence Analytics for RASSO Investigations
summary: "An Elastic prototype that brings mixed digital evidence into one searchable place, with Kibana timelines and visuals for police investigators."
members: [israel]
type: professional
confidential: false
date: 2024-07
published: true
featured: false
tech: [Elasticsearch, Kibana]
links:
  caseStudy: https://www.niaxo.co/case-studies/rasso-investigations-elastic-digital-evidence-analytics-mobile-devices/
---

### Problem

In rape and serious sexual offences (RASSO) investigations, a lot of the evidence lives on mobile phones. Investigators often receive it as static PDF extracts from forensic tools: long documents that are slow to read, hard to search and impossible to cross-reference with other sources. When the stakes are this high, that means slower investigations and more of a victim's private life being read than the case needs.

A police force wanted to see whether a search and analytics platform could do better.

### Approach

In summer 2024, in the early stages of this work, I was part of a small team at Niaxo: myself, another full-stack developer and an Elastic specialist. Our goal was to show what the Elastic platform could do with this kind of evidence.

- **Mixed data into one place:** The police provided a synthetic sample dataset, a deliberately messy mix of structured and unstructured data, like real device extractions. No real case data was used. We loaded it into Elasticsearch and queried across all of it at once.
- **An evidence timeline:** My main focus was a timeline that puts events from different sources in order, so an investigator can follow what happened when, instead of jumping between documents.
- **Custom visualisations:** We built Kibana dashboards and visualisations so investigators could search, filter and spot patterns without needing to know how Elasticsearch works underneath.
- **Hands-on workshop:** We delivered a workshop at a police force headquarters where every detective got a case to solve using the tool. We set up a series of challenges designed to take them through as much of it as possible, from searching and filtering to the timeline and dashboards.

### Outcome

The feedback from the workshop was very positive. Working through a realistic case, the detectives found the visuals easy to understand, and what stood out most was the ability to pull structured and unstructured data from many sources into one platform and see it all together. That shifted the focus from the timeline alone to bringing every source into one searchable view.

Niaxo's later work for a government client built on this direction: integrating forensic extraction tools with Elastic, precise searches and redactions for court disclosure, and alignment with the Unified Cyber Ontology so forces can share data across regions. Optimising these workflows aims to help raise prosecution rates and improve outcomes for survivors.

For me, it was a lesson in how much the right way of presenting data matters: the same evidence becomes far more useful when people can see it in one place.
