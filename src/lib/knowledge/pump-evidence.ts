// Public graph schema. Values, tag IDs and observations belong to the garage.
export const pumpEvidence = {
  scope: "pump",
  engine: "1HD-T",
  layers: {
    factory: {
      label: "Factory build",
      verb: "Specified by",
      kinds: ["factory"],
    },
    installed: {
      label: "Installed pump",
      verb: "Identified by",
      kinds: ["fitted", "removed"],
    },
    calibration: { label: "Calibration", verb: "Compared with", kinds: [] },
    measured: {
      label: "Bench readings",
      verb: "Measured in",
      kinds: ["bench"],
    },
  },
  // These link reference quantities to mechanisms. A diagnostic test is a
  // related investigation, never an automatic pass/fail assertion.
  tests: {
    timer_piston_travel: {
      label: "Timer travel",
      part: "pump.timer",
      check: "pumpAdvance",
      motion: "timer",
    },
    delivery_check: {
      label: "Outlet delivery",
      part: "pump.plunger",
      check: "pumpSlide",
      motion: "delivery",
    },
    compensator_check: {
      label: "Boost response",
      part: "pump.boost",
      check: "pumpBoostCurve",
      motion: "delivery",
    },
    pump_inner_pressure: {
      label: "Case pressure",
      part: "pump.feed",
      check: "pumpPressure",
      motion: "pressure",
    },
    overflow: { label: "Overflow", part: "pump.body", check: "pumpOverflow" },
    idle_delivery: { label: "Idle delivery", part: "pump.governor" },
    cold_timer_piston_travel: {
      label: "Cold advance",
      part: "pump.acsd",
      check: "coldAdvance",
    },
    fast_idle_lever_clearance: {
      label: "Fast idle clearance",
      part: "pump.acsd",
      check: "coldAdvance",
    },
    installed_plunger_lift: {
      label: "Installed timing",
      part: "pump.plunger",
      check: "timing",
    },
    internal_pre_stroke: { label: "Internal pre-stroke", part: "pump.plunger" },
    pre_setting_delivery: { label: "Delivery preset", part: "pump.governor" },
    full_load_adjustment_step: {
      label: "Full-load adjustment",
      part: "pump.plunger",
    },
    full_load_Q: { label: "Test sheet Q", part: "pump.plunger" },
  },
} as const;
