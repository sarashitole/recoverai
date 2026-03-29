// approvalStore.js
// Stores recovery plans and approvals in localStorage keyed by unique ID.

const PLANS_KEY = "recoverai_plans";

function getAllPlans() {
  try {
    return JSON.parse(localStorage.getItem(PLANS_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAllPlans(plans) {
  localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
}

/** Generate a random 8-char alphanumeric ID */
export function generatePlanId() {
  return Math.random().toString(36).slice(2, 10);
}

/** Save a plan and return its unique ID */
export function savePlan(plan, patientForm) {
  const plans = getAllPlans();
  const id = generatePlanId();
  plans[id] = {
    id,
    plan,
    patientForm,
    createdAt: new Date().toISOString(),
    approval: null,
  };
  saveAllPlans(plans);
  return id;
}

/** Get a plan by ID */
export function getPlan(id) {
  const plans = getAllPlans();
  return plans[id] || null;
}

/** Save approval for a plan */
export function saveApproval(id, approval) {
  const plans = getAllPlans();
  if (!plans[id]) return false;
  plans[id].approval = approval;
  saveAllPlans(plans);
  return true;
}

/** Get approval for a plan */
export function getApproval(id) {
  const entry = getPlan(id);
  return entry?.approval || null;
}

/** Update approval status by polling */
export function pollApproval(id) {
  return getApproval(id);
}
