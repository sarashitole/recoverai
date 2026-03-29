import { useState, useRef, useEffect } from "react";
import { generateRecoveryPlan, extractPrescriptionText } from "./generatePlan";
import { savePlan, pollApproval } from "./approvalStore";
import DoctorApprovalPage from "./DoctorApprovalPage";

const DEMO_PATIENT = {
  name: "Priya Sharma",
  age: "62",
  diagnosis: "Hip replacement surgery",
  dischargeDate: "2026-03-10",
};

// Detect if URL is /approve/:id
function getApprovalRouteId() {
  const path = window.location.pathname;
  const match = path.match(/^\/approve\/([a-z0-9]+)$/i);
  return match ? match[1] : null;
}

function Spinner() {
  return (
    <div className="min-h-screen bg-teal-50 flex flex-col items-center justify-center gap-5">
      <div className="w-14 h-14 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      <div className="text-center">
        <p className="text-teal-700 font-semibold text-lg">Generating your recovery plan...</p>
        <p className="text-teal-500 text-sm mt-1">AI is personalizing based on your recovery stage</p>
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

function RecoveryPhaseBadge({ phase, daysSince }) {
  const colors = {
    "Early Recovery": "bg-blue-100 text-blue-800 border-blue-200",
    "Mid Recovery": "bg-yellow-100 text-yellow-800 border-yellow-200",
    "Late Recovery": "bg-green-100 text-green-800 border-green-200",
    "Rehabilitation": "bg-purple-100 text-purple-800 border-purple-200",
  };
  const color = colors[phase] || "bg-gray-100 text-gray-800 border-gray-200";
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium ${color}`}>
      <span>
        {phase === "Early Recovery" && "🏥"}
        {phase === "Mid Recovery" && "🚶"}
        {phase === "Late Recovery" && "🏃"}
        {phase === "Rehabilitation" && "💪"}
      </span>
      {phase} · Day {daysSince + 1} of recovery
    </div>
  );
}

function ShareLinkModal({ planId, onClose }) {
  const link = `${window.location.origin}/approve/${planId}`;
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const shareViaWhatsApp = () => {
    const msg = encodeURIComponent(
      `Hello Doctor, please review and approve my recovery plan on RecoverAI:\n${link}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  };

  const shareViaEmail = () => {
    const subject = encodeURIComponent("Please Review My Recovery Plan — RecoverAI");
    const body = encodeURIComponent(
      `Dear Doctor,\n\nI have generated a personalized recovery plan using RecoverAI and would appreciate your review and approval.\n\nPlease click the link below to review and approve:\n${link}\n\nThank you.`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="bg-teal-700 text-white rounded-t-2xl px-5 py-4">
          <h2 className="text-lg font-bold">Share with Your Doctor</h2>
          <p className="text-teal-200 text-sm mt-0.5">Send this link for doctor review and approval</p>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-teal-50 rounded-xl p-4 space-y-2">
            {[
              { n: "1", text: "Copy or share the link below" },
              { n: "2", text: "Doctor opens it on their phone — no login needed" },
              { n: "3", text: "They review the plan, enter their name and click Approve" },
              { n: "4", text: "Your app automatically shows a green Approved badge" },
            ].map(({ n, text }) => (
              <div key={n} className="flex items-center gap-3">
                <span className="w-6 h-6 bg-teal-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {n}
                </span>
                <p className="text-sm text-teal-800">{text}</p>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Unique Approval Link
            </label>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
              <p className="text-xs text-gray-600 flex-1 break-all font-mono">{link}</p>
              <button
                onClick={copyLink}
                className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                  copied
                    ? "bg-green-100 text-green-700"
                    : "bg-teal-600 text-white hover:bg-teal-700"
                }`}
              >
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={shareViaWhatsApp}
              className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl text-sm font-semibold transition-colors"
            >
              <span className="text-lg">💬</span> WhatsApp
            </button>
            <button
              onClick={shareViaEmail}
              className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold transition-colors"
            >
              <span className="text-lg">📧</span> Email
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full border border-gray-300 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50"
          >
            Close — I'll share later
          </button>
        </div>
      </div>
    </div>
  );
}

function ApprovalBanner({ approval, planId, onShareClick }) {
  if (approval) {
    return (
      <div className="bg-green-50 border-2 border-green-400 rounded-xl p-4 mb-4 flex items-start gap-3">
        <span className="text-2xl">✅</span>
        <div className="flex-1">
          <p className="font-bold text-green-800">Plan Approved by Doctor</p>
          <p className="text-sm text-green-700 mt-0.5">
            Dr. {approval.doctorName}
            {approval.doctorReg && ` · Reg: ${approval.doctorReg}`}
          </p>
          <p className="text-xs text-green-600 mt-0.5">Approved on {approval.approvedAt}</p>
          {approval.notes && (
            <p className="text-sm text-green-800 mt-2 bg-green-100 rounded-lg px-3 py-2">
              Doctor's notes: {approval.notes}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 mb-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">⏳</span>
          <div>
            <p className="font-medium text-yellow-800 text-sm">Pending Doctor Approval</p>
            <p className="text-xs text-yellow-600">
              {planId
                ? "Waiting for your doctor to open the link and approve"
                : "Share this plan with your doctor for review"}
            </p>
          </div>
        </div>
        <button
          onClick={onShareClick}
          className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-semibold px-4 py-2 rounded-lg flex-shrink-0 transition-colors"
        >
          {planId ? "Share Link →" : "Get Approved →"}
        </button>
      </div>
      {planId && (
        <div className="flex items-center gap-2 bg-yellow-100 rounded-lg px-3 py-2">
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse flex-shrink-0" />
          <p className="text-xs text-yellow-700">Checking for doctor approval automatically every 5 seconds...</p>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const approvalRouteId = getApprovalRouteId();
  if (approvalRouteId) {
    return <DoctorApprovalPage planId={approvalRouteId} />;
  }

  const [form, setForm] = useState({
    name: "", age: "", diagnosis: "", dischargeDate: "",
  });
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [prescriptionText, setPrescriptionText] = useState("");
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [symptom, setSymptom] = useState({ pain: 3, fever: false, mobility: "good" });
  const [checkinResult, setCheckinResult] = useState(null);
  const [approval, setApproval] = useState(null);
  const [planId, setPlanId] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const fileInputRef = useRef(null);
  const pollRef = useRef(null);

  useEffect(() => {
    if (!planId || approval) return;
    pollRef.current = setInterval(() => {
      const found = pollApproval(planId);
      if (found) {
        setApproval(found);
        clearInterval(pollRef.current);
      }
    }, 5000);
    return () => clearInterval(pollRef.current);
  }, [planId, approval]);

  const loadDemo = () => {
    setForm(DEMO_PATIENT);
    setError(null);
  };

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPrescriptionFile(file);
    const text = await extractPrescriptionText(file);
    setPrescriptionText(text);
  };

  const removeFile = () => {
    setPrescriptionFile(null);
    setPrescriptionText("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getDaysSince = () => {
    if (!form.dischargeDate) return null;
    const discharge = new Date(form.dischargeDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    discharge.setHours(0, 0, 0, 0);
    return Math.floor((today - discharge) / (1000 * 60 * 60 * 24));
  };

  const daysSince = getDaysSince();

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await generateRecoveryPlan({ ...form, prescriptionText });
      setPlan(result);
      setActiveDay(0);
      setCheckinResult(null);
      setApproval(null);
      const id = savePlan(result, form);
      setPlanId(id);
      setShowShareModal(true);
    } catch (err) {
      setError("Error: " + err.message);
    }
    setLoading(false);
  };

  const handleCheckin = () => {
    const isAlert = symptom.pain > 7 || symptom.fever || symptom.mobility === "poor";
    setCheckinResult({
      isAlert,
      message: isAlert
        ? "Symptoms flagged! Pain is critically high, fever detected, or mobility is very poor. Contact your doctor immediately."
        : "Symptoms look stable. Keep following your recovery plan, stay hydrated, and rest well.",
    });
  };

  const handleReset = () => {
    clearInterval(pollRef.current);
    setPlan(null);
    setCheckinResult(null);
    setError(null);
    setApproval(null);
    setPlanId(null);
    setShowShareModal(false);
    setForm({ name: "", age: "", diagnosis: "", dischargeDate: "" });
    setPrescriptionFile(null);
    setPrescriptionText("");
  };

  if (loading) return <Spinner />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-8">

        {!plan && (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Patient Onboarding</h2>
              <p className="text-gray-500 text-sm mt-1">
                Fill in patient details and upload prescription to generate a personalized recovery plan.
              </p>
            </div>

            <button
              onClick={loadDemo}
              className="mb-5 w-full border-2 border-dashed border-teal-300 text-teal-600 rounded-xl py-3 text-sm font-medium hover:bg-teal-50 transition-colors"
            >
              ⚡ Load Demo Patient — Priya Sharma, 62, Hip Replacement
            </button>

            <form onSubmit={handleGenerate} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 shadow-sm">

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Patient Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text" placeholder="e.g. Priya Sharma"
                    value={form.name} onChange={handleChange("name")}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number" placeholder="e.g. 62"
                    value={form.age} onChange={handleChange("age")}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                    required min="1" max="120"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diagnosis / Condition <span className="text-red-500">*</span>
                </label>
                <input
                  type="text" placeholder="e.g. Hip replacement surgery"
                  value={form.diagnosis} onChange={handleChange("diagnosis")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discharge Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.dischargeDate} onChange={handleChange("dischargeDate")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  required
                />
                {daysSince !== null && (
                  <div className={`mt-2 px-3 py-2 rounded-lg text-sm font-medium ${
                    daysSince < 0 ? "bg-blue-50 text-blue-700" :
                    daysSince === 0 ? "bg-teal-50 text-teal-700" :
                    daysSince <= 7 ? "bg-yellow-50 text-yellow-700" :
                    daysSince <= 30 ? "bg-orange-50 text-orange-700" :
                    "bg-purple-50 text-purple-700"
                  }`}>
                    {daysSince < 0 && `📅 Discharge in ${Math.abs(daysSince)} days — pre-discharge plan will be generated`}
                    {daysSince === 0 && "🏥 Discharged today — Day 1 recovery plan will be generated"}
                    {daysSince > 0 && daysSince <= 7 && `⚡ ${daysSince} days since discharge — plan will start from Day ${daysSince + 1}`}
                    {daysSince > 7 && daysSince <= 30 && `🚶 ${daysSince} days since discharge — mid-recovery plan will be generated`}
                    {daysSince > 30 && `💪 ${daysSince} days since discharge — rehabilitation plan will be generated`}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Upload Prescription
                  <span className="ml-2 text-xs text-gray-400 font-normal">(JPG, PNG or PDF)</span>
                </label>

                {!prescriptionFile ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50 transition-colors"
                  >
                    <div className="text-3xl mb-2">📄</div>
                    <p className="text-sm font-medium text-gray-600">Click to upload prescription</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG or PDF supported</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="border border-teal-300 bg-teal-50 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {prescriptionFile.type === "application/pdf" ? "📋" : "🖼️"}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-teal-800">{prescriptionFile.name}</p>
                        <p className="text-xs text-teal-600">
                          {(prescriptionFile.size / 1024).toFixed(1)} KB · Ready to process
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeFile}
                      className="text-red-400 hover:text-red-600 text-xl font-bold px-2"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                Generate AI Recovery Plan →
              </button>
            </form>
          </div>
        )}

        {plan && (
          <div>
            <div className="bg-teal-700 text-white rounded-2xl p-5 mb-4 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-teal-500 flex items-center justify-center font-bold text-xl flex-shrink-0">
                  {plan.patientName?.[0]?.toUpperCase() || "P"}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{plan.patientName}</h2>
                  <p className="text-teal-200 text-sm mt-0.5">{plan.diagnosis}</p>
                </div>
              </div>
              <div className="mt-3">
                <RecoveryPhaseBadge phase={plan.recoveryPhase} daysSince={plan.daysSinceDischarge} />
              </div>
            </div>

            <ApprovalBanner
              approval={approval}
              planId={planId}
              onShareClick={() => setShowShareModal(true)}
            />

            {prescriptionFile && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2 mb-4 flex items-center gap-2">
                <span className="text-lg">{prescriptionFile.type === "application/pdf" ? "📋" : "🖼️"}</span>
                <p className="text-sm text-blue-700">
                  Prescription <strong>{prescriptionFile.name}</strong> used for medication plan
                </p>
              </div>
            )}

            <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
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

            {plan.days?.[activeDay] && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-teal-100 text-teal-800 text-sm font-bold px-3 py-1 rounded-full">
                    {plan.days[activeDay].date}
                  </span>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: "🛏", label: "Rest", value: plan.days[activeDay].rest, color: "bg-blue-50 border-blue-100" },
                    { icon: "🥗", label: "Diet", value: plan.days[activeDay].diet, color: "bg-green-50 border-green-100" },
                    { icon: "🏃", label: "Exercise", value: plan.days[activeDay].exercise, color: "bg-purple-50 border-purple-100" },
                    { icon: "💊", label: "Medications", value: plan.days[activeDay].medications, color: "bg-yellow-50 border-yellow-100" },
                  ].map(({ icon, label, value, color }) => (
                    <div key={label} className={`${color} border rounded-xl p-3`}>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{icon} {label}</p>
                      <p className="text-sm text-gray-800 leading-relaxed">{value}</p>
                    </div>
                  ))}
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                    <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">
                      ⚠️ Warning Signs
                    </p>
                    <p className="text-sm text-red-800 leading-relaxed">{plan.days[activeDay].warningSigns}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-5 shadow-sm">
              <h3 className="font-bold text-gray-800 text-lg mb-1">Daily Symptom Check-in</h3>
              <p className="text-gray-400 text-sm mb-5">How is the patient feeling today?</p>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-gray-700">Pain Level</label>
                    <span className={`text-sm font-bold px-2 py-0.5 rounded ${
                      symptom.pain > 7 ? "bg-red-100 text-red-700" :
                      symptom.pain > 4 ? "bg-yellow-100 text-yellow-700" :
                      "bg-green-100 text-green-700"
                    }`}>{symptom.pain} / 10</span>
                  </div>
                  <input type="range" min="1" max="10" step="1"
                    value={symptom.pain}
                    onChange={(e) => setSymptom({ ...symptom, pain: +e.target.value })}
                    className="w-full accent-teal-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>No pain (1)</span><span>Severe (10)</span>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Fever present?</p>
                    <p className="text-xs text-gray-400">Above 38°C / 100.4°F</p>
                  </div>
                  <input type="checkbox" checked={symptom.fever}
                    onChange={(e) => setSymptom({ ...symptom, fever: e.target.checked })}
                    className="w-5 h-5 accent-teal-600 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mobility</label>
                  <select value={symptom.mobility}
                    onChange={(e) => setSymptom({ ...symptom, mobility: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  >
                    <option value="good">Good — Moving freely</option>
                    <option value="limited">Limited — Some difficulty</option>
                    <option value="poor">Poor — Cannot move easily</option>
                  </select>
                </div>
                <button onClick={handleCheckin}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
                >
                  Submit Today's Check-in
                </button>
                {checkinResult && (
                  <div className={`rounded-xl p-4 text-sm ${
                    checkinResult.isAlert
                      ? "bg-red-50 border-2 border-red-400 text-red-800"
                      : "bg-green-50 border border-green-300 text-green-800"
                  }`}>
                    <p className="font-bold text-base mb-1">
                      {checkinResult.isAlert ? "🚨 Alert — Immediate Action Required" : "✅ Symptoms Stable"}
                    </p>
                    <p className="leading-relaxed">{checkinResult.message}</p>
                  </div>
                )}
              </div>
            </div>

            <button onClick={handleReset}
              className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              ← Start over with a new patient
            </button>
          </div>
        )}
      </div>

      {showShareModal && planId && (
        <ShareLinkModal
          planId={planId}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}
