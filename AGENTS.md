<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Calibration application

- Deliver the requested instrument-management experience as a TanStack Start application; the user's clarification supersedes the uploaded brief's Excel packaging requirement.
- Calibration records must contain independent measurement-range and tolerance snapshots; changing instrument master data must not rewrite historical decisions.
- Public module routes show a clearly labeled, read-only demonstration when signed out; authenticated mutations and workspace queries always use auth-validated server functions with owner-scoped RLS.
- The database recalculates calibration decisions and updates instrument dates atomically in an insert trigger; saved calibration records are immutable to ordinary users.
- Build Excel/PDF exports from shared browser-safe report sections and dynamically import ExcelJS/jsPDF in user actions; this keeps authorized snapshots consistent across formats without adding server access.
- Prepare export blobs before a separate download click and use semantic export colors from global CSS; this preserves mobile user activation and consistent printable branding.

## Commit messages

- Follow the Conventional Commits format: `<type>(<scope>): <description>`. The scope is optional; use a short, relevant area such as `calibracao`, `instrumentos`, or `auth`.
- Use a lowercase type that describes the change: `feat` for functionality, `fix` for bug fixes, `refactor` for code restructuring without behavior changes, `docs` for documentation, `test` for tests, `style` for formatting, `perf` for performance, and `chore` for maintenance.
- Write the description in Portuguese, beginning with a direct imperative verb that says what the commit does. Keep it concise, start it in lowercase, and do not end it with a period.
- Prefer imperative verbs such as `adicione`, `corrija`, `reorganize`, `documente`, and `remova`. Avoid past-tense descriptions (`adicionou`, `corrigiu`), gerunds (`adicionando`, `corrigindo`), and vague messages such as `alterações` or `ajustes`.
- For changes that need explanation, add a commit body describing the reason and relevant behavior. Do not include unrelated changes in the same commit.
- Never rewrite published history: do not force-push or amend, rebase, or squash commits that have already been pushed.

Examples:

```text
feat(calibracao): adicione validação da incerteza
fix(instrumentos): corrija cálculo do vencimento
refactor(components): reorganize componentes por funcionalidade
docs: documente a estrutura das pastas
test(calibracao): cubra decisão por tolerância
chore: atualize dependências de desenvolvimento
```
