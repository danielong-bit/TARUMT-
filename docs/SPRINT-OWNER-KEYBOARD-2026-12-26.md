# Owner Studio keyboard navigation (12th candidate)

Actual eleventh protected Worker Studio keyboard pass found 5 of 8 focus checkpoints failed: model editor from modal left focus on body, the next Tab skipped the editor, Alignment and Models left focus on the dock and Explore hid its own focused control. Native Inbox and re-open focus already worked.

The narrowly scoped repair propagates keyboard-generated click intent and focuses a visible enabled tool target only after the destination is open/switched. Model editor and Models focus the building selector, Alignment focuses its opacity control, Explore focuses campus map stage. Touch/pointer behavior, editor cleanup and selection/undo state, existing Inbox native modal and authorization boundary are unchanged.

The exact new Owner HTML passed **8/8** actual checks on the same synthetic protected Worker, and normal owner/private inbox, same-navigation walking and visitor public report acceptance all passed. [Baseline](qa/SPRINT-OWNER-KEYBOARD-BEFORE-2026-12-26.json) · [Repaired](qa/SPRINT-OWNER-KEYBOARD-AFTER-2026-12-26.json) · [Owner and visitor](qa/SPRINT-OWNER-VISITOR-12-2026-12-26.json) · [964/964 full regression](qa/SPRINT-FULL-REGRESSION-12-2026-12-26.json).

App source `af3fd08ad256106eeb65b97f1a2494d71ff4c2c8`, tree `96821f720177642811892cd28a3915d1afeea8a6`. Owner HTML SHA `f26dae60621fb798874ace16ce1658a2b388eb929da0397c7e57ad85a234ae0f`. Public and QA are byte-for-byte identical to the eleventh certified public/QA artifacts (SHA `dacec7af2637e0d3569f69a4903c6c52bc9933ffedbe785d1cf67158d64ad1df` and `43fb7915612275b03c4f3c85620138db73caf927388f5849da70da687cec9e78`). No owner-only logic was added to the public game and eleventh public gameplay evidence applies to these exact bytes. Source review branch only; no live owner records accessed or deployment.

Reproduce using `OWNER_FOCUS_PROBE=1 OWNER_FOCUS_EXPECT=fixed OWNER_MODE=both node scripts/owner-browser-check.mjs public.html owner.html outdir`, with the local browser dependencies configured.
