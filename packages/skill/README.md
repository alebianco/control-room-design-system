# @alebianco/cr-skill

One-command install of the [Control Room design system](https://github.com/alebianco/control-room-design-system)
as an **agent skill** — plus the Claude Code **plugin** bundle. Both carry the same
skill content (SKILL.md, the reference docs, and the machine-readable token /
catalog artifacts). The packages are not on a registry, so the installer and the
MCP server run from a clone.

## Claude Code — plugin (recommended)

```
/plugin marketplace add alebianco/control-room-design-system
/plugin install control-room-design-system@control-room
```

Installs the skill. Its MCP entry needs the published `@alebianco/cr-mcp`, so add
the server from a clone as shown below.

## Any project — installer from a clone

```bash
node /path/to/control-room-design-system/packages/skill/bin/install.mjs              # → ./.claude/skills/control-room-design-system (this project)
node /path/to/control-room-design-system/packages/skill/bin/install.mjs --global     # → ~/.claude/skills/control-room-design-system (all projects)
node /path/to/control-room-design-system/packages/skill/bin/install.mjs --provider=cursor    # or opencode
node /path/to/control-room-design-system/packages/skill/bin/install.mjs --dir=path/to/skills
```

Then run `pnpm install` in the clone and add the MCP server to your agent config for live component/token lookup:

```jsonc
{ "mcpServers": { "control-room": { "command": "node", "args": ["/path/to/control-room-design-system/packages/mcp/server.mjs"] } } }
```

## Repo contributors

Working inside the monorepo, `npm run skills:sync` installs the skill into the
repo's own `.claude` / `.cursor` / `.opencode` for local development. The bundle
this package ships is generated from the same `skills/manifest.json` and
drift-gated (`npm run verify -w @alebianco/cr-skill`).
