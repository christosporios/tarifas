// A Twitch for your own machine, to try followers as passengers (docs/multiplayer.md) without an account, a key or a stream:
//   npx tsx tools/twitch.ts
// It prints the lines that the web has to be started with. Whoever logs in chooses who they are: kanali streams and is live for as long as this runs, xenos follows nobody, and the rest follow.
import { createServer } from 'node:http';

const PORT = +(process.env.PORT || 5199), HERE = `http://localhost:${PORT}`;
const PEOPLE = ['kanali', 'Giorgos_K', 'maria_live', 'Nikos92', 'eleni_gr', 'xenos'].map((name, i) => ({ id: String(1001 + i), login: name.toLowerCase(), display_name: name }));

createServer(async (req, res) => {
  const url = new URL(req.url!, HERE), q = url.searchParams, json = (v: unknown, status = 200) => (res.writeHead(status, { 'content-type': 'application/json' }), res.end(JSON.stringify(v)));
  let body = '';
  for await (const part of req) body += part;
  const me = PEOPLE.find((p) => p.login === req.headers.authorization?.replace('Bearer ', ''));
  if (url.pathname === '/oauth2/authorize') {
    const back = (o: Record<string, string>) => `${q.get('redirect_uri')}?${new URLSearchParams({ ...o, state: q.get('state') || '' })}`.replace(/&/g, '&amp;');
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(`<h1>Not Twitch</h1>${PEOPLE.map((p) => `<p><a href="${back({ code: p.login })}">${p.display_name}</a>`).join('')}<p><a href="${back({ error: 'access_denied' })}">No</a>`);
  }
  if (url.pathname === '/oauth2/token') {
    const code = new URLSearchParams(body).get('code');
    return json({ access_token: code ?? 'app' });
  }
  if (url.pathname === '/oauth2/revoke') return json({});
  if (url.pathname === '/helix/streams') return json({ data: !q.get('user_id') || q.get('user_id') === PEOPLE[0].id ? [{ type: 'live', user_id: PEOPLE[0].id }] : [] });
  if (!me) return json({}, 401);
  if (url.pathname === '/helix/users') return json({ data: [me] });
  if (url.pathname === '/helix/channels/followed') return json({ data: me.login === 'xenos' || q.get('broadcaster_id') !== PEOPLE[0].id ? [] : [{ broadcaster_id: PEOPLE[0].id }] });
  json({}, 404);
}).listen(PORT, () => console.log(`TWITCH_LOGIN=${HERE}\nTWITCH_API=${HERE}\nTWITCH_CLIENT_ID=here\nTWITCH_CLIENT_SECRET=here`));
