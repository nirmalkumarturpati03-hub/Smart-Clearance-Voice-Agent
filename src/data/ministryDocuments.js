import { SECTORS } from './seedData'

// Canonical shared docKeys let applicants upload a document ONCE (e.g. Sale Deed,
// Company Registration, Tax Receipts) and automatically reuse it across every ministry
// that asks for it.
export const MINISTRY_DOCUMENTS = {
  revenue: [
    {
      docKey: 'ownership-proof',
      title: 'Ownership Proof',
      category: 'Land & Ownership',
      description: 'Registered Sale Deed or Lease Agreement copy.',
    },
    {
      docKey: 'revenue-records',
      title: 'Revenue Records',
      category: 'Revenue',
      description: 'Latest Pahani / Adangal, 1-B copy, and Pattadar Passbook (if applicable).',
    },
    {
      docKey: 'encumbrance-certificate',
      title: 'Encumbrance Certificate (EC)',
      category: 'Legal',
      description: 'Usually for the past 13 to 30 years to confirm there are no loans or legal claims on the land.',
    },
    {
      docKey: 'nala-conversion',
      title: 'Land Conversion Order (NALA)',
      category: 'Land Conversion',
      description: 'Approval order showing the land is converted from agricultural to industrial use, along with the fee receipt.',
    },
    {
      docKey: 'survey-map-fmb',
      title: 'Survey Map (FMB / Tippon)',
      category: 'Land & Survey',
      description: 'Field Measurement Book (FMB) / Tippon copy with survey numbers and the factory site plan.',
    },
    {
      docKey: 'company-registration-pan-id',
      title: 'Company Registration Papers',
      category: 'Entity & ID',
      description: 'Certificate of Incorporation, PAN, and ID proofs of the owner/directors.',
    },
    {
      docKey: 'tax-receipts',
      title: 'Tax Receipts',
      category: 'Tax',
      description: 'Latest paid land revenue / property tax receipts.',
    },
  ],

  'building-plan': [
    {
      docKey: 'ownership-proof',
      title: 'Land Ownership Proof & NALA Clearance',
      category: 'Land & Ownership',
      description: 'Sale Deed or Lease Agreement, plus Revenue & Land Records clearance (like Land Conversion / NALA order).',
    },
    {
      docKey: 'site-plan-location-map',
      title: 'Site Plan & Location Map',
      category: 'Plans & Maps',
      description: 'Showing exact plot measurements, survey numbers, surrounding roads, and nearby buildings.',
    },
    {
      docKey: 'architectural-building-plans',
      title: 'Architectural & Building Plans',
      category: 'Architectural',
      description: 'Detailed floor plans, sections, and elevations signed by a licensed architect or engineer.',
    },
    {
      docKey: 'structural-stability-cert',
      title: 'Structural Stability Certificate',
      category: 'Engineering',
      description: 'Signed by a licensed structural engineer confirming the building can safely hold the factory load.',
    },
    {
      docKey: 'soil-test-report',
      title: 'Soil Test Report',
      category: 'Geotechnical',
      description: 'Required for larger or multi-story industrial buildings to check ground strength.',
    },
    {
      docKey: 'building-linked-nocs',
      title: 'Prior / Linked NOCs',
      category: 'Linked NOCs',
      description: 'Depending on the location and factory type: Revenue NOC, Airport Authority height clearance (if near an airport), or Pollution Board initial consent.',
    },
    {
      docKey: 'company-registration-pan-id',
      title: 'Company & Tax Documents',
      category: 'Entity & Tax',
      description: 'Company registration papers, PAN, ID proof, and latest property/land tax receipts.',
    },
    {
      docKey: 'building-fee-receipt',
      title: 'Application Fee Receipt',
      category: 'Fee Proof',
      description: 'Proof of payment for building plan scrutiny and approval fees.',
    },
  ],

  pcb: [
    {
      docKey: 'company-registration-pan-id',
      title: 'Company & ID Proofs',
      category: 'Entity & ID',
      description: 'Certificate of Incorporation / Partnership Deed / MSME Registration, PAN Card, Aadhaar Card of the authorized person, and GST certificate (if applicable).',
    },
    {
      docKey: 'ownership-proof',
      title: 'Land & Site Details',
      category: 'Land & Site',
      description: 'Sale Deed or Lease Deed, Site Plan and Factory Layout Plan showing process areas, and GPS/location map.',
    },
    {
      docKey: 'dpr-report',
      title: 'Detailed Project Report (DPR)',
      category: 'Technical',
      description: 'Covering total investment, raw materials, finished products, manufacturing process flow diagram, and production capacity.',
    },
    {
      docKey: 'water-air-pollution-plans',
      title: 'Water & Air Pollution Plans',
      category: 'Environment',
      description: 'Water balance diagram, ETP/STP technical report and drawings, and details of air pollution control equipment (chimneys, filters, scrubbers).',
    },
    {
      docKey: 'waste-management-plan',
      title: 'Waste Management Plan',
      category: 'Environment',
      description: 'Details of solid waste and hazardous waste quantities and disposal methods.',
    },
    {
      docKey: 'pcb-linked-approvals',
      title: 'Linked Approvals / Certificates',
      category: 'Linked NOCs',
      description: 'Building Plan approval / local body NOC, Fire Safety NOC (when applicable), Environmental Clearance (for larger projects under EIA rules), and a CA/Expert certificate confirming fixed capital investment.',
    },
    {
      docKey: 'pcb-fee-undertaking',
      title: 'Fee Receipt & Undertaking',
      category: 'Fee & Declaration',
      description: 'Proof of online consent fee payment and a signed declaration/undertaking.',
    },
  ],

  fire: [
    {
      docKey: 'fire-safety-drawings',
      title: 'Fire Safety Drawings (Marked in Red)',
      category: 'Fire Drawings',
      description: 'Site plan, floor plans, sectional elevations, and terrace plans signed by an authorized architect/engineer showing all exits, staircases, driveways, hydrants, and sprinklers.',
    },
    {
      docKey: 'fire-cost-estimate-bg',
      title: 'Cost Estimate & Bank Guarantee',
      category: 'Financial',
      description: 'For larger industries and buildings above 15m, an estimate of fire safety systems plus a 15% bank guarantee on that estimated cost.',
    },
    {
      docKey: 'fire-form-17-undertaking',
      title: 'Undertaking (Form No. 17)',
      category: 'Declaration',
      description: 'Signed undertaking on a ₹100 non-judicial stamp paper confirming fire safety rules will be followed.',
    },
    {
      docKey: 'fire-risk-analysis',
      title: 'Risk Analysis Report',
      category: 'Safety Technical',
      description: 'Technical report detailing fire/explosion risks and safety controls (for large-scale industries / higher buildings).',
    },
    {
      docKey: 'fire-fee-challan',
      title: 'Fee Challan / Payment Proof',
      category: 'Fee Proof',
      description: 'Online payment receipt (typically ₹5,000 per block up to 15m, or ₹10 per sq. meter of total built-up area above 15m).',
    },
    {
      docKey: 'fire-occupancy-linked',
      title: 'For Final / Occupancy NOC',
      category: 'Linked NOCs',
      description: 'Copy of the Municipality Approved Building Plan, the Provisional NOC, and installation/testing certificates for the fire systems.',
    },
  ],

  factories: [
    {
      docKey: 'factory-plan-drawings',
      title: 'Factory Plan Drawings (Signed by Licensed Engineer/Architect)',
      category: 'Factory Plans',
      description: 'Site plan showing plot boundaries and surrounding areas; building layout showing exact placement of every machine, staircase, exit, and ventilation point.',
    },
    {
      docKey: 'process-flow-diagram',
      title: 'Process Flow Diagram',
      category: 'Technical',
      description: 'Step-by-step chart of how raw materials are turned into finished products (plus list of raw materials and finished goods).',
    },
    {
      docKey: 'machinery-power-list',
      title: 'Machinery & Power Details',
      category: 'Machinery',
      description: 'List of all machines with their HP (Horsepower) or kW rating.',
    },
    {
      docKey: 'ownership-proof',
      title: 'Land & Ownership Proof',
      category: 'Land & Ownership',
      description: 'Sale Deed or Lease Deed, plus local body/building plan approval.',
    },
    {
      docKey: 'company-registration-pan-id',
      title: 'Company & Occupier Details',
      category: 'Entity & ID',
      description: 'Certificate of Incorporation / Partnership Deed, PAN, and ID/address proof of the "Occupier" (director/owner) and Factory Manager.',
    },
    {
      docKey: 'factory-linked-clearances',
      title: 'Linked Clearances',
      category: 'Linked NOCs',
      description: 'Pollution Control Board consent (CTE/CTO) and Fire Safety NOC (when applicable).',
    },
    {
      docKey: 'boiler-certificates',
      title: 'For Boilers (if used)',
      category: 'Boiler Safety',
      description: "Boiler maker's test certificate, technical drawings, hydraulic test report, and fee receipt.",
    },
    {
      docKey: 'factory-fee-receipt',
      title: 'Application Fee Receipt',
      category: 'Fee Proof',
      description: 'Proof of online fee payment (usually calculated based on total Horsepower and number of workers).',
    },
  ],

  labour: [
    {
      docKey: 'company-registration-pan-id',
      title: 'Company Registration Papers',
      category: 'Entity & ID',
      description: 'Certificate of Incorporation / Partnership Deed / LLP Agreement / MSME Udyam registration, and company PAN.',
    },
    {
      docKey: 'owner-manager-details',
      title: 'Owner & Manager Details',
      category: 'Identity',
      description: 'Aadhaar, PAN, address proof, and photographs of the employer/directors and authorized manager.',
    },
    {
      docKey: 'ownership-proof',
      title: 'Premises Proof',
      category: 'Premises',
      description: 'Sale Deed, Lease/Rental Agreement, and latest electricity bill or property tax receipt for the work location.',
    },
    {
      docKey: 'employee-list-details',
      title: 'Employee List & Details',
      category: 'Workforce',
      description: 'Total number of male and female workers, job roles, salary/wage details, and joining dates.',
    },
    {
      docKey: 'nature-of-business',
      title: 'Nature of Business',
      category: 'Operations',
      description: 'Brief description of business activities, working hours, and weekly off days.',
    },
    {
      docKey: 'labour-linked-approvals',
      title: 'Linked Approvals (When Applicable)',
      category: 'Linked NOCs',
      description: 'Local body/trade license or Factory License (for manufacturing units), and Labour Contractor Agreement (if hiring through a contractor).',
    },
    {
      docKey: 'labour-fee-undertaking',
      title: 'Fee Receipt & Undertaking',
      category: 'Fee & Declaration',
      description: 'Proof of online registration fee payment (usually based on total worker count) and a signed declaration confirming labour laws will be followed.',
    },
  ],

  electricity: [
    {
      docKey: 'company-registration-pan-id',
      title: 'Identity & Company Proof',
      category: 'Entity & ID',
      description: 'Certificate of Incorporation / LLP Agreement / Partnership Deed, company PAN, and Aadhaar/ID proof of the authorized person.',
    },
    {
      docKey: 'ownership-proof',
      title: 'Ownership / Occupancy Proof',
      category: 'Land & Ownership',
      description: 'Sale Deed, Lease Deed, or Allotment Letter for the factory plot/building.',
    },
    {
      docKey: 'site-electrical-wiring-diagram',
      title: 'Site Plan & Electrical Wiring Diagram',
      category: 'Electrical',
      description: 'Location map showing nearest power pole/substation, plus internal wiring layout signed by a licensed electrical contractor.',
    },
    {
      docKey: 'machinery-power-list',
      title: 'Machinery & Load List',
      category: 'Machinery',
      description: "Complete list of machines with each machine's HP / kW rating and total connected load.",
    },
    {
      docKey: 'electricity-linked-approvals',
      title: 'Linked Approvals (When Applicable)',
      category: 'Linked NOCs',
      description: 'Local Body / Building Plan Approval, Pollution Control Board Consent (CTE/CTO), Fire Safety NOC (larger units), and Electrical Inspectorate Approval (HT connections / transformers / generators).',
    },
    {
      docKey: 'electrical-test-certificate',
      title: 'Test Certificate',
      category: 'Electrical',
      description: 'Wiring completion and test report signed by a licensed electrical contractor.',
    },
    {
      docKey: 'electricity-indemnity-fee',
      title: 'Indemnity Bond / Undertaking & Fee Receipt',
      category: 'Fee & Declaration',
      description: 'Signed power supply agreement, proof of application/processing fee, and security deposit payment.',
    },
  ],

  // Clean fallback checklists for the remaining 5 specialized ministries
  environment: [
    {
      docKey: 'company-registration-pan-id',
      title: 'Company Registration & ID Proof',
      category: 'Entity & ID',
      description: 'Incorporation / LLP / Udyam papers, PAN, and authorized signatory ID.',
    },
    {
      docKey: 'ownership-proof',
      title: 'Land & Ownership Proof',
      category: 'Land & Ownership',
      description: 'Sale Deed / Lease Agreement and site boundary coordinates.',
    },
    {
      docKey: 'dpr-report',
      title: 'Project Report & EIA Summary',
      category: 'Environment',
      description: 'Environmental Impact Assessment and mitigation plan.',
    },
  ],
  water: [
    {
      docKey: 'company-registration-pan-id',
      title: 'Company Registration & ID Proof',
      category: 'Entity & ID',
      description: 'Incorporation papers, PAN, and authorized person ID.',
    },
    {
      docKey: 'ownership-proof',
      title: 'Site Ownership / Lease Proof',
      category: 'Land & Ownership',
      description: 'Sale Deed / Lease Deed and site layout plan.',
    },
    {
      docKey: 'water-air-pollution-plans',
      title: 'Water Demand & Balance Diagram',
      category: 'Water',
      description: 'Estimated daily water consumption and recycling/disposal plan.',
    },
  ],
  'local-body': [
    {
      docKey: 'company-registration-pan-id',
      title: 'Company Registration & ID Proof',
      category: 'Entity & ID',
      description: 'Incorporation / Udyam registration, PAN, and ID proof.',
    },
    {
      docKey: 'ownership-proof',
      title: 'Premises Ownership / Lease Proof',
      category: 'Premises',
      description: 'Sale Deed or Lease Agreement for the site.',
    },
    {
      docKey: 'tax-receipts',
      title: 'Property / Land Tax Receipt',
      category: 'Tax',
      description: 'Latest paid property tax receipt.',
    },
  ],
  idc: [
    {
      docKey: 'company-registration-pan-id',
      title: 'Company Registration & ID Proof',
      category: 'Entity & ID',
      description: 'Certificate of Incorporation, PAN, and director ID proof.',
    },
    {
      docKey: 'dpr-report',
      title: 'Detailed Project Report (DPR)',
      category: 'Technical',
      description: 'Investment, land requirement, workforce, and timeline.',
    },
  ],
  forest: [
    {
      docKey: 'ownership-proof',
      title: 'Land Ownership & Boundary Map',
      category: 'Land & Survey',
      description: 'Sale Deed / Lease Agreement and DGPS boundary map.',
    },
    {
      docKey: 'survey-map-fmb',
      title: 'Survey Map (FMB / Tippon)',
      category: 'Land & Survey',
      description: 'Field Measurement Book copy with survey numbers.',
    },
  ],
}

export function getDocumentsForMinistry(ministryId) {
  return MINISTRY_DOCUMENTS[ministryId] || []
}

export function getUniqueRequiredDocsForSector(sectorId = 'manufacturing') {
  const sector = SECTORS.find((s) => s.id === sectorId) || SECTORS[0]
  const seen = new Set()
  const uniqueDocs = []

  sector.ministries.forEach((ministryId) => {
    const docs = getDocumentsForMinistry(ministryId)
    docs.forEach((doc) => {
      if (!seen.has(doc.docKey)) {
        seen.add(doc.docKey)
        uniqueDocs.push({ ...doc, id: doc.docKey })
      }
    })
  })

  return { sector, ministryIds: sector.ministries, uniqueDocs }
}
