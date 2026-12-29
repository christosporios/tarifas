// An admin who speaks on the wireless: who is let through, and who hears it. With a real server, because the city itself knows nothing of lines.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { WebSocket } from 'ws';
import { BASE, SOUND } from '../src/game/wire.js';

test('only whom the web has signed it for speaks as the base, and those on that channel hear it but not they themselves', { timeout: 60_000 }, async () => {
  process.env.SESSION_SECRET ||= 'a secret for the tests, which nobody else has';
  const { PLAYER, seal } = await import('../lib/guard'), { DESK, stamp } = await import('../lib/city'), port = 12_000 + (process.pid % 8000);
  const city = spawn(process.execPath, ['--import', 'tsx', 'server/index.ts'], { env: { ...process.env, DATABASE_URL: '', CITY_PORT: `${port}`, CITY_HOST: '127.0.0.1', CITY_FROM: '', CITY_RADIO: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
  const page = async (id: string, what = 'listen', n?: number) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/city`, { origin: 'http://127.0.0.1', headers: { cookie: `${PLAYER}=${seal(id, 'player')}` } }), got: any[] = [];
    ws.on('message', (d, binary) => got.push(binary ? [...(d as Buffer)] : JSON.parse(String(d))));
    await once(ws, 'open');
    const say = (m: object) => ws.send(JSON.stringify(m));
    say({ t: what, n });
    /** What came since we last asked, without what comes all the time. */
    const heard = async () => (await new Promise((ok) => setTimeout(ok, 250)), got.splice(0).filter((m) => Array.isArray(m) || ['air', 'mine', 'busy'].includes(m.t)));
    return { ws, say, heard };
  };
  try {
    for (let text = ''; !text.includes(`:${port},`); ) text += (await once(city.stdout!, 'data'))[0]; // now it listens
    const desk = await page('admin'), ear = await page('ear'), player = await page('player', 'join'), talk = (voice?: unknown, n?: number) => ({ t: 'talk', voice, n });
    for (const voice of [undefined, 7, 'x', stamp(), seal(String(Date.now() - 1), DESK), seal(String(Date.now() + 1e6), DESK)]) desk.say(talk(voice));
    player.say(talk(stamp(DESK))); // over the line of a game it is no use either
    desk.ws.send(Buffer.from([1, 2, 3]));
    assert.deepEqual([await desk.heard(), await ear.heard()], [[], []]);
    desk.say(talk(stamp(DESK))), desk.ws.send(Buffer.from([1, 2, 3]));
    const air = { t: 'air', licence: BASE };
    assert.deepEqual([await desk.heard(), await ear.heard()], [[air, { t: 'mine', ears: 1 }], [air, [SOUND, 1, 2, 3]]]);
    ear.say(talk(stamp(DESK))), ear.say({ t: 'over' }), ear.ws.send(Buffer.from([9])); // another admin
    assert.deepEqual([await ear.heard(), await desk.heard()], [[{ t: 'busy' }], []]);
    desk.say({ t: 'over' });
    assert.deepEqual([await ear.heard(), await desk.heard()], [[{ t: 'air', licence: null }], [{ t: 'air', licence: null }]]);
    const eye = await page('eye', 'watch'); // the panel's page of what was said: it is told all that is, and is nobody who listens
    await eye.heard(), desk.say(talk(stamp(DESK))), desk.ws.send(Buffer.from([4]));
    assert.deepEqual([await desk.heard(), await eye.heard()], [[air, { t: 'mine', ears: 1 }], [air, [SOUND, 4]]]);
    desk.say({ t: 'over' }), eye.ws.close(), await ear.heard(), await desk.heard();
    const third = await page('third', 'listen', 3), eye3 = await page('eye3', 'watch', 3), all = { ...air, all: true }, none = { t: 'air', licence: null }, send = async (n?: number) => {
      desk.say(talk(stamp(DESK), n)), desk.ws.send(Buffer.from([5]));
      const got = [await desk.heard(), await ear.heard(), await third.heard(), await eye3.heard()];
      desk.say({ t: 'over' }), await desk.heard(), await ear.heard(), await third.heard(), await eye3.heard();
      return got;
    };
    await third.heard(), await eye3.heard();
    assert.deepEqual(await send(1), [[air, { t: 'mine', ears: 1 }], [air, [SOUND, 5]], [], []], 'only on the first');
    assert.deepEqual(await send(0), [[all, { t: 'mine', ears: 2 }], [all, [SOUND, 5]], [all, [SOUND, 5]], [all, [SOUND, 5]]], 'on all');
    assert.deepEqual(await send(2), [[{ t: 'busy' }, none], [], [], []], 'the second is closed, and nobody on the first hears what was meant for it');
    desk.say({ t: 'channel', n: 3 }), await desk.heard();
    for (const n of [3, undefined]) assert.deepEqual(await send(n), [[air, { t: 'mine', ears: 1 }], [], [air, [SOUND, 5]], [air, [SOUND, 5]]], 'only on the third, also from a page that does not say so, and they do not hear themselves');
    // from the desk of another city, whose page only watches here (Far in src/game/desk.js)
    const far = async (n: number) => {
      eye3.say({ t: 'channel', n: n || 3 }), await eye3.heard();
      eye3.say(talk(stamp(DESK), n)), eye3.ws.send(Buffer.from([6]));
      const got = [await eye3.heard(), await ear.heard(), await third.heard()];
      eye3.say({ t: 'over' }), await eye3.heard(), await ear.heard(), await third.heard(), await desk.heard();
      return got;
    };
    assert.deepEqual(await far(1), [[air, { t: 'mine', ears: 1 }], [air, [SOUND, 6]], []]);
    assert.deepEqual(await far(3), [[air, { t: 'mine', ears: 2 }], [], [air, [SOUND, 6]]], 'the desk listens there too');
    assert.deepEqual(await far(2), [[air, { t: 'mine', ears: 0 }], [], []], 'the second is closed here: nobody hears it');
    assert.deepEqual(await far(0), [[all, { t: 'mine', ears: 3 }], [all, [SOUND, 6]], [all, [SOUND, 6]]]);
    third.ws.close(), eye3.ws.close(), desk.say({ t: 'channel', n: 1 }), await desk.heard();
    desk.say(talk(stamp(DESK))), await desk.heard(), desk.ws.close(); // the page is closed in the middle of a word
    assert.deepEqual(await ear.heard(), [air, { t: 'air', licence: null }]);
  } finally {
    city.kill();
  }
});
