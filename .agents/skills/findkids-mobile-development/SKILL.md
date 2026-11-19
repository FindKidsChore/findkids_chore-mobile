---
name: findkids-mobile-development
description: Implement, debug, review, or verify features in the FindKids Chore Expo mobile app. Use for Expo Router screens, React Native UI, Orval/React Query integration, Zustand state, Socket.IO, LiveKit calls, notifications, deep links, authentication, chores, rewards, chat, and device behavior. Do not use for backend-only changes.
---

# FindKids Mobile Development

## Establish context

Read root `AGENTS.md`, then inspect the target screen, reusable components, API hook/service, store and nearest `context.md`. Treat code and installed versions as authoritative when older documents conflict.

Check `git status` before editing and preserve unrelated changes. Do not create a branch, modify `task.md`, commit or push unless requested.

## Choose the correct boundary

- Put routes/screens in `app/` and reusable UI in `src/components/`.
- Use generated Orval/TanStack Query hooks for server state; never hand-edit generated API files.
- Use Zustand for intentional client state such as auth or call lifecycle, not as a second server cache.
- Keep native/device operations in focused hooks or services when practical.
- Reuse current components, colors and typography from the surrounding Parent or Kid surface.

## Network and realtime behavior

- Provide loading, empty, error and retry states.
- Invalidate/refetch the narrowest query set after mutations or realtime events.
- Treat Socket.IO, push and deep links as potentially duplicated or reordered.
- Dedupe call state by stable session ID and make accept/reject/end cleanup idempotent.
- Restore authentication before resolving a cold-start deep link.
- Never log or persist JWTs, PINs, OAuth credentials, LiveKit tokens or push tokens.

## Native UX

- Respect safe areas, keyboard behavior, Android back gestures and 44–48dp touch targets.
- Add accessibility labels/roles to icon-only and call-control buttons.
- Handle denied/revoked camera, microphone, media and notification permissions.
- Native configuration changes require an Expo development build; do not claim Expo Go verification for LiveKit/FCM.

## Cross-repository contracts

For a changed endpoint, update the sibling backend first, verify Swagger, run `npm run generate:api`, then update Mobile callers. Do not invent client DTOs that contradict generated contracts.

## Verify

```powershell
npx tsc --noEmit
npm run lint
```

For UI changes, inspect the rendered screen when possible. For notifications, calls, camera, microphone or deep links, provide a device test matrix and distinguish planned tests from tests actually executed.

Update feature documentation only when architecture, public behavior or a non-obvious invariant changes.
