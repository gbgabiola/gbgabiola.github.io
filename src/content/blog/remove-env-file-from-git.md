---
title: "You Committed a .env File to Git. Now What?"
date: "2027-01-02"
summary: "Replace the exposed secrets, stop tracking the file without breaking anyone's setup, and decide whether rewriting history is worth it."
tags: ["git", "github"]
---

You run `git status`, check your last few commits, and there it is: `.env`, with your database password and API keys inside. Maybe you've already pushed it.

Deleting the file and committing again feels like the fix, but Git keeps every version you ever committed. Anyone who can read the repository can still open the old one.

What you should do depends on one question: has the commit left your computer? This guide helps you answer that, then covers both cases and how to stop it from happening again.

## Two Fixes That Don't Work

**Adding `.env` to `.gitignore`.** Ignore rules only apply to files Git isn't tracking yet. Once `.env` is committed, Git keeps recording its changes no matter what `.gitignore` says.

**Running `git update-index --assume-unchanged .env`.** I had this command in my own notes as the way to keep API keys off GitHub. It does make `git status` look clean, which is why it's so convincing. But the committed file stays in the repository, and everyone who clones it still gets your secrets. Git's documentation describes the flag as your promise not to change the file. It isn't a way to hide one. [git update-index documentation](https://git-scm.com/docs/git-update-index)

## Step 1: Find Out How Far It Went

Update your copy of the remote branches, then list every commit that touched an environment file, in any folder and on any branch:

```bash
git fetch --all
git log --all --full-history --oneline --name-only -- ':(glob)**/.env*'
```

Keep `--full-history`. Without it, Git can leave out a file that was added and removed on a branch you later merged, even though its contents are still in the history.

Take the oldest commit that contains real secrets and check whether a remote branch includes it. Replace `4645560` with your commit:

```bash
git branch -r --contains 4645560
```

- **It prints a branch, such as `origin/main`:** the commit was pushed. Go to Step 2.
- **It prints nothing:** no current remote branch has it. If you're sure you never pushed it, skip to Step 4.

This check can't see everything. If you pushed a tag, opened a pull request, or deleted a branch after pushing it, the commit may still be on the server. When you aren't sure, treat the secrets as exposed.

## Step 2: Replace the Secrets

Do this before you touch the Git history. A private repository isn't a reason to skip it, because everyone with access has a copy, and so might your build servers.

For each secret in the file:

1. Create a new value with the provider, or change the password.
2. Update it everywhere it's used: your `.env`, your hosting provider, your CI secrets, and your teammates' machines.
3. Confirm the application works with the new value.
4. Revoke the old value.
5. Check the provider's logs or billing page for activity you don't recognize.

If someone is already using the secret, revoke it first and accept the downtime.

Some values have side effects. Changing the secret that signs login sessions, for example, usually signs everyone out.

Once the old values stop working, nobody can use the copy in your history to get in. GitHub's own advice is that after revoking or rotating a secret, you generally don't need to rewrite history. [Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)

## Step 3: Stop Tracking the File

Warn your team before you push this change. When someone pulls it, Git deletes their `.env` if they never edited it. If they did edit it, Git refuses to pull until they deal with the file. Either way, they should copy it somewhere outside the repository first. The same applies to a server that deploys with `git pull`.

Add these lines to `.gitignore`:

```text
.env*
!.env.example
```

The first line ignores `.env`, `.env.local`, and similar files in every folder. The second keeps an example file that you do want to share.

Then remove the file from Git without deleting your own copy:

```bash
git rm --cached .env
git add .gitignore
git commit -m "chore: stop tracking .env"
```

`--cached` is the important part. Without it, Git tries to delete the file from your disk too. If you have more than one environment file, run `git rm --cached` for each one that holds secrets.

If your secrets were pushed, skip Step 4 and continue with Step 5.

## Step 4: If You Never Pushed It

This is the easy case. The secret never left your computer, so you can take the file out of your commits and have nothing to replace.

Add the same two lines to `.gitignore`, then pick the option that matches your situation.

### The File Is in Your Latest Commit

```bash
git rm --cached .env
git add .gitignore
git commit --amend --no-edit
```

This works only if the latest commit is also the one that added the file.

### The File Is in an Older Commit

Commit or stash any other work first. Then undo your unpushed commits while keeping their changes, and commit again without the file.

If you've pushed this branch before, go back to the last commit you pushed:

```bash
git reset --soft '@{upstream}'
```

If you've never pushed it, go back to where it left `main`:

```bash
git reset --soft "$(git merge-base HEAD origin/main)"
```

Then commit again:

```bash
git rm --cached .env
git add .gitignore
git commit -m "feat: describe your changes"
```

This combines your unpushed commits into one. To keep them separate, use `git rebase -i` and edit the commit that added the file.

Run the `git log` command from Step 1 again before you push. The file should no longer appear. You can then go straight to Step 6.

## Step 5: Decide Whether to Rewrite History

If you replaced every secret, you can stop here. Rewriting shared history has real costs:

- The commit that added the file and every commit after it get new hashes, and tags that point to them move.
- The usual tool, git-filter-repo, removes commit and tag signatures, even from commits made before the leak.
- Everyone has to clone again or carefully repair their copy. One person who merges old history can bring the file back.
- Branch rules that block force pushes have to be turned off for a while.

It also doesn't guarantee that the file is gone. In a test repository, the old `.env` could still be read from the remote after the force push by using the old commit's hash. GitHub warns about the same thing, and about copies in forks, clones, and pull requests.

Rewriting makes sense for data you can't replace, such as customer records or other personal information. In that case, coordinate with everyone first, then work in a fresh clone with [git-filter-repo](https://github.com/newren/git-filter-repo) 2.47 or later:

```bash
git clone https://github.com/your-name/your-repo.git clean-repo
cd clean-repo
git filter-repo --sensitive-data-removal --invert-paths --path .env
```

List the full path if the file is in a folder, such as `--path api/.env`, and repeat `--path` for every name the file has had.

Check the result with the `git log` command from Step 1. The next command replaces every branch and tag on the remote, and you can't undo it from there:

```bash
git push --force --mirror origin
```

GitHub rejects updates to references that start with `refs/pull/`, so expect errors for those if the repository has pull requests. An error for a branch usually means a rule is still blocking force pushes.

Afterwards, contact GitHub Support if the old commits need to be removed from pull requests and cached pages. Support helps only when replacing the credentials can't solve the problem.

## Step 6: Keep It from Happening Again

**Commit an example file.** Create `.env.example` with the variable names and no real values, so nobody needs to share the real file:

```text
DATABASE_URL=
PAYMENT_API_KEY=
```

**Confirm the ignore rules work.** This prints the rule that matches each file:

```bash
git check-ignore -v .env .env.local
```

**Look for files that are already tracked.** Only your example files should appear:

```bash
git ls-files | grep '\.env'
```

**Look at what you're committing.** Run `git status` before each commit, especially after `git add .`, which picks up every file that isn't ignored.

**Don't rely on GitHub to catch it.** Push protection blocks many known token formats, and it's on by default for your pushes to public repositories. A database password you made up doesn't look like a token, so it can still get through. Repositories have their own push protection setting, which is off by default. [About push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection)

## Summary

If the commit never left your computer, take the file out of it and carry on. If it did, replace the secrets first, because that's the only step that makes the leaked copy useless. Then stop tracking the file, warn your team before they pull, and save history rewrites for data you can't replace.
