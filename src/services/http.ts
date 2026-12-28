/** Fetches JSON, and throws if the server answers with an error status. */
export async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = [body?.error, body?.detail].find((text) => typeof text === 'string');
    throw new Error(message ?? `Request failed with status ${response.status}`);
  }
  return body as T;
}
