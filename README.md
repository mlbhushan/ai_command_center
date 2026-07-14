# OpsFlo - AI Command Center (Demo)

A button-triggered **AI Command Center** that lives on a faithful clone of the
OpsFlo Home page. It surfaces the day's highest-impact operational issues -
over-budget jobs, unactioned inspection failures, idle crews, stuck tickets, and
safety/compliance flags - each with a plain-English *why*, the money at stake,
**factor chips**, and an agent-executable **recommended next step**.

**One shared item pool; the persona lens varies the data three ways** (never
splits it): it **re-ranks** by a role-weighted composite score, **relevance-filters**
each item into your focus list vs. a collapsed *"Also flagged - not your focus"*
section, and **reframes** the *why* / chips / recommendation per role. Switching
lens changes the item count, total exposure, ordering, and copy - Ops sees 7
items (\$44.6k), Safety just 4 (\$27.1k) with the Westgate permit at #1.

Built per `OpsFlo_AI_Command_Center_PRD.md` (v1.1), styled entirely in the
**Frest** design system (Bootstrap 5 base, IBM Plex Sans, primary `#5A8DEE`).
All data is synthetic and the agent execution is simulated.

## Run

```bash
npm install
npm run dev      # opens http://localhost:5173
npm run build    # production build in dist/
npm run preview  # preview the production build
```

## Demo script

1. Click **AI Command Center** (top bar, badge `8`) to slide the drawer in.
2. Under the default **Ops** lens: 7 items in focus, Oakmont's blocking
   inspection at `#1`, total exposure `$44,600`, with Cedar under **Also flagged**.
3. Flip the **Viewing as** lens **Ops → Safety**: the summary counts animate down
   to `4 items · $27,100`, the list re-ranks (Westgate permit `$1,500` jumps to
   `#1`), most items drop into **Also flagged**, and shared cards *reframe* - e.g.
   Oakmont reads "blocks drywall Fri" for Ops but "junction-box clearances… code
   defect" for Safety. **Finance** instead shows 6 items with Riverside `$12,400`
   first; **Client Success** leads with the SLA ticket.
4. Expand **Also flagged - not your focus** to see the below-threshold items
   (muted) - e.g. the Ops-only North Yard crew that no other lens surfaces.
5. **View details** expands supporting evidence (budget bars, failed-inspection
   checklist, ticket timeline, idle-crew cost, lapsed-permit compliance grid).
6. **Execute with agent** → confirmation → scripted step progress →
   green "done" → the item settles into **Handled today** and total exposure
   decrements.
7. Filter chips slice by category; the `⋯` menu offers **Snooze** / **Dismiss**.
8. Clear everything to reach the **"You're all caught up"** state.
9. **Reset demo** (button, or `Shift+R`) restores all items and the default lens
   for a clean re-run.

## Structure

```
src/
  data/
    opsflo.js            # Home page mock data (nav, technicians, tracker, jobs)
    commandCenter.js     # Synthetic issue items (factors + chips), personas, categories
    scoring.js           # Composite priority score + persona re-ranking
  components/
    home/                # TopBar, NavMenu, LeftColumn, RightColumn
    commandCenter/       # CommandCenterButton, CommandCenterDrawer,
                         #   ItemCard, ItemDetails
  styles/
    opsflo.css           # Home clone, Frest-tokenized
    commandcenter.css    # Drawer + card states + persona lens + factor chips
  index.css              # Frest design tokens + primitives
```

## Design tokens (Frest)

Primary `#5A8DEE` · Success `#39DA8A` · Danger `#FF5B5C` · Warning `#FDAC41`
· Info `#00CFDD` · Secondary `#69809A` · Dark `#495563` · Body bg `#f3f4f4`
· Font `IBM Plex Sans` · Card shadow `0 2px 14px rgba(38,60,85,.16)`.
Icons via Boxicons (the Frest icon set).
