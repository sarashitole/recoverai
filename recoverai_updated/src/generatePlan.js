const GROQ_KEY = import.meta.env.VITE_GROQ_KEY;

export async function generateRecoveryPlan(patient) {
  // Calculate how many days since discharge
  const dischargeDate = new Date(patient.dischargeDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dischargeDate.setHours(0, 0, 0, 0);
  const daysSinceDischarge = Math.floor((today - dischargeDate) / (1000 * 60 * 60 * 24));

  let timeContext = "";
  if (daysSinceDischarge < 0) {
    timeContext = `The patient will be discharged in ${Math.abs(daysSinceDischarge)} days. Create a pre-discharge preparation plan.`;
  } else if (daysSinceDischarge === 0) {
    timeContext = `The patient was discharged TODAY. Start from Day 1 of recovery.`;
  } else if (daysSinceDischarge <= 7) {
    timeContext = `The patient was discharged ${daysSinceDischarge} days ago. They are currently on Day ${daysSinceDischarge + 1} of recovery. Skip the first ${daysSinceDischarge} days and start the plan from where they are NOW (Day ${daysSinceDischarge + 1} onwards).`;
  } else if (daysSinceDischarge <= 30) {
    timeContext = `The patient was discharged ${daysSinceDischarge} days ago (about ${Math.floor(daysSinceDischarge / 7)} weeks ago). They are in the mid-recovery phase. Create a plan appropriate for someone ${daysSinceDischarge} days post-discharge — focus on building strength, resuming light activities, and monitoring for late complications.`;
  } else {
    timeContext = `The patient was discharged ${daysSinceDischarge} days ago (${Math.floor(daysSinceDischarge / 30)} months ago). They are in late recovery. Create a plan focused on full rehabilitation, return to normal activities, and long-term health maintenance.`;
  }

  const prescriptionContext = patient.prescriptionText
    ? `Prescription details extracted from uploaded document:\n${patient.prescriptionText}`
    : `No prescription uploaded. Create general medication reminders based on the diagnosis.`;

  const prompt = `You are a medical AI assistant helping with post-discharge recovery planning.
Create a 7-day recovery plan for this patient starting from TODAY.

Patient Name: ${patient.name}
Age: ${patient.age}
Diagnosis: ${patient.diagnosis}
Discharge Date: ${patient.dischargeDate}
Today's Date: ${today.toISOString().split("T")[0]}
Days Since Discharge: ${daysSinceDischarge}

TIME CONTEXT: ${timeContext}

PRESCRIPTION: ${prescriptionContext}

IMPORTANT RULES:
- The plan must reflect where the patient is RIGHT NOW in their recovery
- If many days have passed, the plan should be more advanced (not beginner Day 1 stuff)
- Each of the 7 days should be labeled relative to today (Today, Tomorrow, Day 3 from now, etc.)
- Medication reminders must be based on the prescription if provided

Return ONLY valid JSON with no extra text, no markdown, no code blocks:
{
  "patientName": "string",
  "diagnosis": "string",
  "daysSinceDischarge": ${daysSinceDischarge},
  "recoveryPhase": "Early Recovery / Mid Recovery / Late Recovery / Rehabilitation",
  "days": [
    {
      "day": 1,
      "date": "Today (Day ${daysSinceDischarge + 1} of recovery)",
      "rest": "specific rest instruction",
      "diet": "specific diet advice",
      "exercise": "specific safe activity appropriate for this recovery stage",
      "medications": "specific medication reminders from prescription",
      "warningSigns": "specific warning signs to watch for at this stage"
    }
  ]
}

Make all 7 days progressing forward from today.`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2500,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API Error ${response.status}`);
  }

  const data = await response.json();
  const text = data.choices[0].message.content.trim();
  const clean = text
    .replace(/^```json\n?/, "")
    .replace(/^```\n?/, "")
    .replace(/\n?```$/, "")
    .trim();

  return JSON.parse(clean);
}

// Read uploaded file as base64 or text
export async function extractPrescriptionText(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();

    if (file.type === "application/pdf") {
      // For PDF: just send file name + note, real OCR needs backend
      resolve(`PDF prescription uploaded: ${file.name}. Please follow all medications as prescribed in the attached document.`);
    } else {
      // For images: read as base64 and send description
      reader.onload = () => {
        resolve(`Image prescription uploaded: ${file.name}. Patient has uploaded their prescription image. Follow all medications and dosages as written on the prescription.`);
      };
      reader.readAsDataURL(file);
    }
  });
}
