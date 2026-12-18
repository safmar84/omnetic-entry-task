---
name: decision-record
description: Draft an entry in docs/DECISIONS.md for a decision the human has just made.
disable-model-invocation: true
argument-hint: '[the decision in a few words]'
---

# Record a decision

The human has made this decision: $ARGUMENTS

Only the human records decisions (rule 6 in `AGENTS.md`). If the arguments are empty or describe
your own proposal that the human has not accepted, ask what was decided instead of writing.

## Steps

1. **Find the place.** Read `docs/PLAN.md` to see which step is in progress and `docs/DECISIONS.md`
   to find that step's section. The new number is the step number and the next free index, for
   example `9.2` after `9.1`. If the step has no section yet, add `## Step <n>: <plan title>` at the
   end.
2. **Gather the facts** from this conversation and the code: what problem led to the decision, what
   was chosen, why, which options were turned down and why, and how it was checked if it was.
   Do not add reasons the human did not give or that the conversation does not support; ask.
3. **Write the entry** in the style of the existing ones, in English and in the first person of the
   human:

   ```markdown
   ### <n>.<i> <Short title that states the decision>

   Context: <the situation or problem, one to three sentences>
   Decision: <what was chosen, concrete: names, files, numbers>
   Why: <the reasons>
   Verified: <only if it was checked: how and with what result>
   Rejected: <the alternatives and why, in brackets>
   ```

   Leave out `Context` when the title and `Decision` explain it. Keep sentences short and
   specific.

4. **Show the draft** and wait. Change it as the human says; write it into the file only after
   approval.
5. **Commit subject.** Remind that the commit implementing it ends with `[<n>.<i>]`.
