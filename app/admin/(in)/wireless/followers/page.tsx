import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import { list } from '@/lib/riders';
import { settled } from '@/lib/settings';
import { SITE } from '@/lib/site';
import { ready } from '@/app/twitch/login';
import { dropStreamer, followers } from '../../../actions';
import { Head } from '../../head';
import { Only } from '../../only';
import { n1 } from '../../say';
import { Sure } from '../../stories/sure';
import { Add } from './form';

export const metadata: Metadata = { title: 'Followers ως επιβάτες' };

/** The streamers who may pick up those who follow them (lib/riders.ts), and the switch that closes it all. */
export default async function Page() {
  await requireReader();
  const [all, s] = await Promise.all([list(), settled()]), on = s.riders === 'on', wants = [!ready() && 'λείπουν τα κλειδιά του Twitch', !s.radio && 'ο ασύρματος είναι κλειστός', !s.moderate && 'ο έλεγχος με AI είναι ανενεργός'].filter(Boolean);
  return (
    <>
      <Head title="Ασύρματος" />
      <div className="board">
        <section className="c5">
          <form className="form" action={followers}>
            <h2>Followers ως επιβάτες <span className="soft">{on ? 'ανοιχτό' : 'κλειστό'}</span></h2>
            <p className="soft">Οι εγκεκριμένοι streamers παίρνουν επιβάτες όσους τους ακολουθούν στο Twitch. Μιλούν ζωντανά με τη φωνή τους. Ισχύουν ο έλεγχος, οι προειδοποιήσεις και οι 48 ώρες του ασυρμάτου.{on ? ' Αν το κλείσετε, κλείνουν αμέσως όλες οι λίστες και όποιος είναι μέσα κατεβαίνει.' : ''}</p>
            {on && wants.length > 0 && <p className="bad">Δεν λειτουργεί τώρα: {wants.join(', ')}.</p>}
            <input type="hidden" name="to" value={on ? 'off' : 'on'} />
            <Only><button className={on ? 'plain' : 'go'}>{on ? 'Κλείστε το' : 'Ανοίξτε το'}</button></Only>
          </form>
          <Only><Add /></Only>
        </section>
        <section className="c7">
          <header><h2>Streamers</h2><span className="soft">{all.length || 'κανένας'}</span></header>
          {all.length ? <ul className="list">{all.map((o) => (
            <li key={o.login} className="item">
              <div>
                <p className="q">{o.name || o.login}</p>
                <p className="soft">{!o.ready ? 'Δεν έχει συνδέσει ακόμα το κανάλι του.' : o.open ? `Η λίστα είναι ανοιχτή, περιμένουν ${n1(o.waiting)}.` : 'Η λίστα είναι κλειστή.'} Followers που πήρε στο τελευταίο 24ωρο: {n1(o.rode)}.{o.out > 0 && ` Έχει αποκλείσει: ${n1(o.out)}.`}</p>
                <p className="soft"><a href={`/s/${o.login}`}>{SITE.replace(/^https?:\/\//, '')}/s/{o.login}</a></p>
              </div>
              <div className="act"><Only><form action={dropStreamer}><input type="hidden" name="login" value={o.login} /><Sure ask={`Να αφαιρεθεί: ${o.login}; Χάνεται και η λίστα με όσους έχει αποκλείσει.`}>Αφαίρεση</Sure></form></Only></div>
            </li>
          ))}</ul> : <p className="soft">Προσθέστε το κανάλι ενός streamer. Μετά στείλτε του το link του: το ανοίγει μία φορά ο ίδιος για να συνδέσει το κανάλι, και ύστερα το βάζει στο chat.</p>}
        </section>
      </div>
    </>
  );
}
