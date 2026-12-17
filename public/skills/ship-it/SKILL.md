---
name: ship-it
description: Take an existing change through the requested delivery steps, from a preview or review request to a verified merge or release. Use when asked to ship a change.
license: MIT
---

# Ship it

Establish the change, target and requested endpoint. Before publishing anything, check what a push, an open review or a merge triggers, including automatic releases. Resolve ambiguous destinations or permissions before an action that could exceed the request.

1. **Prepare the change.** Compare the diff with the target. Preserve unrelated work and exercise the changed behavior. Follow the project’s delivery process. When authorized, commit just the intended changes, push to the appropriate branch and reuse or open a review as needed.
2. **Verify the revision.** Identify the exact revision under review. Read the required checks and feedback for it. Investigate failures, fix confirmed issues in scope and rerun affected checks. When a failure needs an outside decision or repeats without new evidence, report the blocker.
3. **Check the handoff.** Match the preview or artifact to the current revision and test the requested behavior there. If the branch changed, inspect the new diff and recheck the result. For a preview or review request, stop here and share the link.
4. **Merge or release only as authorized.** Refresh the target, revision, approvals and required checks immediately before acting. Pin the verified revision when supported. Respect protections and use the repository’s merge or release procedure.
5. **Confirm delivery.** Verify the resulting change at the intended destination. For a deployment, find the run for that revision and test the live behavior. If verification fails, report what actually changed and preserve the evidence for recovery.

Report the link, the revision and the last verified outcome. Distinguish a ready preview, a merged change and a live release.
