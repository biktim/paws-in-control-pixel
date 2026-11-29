# Security

Paws in Control is built to run **only on your own computer**. This page says what that means, what the limits are, and how to report a problem.

## What the office does

- The local server listens on `127.0.0.1` only and needs a per-session key.
- The page makes **no external requests** (checked on every release in a headless browser: 0 requests outside `127.0.0.1`).
- A gate hook (`plugin/office/kapi.mjs`) checks every tool call before it runs. See [EXAMPLES.md](EXAMPLES.md) for ten real cases.
- Actions that change or delete something need the owner's double approval (two addition questions typed in the browser).
- The audit log is hash-chained; `node plugin/office/denetim.mjs dogrula <file>` verifies it.

## Limits you should know

- The office restricts what **agents inside Claude Code** can do. It is not a sandbox for your operating system, and it does not protect against software running outside Claude Code.
- Claude Code itself talks to Anthropic's API to work. The office adds no other traffic; `KURULUM.md` shows how to turn off Claude Code's optional telemetry.
- The trap files are bait with fake contents. They detect curiosity; they are not encryption.
- The vault password cannot be recovered. If you forget it, the sealed records stay sealed.
- The Blender script was verified in a simulated Blender API, not yet in every real Blender version.

## Before you publish your own copy

Never commit your working office folder. The repository's `.gitignore` already excludes logs, vault files, drafts and `.env`, but check `git status` before your first push. The template in `ofis-sablonu/` contains no personal data.

## Reporting a problem

Open an issue describing what happened and how to reproduce it. If it would expose someone's data, leave out the details and say so in the issue; a private channel will be arranged.
