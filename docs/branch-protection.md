# Branch protection for `main`

The cloud agent token that opened this change cannot read or write branch protection. `GET /repos/SkinOverSteel/growth-hormone/branches/main/protection` returned HTTP 403 (`Resource not accessible by integration`). The branch summary reports `protected: false` and required status checks off.

A repository admin needs to apply these settings on `main`:

1. Open **Settings → Branches → Add branch protection rule** (or edit the existing `main` rule).
2. Branch name pattern: `main`.
3. Enable **Require a pull request before merging**.
4. Enable **Require status checks to pass before merging**.
5. Enable **Require branches to be up to date before merging**.
6. Search for and select the status check named `check` (the job in `.github/workflows/check.yml`).
7. Enable **Do not allow bypassing the above settings** if administrators should also wait for `check`.
8. Save the rule.

Equivalent API body for `PUT /repos/SkinOverSteel/growth-hormone/branches/main/protection`:

```json
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["check"]
  },
  "enforce_admins": true,
  "required_pull_request_reviews": {
    "required_approving_review_count": 0
  },
  "restrictions": null
}
```

Until that rule exists, a merge can land on `main` even when `check` is red.
