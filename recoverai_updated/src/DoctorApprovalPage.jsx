// DoctorApprovalPage.jsx
// Doctor opens this page via unique link, reviews plan, and approves it.

import { useState, useEffect } from "react";
import { getPlan, saveApproval } from "./approvalStore";

export default function DoctorApprovalPage({ planId }) {
  const [entry, setEntry] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [doctorName, setDoctorName] = useState("");
  const [doctorReg, setDoctorReg] = useState("");
  const [notes, setNotes] = useState("");
  const [approved, setApproved] = useState(false);
  const [alreadyApproved, setAlreadyApproved] = useState(false);
  const [activeDay, setActiveDay] = useState(0);

  useEffect(() => {
    const data = getPlan(planId);
    if (!data) {
      setNotFound(true);
      return;
    }
    setEntry(data);
    if (data.approval) {
      setAlreadyApproved(true);
    }
  }, [planId]);

  const handleApprove = () => {
    if (!doctorName.trim()) {
      alert("Please enter your name to approve");
      return;
    }
    const approval = {
      doctorName: doctorName.trim(),
      doctorReg: doctorReg.trim(),
      notes: notes.trim(),
      approvedAt: new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      status: "approved",
    };
    saveApproval(planId, approval);
    setApproved(true);
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-sm w-full text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Plan Not Found</h2>
          <p className="text-gray-500 text-sm">
            This link may be expired or incorrect. Ask the patient to share a new link.
          </p>
        </div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="min-h-screen bg-teal-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { plan } = entry;

  if (alreadyApproved && !approved) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h2 className="text-xl font-bold text-green-800 mb-1">Already Approved</h2>
          <p className="text-gray-500 text-sm">
            This plan was already approved by{" "}
            <strong>Dr. {entry.approval.doctorName}</strong> on {entry.approval.approvedAt}.
          </p>
          {entry.approval.notes && (
            <div className="mt-4 bg-green-50 rounded-xl p-3 text-sm text-green-800 text-left">
              <strong>Notes:</strong> {entry.approval.notes}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (approved) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-sm w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <span className="text-4xl">✅</span>
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">Plan Approved!</h2>
          <p className="text-gray-600 text-sm">
            You have approved the recovery plan for{" "}
            <strong>{plan.patientName}</strong>.
          </p>
          <p className="text-gray-400 text-xs mt-3">
            The patient's app will now show your approval. You may close this tab.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <div className="bg-teal-700 text-white px-5 py-4 shadow-md">
        <h1 className="text-lg font-bold">RecoverAI · Doctor Review</h1>
        <p className="text-teal-200 text-xs mt-0.5">Review and approve the patient's recovery plan</p>
      </div>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-4">

        {/* Patient info card */}
        <div className="bg-teal-700 text-white rounded-2xl p-5 shadow-md">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-teal-500 flex items-center justify-center font-bold text-xl flex-shrink-0">
              {plan.patientName?.[0]?.toUpperCase() || "P"}
            </div>
            <div>
              <h2 className="text-xl font-bold">{plan.patientName}</h2>
              <p className="text-teal-200 text-sm">{plan.diagnosis}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-3 flex-wrap">
            <span className="bg-teal-600 text-white text-xs px-3 py-1 rounded-full">
              {plan.recoveryPhase}
            </span>
            <span className="bg-teal-600 text-white text-xs px-3 py-1 rounded-full">
              Day {plan.daysSinceDischarge + 1} of recovery
            </span>
          </div>
        </div>

        {/* Plan days */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-3">7-Day Recovery Plan</h3>

          {/* Day selector */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
            {plan.days?.map((d, i) => (
              <button
                key={i}
                onClick={() => setActiveDay(i)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activeDay === i
                    ? "bg-teal-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-teal-50"
                }`}
              >
                Day {d.day}
              </button>
            ))}
          </div>

          {plan.days?.[activeDay] && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-teal-700 mb-2 bg-teal-50 px-3 py-1 rounded-full inline-block">
                {plan.days[activeDay].date}
              </div>
              {[
                { icon: "🛏", label: "Rest", value: plan.days[activeDay].rest, color: "bg-blue-50" },
                { icon: "🥗", label: "Diet", value: plan.days[activeDay].diet, color: "bg-green-50" },
                { icon: "🏃", label: "Exercise", value: plan.days[activeDay].exercise, color: "bg-purple-50" },
                { icon: "💊", label: "Medications", value: plan.days[activeDay].medications, color: "bg-yellow-50" },
              ].map(({ icon, label, value, color }) => (
                <div key={label} className={`${color} rounded-xl p-3`}>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{icon} {label}</p>
                  <p className="text-sm text-gray-800 leading-relaxed">{value}</p>
                </div>
              ))}
              <div className="bg-red-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">⚠️ Warning Signs</p>
                <p className="text-sm text-red-800">{plan.days[activeDay].warningSigns}</p>
              </div>
            </div>
          )}
        </div>

        {/* Doctor approval form */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-1">Your Approval</h3>
          <p className="text-gray-400 text-sm mb-4">
            Review the plan above, then enter your details to approve.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Doctor Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Dr. Rajesh Sharma"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Registration Number <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="MCI-12345"
                value={doctorReg}
                onChange={(e) => setDoctorReg(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes / Modifications <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <textarea
                placeholder="Any changes or additional instructions for the patient..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 resize-none"
              />
            </div>

            <button
              onClick={handleApprove}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
            >
              ✓ Approve Recovery Plan
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 pb-6">
          RecoverAI · Intelligent Post-Discharge Care · HC-01
        </p>
      </div>
    </div>
  );
}
