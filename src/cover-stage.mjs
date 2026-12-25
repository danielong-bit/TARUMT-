// Pure state & spring-parallax math for the Apple-style spatial cover.
const clamp = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0);

export const MAX_PARALLAX_YAW = 0.052;
export const MAX_PARALLAX_PITCH = 0.026;

export function computeParallaxTarget(clientX, clientY, width, height, reducedMotion = false) {
  if (reducedMotion || !Number.isFinite(clientX) || !Number.isFinite(clientY) || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { yaw: 0, pitch: 0 };
  }
  const nx = clamp((clientX / width) * 2 - 1, -1, 1);
  const ny = clamp((clientY / height) * 2 - 1, -1, 1);
  return {
    yaw: -nx * MAX_PARALLAX_YAW + 0,
    pitch: -ny * MAX_PARALLAX_PITCH + 0,
  };
}

export function stepParallax(current, target, dt, active = true) {
  const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
  const tx = active && Number.isFinite(target?.yaw) ? clamp(target.yaw, -MAX_PARALLAX_YAW, MAX_PARALLAX_YAW) : 0;
  const ty = active && Number.isFinite(target?.pitch) ? clamp(target.pitch, -MAX_PARALLAX_PITCH, MAX_PARALLAX_PITCH) : 0;
  const cy = Number.isFinite(current?.yaw) ? current.yaw : 0;
  const cp = Number.isFinite(current?.pitch) ? current.pitch : 0;
  if (safeDt === 0) return { yaw: cy, pitch: cp };
  const alpha = 1 - Math.exp(-safeDt * 6.5);
  return {
    yaw: cy + (tx - cy) * alpha,
    pitch: cp + (ty - cp) * alpha,
  };
}

export function createCoverState(initialEra = 0) {
  let openPanel = null; // null | 'places' | 'options'
  let era = initialEra === 1 ? 1 : 0;

  return {
    get openPanel() { return openPanel; },
    get era() { return era; },
    togglePanel(name) {
      if (name !== 'places' && name !== 'options') return openPanel;
      openPanel = openPanel === name ? null : name;
      return openPanel;
    },
    closePanels() {
      openPanel = null;
      return openPanel;
    },
    setEra(next) {
      era = next === 1 || next === '1' ? 1 : 0;
      return era;
    },
    shouldBackdropEnter({ isDirectBackdrop, hasOpenPanel, isDisabled }) {
      if (isDisabled || !isDirectBackdrop) return false;
      if (hasOpenPanel) {
        openPanel = null;
        return false;
      }
      return true;
    },
  };
}

// Cover popovers appear before their dock triggers in DOM order (the mobile
// layout relies on this). When activated, place focus on a real visible
// control rather than leaving the next Tab to skip the whole open panel.
export function focusCoverControl(panel) {
  const control = [...(panel?.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]') ?? [])]
    .find(element => !element.closest('[hidden]') && element.getClientRects().length > 0);
  if (!control) return false;
  control.focus({ preventScroll: true });
  return true;
}
