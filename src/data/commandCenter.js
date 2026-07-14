// AI Command Center dataset - grounded in the client's real field-service data
// (customers, operators, leases/wells, technicians, tickets and $ from the
// OpsFlo exports in public/excels). Fully mocked around those anchors,
// deterministic, repeatable.
//
// ONE shared item pool. The persona lens never splits the data - instead each
// persona re-ranks (weights), relevance-filters (relevanceThreshold vs. each
// item's personaViews[persona].relevance), and reframes (personaViews override
// the item's `base` whySurfaced / factorChips / recommendation). See scoring.js.
//
// The scoring skeleton (factors, per-persona relevance, dollarImpact, severity)
// is preserved from the tuned v1.2 set, so each lens still shows a DISTINCT
// subset per PRD §17: Ops 7 items, Finance 6, Client 5, Safety 4 (incl. the
// critical gas-monitor item at #1 under Safety). Only the content is real.
//
// Source note: a shared support login owns several rows in the raw exports; that
// work is attributed to real named technicians here (e.g. Nicholas Wood on Truck
// 407) so no placeholder account is shown anywhere in the demo.

export const categoryMeta = {
  over_budget_job: { label: 'Over-budget job', icon: 'bx-dollar-circle', tone: 'danger' },
  inspection_failure: { label: 'Inspection failure', icon: 'bx-shield-x', tone: 'warning' },
  idle_crew: { label: 'Idle crew', icon: 'bx-time-five', tone: 'info' },
  stuck_ticket: { label: 'Stuck ticket', icon: 'bx-error-circle', tone: 'secondary' },
  safety_compliance: { label: 'Safety & compliance', icon: 'bx-shield-quarter', tone: 'danger' },
}

export const filterChips = [
  { key: 'all', label: 'All' },
  { key: 'over_budget_job', label: 'Over-budget' },
  { key: 'inspection_failure', label: 'Inspections' },
  { key: 'idle_crew', label: 'Idle crews' },
  { key: 'stuck_ticket', label: 'Stuck tickets' },
  { key: 'safety_compliance', label: 'Safety' },
]

export const manager = { name: 'Vivek', greeting: 'Good morning' }
export const generatedAt = '2026-07-14T08:00:00Z'

// Persona lenses (§9B). `weights` drive the composite score; `relevanceThreshold`
// gates which items land in the primary focus list vs. "Also flagged". The single
// signed-in user is Vivek (see the top bar) - the lens changes the role, not the
// person, so the greeting name stays constant while the framing shifts.
export const personas = {
  ops: {
    label: 'Ops',
    sub: 'Throughput & blockers',
    managerName: 'Vivek',
    relevanceThreshold: 0.5,
    weights: { dollar: 0.7, urgency: 0.95, blastRadius: 1.0, safety: 0.4, customer: 0.0 },
  },
  finance: {
    label: 'Finance',
    sub: 'Margin & cost control',
    managerName: 'Vivek',
    relevanceThreshold: 0.5,
    weights: { dollar: 2.0, urgency: 0.3, blastRadius: 0.3, safety: 0.35, customer: 0.5 },
  },
  safety: {
    label: 'Safety',
    sub: 'Risk & compliance',
    managerName: 'Vivek',
    relevanceThreshold: 0.5,
    weights: { dollar: 0.25, urgency: 0.5, blastRadius: 0.3, safety: 2.4, customer: 0.2 },
  },
  client: {
    label: 'Client Success',
    sub: 'Retention & SLAs',
    managerName: 'Vivek',
    relevanceThreshold: 0.5,
    weights: { dollar: 0.5, urgency: 0.7, blastRadius: 0.4, safety: 0.3, customer: 1.6 },
  },
}

export const personaOrder = ['ops', 'finance', 'safety', 'client']
export const defaultPersona = 'ops'

export const seedItems = [
  {
    id: 'item_001',
    category: 'over_budget_job',
    title: 'DOC BROWN UNIT 223H · Ticket #01856',
    entityId: '01856',
    severity: 'high',
    dollarImpact: 12400,
    urgency: 'Invoices in 24h',
    factors: { urgency: 0.35, blastRadius: 0.45, safety: 0.0, customer: 0.2 },
    base: {
      whySurfaced:
        'Clamp Install work on DOC BROWN UNIT 223H (Cruickshank - Tremblay) is tracking $12.4k over its AFE line: three stacked mobilizations and duplicate clamp line-items on Ticket #01856 have pushed it to $26.4k against a $14k plan. It releases to the operator in 24h.',
      factorChips: ['$12.4k over AFE', '3 mobs / 5d', 'invoices in 24h'],
      recommendation: 'Hold Ticket #01856 and have the PM reconcile the line-items against the AFE before it releases to Wuckert - Feil.',
    },
    personaViews: {
      ops: { relevance: 0.75 },
      finance: {
        relevance: 1.0,
        whySurfaced:
          'DOC BROWN 223H is invoicing $12.4k over its AFE line, a direct margin and audit exposure. Stacked mobs and duplicate clamp lines on Ticket #01856 need reconciling before it hits Wuckert - Feil.',
        factorChips: ['$12.4k margin', 'billing audit', 'AFE variance'],
        recommendation: 'Freeze the invoice and reconcile Ticket #01856 line-items against the AFE before release.',
      },
      safety: {
        relevance: 0.55,
        whySurfaced:
          'Three return mobilizations on DOC BROWN 223H in five days point to rework and long drive cycles for the crew, worth a fatigue and mob-safety check, not just a cost review.',
        factorChips: ['3 mobs / 5d', 'drive fatigue', 'rework'],
        recommendation: 'Review the crew hours and drive log for DOC BROWN before the next mobilization is booked.',
      },
      client: {
        relevance: 0.8,
        whySurfaced:
          'A clamp-install invoice this far over the last one will raise questions at Cruickshank - Tremblay. Getting ahead of the variance protects a high-volume account.',
        factorChips: ['billing surprise', 'top-3 account', '$12.4k variance'],
        recommendation: 'Prepare a variance memo for Cruickshank - Tremblay before the invoice lands.',
      },
    },
    details: {
      type: 'budget',
      budget: 14000,
      projectedActual: 26400,
      breakdown: [
        { label: 'Clamp crew labor', est: 5000, actual: 9800 },
        { label: 'Mobilization (×3)', est: 2000, actual: 8600 },
        { label: 'Clamps & hardware', est: 7000, actual: 8000 },
      ],
    },
    execution: {
      confirmText:
        'The agent will place Ticket #01856 on billing hold and route a line-item reconciliation to the PM before it invoices to Wuckert - Feil. Proceed?',
      steps: ['Placing Ticket #01856 on billing hold…', 'Diffing line-items against the AFE…', 'Routing to PM for reconciliation…'],
      result: 'Ticket #01856 held · $12.4k line-item variance routed to the PM.',
      toast: 'Ticket held · PM notified',
    },
  },
  {
    id: 'item_002',
    category: 'inspection_failure',
    title: 'KLONDIKE J2 2902AH · MLE cable test fail',
    entityId: '01969',
    severity: 'high',
    dollarImpact: 9800,
    urgency: 'Blocks clamp crew',
    factors: { urgency: 0.8, blastRadius: 0.85, safety: 0.35, customer: 0.2 },
    base: {
      whySurfaced:
        'The MLE cable splice on KLONDIKE J2 2902AH (Connelly, Hoeger and Parisian) failed its insulation test and no re-test is booked. The clamp crew scheduled behind it can\'t band the cable until the splice passes, so standby and re-mob cost is compounding.',
      factorChips: ['$9.8k', 'blocks clamp crew', 'failed cable test'],
      recommendation: 'Book an MLE re-test for tomorrow AM and hold the clamp crew until the splice passes.',
    },
    personaViews: {
      ops: { relevance: 0.95 },
      finance: {
        relevance: 0.8,
        whySurfaced:
          'The failed MLE splice forces ~$9.8k of re-splice labor and a probable re-mob. Every day the clamp crew waits adds standby cost against Job #00631\'s margin.',
        factorChips: ['$9.8k rework', 're-mob risk', 'standby cost'],
        recommendation: 'Approve an expedited re-test to stop standby cost accruing against the job.',
      },
      safety: {
        relevance: 0.8,
        whySurfaced:
          'A failed insulation test means the ESP cable splice would short out once power is applied, a defect that must be fixed before the cable is banded and the well is energized.',
        factorChips: ['insulation defect', 'fix before power-up', 'electrical safety'],
        recommendation: 'Hold all banding and energizing until the re-test passes; log the corrective splice.',
      },
      client: {
        relevance: 0.7,
        whySurfaced:
          'The splice failure puts Schiller and Sons\' run schedule on KLONDIKE J2 at risk. The operator feels the slip unless the re-test lands tomorrow.',
        factorChips: ['run-schedule risk', 'operator-visible', 'KLONDIKE J2'],
        recommendation: 'Re-test tomorrow AM and send Schiller and Sons a proactive schedule note.',
      },
    },
    details: {
      type: 'checklist',
      items: [
        { label: 'Cable insulation test passed', pass: false },
        { label: 'Wiring continuity across the splice', pass: false },
        { label: 'Cable ground / shield bonded', pass: true },
        { label: 'Connector torqued to spec', pass: true },
      ],
    },
    execution: {
      confirmText:
        'The agent will book an MLE re-test for tomorrow 07:00 AM on KLONDIKE J2 and hold the clamp crew until it passes. Proceed?',
      steps: ['Requesting re-test slot…', 'Confirming MLE tech availability…', 'Holding the clamp crew…'],
      result: 'Re-test booked Wed 07:00 AM · clamp crew held pending pass.',
      toast: 'Re-test booked · crew held',
    },
  },
  {
    id: 'item_003',
    category: 'stuck_ticket',
    title: 'Ullrich - Cormier · 6 tickets unsigned',
    entityId: 'ULLRICH-AR',
    severity: 'high',
    dollarImpact: 8500,
    urgency: 'Approval SLA slipping',
    factors: { urgency: 0.8, blastRadius: 0.2, safety: 0.0, customer: 0.95 },
    base: {
      whySurfaced:
        'Six completed field tickets for Ullrich - Cormier, your highest-volume operator, are sitting unsigned and unbilled, about $8.5k of finished work. The oldest, Ticket #01920 on BROUGHTON A 7-8, has waited since the 14th with no company-man approval logged.',
      factorChips: ['$8.5k unbilled', '6 tickets', 'top account'],
      recommendation: 'Assign an owner to chase Ullrich - Cormier sign-off and draft a consolidated ticket summary to send today.',
    },
    personaViews: {
      ops: {
        relevance: 0.6,
        whySurfaced:
          'Six Ullrich - Cormier tickets are complete but stuck without company-man sign-off. They need a single owner to chase approvals before they age further.',
        factorChips: ['6 unsigned', 'needs owner', 'aging'],
        recommendation: 'Route all six to the field-ticket coordinator to clear approvals today.',
      },
      finance: {
        relevance: 0.75,
        whySurfaced:
          'About $8.5k of completed Ullrich - Cormier work is unbillable until the tickets are signed. Ticket #00582 (PRESTON-FREEMAN) is also invoiced but never synced to the ERP, leaving cash on the table.',
        factorChips: ['$8.5k unbilled', 'ERP unsynced', 'DSO risk'],
        recommendation: 'Chase sign-off and push #00582 to the ERP to release the invoices.',
      },
      safety: { relevance: 0.25 },
      client: {
        relevance: 1.0,
        whySurfaced:
          'Ullrich - Cormier is your busiest operator and six of their tickets have gone quiet without approval. Left alone, an admin gap starts to feel like a service gap on the account.',
        factorChips: ['top account', '6 tickets silent', 'relationship'],
        recommendation: 'Own the approvals personally and send Ullrich - Cormier a consolidated status today.',
      },
    },
    details: {
      type: 'timeline',
      events: [
        { when: 'Jul 14', what: 'MLE Install completed on BROUGHTON A 7-8 (Ticket #01920)' },
        { when: 'Jul 14', what: 'Ticket closed in field, no company-man signature captured' },
        { when: 'since', what: '5 more Ullrich - Cormier tickets queued unsigned' },
        { when: 'now', what: '$8.5k unbillable until approvals clear', warn: true },
      ],
    },
    execution: {
      confirmText:
        'The agent will assign the six Ullrich - Cormier tickets to the field-ticket coordinator and draft a consolidated approval request for your review. Proceed?',
      steps: ['Grouping unsigned Ullrich - Cormier tickets…', 'Assigning a coordinator…', 'Drafting the approval request…'],
      result: 'Owner assigned · consolidated approval request drafted for your review.',
      toast: 'Owner assigned · request drafted',
    },
  },
  {
    id: 'item_004',
    category: 'idle_crew',
    title: 'Crew idle · Truck 407 (Nicholas Wood)',
    entityId: 'TRK-407',
    severity: 'medium',
    dollarImpact: 6200,
    urgency: 'Idle now',
    factors: { urgency: 0.95, blastRadius: 0.3, safety: 0.0, customer: 0.15 },
    base: {
      whySurfaced:
        'Truck 407 (Nicholas Wood) clocked in at 05:08 for the Doyle, Balistreri and Dickens pull but still shows no departure; the tracker reads NOT DEP. The crew is on the clock with clamps unstaged and the well start is slipping.',
      factorChips: ['$6.2k', 'NOT DEP', 'start slipping'],
      recommendation: 'Stage the clamp kit and release Truck 407\'s dispatch, or reassign the crew to the nearer MABEE run and expedite materials.',
    },
    personaViews: {
      ops: { relevance: 0.9 },
      finance: {
        relevance: 0.6,
        whySurfaced:
          'Truck 407 is burning ~$6.2k of unproductive crew-and-truck time this morning while it sits undispatched. That is pure margin leakage against the Doyle pull.',
        factorChips: ['$6.2k leak', 'idle crew + truck', 'unbillable'],
        recommendation: 'Redeploy Truck 407 to billable work now to stop the standby bleed.',
      },
      safety: { relevance: 0.2 },
      client: { relevance: 0.4 },
    },
    details: {
      type: 'idle',
      crewSize: 2,
      hourlyRate: 145,
      idleHours: 2.6,
      blocker: 'Dispatch not released, clamp kit unstaged; also holding a $5.4k MABEE run behind it',
    },
    execution: {
      confirmText:
        'The agent will stage the clamp kit and release Truck 407\'s dispatch, or reassign the crew to the MABEE XE WEST run if 407\'s well is not ready. Proceed?',
      steps: ['Checking well readiness…', 'Staging clamp kit / releasing dispatch…', 'Confirming crew en route…'],
      result: 'Truck 407 dispatched · clamp kit staged · well start recovered.',
      toast: 'Crew dispatched · start recovered',
    },
  },
  {
    id: 'item_005',
    category: 'over_budget_job',
    title: 'NEIDERMEYER W21 21H · Job #00488',
    entityId: '00488',
    severity: 'medium',
    dollarImpact: 5100,
    urgency: 'Change order pending',
    factors: { urgency: 0.2, blastRadius: 0.15, safety: 0.0, customer: 0.2 },
    base: {
      whySurfaced:
        'The MLE + 2-clamp install on NEIDERMEYER W21 21H (Keeling, Powlowski and Hand) ran into a second shift, adding ~$5.1k of labor and clamps over the single-shift plan. The added scope is unbilled pending a change order to Rau - Ondricka.',
      factorChips: ['$5.1k over', 'grew to 2 shifts', 'CO pending'],
      recommendation: 'Package the added-scope change order for Job #00488 and decide it before the work invoices.',
    },
    personaViews: {
      ops: { relevance: 0.35 },
      finance: {
        relevance: 0.7,
        whySurfaced:
          'NEIDERMEYER is accruing $5.1k of unbilled second-shift scope against a pending change order. Every day unapproved is revenue at risk of missing the billing cutoff.',
        factorChips: ['$5.1k unbilled', 'revenue risk', 'CO pending'],
        recommendation: 'Decide the change order on Job #00488 now to stop unbilled work accruing.',
      },
      safety: { relevance: 0.2 },
      client: {
        relevance: 0.6,
        whySurfaced:
          'The added scope on NEIDERMEYER needs a Rau - Ondricka sign-off before more unbilled work accrues, a billing-transparency moment on the account.',
        factorChips: ['operator sign-off', 'scope change', 'billing'],
        recommendation: 'Package the change order for operator approval before proceeding.',
      },
    },
    details: {
      type: 'budget',
      budget: 6350,
      projectedActual: 11450,
      breakdown: [
        { label: 'Base scope (1 shift)', est: 6350, actual: 6350 },
        { label: 'Added scope (2nd shift, unbilled)', est: 0, actual: 5100 },
      ],
    },
    execution: {
      confirmText:
        'The agent will open the added-scope change order for Job #00488 and route it to Rau - Ondricka for approval before it invoices. Proceed?',
      steps: ['Compiling second-shift scope summary…', 'Opening the change order…', 'Routing to the operator for approval…'],
      result: 'Change order opened for Job #00488 · routed to Rau - Ondricka · unbilled work paused.',
      toast: 'Change order opened for review',
    },
  },
  {
    id: 'item_006',
    category: 'inspection_failure',
    title: 'MDJ MINERALS B313H · JSA stale',
    entityId: '01858',
    severity: 'medium',
    dollarImpact: 3400,
    urgency: 'Crew on site',
    factors: { urgency: 0.45, blastRadius: 0.35, safety: 0.7, customer: 0.15 },
    base: {
      whySurfaced:
        'The JSA on file for the MLE + 2-clamp install on MDJ MINERALS B313H (Sauer - Mitchell) was submitted back on Apr 27, a copy-forward, not a fresh on-site assessment. Today\'s crew is working the location without a hazard analysis that reflects current H2S and pressure conditions.',
      factorChips: ['stale JSA (Apr 27)', 'crew on site', 'no live hazard check'],
      recommendation: 'Require a fresh on-site JSA before work continues on B313H and notify the field supervisor.',
    },
    personaViews: {
      ops: {
        relevance: 0.65,
        whySurfaced:
          'B313H\'s stale JSA will block ticket approval and invoicing on Job #00535 until a current one is filed. Quick to fix if the on-site crew re-submits now.',
        factorChips: ['approval block', 'quick fix', 'B313H'],
        recommendation: 'Have the on-site crew submit a fresh JSA now to unblock the ticket.',
      },
      finance: {
        relevance: 0.55,
        whySurfaced:
          'A stale JSA on B313H holds Job #00535\'s ticket from approval, so about $3.4k can\'t invoice until the paperwork is current, and it is an audit finding if reviewed.',
        factorChips: ['$3.4k held', 'audit finding', 'approval gate'],
        recommendation: 'Clear the JSA to release the ticket and remove the audit exposure.',
      },
      safety: {
        relevance: 0.85,
        whySurfaced:
          'A copy-forward JSA means today\'s crew on MDJ MINERALS B313H never formally assessed live H2S, pressure, and lift hazards before starting, a real HSE gap on a sour-service location.',
        factorChips: ['H2S location', 'no live JSA', 'HSE gap'],
        recommendation: 'Stop work until a fresh, signed JSA is completed on site; log the corrective action.',
      },
      client: {
        relevance: 0.6,
        whySurfaced:
          'Sauer - Mitchell audits contractor safety docs. A stale JSA surfacing on B313H is the kind of finding that puts the master service agreement under scrutiny.',
        factorChips: ['MSA scrutiny', 'operator audit', 'safety doc'],
        recommendation: 'Refresh the JSA and confirm the doc trail is clean before Sauer - Mitchell\'s next audit.',
      },
    },
    details: {
      type: 'checklist',
      items: [
        { label: 'JSA submitted on site today', pass: false },
        { label: 'Live H2S / pressure hazards logged', pass: false },
        { label: 'Signed by the on-site crew', pass: false },
        { label: 'Emergency muster & contacts current', pass: true },
      ],
    },
    execution: {
      confirmText:
        'The agent will flag Job #00535 for a mandatory fresh JSA, notify the field supervisor, and hold ticket approval until it is filed. Proceed?',
      steps: ['Flagging B313H for a fresh JSA…', 'Notifying the field supervisor…', 'Holding ticket approval…'],
      result: 'Fresh JSA required on B313H · supervisor notified · approval held.',
      toast: 'JSA flagged · supervisor notified',
    },
  },
  {
    id: 'item_007',
    category: 'idle_crew',
    title: 'Crew idle · Odessa yard (end of shift)',
    entityId: 'YARD-ODS',
    severity: 'low',
    dollarImpact: 2800,
    urgency: 'End of shift',
    // Single-lens item: only Ops clears the relevance bar - it drops to
    // "Also flagged" for Finance / Safety / Client.
    factors: { urgency: 0.25, blastRadius: 0.1, safety: 0.0, customer: 0.15 },
    base: {
      whySurfaced:
        'The 2-tech crew at the Odessa yard finished their single clamp pull early and has no remaining assignment or nearby demand. Holding them on the clock adds ~$2.8k with no output, the 4th time this has happened at Odessa this month.',
      factorChips: ['$2.8k', 'end of shift', '4th time this month'],
      recommendation: 'Release the crew for the day and rebook them for tomorrow 06:00 AM.',
    },
    personaViews: {
      ops: { relevance: 0.6 },
      finance: { relevance: 0.3 },
      safety: { relevance: 0.15 },
      client: { relevance: 0.3 },
    },
    details: {
      type: 'idle',
      crewSize: 2,
      hourlyRate: 145,
      idleHours: 2.8,
      blocker: 'No nearby demand today, a recurring end-of-shift gap at Odessa',
    },
    execution: {
      confirmText:
        'The agent will release the Odessa crew for the day and rebook them for tomorrow 06:00 AM. Proceed?',
      steps: ['Confirming no nearby demand…', 'Releasing the Odessa crew…', 'Rebooking tomorrow 06:00 AM…'],
      result: 'Odessa crew released for the day · rebooked tomorrow 06:00 AM.',
      toast: 'Crew released · rebooked AM',
    },
  },
  {
    id: 'item_008',
    category: 'safety_compliance',
    title: 'Gas monitors expired · crews on H2S wells',
    entityId: 'HSE-GAS',
    severity: 'high',
    dollarImpact: 1500,
    urgency: 'Live exposure',
    // Low-dollar but ranks #1 under the Safety lens (safety weight dominates).
    factors: { urgency: 0.65, blastRadius: 0.35, safety: 1.0, customer: 0.1 },
    base: {
      whySurfaced:
        'Kenny Padberg\'s 4-gas monitor calibration lapsed on 07/13/2025, a full year overdue, and his H2S bump test expired last December, yet he is scheduled on sour-service locations. Antonia Stehr\'s H2S sensor reaches end-of-life in two days. An out-of-cal monitor on an H2S well is a stop-work condition; a citation or a gas exposure dwarfs the small direct cost.',
      factorChips: ['H2S exposure', 'cal 366d overdue', 'stop-work risk'],
      recommendation:
        'Pull Kenny Padberg from sour-service work until his 4-gas is re-calibrated, swap Antonia Stehr\'s H2S sensor before Thursday, and audit the crews with no monitor on file.',
    },
    personaViews: {
      ops: {
        relevance: 0.55,
        whySurfaced:
          'Kenny Padberg can\'t stand on a sour-service location with an out-of-cal 4-gas, so pulling him mid-week means a crew swap on his assignments. Better a planned swap now than a stop-work on location.',
        factorChips: ['crew swap', 'assignment gap', 'sour service'],
        recommendation: 'Line up a monitor-current tech to cover Kenny Padberg\'s sour-service jobs this week.',
      },
      finance: {
        relevance: 0.3,
        whySurfaced:
          'The direct cost is a $1.5k recal and sensor swap, but an OSHA/PHMSA finding for an out-of-cal gas monitor on an H2S well carries far larger fines and stop-work delay.',
        factorChips: ['$1.5k direct', 'fine exposure', 'stop-work cost'],
        recommendation: 'Approve the recal and sensor swap now to avoid a citable liability.',
      },
      safety: { relevance: 1.0 },
      client: {
        relevance: 0.35,
        whySurfaced:
          'A gas-monitor lapse that surfaces during an operator HSE audit becomes a contractor-reputation issue. Quietly closing it protects the accounts on sour-service pads.',
        factorChips: ['operator audit', 'reputational', 'HSE'],
        recommendation: 'Close the monitor gaps before the next operator HSE audit.',
      },
    },
    details: {
      type: 'safety',
      permit: 'Gas detection (H2S / 4-gas): calibration & bump current',
      status: 'Kenny Padberg 4-gas cal expired 07/13/2025 (366 days)',
      location: 'Sour-service locations, active assignments',
      exposure: 'Stop-work + OSHA / PHMSA citation',
      items: [
        { label: 'Kenny Padberg: 4-gas calibration current', pass: false },
        { label: 'Kenny Padberg: H2S bump test current', pass: false },
        { label: 'Antonia Stehr: H2S sensor in service life', pass: false },
        { label: 'Gas monitor assigned to every active tech', pass: false },
      ],
    },
    execution: {
      confirmText:
        'The agent will remove Kenny Padberg from sour-service assignments, order a 4-gas recalibration and a replacement H2S sensor for Antonia Stehr, and open an audit of techs with no monitor on file. Proceed?',
      steps: ['Removing Kenny Padberg from sour-service jobs…', 'Ordering recal + replacement H2S sensor…', 'Opening the no-monitor audit…'],
      result: 'Kenny Padberg pulled from sour-service · recal + sensor ordered · monitor audit opened.',
      toast: 'Crew pulled · recal ordered',
    },
  },
]

// One pre-handled example to demonstrate the "Handled today" state.
export const seedHandled = [
  {
    id: 'item_h01',
    category: 'stuck_ticket',
    title: 'DAGGER LAKE SOUTH · Ticket #01958',
    dollarImpact: 2975,
    result: 'Invoice synced to ERP · $2,975 released to Doyle, Balistreri and Dickens.',
  },
]
