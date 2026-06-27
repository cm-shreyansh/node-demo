# Git Command Guide & Conflict Resolution

Git is an essential tool for developer collaboration. This guide contains explanations of the most common Git commands and teaches you how to resolve merge conflicts.

---

## 📦 Core Concepts

```text
 [ Working Directory ]  ---( git add )--->  [ Staging Area ]  ---( git commit )--->  [ Local Repo (.git) ]
```

1. **Working Directory**: The actual files you are editing in your editor.
2. **Staging Area**: An index file containing details about what files and changes will be packaged in the next commit.
3. **Local Repository**: The history of all your commits saved inside the hidden `.git` folder on your machine.
4. **Remote Repository**: A copy of your project hosted online (e.g., GitHub, GitLab) that allows others to access it.

---

## 🛠️ Essential Git Commands

### 1. Basic Workflow
- Check the state of your working directory (which files are modified/unstaged):
  ```bash
  git status
  ```
- Compare changes in your working directory with your last commit:
  ```bash
  git diff
  ```
- Stage a file (add its changes to the index):
  ```bash
  git add filename.js
  # Or stage all changed files:
  git add .
  ```
- Create a permanent snapshot (commit) of staged files:
  ```bash
  git commit -m "feat: add user login endpoint"
  ```
- Review commit history:
  ```bash
  git log --oneline
  ```

### 2. Branching & Merging
- List all local branches:
  ```bash
  git branch
  ```
- Create a new branch:
  ```bash
  git branch branch-name
  ```
- Switch to another branch:
  ```bash
  git checkout branch-name
  # Or (newer syntax):
  git switch branch-name
  ```
- Create a branch and switch to it immediately:
  ```bash
  git checkout -b new-branch-name
  ```
- Merge a branch's changes into your current branch (e.g., merging `feature` into `main`):
  1. Make sure you are on the target branch: `git checkout main`
  2. Run: `git merge feature`

---

## 🔥 Merging Conflicts Walkthrough

A merge conflict happens when Git cannot automatically merge two branches because **the exact same line of code** was modified differently on both branches. Git stops the merge and leaves conflict markers in the affected files for you to resolve manually.

### Let's practice resolving a conflict:

#### Step 1: Initialize the conflict sandbox
Run the custom setup script from the root of this project:
```bash
npm run setup:git-conflict
```
This script creates a folder called `git-practice-sandbox/`, runs git commands, and initiates a merge conflict.

#### Step 2: Navigate and inspect the status
Go into the sandbox and run `git status` to see what Git is reporting:
```bash
cd git-practice-sandbox
git status
```
*Notice that Git says: "You have unmerged paths. Fix conflicts and run git commit."*

#### Step 3: Open the conflicted file
Open `git-practice-sandbox/conflict-file.md` in your editor. Locate the conflict markers:

```markdown
<<<<<<< HEAD
[MAIN CONTENT] - Main branch is updating this line with its own changes!
=======
[FEATURE-A CONTENT] - Feature A is adding its custom modifications here!
>>>>>>> feature-a
```

#### How to read this:
- `<<<<<<< HEAD` : This marks the start of the conflict. "HEAD" refers to the branch you are currently on (`main`).
- Content between `<<<<<<< HEAD` and `=======` is the code as it exists on your current branch.
- `=======` : This is the separator line dividing the two branches' versions.
- Content between `=======` and `>>>>>>> feature-a` is the code coming from the incoming branch (`feature-a`).
- `>>>>>>> feature-a` : This marks the end of the conflict section.

#### Step 4: Resolve the conflict
You must edit this file to decide what the code should look like. You can:
- Keep the `HEAD` version.
- Keep the `feature-a` version.
- Mix them together or rewrite it completely.

**Example resolution (combining both):**
Edit the file so it looks like this (making sure to **delete** all the conflict markers):

```markdown
[RESOLVED CONTENT] - We merged changes from both main and feature branches!
```

Save `conflict-file.md`.

#### Step 5: Mark resolved and commit
Staging the file tells Git that the conflict has been resolved:
```bash
git add conflict-file.md
```
If you run `git status` now, you'll see the conflict is cleared. Finish the merge commit:
```bash
git commit -m "merge: resolve conflicts with feature-a"
```

Congratulations! You have resolved your first Git conflict. You can inspect the commit graph using:
```bash
git log --oneline --graph
```
