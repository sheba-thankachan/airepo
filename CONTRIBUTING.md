# Contributing to airepo

This guide describes how work is tracked, branched, committed and merged in this repository. Follow it so that every change stays traceable back to a feature request.

## Workflow at a glance

1. Open or find a feature request issue (titled `feat: ...`).
2. Create a branch from `main` named `feat/<issue-number>-<short-slug>`.
3. Commit small, focused changes using Conventional Commits, referencing the issue with `Refs #<issue-number>`.
4. Open a pull request into `main` that closes the issue with `Closes #<issue-number>`.

**Never commit directly to `main`.** All changes go through a feature branch and a pull request.

## Branch naming

Use the pattern:

```
feat/<issue-number>-<short-slug>
```

- `<issue-number>` is the number of the feature request issue.
- `<short-slug>` is a few lowercase words separated by hyphens.

Example:

```
feat/21-contributing-guide
```

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<area>): <what>

[optional body]

Refs #<issue-number>
```

- `<type>` is one of `feat`, `fix`, `docs`, `chore`, `refactor`, `test`.
- `<area>` is the part of the repository affected, such as `docs` or `api`.
- `<what>` is a short, imperative description of the change.
- The footer `Refs #<issue-number>` links the commit to the issue.

Examples:

```
feat(api): add health check endpoint

Refs #12
```

```
docs(contributing): add branch and PR workflow guide

Refs #21
```

## Opening a pull request into `main`

1. Push your feature branch to the repository.
2. Open a pull request with `main` as the base branch.
3. Use a Conventional Commit style title, for example `feat(docs): add contributing guide`.
4. In the PR body, include `Closes #<issue-number>` so the issue is closed when the PR is merged.
5. Describe what changed and how it was checked.

Checklist before requesting review:

- [ ] The branch is named `feat/<issue-number>-<short-slug>`.
- [ ] Every commit follows Conventional Commits and includes `Refs #<issue-number>`.
- [ ] The PR body contains `Closes #<issue-number>`.
- [ ] The change is limited to the scope of the issue.
- [ ] No secrets, tokens or personal data are included in commits, issues or PRs.
- [ ] Documentation renders correctly on GitHub.
