# FlowKit

[中文](README.md) · An interaction lab, controlled React components and a portable OpenCode skill.

[AI integration guide](https://toolj.top/flowkit/#ai) · Copy a Chinese prompt for a full migration, focused integration or daily work.

Released under the [MIT License](LICENSE). Commercial use, modification and redistribution are allowed with the copyright and permission notices retained.

Run `npm install @flowkit-ui/react motion@12` in a React 19 app.

From 0.12, preview `npx @flowkit-ui/react init --dry-run`, then run `npx @flowkit-ui/react init` in the host. The default target is OpenCode; use `--agent=codex`, `--agent=claude`, `--agent=cursor` or `--agent=all` as needed. The CLI merges a marked rules block and copies the interaction skill and `flowkit/FlowRoot.tsx` without replacing custom copies. Wire the template into your real entry or merge with your existing provider. `npx @flowkit-ui/react check` flags missing setup, raw selects, custom dialogs, conditional unmounts and fixed colors. `--strict` exits 1 for findings. This is a text scan, not a substitute for testing a task through preview, cancellation, failure, keyboard navigation and narrow layouts.

**Appearance (`#appearance`).** Wrap the app in `<FlowProvider defaultAppearance={{}}>` and place `<FlowAppearance />` inside. This opts into a themed container (light Aurora, solid, B, reveal). `defaultAppearance` accepts a partial `FlowAppearanceValue`; `material` and `config` are fallback initial values. Use `storageKey="app.appearance"` for optional device storage with an app/account-specific key. For controlled drafts use `appearance={draft} onAppearanceChange={edit}` instead, starting from `defaultAppearance` (`theme`, `material`, `config`, `effect`). Embed `<FlowAppearance inline />`, commit only on confirmation and discard drafts on cancel. Closing the default popover does not undo immediate edits.

`FlowAppearance` accepts a non-interactive `trigger`. Compose `FlowThemePicker` (optional extra `children`), `FlowThemeToggle` (optional icon), `FlowMotionPicker` (optional `label`) and `FlowMaterialPicker` (`inline` defaults to false) within that scope. Set `locale="en-US"` for English. `useFlowAppearance()` exposes `value` and `update(partial)` for top-level changes. Nested previews skip document transitions.

With Node 22.12+ run `npm ci`, then `npm run dev` and visit http://127.0.0.1:4319/. Tune Motion springs with A (restrained), B (smooth, default) or C (elastic). The curve shows a theoretical response from rest, not measured frame rates. The lab remembers the theme and tuning in the current browser.

Run `npm run build` to generate `dist/` and `lib/`. Run `npm pack` to create a local tarball. Install the tarball and `motion@12` in a React 19 app. Import `@flowkit-ui/react/style.css`, then wrap components in `FlowProvider` with `config={defaults}`. The lab's code tab provides standalone usage examples. `SortableList` supports short, flat lists with a fixed row pitch and unique stable IDs.

The repository and package include [AGENTS.md](AGENTS.md). To apply these defaults in a consuming app, add this instruction to the host's `AGENTS.md` or equivalent project rules: “Before building or reviewing UI, including demos and test pages, read and follow `node_modules/@flowkit-ui/react/AGENTS.md`. Reuse, compose or extend FlowKit components first. For custom controls, reference the closest component and preserve immediate feedback, continuous motion and stable settling. Default to FlowKit dialog transitions, sliding list highlights and button press feedback.” If dependencies are inaccessible, merge the rules into the host's instructions.

Browse 37 component entries (`#sort`), ten interaction experiments (`#dock`), eight composite examples (`#form`) and design guidelines (`#design`). Related demos share a catalog entry and retain individual URLs and public APIs.

`FlowScrollbar` (`#scrollbar`) wraps one native scroll container. Keep the size constraint, `ref`, keyboard focus, accessible name and `onScroll` on that child. The overlay follows horizontal and vertical overflow. Escape restores the starting offset during a drag; forced colors retain native scrollbars.

`FlowKanban` moves globally unique card IDs between short fixed-pitch lanes. `FlowVirtualList` windows fixed-height options and separates keyboard navigation from selection. `FlowTimeline` combines integer-second seeking and selection with local zoom. `FloatingPanel resizable` enables width adjustment and minimization. Try `#projects`, `#settings`, `#files` and `#trading` with in-memory sample data only. The tuner exports a share URL or a `FlowRoot` wrapper. The optional five-second frame probe samples browser callbacks and a reference spring, not display latency.

- `FlowDateRangePicker` (`#date-range`) takes an ordered pair of YYYY-MM-DD dates and optional inclusive bounds. The second pick emits the ordered pair. Escape discards the draft.
- `FlowCascader` (`#cascader`) and `FlowTreeSelect` (`#tree-select`) select a leaf ID in short `FlowBranch` trees. Use unique nonempty IDs, labels and optional `children` and `disabled`. Browse one level at a time or expand several branches.
- `FlowAutoComplete` (`#autocomplete`) filters option labels. `onChange` supplies text; only explicit completion calls `onSelect(id)`.
- `FlowUpload` (`#upload`) accepts a single file by drop or picker, optionally limited by `maxBytes`. Clicking upload invokes `onUpload(file, signal)`. Resolve on success, reject on failure and handle abort on cancellation or unmount. The demo simulates success, cancellation and retry locally.
- `FlowTransfer` (`#transfer`) takes the destination IDs in `value`. Moving checked rows preserves disabled and absent IDs. `FlowSteps` (`#steps`) takes a current step ID; omit `onChange` for read-only progress.
- `FlowRate` (`#rate`) displays zero for unrated or one to five whole stars. Hover and arrows preview; activation requests a rating.
- `FlowNumber` inherits family, weight, and color. Its font size follows the surrounding FlowKit size (mini/small/medium/large: 12/13/14/16px), falling back to the parent font size outside a size scope. Override locally with `size`, `className`, or `style`, e.g. `<FlowNumber value={total} style={{ color: "var(--brand)", fontFamily: "monospace", fontSize: 32 }} />`. Use `fontSize: "inherit"` to match surrounding text even inside a size scope.
- `FlowNumber` (`#readout`) is read-only. Example: `<FlowProvider defaults={{ number: { mode: "roll", duration: 400 } }}><FlowNumber value={total} precision={2} prefix="$" /><FlowNumber value={price} mode="instant" /></FlowProvider>`. Props override nested defaults per field. `mode` defaults to `count`, `duration` to 400 ms, `grouping` to true and `signed` to false. `precision` fixes 0–20 fraction digits (variable up to 20 by default). `prefix` and `suffix` are local strings. Reserve space with `style={{ display: "inline-block", minWidth: "9ch" }}`.
- Non-finite numbers show `—`. Initial, offscreen, zero-duration and reduced-motion values settle immediately. Wheels move independently; signs and digit count change immediately. Selection and accessible text use the formatted target. For custom markup, `const { ref, text, target, display } = useFlowNumber(value, options)` returns a container ref, animated text, formatted target and intermediate number. The hook interpolates even in roll mode; only the component draws wheels. Use stable row IDs, `instant` for sensitive prices and original host values for calculation, submission and exact copying. No change events.
- `FlowImagePreview` (`#image`) takes `src` and `alt`. Double-click, pinch or use the controls to zoom from 1× to 5×. Drag to pan, or focus the image and use arrows, `+`, `-` and `0`.

Click the search icon or press Ctrl/⌘ + K to find a demo by Chinese name, API name or channel. Use the arrow keys to preview, Enter to open and Escape to cancel. On `#command` the demo owns the shortcut; the search icon still works. The catalog uses `FlowCommand` with `itemName="组件"` to customize its search and empty-state labels.

Use the expand button in the preview toolbar to switch between fluid, 390, 768 and 1280 px canvases without resetting the demo. Pan horizontally on narrow screens. Exit with the collapse button or Escape while the toolbar has focus. This resizes the container, not the browser viewport or device input.

Try `#checkbox` for a controlled `FlowCheckbox` with `checked`, `onChange` and a separate `indeterminate` state. Wrap adjacent `FlowTooltip` instances in `FlowTooltipGroup` to move one bubble between triggers without repeating the initial delay.

Open 手感对比 to replay A/B/C and custom springs at 0.25×, 0.5× or 1×. Scrub a shared 1,200 ms timeline for displacement, estimated speed and overshoot on a simulated 100 px move. Reduced motion uses manual scrubbing. 手感收藏 saves named base settings and the adaptive toggle locally. Try `#studio` for a simulated multi-tab clip editor with per-track draft ranges and playback speeds.

Try `FlowNumberField` (`#number`) and `FlowRangeSlider` (`#range`) with a positive step dividing the range. Pointer edits preview until release; Escape cancels. `FlowTabs` (`#workspace`) selects by stable ID; the host handles reordering and closing. `FlowCommand` (`#command`) supports nested commands and an opt-in Ctrl/⌘ + K shortcut. `FlowPopover` (`#popover`) positions a non-modal panel above or below its trigger.

Try `#table` for a complete music library. `FlowSearch`, `FlowFilters` and `FlowMultiSelect` feed a locally sorted and paginated `FlowTable`. Selection uses stable IDs; select-all only changes enabled rows on this page. Build a separate playlist snapshot and rearrange it with `SortableTree`. Use standalone `FlowPagination` with one-based pages for server-side data.

Try `#dialog`, `#sheet`, `#toast`, `#tooltip` and `#context`. Dialogs and sheets support a fixed footer. Use `fromTrigger={false}` on `FlowDialog` for a centered fade. When disabling dismissal, provide an explicit exit. `ToastStack compact` shows the newest message and pauses all timers while expanded. Toast expiration only requests removal; undo is a separate host action. Tooltips require a focusable child, while context menus supply their own trigger button.

Try `#form` for a complete controlled form. Capture `FormData` before disabling controls. `FlowButton` defaults to `type="button"`; use `type="submit"` for submission. Use `FlowSwitch draggable`, `FlowSelect formValue`, `FlowInput showCount`, and `FlowSlider` with an integer range divisible by its positive step.

`FlowSwitch` inherits `size`. Tracks measure 28×16 / 34×20 / 44×24 / 56×32px for `mini / small / medium / large`, with a minimum target height of 24px. Knob travel equals track width minus height. Changing size cancels an unfinished drag.

Explore Flow Physics: `FlowGallery` expands a grid tile in place, `FlowIsland` reveals host-owned tasks, and `FlowDock` previews tools before activation. Try horizontal stretch indicators, `FlowButton magnetic` and nested disclosures.

`FlowDatePicker` (`#date`) takes `label`, `value`, `onChange` and optional inclusive `min`/`max` as YYYY-MM-DD (years 0001–9999). Arrows and Page Up/Down preview; click or Enter selects. Escape cancels.

`FlowTimePicker` (`#time`) takes `label`, `value` (24-hour `HH:mm`) and `onChange`. Confirm to apply; Escape or outside click discards the draft. Use `FlowTimeWheel` inside an existing menu or sheet to edit a host-owned draft directly. Both accept `precision="second"` for `HH:mm:ss` and optional `loop` for independent wrapping without carry. `WheelPicker loop` also wraps arbitrary lists and returns the original item index.

`FlowColorPicker` (`#color`) takes `label`, `value` (`#RRGGBB`) and `onChange`. Edit HEX or RGB, compare the original (left) with the draft (right), and confirm to emit uppercase HEX. Invalid drafts cannot be confirmed.

Compare `FlowSelector` indicators (`slide`, `stretch`, `liquid`), `SortableList magnetic` with optional `visibleRows`, and `WheelPicker kinetic`. Use `onTick` for decorative feedback only.

Use the palette button for eight color schemes, a custom accent, transition choices and desktop sidebar modes. Apply `themeStyle({ palette: "forest", dark: true })` to a container to scope colors. Add `adaptive: false` to the motion config for uniform springs. Try the dashboard, icon morphs and skeleton loading in the feedback section.

### Cross-application integration

Choose the standard example or a composition in the lab. The code tab reflects live parameters. Expand **API 与接入参数** for public prop types, events, extracted defaults and examples. These docs are generated on the build side. For future changes follow the compatibility and composition rules in `AGENTS.md`.

- `FlowProvider` defaults to `presets.B`, `locale="zh-CN"` and `size="medium"`. Use `en-US` for built-in labels including accessible names. Providing `size` or `material` adds a `display: contents` boundary; keep it mounted when switching. Nested providers inherit each default, and explicit component props win. `useFlowSettings()` reads the effective settings.
- `FlowSize` presets `mini / small / medium / large` target single-line heights of **24 / 28 / 36 / 44px**, with direct button SVGs at 14 / 16 / 18 / 20px. Use `mini` for dense desktop tables and prefer `large` for touch. Custom content may increase height. Existing presets are more compact; remove fixed host heights and padding. `FlowButton` still accepts `regular` as an alias for `medium`. For square buttons opt in with `<FlowButton iconOnly size="small" aria-label="Next page" onClick={next}>›</FlowButton>`.
- The lab's theme panel and preview buttons share one size setting, included in shared links and copied code. `FlowAppearance` includes `FlowSizePicker` (optional `label`); use it separately inside an appearance scope. `FlowAppearanceValue.size?: FlowSize` is optional for older preferences. Controlled drafts go through `onAppearanceChange`. The preset list is exported as `sizes`.
- Set `<FlowProvider size="small">…</FlowProvider>` globally or locally. Component overrides win over the nearest provider. An active appearance size wins over the same provider's fallback size. Size changes do not issue business callbacks; existing blur validation still applies.
- Override `size` on `FlowButton`, `FlowInput`, `FlowSearch`, `FlowAutoComplete`, `FlowSelect`, `FlowMultiSelect`, `FlowNumberField`, `FlowSwitch`, `FlowCheckbox`, `FlowSlider`, `FlowRangeSlider`, `FlowRate`, `FlowFilters`, `FlowTransfer`, `FlowUpload`, `FlowCascader` and `FlowTreeSelect`. Numeric input sizes still pass through to the native input. Labels sit inline for `mini / small` and float otherwise.
- `FlowSelector`, `FlowDisclosure`, `FlowTabs`, `FlowSteps`, `FlowDock`, `FlowContextMenu`, `FlowCommand`, `FlowPagination` and `FlowTable` also accept `size`. Table `compact` further reduces padding; `pagination.size` overrides the table size independently of `pageSize`. Use `triggerSize` for built-in `FlowDialog` and `FlowPopover` buttons. Dialog `size` still sets width.
- `FlowDatePicker`, `FlowDateRangePicker`, `FlowCalendar`, `FlowTimePicker`, `FlowTimeWheel`, `WheelPicker` and `FlowColorPicker` accept `size`. Wheel pitch (28 / 34 / 42 / 50px) and text (12 / 14 / 16 / 18px) scale independently of tick values, time precision and confirmation.
- A single-line mini `FlowButton` has a 20px face and a minimum 24px target. `FlowDialog` defaults to 320 / 360 / 420 / 480px by provider size, constrained by the viewport. Explicit `size` sets the width; `triggerSize` only affects the opener.
- `FlowSkeleton`, `ToastStack` and `SortableList` inherit size and accept `size?: FlowSize`. Custom placeholders can use `--fk-control-height`. Size changes preserve loading and toast timers. Sortable rows use 48 / 60 / 80 / 96px unless `pitch` is explicit. A pitch change cancels drag previews and preserves the reading position without calling `onChange`.
- `SortableTree`, `FlowKanban` and `FlowDashboard` inherit size and accept `size?: FlowSize`. Tree rows and board cards are 32 / 40 / 50 / 60px high. Cards have an 8px gap; fit custom content to the selected height. Switching sizes cancels a drag preview and preserves the host order and grouping.
- `FlowPages`, `FlowGallery`, `FloatingPanel`, `FlowTimeline`, `SplitPane` and `BottomSheet` accept `size?: FlowSize` for built-in controls, artwork or spacing. Split ratios, window widths, time values and sheet stops remain independent. Size custom children via their own props or provider. `FlowIconMorph` accepts presets (14 / 18 / 24 / 30px) or an explicit pixel count.
- `FlowThemePicker`, `FlowMotionPicker` and `FlowSizePicker` inherit size. Their `size?: FlowSize` controls the editor's own dimensions. The selected option in `FlowSizePicker` always reflects the nearest appearance scope.
- `FlowVirtualList` uses 28 / 34 / 44 / 52px rows unless `pitch` is explicit. `size` also applies to `FlowCard` headings and artwork, `FlowIsland` triggers, `FlowImagePreview` tools, `FlowThemeToggle` and `FlowMaterialPicker`. Set `triggerSize` on `FlowAppearance` to override its opener.
- `FlowTooltip`, `FlowScrollbar` and `SwipeActions` accept `size?: FlowSize` and inherit the surrounding size by default. Size the tooltip trigger separately with `FlowButton iconOnly` for icons. Both scrollbar axes use 2 / 3 / 4 / 6px resting thumbs with a 14px grab area. Swipe actions reveal 64 / 72 / 88 / 104px; resizing never invokes an action.
- `defaults` accepts `select: { searchable, floating }`, `multiSelect: { searchable, selectAll }`, `numberField: { wheel }` and `timePicker: { precision, loop }`. Match time values to the effective precision. The host owns business copy, time zones, validation, requests and persistence.
- `FlowSelect` keeps the original `items`/index contract. Pass `options` with stable string IDs and labels or supply `getValue` and `getLabel`. `searchable`, `clearable`, `isDisabled`, `getGroup` (contiguous groups) and `renderOption` are optional. Clearing emits `null`. Form submission uses the ID unless `formValue` overrides it.
- `FlowMultiSelect` counts hidden and disabled selections towards `maxSelected`. A batch exceeding the limit is disabled rather than truncated. Use `renderTag` to customize tags. Search and select-all default to enabled.
- `FlowAutoComplete` accepts a predicate or `filter={false}` for remote matching. `onSearch` fires on input only. Provide `loading`, `error`, `empty` and discard stale responses in the host.
- `FlowNumberField` supports `prefix`, `suffix`, `allowEmpty` (`null` on clear) and display-only `format` or `precision` (0–100). Editing uses the raw number; step and range checks still apply.
- `FlowCalendar` embeds single-day or `range` selection. The inline and popup versions share `disabledDate` and `shortcuts` (`{ label, date }[]`). Only endpoints are checked; validate interior dates in the host.
- `FlowPopover` accepts an external `anchor` ref instead of `trigger`, with `top`, `bottom`, `left` and `right` collision-aware placement. `FlowDialog` supports a visual `title` and `size` (`small`, `regular`, `large` or pixels). `BottomSheet snapPoints` takes at least two increasing positive ratios ending at 1, with 0 closed and 1 the first stop. Reserve room for the header and footer.
- `FlowTable` treats `pagination.total` as remote mode. Supply the current page only; use `sortable`, `sort`, `onSortChange` and `loading`. Update page and sort in one host request. `FlowContextMenu` supports `group`, non-interactive `content` and menu-scoped shortcuts like `Control+Shift+K`.

### Materials

Use **材质** in the lab header to compare `solid` (default), `glass`, `ceramic`, `metal` and `matte`. The lab remembers the selection and includes it in copied examples. In your app, load `@flowkit-ui/react/style.css` and set `data-flow-material={material}` on an existing container. Change the attribute in place to preserve component state. A nested `data-flow-material="solid"` restores the default locally. Portals outside the container need the attribute on their mount point too.

Import `materials` and `type FlowMaterial` from `@flowkit-ui/react` for your own picker. Each entry is `[id, Chinese label, English label]`. Persistence is up to the host. See the [working example](README.md#切换控件材质).

Buttons, sliders, switches, checkboxes, tabs and other controls use the selected finish. Inputs and search fields use recessed shading. Cards, dialogs, menus, sheets and notifications pick up edge lighting without texturing their content.

Try [text input](http://127.0.0.1:4319/#input) and [sortable table](http://127.0.0.1:4319/#basic-table). Table sorting uses the column comparator, selection uses stable IDs, and filtering belongs to the host. Other examples include card expansion, nested sorting, docking panels, split panes, swipe actions and shared-element transitions.

Copy the whole `skills/flow-interaction` directory into a project's `.opencode/skills/` or add the absolute path to the repository's `skills` directory to the OpenCode `skills` array. Invoke `@flow-interaction`. No Node runtime is needed for the skill.

Run `npx playwright install chromium` then `npm test`, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to an installed browser.
