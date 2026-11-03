import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendContactMessage } from '../src/lib/contact.ts';

test('successful delivery sends the original form and abort signal to the existing provider', async () => {
  const data = new FormData(); data.set('message', 'A test that never leaves this process');
  const { signal } = new AbortController();
  await sendContactMessage(data, signal, async (url, options) => {
    assert.equal(url, 'https://api.web3forms.com/submit');
    assert.equal(options.method, 'POST'); assert.equal(options.body, data); assert.equal(options.signal, signal);
    return Response.json({success: true});
  });
});
for (const [name, response] of [
  ['service rejection', () => Response.json({success: false})],
  ['HTTP error despite a successful payload', () => Response.json({success: true}, {status: 429})],
  ['unexpected response shape', () => Response.json(null)],
  ['non-boolean success', () => Response.json({success: 'true'})],
  ['invalid JSON', () => new Response('not JSON')],
]) {
  test(`rejects ${name}`, async () => {
    await assert.rejects(sendContactMessage(new FormData(), new AbortController().signal, async () => response()));
  });
}
test('network failure propagates to the form error state', async () => {
  await assert.rejects(sendContactMessage(new FormData(), new AbortController().signal, async () => { throw new TypeError('offline'); }), /offline/);
});
test('aborted requests propagate rather than producing a false success', async () => {
  const controller = new AbortController(); controller.abort();
  await assert.rejects(sendContactMessage(new FormData(), controller.signal, async (_url, options) => {
    options.signal.throwIfAborted(); return Response.json({success: true});
  }), {name: 'AbortError'});
});
