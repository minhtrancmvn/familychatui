# Familychatui Design

Started with `design-studio init familychatui`. Everything here is code; the studio (`design-studio dev`) draws it on a canvas, with an inspector, developer notes, flow maps and clickable prototypes.

| | |
|---|---|
| `tokens.json` | The design tokens (source of truth). Edit it, then `design-studio tokens`; never edit `generated/`. The starter values are placeholders: replace them with the brand's. |
| `studio.json` | The project's title, the prefix of its token names (`--familychatui-color-…`, Flutter and Swift `<Prefix>Colors`), its Cloudflare Pages project and `targets`: the platforms developers build it in (`react`, `nextjs`, `react-native`, `flutter`, `swift`, `email`, `hono`). Targets pick the inspector's copy formats and what the developer notes cover. Optional `icon`: the project's logo (`"icon": "assets/logo.svg"`, square) in the browser tab and the sidebar, instead of the studio's. |
| `master/` | `ds.ts` (token helpers), the Foundations pages drawn from the tokens, the prototype player's toast and dialog. |
| `screens/` | Screens as components, their canvas frames (`frames.tsx`) and developer notes (`*.md`). |
| `flows.ts` | Prototype flows over the frames. |
| `prototypes/` | Interactive prototypes over the same screens. |
| `assets/` | Images. |
| `concepts/` | Concept pages: clickable pages to agree layout and style before the design screens. Listed in `concepts/index.ts`; open at `/concept/<id>`. |
| `project.ts` | The project: its files (master, one per app / platform / role) and what they contain. |

The rules for generating designs are in the workspace's `AGENTS.md`. Delete the example screens (`screens/Example.*`) when the first real screen is in.

## Sample prompts

Replace the <…> parts. Give a copied frame link (right-click a frame > Copy link) wherever a screen is meant.

**Set up the brand**
> Put our brand into design/tokens.json: primary <#hex>, secondary <#hex>, font <family>, radius 8 and 16, our neutral greys. Run design-studio tokens and check the Foundations pages.

**Create a concept** (a real, clickable page to agree layout and style first)
> Create a concept for <feature, e.g. "booking a delivery"> from <path to the PRD or section>. Two pages: the form and a confirmation. Use only the tokens; make the micro-interactions real.

**Change the concept**
> In the <feature> concept: rounder fields, move <control> into <field>, denser cards.

**Confirm a concept and create the design**
> The <feature> concept is confirmed. Create the design screens from it: one frame per state (default, filled, errors, loading, empty), the notes, the fake data and the prototype flow.

**Create a design from the PRD**
> Read <PRD path> and design the <module>: every screen with its states, notes for developers, and one flow through the main journey.

**Create a page**
> Add a page "<Settings>" to the App file: <what is on it>. Draw it as frames (default and empty), with notes and a hotspot from Home.

**Create a subpage**
> Add a subpage "<Change password>" to <Settings> (`<link>`): opened from its "<Change password>" row, with back. Fields: <…>. Validation: <…>. Add it to the flow and give it a spec.

**Add a state**
> `<link>` Add the "<no results>" state: <what shows> and a "<Retry>" button.

**Review a design**
> Do the design review of AGENTS.md on `<link>`: look at its screenshots, say what is weak, fix it and show me before and after.

**Change a flow or prototype**
> In the <onboarding> flow, after <Verified> go to a new "<Bank details>" screen. Run design-studio check on it.

**Review and hand-off**
> Read the spec of `<link>` and list missing states and edge cases. Then list the API calls the screen needs, with request and response shapes.
