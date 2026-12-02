/** Collects log lines instead of printing them, so tests stay quiet and can assert on logs. */
export function memoryLog() {
  const lines = [];
  const push = (...args) => lines.push(args.map((a) => (typeof a === "string" ? a : String(a?.message ?? a))).join(" "));
  return { lines, info: push, warn: push, error: push };
}

/** Starts the app on a free port, runs fn(post), and always closes the server. */
export async function withServer(app, fn) {
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://localhost:${server.address().port}`;
  const post = async (path, body, headers = { "Content-Type": "application/json" }) => {
    const res = await fetch(base + path, {
      method: "POST",
      headers,
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
  };
  try {
    return await fn(post, base);
  } finally {
    server.close();
  }
}
