export const VOICE_LANGUAGES = [
  {
    code: 'en',
    bcp47: 'en-IN',
    label: 'English',
    native: 'English',
    greeting:
      'Welcome! Click the mic button once to speak your Business Idea / Title and Site Address together (only 2 Gemini calls total for all 5 fields).',
    batches: [
      {
        batch: 1,
        title: 'Batch 1: Business Idea & Site Address',
        fields: ['companyName', 'address'],
        question:
          'Please tell me your Business Idea or Project Title, and your Site Address together.',
      },
      {
        batch: 2,
        title: 'Batch 2: Investment, Workforce & Land Details',
        fields: ['investment', 'workforce', 'landDetails'],
        question:
          'Now tell me your Investment Amount, Workforce Size, and Land Details together. Please remember that Industry Sector must be selected manually.',
      },
    ],
    doneMessage:
      'All voice details captured in just 2 Gemini calls! Please select your Industry Sector manually on the right, review your profile, and confirm.',
    floatingReplies: {
      status: 'Check your active applications and query responses in Phase 4 (Tracking & AI Help).',
      docs: 'Verified documents saved in your Secure Document Vault can be reused across future applications without re-uploading.',
      roadmap: 'Sequential gating ensures each ministry receives your approval request only after the previous prerequisite ministry clears it.',
    },
  },
  {
    code: 'te',
    bcp47: 'te-IN',
    label: 'Telugu',
    native: 'తెలుగు',
    greeting:
      'స్వాగతం! మైక్ బటన్ ఒకసారి నొక్కి మీ వ్యాపార ఆలోచన/పేరు మరియు సైట్ చిరునామాను ఒకేసారి చెప్పండి (మొత్తం 2 జెమినీ కాల్స్ మాత్రమే).',
    batches: [
      {
        batch: 1,
        title: 'బ్యాచ్ 1: వ్యాపార ఆలోచన & సైట్ చిరునామా',
        fields: ['companyName', 'address'],
        question:
          'దయచేసి మీ వ్యాపార ఆలోచన లేదా ప్రాజెక్ట్ పేరు మరియు సైట్ చిరునామాను ఒకేసారి చెప్పండి.',
      },
      {
        batch: 2,
        title: 'బ్యాచ్ 2: పెట్టుబడి, ఉద్యోగులు & భూమి వివరాలు',
        fields: ['investment', 'workforce', 'landDetails'],
        question:
          'ఇప్పుడు మీ పెట్టుబడి మొత్తం, ఉద్యోగుల సంఖ్య మరియు భూమి వివరాలను ఒకేసారి చెప్పండి. గమనిక: ఇండస్ట్రీ సెక్టార్‌ను మీరు మాన్యువల్‌గా ఎంచుకోవాలి.',
      },
    ],
    doneMessage:
      'అన్నీ వివరాలు పూర్తయ్యాయి! దయచేసి కుడివైపు ఇండస్ట్రీ సెక్టార్‌ను మాన్యువల్‌గా ఎంచుకుని ప్రొఫైల్‌ను నిర్ధారించండి.',
    floatingReplies: {
      status: 'మీ దరఖాస్తుల స్థితిని Phase 4 (Tracking & AI Help) లో చూడండి.',
      docs: 'సెక్యూర్ డాక్యుమెంట్ వాల్ట్‌లో ధృవీకరించబడిన పత్రాలను మళ్ళీ అప్‌లోడ్ చేయకుండా ఉపయోగించవచ్చు.',
      roadmap: 'ప్రతి మంత్రిత్వ శాఖ మునుపటి శాఖ అనుమతి పూర్తయిన తర్వాతే అభ్యర్థనను పొందుతుంది.',
    },
  },
  {
    code: 'hi',
    bcp47: 'hi-IN',
    label: 'Hindi',
    native: 'हिन्दी',
    greeting:
      'स्वागत है! माइक बटन एक बार दबाएं और अपना बिज़नेस आइडिया/शीर्षक तथा साइट का पता एक साथ बताएं (सिर्फ 2 जेमिनी कॉल में सभी 5 फ़ील्ड)।',
    batches: [
      {
        batch: 1,
        title: 'बैच 1: बिज़नेस आइडिया और साइट पता',
        fields: ['companyName', 'address'],
        question:
          'कृपया अपना बिज़नेस आइडिया या प्रोजेक्ट नाम और साइट का पता एक साथ बताएं।',
      },
      {
        batch: 2,
        title: 'बैच 2: निवेश, कर्मचारी और ज़मीन का विवरण',
        fields: ['investment', 'workforce', 'landDetails'],
        question:
          'अब अपनी निवेश राशि, कर्मचारियों की संख्या और ज़मीन का विवरण एक साथ बताएं। कृपया ध्यान दें कि इंडस्ट्री सेक्टर आपको मैन्युअल रूप से चुनना होगा।',
      },
    ],
    doneMessage:
      'सभी विवरण सिर्फ 2 जेमिनी कॉल में भर गए! कृपया दाईं ओर इंडस्ट्री सेक्टर मैन्युअल रूप से चुनें और प्रोफ़ाइल कन्फ़र्म करें।',
    floatingReplies: {
      status: 'अपने आवेदन की स्थिति Phase 4 (Tracking & AI Help) में देखें।',
      docs: 'सिक्योर डॉक्यूमेंट वॉल्ट में सत्यापित दस्तावेज़ दोबारा अपलोड किए बिना उपयोग किए जा सकते हैं।',
      roadmap: 'प्रत्येक मंत्रालय को पिछली स्वीकृति पूरी होने के बाद ही क्रमबद्ध रूप से अनुरोध भेजा जाता है।',
    },
  },
]

export function getDocumentChecklistForBusinessType(businessType) {
  const common = [
    { id: 'pan', title: 'Company / Proprietor PAN Card', category: 'Identity', required: true },
    { id: 'gst', title: 'GST Registration Certificate', category: 'Tax', required: true },
    { id: 'address', title: 'Site Address Proof & Lease / Ownership Deed', category: 'Property', required: true },
    { id: 'land-map', title: 'Survey Map & Industrial Land Use Certificate', category: 'Land', required: true },
    { id: 'building-drawing', title: 'Approved Structural / Building Plan Blueprint', category: 'Safety', required: true },
    { id: 'fire-layout', title: 'Fire Safety & Emergency Exit Layout', category: 'Safety', required: true },
  ]

  if (businessType === 'LLP') {
    return [
      { id: 'llp-deed', title: 'LLP Incorporation Certificate & Agreement', category: 'Legal', required: true },
      { id: 'dp-kyc', title: 'Designated Partners KYC & Authorization', category: 'Identity', required: true },
      ...common,
    ]
  }
  if (businessType === 'Sole Proprietorship') {
    return [
      { id: 'shop-act', title: 'Shop & Establishment / Udyam Registration', category: 'Legal', required: true },
      { id: 'owner-aadhaar', title: 'Proprietor Aadhaar & Address Proof', category: 'Identity', required: true },
      ...common,
    ]
  }
  return [
    { id: 'coi', title: 'Certificate of Incorporation (MCA) & MoA/AoA', category: 'Legal', required: true },
    { id: 'board-res', title: 'Board Resolution for Authorized Signatory', category: 'Legal', required: true },
    ...common,
  ]
}

export function getRejectionInsights(ministryId, note) {
  const byMinistry = {
    revenue: {
      reasons: [
        'Ownership Proof / Encumbrance Certificate (EC 13–30 years) is missing, incomplete, or shows active loans/legal disputes.',
        'Land Use Conversion Order (NALA) from agricultural to industrial use or its fee receipt is absent or unverified.',
        'Plot boundaries and measurements on the Survey Map (FMB / Tippon) do not match the actual ground survey number or lack clear access road proof.',
        'Land falls under prohibited / reserve / water-body / forest list, or latest land revenue / property tax receipts show pending dues.',
      ],
      corrections: [
        'Upload clear PDF copies of Registered Sale/Lease Deed, latest Pahani/Adangal & 1-B, and a 13–30 year Encumbrance Certificate (EC).',
        'Attach the approved NALA Industrial Land Conversion Order along with its payment receipt and latest paid tax receipts.',
        'Submit a signed FMB / Tippon survey map matching the exact plot survey numbers and marking direct road access.',
      ],
    },
    'building-plan': {
      reasons: [
        'Architectural floor plans, sections, or elevations are unsigned by a licensed architect/engineer or miss setback measurements.',
        'Prerequisite Land Ownership Proof or Revenue NALA conversion clearance is missing or mismatched with the site plan.',
        'Structural Stability Certificate (for factory load) or Soil Test Report (for large/multi-story units) is absent.',
        'Required linked NOCs (Revenue, Airport height clearance if near airport, or APPCB initial consent) or scrutiny fee receipt are missing.',
      ],
      corrections: [
        'Re-upload architect/engineer-signed building plans showing exact plot dimensions, roads, and neighboring structures.',
        'Attach a valid Structural Stability Certificate and Soil Test Report from licensed engineers.',
        'Include Revenue/NALA clearance, applicable linked NOCs, tax receipts, and the scrutiny fee payment proof.',
      ],
    },
    pcb: {
      reasons: [
        'Water balance diagram, ETP/STP technical drawings, or air pollution control specs (chimneys, filters, scrubbers) are incomplete or undersized.',
        'Detailed Project Report (DPR) omits raw materials, production capacity, process flow diagram, or CA fixed capital certificate.',
        'Solid and hazardous waste quantities, 90-day storage buffer, or authorized disposal plan are missing.',
        'Missing linked approvals (Building Plan/ULB NOC, Fire NOC, EIA Environmental Clearance if applicable), online fee receipt, or signed undertaking.',
      ],
      corrections: [
        'Submit an updated DPR with process flow diagram, raw/finished material quantities, and CA fixed capital certificate.',
        'Attach engineer-certified ETP/STP, water balance, air pollution control, and hazardous waste disposal plans.',
        'Upload GST/PAN/Incorporation proofs, GPS site layout, consent fee receipt, and signed declaration.',
      ],
    },
    fire: {
      reasons: [
        'Fire Safety Drawings are not marked in red or miss exits, staircases, driveways, hydrants, or sprinkler layouts.',
        'Buildings above 15m or large industries are missing the fire system cost estimate or mandatory 15% bank guarantee.',
        'Signed Undertaking (Form No. 17) on ₹100 non-judicial stamp paper or Risk Analysis Report is absent/incomplete.',
        'Incorrect/missing fee challan (₹5,000/block ≤15m or ₹10/sq.m >15m), or Occupancy NOC prerequisites (approved building plan, provisional NOC, testing certs) are missing.',
      ],
      corrections: [
        'Re-upload authorized architect/engineer-signed red-marked fire drawings clearly showing exits, setbacks, and hydrants.',
        'Attach Form No. 17 on ₹100 non-judicial stamp paper, fee challan, and (if >15m) cost estimate + 15% bank guarantee.',
        'Include the Risk Analysis Report and approved Municipality Building Plan / installation test certificates.',
      ],
    },
    factories: {
      reasons: [
        'Factory plan drawings lack safe machine spacing, clear walking aisles, emergency exits, ventilation, lighting, or moving-part guarding.',
        'Worker welfare facilities (drinking water, separate men/women toilets, washing areas, first-aid, canteen/rest rooms) are missing from the layout.',
        'Machinery & Power list (HP/kW ratings), process flow diagram, or linked APPCB (CTE/CTO) & Fire Safety NOC clearances are incomplete.',
        'If using pressurized boilers, maker test certificate, hydraulic test report, or accurate HP/worker-based fee receipt is missing.',
      ],
      corrections: [
        'Submit engineer/architect-signed factory plans showing exact machine placement, exits, ventilation, and worker welfare rooms.',
        'Attach complete process flow diagram, HP/kW machinery list, Occupier/Manager ID proofs, and fee receipt matching HP & worker count.',
        'Include linked APPCB Consent and Fire NOC (plus boiler maker/hydraulic test certificates if boilers are installed).',
      ],
    },
    labour: {
      reasons: [
        'Company registration papers (COI/LLP/Partnership/Udyam), company PAN, or Owner/Manager Aadhaar, address proof & photos are incomplete.',
        'Premises proof is missing a valid Sale/Lease deed or latest electricity bill / property tax receipt.',
        'Employee list omits male/female breakdown, job roles, wages, joining dates, working hours, or weekly off days.',
        'Missing linked Trade/Factory License, Labour Contractor Agreement (if applicable), worker-based fee receipt, or signed declaration.',
      ],
      corrections: [
        'Upload clear entity registration, PAN, premises deed + latest electricity bill, and owner/manager KYC with photos.',
        'Attach a complete worker roster (gender split, roles, wages, joining dates) and business hours/weekly off note.',
        'Include applicable Factory/Trade license, contractor agreement, online fee receipt, and signed labour-law undertaking.',
      ],
    },
    electricity: {
      reasons: [
        'Total connected/contracted load (kW/HP/kVA) does not match LT/HT supply feasibility or the machinery load list is incomplete.',
        'Nearby power pole, substation, or transformer/feeder capacity cannot safely handle the requested industrial load without upgrades.',
        'Safety & earthing layout, wiring completion/test certificate signed by a licensed electrical contractor, or Electrical Inspectorate HT approval is missing.',
        'Pending electricity dues exist on the plot, or linked Building Plan / APPCB / Fire NOC approvals & security deposit receipt are absent.',
      ],
      corrections: [
        'Submit licensed-contractor-signed site wiring diagram (showing nearest pole/substation) and complete HP/kW machinery load list.',
        'Attach the contractor wiring test certificate, clear-dues confirmation, and HT Electrical Inspectorate approval (if HT load).',
        'Upload linked Building Plan / APPCB / Fire approvals, indemnity bond/power supply agreement, and fee/deposit receipts.',
      ],
    },
  }

  const fallback = {
    reasons: [
      'Submitted technical drawing does not match the latest survey number or plot dimensions.',
      'Required statutory fee receipt or authorized signatory seal is missing from the annexure.',
      'Supporting compliance certificate from the prerequisite department is expired or unreadable.',
      note
        ? `Officer highlighted a specific compliance gap: "${note}"`
        : 'Safety / zoning parameters fall below minimum department checklist thresholds.',
    ],
    corrections: [
      'Verify plot dimensions and survey numbers across all attached vault documents.',
      'Re-upload crisp, signed PDF annexures addressing each checklist comment.',
      'Request a quick clarification call via the AI Voice Assistant before resubmitting.',
    ],
  }

  return byMinistry[ministryId] || fallback
}

export function getQueryExplanation(queryNote, ministryName) {
  return {
    simpleExplanation: `In simple terms, ${ministryName} is pausing your approval only to verify one technical detail before clearing your file: "${queryNote}". Once you upload or confirm this detail, your application immediately resumes and the next department in sequence will stay ready.`,
    draftReply: `Respected Officer, thank you for your review. Regarding your query ("${queryNote}"), we have updated the floor layout drawings and verified compliance with the applicable safety norms. The revised certified drawing is attached from our Secure Document Vault. Kindly review and proceed with clearance approval.`,
  }
}
