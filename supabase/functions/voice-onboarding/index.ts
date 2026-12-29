import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text";
const SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech";
const SARVAM_VOICES_URL = "https://api.sarvam.ai/voices";
const SARVAM_CLONE_URL = "https://api.sarvam.ai/voices/clone";
const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
];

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

async function handleListVoices() {
  const sarvamKey = Deno.env.get("SARVAM_API_KEY");
  if (!sarvamKey) {
    return json(
      {
        error: "SARVAM_API_KEY is not configured in Supabase Edge Function Secrets.",
        code: "MISSING_SARVAM_KEY",
      },
      503
    );
  }

  const res = await fetch(`${SARVAM_VOICES_URL}?limit=50`, {
    method: "GET",
    headers: { "api-subscription-key": sarvamKey },
  });

  if (!res.ok) {
    const errText = await res.text();
    return json({ error: `Sarvam list voices failed (${res.status}): ${errText}` }, 502);
  }

  const data = await res.json();
  const list = data?.voices || data?.data?.voices || (Array.isArray(data) ? data : []);
  const voices = list.map((v: Record<string, unknown>) => ({
    id: String(v.id || v.voice_id || ""),
    name: String(v.name || v.voice_name || v.id || "Custom Voice"),
    status: String(v.status || "ready"),
    language: String(v.language || v.language_code || ""),
  })).filter((v: { id: string }) => Boolean(v.id));

  return json({ voices, defaultVoiceId: Deno.env.get("SARVAM_VOICE_ID") || "" });
}

async function handleTts(
  text: string,
  languageCode: string,
  requestedVoiceId?: string
) {
  const sarvamKey = Deno.env.get("SARVAM_API_KEY");
  if (!sarvamKey) {
    return json(
      {
        error: "SARVAM_API_KEY is not configured in Supabase Edge Function Secrets.",
        code: "MISSING_SARVAM_KEY",
      },
      503
    );
  }

  const trimmedText = (text || "").trim().slice(0, 1000);
  if (!trimmedText) return json({ error: "Text is required for TTS." }, 400);

  const customVoiceId = (requestedVoiceId || Deno.env.get("SARVAM_VOICE_ID") || "").trim();

  // 1) Use custom cloned Sarvam voice if configured or selected
  if (customVoiceId) {
    const cloneForm = new FormData();
    cloneForm.append("voice_id", customVoiceId);
    cloneForm.append("text", trimmedText);
    cloneForm.append("language_code", languageCode || "en-IN");

    const cloneRes = await fetch(SARVAM_CLONE_URL, {
      method: "POST",
      headers: {
        "api-subscription-key": sarvamKey,
      },
      body: cloneForm,
    });

    if (cloneRes.ok) {
      const respType = cloneRes.headers.get("content-type") || "";
      if (respType.includes("application/json")) {
        const data = await cloneRes.json();
        const audioBase64 =
          data?.audio_b64 || data?.audio || data?.audios?.[0] || data?.data?.audio || "";
        return json({
          audioBase64,
          mimeType: "audio/wav",
          mode: "cloned",
          voiceId: customVoiceId,
        });
      }
      const buf = await cloneRes.arrayBuffer();
      return json({
        audioBase64: arrayBufferToBase64(buf),
        mimeType: respType || "audio/wav",
        mode: "cloned",
        voiceId: customVoiceId,
      });
    }

    const errText = await cloneRes.text();
    return json(
      {
        error: `Sarvam cloned voice (${customVoiceId}) failed (${cloneRes.status}): ${errText}`,
      },
      502
    );
  }

  // 2) Fallback: Standard Sarvam Bulbul v3 TTS
  const res = await fetch(SARVAM_TTS_URL, {
    method: "POST",
    headers: {
      "api-subscription-key": sarvamKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: trimmedText,
      target_language_code: languageCode || "en-IN",
      model: "bulbul:v3",
      speaker: "shubh",
      pace: 1.0,
      speech_sample_rate: 22050,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return json(
      { error: `Sarvam Bulbul TTS failed (${res.status}): ${errText}` },
      502
    );
  }

  const data = await res.json();
  const audioBase64 = data?.audios?.[0] || "";
  return json({ audioBase64, mimeType: "audio/wav", mode: "bulbul:v3" });
}

async function transcribeWithSarvam(audioFile: File, languageCode: string) {
  const sarvamKey = Deno.env.get("SARVAM_API_KEY");
  if (!sarvamKey) {
    throw Object.assign(
      new Error("SARVAM_API_KEY is not configured in Supabase Edge Function Secrets."),
      { status: 503 }
    );
  }

  // Strip codec parameters (e.g. "audio/webm;codecs=opus" -> "audio/webm")
  const rawMime = (audioFile.type || "audio/wav").split(";")[0].trim().toLowerCase();
  const allowedMimes = new Set([
    "audio/webm",
    "audio/mp4",
    "audio/ogg",
    "audio/wav",
    "audio/mpeg",
    "audio/mp3",
    "audio/aac",
    "audio/flac",
    "audio/opus",
    "audio/x-m4a",
  ]);
  const cleanMime = allowedMimes.has(rawMime) ? rawMime : "audio/webm";
  const audioBytes = await audioFile.arrayBuffer();
  const cleanFile = new File(
    [audioBytes],
    audioFile.name || "speech.wav",
    { type: cleanMime }
  );

  for (const model of ["saaras:v4", "saaras:v3"]) {
    const form = new FormData();
    form.append("file", cleanFile, cleanFile.name);
    form.append("model", model);
    form.append("mode", "transcribe");
    if (languageCode) {
      form.append("language_code", languageCode);
    }

    const res = await fetch(SARVAM_STT_URL, {
      method: "POST",
      headers: {
        "api-subscription-key": sarvamKey,
      },
      body: form,
    });

    if (res.ok) {
      const data = await res.json();
      return {
        transcript: (data?.transcript || "").trim(),
        modelUsed: model,
      };
    }

    const errText = await res.text();
    if (model === "saaras:v3") {
      throw Object.assign(
        new Error(`Sarvam Saaras STT failed (${res.status}): ${errText}`),
        { status: 502 }
      );
    }
  }

  throw Object.assign(new Error("Sarvam STT failed."), { status: 502 });
}

function cleanSpeechTranscript(raw: string) {
  return (raw || "")
    // Remove common hesitation / filler sounds in English & transliterated Indian speech
    .replace(/\b(u+h+|u+m+|a+h+|e+r+m*|h+m+|m+m+|a+r+e+|uh-huh|ah-ha|aa+)\b[.,…]*/gi, " ")
    // Remove stray ellipsis or repeated punctuation created by pauses
    .replace(/[…]+|\.{2,}|,{2,}/g, " ")
    // Collapse accidental duplicate consecutive single words ("my my" -> "my")
    .replace(/\b([a-zA-Z]+)\s+\1\b/gi, "$1")
    // Normalize spacing around punctuation
    .replace(/\s+([,./-])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function extractFieldsWithGemini(transcript: string, batch: string) {
  const geminiKey = Deno.env.get("GEMINI_API_KEY");
  if (!geminiKey) {
    throw Object.assign(
      new Error("GEMINI_API_KEY is not configured in Supabase Edge Function Secrets."),
      { status: 503 }
    );
  }

  const isBatch1 = batch === "1";

  const schema = isBatch1
    ? {
        type: "OBJECT",
        properties: {
          companyName: {
            type: "STRING",
            description:
              "Clean project/company name or business idea ONLY (no address, no filler words like 'my business is' or 'we want to start'). Clean English. Empty string if absent.",
          },
          address: {
            type: "STRING",
            description:
              "Clean site/industrial location address ONLY (plot, road, area, city, state, pincode). Clean English. Empty string if absent.",
          },
        },
        required: ["companyName", "address"],
      }
    : {
        type: "OBJECT",
        properties: {
          investment: {
            type: "STRING",
            description:
              "Normalized investment amount in INR (e.g., '₹18 Cr', '₹2.5 Cr', '₹50 Lakh'). Empty string if absent.",
          },
          workforce: {
            type: "STRING",
            description:
              "Normalized employee/worker count (e.g., '120 workers'). Empty string if absent.",
          },
          landDetails: {
            type: "STRING",
            description:
              "Land size and ownership/lease status (e.g., '3.5 Acres (Industrial Lease)', '2 Acres (Owned)'). Empty string if absent.",
          },
        },
        required: ["investment", "workforce", "landDetails"],
      };

  const systemInstruction = isBatch1
    ? `You are a strict form-extraction engine. Input comes from spontaneous Indian speech (English, Telugu, Hindi, or mixed) and may contain pauses, filler sounds ('ah', 'uh', 'um', 'hmm', 'er', 'aaa'), stutters, or self-corrections.
The user was just asked for TWO values in this exact order: (1) Business Idea / Project Name, (2) Site Address.
Extract EXACTLY two separate fields in clean English:
- companyName: Business idea / project / company name ONLY. Never omit it if spoken.
- address: Site address / door number / plot / street / area / city / state ONLY.
CRITICAL RULES:
1. If the user gives two items separated by a comma/pause without labels (e.g., "GreenVolt Solar, Jeedimetla Hyderabad"), map them IN ORDER: 1st -> companyName, 2nd -> address.
2. Ignore ALL hesitation sounds, pauses, repeated words, and stutters. Use the final corrected value on self-corrections.
3. NEVER invent, guess, or autocorrect proper nouns, company names, or place names. Preserve exact names as spoken.
4. Convert ONLY spoken punctuation words in door/plot numbers: "slash" -> "/", "dash"/"hyphen"/"minus" -> "-".
Examples:
"My ah profile um 65-1-40 slash c, Agata Kary" -> {"companyName":"My Profile","address":"65-1-40/C, Agata Kary"}
"We want to start GreenVolt Solar Panels, address is Plot 14 IDA Jeedimetla Hyderabad" -> {"companyName":"GreenVolt Solar Panels","address":"Plot 14, IDA Jeedimetla, Hyderabad"}
If a field is truly absent, return "".`
    : `You are a strict form-extraction engine. Input comes from spontaneous Indian speech (English, Telugu, Hindi, or mixed) and may contain pauses, filler sounds ('ah', 'uh', 'um', 'hmm', 'er', 'aaa'), stutters, or self-corrections.
The user was just asked for THREE values in this exact order: (1) Investment Amount, (2) Workforce Size, (3) Land Details.
Extract EXACTLY three separate fields in clean English:
- investment: Investment amount. If a unit is spoken, normalize (e.g., "fifteen crores" -> "₹15 Cr", "fifty lakhs" -> "₹50 Lakh"). If only a bare number is given without a unit (e.g., "23"), keep it verbatim ("23") without inventing a unit.
- workforce: Workforce count. If unit spoken -> "<N> workers". If bare number -> keep it verbatim ("125").
- landDetails: Land area and ownership/lease if spoken (e.g., "four acres own land" -> "4 Acres (Owned)"). If bare number -> keep it verbatim ("4.5").
CRITICAL:
1. If the user answers with 2 or 3 bare numbers/values separated by commas or spaces WITHOUT labels (e.g., "23, 125, 4.5" or "23 125 4.5"), ALWAYS map them IN ORDER: 1st -> investment, 2nd -> workforce, 3rd -> landDetails.
2. Ignore ALL hesitation sounds, pauses, and stutters. Use the final corrected value on self-corrections.
3. Never invent values that were not spoken.
Examples:
"23, 125, 4.5." -> {"investment":"23","workforce":"125","landDetails":"4.5"}
"Investment is 12 crore, workforce around 90 employees, 3 acres leased industrial land" -> {"investment":"₹12 Cr","workforce":"90 workers","landDetails":"3 Acres (Industrial Lease)"}
If a field is truly absent, return "".`;

  const prompt = `Transcript: """${transcript}"""`;

  let lastError = "Gemini extraction unavailable.";

  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 256,
          responseMimeType: "application/json",
          responseSchema: schema,
        },
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
      try {
        const parsed = JSON.parse(rawJson);
        // Positional fallback for bare numeric Batch 2 answers like "23, 125, 4.5"
        if (
          !isBatch1 &&
          !parsed.investment &&
          !parsed.workforce &&
          !parsed.landDetails
        ) {
          const nums = transcript.match(/\d+(?:\.\d+)?/g) || [];
          if (nums.length >= 2) {
            return {
              extracted: {
                investment: nums[0] || "",
                workforce: nums[1] || "",
                landDetails: nums[2] || "",
              },
              modelUsed: model,
            };
          }
        }
        return { extracted: parsed, modelUsed: model };
      } catch {
        return {
          extracted: isBatch1
            ? { companyName: "", address: "" }
            : { investment: "", workforce: "", landDetails: "" },
          modelUsed: model,
        };
      }
    }

    const errText = await res.text();
    lastError = `Gemini ${model} failed (${res.status}): ${errText}`;

    // Retry next fallback model on temporary high demand / rate limit / deprecated model
    if (res.status === 503 || res.status === 429 || res.status === 404) {
      await new Promise((r) => setTimeout(r, 450));
      continue;
    }

    throw Object.assign(new Error(lastError), { status: 502 });
  }

  throw Object.assign(
    new Error(`All Gemini models temporarily busy. Please click Retry Extract. (${lastError})`),
    { status: 503 }
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      if (body?.action === "list-voices") {
        return await handleListVoices();
      }
      if (body?.action === "tts") {
        return await handleTts(body.text, body.languageCode, body.voiceId);
      }
      if (body?.action === "extract") {
        const { extracted, modelUsed } = await extractFieldsWithGemini(
          String(body.transcript || ""),
          String(body.batch || "1")
        );
        return json({ transcript: body.transcript, extracted, geminiModel: modelUsed });
      }
      return json({ error: "Unsupported JSON action." }, 400);
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const action = String(formData.get("action") || "process");
      const batch = String(formData.get("batch") || "1");
      const languageCode = String(formData.get("languageCode") || "en-IN");
      const audio = formData.get("audio");

      if (action !== "process" || !(audio instanceof File)) {
        return json({ error: "Missing audio file or invalid action." }, 400);
      }

      const { transcript: rawTranscript, modelUsed } = await transcribeWithSarvam(
        audio,
        languageCode
      );

      const transcript = cleanSpeechTranscript(rawTranscript);

      if (!transcript) {
        return json(
          { error: "No clear speech detected. Please try speaking closer to the mic." },
          422
        );
      }

      try {
        const { extracted, modelUsed: geminiModel } = await extractFieldsWithGemini(
          transcript,
          batch
        );
        return json({
          transcript,
          rawTranscript,
          extracted,
          sttModel: modelUsed,
          geminiModel,
          batch,
        });
      } catch (gemErr) {
        return json(
          {
            error: (gemErr as Error)?.message || "Gemini extraction failed.",
            transcript,
            rawTranscript,
            sttModel: modelUsed,
            batch,
            canRetryExtract: true,
          },
          503
        );
      }
    }

    return json({ error: "Unsupported content type." }, 415);
  } catch (err) {
    const status = typeof (err as { status?: number })?.status === "number"
      ? (err as { status: number }).status
      : 500;
    return json({ error: (err as Error)?.message || "Voice processing error." }, status);
  }
});
