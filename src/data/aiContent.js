export const VOICE_LANGUAGES = [
  {
    code: 'en',
    label: 'English',
    native: 'English',
    greeting:
      'Welcome! Tap the microphone and tell me about your business idea, site address, investment amount, land details, and workforce size.',
    prompts: [
      {
        field: 'companyName',
        question: 'What is your business idea or project name?',
        sampleTranscript: 'We want to set up NovaPack Eco Cartons manufacturing unit.',
        value: 'NovaPack Eco Cartons Pvt Ltd',
      },
      {
        field: 'address',
        question: 'Please share your site address / address proof location.',
        sampleTranscript: 'Plot 42, Phase II Industrial Park, Hyderabad, Telangana.',
        value: 'Plot 42, Phase II Industrial Park, Hyderabad',
      },
      {
        field: 'investment',
        question: 'What is your total estimated investment amount?',
        sampleTranscript: 'Approximately 18 crore rupees in plant and machinery.',
        value: '₹18 Cr',
      },
      {
        field: 'landDetails',
        question: 'Describe your land details (area and ownership/lease).',
        sampleTranscript: '3.5 acres leased industrial land in green-category zone.',
        value: '3.5 Acres (Industrial Lease)',
      },
      {
        field: 'workforce',
        question: 'What is your expected workforce size?',
        sampleTranscript: 'Around 115 employees across two shifts.',
        value: '115 workers',
      },
    ],
    doneMessage:
      'Great! I have auto-generated your editable Business Profile on the right. Please review and confirm it to unlock your tailored Document Checklist and Approval Roadmap.',
    floatingReplies: {
      status: 'Your active application Deccan MedTech Manufacturing Unit has a query from Department of Fire & Rescue Services. Open "Tracking & AI Help" to view the simplified explanation and send a draft reply.',
      docs: 'Verified documents saved in your Secure Document Vault can be reused across future applications with one click — no re-uploading required.',
      roadmap: 'Sequential gating ensures each ministry receives your approval request only after the previous prerequisite ministry clears it.',
    },
  },
  {
    code: 'te',
    label: 'Telugu',
    native: 'తెలుగు',
    greeting:
      'స్వాగతం! మైక్రోఫోన్ నొక్కి మీ వ్యాపార ఆలోచన, చిరునామా, పెట్టుబడి, భూమి వివరాలు మరియు ఉద్యోగుల సంఖ్యను చెప్పండి.',
    prompts: [
      {
        field: 'companyName',
        question: 'మీ వ్యాపార ఆలోచన లేదా ప్రాజెక్ట్ పేరు ఏమిటి?',
        sampleTranscript: 'నోవాప్యాక్ ఎకో కార్టన్స్ తయారీ యూనిట్ ప్రారంభించాలనుకుంటున్నాము.',
        value: 'NovaPack Eco Cartons Pvt Ltd',
      },
      {
        field: 'address',
        question: 'మీ సైట్ చిరునామా / చిరునామా రుజువు స్థలం చెప్పండి.',
        sampleTranscript: 'ప్లాట్ 42, ఫేజ్ II ఇండస్ట్రియల్ పార్క్, హైదరాబాద్.',
        value: 'Plot 42, Phase II Industrial Park, Hyderabad',
      },
      {
        field: 'investment',
        question: 'మీ అంచనా పెట్టుబడి మొత్తం ఎంత?',
        sampleTranscript: 'సుమారు 18 కోట్ల రూపాయలు.',
        value: '₹18 Cr',
      },
      {
        field: 'landDetails',
        question: 'భూమి వివరాలు (విస్తీర్ణం మరియు యాజమాన్యం/లీజు) చెప్పండి.',
        sampleTranscript: '3.5 ఎకరాల పారిశ్రామిక లీజు భూమి.',
        value: '3.5 Acres (Industrial Lease)',
      },
      {
        field: 'workforce',
        question: 'మీరు ఎంతమంది ఉద్యోగులను నియమిస్తారు?',
        sampleTranscript: 'రెండు షిఫ్టుల్లో దాదాపు 115 మంది ఉద్యోగులు.',
        value: '115 workers',
      },
    ],
    doneMessage:
      'అద్భుతం! మీ వ్యాపార ప్రొఫైల్ కుడివైపు సిద్ధమైంది. దయచేసి సమీక్షించి నిర్ధారించండి.',
    floatingReplies: {
      status: 'మీ Deccan MedTech దరఖాస్తుకు ఫైర్ & రెస్క్యూ శాఖ నుండి ప్రశ్న వచ్చింది. "Tracking & AI Help" లో సులభమైన వివరణ మరియు డ్రాఫ్ట్ సమాధానాన్ని చూడండి.',
      docs: 'సెక్యూర్ డాక్యుమెంట్ వాల్ట్‌లో ధృవీకరించబడిన పత్రాలను భవిష్యత్ అనుమతులకు మళ్ళీ అప్‌లోడ్ చేయకుండా ఉపయోగించవచ్చు.',
      roadmap: 'ప్రతి మంత్రిత్వ శాఖ మునుపటి శాఖ అనుమతి పూర్తయిన తర్వాతే అభ్యర్థనను పొందుతుంది.',
    },
  },
  {
    code: 'hi',
    label: 'Hindi',
    native: 'हिन्दी',
    greeting:
      'स्वागत है! माइक्रोफ़ोन दबाएं और अपना बिज़नेस आइडिया, पता प्रमाण, निवेश राशि, ज़मीन का विवरण और कर्मचारियों की संख्या बताएं।',
    prompts: [
      {
        field: 'companyName',
        question: 'आपका बिज़नेस आइडिया या प्रोजेक्ट नाम क्या है?',
        sampleTranscript: 'हम नोवापैक इको कार्टन्स मैन्युफैक्चरिंग यूनिट शुरू करना चाहते हैं।',
        value: 'NovaPack Eco Cartons Pvt Ltd',
      },
      {
        field: 'address',
        question: 'कृपया साइट का पता / पता प्रमाण स्थान बताएं।',
        sampleTranscript: 'प्लॉट 42, फेज़ II इंडस्ट्रियल पार्क, हैदराबाद।',
        value: 'Plot 42, Phase II Industrial Park, Hyderabad',
      },
      {
        field: 'investment',
        question: 'आपकी कुल अनुमानित निवेश राशि कितनी है?',
        sampleTranscript: 'लगभग 18 करोड़ रुपये।',
        value: '₹18 Cr',
      },
      {
        field: 'landDetails',
        question: 'ज़मीन का विवरण (क्षेत्रफल और लीज/मालिकाना) बताएं।',
        sampleTranscript: '3.5 एकड़ औद्योगिक लीज भूमि।',
        value: '3.5 Acres (Industrial Lease)',
      },
      {
        field: 'workforce',
        question: 'अनुमानित कर्मचारियों की संख्या क्या है?',
        sampleTranscript: 'दो शिफ्टों में लगभग 115 कर्मचारी।',
        value: '115 workers',
      },
    ],
    doneMessage:
      'बहुत बढ़िया! आपका एडिटेबल बिज़नेस प्रोफ़ाइल तैयार है। कृपया समीक्षा करके कन्फ़र्म करें।',
    floatingReplies: {
      status: 'आपके Deccan MedTech आवेदन पर फायर एंड रेस्क्यू विभाग से प्रश्न आया है। "Tracking & AI Help" में सरल व्याख्या और ड्राफ्ट उत्तर देखें।',
      docs: 'सिक्योर डॉक्यूमेंट वॉल्ट में सत्यापित दस्तावेज़ भविष्य की स्वीकृतियों के लिए दोबारा अपलोड किए बिना उपयोग किए जा सकते हैं।',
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
    pcb: {
      reasons: [
        'Effluent Treatment Plant (ETP) design capacity appears undersized relative to projected daily process discharge.',
        'Hazardous waste storage shed blueprint is missing the mandated 90-day containment buffer and secondary bunding.',
        'Air emission stack height and online Continuous Emission Monitoring System (CEMS) specs were not attached.',
        'Third-party lab baseline soil/groundwater test report is outdated or missing signature.',
      ],
      corrections: [
        'Upload a revised ETP engineering calculation certified by an SPCB-empanelled environmental consultant.',
        'Mark the impervious hazardous storage zone with drainage trap and labeling in the site layout.',
        'Attach CEMS vendor specification sheet and updated stack height calculation.',
      ],
    },
    fire: {
      reasons: [
        'Minimum 12m unobstructed fire tender turning radius or 6m internal driveway setback is obstructed.',
        'Dedicated overhead/underground static fire water storage capacity does not meet NBC industrial norms.',
        'Emergency exit travel distance exceeds maximum permitted limit or stairwell pressurization specs are absent.',
        'Hazardous/chemical storage zone lacks foam/suppression system schematic and detector zoning.',
      ],
      corrections: [
        'Reposition storage tanks/loading bays on the CAD plan to restore full 12m fire tender access.',
        'Increase fire water tank sizing and attach pump-room hydraulic calculation sheet.',
        'Submit updated evacuation blueprint showing dual pressurized exits and assembly point.',
      ],
    },
    environment: {
      reasons: [
        'Site boundary falls inside or overlaps a notified eco-sensitive buffer corridor / reserve forest zone.',
        'Environmental Impact Assessment (EIA) public hearing summary or mitigation matrix is incomplete.',
        'Greenbelt plantation area falls below the mandatory 33% total plot coverage norm.',
        'Stormwater harvesting and zero-runoff layout lacks hydrological verification.',
      ],
      corrections: [
        'Re-align the project boundary or furnish a DGPS-certified geo-referenced map outside the buffer zone.',
        'Attach an updated 33% greenbelt plantation schedule specifying native species.',
        'Update the Environmental Management Plan (EMP) with quarterly monitoring commitments.',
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
