# PaisaFlow sign-in, onboarding, and account privacy

## Goal
Make account creation and sign-in dependable, give every new person a personalized, usable finance dashboard, and strengthen the boundary between accounts.

## Confirmed project state
- Email/password sign-up, sign-in, and password recovery screens already exist.
- Protected pages and server data calls already require a signed-in account.
- Row-level rules restrict profiles, categories, transactions, budgets, and savings goals to their owner.
- New accounts already receive a profile and starter income/expense categories; the dashboard has empty states for a fresh account.
- Guest access is granted on private finance tables, although current row-level rules block guests from seeing rows. Remove those unnecessary grants as defense in depth.

## Work
1. Keep profile name and currency for personalized greetings and PKR totals. Preserve email confirmation and password recovery; do not turn on automatic email confirmation.
2. Provide the standard sign-in choices: email/password, Google, and Sign in with Lovable. Make errors and confirmation states clear, and keep the sign-in screens usable on phone and desktop.
3. Harden account and finance inputs with shared schema validation. Bind every write to the verified signed-in user, check ownership of linked categories/goals, reject invalid amounts and dates, and return clear failures rather than silently accepting bad data.
4. Remove guest-role grants from private finance tables while preserving signed-in access and the existing owner-only rules. Do not create another profile table or expose account roles.
5. Verify the full flow with two separate accounts: sign up, confirm/sign in, see the correct personal greeting and starter categories, use the empty dashboard, add and read back data, sign out, then confirm the other account cannot view or change it. Run the relevant tests and a security check, and check the sign-in screens at phone and desktop sizes.

## Technical notes
- Use the existing Lovable Cloud authentication, profile creation trigger, and protected server functions.
- Apply the guest-access change through a database migration; no new tables are planned.
- Keep email confirmation enabled and leave existing account data and owner policies intact.
