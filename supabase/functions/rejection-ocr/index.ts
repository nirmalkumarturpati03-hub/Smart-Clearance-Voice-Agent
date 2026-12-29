import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import JSZip from "npm:jszip@3.10.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
];

const MINISTRY_RULES: Record<
  string,
  { name: string; parameters: string[]; requiredDocs: { docKey: string; title: string }[] }
> = {
  revenue: {
    name: "Department of Revenue & Land Records",
    parameters: [
      "Clear Ownership (legal title, no court cases/disputes)",
      "Land Use Conversion (NALA order from agricultural to industrial use + fee receipt)",
      "Government / Prohibited Land Check (not reserve, water body, forest, or prohibited list)",
      "Boundaries & Measurements (paper size matches ground survey number / FMB / Tippon)",
      "Access Road (proper road to reach factory without crossing another's land)",
      "No Pending Dues (latest land revenue / property tax paid)",
    ],
    requiredDocs: [
      { docKey: "ownership-proof", title: "Ownership Proof (Sale Deed / Lease Agreement)" },
      { docKey: "revenue-records", title: "Revenue Records (Pahani / Adangal, 1-B, Pattadar Passbook)" },
      { docKey: "encumbrance-certificate", title: "Encumbrance Certificate (EC 13-30 yrs)" },
      { docKey: "nala-conversion", title: "Land Conversion Order (NALA) + fee receipt" },
      { docKey: "survey-map-fmb", title: "Survey Map (FMB / Tippon) with site plan" },
      { docKey: "company-registration-pan-id", title: "Company Registration, PAN & ID proofs" },
      { docKey: "tax-receipts", title: "Latest Land Revenue / Property Tax Receipts" },
    ],
  },
  "building-plan": {
    name: "Building Plan Approval Authority",
    parameters: [
      "Land Ownership & NALA clearance verified",
      "Site Plan measurements, survey numbers, roads & setbacks",
      "Architectural floor plans, sections & elevations signed by licensed architect/engineer",
      "Structural Stability Certificate confirming factory load capacity",
      "Soil Test Report for larger / multi-story industrial buildings",
      "Prior/Linked NOCs (Revenue NOC, Airport height clearance if applicable, APPCB initial consent)",
      "Company/Tax papers & building plan scrutiny fee receipt",
    ],
    requiredDocs: [
      { docKey: "ownership-proof", title: "Land Ownership Proof & NALA Clearance" },
      { docKey: "site-plan-location-map", title: "Site Plan & Location Map" },
      { docKey: "architectural-building-plans", title: "Architectural & Building Plans" },
      { docKey: "structural-stability-cert", title: "Structural Stability Certificate" },
      { docKey: "soil-test-report", title: "Soil Test Report" },
      { docKey: "building-linked-nocs", title: "Prior / Linked NOCs" },
      { docKey: "company-registration-pan-id", title: "Company & Tax Documents" },
      { docKey: "building-fee-receipt", title: "Application Fee Receipt" },
    ],
  },
  pcb: {
    name: "AP State Pollution Control Board (APPCB)",
    parameters: [
      "Entity, PAN, Aadhaar & GST verification",
      "Sale/Lease deed, site plan, factory layout & GPS/location map",
      "Detailed Project Report (investment, raw materials, finished products, process flow, capacity)",
      "Water balance diagram, ETP/STP technical drawings, air pollution controls (chimneys/scrubbers)",
      "Solid & hazardous waste quantities and disposal plan",
      "Linked approvals (Building Plan/ULB NOC, Fire NOC, EIA EC, CA fixed capital certificate)",
      "Consent fee payment proof & signed undertaking",
    ],
    requiredDocs: [
      { docKey: "company-registration-pan-id", title: "Company & ID Proofs" },
      { docKey: "ownership-proof", title: "Land & Site Details" },
      { docKey: "dpr-report", title: "Detailed Project Report (DPR)" },
      { docKey: "water-air-pollution-plans", title: "Water & Air Pollution Plans" },
      { docKey: "waste-management-plan", title: "Waste Management Plan" },
      { docKey: "pcb-linked-approvals", title: "Linked Approvals / Certificates" },
      { docKey: "pcb-fee-undertaking", title: "Fee Receipt & Undertaking" },
    ],
  },
  fire: {
    name: "Department of Fire & Rescue Services",
    parameters: [
      "Fire safety drawings marked in red showing exits, staircases, driveways, hydrants, sprinklers",
      "Cost estimate of fire safety systems + 15% bank guarantee for >15m / large units",
      "Signed Form No. 17 undertaking on ₹100 non-judicial stamp paper",
      "Risk Analysis Report detailing fire/explosion risks & safety controls",
      "Online fee challan (₹5,000/block up to 15m or ₹10/sq.m above 15m)",
      "Final/Occupancy NOC links: approved building plan, provisional NOC & testing certificates",
    ],
    requiredDocs: [
      { docKey: "fire-safety-drawings", title: "Fire Safety Drawings (Marked in Red)" },
      { docKey: "fire-cost-estimate-bg", title: "Cost Estimate & Bank Guarantee" },
      { docKey: "fire-form-17-undertaking", title: "Undertaking (Form No. 17)" },
      { docKey: "fire-risk-analysis", title: "Risk Analysis Report" },
      { docKey: "fire-fee-challan", title: "Fee Challan / Payment Proof" },
      { docKey: "fire-occupancy-linked", title: "For Final / Occupancy NOC" },
    ],
  },
  factories: {
    name: "Directorate of Factories & Boilers",
    parameters: [
      "Worker safety & layout: machine spacing, aisles, emergency exits, moving part guards",
      "Ventilation, lighting, heat & dust/fume exhaust systems",
      "Worker facilities: drinking water, separate toilets, washing areas, first-aid, canteen, rest rooms",
      "Hazardous process safety, storage, PPE & emergency action plans",
      "Boiler safety (pressure rating, material certificates, safety valves, hydraulic test)",
      "Plan drawings signed by licensed engineer/architect, process flow & HP/kW machinery list",
      "Linked clearances (APPCB CTE/CTO & Fire NOC) + fee receipt based on HP & worker count",
    ],
    requiredDocs: [
      { docKey: "factory-plan-drawings", title: "Factory Plan Drawings" },
      { docKey: "process-flow-diagram", title: "Process Flow Diagram" },
      { docKey: "machinery-power-list", title: "Machinery & Power Details (HP/kW)" },
      { docKey: "ownership-proof", title: "Land & Ownership Proof" },
      { docKey: "company-registration-pan-id", title: "Company & Occupier Details" },
      { docKey: "factory-linked-clearances", title: "Linked Clearances (APPCB & Fire)" },
      { docKey: "boiler-certificates", title: "Boiler Certificates (if used)" },
      { docKey: "factory-fee-receipt", title: "Application Fee Receipt" },
    ],
  },
  labour: {
    name: "Department of Labour & Employment",
    parameters: [
      "Valid company registration (COI / LLP / Partnership / Udyam) & company PAN",
      "Owner/Occupier & authorized manager Aadhaar, PAN, address proof & photos",
      "Premises proof (Sale/Lease deed + latest electricity bill or property tax receipt)",
      "Employee list with male/female count, roles, wages & joining dates",
      "Nature of business, working hours & weekly off days",
      "Linked approvals (Trade/Factory license, Labour Contractor Agreement if applicable)",
      "Online fee payment proof (based on worker count) & signed declaration",
    ],
    requiredDocs: [
      { docKey: "company-registration-pan-id", title: "Company Registration Papers" },
      { docKey: "owner-manager-details", title: "Owner & Manager Details" },
      { docKey: "ownership-proof", title: "Premises Proof" },
      { docKey: "employee-list-details", title: "Employee List & Details" },
      { docKey: "nature-of-business", title: "Nature of Business" },
      { docKey: "labour-linked-approvals", title: "Linked Approvals" },
      { docKey: "labour-fee-undertaking", title: "Fee Receipt & Undertaking" },
    ],
  },
  electricity: {
    name: "State Electricity Distribution Board",
    parameters: [
      "Connected/Contracted Load (kW / HP / kVA) matching LT or HT supply category",
      "Technical feasibility of nearby pole, line, or substation/transformer",
      "Safety & earthing pits, circuit breakers, transformer yard safety",
      "Correct industrial tariff category (LT/HT) & dedicated metering",
      "No pending electricity dues on the plot / previous owner",
      "Required clearances (Building Plan, APPCB, Fire NOC, Electrical Inspectorate for HT)",
      "Licensed electrical contractor test certificate & signed indemnity bond / fee receipt",
    ],
    requiredDocs: [
      { docKey: "company-registration-pan-id", title: "Identity & Company Proof" },
      { docKey: "ownership-proof", title: "Ownership / Occupancy Proof" },
      { docKey: "site-electrical-wiring-diagram", title: "Site Plan & Electrical Wiring Diagram" },
      { docKey: "machinery-power-list", title: "Machinery & Load List (HP/kW)" },
      { docKey: "electricity-linked-approvals", title: "Linked Approvals" },
      { docKey: "electrical-test-certificate", title: "Test Certificate" },
      { docKey: "electricity-indemnity-fee", title: "Indemnity Bond & Fee Receipt" },
    ],
  },
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function arrayBufferToBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function stripXmlTags(xml: string) {
  return xml
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function extractOfficeText(buffer: ArrayBuffer, ext: string): Promise<string> {
  try {
    const zip = await JSZip.loadAsync(buffer);
    const chunks: string[] = [];

    if (ext === "docx") {
      const docXml = await zip.file("word/document.xml")?.async("string");
      if (docXml) chunks.push(stripXmlTags(docXml));
    } else if (ext === "pptx") {
      const slideNames = Object.keys(zip.files)
        .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .slice(0, 10);
      for (const name of slideNames) {
        const slideXml = await zip.file(name)?.async("string");
        if (slideXml) chunks.push(`[${name}] ${stripXmlTags(slideXml)}`);
      }
    } else if (ext === "xlsx") {
      const shared = await zip.file("xl/sharedStrings.xml")?.async("string");
      if (shared) chunks.push(stripXmlTags(shared));
      const sheets = Object.keys(zip.files)
        .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
        .slice(0, 3);
      for (const s of sheets) {
        const sXml = await zip.file(s)?.async("string");
        if (sXml) chunks.push(`[${s}] ${stripXmlTags(sXml).slice(0, 600)}`);
      }
    }

    return chunks.join("\n").slice(0, 1800);
  } catch {
    return "";
  }
}

function getExt(fileName: string) {
  return (fileName.toLowerCase().split(".").pop() || "").trim();
}

function safeParseGeminiJson(raw: string) {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Attempt extracting the outer JSON object if wrapped with extra prose
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error("Model returned incomplete JSON output.");
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiKey) {
      return json({ error: "GEMINI_API_KEY is not configured in Supabase Edge Function Secrets." }, 503);
    }

    const authHeader = req.headers.get("Authorization") || "";
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return json({ error: "Unauthorized request." }, 401);
    }

    const body = await req.json();
    const ministryId = String(body?.ministryId || "revenue");
    const officerNote = String(body?.officerNote || "");
    const companyName = String(body?.companyName || "");
    const applicationId = String(body?.applicationId || "");

    const rule = MINISTRY_RULES[ministryId] || {
      name: ministryId,
      parameters: ["Statutory compliance and valid supporting documents"],
      requiredDocs: [],
    };

    const { data: vaultRows, error: vaultErr } = await userClient
      .from("vault_documents")
      .select("doc_key, title, file_name, storage_path, status")
      .eq("user_id", userData.user.id);

    if (vaultErr) {
      return json({ error: `Could not read vault documents: ${vaultErr.message}` }, 500);
    }

    const uploadedByKey = new Map<string, (typeof vaultRows)[number]>();
    (vaultRows || []).forEach((r) => uploadedByKey.set(r.doc_key, r));

    const parts: Array<Record<string, unknown>> = [];
    const docAuditContext: string[] = [];
    const ocrScannedFiles: string[] = [];
    const missingDocs: string[] = [];
    let inlineBytesBudget = 0;
    const MAX_TOTAL_BYTES = 7 * 1024 * 1024;

    const candidateDocs: Array<{ label: string; docKey: string; row: (typeof vaultRows)[number] }> = [];
    const seenPaths = new Set<string>();

    for (const reqDoc of rule.requiredDocs) {
      const row = uploadedByKey.get(reqDoc.docKey);
      if (!row) {
        missingDocs.push(reqDoc.title);
        docAuditContext.push(`- MISSING REQUIRED DOC: ${reqDoc.title} (${reqDoc.docKey})`);
      } else {
        candidateDocs.push({ label: reqDoc.title, docKey: reqDoc.docKey, row });
        if (row.storage_path) seenPaths.add(row.storage_path);
      }
    }

    for (const row of vaultRows || []) {
      if (row.storage_path && !seenPaths.has(row.storage_path) && candidateDocs.length < 8) {
        candidateDocs.push({ label: row.title, docKey: row.doc_key, row });
        seenPaths.add(row.storage_path);
      }
    }

    for (const item of candidateDocs) {
      const row = item.row;
      if (!row.storage_path) {
        docAuditContext.push(`- UPLOADED (no storage binary): ${item.label} -> ${row.file_name} [${row.status}]`);
        continue;
      }

      const { data: blob, error: dlErr } = await userClient.storage
        .from("vault-docs")
        .download(row.storage_path);

      if (dlErr || !blob) {
        docAuditContext.push(`- UPLOADED (download failed): ${item.label} -> ${row.file_name} [${row.status}]`);
        continue;
      }

      const ext = getExt(row.file_name);

      // 1) PDF & Image files -> Native Gemini Multimodal OCR
      if (
        (ext === "pdf" || ["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) &&
        blob.size <= 3.5 * 1024 * 1024 &&
        inlineBytesBudget + blob.size <= MAX_TOTAL_BYTES
      ) {
        const mime =
          ext === "pdf"
            ? "application/pdf"
            : ext === "jpg"
              ? "image/jpeg"
              : `image/${ext}`;
        const buf = await blob.arrayBuffer();
        inlineBytesBudget += buf.byteLength;
        docAuditContext.push(`- MULTIMODAL OCR ATTACHED: ${item.label} -> "${row.file_name}" (${mime})`);
        parts.push({ text: `\n--- DOCUMENT [${item.label} / ${row.file_name}] ---` });
        parts.push({ inlineData: { mimeType: mime, data: arrayBufferToBase64(buf) } });
        ocrScannedFiles.push(row.file_name);
        continue;
      }

      // 2) Office documents (.docx, .pptx, .xlsx) -> Unzip & extract real XML text!
      if (["docx", "pptx", "xlsx"].includes(ext)) {
        const buf = await blob.arrayBuffer();
        const extractedText = await extractOfficeText(buf, ext);
        if (extractedText) {
          docAuditContext.push(`- EXTRACTED OFFICE TEXT (.${ext}): ${item.label} -> "${row.file_name}"`);
          parts.push({
            text: `\n--- DOCUMENT TEXT [${item.label} / ${row.file_name} (.${ext})] ---\n${extractedText}\n`,
          });
          ocrScannedFiles.push(row.file_name);
        } else {
          docAuditContext.push(`- UPLOADED EMPTY/UNREADABLE .${ext}: ${item.label} -> "${row.file_name}"`);
        }
        continue;
      }

      // 3) Text, HTML, CSV, JSON, MD, XML -> Direct text read
      if (["txt", "html", "htm", "csv", "json", "md", "xml", "log"].includes(ext)) {
        const text = (await blob.text()).slice(0, 1800);
        docAuditContext.push(`- EXTRACTED TEXT (.${ext}): ${item.label} -> "${row.file_name}"`);
        parts.push({
          text: `\n--- DOCUMENT TEXT [${item.label} / ${row.file_name} (.${ext})] ---\n${text}\n`,
        });
        ocrScannedFiles.push(row.file_name);
        continue;
      }

      // 4) Any other binary format -> attempt UTF-8 sample fallback so nothing is silently ignored
      const buf = await blob.arrayBuffer();
      const printable = new TextDecoder("utf-8", { fatal: false })
        .decode(buf.slice(0, 1500))
        .replace(/[^\x20-\x7E\n]/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim();
      docAuditContext.push(`- OTHER FILE (.${ext || "bin"}): ${item.label} -> "${row.file_name}"`);
      if (printable) {
        parts.push({
          text: `\n--- RAW FILE SAMPLE [${item.label} / ${row.file_name}] ---\n${printable.slice(0, 800)}\n`,
        });
      }
      ocrScannedFiles.push(row.file_name);
    }

    const promptHeader = `You are an expert Indian Government Industrial Clearance Auditor performing OCR / content inspection on EVERY uploaded document.

Application: ${companyName} (${applicationId})
Rejecting Department: ${rule.name}
Officer Remark: "${officerNote || "Application does not meet department compliance requirements."}"

Official Parameters Checked by ${rule.name}:
${rule.parameters.map((p, i) => `${i + 1}. ${p}`).join("\n")}

Document Inventory vs. Official Checklist:
${docAuditContext.join("\n") || "- No documents uploaded yet."}

Audit EVERY attached PDF/image/Office(.docx/.pptx/.xlsx)/text/HTML document above!
Check for:
- Wrong/unrelated documents uploaded (quote actual titles/topics seen inside the files!)
- Missing required department documents
- Missing signatures, expired dates, mismatched names/survey numbers, or missing parameter proofs
- Connection to the Officer Remark.

Keep every sentence crisp and concise (max 22 words each) so the JSON completes cleanly.
Return STRICT JSON:
- summary: 1-2 short sentences on what OCR found across the files.
- reasons: EXACTLY 4 specific rejection reasons citing actual filenames/contents/missing items.
- corrections: 3 concise actionable steps to fix and resubmit.
- ocrFindings: max 8 items covering the required/uploaded docs (title, fileName, status: Verified|Mismatch|Missing|WrongContent, finding: 1 concise sentence).`;

    const schema = {
      type: "OBJECT",
      properties: {
        summary: { type: "STRING" },
        reasons: { type: "ARRAY", items: { type: "STRING" } },
        corrections: { type: "ARRAY", items: { type: "STRING" } },
        ocrFindings: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              fileName: { type: "STRING" },
              status: { type: "STRING" },
              finding: { type: "STRING" },
            },
            required: ["title", "fileName", "status", "finding"],
          },
        },
      },
      required: ["summary", "reasons", "corrections", "ocrFindings"],
    };

    const requestParts = [{ text: promptHeader }, ...parts];

    let lastError = "Gemini OCR unavailable.";
    for (const model of GEMINI_MODELS) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: requestParts }],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 4096,
              responseMimeType: "application/json",
              responseSchema: schema,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        try {
          const parsed = safeParseGeminiJson(raw);
          return json({
            ...parsed,
            ocrScannedFiles,
            missingDocs,
            geminiModel: model,
          });
        } catch (parseErr) {
          lastError = `Gemini ${model} returned invalid/truncated JSON: ${(parseErr as Error).message}`;
          continue;
        }
      }

      const errText = await res.text();
      lastError = `Gemini ${model} failed (${res.status}): ${errText}`;
      if (res.status === 503 || res.status === 429 || res.status === 404) {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
      return json({ error: lastError }, 502);
    }

    return json({ error: `OCR audit could not complete. Please try again. (${lastError})` }, 503);
  } catch (err) {
    return json({ error: (err as Error)?.message || "OCR analysis failed." }, 500);
  }
});
