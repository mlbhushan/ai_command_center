# PRD - OpsFlo AI Command Center

**Document status:** Draft v1.2 (demo build)
**Owner:** Product
**Surface:** OpsFlo Home (web)
**Build type:** Demo / prototype with synthetic data
**Last updated:** July 13, 2026
**v1.1 changes:** Prioritization expanded from dollar-only to a multi-factor composite score with role-based (persona) weighting; added a Safety & compliance category; updated the item card (factor chips), IA (persona lens selector), synthetic data model, scope, and the Section 17 appendix.
**v1.2 changes:** Persona lenses now vary the data, not just card order - a single shared item pool with per-persona relevance filtering (count + exposure recompute per persona) and per-persona reframing (why-it-surfaced, factor chips, recommended step). Added §9D, revised the §11 data model and resolution logic, updated §6.2 and §12, and expanded §17 with per-lens relevance/reframing tables.

---

## 1. Summary

The **AI Command Center** is a triage surface that lives on the existing OpsFlo Home page. A manager opens it and immediately sees the *small number of things that actually need them today*, ranked by a **composite impact score** - dollars at stake plus urgency, blast radius, and risk - and **weighted to their role**. The surfaced items are over-budget jobs, unactioned inspection failures, idle crews, stuck tickets, safety/compliance flags, and similar operational leaks. Each item comes with a plain-English explanation of why it surfaced, the money at stake, the factors that drove its rank, and a **recommended next step** that the OpsFlo agent can execute on the manager's behalf.

The core promise: *replace the daily habit of hunting through dashboards, reports, and tabs with one ranked list of "here's what matters most right now, why it matters, and what to do about it."*

For this build, the Command Center is a **button-triggered panel** that sits on top of the current OpsFlo Home page. It is populated entirely with **synthetic/dummy data** for demo purposes. Visual styling must match the existing OpsFlo page (colors, typography, spacing, component library, iconography) - reference screenshots will be provided and should be copied faithfully.

---

## 2. Background & Problem

Operations managers in field-heavy businesses (construction, facilities, field services, property maintenance) run on fragmented information. The signals that cost real money - a job creeping past budget, a failed inspection nobody actioned, a crew sitting idle on the clock, a ticket stuck for days - are spread across separate screens, reports, and inboxes. By the time a manager notices, the money is often already gone.

Today in OpsFlo, a manager must:
- Open multiple modules (Jobs, Inspections, Scheduling, Tickets) to piece together status.
- Mentally rank what matters, usually by recency or gut feel rather than by real impact.
- Manually decide and execute the fix (reassign a crew, escalate a ticket, notify a client).

**The gap:** OpsFlo has the underlying data but does not *prioritize* it or *recommend action*. Managers spend the first hour of their day doing triage a machine could do in seconds - and different roles (Finance, Ops, Safety) each need that triage weighted differently.

### Problem statement
> Managers can't quickly see, in one place, the highest-impact operational problems that need them *today* - weighted the way their role actually cares about them - nor act on them without manual multi-step work across modules.

---

## 3. Goals & Non-Goals

### Goals
1. Give managers a **single ranked view** of the day's highest-impact issues, sorted by a **composite score** (dollars, urgency, blast radius, risk, confidence) rather than dollars alone.
2. Make each item **self-explanatory**: what it is, why it surfaced, how much money is at stake, how urgent it is, and *which factors drove its rank*.
3. Attach a **concrete recommended next step** to every item.
4. Let the manager **trigger the agent** to execute (or draft) that next step from within the panel.
5. Support **role-based weighting (personas)** so the same shared pool of issues re-ranks, filters, and reframes for Finance, Ops, Safety, etc. - defaulting to the logged-in user's role, with the ability to preview other lenses.
6. Ship as a **non-disruptive addition** to the existing Home page - a button + panel, matching current styling.
7. Be fully demoable with **synthetic data** and scripted, believable outcomes, including a persona switch that visibly changes the list (order, which items show, and how they're framed).

### Non-Goals (for this demo build)
- Real backend integration or live data pipelines (data is synthetic/mocked).
- Building the agent's actual execution engine - we simulate execution with realistic UI feedback.
- Full settings/configuration surface for thresholds and weighting rules (a lightweight stub is acceptable).
- Mobile-native app version (responsive web is nice-to-have, desktop-first is required).
- Historical analytics, trends, or reporting dashboards.
- Real role-based access control - persona lenses only **re-weight, filter, and reframe ranking**; they do not gate data, permissions, or edit rights.

---

## 4. Target Users & Personas

**Primary persona - "Dana, the Ops Manager"** (the demo default lens)
- Oversees 15-40 active jobs and 8-20 crews across multiple sites.
- Starts the day wanting to know: *what's on fire, what's holding things up, and what's costing me right now?*
- Time-poor, financially accountable, comfortable delegating routine actions if she trusts the recommendation.
- Success for Dana = fewer surprises, less time triaging, faster action on the things that matter.

**The Command Center also supports other personas as ranking lenses** (same shared pool, re-weighted/filtered/reframed - see §9B and §9D): Finance/Controller, Project Manager, Safety/QA/Compliance, Client Success/Account Manager, and Executive/Owner. In the demo, the persona switch defaults to **Ops (Dana)** and can be flipped to show the list change for another role.

**Secondary (view-only in demo):** Executive/Owner who wants a glanceable read on how many high-impact issues exist and the total exposure across the portfolio.

---

## 5. Where It Lives - Entry Point & Surface

### 5.1 Trigger
- The Command Center is opened via a **button on the existing OpsFlo Home page**.
- Placement: top of the Home page, in the primary action row / header region (exact position to match screenshot layout - e.g. near existing primary buttons or the page title bar).
- **Button label:** `AI Command Center` (with an accompanying icon - sparkle/AI glyph consistent with OpsFlo's icon set).
- **Attention affordance:** the button shows a **count badge** of items needing attention today for the current persona (e.g. a small pill reading `8`) and, when high-severity items exist, a subtle colored dot or accent so it reads as "you have things to look at." Badge styling must match existing OpsFlo badge/notification components.

### 5.2 Panel behavior
- Clicking the button opens the Command Center as an **overlay panel** on top of Home. Two acceptable patterns (pick per screenshot fit):
  - **Right-side slide-over drawer** (preferred): slides in from the right, ~480-560px wide on desktop, with a dimmed scrim over the rest of the page. Best for a "focus on the list" feel without leaving Home.
  - **Centered modal / expanding card**: if the existing OpsFlo design language favors modals.
- The underlying Home page stays mounted behind the scrim; closing the panel returns the manager exactly where they were.
- **Dismiss:** close via an `X` in the panel header, clicking the scrim, or pressing `Esc`.
- Panel is **scrollable** if the list exceeds the viewport; the header and summary bar (including the persona lens selector) remain sticky.

> **Styling note:** All panel chrome - header, buttons, cards, chips, typography, elevation/shadows, corner radii, and color tokens - must be lifted from the provided OpsFlo screenshots so the Command Center feels native to the product, not bolted on.

---

## 6. Information Architecture

The panel has three stacked regions:

```
┌───────────────────────────────────────────────┐
│  HEADER                                         │
│  "AI Command Center"        [Refresh] [X]       │
│  Good morning, Dana - 8 things need you today   │
├───────────────────────────────────────────────┤
│  SUMMARY BAR (sticky)                           │
│  Total exposure today: $49,700                  │
│  Viewing as: [ Ops ▾ ]  ← persona lens selector │
│  [All] [Over-budget] [Inspections] [Idle crews] │
│  [Stuck tickets] [Safety]   ← filter chips      │
├───────────────────────────────────────────────┤
│  PRIORITIZED LIST (scrollable)                  │
│   ▸ Item card (rank #1, highest composite score)│
│   ▸ Item card (rank #2)                          │
│   ▸ Item card (rank #3)                          │
│   ...                                            │
│   ▾ Also flagged - not your focus (collapsed)   │
└───────────────────────────────────────────────┘
```

### 6.1 Header
- Title: `AI Command Center`.
- Greeting line: contextual, e.g. `Good morning, Dana - 8 things need your attention today.` (Time-of-day aware for demo polish.)
- **Refresh** control (re-runs the prioritization; in demo, re-shuffles/animates the synthetic list).
- Close (`X`).

### 6.2 Summary Bar (sticky)
- **Total dollar exposure today** - sum of the estimated dollar impact across all surfaced items (e.g. `$49,700 at risk today`). This is the headline number. (Note: dollars are the headline stat even though ranking is composite - money is the most legible summary.)
- **Count and exposure are persona-derived** - switching the lens recomputes the item count, "N high," and total exposure from the items relevant to that persona (see §9D), so these numbers change per lens.
- **Persona lens selector** - `Viewing as: [ Ops ▾ ]`. Switching the persona re-weights, filters, and reframes the list (see §9B-9D). Defaults to the logged-in user's role (Ops in the demo). Styled as an OpsFlo dropdown/segmented control.
- Optional secondary stat: count of items and count of high-severity items.
- **Filter chips** to slice by category: `All`, `Over-budget jobs`, `Inspection failures`, `Idle crews`, `Stuck tickets`, `Safety`. Selecting a chip filters the list; `All` is default. Active chip styling matches OpsFlo's existing chip/tab component.

### 6.3 Prioritized List
- A vertical list of **item cards**, sorted descending by **composite priority score** by default (see §9A).
- Below the primary list, a collapsed **"Also flagged - not your focus"** group holds items below the active persona's relevance threshold (see §9D), so nothing is fully hidden.
- Sort control (optional, secondary): `Priority` (composite, default) / `$ impact` / `Urgency` / `Newest`.

---

## 7. The Item Card (core component)

Every surfaced issue renders as a card. This is the heart of the feature.

### 7.1 Anatomy
```
┌───────────────────────────────────────────────┐
│ [icon] OVER-BUDGET JOB          ● High   $12,400│
│ Riverside Plaza - Job #4821                     │
│                                                 │
│ Projected to exceed budget by 18% ($12.4k).     │
│ Labor hours tracking 220% of estimate on        │
│ concrete pour. Trend started 3 days ago.        │
│                                                 │
│ [ $12.4k ] [ trending 3d ] [ blocks Site B ]    │  ← factor chips (why it ranked)
│                                                 │
│ ▸ Recommended: Reassign 2 crew members to       │
│   Site B and flag the overage to the PM.        │
│                                                 │
│ [ Execute with agent ]   [ View details ]  [⋯]  │
└───────────────────────────────────────────────┘
```

### 7.2 Card fields
| Field | Description |
|---|---|
| **Category tag** | One of: Over-budget job, Inspection failure, Idle crew, Stuck ticket, Safety & compliance (+ icon + color per category). |
| **Severity** | High / Medium / Low, shown as a colored dot or pill. Drives accent color. |
| **Dollar impact** | Estimated $ at stake, prominent and right-aligned. A primary ranking factor, blended with the others (see §9A). |
| **Entity title** | The specific job/crew/ticket/site the issue is about, with its ID. |
| **Why it surfaced** | 1-2 sentence plain-English explanation with the key numbers/trend that triggered it. Persona-specific for shared items (see §9D). |
| **Factor chips** | 2-4 small chips showing *why it ranked* - the factors driving its position (e.g. `$12.4k`, `SLA in 4h`, `blocks 2 crews`, `safety risk`). Makes the composite score legible without exposing a raw number. Persona-specific for shared items (see §9D). |
| **Recommended next step** | A single, concrete, actionable recommendation the agent can execute. Persona-specific for shared items (see §9D). |
| **Primary action** | `Execute with agent` - triggers the agent to carry out (or draft) the recommendation. |
| **Secondary action** | `View details` - expands the card / links to the relevant OpsFlo module context. |
| **Overflow (⋯)** | `Snooze` (hide until tomorrow), `Dismiss` (not relevant), `Assign to teammate`. |

### 7.3 Card states
- **Default** - as above.
- **Expanded** - `View details` reveals supporting detail: mini breakdown (e.g. budget vs. actual bars for over-budget jobs; the failed inspection checklist items; the crew's idle hours timeline; the ticket's age and last activity; the lapsed permit/incident record for safety items). Synthetic but believable.
- **Executing** - after `Execute with agent`: card shows an inline progress state ("Agent is reassigning crew…") with a spinner/step indicator.
- **Completed** - success confirmation ("✓ Done - 2 crew reassigned, PM notified"), card visually settles (muted/checked) and can auto-collapse or move to a "Handled today" section.
- **Snoozed / Dismissed** - animates out of the list; total exposure recalculates.

---

## 8. The Five (initial) Issue Categories

Each category has its own detection logic (simulated for demo), impact heuristic, and recommended action pattern. Each category also maps to the prioritization factors in §9A (e.g. inspection failures carry blast-radius; safety items carry risk that can override dollars).

### 8.1 Over-budget jobs
- **Triggers when:** actual or projected spend exceeds the job budget beyond a threshold (e.g. >10%), or burn-rate trend forecasts an overrun.
- **Dollar impact =** projected overage amount.
- **Why-it-surfaced examples:** labor hours tracking above estimate; material costs spiking; schedule slip driving cost.
- **Recommended actions:** reassign crew to rebalance labor, flag overage to PM/client, adjust scope, approve/deny a change order.

### 8.2 Unactioned inspection failures
- **Triggers when:** an inspection has failed and no corrective action has been logged within an SLA window.
- **Dollar impact =** rework cost + potential rescheduling/penalty/delay cost.
- **Why-it-surfaced examples:** "Electrical rough-in failed 2 days ago, no re-inspection scheduled; blocks drywall crew Friday."
- **Recommended actions:** schedule re-inspection, dispatch corrective crew, notify affected downstream crews, escalate to site super.

### 8.3 Idle crews
- **Triggers when:** a crew is clocked in / scheduled but has no active assignment, or is blocked and waiting.
- **Dollar impact =** idle labor cost (crew size × hourly rate × idle hours).
- **Why-it-surfaced examples:** "Crew of 4 idle 3.5 hrs at Oakmont - waiting on materials that arrive tomorrow."
- **Recommended actions:** reassign to a nearby job that needs labor, release for the day, expedite the blocker (materials/inspection).

### 8.4 Stuck tickets
- **Triggers when:** a ticket/work order has had no movement past an age threshold, or breaches SLA.
- **Dollar impact =** SLA penalty, client-retention risk, or downstream cost of the blockage.
- **Why-it-surfaced examples:** "Priority-1 client ticket open 6 days, no response - SLA breach in 4 hrs, $X credit at risk."
- **Recommended actions:** assign an owner, escalate, draft a client update, reprioritize the queue.

### 8.5 Safety & compliance flags
- **Triggers when:** a safety incident/near-miss is unresolved, or a permit/certification has lapsed or is about to, or a site condition breaches compliance.
- **Impact =** primarily **risk**, not dollars - injury exposure, stop-work orders, fines, or a site shutdown. Dollar figure may be small while the item is still top priority (this is the clearest case where the composite score and the Safety persona override pure dollars).
- **Why-it-surfaced examples:** "Fall-protection permit lapsed at Westgate; work continuing on the 4th floor - stop-work / OSHA exposure."
- **Recommended actions:** issue a stop-work notice, renew/escalate the permit, dispatch a safety officer, notify the site super.

> **Extensibility note:** categories are configuration-driven so additional signal types (equipment downtime, weather delays, cert renewals) can be added later without redesigning the card.

---

## 9. Prioritization / Ranking Logic (demo default)

For the demo default (Ops persona), ranking is a **composite score**, not dollars alone. The score blends the factors in §9A, weighted by the active persona (§9B).

**Ranking key (conceptual):**
```
score = dollar_impact
        × urgency_multiplier     (SLA / inspection / permit deadline proximity)
        × blast_radius           (downstream jobs/crews blocked)
        × confidence             (how sure the signal is)
        + risk_override          (safety/compliance can force an item to the top)
      … each factor scaled by the active persona's weights (see §9B)
```
- Default list order: **descending by composite score**.
- Severity (High/Medium/Low) is derived from the same factors and drives visual accent only.
- **Factor chips** on each card expose *why* an item ranked where it did (see §7.2), so the composite score stays transparent.
- For the demo, the synthetic dataset should be authored so the ranking tells a clean story (a clear #1, a satisfying spread, and at least one low-dollar / high-risk item that jumps up under the Safety lens).

**Total exposure** in the summary bar = sum of `dollar_impact` across visible, persona-relevant (non-dismissed, non-snoozed) items. (Kept as a dollar sum for legibility even though ranking is composite.)

> **Note:** the composite model, role-based weighting, and per-persona relevance/reframing below (§9A-9D) are the recommended production approach; the demo showcases them via the persona lens selector.

---

## 9A. Prioritization Factors (beyond dollar impact)

Dollar impact answers "how big," but it misses several things that change what a manager should act on first. The ranking model should consider a **composite** of the following factors:

- **Dollar impact** - estimated money at stake. The baseline factor, but not the only one.
- **Urgency / time-to-deadline** - proximity of a hard deadline (SLA clock, inspection window, permit expiration). A small-dollar issue fixable in the next hour can outrank a large slow bleed.
- **Decay rate** - how fast the loss grows and whether there is a point of no return (linear idle-labor burn vs. a missed inspection window that blocks downstream crews).
- **Blast radius / downstream dependencies** - whether the issue blocks other jobs or crews. A $3k failed inspection that gates $40k of downstream work is effectively a $40k problem.
- **Actionability / effort to fix** - whether a concrete lever exists. Quick, high-confidence wins get a boost; surfaced problems with no available action are noise.
- **Confidence** - how certain the signal is. A confirmed inspection failure outranks a projected overrun inferred from three days of trend.
- **Safety / compliance / legal risk** - often not dollar-denominated at all (injury risk, OSHA exposure, lapsed permits that can halt a site). These can override the dollar ranking entirely.
- **Customer / relationship risk** - a small-dollar ticket on a strategic account can matter more than a big-dollar issue on a one-off job.
- **Recurrence** - a repeatedly recurring issue (e.g. a crew idle for the fourth time this month) is a systemic signal worth surfacing even at low daily dollar value.

**Implication:** the "right" order is not a single number but a weighted blend, and different roles weight these factors differently.

## 9B. Personas & Factor Weighting

The same underlying issues should be re-weighted depending on the viewer's role. A failed inspection may rank #6 for Finance ($3.4k) but #1 for Safety.

| Persona | Optimizes for | Factors weighted heavily |
|---|---|---|
| **Finance / Controller** | Margin, cash, cost control | Dollar impact, budget variance, overruns, change orders |
| **Operations Manager** (primary) | Throughput, keeping things moving | Idle time, crew utilization, blockers, schedule slip |
| **Project Manager** | On-time delivery per project | Milestone risk, scope creep, deliverable deadlines |
| **Safety / QA / Compliance** | Risk avoidance, staying compliant | Inspection failures, incidents, permit/cert lapses, deadlines |
| **Client Success / Account Mgr** | Retention, satisfaction | SLA breaches, client-facing tickets, key-account health |
| **Executive / Owner** | Portfolio health at a glance | Aggregate exposure, strategic accounts, trends |

## 9C. Persona Switching - Approach & Recommendation

A hard persona **switch button** is compelling for the demo (flipping Finance → Safety visibly reorders the same data and dramatizes the value in one gesture), but it is a weak production default:

- Most users are a single persona and want *their* view tuned well by default, not a toggle they rarely touch.
- A binary switch implies the lenses are mutually exclusive, whereas good triage **blends** them.
- It risks becoming a gimmick that does not match how the work actually happens.

**Recommended design:**

1. **Composite score as the foundation.** Rank by a blend of the factors in 9A (e.g. `dollar × urgency × blast_radius × confidence`, with a safety/compliance override), and surface *why* each item ranked via small factor chips on the card (e.g. `$12.4k · SLA in 4h · blocks 2 crews`).
2. **Persona as a default weighting profile, not a manual mode.** Apply the logged-in user's role weights automatically so the common case needs no switching.
3. **Lenses / presets instead of a binary switch.** Offer selectable view presets (including per-persona weightings) with the ability to pin a favorite and peek at other lenses without leaving your own.
4. **Non-destructive filters over modes.** Keep one unified list and let users slice by category, site, crew, or "safety-relevant only" rather than swapping into separate worlds.

**For this demo build:** keep the persona switch as the storytelling device (the `Viewing as` lens selector in §6.2), defaulted to the logged-in role, with the ability to preview other lenses - but frame it in-product as *role-based default weighting with optional lenses*, backed by the composite score, rather than a raw toggle.

## 9D. Per-Persona Behaviour - Relevance & Reframing

The persona lens does more than reorder a shared list. Each persona applies **three** layers to a **single shared item pool** (never separate datasets per persona):

1. **Order** - re-weight the composite score by the persona's factor weights (§9B).
2. **Inclusion / relevance** - each item carries a per-persona relevance score (0-1); items below the persona's threshold drop out of the primary list (or move into a muted "Also flagged - not your focus" group). Because items appear/disappear, the **item count and total exposure recompute per persona**.
3. **Reframing** - for items that appear in more than one lens, the *why-it-surfaced* text, *factor chips*, and (most importantly) the *recommended next step* are persona-specific.

Example - the same Oakmont inspection failure across lenses:

| Lens | Recommended next step |
|---|---|
| Ops | Schedule re-inspection; notify drywall crew (keep work moving) |
| Finance | Flag $9.8k rework cost; hold the change order |
| Client Success | Notify the client of the handover slip; manage expectations |
| Safety | Verify corrective work meets code before re-inspection |

**Rules:**
- One shared source of truth - never split data into per-persona datasets.
- Relevance filtering changes which items show and recomputes count + exposure per persona.
- Reframing changes text/chips/recommendation, not the underlying detected problem.
- **Demo option:** instead of hard-hiding off-focus items, render a collapsed "Also flagged - not your focus" section so nothing is fully hidden and cross-functional awareness is preserved.

---

## 10. The Agent Handoff ("Execute with agent")

The recommended next step is designed to be **agent-executable**. In this demo:

1. Manager clicks `Execute with agent` on a card.
2. A lightweight **confirmation step** appears (inline or small dialog) restating exactly what the agent will do, e.g.:
   > *"The agent will reassign 2 crew members from Riverside Plaza to Site B and send the PM a budget-overage notice. Proceed?"*
   Buttons: `Confirm` / `Cancel`. (For actions that send messages or change assignments, confirmation is required; low-risk actions may skip it.)
3. On confirm, the card enters the **Executing** state with realistic step-by-step progress (scripted timing, ~1.5-3s).
4. Card resolves to **Completed** with a concrete result summary and the item is removed from the active count; total exposure decrements.
5. A subtle toast confirms ("Crew reassigned · PM notified").

**Demo scripting requirements:**
- Each synthetic item has a **pre-authored execution script**: confirmation text, progress steps, and a success result. Everything is deterministic and repeatable for live demos.
- No real side effects - nothing is actually sent or changed; it's simulated UI.
- A **Reset demo** affordance (hidden/dev-only, e.g. a small control or keyboard shortcut) restores all items so the demo can be re-run.

---

## 11. Synthetic Data Model

The panel is powered by a local mock dataset (JSON). There is **one shared `items` pool**; each item carries a `base` view plus a `personaViews` map that overrides framing and supplies a per-persona `relevance` score. Suggested shape:

```json
{
  "generatedAt": "2026-07-13T08:00:00Z",
  "manager": { "name": "Dana", "defaultPersona": "ops" },
  "personas": {
    "finance": { "label": "Finance", "sub": "Margin & cost control", "relevanceThreshold": 0.4,
      "weights": { "dollar": 1.0, "urgency": 0.4, "blastRadius": 0.4, "safety": 0.3, "customer": 0.4 } },
    "ops":     { "label": "Ops", "sub": "Throughput & blockers", "relevanceThreshold": 0.3,
      "weights": { "dollar": 0.7, "urgency": 0.9, "blastRadius": 1.0, "safety": 0.6, "customer": 0.5 } },
    "safety":  { "label": "Safety", "sub": "Risk & compliance", "relevanceThreshold": 0.5,
      "weights": { "dollar": 0.3, "urgency": 0.8, "blastRadius": 0.5, "safety": 1.0, "customer": 0.3 } },
    "client":  { "label": "Client Success", "sub": "Retention & SLAs", "relevanceThreshold": 0.5,
      "weights": { "dollar": 0.5, "urgency": 0.7, "blastRadius": 0.4, "safety": 0.3, "customer": 1.0 } }
  },
  "items": [
    {
      "id": "item_002",
      "category": "inspection_failure",
      "title": "Oakmont Tower - Electrical rough-in",
      "entityId": "OAK-ELEC-01",
      "severity": "high",
      "dollarImpact": 9800,
      "factors": {
        "urgency": "high", "blastRadius": "blocks drywall Fri", "confidence": "high",
        "safetyRisk": "medium", "customerRisk": "medium", "recurrence": "first time"
      },
      "base": {
        "whySurfaced": "Electrical rough-in failed inspection 2 days ago and no re-inspection is scheduled.",
        "factorChips": ["blocks drywall Fri", "1 crew downstream"],
        "recommendation": "Schedule re-inspection for tomorrow AM and notify the drywall crew."
      },
      "personaViews": {
        "ops":     { "relevance": 0.9 },
        "finance": { "relevance": 0.7, "factorChips": ["$9.8k rework", "change order at risk"],
                     "recommendation": "Flag the $9.8k rework cost and hold the pending change order." },
        "client":  { "relevance": 0.6, "factorChips": ["handover slips", "client-facing"],
                     "whySurfaced": "The failed inspection puts the client's handover date at risk.",
                     "recommendation": "Notify the client of the likely handover slip and manage expectations." },
        "safety":  { "relevance": 0.8, "factorChips": ["code compliance", "re-inspect"],
                     "recommendation": "Verify corrective work meets code before booking re-inspection." }
      },
      "execution": {
        "confirmText": "The agent will schedule a re-inspection for tomorrow AM and notify the drywall crew. Proceed?",
        "steps": ["Booking re-inspection…", "Notifying drywall crew…"],
        "result": "Re-inspection booked for tomorrow 8 AM · drywall crew notified."
      }
    }
  ]
}
```

**Resolution & filtering logic (how a card is built for the active persona):**
1. Merge `personaViews[activePersona]` over `base` (persona overrides win; anything not overridden falls back to `base`).
2. If `personaViews[activePersona].relevance` is below that persona's `relevanceThreshold`, exclude the item from the primary list (demo: move it to the collapsed "Also flagged" group instead of hiding).
3. Rank the remaining items by composite score using the persona's `weights` (§9A/§9B).
4. Recompute the summary bar's **item count** and **total exposure** from the included items only.

**Authoring guidance for the demo dataset:**
- ~8 items in one shared pool spanning all five categories.
- Every item needs a `base` (whySurfaced, factorChips, recommendation) plus a `personaViews` entry per persona carrying at least a `relevance` (0-1); add `factorChips` / `whySurfaced` / `recommendation` overrides wherever the framing genuinely differs by role.
- Author `relevance` values and thresholds so each persona shows a **distinct subset** with a different count and exposure (e.g. Ops 7 items, Client Success 5, Safety 4).
- Include at least one **single-lens item** (e.g. North Yard idle crew relevant to Ops only) so switching persona visibly drops it off the list.
- Keep the low-dollar / high-safety item (Westgate) so it jumps to #1 under the Safety lens.
- Author `personas.weights` so the top-3 visibly reorders per lens (see §17).
- 1-2 items that, when executed, produce especially satisfying results for the demo narrative.
- Include at least one already-`Completed` / "Handled today" example if we want to show that state.

---

## 12. UX States & Edge Cases

| State | Behavior |
|---|---|
| **Loading** | Skeleton cards (matching OpsFlo skeleton style) while the mock "prioritizes." Short, ~500ms, for realism. |
| **Persona / lens switch** | Selecting a new persona re-ranks the shared pool AND applies that persona's relevance filter: off-focus items animate out to a collapsed "Also flagged - not your focus" group, item count + total exposure recompute, and each remaining card's chips / why-it-surfaced / recommended step update to the persona's framing. Filters and dismissed/snoozed state persist across the switch. |
| **Empty / all clear** | Positive empty state: "You're all caught up - nothing needs you right now. ✓" with total exposure $0. |
| **All items handled** | After executing/dismissing everything, transition to the all-clear state, optionally with a "Handled today" summary count. |
| **Refresh** | Re-runs prioritization; brief loading, list may re-animate. |
| **Snooze** | Item removed from today's list; exposure recalculates; (demo) returns on reset. |
| **Dismiss** | Item removed as "not relevant"; exposure recalculates. |
| **Execution error (optional)** | If we want to show resilience: a scripted failure path with retry. Not required for v1 demo. |

---

## 13. Visual & Interaction Design Requirements

- **Match existing OpsFlo styling exactly** using the provided screenshots as the source of truth: color tokens, typography scale, button styles, card elevation, border radius, spacing rhythm, iconography, badge/pill components, and chip/tab components.
- The AI Command Center should read as a **native part of OpsFlo**, distinguished only by a subtle AI accent (e.g. a sparkle icon and perhaps a light accent color on the trigger button / recommendation line) - not a different design language.
- **Factor chips** should reuse OpsFlo's existing chip/tag component (compact variant), visually lighter than the category tag so they read as metadata, not actions.
- **Persona lens selector** should use OpsFlo's existing dropdown or segmented-control component; keep it clearly secondary to the list itself.
- **Severity colors** should reuse OpsFlo's existing semantic colors (e.g. existing red/amber/green or equivalent) rather than introducing new ones. Safety items may reuse the highest-severity accent.
- Motion: panel slide-in, persona re-rank/filter animation, card execute→complete transitions, and exposure counter updates should be smooth and quick. Nothing gratuitous.
- **Accessibility:** keyboard navigable (Tab through cards/actions, `Esc` to close), focus trap within the panel, sufficient contrast, screen-reader labels on icons, factor chips, and the impact badge. Dollar impact, severity, and factors must not rely on color alone.
- **Responsive:** desktop-first; the drawer should degrade gracefully to a full-width sheet on narrow viewports.

---

## 14. Success Criteria (for the demo)

Because this is a demo build, success is about **demonstrating the concept convincingly**, not production metrics:

1. Opening the panel from Home is one obvious click and feels native.
2. A viewer immediately understands "these are ranked by overall impact, not just dollars" - and the factor chips make the *why* legible.
3. Each card's *why* and *recommended action* are legible in <5 seconds.
4. Switching persona (e.g. Ops → Safety) visibly changes the list - items drop off / appear, the count and exposure recompute, and a low-dollar safety item jumps to #1 - making the role-weighting idea land instantly.
5. `Execute with agent` produces a believable, satisfying end-to-end action.
6. The demo can be reset and re-run cleanly.
7. Styling is indistinguishable from the rest of OpsFlo.

*(For a future real build, target metrics would include: time-to-first-action, % of surfaced items actioned same-day, dollars recovered, reduction in manager triage time, and whether the surfaced ranking matches what managers would have chosen.)*

---

## 15. Scope Summary (v1 demo build)

**In scope**
- Trigger button + attention badge on Home.
- Slide-over/modal panel with header, sticky summary bar, filter chips.
- **Persona lens selector** (`Viewing as`) that re-ranks, filters, and reframes the shared pool; defaults to the logged-in role.
- **Composite priority ranking** with per-persona weighting.
- **Per-persona relevance filtering** (count + exposure recompute) and a collapsed "Also flagged - not your focus" group.
- **Per-persona reframing** of why-it-surfaced, factor chips, and recommended step for shared items.
- Prioritized list of item cards across the five categories, with **factor chips**.
- Card default / expanded / executing / completed states.
- `Execute with agent` simulated flow with confirmation, progress, result.
- Snooze / dismiss.
- Synthetic dataset (shared pool with factors, persona weights, per-persona views) + dev-only reset.
- Styling matched to provided screenshots.

**Out of scope (v1 demo)**
- Real data integration and live agent execution.
- Threshold/weighting configuration UI (weights and thresholds are pre-authored in the mock).
- Real role-based access control (persona lenses only re-weight, filter, and reframe ranking).
- Trend/analytics reporting.

---

## 16. Open Questions

1. Preferred surface pattern - right slide-over drawer vs. centered modal? (Decide against the screenshot's design language.)
2. Exact placement and label of the trigger button on Home.
3. Should "Handled today" persist as a visible section within the session, or just disappear?
4. Which actions require the confirmation step vs. execute immediately?
5. Which personas should ship in the demo switch, and which is the default? (Proposed: Ops default; Finance + Safety as the contrast lenses.)
6. Should factor chips show raw values (`SLA in 4h`) or normalized labels (`urgent`)? Raw is more convincing for a demo.
7. Default sort - composite `Priority` vs. `$ impact`? (Proposed: Priority, with $ as a one-click alternative.)
8. For off-focus items, hard-hide or the collapsed "Also flagged - not your focus" group? (Proposed: collapsed group, to preserve cross-functional awareness.)
9. Any specific customer/job names to use (or avoid) in the synthetic data for the demo audience?

---

## 17. Appendix - Example Synthetic Items (for the demo narrative)

### 17.1 The item set (default lens: Ops)

All eight items are grounded in the client's real field-service exports (customers, operators, leases/wells, tickets, technicians and $ - see `public/excels`). Listed in default Ops-lens rank order:

| # (Ops) | Category | Entity | $ Impact | Urgency | Other risk driver | Recommended next step |
|---|---|---|---|---|---|---|
| 1 | Inspection failure | KLONDIKE J2 2902AH - MLE cable test fail | $9,800 | High (blocks clamp crew) | Blast radius: clamp crew downstream | Book MLE re-test; hold clamp crew until it passes |
| 2 | Idle crew | Truck 407 (Nicholas Wood) - NOT DEP | $6,200 | High (idle now) | Decay: burning crew + truck live | Stage clamp kit & dispatch, or reassign to MABEE run |
| 3 | Over-budget job | DOC BROWN UNIT 223H - Ticket #01856 | $12,400 | Medium (invoices in 24h) | Margin: $12.4k over AFE | Hold ticket; PM reconciles line-items vs AFE |
| 4 | Safety & compliance | Gas monitors expired - crews on H2S wells | $1,500 | High (live exposure) | Safety: stop-work / H2S / OSHA | Pull tech from sour-service; recal + swap sensor; audit gaps |
| 5 | Stuck ticket | Ullrich - Cormier - 6 tickets unsigned | $8,500 | High (approval SLA) | Customer: highest-volume operator | Assign owner; chase sign-off; draft consolidated status |
| 6 | Inspection failure | MDJ MINERALS B313H - JSA stale (Apr 27) | $3,400 | Medium (crew on site) | Safety: no live hazard check | Require fresh on-site JSA; notify field supervisor |
| 7 | Idle crew | Odessa yard - end of shift | $2,800 | Low | Recurrence: 4th time this month | Release for the day; rebook tomorrow AM |
| - | Over-budget job | NEIDERMEYER W21 21H - Job #00488 | $5,100 | Low (change order) | Confidence: medium (scope creep) | Package change order; decide before it invoices |

**Per-lens focus (relevance-filtered): Ops 7 · ~$44.6k · Finance 6 · ~$45.4k · Client 5 · ~$39.2k · Safety 4 · ~$27.1k (1 critical).** NEIDERMEYER is below the Ops threshold (Ops "Also flagged"); it surfaces in the Finance and Client lists.

### 17.2 How the top 3 re-ranks by persona (same pool, new lens)

Flipping the `Persona` selector re-weights the shared pool. The identical items reorder - and because relevance filtering also applies, the **count and exposure change too**:

| Rank | **Finance lens** (dollars-first) | **Ops lens** (throughput/blockers) | **Safety lens** (risk-first) |
|---|---|---|---|
| 1 | DOC BROWN 223H - $12.4k over AFE | KLONDIKE J2 - cable test fail blocks clamp crew | **Gas monitors expired - stop-work / H2S** |
| 2 | KLONDIKE J2 - $9.8k re-splice / re-mob | Truck 407 - idle & burning labor now | MDJ MINERALS B313H - stale JSA |
| 3 | Ullrich - Cormier - $8.5k unbilled | DOC BROWN 223H - $12.4k over AFE | KLONDIKE J2 - MLE splice failure |
| - | *shows 6 items · ~$45.4k* | *shows 7 items · ~$44.6k* | *shows 4 items · ~$27.1k, 1 critical* |

### 17.3 Relevance & reframing across lenses

Items are included per persona by relevance threshold, and shared items are reframed. Illustrative matrix (✓ = in primary list, · = "Also flagged" / below threshold):

| Item | Ops | Finance | Client | Safety |
|---|---|---|---|---|
| DOC BROWN 223H - over-budget | ✓ | ✓ | ✓ | ✓ |
| KLONDIKE J2 - MLE cable test fail | ✓ | ✓ | ✓ | ✓ |
| Ullrich - Cormier - 6 tickets unsigned | ✓ | ✓ | ✓ | · |
| Truck 407 - idle / NOT DEP | ✓ | ✓ | · | · |
| Gas monitors expired (safety) | ✓ | · | · | ✓ |
| NEIDERMEYER - over-budget / CO | · | ✓ | ✓ | · |
| MDJ MINERALS B313H - stale JSA | ✓ | ✓ | ✓ | ✓ |
| Odessa yard - idle (Ops-only) | ✓ | · | · | · |

Example reframing (KLONDIKE J2 MLE cable test fail) - same detected problem, different agent action per lens:

| Lens | Recommended next step the agent runs |
|---|---|
| Ops | Book MLE re-test; hold the clamp crew until it passes |
| Finance | Approve the expedited re-test; stop standby cost accruing |
| Client Success | Send Schiller and Sons a proactive schedule note |
| Safety | Hold all banding / energizing until the splice passes re-test |

---