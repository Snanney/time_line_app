# Reviews

This is a solo project, and GitHub doesn't let authors approve their own pull requests. Required approvals are therefore set to **zero**. Review relies on automated checks, an AI review and a deliberate self-review.

## Every pull request

1. **Automated checks** pass. See [gates.md](gates.md).
2. **AI review** in a fresh session that didn't write the code. Each finding is fixed or answered in the pull request.
3. **Self-review** of the full diff on GitHub, not in the editor.

Documentation-only changes can skip the AI review.

## Self-review checklist

- [ ] The change does one thing, and I can explain every line, including AI-written code.
- [ ] Tests would fail if this behaviour broke.
- [ ] It works on a phone-sized screen and by keyboard, if the UI changed.
- [ ] The affected living docs are updated, and there is an ADR if one is needed.

## Changes that need extra care

Wait until the next day before merging these, then review them again:

| Area | Also check |
| --- | --- |
| Library file format or migrations | Files from every earlier version still open |
| Saving and recovery | Behaviour when a save fails halfway, in both storage modes |
| Date and era calculations | Era boundaries, and dates before year 1 |
| Workflows and dependencies | Permissions, and what the new code can access |

## When an ADR is needed

Write one if the decision would be costly to reverse, affects several components, or is likely to be questioned later. Otherwise the pull request description is enough.

## If someone else joins

Require one approval, and supersede this approach with a new ADR.
