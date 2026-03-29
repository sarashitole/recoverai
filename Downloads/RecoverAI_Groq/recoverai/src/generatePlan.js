const GROQ_KEY = import.meta.env.VITE_GROQ_KEY;

export async function generateRecoveryPlan(patient) {
  const prompt = `You are a medical AI assistant helping with post-discharge recovery planning.
Create a detailed 7-day recovery plan for this patient.

Patient Name: ${patient.name}
Age: ${patient.age}
Diagnosis: ${patient.diagnosis}
Medications: ${patient.medications}
Discharge Date: ${patient.dischargeDate}

Return ONLY valid JSON with no extra text, no markdown, no code blocks. Use exactly this format:
{
  "patientName": "string",
  "diagnosis": "string",
  "days": [
    {
      "day": 1,
      "date": "Day 1",
      "rest": "specific rest instruction for this day",
      "diet": "specific diet advice for this day",
      "exercise": "specific safe activity or exercise",
      "medications": "medication name, dose, and timing",
      "warningSigns": "specific warning signs to watch for"
    }
  ]
}

Make all 7 days. Each day should progressively increase activity. Be specific and practical.`;

  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2500,
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API Error ${response.status}`);
  }

  const data = await response.json();
  const text = data.choices[0].message.content.trim();

  // Strip markdown code blocks if Groq wraps in them
  const clean = text
    .replace(/^```json\n?/, "")
    .replace(/^```\n?/, "")
    .replace(/\n?```$/, "")
    .trim();

  return JSON.parse(clean);
}
