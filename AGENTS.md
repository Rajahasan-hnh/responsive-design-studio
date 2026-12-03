<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Validate finance inputs with shared browser-safe schemas; verified server identity, never submitted ownership, determines writes.
- Keep private finance access owner-scoped in both server queries and database policies; linked categories must belong to the same owner.
- Clear account caches on identity transitions in the root auth listener so one account never inherits another's screen data.
