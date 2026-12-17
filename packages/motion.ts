export const presets = {
  A: { stiffness: 620, damping: 48, mass: 0.8 },
  B: { stiffness: 390, damping: 30, mass: 1 },
  C: { stiffness: 300, damping: 18, mass: 1.2 },
};

export type Physics = typeof presets.B;
export type FlowConfig = Physics & { adaptive?: boolean };
export const defaults: FlowConfig = presets.B;

// Scale response time without replacing the user's base preset.
type Profile = [number, number, number];
const menu: Profile = [1.45, 1.15, .76];
const select: Profile = [1.55, 1.23, .68];
const indicator: Profile = [1.24, 1.08, .84];
const slider: Profile = [1.24, 1.04, .82];
const dialog: Profile = [.95, 1.12, 1.12];
const reorder: Profile = [1.16, 1.06, .96];
// The lab queries by public component name, including controls sharing a gesture.
const profiles: Record<string, Profile> = {
  FlowTooltip: [1.52, 1.16, .71],
  FlowContextMenu: menu,
  FlowPopover: menu,
  FlowTreeSelect: menu,
  FlowGallery: [.94, 1.12, 1.15],
  FlowIsland: [1.12, .96, .98],
  FlowDock: [1.58, 1.06, .71],
  FlowIconMorph: [1.4, 1.1, .75],
  FlowSelect: select,
  FlowMultiSelect: select,
  FlowAutoComplete: select,
  FlowSelector: indicator,
  FlowTabs: indicator,
  FlowFilters: indicator,
  FlowCheckbox: indicator,
  FlowPagination: indicator,
  FlowRate: indicator,
  FlowSteps: indicator,
  FlowTransfer: indicator,
  FlowCascader: indicator,
  FlowDatePicker: indicator,
  FlowDateRangePicker: indicator,
  FlowInput: [1.4, 1.1, .72],
  FlowButton: [1.6, 1.05, .62],
  FlowSwitch: [1.36, 1, .72],
  FlowSlider: slider,
  FlowRangeSlider: slider,
  FlowNumberField: slider,
  FlowTimeline: slider,
  SplitPane: slider,
  FlowDialog: dialog,
  FlowImagePreview: dialog,
  FlowCommand: dialog,
  BottomSheet: [.9, 1.14, 1.26],
  ToastStack: [1.12, 1.06, .92],
  SortableList: reorder,
  SortableTree: reorder,
  FlowKanban: reorder,
  FlowDashboard: reorder,
};

export function componentPhysics(config: FlowConfig, name: string): Physics {
  const { stiffness, damping, mass } = config;
  const factors = config.adaptive !== false && Object.hasOwn(profiles, name) && profiles[name];
  if (!factors) return { stiffness, damping, mass };
  return {
    stiffness: Math.round(stiffness * factors[0]),
    damping: Math.round(damping * factors[1]),
    mass: Math.round(mass * factors[2] * 100) / 100,
  };
}

export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const next = [...items];
  if (from >= 0 && from < items.length && to >= 0 && to < items.length) {
    next.splice(to, 0, ...next.splice(from, 1));
  }
  return next;
}
