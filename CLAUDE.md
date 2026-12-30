# Wineo

See README.md for what the app is, how to run it, and the rules the recommendations must keep.

```bash
npm install
npm test
npm run typecheck
npm run build
```

## Issues: Beads

Issues are tracked with [Beads](https://github.com/gastownhall/beads) (`bd`). The committed copy is `.beads/issues.jsonl`. The Dolt database behind it is git-ignored, so a fresh checkout needs:

```bash
npm i -g @beads/bd
bd init --non-interactive -p wineo --from-jsonl --skip-agents --skip-hooks
```

Keep both skip flags. Without them, `bd init` adds Cursor, Codex and Claude setup files and git hooks, and commits them itself.

Then `bd ready` lists open work and `bd show <id>` shows one issue. Auto-export is on: after changing issues, check `.beads/issues.jsonl` is updated and commit it with the related work.

Don't push Beads data with `bd dolt push`. Beads would sync to `refs/dolt/data` on the public GitHub repo.
