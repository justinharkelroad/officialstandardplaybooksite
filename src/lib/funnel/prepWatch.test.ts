import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_SIGNATURE_LENGTH, PREP_WATCH_URL, prepToken, signoffBody, signoffProblem, submitPrepSignoff, watchFromEvent } from './prepWatch';

const token = 'b'.repeat(32);

test('the booking token comes from ?p=, else from earlier in the visit, and must look real', () => {
  assert.equal(prepToken(`?p=${token}`, null), token);
  assert.equal(prepToken('?utm_source=email', token), token);
  assert.equal(prepToken(`?p=${'c'.repeat(32)}`, token), 'c'.repeat(32));
  assert.equal(prepToken('?p=short', null), null);
  assert.equal(prepToken(`?p=${token.toUpperCase()}`, 'nope'), null);
  assert.equal(prepToken('', null), null);
});

test('only playing with sound and milestones on the three prep videos are reported', () => {
  assert.deepEqual(watchFromEvent({ name: 'vsl_unmute', videoId: 'prep-intro', value: 'play', position: 0 }), { video: 'intro', percent: 0 });
  assert.deepEqual(watchFromEvent({ name: 'vsl_milestone', videoId: 'prep-coaching', value: 50, position: 240 }), { video: 'coaching', percent: 50 });
  assert.deepEqual(watchFromEvent({ name: 'vsl_milestone', videoId: 'prep-agency-brain', value: 100, position: 88 }), { video: 'agency_brain', percent: 100 });
  assert.equal(watchFromEvent({ name: 'vsl_play', videoId: 'prep-intro', value: 'muted', position: 0 }), null);
  assert.equal(watchFromEvent({ name: 'vsl_chapter', videoId: 'prep-coaching', value: 'Who I am', position: 107 }), null);
  assert.equal(watchFromEvent({ name: 'vsl_milestone', videoId: 'sp-main', value: 50, position: 240 }), null);
  assert.equal(watchFromEvent({ name: 'vsl_milestone', videoId: 'prep-intro', value: '50', position: 36 }), null);
});

const ready = { video: 'coaching' as const, watched: true, name: ' Jessica Grey ', email: ' Jess@Agency.TEST ', signature: 'data:image/png;base64,iVBORw0KGgo=' };

test('a sign-off needs a name, an email, a signature and the box ticked', () => {
  assert.equal(signoffProblem(ready), null);
  assert.match(signoffProblem({ ...ready, name: '  ' }) ?? '', /name/);
  assert.match(signoffProblem({ ...ready, email: 'jess@agency' }) ?? '', /email/);
  assert.match(signoffProblem({ ...ready, signature: null }) ?? '', /Sign/);
  assert.match(signoffProblem({ ...ready, signature: `data:image/png;base64,${'A'.repeat(MAX_SIGNATURE_LENGTH)}` }) ?? '', /too detailed/);
  assert.match(signoffProblem({ ...ready, watched: false }) ?? '', /Tick the box/);
});

test('the sign-off is sent tidied, with the token only when there is one', () => {
  assert.deepEqual(signoffBody(token, ready), {
    action: 'signoff', token, video: 'coaching', watched: true, name: 'Jessica Grey', email: 'jess@agency.test', signature: ready.signature,
  });
  assert.equal('token' in signoffBody(null, ready), false);
});

test('submitting waits for Agency Brain to keep it and passes its answer on', async () => {
  const sent: { url: string; init: RequestInit }[] = [];
  const answer = (status: number, body: unknown) => (async (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  assert.equal(await submitPrepSignoff(token, ready, answer(200, { ok: true, id: 'x' })), null);
  assert.equal(sent[0].url, PREP_WATCH_URL);
  assert.equal(sent[0].init.keepalive, undefined);
  assert.equal(JSON.parse(String(sent[0].init.body)).email, 'jess@agency.test');
  assert.equal(await submitPrepSignoff(token, ready, answer(400, { error: 'Sign in the box.' })), 'Sign in the box.');
  assert.match(await submitPrepSignoff(token, ready, answer(500, 'oops')) ?? '', /could not be saved/);
  assert.match(await submitPrepSignoff(token, ready, (async () => { throw new Error('offline'); }) as unknown as typeof fetch) ?? '', /connection/);
  sent.length = 0;
  assert.match(await submitPrepSignoff(token, { ...ready, watched: false }, answer(200, { ok: true })) ?? '', /Tick/);
  assert.equal(sent.length, 0);
});
