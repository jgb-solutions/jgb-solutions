# JGB Solutions

@AGENTS.md

Section 5 of AGENTS.md has the current state of the site (AdSense review, projects page rules, the redesign). The redesign plan is `docs/PLAN-redesign.md` and what's left is in `docs/TODO-redesign.md` (tick items off as they're done). Keep both up to date when things change.

Workflow: branch per change, PR, merge with a merge commit once checks and the Vercel preview are green (pushing to `main` deploys to production). Commit and push only when asked. The redesign lives on the `site-revamp` branch; don't merge it into `main` before the user approves it.

## Architecture picture

`architecture/` holds a one-page picture of how this repo works, shown in the README. Any change to the
architecture (hosting or the deploy path, data stores, services, outside sources, scheduled jobs, or
how this repo connects to our other apps) updates the SVG and re-renders the PNG **in the same PR**
(steps in `architecture/README.md`). The ready line to Control Center says
`Architecture: updated` or `Architecture: unchanged`. This repo is public: keep the picture public-safe
(no internal hostnames or IPs, limits or budgets, sign-in or token details, secret or env names, server
names or sizes).
