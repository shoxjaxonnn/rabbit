# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript (frontend), Express.js (backend), PostgreSQL. AI: Claude API (`claude-opus-5-5`); speech-to-text: VoiceLab (Aisha) API. Runs locally on one presenter laptop for the demo (localhost, no deploy).

## Users

- **Dean's office staff (primary).** Desk/laptop. Watches the whole faculty: who has a gap between their official HEMIS grade and their real knowledge, who is slipping. Assigns diagnostics, builds individual plans for struggling students, reviews teacher grading styles.
- **Teachers (primary).** Desk/laptop. Same job scoped to their own subjects and groups; uploads syllabi and confirms topic graphs.
- **Students (secondary).** **Mobile-first.** Take assigned diagnostic interviews, optionally take practice interviews, read their own results and the plan staff sent them.

## Product Purpose

Working name: **Tasdiq**. Find the hidden gap between a student's official grades and what they actually know, then verify it. The system continuously computes a score and gap signals from HEMIS grades, attendance and assignments; staff assign an AI diagnostic interview where the AI asks text questions per topic and the student answers by voice. The result is **"Tasdiqlangan o'zlashtirish"** (verified mastery): per-topic mastery, theory and practice separately, root gaps, an explanation of why it differs from the HEMIS grade, and an individual plan. Success: a capable student who is falling behind is noticed early and gets a concrete plan.

## Positioning

Other tools analyze the numbers; Tasdiq **verifies the knowledge** with a spoken, adaptive interview (drops to prerequisite topics to find the root gap), and every verdict is backed by quotes from the student's own answer. It also normalizes grades for each teacher's grading style (strict / balanced / lenient).

## Operating Context

- Hackathon MVP for Qo'qon universiteti Andijon filiali; judges are university leadership and teachers.
- Real HEMIS API is out of scope; a mock adapter reads seeded data.
- Official diagnostics are only assigned by staff; student practice interviews are private and never affect the official score.
- Staff AI assistant accepts voice or typed prompts and builds plans only from syllabus topics.

## Capabilities and Constraints

- Terminology: always "Tasdiqlangan o'zlashtirish", never "haqqoniy ball". The system complements teacher grades; it never declares them false.
- Teacher grading-style profiles are visible to the dean's office only, framed as "baholash uslubi", never as blame.
- AI does not speak (no TTS); questions are text, answers are voice with a text fallback.
- UI language: Uzbek (Latin).
- Full design spec: `docs/superpowers/specs/2026-12-16-yashirin-bilim-tafovuti-design.md`.

## Brand Commitments

None binding. "Tasdiq" is a working name.

## Evidence on Hand

All student, grade and teacher data is synthetic seed data for the demo. No real users, testimonials, or metrics exist; do not fabricate any.

## Product Principles

1. Show the reason next to every number: each signal, score and verdict carries a plain-language "why".
2. Complement, never accuse: teachers and students are treated with respect in every word.
3. One smooth story over many screens: the staff flow from signal to diagnostic to plan must be seamless.
4. Never stall in front of a person: every AI or voice step has a visible state and a fallback.
