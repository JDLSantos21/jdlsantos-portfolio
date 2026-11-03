/** Delivery boundary kept separate so failures can be tested without sending email. */
export async function sendContactMessage(data: FormData, signal: AbortSignal, request: typeof fetch = fetch): Promise<void> {
  const response = await request('https://api.web3forms.com/submit', { method: 'POST', body: data, signal });
  const result: unknown = await response.json();
  if (!response.ok || typeof result !== 'object' || result === null || !('success' in result) || result.success !== true) {
    throw new Error('No se pudo enviar el mensaje');
  }
}
