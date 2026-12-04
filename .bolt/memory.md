# Project memory

## Product intent & audience

- TOEIC vocabulary learning app for Korean TOEIC learners; title "TOEIC Voca 750-900 Daily 20".
- Learn 20 new words per day with Korean meanings, collocations, and business-context examples.
- Word bank merges all batch JSON files (batch00, 05–12) into a single 1,600-word corpus, learned sequentially by ID.
- Quiz and wrong-answer review features planned.

## Brand personality & voice

- Korean-language UI; English example sentences with Korean translations.
- Educational, practical, encouraging tone; focused on daily learning habits (streak, daily progression).
- Home header title uses a large display size (~1.5× original).
- Home daily word list favors large, easily readable English word text.

## Visual design & UX direction

- Bottom tab bar: Home, Cards, Quiz, Review (Quiz/Review show "준비 중" placeholders).
- **Home**: today's date (Asia/Seoul), streak with fire icon, large app title, progress bar, today's 20-word list; tapping a word expands meaning/collocations/example; studied words show strikethrough; gear icon opens settings sheet with reset confirmation.
- Home list English words render at 22px (reduced from earlier 30px per user preference); part-of-speech display and list spacing adjusted to suit the larger word text.
- **Cards**: swipeable flashcards at 90% width; tap to flip; pronunciation button; star/pin; bottom [몰라요][알아요] buttons mirror swipe gestures; "몰라요" auto-saves to wrong-answer notebook.

## Decisions, constraints & rationale

- All user data in localStorage only (no backend); storage layer has version management for migrations.
- **Daily word selection is globally date-based (not per-user/session-based)** so all users on the same date see identical words:
  - Anchor date `2026-12-04` (KST) with `startId = 21 + dayIndex*20`, 20 words per day.
  - All batch files (batch00, 05–12, 1,600 words total) are loaded and treated as one ID-ordered word bank; batch00 (440 words) ends → batch05 begins automatically. Full cycle ≈ 80 days, then wraps around.
  - Full-cycle wrap is the only wrap case; within a cycle, IDs map directly (batch boundary is transparent).
  - Date computed in `Asia/Seoul` (UTC+9) to keep dayIndex consistent across device timezones.
- Dropping new batch files (e.g. batch13.json) into the folder auto-extends the sequence after batch12.
- Existing per-user learning state (studied checks, streak, wrong-answer records, pins) kept in localStorage and preserved across date changes; date change auto-refreshes Home.
- Streak logic tied to date changes, not session count; ID-to-word lookup map for efficient card/quiz operations; word count not hardcoded.
- Changes verified with type check and build before completion.

## Open questions & assumptions

- Quiz tab content/interaction model undefined (blank-sentence format with distractors exists in word data).
- Review tab (오답 노트) UI not yet built.
- Pronunciation assumed to use browser Web Speech API (unconfirmed).
- Whether the current 1,600-word corpus is final; new batches may be added later.
- No spaced-repetition yet; daily progression is sequential by word ID with wrap-around after batch12.