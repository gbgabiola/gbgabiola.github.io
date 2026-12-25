---
title: "Why Your release-please PR Is Stuck Waiting for Checks (and How a GitHub App Fixes It)"
date: "2026-12-26"
summary: "Find out why required checks never start on release-please pull requests, and use a GitHub App token so they run on their own."
tags: ["github", "git"]
---

You set up release-please, merge a feature, and a release pull request appears with the next version and a changelog. Then you try to merge it, and you can't. The required checks are still waiting, and nothing is running.

Your workflows are fine, and so is release-please. The checks are held back because of who opened the pull request.

This guide explains what GitHub does with these pull requests, how to unblock one right now, and how to use a GitHub App so the checks on every future release pull request start by themselves. It assumes you already have a release-please workflow and a ruleset or branch protection rule that requires checks on `main`.

## What Is Actually Happening?

By default, release-please uses `GITHUB_TOKEN`, the token GitHub creates for each workflow run. To stop workflows from triggering each other forever, GitHub limits what that token can start.

Many guides, including the release-please-action README, say these pull requests don't trigger workflows at all. GitHub's documentation now describes something more specific. When a workflow uses `GITHUB_TOKEN` to open or update a pull request, GitHub creates the workflow runs but holds them until someone with write access approves them. [GitHub's rules for GITHUB_TOKEN events](https://docs.github.com/en/actions/concepts/security/github_token)

A held run hasn't started any jobs, so it reports no check results. If your ruleset requires a check named `validate`, GitHub keeps waiting for it and the pull request stays blocked.

On GitHub Enterprise Server, the runs might not be created at all, so check the documentation for your version.

## Step 1: Confirm the Cause

Open the release pull request and look at two things:

- The author is `github-actions[bot]`.
- The merge box says that workflows are waiting for approval.

You can also list the held runs with the GitHub CLI:

```bash
gh run list --status action_required
```

If release-please's branch, such as `release-please--branches--main`, appears in the list, you've found the problem.

Closing the pull request changes its held runs to failed, even though no job ever ran. If you find old failed runs with no jobs on a release branch, this is probably why.

## Step 2: Unblock the Current Pull Request

To release right now, select **Approve workflows to run** in the merge box. The checks start, and you can merge when they pass.

Closing and reopening the pull request yourself also works, because the new event comes from your account instead of the workflow's token.

Neither is a lasting fix. release-please updates its pull request as you merge more changes, and each update creates new runs that need approval again.

## Step 3: Choose a Different Token

To make the checks start on their own, release-please has to act as something other than `GITHUB_TOKEN`. There are two common options:

- **A personal access token** acts as you. It's quicker to set up, but releases appear to come from you, and a long-lived credential sits in your repository secrets.
- **A GitHub App token** acts as the App's own bot account. Each run gets a new token that lasts an hour at most and only reaches the repositories and permissions you choose. You can use the same App for all your repositories.

The App takes a few more minutes to set up, and the rest of this guide uses one.

## Step 4: Create the GitHub App

In your GitHub account settings, open **Developer settings**, then **GitHub Apps**, and select **New GitHub App**:

1. Enter a name. It must be unique across GitHub.
2. Enter a homepage URL. Your repository or profile URL is fine.
3. Under **Webhook**, clear **Active**. This App doesn't receive events.
4. Under **Repository permissions**, set **Contents**, **Issues**, and **Pull requests** to **Read and write**. release-please needs them to push its branch, manage labels, and open the pull request.
5. Under **Where can this GitHub App be installed?**, select **Only on this account**.

After you create the App, copy its client ID from the settings page and generate a private key. Your browser downloads the key as a `.pem` file.

Then open **Install App**, install it on your account, and choose **Only select repositories**. Select only the repositories that need releases. [Registering a GitHub App](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app)

## Step 5: Store the Credentials

From your repository's folder, save both values as repository secrets. The first command asks you to paste the client ID:

```bash
gh secret set RELEASE_APP_CLIENT_ID
gh secret set RELEASE_APP_PRIVATE_KEY < path/to/your-app.private-key.pem
```

Delete the downloaded `.pem` file afterwards.

Treat this key carefully. It belongs to the App, not to one repository, so anyone who has it can create tokens for every repository where the App is installed. It also never expires. If it leaks, generate a new key, update the secret, and delete the old key in the App's settings.

## Step 6: Update the Release Workflow

Create an App token first, then pass it to release-please:

```yaml
name: Release

on:
  push:
    branches: [main]

concurrency:
  group: release-main
  cancel-in-progress: false

permissions:
  contents: read

jobs:
  release-please:
    runs-on: ubuntu-latest
    steps:
      - name: Create a release App token
        id: app-token
        uses: actions/create-github-app-token@v3
        with:
          client-id: ${{ secrets.RELEASE_APP_CLIENT_ID }}
          private-key: ${{ secrets.RELEASE_APP_PRIVATE_KEY }}
          repositories: ${{ github.event.repository.name }}
          permission-contents: write
          permission-issues: write
          permission-pull-requests: write

      - name: Open or update the release pull request
        # v5.0.4
        uses: googleapis/release-please-action@27f1e904f8f8f51ba798e71484ab92895a74d0dc
        with:
          token: ${{ steps.app-token.outputs.token }}
```

A few details matter here:

- **`permissions: contents: read`** limits `GITHUB_TOKEN`, because only the App token needs to write now.
- **`repositories`** and the **`permission-*`** inputs limit each token to this repository and these three permissions, even if the App has more.
- **`concurrency`** stops two quick merges from running release-please at the same time.
- **The commit SHA** pins the third-party action to code that can't change later. The comment records its version.

The action revokes the token when the job ends. [create-github-app-token inputs](https://github.com/actions/create-github-app-token)

Events from an App token do trigger workflows, so GitHub no longer protects you from loops. This workflow is safe because it only runs on pushes to `main`, and release-please pushes to its own branch.

## Step 7: Recreate the Stuck Pull Request

Merge the workflow change like any other pull request. An existing release pull request still belongs to `github-actions[bot]`, so replace it:

1. Close the old release pull request.
2. Remove its `autorelease: pending` label, which release-please uses to track open releases.
3. Open the latest **Release** run in the **Actions** tab and select **Re-run all jobs**.

release-please opens a new pull request with the same version and changelog.

## Step 8: Check the Result

On the new pull request, confirm that:

- The author is your App, shown as `your-app-name[bot]`.
- The required checks start within a few seconds, without an approval.

In [my dotfiles repository](https://github.com/gbgabiola/dotfiles), the difference was easy to see. The [release pull request opened with `GITHUB_TOKEN`](https://github.com/gbgabiola/dotfiles/pull/23) sat for 45 minutes without running a single check. The [replacement opened by the App](https://github.com/gbgabiola/dotfiles/pull/25) proposed the same version, and its checks started three seconds after it opened.

## Summary

A release-please pull request gets stuck because GitHub holds workflow runs created with `GITHUB_TOKEN` until someone approves them. Approving the runs unblocks one release. Giving release-please a GitHub App token fixes the cause: the checks start on their own, each token is short-lived and limited to one repository, and your ruleset still decides what can be merged.
