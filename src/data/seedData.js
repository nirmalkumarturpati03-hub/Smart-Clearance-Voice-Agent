export const MINISTRIES = [
  { id: 'revenue', name: 'Department of Revenue & Land Records', shortCode: 'DRLR', slaDays: 5 },
  { id: 'building-plan', name: 'Building Plan Approval Authority', shortCode: 'BPAA', slaDays: 7 },
  { id: 'fire', name: 'Department of Fire & Rescue Services', shortCode: 'DFRS', slaDays: 6 },
  { id: 'pcb', name: 'State Pollution Control Board (SPCB)', shortCode: 'SPCB', slaDays: 10 },
  { id: 'environment', name: 'Ministry of Environment, Forest & Climate Change', shortCode: 'MoEFCC', slaDays: 12 },
  { id: 'factories', name: 'Directorate of Factories & Boilers', shortCode: 'DFB', slaDays: 6 },
  { id: 'labour', name: 'Department of Labour & Employment', shortCode: 'DLE', slaDays: 4 },
  { id: 'electricity', name: 'State Electricity Distribution Board', shortCode: 'SEDB', slaDays: 5 },
  { id: 'water', name: 'State Water Supply & Sewerage Board', shortCode: 'WSB', slaDays: 5 },
  { id: 'local-body', name: 'Municipal Corporation (Urban Local Body)', shortCode: 'ULB', slaDays: 4 },
  { id: 'idc', name: 'State Industrial Development Corporation', shortCode: 'SIDC', slaDays: 8 },
  { id: 'forest', name: 'Department of Forests & Wildlife', shortCode: 'DFW', slaDays: 10 },
]

export const MINISTRY_BY_ID = Object.fromEntries(MINISTRIES.map((m) => [m.id, m]))

export const BUSINESS_TYPES = [
  'Incorporated Company',
  'LLP',
  'Sole Proprietorship',
]

export const SECTORS = [
  {
    id: 'manufacturing',
    label: 'General Manufacturing',
    ministries: ['revenue', 'building-plan', 'fire', 'pcb', 'factories', 'labour', 'electricity'],
  },
  {
    id: 'chemical',
    label: 'Chemicals / Battery / Industrial Processing',
    ministries: ['revenue', 'building-plan', 'fire', 'pcb', 'environment', 'factories', 'labour'],
  },
  {
    id: 'solar',
    label: 'Renewable Energy / Solar Park',
    ministries: ['revenue', 'environment', 'electricity', 'local-body'],
  },
  {
    id: 'food',
    label: 'Food Processing / Agro / Cold Chain',
    ministries: ['revenue', 'water', 'pcb', 'fire', 'factories', 'local-body'],
  },
  {
    id: 'warehouse',
    label: 'Warehousing & Logistics Hub',
    ministries: ['revenue', 'building-plan', 'fire', 'electricity', 'local-body'],
  },
  {
    id: 'tech',
    label: 'IT / Electronics / Semiconductor Campus',
    ministries: ['idc', 'building-plan', 'fire', 'electricity', 'water', 'labour'],
  },
  {
    id: 'textile',
    label: 'Textile & Dyeing Unit',
    ministries: ['revenue', 'pcb', 'water', 'factories', 'labour', 'local-body'],
  },
]

export const DEPENDENCY_RULES = [
  {
    from: 'building-plan',
    to: 'fire',
    message: 'Fire NOC is blocked until Building Plan Approval Authority clears the site layout.',
  },
  {
    from: 'revenue',
    to: 'building-plan',
    message: 'Building Plan scrutiny requires land title clearance from Department of Revenue & Land Records.',
  },
  {
    from: 'fire',
    to: 'factories',
    message: 'Factory license issuance requires Fire & Rescue safety compliance certificate first.',
  },
  {
    from: 'pcb',
    to: 'environment',
    message: 'Environmental clearance requires Consent to Establish review from State Pollution Control Board.',
  },
  {
    from: 'factories',
    to: 'labour',
    message: 'Labour registration activates after Directorate of Factories & Boilers approves floor capacity.',
  },
  {
    from: 'water',
    to: 'pcb',
    message: 'SPCB effluent assessment requires water intake allocation from State Water Supply & Sewerage Board.',
  },
  {
    from: 'environment',
    to: 'electricity',
    message: 'High-tension power sanction proceeds after environmental site clearance.',
  },
]

export const SEED_APPLICATIONS = [
  {
    id: 'SCVA-2026-1041',
    companyName: 'Bharat Precision Alloys Pvt Ltd',
    sector: 'manufacturing',
    ownerEmail: 'investor@bharatalloys.in',
    investment: '₹42 Cr',
    landArea: '6.5 Acres',
    workforce: '185 workers',
    submittedAt: '2026-11-12',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Clear industrial land title verified.', daysWaiting: 0, updatedAt: '2026-11-16', certificateNo: 'DRLR/2026/8841', renewalDate: '2031-11-16' },
      { ministryId: 'building-plan', status: 'Approved', note: 'Setback and structural layout compliant.', daysWaiting: 0, updatedAt: '2026-11-22', certificateNo: 'BPAA/2026/4102', renewalDate: '2029-11-22' },
      { ministryId: 'fire', status: 'Approved', note: 'Hydrant & suppression system passed inspection.', daysWaiting: 0, updatedAt: '2026-11-27', certificateNo: 'DFRS/2026/9012', renewalDate: '2027-11-27' },
      { ministryId: 'pcb', status: 'Approved', note: 'Zero-liquid-discharge unit approved.', daysWaiting: 0, updatedAt: '2026-12-03', certificateNo: 'SPCB/2026/5521', renewalDate: '2028-12-03' },
      { ministryId: 'labour', status: 'Approved', note: 'Safety and welfare roster verified.', daysWaiting: 0, updatedAt: '2026-12-07', certificateNo: 'DLE/2026/3349', renewalDate: '2028-12-07' },
    ],
  },
  {
    id: 'SCVA-2026-1042',
    companyName: 'Kaveri Green Energy Solar Park',
    sector: 'solar',
    ownerEmail: 'ops@kaverisolar.in',
    investment: '₹85 Cr',
    landArea: '40 Acres',
    workforce: '65 workers',
    submittedAt: '2026-11-18',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Agricultural-to-solar lease verified.', daysWaiting: 0, updatedAt: '2026-11-21', certificateNo: 'DRLR/2026/8904', renewalDate: '2036-11-21' },
      { ministryId: 'environment', status: 'Approved', note: 'Low-impact renewable project cleared.', daysWaiting: 0, updatedAt: '2026-11-28', certificateNo: 'MoEFCC/2026/1189', renewalDate: '2031-11-28' },
      { ministryId: 'electricity', status: 'Approved', note: '33kV grid evacuation sanctioned.', daysWaiting: 0, updatedAt: '2026-12-03', certificateNo: 'SEDB/2026/6720', renewalDate: '2031-12-03' },
      { ministryId: 'local-body', status: 'Approved', note: 'Gram/ULB NOC issued.', daysWaiting: 0, updatedAt: '2026-12-06', certificateNo: 'ULB/2026/2214', renewalDate: '2030-12-06' },
    ],
  },
  {
    id: 'SCVA-2026-1043',
    companyName: 'Deccan MedTech Manufacturing Unit',
    sector: 'manufacturing',
    ownerEmail: 'investor@bharatalloys.in',
    investment: '₹28 Cr',
    landArea: '3.2 Acres',
    workforce: '120 workers',
    submittedAt: '2026-12-09',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Plot allotment verified.', daysWaiting: 0, updatedAt: '2026-12-12', certificateNo: 'DRLR/2026/9112', renewalDate: '2031-12-12' },
      { ministryId: 'building-plan', status: 'Approved', note: 'Cleanroom structural plan approved.', daysWaiting: 0, updatedAt: '2026-12-17', certificateNo: 'BPAA/2026/4419', renewalDate: '2029-12-17' },
      { ministryId: 'fire', status: 'Query', note: 'Please clarify emergency exit width on Floor 2 and attach the updated pressurized stairwell drawing.', businessReply: '', daysWaiting: 9, updatedAt: '2026-12-20' },
      { ministryId: 'pcb', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'factories', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
    ],
  },
  {
    id: 'SCVA-2026-1044',
    companyName: 'Horizon Cold Chain & Logistics Hub',
    sector: 'warehouse',
    ownerEmail: 'admin@horizoncold.in',
    investment: '₹19 Cr',
    landArea: '4.8 Acres',
    workforce: '75 workers',
    submittedAt: '2026-11-22',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Land conversion certified.', daysWaiting: 0, updatedAt: '2026-11-26', certificateNo: 'DRLR/2026/8880', renewalDate: '2031-11-26' },
      { ministryId: 'building-plan', status: 'Approved', note: 'Cold-bay layout cleared.', daysWaiting: 0, updatedAt: '2026-12-01', certificateNo: 'BPAA/2026/4200', renewalDate: '2029-12-01' },
      { ministryId: 'fire', status: 'Approved', note: 'Ammonia safety sensors verified.', daysWaiting: 0, updatedAt: '2026-12-06', certificateNo: 'DFRS/2026/9155', renewalDate: '2027-12-06' },
      { ministryId: 'electricity', status: 'Approved', note: 'Dedicated feeder approved.', daysWaiting: 0, updatedAt: '2026-12-10', certificateNo: 'SEDB/2026/6812', renewalDate: '2030-12-10' },
      { ministryId: 'local-body', status: 'Approved', note: 'Access road NOC cleared.', daysWaiting: 0, updatedAt: '2026-12-13', certificateNo: 'ULB/2026/2398', renewalDate: '2029-12-13' },
    ],
  },
  {
    id: 'SCVA-2026-1045',
    companyName: 'Vindhya EV Battery Assembly Plant',
    sector: 'chemical',
    ownerEmail: 'investor@bharatalloys.in',
    investment: '₹110 Cr',
    landArea: '12 Acres',
    workforce: '310 workers',
    submittedAt: '2026-12-01',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'SEZ industrial plot verified.', daysWaiting: 0, updatedAt: '2026-12-05', certificateNo: 'DRLR/2026/9001', renewalDate: '2031-12-05' },
      { ministryId: 'fire', status: 'Approved', note: 'Lithium thermal suppression plan cleared.', daysWaiting: 0, updatedAt: '2026-12-11', certificateNo: 'DFRS/2026/9201', renewalDate: '2027-12-11' },
      { ministryId: 'pcb', status: 'Rejected', note: 'Effluent treatment capacity is undersized for electrolyte wash water; hazardous waste storage layout does not meet 90-day buffer norm.', daysWaiting: 0, updatedAt: '2026-12-18' },
      { ministryId: 'environment', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'factories', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
    ],
  },
  {
    id: 'SCVA-2026-1046',
    companyName: 'Sahyadri Agro Processing Complex',
    sector: 'food',
    ownerEmail: 'hello@sahyadriagro.in',
    investment: '₹14 Cr',
    landArea: '2.6 Acres',
    workforce: '90 workers',
    submittedAt: '2026-11-28',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Agro-industrial zoning verified.', daysWaiting: 0, updatedAt: '2026-12-02', certificateNo: 'DRLR/2026/8940', renewalDate: '2031-12-02' },
      { ministryId: 'water', status: 'Approved', note: 'Daily allocation sanctioned.', daysWaiting: 0, updatedAt: '2026-12-07', certificateNo: 'WSB/2026/3021', renewalDate: '2029-12-07' },
      { ministryId: 'pcb', status: 'Approved', note: 'Organic waste digester approved.', daysWaiting: 0, updatedAt: '2026-12-12', certificateNo: 'SPCB/2026/5601', renewalDate: '2028-12-12' },
      { ministryId: 'local-body', status: 'Approved', note: 'Trade license cleared.', daysWaiting: 0, updatedAt: '2026-12-15', certificateNo: 'ULB/2026/2410', renewalDate: '2028-12-15' },
    ],
  },
  {
    id: 'SCVA-2026-1047',
    companyName: 'Narmada Polymer Extrusion Works',
    sector: 'manufacturing',
    ownerEmail: 'desk@narmadapolymer.in',
    investment: '₹22 Cr',
    landArea: '3.5 Acres',
    workforce: '110 workers',
    submittedAt: '2026-12-14',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Land record verified.', daysWaiting: 0, updatedAt: '2026-12-18', certificateNo: 'DRLR/2026/9188', renewalDate: '2031-12-18' },
      { ministryId: 'pcb', status: 'Pending', note: '', daysWaiting: 11, updatedAt: '2026-12-18' },
      { ministryId: 'fire', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'factories', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
    ],
  },
  {
    id: 'SCVA-2026-1048',
    companyName: 'Coromandel Semiconductor Packaging',
    sector: 'tech',
    ownerEmail: 'ops@coromandelsemi.in',
    investment: '₹260 Cr',
    landArea: '18 Acres',
    workforce: '520 workers',
    submittedAt: '2026-11-10',
    approvals: [
      { ministryId: 'idc', status: 'Approved', note: 'Electronics park plot confirmed.', daysWaiting: 0, updatedAt: '2026-11-15', certificateNo: 'SIDC/2026/7712', renewalDate: '2036-11-15' },
      { ministryId: 'building-plan', status: 'Approved', note: 'Vibration-isolated bay approved.', daysWaiting: 0, updatedAt: '2026-11-23', certificateNo: 'BPAA/2026/4098', renewalDate: '2030-11-23' },
      { ministryId: 'fire', status: 'Approved', note: 'Clean-agent fire suppression cleared.', daysWaiting: 0, updatedAt: '2026-11-30', certificateNo: 'DFRS/2026/8994', renewalDate: '2027-11-30' },
      { ministryId: 'electricity', status: 'Approved', note: '110kV substation approved.', daysWaiting: 0, updatedAt: '2026-12-06', certificateNo: 'SEDB/2026/6690', renewalDate: '2031-12-06' },
      { ministryId: 'labour', status: 'Approved', note: 'Multi-shift roster approved.', daysWaiting: 0, updatedAt: '2026-12-11', certificateNo: 'DLE/2026/3405', renewalDate: '2028-12-11' },
    ],
  },
  {
    id: 'SCVA-2026-1049',
    companyName: 'Satpura Bio-Fuel Refinery Phase II',
    sector: 'chemical',
    ownerEmail: 'infra@satpurabio.in',
    investment: '₹95 Cr',
    landArea: '15 Acres',
    workforce: '160 workers',
    submittedAt: '2026-12-02',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Lease deed authenticated.', daysWaiting: 0, updatedAt: '2026-12-07', certificateNo: 'DRLR/2026/9033', renewalDate: '2031-12-07' },
      { ministryId: 'pcb', status: 'Approved', note: 'Air emission filters cleared.', daysWaiting: 0, updatedAt: '2026-12-13', certificateNo: 'SPCB/2026/5689', renewalDate: '2028-12-13' },
      { ministryId: 'environment', status: 'Rejected', note: 'Proposed expansion overlaps the 500m eco-sensitive buffer corridor notified for the reserve forest boundary.', daysWaiting: 0, updatedAt: '2026-12-20' },
      { ministryId: 'forest', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'water', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
    ],
  },
  {
    id: 'SCVA-2026-1050',
    companyName: 'Aravalli Textile & Dyeing Park',
    sector: 'textile',
    ownerEmail: 'info@aravallitextile.in',
    investment: '₹36 Cr',
    landArea: '8 Acres',
    workforce: '280 workers',
    submittedAt: '2026-11-24',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Industrial estate deed cleared.', daysWaiting: 0, updatedAt: '2026-11-27', certificateNo: 'DRLR/2026/8911', renewalDate: '2031-11-27' },
      { ministryId: 'water', status: 'Approved', note: 'Recycled water supply sanctioned.', daysWaiting: 0, updatedAt: '2026-12-02', certificateNo: 'WSB/2026/2994', renewalDate: '2029-12-02' },
      { ministryId: 'pcb', status: 'Approved', note: 'CETP tie-up verified.', daysWaiting: 0, updatedAt: '2026-12-08', certificateNo: 'SPCB/2026/5580', renewalDate: '2028-12-08' },
      { ministryId: 'labour', status: 'Approved', note: 'Health & safety register cleared.', daysWaiting: 0, updatedAt: '2026-12-13', certificateNo: 'DLE/2026/3441', renewalDate: '2028-12-13' },
    ],
  },
  {
    id: 'SCVA-2026-1051',
    companyName: 'Malabar Marine Exports Terminal',
    sector: 'food',
    ownerEmail: 'exports@malabarmarine.in',
    investment: '₹31 Cr',
    landArea: '4.1 Acres',
    workforce: '145 workers',
    submittedAt: '2026-12-16',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Coastal industrial plot verified.', daysWaiting: 0, updatedAt: '2026-12-19', certificateNo: 'DRLR/2026/9214', renewalDate: '2031-12-19' },
      { ministryId: 'building-plan', status: 'Pending', note: '', daysWaiting: 10, updatedAt: '2026-12-19' },
      { ministryId: 'fire', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'water', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
    ],
  },
  {
    id: 'SCVA-2026-1052',
    companyName: 'Apex Automotive Components LLP',
    sector: 'manufacturing',
    ownerEmail: 'contact@apexauto.in',
    investment: '₹24 Cr',
    landArea: '3.0 Acres',
    workforce: '140 workers',
    submittedAt: '2026-11-26',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Plot verification complete.', daysWaiting: 0, updatedAt: '2026-11-29', certificateNo: 'DRLR/2026/8930', renewalDate: '2031-11-29' },
      { ministryId: 'building-plan', status: 'Approved', note: 'Shop floor plan approved.', daysWaiting: 0, updatedAt: '2026-12-04', certificateNo: 'BPAA/2026/4250', renewalDate: '2029-12-04' },
      { ministryId: 'fire', status: 'Approved', note: 'Fire extinguishers & exits cleared.', daysWaiting: 0, updatedAt: '2026-12-09', certificateNo: 'DFRS/2026/9180', renewalDate: '2027-12-09' },
      { ministryId: 'labour', status: 'Approved', note: 'LLP labor registration issued.', daysWaiting: 0, updatedAt: '2026-12-14', certificateNo: 'DLE/2026/3460', renewalDate: '2028-12-14' },
    ],
  },
  {
    id: 'SCVA-2026-1053',
    companyName: 'Indus Smart Warehousing Zone',
    sector: 'warehouse',
    ownerEmail: 'team@induswarehousing.in',
    investment: '₹48 Cr',
    landArea: '11 Acres',
    workforce: '95 workers',
    submittedAt: '2026-12-17',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Survey map validated.', daysWaiting: 0, updatedAt: '2026-12-20', certificateNo: 'DRLR/2026/9225', renewalDate: '2031-12-20' },
      { ministryId: 'building-plan', status: 'Approved', note: 'High-bay rack drawing cleared.', daysWaiting: 0, updatedAt: '2026-12-23', certificateNo: 'BPAA/2026/4490', renewalDate: '2029-12-23' },
      { ministryId: 'fire', status: 'Pending', note: '', daysWaiting: 6, updatedAt: '2026-12-23' },
      { ministryId: 'electricity', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'local-body', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
    ],
  },
  {
    id: 'SCVA-2026-1054',
    companyName: 'Nilgiri Specialty Chemicals Plant',
    sector: 'chemical',
    ownerEmail: 'safety@nilgirichem.in',
    investment: '₹62 Cr',
    landArea: '7.4 Acres',
    workforce: '170 workers',
    submittedAt: '2026-12-03',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Hazardous-zone parcel confirmed.', daysWaiting: 0, updatedAt: '2026-12-08', certificateNo: 'DRLR/2026/9055', renewalDate: '2031-12-08' },
      { ministryId: 'fire', status: 'Rejected', note: 'Minimum 12m fire tender turning radius is blocked by the proposed solvent storage tank bay.', daysWaiting: 0, updatedAt: '2026-12-16' },
      { ministryId: 'pcb', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'factories', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
      { ministryId: 'labour', status: 'Pending', note: '', daysWaiting: 0, updatedAt: '' },
    ],
  },
  {
    id: 'SCVA-2026-1055',
    companyName: 'Ganga Steel Fabrication & Foundry',
    sector: 'manufacturing',
    ownerEmail: 'works@gangasteel.in',
    investment: '₹55 Cr',
    landArea: '9.2 Acres',
    workforce: '240 workers',
    submittedAt: '2026-12-18',
    approvals: [
      { ministryId: 'revenue', status: 'Approved', note: 'Plot clearance issued.', daysWaiting: 0, updatedAt: '2026-12-21', certificateNo: 'DRLR/2026/9241', renewalDate: '2031-12-21' },
      { ministryId: 'building-plan', status: 'Approved', note: 'Crane bay design cleared.', daysWaiting: 0, updatedAt: '2026-12-24', certificateNo: 'BPAA/2026/4510', renewalDate: '2029-12-24' },
      { ministryId: 'fire', status: 'Approved', note: 'Heat-shield and hydrant test passed.', daysWaiting: 0, updatedAt: '2026-12-26', certificateNo: 'DFRS/2026/9398', renewalDate: '2027-12-26' },
      { ministryId: 'labour', status: 'Pending', note: '', daysWaiting: 5, updatedAt: '2026-12-24' },
    ],
  },
  {
    id: 'SCVA-2026-1056',
    companyName: 'Eastern Fiber Optics Campus',
    sector: 'tech',
    ownerEmail: 'infra@easternfiber.in',
    investment: '₹78 Cr',
    landArea: '5.5 Acres',
    workforce: '420 workers',
    submittedAt: '2026-11-19',
    approvals: [
      { ministryId: 'idc', status: 'Approved', note: 'Tech corridor allocation done.', daysWaiting: 0, updatedAt: '2026-11-24', certificateNo: 'SIDC/2026/7760', renewalDate: '2036-11-24' },
      { ministryId: 'building-plan', status: 'Approved', note: 'Campus structural approval done.', daysWaiting: 0, updatedAt: '2026-12-02', certificateNo: 'BPAA/2026/4218', renewalDate: '2029-12-02' },
      { ministryId: 'electricity', status: 'Approved', note: 'Dual-feed power cleared.', daysWaiting: 0, updatedAt: '2026-12-08', certificateNo: 'SEDB/2026/6798', renewalDate: '2030-12-08' },
      { ministryId: 'labour', status: 'Approved', note: 'Workforce compliance issued.', daysWaiting: 0, updatedAt: '2026-12-12', certificateNo: 'DLE/2026/3422', renewalDate: '2028-12-12' },
    ],
  },
]

export function getApplicationMeta(app) {
  const approvals = Array.isArray(app?.approvals) ? app.approvals : []
  const rejectedIndex = approvals.findIndex((item) => item.status === 'Rejected')
  const isRejected = rejectedIndex !== -1
  const rejectedItem = isRejected ? approvals[rejectedIndex] : null
  const rejectedMinistryId = rejectedItem?.ministryId || null
  const rejectedBy = rejectedItem
    ? MINISTRY_BY_ID[rejectedItem.ministryId]?.name || rejectedItem.ministryId
    : null

  const approvedCount = approvals.filter((item) => item.status === 'Approved').length
  const totalCount = approvals.length

  // First non-approved item before any rejection is the ONLY stage that receives the active request.
  const activeStageIndex = isRejected
    ? -1
    : approvals.findIndex((item) => item.status !== 'Approved')

  const activeItem = activeStageIndex !== -1 ? approvals[activeStageIndex] : null
  const activeMinistryId = activeItem?.ministryId || null
  const activeMinistryName = activeMinistryId
    ? MINISTRY_BY_ID[activeMinistryId]?.name || activeMinistryId
    : null

  const stageStates = approvals.map((item, idx) => {
    if (item.status === 'Approved') return 'Approved'
    if (item.status === 'Rejected') return 'Rejected'
    if (isRejected) return 'Stopped'
    if (idx === activeStageIndex) {
      return item.status === 'Query' ? 'Query' : 'Active'
    }
    return 'Queued'
  })

  let status = 'Pending'
  if (isRejected) {
    status = 'Rejected'
  } else if (totalCount > 0 && approvedCount === totalCount) {
    status = 'Approved'
  } else if (activeItem?.status === 'Query') {
    status = 'Query'
  }

  return {
    status,
    isRejected,
    rejectedIndex,
    rejectedMinistryId,
    rejectedBy,
    activeStageIndex,
    activeMinistryId,
    activeMinistryName,
    activeItem,
    stageStates,
    approvedCount,
    totalCount,
    stalledDays: activeItem?.daysWaiting || 0,
  }
}

export const PRECREATED_OFFICERS = [
  {
    id: 'OFF-101',
    fullName: 'Rajesh Verma',
    email: 'officer@fire.gov',
    password: 'demo123',
    ministryId: 'fire',
    department: 'Department of Fire & Rescue Services',
    role: 'officer',
  },
  {
    id: 'OFF-102',
    fullName: 'Ananya Nair',
    email: 'officer@pcb.gov',
    password: 'demo123',
    ministryId: 'pcb',
    department: 'State Pollution Control Board (SPCB)',
    role: 'officer',
  },
  {
    id: 'OFF-103',
    fullName: 'Srinivas Rao',
    email: 'officer@building.gov',
    password: 'demo123',
    ministryId: 'building-plan',
    department: 'Building Plan Approval Authority',
    role: 'officer',
  },
  {
    id: 'OFF-104',
    fullName: 'Vikram Deshmukh',
    email: 'officer@labour.gov',
    password: 'demo123',
    ministryId: 'labour',
    department: 'Department of Labour & Employment',
    role: 'officer',
  },
  {
    id: 'OFF-105',
    fullName: 'Meera Krishnan',
    email: 'officer@env.gov',
    password: 'demo123',
    ministryId: 'environment',
    department: 'Ministry of Environment, Forest & Climate Change',
    role: 'officer',
  },
  {
    id: 'OFF-106',
    fullName: 'Rohan Kulkarni',
    email: 'officer@revenue.gov',
    password: 'demo123',
    ministryId: 'revenue',
    department: 'Department of Revenue & Land Records',
    role: 'officer',
  },
]

export const SEED_BUSINESS_USERS = [
  {
    id: 'BIZ-201',
    fullName: 'Priya Sharma',
    phone: '+91 98201 44512',
    email: 'investor@bharatalloys.in',
    password: 'demo123',
    businessType: 'Incorporated Company',
    role: 'business',
  },
]
