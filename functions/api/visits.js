const counterName = "porfolio-visits";

function jsonResponse(body, status, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    },
  });
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, { Allow: "POST" });
  }

  let requestHost;
  try {
    requestHost =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      new URL(request.url).host;
  } catch {
    requestHost = "";
  }

  let originHost;
  try {
    originHost = new URL(request.headers.get("origin") || "").host;
  } catch {
    return jsonResponse({ error: "Forbidden" }, 403);
  }

  if (!requestHost || originHost !== requestHost) {
    return jsonResponse({ error: "Forbidden" }, 403);
  }

  const workspace = env?.COUNTERAPI_WORKSPACE;
  const token = env?.COUNTERAPI_TOKEN;
  if (!workspace || !token) {
    console.error("Visit counter is missing its CounterAPI environment configuration.");
    return jsonResponse({ error: "Visit counter is not configured" }, 503);
  }

  try {
    const counterUrl = new URL(
      `/v2/${encodeURIComponent(workspace)}/${counterName}/up`,
      "https://api.counterapi.dev",
    );
    const counterResponse = await fetch(counterUrl, {
      headers: { Authorization: token, Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (!counterResponse.ok) {
      console.error(`CounterAPI returned status ${counterResponse.status}.`);
      return jsonResponse({ error: "Unable to update visit count" }, 502);
    }

    const result = await counterResponse.json();
    const rawValue =
      result?.value ?? result?.data?.value ?? result?.data?.up_count;
    const value =
      typeof rawValue === "number"
        ? rawValue
        : typeof rawValue === "string" && /^\d+$/.test(rawValue)
          ? Number(rawValue)
          : NaN;

    if (!Number.isSafeInteger(value) || value < 0) {
      console.error("CounterAPI returned an invalid visit count.", {
        responseKeys: Object.keys(result ?? {}),
        dataKeys: Object.keys(result?.data ?? {}),
        valueType: typeof rawValue,
      });
      return jsonResponse({ error: "Unable to update visit count" }, 502);
    }

    return jsonResponse({ value }, 200);
  } catch (error) {
    console.error("CounterAPI visit update failed.", error);
    return jsonResponse({ error: "Unable to update visit count" }, 502);
  }
}
