# FactQL Next.js starter

**FactQL is the harness around the model.**

Ask a question about your data. FactQL runs the query, checks the result before you see an answer, and declines instead of guessing when it can't verify.

Every answer ships with the query that ran, the rows it returned and the lineage behind it. One API call. Works with Postgres, MySQL, DuckDB, uploaded CSV and XLSX files, and PDFs with cited answers.

Built for developers putting AI near real data: AI apps, agents and internal tools that can't afford a confident wrong number.

---

This starter puts FactQL inside a Next.js app (App Router, TypeScript, no extra dependencies) in two ways:

| | Where it runs | Key | Files |
|---|---|---|---|
| **The chat** | In the browser: `<factql-chat>`, loaded from `https://api.factql.ai/embed/v1/factql-chat.js` | An **ask-only** key, in the page | `app/page.tsx` |
| **Ask from your server** | A route handler that calls `POST https://api.factql.ai/query` | Any key, in a server-only env var. It never reaches the browser | `app/api/ask/route.ts`, `app/ask-form.tsx` |

The form shows the answer, the query that ran, the rows (a plain table) and the lineage. When FactQL declines, it shows the reason FactQL gives.

## Try it on sample data first (no signup)

FactQL publishes a read-only sample key. It works for the **server form only**.

```bash
git clone https://github.com/factql/factql-nextjs-starter.git factql-nextjs-starter && cd factql-nextjs-starter
npm install
cp .env.example .env.local
curl -s https://api.factql.ai/sample
```

Put the `api_key` from that response into `FACTQL_API_KEY` in `.env.local`, then:

```bash
npm run dev
```

Open http://localhost:3000 and ask one of the `suggested_questions` from the same response, such as "Which 5 films have earned the most rental revenue?". The sample key is limited per IP address; the `limits` field in the response gives the numbers.

**Why not the chat?** A browser may only call FactQL from a website listed under *Allowed websites* on an ask-only key. The sample key is a full-access key that lists no websites, so FactQL refuses browser calls with it from `http://localhost:3000`. The chat needs your own key (next section).

## Five minutes on your own data

1. **Sign up** at https://factql.ai/?ref=starter, verify your email (keys don't work until you do), and connect a database or upload a file to your workspace.
2. **Server key.** Put your key in `FACTQL_API_KEY` in `.env.local`. The key from signup works here, because it only ever runs on your server.
3. **Ask-only key for the chat.** In the app, open **API keys** in the workspace your site uses and create an **ask-only** key. Under **Allowed websites**, add `http://localhost:3000` and your website (for example `https://app.example.com`). Put the key in `NEXT_PUBLIC_FACTQL_ASK_KEY`. A change to allowed websites can take up to a minute to apply.
4. **Run it.** `npm run dev` and open http://localhost:3000.

If a variable is missing, the page says which one and what to put in it.

## Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `FACTQL_API_KEY` | The server form | Server only. Read by `app/api/ask/route.ts`. |
| `FACTQL_WORKSPACE_ID` | Optional | Only for a key that covers more than one workspace. Keys bound to one workspace, like the one from signup, don't need it. |
| `NEXT_PUBLIC_FACTQL_ASK_KEY` | The chat | Public: it is written into the page. Must be an ask-only key that lists this site under Allowed websites. |

## Why two keys

Anything in a web page can be copied from the browser's dev tools. An ask-only key can only ask questions and read chats, and a browser can use it only from the websites you list on it, so that is the key that goes in the page. `<factql-chat>` refuses a full-access key. Your server key stays in `app/api/ask/route.ts`.

## Going live

- Add your production website to the ask-only key's Allowed websites (https only; plain http is allowed only for localhost).
- Set `end-user-id` on `<factql-chat>` to your signed-in user's id, so each person gets their own chats. Without it, the chat uses a random id kept in that browser.
- Set the same env vars in your host. `NEXT_PUBLIC_*` values are built into the app, so rebuild after changing one.

## Docs

- Embed a chat (every `<factql-chat>` attribute, styling, events): https://docs.factql.ai/guides/embed-chat/
- `POST /query` (request, response, declines, errors): https://docs.factql.ai/api/query/
- Keys and allowed websites: https://docs.factql.ai/authentication/

## License

[MIT](LICENSE)
