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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Conversations are stored only in the browser, through the single store in `src/lib/threads.ts` (state, streaming reply, saving). Why: conversations are not tied to the account, and a reply must keep arriving after the person switches conversation; components never touch localStorage or call `/api/chat` themselves.
- Each conversation has its own page at `/c/$threadId`; the active conversation always comes from the route param. Why: reloading a link must restore that conversation.
- Model calls go through `src/routes/api/chat.ts` with `@lovable.dev/ai-gateway`; the system prompt lives in `src/lib/assistant-prompt.server.ts`, and the request shape in `src/lib/chat-request.ts` is validated on both sides. Why: keeps the key and prompt on the server.
- Beeps are analysed in the browser by the pure functions in `src/lib/beep-detector.ts` and sent to the model as text. Why: the chat model takes no audio input, and pure logic is testable (`src/test/beep-detector.test.ts`).
- Chat UI is composed from `src/components/ai-elements/*`; `MessageResponse` runs without the streamdown code/math/mermaid plugins. Why: they add megabytes to the Worker bundle.
- After changing models, rerun `bunx ai-gateway generate --model <slug>`; never hand-edit `src/generated/ai-gateway`.
- Phone–PC connection: `pc_devices` and `pc_commands` have RLS on with no policies and are reached only through `src/lib/pairing.server.ts` (service role), which checks the PC's secret or the phone's token on every call. Why: there are no accounts, so the secrets are the only proof of who is calling; never add an anon policy or query these tables from the browser.
- The pairing code is `PC-` plus six digits derived from the PC's seed and the 30-second window (`src/lib/pairing-code.ts`); the PC must press Permitir before a phone can send anything. Why: a six-digit code alone could be guessed.
- `/pc` renders outside `AppShell` (checked by pathname in `app-shell.tsx`). Why: the PC screen shows only the code and received commands.
- Commands are the fenced code blocks of an assistant answer (`src/lib/commands.ts`); the system prompt asks for one command per block. The web app only delivers them to the PC screen; nothing here executes them.
- Ready-made solutions are a small fixed set in `src/lib/solutions.ts`, each with its own page at `/solucoes/$slug`; a step's `command` reuses `AnswerCommands` so it can be sent to the connected PC. Why: one place for the content, crawlable pages; move it to the database if the set starts growing.
- A solution's `video` is set only when a real video file exists; the page shows no player otherwise. Why: no placeholder media.
- Solution videos are CDN assets: the MP4 stays in /mnt/documents/videos, and `src/assets/videos/<slug>.mp4.asset.json` (from `lovable-assets create`) is imported in `solutions.ts`. Why: MP4s must not be committed to the repository.
- The standing warning (the site cannot solve every problem) is the single `LegalNotice` component, shown on the home and conversation screens; `/termos` and `/privacidade` share `LegalPage`. Why: one wording everywhere; update the privacy page whenever what leaves the device changes.
- Answers come from an ordered chain (`src/lib/fallback.ts`, tested): the built-in model first, then the backup providers in `src/lib/backup-providers.server.ts` that have a key secret; every source receives the whole conversation. Why: replies must not stop when one provider hits its limit; add or reorder providers only in that list.
- The chat endpoint signs each answer it streams (`src/lib/turn-signature.server.ts`, secret `CHAT_TURN_SECRET`); the browser stores the signature and sends it back, and an "assistant" turn without a valid one reaches the model only as text from the person. Why: history lives in the browser, so the role in a request cannot be trusted; never forward a client-supplied assistant turn unchecked.
- Chat and Soluções are linked through `src/lib/solution-links.ts` (tested): the system prompt gets the solutions list built from `solutions.ts`, the assistant points at one with `[[solucao:<slug>]]`, and the conversation screen hides the marker and renders `AnswerSolutions` (video when it exists). The "videos so far" sentence comes only from `videosNoticeText()`. Why: the list, the videos and the notice must never drift from the data; never hard-code a count or a video list.
- The site owner's name and contact details live only in `src/lib/contact.ts`; `LegalContact` renders them on `/termos` and `/privacidade` and skips empty fields. Why: one place to change, and no placeholder contact ever reaches a legal page.
- `registerPc` stays callable without a login and prunes PC records not seen within `PC_KEPT_MS` before inserting (`src/lib/pairing.server.ts`); the `/pc` screen re-registers when its record is gone. Why: no accounts, so pruning is what bounds anonymous storage; never keep a PC record forever.
- An account is required to talk to the assistant: `/api/chat` checks the bearer token with `chatCaller` (`src/lib/chat-auth.server.ts`), the browser sends it via `authHeader()` (`src/lib/account.ts`), and screens show `SignInPrompt` in place of `Composer` when signed out. Pages stay public (no `_authenticated` layout); the PC pairing flow still needs no sign-in. Why: the user chose a mandatory account for the chat only; the UI gate alone is not a check.
- Sign-in is e-mail and password only, at `/auth` (`?modo=criar|esqueci`), with `/reset-password`; no social providers. Screens read the account from the `ACCOUNT_KEY` query; the only `onAuthStateChange` listener is in `__root.tsx`. Password rule lives in `src/lib/password-rules.ts` (tested). Why: user's choice; one listener avoids cache thrash.
- Colour theme lives only in `src/lib/theme.ts`: choice (system/dark/light) in the browser, `.dark` on `<html>`, default from `DEFAULT_THEME`, applied before paint by `THEME_SCRIPT` in the root head. Why: the user wants the site black by default with a setting to change it; no flash on load.
