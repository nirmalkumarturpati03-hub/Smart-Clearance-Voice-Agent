export const MINISTRIES = [
  { id: 'revenue', name: 'Department of Revenue & Land Records', shortCode: 'DRLR', slaDays: 5 },
  { id: 'building-plan', name: 'Building Plan Approval Authority', shortCode: 'BPAA', slaDays: 7 },
  { id: 'fire', name: 'Department of Fire & Rescue Services', shortCode: 'DFRS', slaDays: 6 },
  { id: 'pcb', name: 'AP State Pollution Control Board (APPCB)', shortCode: 'APPCB', slaDays: 10 },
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
