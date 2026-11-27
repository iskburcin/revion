# ADR-0006 — Lobby with three audience doors

- Status: provisional — awaiting client answer to question 0.1 in `docs/questions/01-client-questions.md`

## Context
The client described two segmentations: by audience (homeowners / contractors & architects / studio & industrial) and by problem area (living spaces / building mechanical systems / industrial). "Building mechanical" (lifts, booster pumps, boilers) has no natural home in the audience model.

## Decision (until the client answers)
- Implement the **audience model** from the client's "lobby" message: `homeowners`, `projects`, `engineering`.
- Building-mechanical problems are reachable from two doors: homeowners (source "Asansör / hidrofor") and engineering (facility "Bina mekanik dairesi").
- A small "Emin değilim" link under the doors leads to the noise-type guide.
- Doors, their copy and their forms are **data** (`apps/web/src/content`), so switching to 4 doors or a two-level model is a content change, not a code change.

## Consequences
+ Matches the client's preferred UX; low cost to change later.
