# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm install          # install dependencies
pnpm setup            # prisma db push + seed (first-time setup)
pnpm dev              # dev server on http://localhost:8092
pnpm build            # production build
pnpm lint             # ESLint

pnpm db:push          # sync schema to SQLite without seeding
pnpm db:seed          # seed initial word/achievement data
pnpm db:studio        # Prisma Studio GUI
pnpm db:generate      # regenerate Prisma client after schema changes
                      # NOTE: dev server must be stopped first (DLL lock on Windows)
```

No test suite exists in this project.

## Environment

Copy `.env` to `.env.local` and set:

```
DATABASE_URL="file:./prisma/cardify.db"
NEXTAUTH_SECRET="<random string>"
NEXTAUTH_URL="http://localhost:8092"

# WebAuthn / Passkey
WEBAUTHN_RP_ID="localhost"
WEBAUTHN_RP_NAME="Cardify"
WEBAUTHN_ORIGIN="http://localhost:8092"
```

For production, set `WEBAUTHN_RP_ID` to the domain (e.g. `cardify.app`), `WEBAUTHN_ORIGIN` to `https://cardify.app`.

## Architecture

### Stack
Next.js 15 App Router · TypeScript · Tailwind CSS v4 · Prisma (SQLite) · NextAuth v5 (JWT, Credentials only) · Zustand · Framer Motion · shadcn/ui + Radix UI · @simplewebauthn/server + @simplewebauthn/browser (v13)

### Route Groups
- `app/(auth)/` — public login/register pages (passkey-only, no password fields)
- `app/(dashboard)/` — all authenticated pages; `layout.tsx` server-side redirects to `/login` if no session
- `app/api/` — REST API routes; every handler calls `auth()` and checks `session.user.id`

### Key Lib Files
| File | Purpose |
|---|---|
| `lib/auth.ts` | NextAuth config — two Credentials providers: `credentials` (legacy bcrypt) and `passkey-code` (WebAuthn) |
| `lib/db.ts` | Singleton Prisma client |
| `lib/passkey.ts` | WebAuthn helpers — `createRegistrationOptions`, `verifyRegistration`, `createAuthenticationOptions`, `verifyAuthentication` |
| `lib/passkey-codes.ts` | In-memory one-time code store (60s TTL) — bridges WebAuthn verify → NextAuth signIn |
| `lib/srs.ts` | SM-2 algorithm — `calculateNextReview()` and `getXP()` |
| `lib/achievements.ts` | `checkAndGrantAchievements(ctx)` — called after every session completion |
| `lib/tts.ts` | Web Speech API wrapper — picks best voice (Google > Microsoft Neural > any ja-JP), `speak()` / `cancel()` |
| `lib/jlpt-words.ts` | JLPT N5–N1 vocabulary data + `getWordsByLevel()` |
| `lib/jlpt-dialogues.ts` | JLPT N5–N4 dialogue scripts with lines, readings, translations, vocabulary lists |

### Passkey / WebAuthn Flow

**Registration:**
1. Client → `POST /api/auth/passkey/register-options` (email, name) → WebAuthn options + challenge stored in `WebAuthnChallenge`
2. Browser calls `startRegistration()` → device creates public/private key pair
3. Client → `POST /api/auth/passkey/register-verify` → server verifies, creates `User` + `Passkey` (stores public key as base64url), returns one-time `code`
4. Client calls `signIn("passkey-code", { code })` → NextAuth JWT session

**Login:**
1. Client → `POST /api/auth/passkey/login-options` (email) → WebAuthn options
2. Browser calls `startAuthentication()` → device signs challenge with private key
3. Client → `POST /api/auth/passkey/login-verify` → server verifies signature + updates counter, returns one-time `code`
4. Client calls `signIn("passkey-code", { code })` → NextAuth JWT session

The `credentials` provider is kept in `lib/auth.ts` for backward compatibility with any accounts that have a `passwordHash`.

### JLPT Features
- **每日單字** (`/daily-word`) — 3 words/day seeded deterministically by `userId + date`, tracked in `DailyWordSession`
- **單字闖關** (`/level-challenge`) — 10 questions (multiple-choice, fill-blank, listening) using hiragana prompts; 90% pass rate upgrades `user.jlptLevel`
- **對話挑戰** (`/dialogue`) — dialogue scripts filtered by `user.jlptLevel`, speed control (0.6×/0.88×/1.15×)
- **認證前哨** (`/jlpt-mock`) — N5 mock exam: 5 vocab + 5 grammar + 3 reading questions, section tabs, score review

### Study Session Flow
1. Client calls `GET /api/study/session` to fetch due + new cards (max 20 due, 10 new/day).
2. Client calls `POST /api/study/session` to create a `StudySession` record.
3. After each card: `POST /api/study/review` updates `SRSRecord` via SM-2.
4. Session end: `POST /api/study/session/[id]/complete` — updates streak/XP, calls `checkAndGrantAchievements`, returns unlocked achievement slugs for toast notifications.

### Data Model Highlights
- `UserVocabulary` supports both system words (via `wordId` FK to `Word`) and fully custom entries (`customTerm` / `customDef`).
- `SRSRecord` is 1:1 with `UserVocabulary`; holds SM-2 state (`easeFactor`, `interval`, `repetitions`, `dueDate`).
- `StreakData` is 1:1 with `User`; tracks `totalXP`, `level`, `currentStreak`, `longestStreak`.
- `Passkey` stores one row per device credential; `publicKey` is COSE-encoded bytes stored as base64url string (SQLite has no Bytes type).
- `WebAuthnChallenge` is a short-lived (5 min) table keyed by email; cleaned up on each options request and after verify.
- Achievements are seeded into the `Achievement` table; `UserAchievement` records unlocks with `seen` flag for notification state. Chinese display names are hardcoded in `app/(dashboard)/achievements/page.tsx` as `ACHIEVEMENT_DISPLAY` map (DB content used as fallback only).

### Study Modes
Six modes under `app/(dashboard)/study/`: `flashcard`, `quiz`, `typing`, `matching`, `listening`, `fill-blank`. All share the same session/review API; the matching mode additionally passes `matchingTimeSeconds` to the complete endpoint for the Lightning Match achievement.

### Gamification
- XP per card: AGAIN=0, HARD=2, GOOD=5, EASY=8 (+2 streak bonus at 7+ days)
- Level formula: `Math.floor(Math.sqrt(totalXP / 100)) + 1`
- 45 achievements across 6 categories (STREAK, VOCABULARY, STUDY_SESSIONS, ACCURACY, GAMES, SPECIAL)
