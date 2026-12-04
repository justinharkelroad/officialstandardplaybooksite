# Install the Standard Agency Intelligence Skills

This is a one-time, project-local installation. The five skills use a Python analyzer that runs on this computer. Use redacted samples during setup and check your account's data controls before sharing reports or output with an AI chat.

## Instruction to send in Codex or Cowork

> In this `MY BIZ BRAIN` project, use the available Python 3 interpreter to run `install-standard-skills.py` for this platform. If `SKILLS-INSTALLED.md` already exists, add `--verify`. Report the result for all five skills. If Python is unavailable or verification fails, show me the error and stop. Preserve existing skills and source reports. Leave `READY.txt` for the separate pre-work readiness step.

The installer detects Codex or Claude from the platform-specific starter file. If it needs an explicit platform, use:

- Codex: `python3 install-standard-skills.py --platform codex`
- Claude/Cowork: `python3 install-standard-skills.py --platform claude`

On Windows, use `py -3` in place of `python3` if that is how Python is installed.

If you already have a `5/5 skills passed` receipt, append `--verify` to check the installed files and receipt in place. In Codex, start a fresh chat with `MY BIZ BRAIN` open and confirm that typing `$agency-` shows the five Standard report skills. The pre-work page has a separate readiness step that creates `READY.txt`.

Only use `--replace` when you intend to update an existing installation. Replacement saves the prior Standard skill folders and receipt in a timestamped `.standard-skill-backups` folder before installing the new copies.

## Safety boundary

- Source exports stay outside `MY BIZ BRAIN`; point a skill at them when needed.
- Nothing sends to staff, clients, or prospects without the agency owner's sign-off.
- Never treat a commission exception as proof of underpayment without the governing carrier schedule.
- Never confirm coverage, quote a rate, bind a policy, or change pricing, commission, or compensation.
