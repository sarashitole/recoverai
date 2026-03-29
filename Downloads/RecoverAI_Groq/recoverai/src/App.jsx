import { useState } from "react";
import { generateRecoveryPlan } from "./generatePlan";

// ── Demo patient for judges / testing ──────────────────────────────
const DEMO_PATIENT = {
  name: "Priya Sharma",
  age: "62",
  diagnosis: "Hip replacement surgery",
  medications: "Paracetamol 500mg, Pantoprazole 40mg, Aspirin 75mg",
  dischargeDate: "2026-03-28",
};

// ── Small reusable components ──────────────────────────────────────

function Spinner() {
  return (
    <div className="min-h-screen bg-teal-50 flex flex-col items-center justify-center gap-5">
      <div className="w-14 h-14 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      <div className="text-center">
        <p className="text-teal-700 font-semibold text-lg">Generating your recovery plan...</p>
        <p className="text-teal-500 text-sm mt-1">Claude AI is personalizing this — takes ~10 seconds</p>
      </div>
    </div>
  );
}

function Navbar() {
  return (
    <div className="bg-teal-700 text-white px-6 py-4 flex items-center justify-between shadow-md">
      <div>
        <h1 className="text-xl font-bold tracking-tight">RecoverAI</h1>
        <p className="text-teal-200 text-xs mt-0.5">Intelligent Post-Discharge Care Companion</p>
      </div>
      <span className="bg-teal-500 text-white text-xs px-3 py-1 rounded-full font-medium">
        HC-01 · HealthTech
      </span>
    </div>
  );
}

function InfoRow({ icon, label, value, colorClass }) {
  return (
    <div className={`${colorClass} border rounded-xl p-3`}>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
        {icon} {label}
      </p>
      <p className="text-sm text-gray-800 leading-relaxed">{value}</p>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────

export default function App() {
  const [form, setForm] = useState({
    name: "",
    age: "",
    diagnosis: "",
    medications: "",
    dischargeDate: "",
  });
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [symptom, setSymptom] = useState({ pain: 3, fever: false, mobility: "good" });
  const [checkinResult, setCheckinResult] = useState(null);

  // ── Handlers ──────────────────────────────────────────────────────

  const loadDemo = () => {
    setForm(DEMO_PATIENT);
    setError(null);
  };

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await generateRecoveryPlan(form);
      setPlan(result);
      setActiveDay(0);
      setCheckinResult(null);
    } catch (err) {
      setError("Error: " + err.message + ". Check your API key in the .env file.");
    }
    setLoading(false);
  };

  const handleCheckin = () => {
    const isAlert = symptom.pain > 7 || symptom.fever || symptom.mobility === "poor";
    setCheckinResult({
      isAlert,
      message: isAlert
        ? "Symptoms flagged! Pain is critically high, fever detected, or mobility is very poor. Contact your doctor or caregiver immediately."
        : "Symptoms look stable. Keep following your recovery plan, stay hydrated, and rest well.",
    });
  };

  const handleReset = () => {
    setPlan(null);
    setCheckinResult(null);
    setError(null);
    setForm({ name: "", age: "", diagnosis: "", medications: "", dischargeDate: "" });
  };

  // ── Render ────────────────────────────────────────────────────────

  if (loading) return <Spinner />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* ── ONBOARDING FORM ── */}
        {!plan && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Patient Onboarding</h2>
              <p className="text-gray-500 text-sm mt-1">
                Enter patient details below to generate a personalized AI recovery plan.
              </p>
            </div>

            {/* Demo load button */}
            <button
              onClick={loadDemo}
              className="mb-5 w-full border-2 border-dashed border-teal-300 text-teal-600 rounded-xl py-3 text-sm font-medium hover:bg-teal-50 transition-colors"
            >
              ⚡ Load Demo Patient — Priya Sharma, 62, Hip Replacement
            </button>

            <form
              onSubmit={handleGenerate}
              className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-sm"
            >
              {/* Name + Age */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Patient Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Priya Sharma"
                    value={form.name}
                    onChange={handleChange("name")}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 62"
                    value={form.age}
                    onChange={handleChange("age")}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                    required
                    min="1"
                    max="120"
                  />
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diagnosis / Condition <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hip replacement surgery"
                  value={form.diagnosis}
                  onChange={handleChange("diagnosis")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  required
                />
              </div>

              {/* Medications */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Medications <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Paracetamol 500mg, Aspirin 75mg, Pantoprazole 40mg"
                  value={form.medications}
                  onChange={handleChange("medications")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  required
                />
                <p className="text-xs text-gray-400 mt-1">Separate multiple medications with commas</p>
              </div>

              {/* Discharge Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discharge Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.dischargeDate}
                  onChange={handleChange("dischargeDate")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  required
                />
              </div>

              {/* Error message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                Generate AI Recovery Plan →
              </button>
            </form>

            {/* How it works */}
            <div className="mt-6 bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-700 text-sm mb-3">How RecoverAI works</h3>
              <div className="space-y-2">
                {[
                  ["1", "You enter the patient's details above"],
                  ["2", "Claude AI generates a personalized 7-day recovery plan"],
                  ["3", "Patient follows day-by-day tasks — rest, diet, exercise, meds"],
                  ["4", "Daily symptom check-in flags any dangerous signs instantly"],
                ].map(([num, text]) => (
                  <div key={num} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {num}
                    </span>
                    <p className="text-sm text-gray-600">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── RECOVERY PLAN VIEW ── */}
        {plan && (
          <div>
            {/* Patient header card */}
            <div className="bg-teal-700 text-white rounded-2xl p-5 mb-6 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-teal-500 flex items-center justify-center font-bold text-xl flex-shrink-0">
                  {plan.patientName?.[0]?.toUpperCase() || "P"}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{plan.patientName}</h2>
                  <p className="text-teal-200 text-sm mt-0.5">{plan.diagnosis}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <span className="bg-teal-600 text-teal-100 text-xs px-3 py-1 rounded-full font-medium">
                  7-Day Plan
                </span>
                <span className="bg-teal-600 text-teal-100 text-xs px-3 py-1 rounded-full font-medium">
                  AI Personalized
                </span>
                <span className="bg-teal-600 text-teal-100 text-xs px-3 py-1 rounded-full font-medium">
                  HC-01
                </span>
              </div>
            </div>

            {/* Day selector tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide">
              {plan.days?.map((d, i) => (
                <button
                  key={i}
                  onClick={() => setActiveDay(i)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeDay === i
                      ? "bg-teal-600 text-white shadow-sm"
                      : "bg-white border border-gray-200 text-gray-600 hover:bg-teal-50"
                  }`}
                >
                  Day {d.day}
                </button>
              ))}
            </div>

            {/* Active day detail card */}
            {plan.days?.[activeDay] && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-teal-100 text-teal-800 text-sm font-bold px-3 py-1 rounded-full">
                    {plan.days[activeDay].date}
                  </span>
                  <span className="text-gray-400 text-sm">— Recovery Tasks</span>
                </div>

                <div className="space-y-3">
                  <InfoRow
                    icon="🛏"
                    label="Rest"
                    value={plan.days[activeDay].rest}
                    colorClass="bg-blue-50 border-blue-100"
                  />
                  <InfoRow
                    icon="🥗"
                    label="Diet"
                    value={plan.days[activeDay].diet}
                    colorClass="bg-green-50 border-green-100"
                  />
                  <InfoRow
                    icon="🏃"
                    label="Exercise"
                    value={plan.days[activeDay].exercise}
                    colorClass="bg-purple-50 border-purple-100"
                  />
                  <InfoRow
                    icon="💊"
                    label="Medications"
                    value={plan.days[activeDay].medications}
                    colorClass="bg-yellow-50 border-yellow-100"
                  />

                  {/* Warning signs — always red */}
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                    <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">
                      ⚠️ Warning Signs — Contact Doctor If You Notice These
                    </p>
                    <p className="text-sm text-red-800 leading-relaxed">
                      {plan.days[activeDay].warningSigns}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Symptom Check-in */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-5 shadow-sm">
              <h3 className="font-bold text-gray-800 text-lg mb-1">Daily Symptom Check-in</h3>
              <p className="text-gray-400 text-sm mb-5">How is the patient feeling today?</p>

              {/* Pain slider */}
              <div className="mb-5">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-700">Pain Level</label>
                  <span
                    className={`text-sm font-bold px-2 py-0.5 rounded ${
                      symptom.pain > 7
                        ? "bg-red-100 text-red-700"
                        : symptom.pain > 4
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {symptom.pain} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={symptom.pain}
                  onChange={(e) => setSymptom({ ...symptom, pain: +e.target.value })}
                  className="w-full accent-teal-600"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>No pain (1)</span>
                  <span>Moderate (5)</span>
                  <span>Severe (10)</span>
                </div>
              </div>

              {/* Fever checkbox */}
              <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Fever present?</p>
                  <p className="text-xs text-gray-400">Temperature above 38°C / 100.4°F</p>
                </div>
                <input
                  type="checkbox"
                  checked={symptom.fever}
                  onChange={(e) => setSymptom({ ...symptom, fever: e.target.checked })}
                  className="w-5 h-5 accent-teal-600 cursor-pointer"
                />
              </div>

              {/* Mobility select */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobility</label>
                <select
                  value={symptom.mobility}
                  onChange={(e) => setSymptom({ ...symptom, mobility: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                >
                  <option value="good">Good — Moving freely without much difficulty</option>
                  <option value="limited">Limited — Some difficulty, needs support</option>
                  <option value="poor">Poor — Cannot move without major assistance</option>
                </select>
              </div>

              <button
                onClick={handleCheckin}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                Submit Today's Check-in
              </button>

              {/* Alert result */}
              {checkinResult && (
                <div
                  className={`mt-4 rounded-xl p-4 text-sm ${
                    checkinResult.isAlert
                      ? "bg-red-50 border-2 border-red-400 text-red-800"
                      : "bg-green-50 border border-green-300 text-green-800"
                  }`}
                >
                  <p className="font-bold text-base mb-1">
                    {checkinResult.isAlert ? "🚨 Alert — Immediate Action Required" : "✅ Symptoms Stable"}
                  </p>
                  <p className="leading-relaxed">{checkinResult.message}</p>
                  {checkinResult.isAlert && (
                    <div className="mt-3 bg-red-100 rounded-lg px-3 py-2">
                      <p className="font-semibold text-red-900 text-xs">Emergency contacts:</p>
                      <p className="text-red-800 text-xs mt-0.5">
                        Hospital helpline · Family caregiver · Treating doctor
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Reset button */}
            <button
              onClick={handleReset}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              ← Start over with a new patient
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
