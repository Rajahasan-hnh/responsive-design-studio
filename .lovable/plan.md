# PaisaFlow: Fix transaction actions and strengthen account isolation

## What will change
- Make Edit and Delete work for each recent transaction on the Dashboard, including income. Pass the selected record into the edit form and use the same working actions as the Income and Expenses pages. No separate pocket-money tracker is needed.
- Keep transaction actions responsive on phone and desktop. Show immediate screen feedback, but reconcile failed saves/deletes so the list never falsely suggests a change was saved.
- Allow an expense that takes a category over its monthly budget, while clearly warning about the overage. Do not silently block the expense or create income for it; editing a transaction or budget should recalculate the warning.
- Harden user data boundaries: validate server-function inputs, report when an edit/delete did not actually affect the signed-in user's row, and ensure transaction/budget categories belong to that same user. Check existing data before adding any relationship constraint.
- Keep the existing account-based access rules. The database currently reports row-level protection on all five finance tables, with user-scoped policies; the database linter reported no findings. These are good protections, not a promise that any app is impossible to hack.

## Verification
- Add focused tests for dashboard edit/delete wiring, budget-overage behavior, invalid inputs, and rejected or zero-row writes.
- Exercise add, edit, and delete from the Dashboard and Income page, confirm the changes remain after refresh, and test the over-budget warning.
- Check the key flows at phone and desktop sizes and test that one signed-in user cannot read or change another user's records.

## Technical approach
- Use the existing transaction dialog, shared transaction actions, and authenticated data functions; avoid duplicating transaction logic.
- Use the existing Zod dependency for runtime validation. Apply any required additive database constraint through the project's migration workflow after checking existing records; preserve current data and RLS policies.
- Do not claim absolute security. Verify the protections that can be tested, and report any platform-level limits that cannot be verified from the app.
