# Changesets

This folder holds **changesets** — small Markdown files describing changes and
the version bump they warrant.

## The flow

1. Made a user-facing change? Add a changeset:
   ```bash
   npm run changeset
   ```
   Pick the bump (**patch** = token tweak / fix, **minor** = new token/component/
   theme, **major** = renamed/removed token or a changed law), and write a
   one-line summary. Commit the generated `.changeset/*.md` with your PR.

2. Nothing consumes them automatically. The packages are not published, so the
   changesets wait here until somebody makes a release by hand with
   `changeset version`.

See https://github.com/changesets/changesets for the full docs.
