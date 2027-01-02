// Tells src/follow.rs how far this version has come, so that one that never reaches the street is not started for ever, and when nobody is disturbed by a newer one being fetched.
{
  const every = () => (45 + 45 * Math.random()) * 60e3, SAYS = 'Νέα έκδοση, έτοιμη στο επόμενο άνοιγμα', OLD = 'Το παιχνίδι άλλαξε και θέλει νεότερη εφαρμογή. Ως τότε παίζετε την προηγούμενη έκδοση.';
  let far = '', held = false, next = host.uptime() + every(), said = false; // each app at times of its own, and most releases are never fetched: only the last one before the next start counts
  const is = (what) => { if (what !== far) (far = what), host.follow(what); };
  setInterval(() => {
    const d = globalThis.dbg, now = host.uptime();
    if (!d) return;
    const where = d.newer.where(), menu = !!d.hud.mn;
    if (far !== 'good') is(!menu || d.licence.state === 'wait' ? 'good' : d.hud.mn.going ? 'pressed' : 'menu');
    const quiet = menu || (!!where?.free && !d.fares.talk.busy);
    if (quiet === held) (held = !quiet), host.follow(held ? 'hold' : 'go on');
    if (quiet && now > next) (next = now + every()), host.follow('look');
    if (!said && (host.follow('ready') || host.follow('old')) && (where?.at === 'menu' || (where?.still && where.calm && where.quiet))) (said = true), d.hud.toast(host.follow('ready') ? SAYS : OLD, 6);
  }, 1000);
  // for a switch in the game's settings
  globalThis.shell.follows = { get on() { return host.follow('is'); }, set on(yes) { host.follow(yes ? 'on' : 'off'); } };
}
