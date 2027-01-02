<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

This project is indexed by GitNexus as **familychatui** (1081 symbols, 3051 relationships, 89 execution flows). Use the GitNexus MCP tools to understand code, assess impact, and navigate safely.

> Index stale? Run `node .gitnexus/run.cjs analyze` from the project root — it auto-selects an available runner. No `.gitnexus/run.cjs` yet? `npx gitnexus analyze` (npm 11 crash → `npm i -g gitnexus`; #1939).

## Always Do

- **MUST run impact analysis before editing any symbol.** Before modifying a function, class, or method, run `impact({target: "symbolName", direction: "upstream"})` and report the blast radius (direct callers, affected processes, risk level) to the user.
- **MUST run `detect_changes()` before committing** to verify your changes only affect expected symbols and execution flows. For regression review, compare against the default branch: `detect_changes({scope: "compare", base_ref: "main"})`.
- **MUST warn the user** if impact analysis returns HIGH or CRITICAL risk before proceeding with edits.
- When exploring unfamiliar code, use `query({search_query: "concept"})` to find execution flows instead of grepping. It returns process-grouped results ranked by relevance.
- When you need full context on a specific symbol — callers, callees, which execution flows it participates in — use `context({name: "symbolName"})`.
- For security review, `explain({target: "fileOrSymbol"})` lists taint findings (source→sink flows; needs `analyze --pdg`).

## Never Do

- NEVER edit a function, class, or method without first running `impact` on it.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis.
- NEVER rename symbols with find-and-replace — use `rename` which understands the call graph.
- NEVER commit changes without running `detect_changes()` to check affected scope.

## Resources

| Resource | Use for |
|----------|---------|
| `gitnexus://repo/familychatui/context` | Codebase overview, check index freshness |
| `gitnexus://repo/familychatui/clusters` | All functional areas |
| `gitnexus://repo/familychatui/processes` | All execution flows |
| `gitnexus://repo/familychatui/process/{name}` | Step-by-step execution trace |

## CLI

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->

<!-- design-studio -->
# Design (design/): Familychatui

Designs are code. The `design/` folder holds the design project; the design studio (installed once, run with `design-studio`) draws it on a canvas with a developer inspector. You create and edit designs by writing files in `design/`.

## Commands (run in this workspace)
- `design-studio dev` starts the studio (http://localhost:5173); leave it running while you work.
- `design-studio tokens` regenerates `design/generated/` after `tokens.json` changes (`build` does it too, and a running `dev` on every save of `tokens.json`).
- `design-studio typecheck` after every change. `design-studio check` when a feature is done and before `deploy`: it clicks through every flow and prototype and lists dead hotspots, buttons and branches, wrong frame heights (`--fix` corrects them) and broken studio links in the PRDs and specs (`--match <text>` for one feature). Do not write your own click-through scripts. `design-studio build` makes the static site; `design-studio deploy` uploads it to the Cloudflare Pages project in `design/studio.json` (only when the user asks).
- `design-studio mcp` is the studio's MCP server (list and read frames, sections, screenshots, assets, components, tokens, `check`), registered in `.mcp.json` (Claude Code), `.kiro/settings/mcp.json` (Kiro) and `opencode.json` (opencode). **If its tools (`screenshot_frame`, `get_frame_spec`, …) are not available to you, do not write your own screenshot or spec scripts: ask the user to run `design-studio setup-mcp` here and restart the agent.**

## Layout of design/
- `tokens.json` source of truth for tokens. Edit this, never `generated/` (`tokens.css`, `tailwind.css`, `tokens.dart`, `tokens.swift`, `tokens.index.json`).
- `targets` (in `project.ts`) are inherited: project (`studio.json`) → main file (`parents: { 'Mobile App': { targets: [...] } }`) → sub-file (`parent: 'Mobile App'`); a file's own `targets: [...]` overrides what it inherits. A file's its specs need implementation notes only for those platforms. Do not write notes for platforms a file does not target.
- `studio.json` title, token prefix (`--familychatui-color-…`, Flutter and Swift `<Prefix>Colors`), Cloudflare Pages project, `targets` (the platforms developers build in: `react`, `nextjs`, `react-native`, `flutter`, `swift`, `email`, `hono`). Optional `icon`: the project's logo for the browser tab and the sidebar, a path relative to `design/` (`"icon": "assets/logo.svg"`, square); without it the studio's icon is used.
- `master/ds.ts` token helpers: `c()`, `radius()`, `text()`, `shadow()`, `alpha()`, `asset()`, `meta()`. `master/Foundations.tsx` the token pages. `master/live.tsx` the prototype player's toast and dialog.
- `screens/` screens as components (`<Screen>.tsx`), developer notes next to them (`<Screen>.md`), canvas frames in `frames.tsx`.
- `flows.ts` prototype flows: ordered steps (frame ids) and hotspots (`text` = visible label, `component`, `selector`, `closest`, `after`, `to` = frame id or 'back'). `design-studio check` finds hotspots that resolve to nothing.
- `prototypes/` interactive prototypes over the same screens. `assets/` images. `project.ts` lists the studio files.

## Concepts, designs, pages, subpages
- A **concept** is a clickable page built from tokens and components to agree layout and style first: `design/concepts/<name>.tsx` exporting a `ConceptDef` (`src/types.ts` in the studio: `id`, `title`, `platform`, `status: 'draft'`, `start`, `pages`), listed in `concepts/index.ts`; it opens at `/concept/<id>`. When the user confirms it, set `status: 'confirmed'`, generate the design screens from it (same components and layout) and point `screens` at them.
- A **design** is the set of screens of a feature: one component per screen in `screens/`, one canvas frame per state in `screens/frames.tsx`, a spec (`<Screen>.md`), a flow in `flows.ts`.
- A **page** is a labelled section on a file's canvas (`page` of a `FrameDef`; frames with the same `page` sit together). A **subpage** is a screen reached from another one: its own component, frames (same `page` group or a child group), a spec, and a hotspot with `to` plus a way back in `flows.ts`.
- Before building from a PRD, read it; never invent fields, rules or copy that are not in it (ask instead).

## Rules
1. Use tokens only: colours `c('primary-normal')`, radius `radius('small')`, type `text('desktop-body-normal-medium')` from `master/ds.ts`. No raw hex, px radius or font sizes; add the token instead.
2. Build reusable pieces once (a component per file) and reuse them; do not re-implement a button inside a screen.
3. Every `FrameDef` gets `notes` for developers: states, behaviour, token usage, API and acceptance criteria, and how to build it on each target in `studio.json` (React / Next.js elements, React Native components, Flutter widgets, SwiftUI views); skip targets the project does not ship on.
4. Each screen is one component whose props set its state; `<Screen>.md` is its spec (purpose, states, fields and validation, actions, API, acceptance criteria, an Implementation section per target). Keep it current with the code.
5. Mobile screens render at 390px wide and set `platform: 'mobile'` on the file.
6. After changes: `design-studio typecheck`; for visual checks use the MCP `screenshot_frame` tool while `design-studio dev` runs. When the feature is done: `design-studio check`.
7. Never show the user a new or visibly changed screen before its design review (below).

## Design review (before the user sees a screen)
The checks say that a design works, not that it is good. Do this for every new screen or concept, and for every change someone can see; skip it for changes to notes or wording only.
1. **Look.** `screenshot_frame` of the default state, the fullest state and an error or empty one. Judge the pictures, not the code.
2. **Ask, and answer honestly:**
   - Is it clear at a glance what this screen is for, and is its main action the first thing the eye finds?
   - Could it be any other product's screen if the logo were gone? Log-in, sign-up, welcome, confirmation and empty screens most often are: give them something of this brand (a picture, its colour, its shapes), not a form on a blank page.
   - Is an area empty for no reason, or crowded?
   - Is the control right for the job? Do the main task once in the prototype and count taps. Long lists to scroll, a sheet that opens from a sheet, or typing what could be picked mean the control needs another design, not another style.
   - Do the longest real texts fit, do edges line up, is the spacing even, are touch targets at least 44px on mobile?
3. **Use a design skill if you have one** (for example `design-taste-frontend`): for this review, and before the first version of a log-in or welcome page or an unusual control (time, calendar, map, range). The PRD, the tokens and the shared components win over its advice.
4. **Fix what you found and take the screenshots again.** Then show the user, and say in a line or two what the review changed and what you are still not sure about.

## Developers building from the deployed design
`design-studio deploy` publishes the design with an index for agents (`/spec/`: frames, flows, components, tokens, token files). Developers connect their agent with `design-studio mcp --url <deployed site>` and `STUDIO_PASSWORD`; see the studio's `docs/mcp-setup.md`. Keep specs complete: that is what their agent reads.

## Developer stack
`design/studio.json` `"stack"` names the framework and the library for each job per target, with versions (pinned at `init`; `design-studio stack --refresh` looks up newer releases). Implementation notes name only these libraries at these versions. **Do not research or pick other libraries.** If a screen needs one that is not in the stack (audio, sign-in, maps…), ask the user which to use. They add it to `"stack"` by name (`"audio": "expo-audio"`), and `design-studio stack --refresh` adds the version.

## Writing specs (BA and design)
Each screen's spec is `<Screen>.md` beside its component; its frames show it as `notes` (`import notes from './<Screen>.md?raw'`). Use the studio's MCP tools instead of searching for files:
- `get_spec_target` (frame link or id): which spec file the frame uses, the frames that share it, its text, and what is missing.
- `update_spec`: write one section (`## Acceptance criteria`, `## API (expected)`, `## Implementation`, …); the rest of the file stays. It creates the file when needed.
- `set_spec_source`: after writing a spec from a PRD, record that PRD and every section of it the screen is built from: the spec goes stale when one of them changes. The tool adds the PRD's current version and content hashes to the spec's `## Source`. For several specs, make one call with `records`. Never type that section by hand, and never call the tool before the spec matches the PRD.
- `check_specs`: everything missing across the design, and specs whose PRD changed since they were written. Run it after writing specs and before `design-studio deploy`.
A complete spec has the sections in `design/studio.json` `"spec"` (default: API and Acceptance criteria required; Layout and Behaviour recommended) and one implementation note per target. Write only what the PRD says; put guesses under "Open points".

**When a PRD changes:** run `design-studio drift --prd <path>`. For each stale spec, read the changed sections it names, update the spec and its screens, then call `set_spec_source` again (one call with `records`; without `sections` it keeps the recorded ones). Specs listed under "not the sections these specs use" are current: check once that no new rule belongs on their screens, then record them again. A field, state, rule or text the design needs and the PRD lacks goes to the PRD first.


<!-- /design-studio -->
