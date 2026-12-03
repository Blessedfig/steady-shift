# Steady Shift Clean (sub-app)

A version of Steady Shift for small residential cleaning businesses, built on the same core as the care app (`/app/`)
and the bookstore starter: the `h()` element builder, hash router, "View as" role tiers, switchable modules
(`SSApp.register`), CSV and calendar helpers, and the same light, soft design system (`styles.css`).

Live at `/clean/`. Try-it version: data is saved in the browser (localStorage key `ss-clean-v1`). Sign-in and shared
data are the next step (Supabase, like `/app/`).

| File | What it does |
|---|---|
| `shell.js` | Core: state, router, tiers (Cleaner, Team lead, Owner), simple big-button home for cleaners, modules screen |
| `jobs.js` | Today, Schedule (double-booking check, two-week new-hire pairing, fill from regular days, .ics), visit checklist by room, arrive/finish times, three trust questions, client visit summary, Report something (blame-free wording), Client homes |
| `trust.js` | Trust plan (house rules, calm "something is missing" steps, insurance basics), Keys and codes custody log, How we clean playbook, Ask the owner |
| `hire.js` | Trusted hiring: pipeline, character interview with listen-for notes, questions to avoid, reference script, Wisconsin record checks (CCAP, WORCS, FCRA, Fair Employment Act), paid trial clean, decision |
| `money.js` | True cost per clean, cost of a hire, costs and write-offs log with CSV |
| `grow.js` | Growth guides: first hire (WI), insurance, cash vs loan vs investor, home vs rented space, pricing, which rules apply |

Facts checked December 3, 2026 (IRS 2026 mileage 72.5¢; WI workers' comp rule from DWD WKC-13328-P; WI UI on first $14,000).
Nothing here is legal, tax or insurance advice.
