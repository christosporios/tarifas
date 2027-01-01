import assert from 'node:assert/strict';
import test from 'node:test';
import { aside, maybeDb } from './db';

test("the panel's questions have a connection of their own, so that players need not wait for them", async () => {
  process.env.DATABASE_URL = 'postgres://nobody@127.0.0.1:1/none'; // it connects only with the first question, and there is none here
  const most = async (d: ReturnType<typeof maybeDb>) => ((await d) as unknown as { $client: { options: { max: number } } }).$client.options.max;
  const [players, panel, later] = [maybeDb(), aside(maybeDb), aside(async () => (await null, maybeDb()))];
  assert.notEqual(await players, await panel);
  assert.equal(await panel, await later); // also after something was waited for
  assert.equal(await maybeDb(), await players);
  assert.deepEqual([await most(players), await most(panel)], [4, 1]);
});
