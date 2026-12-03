# Question bank — changes vs. PRD §7 (verified 2026-12-03)

Every statement and link was checked against the official Claude Code docs. The docs moved from
`docs.claude.com/en/docs/claude-code/` to **`https://code.claude.com/docs/en/`**, which is now the base for every `docUrl`.

No true/false answer had to change.

## Links that changed beyond the domain move

| Old                    | New                                | Why                                                                          |
| ---------------------- | ---------------------------------- | ---------------------------------------------------------------------------- |
| `iam`                  | `permissions` / `permission-modes` | `iam` now redirects to the authentication page                               |
| `slash-commands`       | `commands` / `skills`              | Redirects to skills; built-in commands live on `commands`                    |
| `plugins`              | `plugins/overview`                 | Page moved                                                                   |
| `sdk`                  | `agent-sdk/overview`               | Page moved (Agent SDK)                                                       |
| B03 `overview`         | `claude-code-on-the-web`           | More specific page                                                           |
| B04 `overview`         | `model-config`                     | Overview does not cover models                                               |
| B09 `overview`         | `settings-reference#language`      | `language` setting                                                           |
| B15 `settings`         | `tools-reference`                  | Settings no longer lists WebFetch or WebSearch                               |
| A07, A20 `hooks`       | `hooks-guide`                      | Determinism and the auto-format example are in the guide                     |
| A15 `security`         | `memory`                           | The memory page explains that CLAUDE.md is versioned and loaded into context |
| A18 `common-workflows` | `worktrees`                        | Dedicated page                                                               |

## Content changes

- **B05**: added the Ultra plan and "Claude Console". The explanation now names the current cloud providers and says the free plan does not include Claude Code.
- **B07**: the statement now names **Manual** mode. Recent versions may start in _auto_ mode, where a classifier approves actions, so the old statement was no longer accurate.
- **B13**: the explanation now mentions permission modes, the classifier in auto mode and the sandbox.
- **B16**: the explanation now says that typing `/` opens the command menu, including skills.
- **I02**: the explanation now points to `/rewind` for undoing file changes.
- **I08**: Claude can now respond automatically to the output of a `!` command.
- **I16**: custom commands were merged into skills (`.claude/skills/<name>/SKILL.md`); `.claude/commands/` still works.
- **I20**: acceptEdits also auto-approves basic file commands (mkdir, mv, cp…) in the working directory.
- **A02**: SSE is deprecated in favor of HTTP.
- **A11**: frontmatter fields are optional. The statement no longer says that "name and description are required".
- **A16**: the flag maps to `bypassPermissions` and turns off almost all prompts, not all of them. Recommended only in isolated containers or VMs.
- Several explanations that had a single sentence were expanded to meet the 2–4 sentence rule.
