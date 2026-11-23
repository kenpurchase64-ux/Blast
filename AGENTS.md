# AGENTS.md

Guidance for AI coding agents working on this repository.

## Navigation

- Use Expo Router for all navigation. Don't replace it with another router.

## Privacy policy & user-data changes

- When a feature collects or shares user data, update the privacy policy, show me the change and tell me if my store privacy answers (like Google Play Data safety) must change too; after I approve it, run `npx expo export --platform web`, then `eas deploy --prod`.
