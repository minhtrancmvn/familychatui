# Explore models

**Code:** `src/app/(app)/models/page.tsx`. Design: `screens/Explore.tsx`. What each model is good at, and a way to start with it.

## Layout
Shell with the title in the header. One column, 896 at most, padding 24 / 16: two lines of introduction, search (44 tall), a row of filters (44 tall, 36 on desktop) that scrolls sideways on a phone, and cards in one column (two on desktop, 12 apart). A card: tile 44, name, where it runs, description, tags, **Start chat**.

## Behaviour
- Search looks in the name, the description and the provider. It works together with the filter.
- One filter at a time; **All** clears it. Only tags that some visible model has are listed.
- **Start chat** opens New chat with that model chosen.
- The family's default model is marked **Default**.
- Nothing found: "No models match."
- The admin sees a note when some models are hidden; it opens Settings.

## API (expected)
None of its own. The catalog is in the app (`src/lib/models.ts`); hidden models and the default come with `GET /api/session`.

## Acceptance criteria
1. A hidden model never shows, for the admin too.
2. Only the admin sees the note about hidden models.
3. Descriptions and tags follow the person's language.

## Implementation
**Next.js:** client page, already built. Filters are buttons with `aria-pressed`. The Globe tag mirrors 9router's `capabilities.search`.
