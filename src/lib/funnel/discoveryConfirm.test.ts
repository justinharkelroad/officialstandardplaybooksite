import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PREP_WATCH_URL } from './prepWatch';
import { confirmBody, confirmProblem, submitDiscoveryConfirm } from './discoveryConfirm';

const token = 'b'.repeat(32);
const ready = {
  attending: true, name: ' Izaa Alejo ', email: ' Iza@Agency.TEST ', agency_name: ' Alejo Insurance ', team_size: ' 4 ',
  goal: ' Stop losing renewals ', notes: '  ',
};

test('a confirm needs a name, an email, all four answers but the last, and the box ticked', () => {
  assert.equal(confirmProblem(ready), null);
  assert.match(confirmProblem({ ...ready, name: ' ' }) ?? '', /name/);
  assert.match(confirmProblem({ ...ready, email: 'iza' }) ?? '', /email/);
  assert.match(confirmProblem({ ...ready, agency_name: '' }) ?? '', /agency/);
  assert.match(confirmProblem({ ...ready, team_size: '' }) ?? '', /team/);
  assert.match(confirmProblem({ ...ready, goal: ' ' }) ?? '', /Agency Brain/);
  assert.match(confirmProblem({ ...ready, attending: false }) ?? '', /box/);
});

test('the confirm is tidied, carries the token only when there is one, and drops an empty last answer', () => {
  assert.deepEqual(confirmBody(token, ready), {
    action: 'confirm', token, attending: true, name: 'Izaa Alejo', email: 'iza@agency.test', agency_name: 'Alejo Insurance',
    team_size: '4', goal: 'Stop losing renewals',
  });
  assert.equal('token' in confirmBody(null, ready), false);
  assert.equal(confirmBody(null, { ...ready, notes: ' Call my cell ' }).notes, 'Call my cell');
});

test('sends to crm-prep-watch as plain text and reports what Agency Brain said', async () => {
  const sent: { url: string; init: RequestInit }[] = [];
  const answer = (status: number, body: unknown) => (async (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  assert.equal(await submitDiscoveryConfirm(token, ready, answer(200, { ok: true, id: 'x' })), null);
  assert.equal(sent[0].url, PREP_WATCH_URL);
  assert.equal((sent[0].init.headers as Record<string, string>)['Content-Type'], 'text/plain;charset=UTF-8');
  assert.equal(JSON.parse(String(sent[0].init.body)).action, 'confirm');
  assert.equal(await submitDiscoveryConfirm(token, ready, answer(400, { error: 'Type your agency’s name.' })), 'Type your agency’s name.');
  assert.match(await submitDiscoveryConfirm(token, ready, (async () => { throw new Error('offline'); }) as unknown as typeof fetch) ?? '', /connection/);
  assert.equal(sent.length, 2);
  assert.match(await submitDiscoveryConfirm(token, { ...ready, attending: false }, answer(200, { ok: true })) ?? '', /box/);
  assert.equal(sent.length, 2);
});
