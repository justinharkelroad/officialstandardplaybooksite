import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepToken, watchFromEvent } from './prepWatch';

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
