import Script from "next/script";
import AskForm from "./ask-form";

// Read the env vars on each request, so a missing one shows a message, not a stale build.
export const dynamic = "force-dynamic";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- the only way to type a custom element tag
  namespace JSX {
    interface IntrinsicElements {
      // Attributes: https://docs.factql.ai/guides/embed-chat/
      "factql-chat": React.HTMLAttributes<HTMLElement>;
    }
  }
}

export default function Home() {
  const askKey = process.env.NEXT_PUBLIC_FACTQL_ASK_KEY;
  const serverKey = Boolean(process.env.FACTQL_API_KEY);

  return (
    <main>
      <h1>FactQL in your Next.js app</h1>
      <p>
        Two ways to ask FactQL about your data: a drop-in chat that runs in the browser, and a form that asks from your
        server.
      </p>

      <section>
        <h2>1. The chat</h2>
        <p className="muted">
          <code>&lt;factql-chat&gt;</code>, loaded from FactQL, with an ask-only key in the page.
        </p>
        {askKey ? (
          <>
            <Script src="https://api.factql.ai/embed/v1/factql-chat.js" strategy="afterInteractive" />
            {/* Set end-user-id to your signed-in user's id so each person gets their own chats. */}
            <factql-chat api-key={askKey} />
          </>
        ) : (
          <div className="notice">
            <strong>Set NEXT_PUBLIC_FACTQL_ASK_KEY to show the chat.</strong> It needs your own ask-only key with{" "}
            <code>http://localhost:3000</code> under Allowed websites. The public sample key doesn&apos;t work here: a
            browser can only use FactQL from a website listed on an ask-only key. Add it to <code>.env.local</code> and
            restart <code>npm run dev</code>.
          </div>
        )}
      </section>

      <section>
        <h2>2. Ask from your server</h2>
        <p className="muted">
          This form posts to <code>/api/ask</code>, which calls <code>POST /query</code> with a key the browser never
          sees, and shows the answer, the query that ran and the rows, or why FactQL declined.
        </p>
        {serverKey ? (
          <AskForm />
        ) : (
          <div className="notice">
            <strong>Set FACTQL_API_KEY to use the form.</strong> Use your own key, or try the sample data first: copy{" "}
            <code>api_key</code> from <a href="https://api.factql.ai/sample">api.factql.ai/sample</a>. Add it to{" "}
            <code>.env.local</code> and restart <code>npm run dev</code>.
          </div>
        )}
      </section>
    </main>
  );
}
