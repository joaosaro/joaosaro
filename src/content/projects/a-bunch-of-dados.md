---
schemaType: CreativeWork
workflow:
  title: How the agents work
  text:
    - >-
      Each story runs through an agentic workflow in Claude Code. An orchestrator hands each stage to
      specialised skills: research, writing and charts. Then a reviewer agent, with fresh context and a
      different model, checks the numbers against their sources.
    - 'I stay in the loop: the lemon dots are the points where the agents stop and I decide.'
  stages:
    - by: Orchestrator
      name: Angles
      line: Proposes a few ways into the topic.
      decision: I choose the angle
    - by: Research skills
      name: Research
      line: Gather official data, with a source for every number.
    - by: Writing skills
      name: Build
      line: Turn the findings into text, charts and a page.
      decision: I approve the findings and charts
    - by: Reviewer agent
      name: Review
      line: Checks the facts, the reasoning and the charts.
    - by: Orchestrator
      name: Publish
      line: Runs the final checks and prepares the pull request.
      decision: I decide what gets published
---

## What it is

Short visual stories about Portugal, in Portuguese, for anyone curious. Each one takes a question, such as how many years of salary a home costs, and answers it with charts made from official numbers. The sources are always there to explore.

## What I did

I choose the questions, check the findings and decide what gets published. I also work on the site, the charts, the scripts that turn official data into each story, and the agent workflow that connects them.

## Why I made these choices

The chart comes first, so the idea is clear at a glance, and the text adds the context. Each story lives in the code next to its data, so every number can be traced and updated. Observable Plot draws the everyday charts, and D3 gives the special ones room to play.
