---
version: 1
slug: "client-src-app-tsx"
primary_target: "client/src/App.tsx"
related_targets: []
---

# Surface brief: Tasdiq web app (staff dashboard + student mobile views)

Scope: whole app shell and all prototype screens (client/). Visitor mode: **Operate**.
Audience: dean's office staff and teachers on laptops (primary); students on phones (secondary, mobile-first).
Job: spot students with a grade/knowledge gap, assign AI voice diagnostics, read verified results, build individual plans with the AI assistant, review teacher grading styles.
Constraints: Uzbek (Latin) UI; all data synthetic; hackathon demo on one laptop; first a clickable prototype with mock data for team discussion.
Craft bar (user-named): Linear, Stripe Dashboard, Vercel Dashboard.
Unresolved: final product name ("Tasdiq" is a working name).

## Direction contract

THESIS: The category standard, played straight at full craft: a calm, conventional admin dashboard whose only job is to put the right student in front of staff with the reason beside every number. Refuses ornament, themed metaphors, and decorative charts.

OWN-WORLD: White surfaces on a gray-50 ground, gray-900 ink, one blue accent (#2563EB) for primary actions and selection; semantic state colors only where they mean something (red gap/inflated, teal hidden potential, amber declining, green verified). Inter, tabular numerals, 13–14px dense tables, 1px hairline borders, 8px radii, no shadows beyond a hairline lift.

STORY: Staff see how many students need attention, understand why each one was flagged, assign a diagnostic in one click, and later read a verified result with evidence and a plan they can send. Students on a phone take the interview by voice and see their own progress.

FIRST VIEWPORT: Left sidebar (logo, 6 nav items, user at bottom). Top bar: page title, global filters (Guruh, Fan, Semestr), search. Row of 4 KPI cards. Below: wide table "Tafovutli talabalar" (type pill, HEMIS, computed, delta, reason text, primary "Diagnostika" button) taking ~65% width; right column: 2x2 gap scatter. Primary action = the row's "Diagnostika" button.

FORM: canon (category standard) chosen by the user over the dealt hand; seed:232ae49ab84c1ac5. Signature interaction: every flagged number has an inline "why" reason; clicking a scatter dot or row opens the student profile with the AI assistant panel on the right.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
