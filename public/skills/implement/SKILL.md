---
name: implement
description: Turn a spec or ticket into a working change. Use when the user asks to implement an agreed behavior and verify it in the existing codebase.
license: MIT
---

# Implement

Read the request and trace the behavior in the current code. Check the latest decisions on the ticket if there is one. If someone already started, compare their work with the requested behavior before changing it.

Pick one behavior a user or caller can observe. Write down what should happen for a concrete input. When there’s a test boundary for it, exercise that boundary first and check that the failure points to the missing behavior. For a UI change, a reproducible browser interaction can serve the same purpose.

Make that case pass. Repeat for the other acceptance criteria. Run focused tests as you go, along with type checks where available. When the evidence contradicts the plan, revisit the assumption behind the change before writing more code.

Review the full diff against the original request. Check a realistic failure case and run the relevant suite. For any behavior you couldn't verify, say what remains uncertain and why.

Summarize what changed and the evidence that it works. Keep unrelated edits intact. Commit or publish only as requested.

Inspired by [Matt Pocock’s skills](https://github.com/mattpocock/skills).
