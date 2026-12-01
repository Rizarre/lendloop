const JSON_HEADERS = { "Content-Type": "application/json" };

export function jsonResponse(status: number, body: object): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}
