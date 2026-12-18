# Project Hercules — Instructions for Codex and Other Coding Agents

**Before doing anything else, read [CLAUDE.md](CLAUDE.md) in full and follow it.** It holds the rules and the routine for this project. They apply to every coding agent, not only Claude. It's the only copy: change a rule there, not here.

When working in `web/`, follow [web/AGENTS.md](web/AGENTS.md) too.

## The rules that matter most

These are in `CLAUDE.md`, and are repeated here because breaking one is hard to undo:

- **Commit and push only when the owner asks.** Each approval covers one commit.
- **Never read, print or commit** `web/.env.local`, or any connection string, key or password.
- **This repository is public.** Nothing committed may contain personal details or email addresses, other than the placeholders `demo@example.com` and `you@gmail.com`.
- **Commit with the Git name and email already set on this machine.** Never set or override them, and never use a placeholder or made-up address as the commit's author: GitHub credits the commit to whoever's account has that address. The rule above against email addresses covers files and commit messages, not the author details Git adds to each commit: the owner has chosen to keep their own address there. Run the check in `CLAUDE.md` (Ground rules, Commit identity) before pushing.
- **Don't change the live database or any other service** without the owner's go-ahead.
- **Test only on the demo account,** never the owner's.
- **Discuss first, then documents, then code,** with a worklog entry for each change.

## Working alongside another agent

The owner uses Claude Code and Codex on the same folder.

- Run `git status -sb` before editing and again before committing, and read a file again before changing it.
- Treat any change you didn't make as the owner's or the other agent's. Don't undo it, overwrite it or include it in a commit without asking.
- Stage files by name, never everything at once.
- Stop only the servers and programs you started.

## Where CLAUDE.md mentions Claude

- "Claude" as the one doing the work means you. Claude Haiku is the language model the app uses, so leave those mentions as they are.
- If you don't have a tool it mentions, such as the browser pane, use your nearest equivalent, or tell the owner what you couldn't check.
- Credit yourself, not Claude, in a `Co-Authored-By` line at the end of the commit message, using only your tool's official address (leave the line out if you don't know it). The commit's author stays as this machine's Git setting.
