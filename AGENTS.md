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

## Self-hosting

- Production also runs on a Hostinger VPS via Docker: the image builds with `NITRO_PRESET=node-server` and the default `npm run build` stays the Lovable/Cloudflare target, so keep vite.config.ts free of a hard-coded preset.
- CI/CD lives in `.github/workflows/deploy.yml` (test → GHCR image → SSH `docker compose` deploy, Caddy for HTTPS); deploy docs in DEPLOY.md, so keep both in sync when the pipeline changes.
