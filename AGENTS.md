# FindKids Chore Mobile — Agent Guide

## Repository scope

This repository is the Expo/React Native client for Parent and Kid roles. It is not a Turborepo and does not currently contain a Next.js app.

Core stack: Expo 57, React Native 0.86, Expo Router, TypeScript strict mode, NativeWind 4, Zustand, TanStack Query, Orval, Axios, Socket.IO, LiveKit and Expo Notifications.

For implementation work, use `.agents/skills/findkids-mobile-development/SKILL.md`.

## Source of truth

- Runtime code and installed package versions take precedence over old planning documents.
- REST contracts are generated under `src/api/`; do not hand-edit generated Orval files.
- Backend contract changes belong in `E:/FC/FINDKIDS_CHORE-BE` first, followed by Swagger/Orval regeneration.
- Documentation explains intent but may lag behind code; update it when behavior materially changes.
- Do not reintroduce the removed level system, Family Feed/Locket or Parent Threads.

## Working rules

- Preserve unrelated user changes in the dirty worktree.
- Do not create branches, commit, push, rewrite history or modify `task.md` unless requested.
- Prefer focused changes and avoid unrelated refactors.
- Never expose `.env`, JWTs, OAuth tokens, LiveKit tokens, push tokens or Firebase server credentials.
- Do not edit `google-services.json` unless the task explicitly concerns Firebase configuration.
- Use `apply_patch` for manual file edits.

## Architecture boundaries

- Expo Router screens live in `app/`; reusable UI belongs in `src/components/`.
- Server state uses TanStack Query/Orval. Zustand is for intentional client state, not a duplicate API cache.
- Keep native/device operations in focused hooks or services when practical.
- Treat Socket.IO, push and deep links as duplicate delivery channels; dedupe by stable identifiers.
- Call cleanup must be idempotent across back navigation, unmount, reconnect and remote hangup.
- Never store PINs or provider credentials in AsyncStorage/Zustand.

## UI expectations

- Preserve the existing distinct Parent and Kid design languages.
- Respect safe areas, Android back behavior, keyboard avoidance, 44–48dp touch targets and accessibility labels.
- Include loading, empty, error, retry and offline/reconnect states for network-backed screens.
- Prefer existing shared components and design tokens before adding abstractions.

## Verification

```powershell
npx tsc --noEmit
npm run lint
```

For notifications, LiveKit, camera, microphone, native configuration or deep links, document the required development-build/device test. Do not claim device verification unless it actually ran.

## Documentation map

- Architecture: `docs/architecture/`
- Feature design: `docs/03-Thiet_Ke_Tinh_Nang/`
- Deep dives: `docs/04-Bao_Cao_Chuyen_Sau/`
- Release plans: `docs/plans/`
- Model usage: `docs/CODEX_MODEL_USAGE_GUIDE.md`
