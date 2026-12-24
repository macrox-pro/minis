# Task <id> — <title>

Use this template for a local implementation plan or optional shared spec. Follow [workflow](../agents/workflow.md) for approval and cleanup.

- State: proposed | planned | building | evaluating | failed | blocked | done
- Fix attempts per cause: 0
- Task type and approval: <required decision and approved scope, or reason none is needed>

## Goal and scope

Describe the requested outcome, files, public names, expected behavior, edge cases and exclusions. List risks and unresolved decisions.

## Acceptance criteria and tests

1. <Observable outcome> — <test name or command and expected result>

## Implementation order

For local plans, repeat the behavior and test pair as needed. Include only applicable docs and demos. Name evidence for each todo.

1. Implement one behavior.
2. Test that behavior.
3. Update one documentation file.
4. Update one story or route.
5. Run `yarn format` and inspect the diff.
6. Run `yarn verify` and check exit status and warnings.

## Review and handoff

- Review: independent | self-review
- Verdict: FAIL until each criterion has evidence.
- Changed files, checks, warnings, open decisions and next step: ...
