# Test Directory Structure

This directory holds test files organized by type:

## Unit Tests (`unit/`)
- `db/surveys.test.ts` — SurveyRepo CRUD operations
- `db/questions.test.ts` — QuestionRepo CRUD operations
- `hooks/useAutoSave.test.ts` — Auto-save debounce behavior
- `schemas/question.schema.test.ts` — Zod schema validation

## E2E Tests (`e2e/`)
- `survey-lifecycle.spec.ts` — Full lifecycle: create → edit → publish → fill → delete
- `celebration.spec.ts` — Confetti animation on submit

> Note: Tests are marked as optional per tasks.md ("本项目不强制 TDD").
> Run with: `pnpm vitest run` or `npx playwright test`
