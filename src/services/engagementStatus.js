import { analystAPI, auditorAPI } from './api';

// Returns an object describing whether key milestones are present for an engagement.
export async function fetchEngagementStatus(engagementId) {
  if (!engagementId) return null;

  const result = {
    engagementId,
    formsFound: false,
    formsCount: 0,
    documentsFound: false,
    documentsCount: 0,
    aiRun: false,
    inAuditorStage: false,
    completion_percentage: undefined,
    raw: {}
  };

  try {
    // Try analyst status endpoint first (new dedicated endpoint)
    try {
      const statusRes = await analystAPI.getEngagementStatus(engagementId);
      if (statusRes.status === 200 || statusRes.data) {
        const s = statusRes.data;
        result.formsFound = s.forms_found || false;
        result.documentsFound = s.documents_found || false;
        result.aiRun = s.ai_run || false;
        result.inAuditorStage = s.in_auditor_stage || false;
        result.completion_percentage = s.completion_percentage ?? undefined;
        result.raw.status = s;
        return result;
      }
    } catch (analyErr) {
      console.warn('Analyst status endpoint unavailable, trying auditor endpoint', analyErr);
    }
    
    // Fallback to auditor status endpoint
    try {
      const statusRes = await auditorAPI.getEngagementStatus(engagementId);
      if (statusRes.status === 200 || statusRes.data) {
        const s = statusRes.data;
        result.formsFound = s.forms_found || false;
        result.documentsFound = s.documents_found || false;
        result.aiRun = s.ai_run || false;
        result.inAuditorStage = s.in_auditor_stage || false;
        result.completion_percentage = s.completion_percentage ?? undefined;
        result.raw.status = s;
        return result;
      }
    } catch (audErr) {
      console.warn('Auditor status endpoint also unavailable', audErr);
    }

    // If new endpoints failed, fall back to querying individual resources
    const [formsRes, evidenceRes, progressRes, reviewRes] = await Promise.allSettled([
      analystAPI.getIntakeForms(engagementId),
      analystAPI.getEngagementEvidence(engagementId),
      analystAPI.getEngagementProgress(engagementId),
      auditorAPI.getEngagementReview(engagementId)
    ]);

    if (formsRes.status === 'fulfilled') {
      const forms = formsRes.value.data?.intake_forms || [];
      result.formsFound = forms.length > 0;
      result.formsCount = forms.length;
      result.raw.forms = forms;
    }

    if (evidenceRes.status === 'fulfilled') {
      // backend may return array or object
      const ev = evidenceRes.value.data?.evidence || evidenceRes.value.data || [];
      const list = Array.isArray(ev) ? ev : Object.values(ev || {});
      result.documentsFound = list.length > 0;
      result.documentsCount = list.length;
      result.raw.evidence = list;
    }

    if (progressRes.status === 'fulfilled') {
      const p = progressRes.value.data || {};
      // Heuristic: backend may include flags like ai_analysis_complete or ai_run
      result.completion_percentage = p.percent_complete ?? p.completion_percentage ?? p.progress ?? p.engagement?.completion_percentage;
      result.aiRun = Boolean(p.ai_analysis_complete || p.ai_run || p.ai_analysis?.status === 'complete' || p.analysis_complete);
      result.raw.progress = p;
    }

    if (reviewRes.status === 'fulfilled') {
      const r = reviewRes.value.data || {};
      // If there are review records or current_review_state indicates 'auditor' assume in auditor stage
      result.inAuditorStage = Boolean(r.current_review_state === 'auditor' || (r.reviews && r.reviews.length > 0));
      result.raw.review = r;
    }
  } catch (err) {
    // non-fatal: return partial result
    console.warn('fetchEngagementStatus error', err);
  }

  return result;
}

export default fetchEngagementStatus;
