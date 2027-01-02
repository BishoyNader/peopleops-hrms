# UI / animation libraries in ClearCrew (2027-01-02)

Integrated locally after trying the nine libraries from the reel. ClearCrew is
sold as custom deployment, so anything whose licence restricts selling the
components themselves is kept out of the shipped product.

## Installed (npm, all MIT, no install scripts)

| Package | Version | Where it is used |
|---|---|---|
| `motion` | 15.1.0 | View transitions (`AnimatePresence` in `app/page.tsx`), sliding sidebar/mobile nav indicator (`layoutId`), modal + payslip + toast enter/exit, staggered dashboard KPI cards, login role cards, kanban drag-overlay lift. Wrapped in `MotionConfig reducedMotion="user"`. |
| `@number-flow/react` | 0.6.2 | Animated KPI numbers: dashboard headcount / present / open roles / pending leave, hero stats (incl. monthly net payroll as USD), payroll-confidence score (dashboard, Command Center, Confidence Center), attendance KPIs, leave balances. Respects OS reduced-motion by default; Western numerals in both languages to match the UI. |
| `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities` | 6.3.1 / 10.0.0 / 3.2.2 | Recruitment candidate kanban (`app/kanban.tsx`, lazy-loaded chunk): drag cards between stages with pointer or keyboard (focus ⠿ handle → Space → arrows → Space), reorder within a stage, column drop highlight. Drops persist through the existing `mutate()` flow (localStorage `clearcrew-v2` + audit log, Offer notification). The ← / → buttons remain as a non-drag alternative. |

## Adapted without a package

- **Magic UI — Border Beam (MIT, copy-paste component):** re-implemented by
  hand in `app/globals.css` (`.beam`) as a slow saffron highlight travelling
  the edge of the Command Center hero and the dashboard Command Center card.
  Magic UI's registry assumes Tailwind/shadcn; adding that stack for one
  effect would fight the existing identity CSS, so only the effect was taken.
  Hidden under `prefers-reduced-motion`.
- **Bézier Easing:** no package; its curve vocabulary informs the Motion
  transitions (`EASE_OUT` = cubic-bezier(0.22, 1, 0.36, 1),
  `EASE_IN_OUT` = cubic-bezier(0.65, 0, 0.35, 1) in `app/page.tsx`).

## Deliberately not shipped in ClearCrew

- **React Bits (MIT + Commons Clause)** and **Animate UI (Commons Clause):**
  the Commons Clause forbids selling the components themselves. ClearCrew is
  sold as custom deployment, so embedding their component code in the product
  is a licence risk for zero functional gain — Motion already covers the
  animation needs. Fine for a free showcase, not for this codebase.
- **Liquid Glass React:** glassmorphism fights the approved identity (ink
  green + saffron, ruled paper, ledger surfaces) and costs GPU/perf on the
  low-end devices many employees use. Skipped on design + performance grounds.
- **Affect UI:** overlaps Motion/NumberFlow territory; nothing it adds that
  the installed set doesn't already cover tastefully. Skipped to keep the
  bundle and the visual language coherent.

## Bundle impact (production build, `/` route)

- Before: page 41.9 kB, First Load JS **144 kB**
- After: page 89.8 kB, First Load JS **192 kB** (+48 kB, mostly Motion;
  dnd kit is split into a lazy chunk that loads only when Recruitment opens)

If the +48 kB ever matters more than the polish, `LazyMotion` + `m`
components (domMax features, since the nav indicator needs layout
animations) is the first lever.

## Notes

- Views in `app/page.tsx` are now invoked as `Current()` instead of mounted
  as `<Current />`: they are plain render functions with no hooks, and
  invoking them lets React reconcile the subtree in place instead of
  remounting it on every state change (which replayed entrance animations
  and dropped input focus). No behaviour change intended.
- Screenshots: `docs/screenshots/ui-libraries-2027-01-02/`
