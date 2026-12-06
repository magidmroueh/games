# Content

Language-dependent content (words, sentences, rhymes, situations) and real-world facts live here, apart from game logic.

- `src/content/<topic>.types.ts` holds the TypeScript types for one topic's content.
- `src/content/en/<topic>.ts` holds the English data for that topic. Every real-world fact carries a source comment.
- `src/content/en/index.ts` gathers the English topics. `src/content/index.ts` picks the active locale.

Games import from `~/content` only, never from a locale folder. To add German later, copy `en/` to `de/`, translate it, and switch the locale in `src/content/index.ts`. No game code changes.
