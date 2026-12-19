# Cloud coding handoff and Mac sync

## Start a work pass

Confirm the current task, authorized branch and base commit for `GenetheLionKing/jj-lowery-portfolio`. Read [the project instructions](../AGENTS.md) before editing. Use the current checkout and PR metadata to locate the work.

```sh
git remote get-url origin
git status -sb
git rev-parse HEAD
git worktree list
df -h .
```

Check that the remote, branch and commit match the assignment. Preserve local changes, ignored review output and other worktrees. Use an isolated checkout if needed. Keep local paths, credentials and raw environment output out of public reports.

## Tools and checks

Use Node 26.x and pnpm 10.30.3. Check available space before installing or building. The [local review guide](../README.md#local-review) covers setup and contact safeguards.

```sh
pnpm install --frozen-lockfile
pnpm check
git diff --check
```

The check builds against local fixtures, runs the HTTP suite on loopback and removes its own temporary build. It needs no CMS or mail credentials. For a browser review, [build and start the normal site separately](../README.md#local-preview). Use the [editorial review routes](../README.md#editorial-review-routes) only in the appropriate environment. For UI work, follow the [rendered verification requirements](../AGENTS.md#verification-and-handback) with browser tooling available on that machine.

When a feature branch push is authorized, record the branch and full SHA. Compare the remote branch tip and PR head with that commit. Match the Preview to the same revision and record any access limits.

JJ’s existing explicit authorization covering the change through release is sufficient without separate sign-off for each SHA. Read-only requests and backlog items grant no implementation or release authority. Keep CMS publication, settings changes and live mail separately authorized. Require independent review of the exact PR head and passing checks before a squash merge through the PR. Never push directly to `main`. Follow the [release instructions](../README.md#publication-and-evidence) to verify the resulting squash commit.

## Mandatory cloud-to-Mac synchronization

JJ requires **every future cloud work pass** to sync its resulting branch/commits back to his Mac and verify local readiness unless he explicitly overrides this requirement. A remote push alone is not a completed handback.

1. Confirm the Mac is connected. Inspect the canonical repository and intended review worktree using the commands above. Check whether the branch is already checked out before creating a worktree.
2. Preserve every local modification. Never reset, force-push, silently stash, overwrite work or merge an unapproved PR to satisfy synchronization. If local changes, conflicts or divergence prevent safe sync, report them and stop the sync.
3. Fetch the authorized branch into the canonical repository. Confirm the fetched tip matches the exact cloud SHA. Use a clean, isolated worktree on that same review branch. If it is behind, confirm its HEAD is an ancestor of the verified tip and fast-forward only with `git merge --ff-only` against that tip. Do not update `main` for a Preview pass.
4. Compare `git rev-parse HEAD` in the Mac review worktree with the full cloud SHA. Check `git status -sb`, run the relevant dependency and project checks, and verify the local preview and affected behavior. Report the branch, matching SHAs, local status, results, review locations and limitations to the operator.
5. If the Mac is offline, access is missing, the SHAs differ, checks fail or a safe fast-forward is impossible, report **local sync unfinished**. Leave the work intact and coordinate recovery with the operator before claiming completion.

## Repository and review checkpoint

**Historical context only.** The original publishing review used a draft PR, a separate Mac worktree, machine-specific browser drivers and a particular Preview dataset. Its branch, commit, machine paths and deployment details applied to that checkpoint only. Discover the current ones during [startup](#start-a-work-pass).

The [design review](publishing-design-review.md) records the original design reasoning and evidence. The [connection review](sanity-connection-review.md) documents the historical Sanity setup. Local browser tooling, raw measurements and screenshots outside Git may still be useful to their owners. Preserve them. They are unnecessary for the fixture checks.
