// Synthetic OpsFlo Home data, transcribed from the reference screenshot.

export const navItems = [
  'Operations',
  'Ticketing',
  'Accounting',
  'Maintenance',
  'Reports',
  'Safety',
  'Training',
  'Documents',
  'Resource Setup',
]

export const resourceCounters = [
  { icon: 'bx-cylinder', values: [29, 15, 0] },
  { icon: 'bxs-truck', values: [17, 13, 0] },
  { icon: 'bx-wrench', values: [1, 3, 0] },
]

export const roleChips = [
  'ALL',
  'CDL Driver',
  'Clamp Technician',
  'Desander Technician',
  'Field Service Manager',
  'Fork Lift Driver',
]

// Real crew roster (from the Gas Monitors / Field Service exports). Kenny Padberg
// is the tech flagged for an expired 4-gas monitor in the Command Center.
export const technicians = [
  { name: 'Barry Powlowski', role: 'Technician - 3D', status: 'success' },
  { name: 'Brenda Roob', role: 'Clamp Technician', status: 'warning' },
  { name: 'Dave Jast', role: 'Technician', status: 'muted' },
  { name: 'Dexter Renner', role: 'Technician - 3D', status: 'success' },
  { name: 'Erica Sawayn', role: 'MLE Technician', status: 'success' },
  { name: 'Grace Bergstrom', role: 'Technician', status: 'warning' },
  { name: 'Gregory Senger', role: 'Technician - 3D', status: 'muted' },
  { name: 'Hazel Daugherty', role: 'Clamp Technician', status: 'success' },
  { name: 'Kelli Auer', role: 'Technician', status: 'warning' },
  { name: 'Kenny Padberg', role: 'Technician - 3D', status: 'success' },
  { name: 'Maggie Wisoky', role: 'MLE Technician', status: 'muted' },
  { name: 'Norma Welch', role: 'Clamp Technician', status: 'success' },
]

export const trackerSegments = [
  { pct: 16.67, color: 'rgba(57,218,138,.28)', label: '16.67%', dark: false },
  { pct: 8.33, color: 'var(--f-warning)', label: '8.33%', dark: true },
  { pct: 58.33, color: '#5b6b7f', label: '58.33%', dark: true },
  { pct: 16.67, color: 'rgba(255,91,92,.18)', label: '16.67%', dark: false },
]

export const trackerRows = [
  { vehicle: '402', dot: 'dark', trip: null, etd: '02:45 AM', dep: '03:10 AM', depRed: true, eta: '', arr: '', start: '06:00 AM' },
  { vehicle: '403', dot: 'pink', trip: null, etd: '', dep: '12:30 PM', depRed: true, eta: '08:00 PM', etaRed: true, arr: '', start: '07:00 AM' },
  { vehicle: '406', dot: 'dark', trip: null, etd: '', dep: '', eta: '', arr: '', start: '12:30 PM' },
  { vehicle: '407', dot: 'warning', trip: null, etd: '05:08 AM', dep: '07:45 AM', depRed: true, eta: 'NOT DEP', etaRed: true, arr: '', start: '06:00 AM' },
  { vehicle: '408', dot: 'pink', trip: 99, etd: '05:24 PM', dep: '', eta: '10:15 AM', etaRed: true, arr: '', start: '08:00 PM' },
  { vehicle: '409', dot: 'dark', trip: null, etd: '04:06 AM', dep: '', eta: '', arr: '', start: '07:00 AM' },
  { vehicle: '410', dot: 'dark', trip: null, etd: '04:00 AM', dep: '', eta: '', arr: '', start: '07:00 AM' },
]

// Right-side job board
export const jobs = [
  {
    id: '00585',
    service: 'Field Service - Clamping  - 12Hr',
    parties: 'Ullrich - Cormier - Greenfelder - Hermann',
    well: 'HAYDEN 14-23-B 2803VH',
    assignments: [
      {
        task: 'MLE Install',
        shift: 'Shift - 1, 01:00 AM EST',
        pill: { text: 'DEP 08:50 AM', tone: 'danger' },
        tech: { name: 'Jenny Collier', role: 'Technician - 3D' },
        truck: null,
        starred: true,
      },
    ],
  },
  {
    id: '51065',
    service: 'Field Service - Clamping  - 12Hr',
    parties: 'Brekke - Jaskolski - Oberbrunner LLC',
    well: 'LEASE4324-Ravi Test Well4324R0712',
    assignments: [
      {
        task: 'Clamp Pull',
        shift: 'Shift - 1, 01:00 AM EST',
        pill: null,
        tech: { name: 'Jon Towne', role: 'Technician - 3D' },
        truck: null,
        starred: false,
      },
      {
        task: 'MLE Install',
        shift: 'Shift - 1, 01:00 AM EST',
        pill: null,
        tech: { name: 'Pedro Hayes', role: 'Technician' },
        truck: { id: '406', label: 'Tech Truck' },
        starred: true,
      },
    ],
  },
  {
    id: '51066',
    service: 'Field Service - Delivery  - 12Hr',
    parties: 'Bergstrom - McClure - Hegmann and Sons',
    well: 'Auto-Lease Auto-Well',
    assignments: [
      {
        task: 'Delivery Local',
        shift: 'Shift - 1, 01:30 AM EST',
        pill: { text: 'DEP 08:05 AM', tone: 'success' },
        tech: { name: 'Orlando Klein', role: 'Technician - 3D' },
        truck: { id: '424', label: 'Tech Time' },
        starred: true,
      },
    ],
  },
  {
    id: '51071',
    service: 'Field Service - Clamping  - 12Hr',
    parties: 'Kuhic - Wolff - Rutherford Group',
    well: 'MARLIN 22-9-A 1140WX',
    assignments: [
      {
        task: 'Desand',
        shift: 'Shift - 2, 06:00 AM EST',
        pill: { text: 'DEP 11:20 AM', tone: 'danger' },
        tech: { name: 'Bianca Feeney', role: 'Technician - 3D' },
        truck: { id: '407', label: 'Tech Truck' },
        starred: false,
      },
    ],
  },
]

export const rightToolbarFilters = [
  { label: 'JOB STATUS', value: 'Job Incom...' },
  { label: 'AREA', value: 'Permian' },
  { label: 'TASK TYPE', value: 'Field Serv...' },
]
export const rightToolbarFilters2 = [
  { label: 'OP GROUP', value: 'Clamping,...' },
  { label: 'CUSTOMER', value: 'Ullrich - C...' },
  { label: 'ACCOUNT MANAGER', value: 'Rantz And...' },
]
