---
title: "Ensuring Persistent SSH-Agent on Windows with Git Bash"
date: "2026-10-10"
summary: "Set up Git Bash to start an SSH agent and load your key for Git operations on Windows."
tags: ["ssh", "git", "windows"]
---

## Introduction

SSH keys let Git authenticate with GitHub without a password, and a passphrase protects the key if someone copies it. The SSH agent holds the unlocked key in memory, so you enter the passphrase once instead of on every push or pull.

Starting an agent with `eval "$(ssh-agent -s)"` only helps the current Git Bash window. Each new window starts without access to it. This guide configures Git Bash to start one agent, save its connection details, and reuse that agent in every window until you sign out or restart Windows.

## Step 1: Install Git Bash

Install [Git for Windows](https://git-scm.com/downloads/win). It includes Git Bash and the OpenSSH tools used in this guide: `ssh`, `ssh-keygen`, `ssh-agent`, and `ssh-add`. The default installer options are sufficient.

Run the remaining commands in Git Bash.

## Step 2: Configure SSH Keys

Reuse an existing key if you already have one. Otherwise, create an Ed25519 key and choose a passphrase when prompted. If `~/.ssh/id_ed25519` already exists, enter a different filename instead of overwriting it.

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
```

Add the contents of the public key, `~/.ssh/id_ed25519.pub`, to your GitHub account as an authentication key. Keep the private key, the file without `.pub`, on your machine. [Add a public key to GitHub](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/adding-a-new-ssh-key-to-your-github-account)

## Step 3: Automate SSH-Agent Launch

Open `~/.bashrc` in an editor, creating the file if it does not exist, and add the following lines. This is the approach GitHub documents for Git for Windows.

```bash
env=~/.ssh/agent.env

agent_load_env () { test -f "$env" && . "$env" >| /dev/null ; }

agent_start () {
    (umask 077; ssh-agent >| "$env")
    . "$env" >| /dev/null ; }

agent_load_env

# agent_run_state: 0=agent running with key; 1=agent without key; 2=agent not running
agent_run_state=$(ssh-add -l >| /dev/null 2>&1; echo $?)

if [ ! "$SSH_AUTH_SOCK" ] || [ $agent_run_state = 2 ]; then
    agent_start
    ssh-add
elif [ "$SSH_AUTH_SOCK" ] && [ $agent_run_state = 1 ]; then
    ssh-add
fi

unset env
```

The script stores the agent's connection details in `~/.ssh/agent.env`. Each new Git Bash window loads that file and checks whether the agent is still running. It starts a new agent only when none is available, and it asks for your passphrase only when the agent has no key loaded.

`ssh-add` without arguments loads the default key files, such as `~/.ssh/id_ed25519`. If you saved your key under a different name, add the path after both `ssh-add` commands, for example `ssh-add ~/.ssh/github_ed25519`. [GitHub’s auto-launch instructions for Git for Windows](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/working-with-ssh-key-passphrases#auto-launching-ssh-agent-on-git-for-windows)

Close Git Bash and open it again. Enter your passphrase when prompted.

## Step 4: Configure Git to Use SSH

Git uses SSH when a repository's remote URL uses SSH. From the repository, check the remote:

```bash
git remote -v
```

An SSH remote looks like `git@github.com:owner/repo.git`. An HTTPS remote, such as `https://github.com/owner/repo.git`, does not use your SSH key. Switch it to the SSH URL shown under **Code → SSH** on GitHub:

```bash
git remote set-url origin git@github.com:owner/repo.git
```

No `core.sshCommand` setting is needed. If an earlier setup configured one with `-F /dev/null`, remove it so SSH reads your normal configuration:

```bash
git config --global --unset core.sshCommand
```

## Step 5: Test Your Configuration

Open a new Git Bash window. It should start without asking for your passphrase again. Confirm that the agent has your key, then test the GitHub connection:

```bash
ssh-add -l
ssh -T git@github.com
```

`ssh-add -l` should list your key's fingerprint. If prompted to trust GitHub's host key, compare the fingerprint with [GitHub’s published fingerprints](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints) first. A successful test names your GitHub account and explains that GitHub does not provide shell access. The command exits with status `1` even when authentication succeeds. [GitHub SSH connection test](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/testing-your-ssh-connection)

## Conclusion

Git Bash now starts one SSH agent and shares it across windows, so you unlock your key once per Windows session. After a restart or sign-out, the first Git Bash window starts a new agent and asks for the passphrase again.

This agent serves Git Bash. If you also run Git from PowerShell or another Windows tool, use the Windows OpenSSH agent service instead, so every tool shares the same agent.
