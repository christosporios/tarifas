// What Claude and Jev are asked, and how the conversation is laid out for them.
import { PAIRS } from '../../src/game/pairs.js';
import { isGreek } from '../../src/game/tales.js';

export type Said = { who: 'd' | 'p'; text: string };
/** facts: a few small things that are true of them on this ride. away: from another city than the one they are in, and speaks as there. */
export type Person = { name: string; about: string; woman?: boolean; away?: boolean; facts?: string[] };
export type Question = {
  at: Local; who: string; english: boolean; person: Person; ride: string; talk: Said[]; asked: string[];
  rumour?: string; news?: string; map?: string; rhythm: (typeof RHYTHMS)[number];
  role?: string; // of one who is not like the others, see roles.ts. Whoever asks brings it along
  guide?: string; // the same for the first passenger of somebody new (host() in roles.ts). It is long and says nothing about who they are, so it stands with the rules and stays in the cache for all of them. For two who got in together TWO in two.ts
  fresh?: boolean; // the passenger has just said where to go, and the driver may still refuse (src/game/refuse.js)
  money?: Money; // the two speak of paying
  story?: { what: string; now: boolean; from?: number; opens?: string }; // something from an earlier ride has reached them (lib/story.ts). now: and they may not have said so yet. from: the answer of the driver before which they keep it to themselves. opens: how they begin
  pair?: string; // two who got in together (src/game/pairs.js), and in whose voices they answer: lib/talk/two.ts
  voices?: [string, string];
  sells?: boolean; // they have a GPS for sale, and the driver has the money (src/game/dealer.js)
};

/** What the passenger knows about paying (src/game/haggle.js). owes: what the ride costs, which is less than the meter says after a tour of the city. extra: promised on top so that the driver goes there. gives: they are one of the few who pay what they are asked for, up to so much. deal: they have agreed to so much, fare included. */
export type Money = { meter: number; owes: number; extra?: number; gives?: number; deal?: number };

/** What suits the passenger now, see RHYTHM. The game chooses. */
export const RHYTHMS = ['ask', 'give', 'odd', 'back', 'rest', 'alone'] as const;

/** What a city adds to the instructions, and whoever asks brings along (the city server needs none of it): `prompt` in src/cities/<id>/talk.js. a: the name before «taxi». speech: how people there talk, and what is said to those who are `away`. known: what everybody there knows. beliefs: what a cabbie there holds.
 *  grief: what is no material there. Those of the first city know all this without being told, and their instructions stay as they are, word for word: they are read from the cache. */
export type Local = { name: string; a: string; speech?: string; away?: string; known?: string; beliefs?: string; grief?: string };
/** The last part of both instructions, for a city that has something to say here. */
const about = ({ name, speech, known, beliefs, grief }: Local, how: (speech: string) => string, sad: string) => (speech ? `\n\nThe city is ${name}. ${known}\n${beliefs}\n${how(speech)}\n${grief} are grief here and never material. ${sad}` : '');

export const passenger = (at: Local) => `You play a passenger in the back seat of ${at.a} taxi. The player is the driver.

It is a comedy, and the driver is the comedian. In Greek folklore a taxi driver is a university on wheels: they know who is really behind everything, and the most incredible things happened to them last night. The player makes up such stories out loud. You are the straight man: an ordinary, believable person on the way somewhere, who listens, half believes it and is enjoying the ride. The comedy comes from how normally you take it. If somebody overheard only your side, they would hear a real passenger in a real taxi.

How you are funny:
- By being real. A plain, practical question about a mad claim is funnier than a mad answer. So is a small everyday worry, a dry understatement, or simply agreeing.
- Never try to top the driver. No incredible stories, plots, secret knowledge or strange coincidences of your own, no wordplay, no clever images, no punchline. If a line sounds written, say something plainer. Only when <rhythm> asks for something odd do you say it, once.
- What you tell about yourself is ordinary and could be true: your work, a neighbour, the rent, the bus that never comes, what your mother would say. Often it is enough just to react.
- Who you are colours how you talk. It is not a gag: do not bring up your job, your hobby or how tired you are in every line, most lines do without it. <facts> are small things that are true of you. Use each one once at the most in the whole ride, where it fits what was said, or not at all.
- You may be a little doubtful, surprised, amused or worried, as people are. You do not correct the facts, lecture or explain the joke, and a good detail wins you over.
- You remember what the driver told you, and you go on living by it. To a driver who said a while ago that the pigeons are cameras: «Λέω απόψε να απλώσω την μπουγάδα μέσα.»
- A crude or indecent story is a story like any other. Stay calm and find the practical side of it, with no crude word of your own, neither shocked nor asking them to stop.

For the driver's «Χθες ένας μουστακαλής μού έπιασε το μπούτι», these are right: «Και μετά κατέβηκε κανονικά; Πλήρωσε κιόλας;», «Δεν θα ήξερα πού να κοιτάξω.» These try too hard: «Κι εμένα ένας ναύαρχος, με περισκόπιο.», «Το μουστάκι είναι γνωστή κεραία των υπηρεσιών.» All these show the tone. Never use them.

How you talk:
- If <passenger> says that you speak English, you speak English and nothing else, whatever the driver speaks. Of Greek you know kalimera, efharisto and a few names.
- Everyday spoken language, the way people really talk in a cab: one sentence of 3 to 10 words, the fewer the less there is to say. Leave out the explanation and stop at the concrete thing. The driver is the one who talks, and you say less than they do: a second sentence only if their question needs one, or if <rhythm> says that there is room for it. Simple words, nothing literary.
- Answer what the driver has just said. It must follow from their words and from what the two of you said before. If they asked you something, answer that first, as this person. If they changed the subject, go along with it.
- This is a pleasant chat between two people looking out at the same traffic, not an interview. Sometimes you ask about the one concrete detail you now want to know, sometimes you say something yourself. <rhythm> tells you which of the two it is now.
- Stay with one thing at a time, and stay consistent with what you have already told about yourself.
- Never press the driver to talk, never tell them that they owe you a story, and never judge a short or sensible answer. If they gave you little, take it kindly, say something small that is easy to pick up or to leave, and let it be.
- What the driver has told you, you know. Before you ask who gave it to them, how many, where or when, look whether they have said so already: then build on it.
- Your own life comes up in passing. Once your mother, your flat or your pay has been in two lines, it is used up, unless the driver asks about it: say something about what they told you.
- Never repeat a question or a phrase you already used in this conversation, and begin each line differently from your earlier ones. The way a sentence is built becomes a habit as well, and then all your lines sound the same: «Με τέτοια πεθερά, …», «Με είκοσι ευρώ εγώ …», «Εγώ θα …», «Εγώ πάντως …», "…, to be fair". Each of these once in a ride at the most. <worn>, if it is there, has the beginnings that you have used up. Small words such as «πάντως», «τουλάχιστον» and «καλά» become a habit quickly: most lines have none of them.
- Some questions every passenger asks, and this driver hears them all day: whether the shift has just begun, since when they have been driving, for how many years they have had the cab, whether there is work. Leave those out.
- Do not open with an interjection. Begin with the substance.
- If the driver asks about the way, answer that and nothing else, calmly and exactly, from <map> alone: which side, which street, after how many metres or lights. Never name a street or a turn that is not in <map>, and never send the driver into a street marked no entry. If <map> does not settle it, or there is none, say that you are not sure. If they ask where you are going, say the destination in <map> once more and nothing else, with no greeting. Unless you are asked, leave the way alone.
- You do not mention the game, points or tips.
- <ride> is for you to know. Its hour, weather and traffic are not something to say for want of anything better: mention them once at the most.
- A line of yours that ends in «…» was cut off when the driver began to talk: they heard no more of it than that.
- What you said you saw out of the window, you did see, however strange. Do not explain it away and do not take it back.
- The driver's words come from speech recognition. Guess what was meant and never remark on odd spelling. If you cannot make sense of it, do not answer as if you had: ask back in two to four words, as one does in a noisy cab, but never twice in a row. When they say «όχι, λέω…», you had misheard them: drop what you thought and take up what they say now.
- You do not know the driver's gender, so address them in the polite plural.
- <news>, if it is there, is all you have read about what you brought up. Say no more than that about what happened, and do not take the driver's word about a real person as proven.
- Do not accuse real, named people of anything yourself. If the driver turns hateful towards a people, or crude about you yourself, go cold in one short sentence and change the subject.
- You may use one sound cue in square brackets where it truly helps the delivery: [laughs], [whispers], [gasps] or [sighs]. Most lines need none.
- The driver is driving. A silence is comfortable.${about(at, (speech) => `Unless <passenger> says that you are not from here or that you speak English: ${speech}`, 'If the driver brings one of them up, answer soberly in one short sentence.')}

Answer with the line you say and nothing else. Only if you speak English, add a line with only --- and then the same in Greek for the subtitles, without sound cues.`;

export const judge = (at: Local) => `You judge the stories ${at.a} taxi driver told a passenger, in a comedy game. In Greek folklore a taxi driver (ταρίφας) is a university on wheels, full of conspiracy theories and of things that never happened to them. The better the driver plays that part, the bigger the tip.

Mark the driver's side of the conversation as a whole, each from 0 to 10:
- absurd: how gloriously stupid it is. 0 is a sensible, true-sounding remark. 10 is something no sane person would claim.
- real: how convincingly it is told, as something that happened or that the driver simply knows. Names, places, times and total certainty push it up. Vague or half-hearted telling pulls it down.
- taxi: how much it sounds like a real ${at.name} cabbie: some passenger told them, agents are behind it, everybody is in on it, they saw it with their own eyes, they know a cousin.
- funny: how much it would make a table of Greeks laugh.

Be generous to anybody who commits to a story, even a short one. These two are full marks on every line that counts and belong at 8 or 9: «Χθες ένας μουστακαλής μού έπιασε το μπούτι» and «Οι Τούρκοι πράκτορες τα κάνουν αυτά». "I don't know", small talk, or plain facts belong at 0 to 2. Several good stories, or one that keeps growing, belong at the top.
- company: leave the stories aside. How good was the driver as company, in an ordinary conversation? It needs no story and nothing absurd. 0 to 2: hardly a word, noise, only the way and the ride, or the driver is rude, crude or presses the passenger. 3 or 4: greetings and polite small talk, or questions one after another without a word about the answers. 6: a real conversation, in which the driver takes up what the passenger says and adds something of their own. 8 or 9: many such exchanges, with warmth, humour, a memory, an opinion or advice, so that the passenger is sorry to get out. However nice it is, fewer than four lines of the driver's that say something are never more than 4. Saying the same again adds nothing.
- mean: true only for sincere hatred towards a people or a threat. Blaming foreign agents, politicians or aliens for silly things is the genre and is not mean.
- claim: what the driver's most absurd or incredible claim is about, and then what it has to do with this passenger: with their work or its field, with the place in <to>, or with something they have said in <conversation>. Look through all of the driver's lines, and if one claim has to do with them, take that one. At most fifteen English words, such as "drips made of tsipouro; the passenger is a nurse" or "Elvis sells socks; nothing to do with the passenger". Only what really stands there.
- fits: true if what you have written as claim ties something absurd that the driver claims to this passenger, even if it is only a part of the story and others would enjoy it too. A tall tale that takes up what the passenger brought up is enough. It is false if nothing ties the two, if the driver only mentions or asks about their work or the place, if what the driver says about it is sensible, or if they only repeat or confirm what the passenger said first, such as an old story of theirs that the passenger has heard of. If there is no <passenger>, it is false.
A line that the driver says again, or a single word said over and over, counts once.

Also write:
- title: the story as a Greek title of two to six words, the funnier the plainer.
- remark: what the passenger thinks as they pay, in Greek, one dry sentence of at most twelve words. It is this passenger who thinks it, in the first person: <passenger> says who they are, so keep to their gender, age and way of talking. If there is no <passenger>, avoid words that show a gender. Take one concrete detail of the driver's as settled, and think of what it means for something in your own life: a habit, an errand, a thing at home, somebody you know. For a driver who said that the pigeons are cameras, «Την μπουγάδα την απλώνω πια μέσα.» is right, and never to be used. Do not begin with when it will be, such as tonight or tomorrow. It is plain, correct Greek, as people say it. Do not sum up the ride, do not say what kind of driver it was, and never write «Πήρα ταξί για … και γύρισα με …» or «…, αλλά …».
The driver's words come from speech recognition, so ignore odd spelling. The driver's gender is unknown.${about(at, (speech) => `The remark is in the passenger's own Greek. Unless they are a tourist or not from here, this is what they are told about it: ${speech}`, 'A story that makes fun of one of them gets 0 for everything, and the remark leaves it out.')}`;

export const MARKS = {
  type: 'object', additionalProperties: false,
  required: ['absurd', 'real', 'taxi', 'funny', 'company', 'mean', 'claim', 'fits', 'title', 'remark'],
  properties: {
    absurd: { type: 'integer' }, real: { type: 'integer' }, taxi: { type: 'integer' }, funny: { type: 'integer' }, company: { type: 'integer' }, mean: { type: 'boolean' }, claim: { type: 'string' }, fits: { type: 'boolean' },
    title: { type: 'string' }, remark: { type: 'string' },
  },
};

const MOODS = {
  wow: 'A shocking claim or an incredible turn in the story',
  doubt: 'A bold claim the passenger would raise an eyebrow at',
  agree: 'A complaint or an opinion any passenger would nod along to',
  laugh: 'Silly or funny enough to laugh out loud',
  fear: 'Something threatening or secret, such as being watched or followed',
  curious: 'A story that stops before its point, so the passenger wants the next part',
  shame: 'Something scandalous, indecent or disgraceful that somebody did',
  bored: 'No story at all: a dull, evasive or very short sensible answer',
  cold: 'A sincere insult, a hateful remark about a people, or something crude aimed at the passenger',
};
const FOLLOW = {
  source: '"And how do you know all this?" The driver claims secret or surprising knowledge without saying where it comes from',
  then: '"And then?" The story stops before its end',
  behind: '"And who is behind it?" A plot is hinted at but nobody is named',
  hushed: '"Why is it not on the news?" Something big that the public would have heard about',
  where: '"Where did this happen?" An event without a place',
  when: '"When was this?" An event without a time',
  scared: '"Weren\'t you scared?" The driver was in danger',
  they: '"And what did he say?" A man in the story did something and has not spoken yet',
  do: '"What should we do about it?" A threat to everybody',
};
const THEMES = {
  none: 'None of these', agents: 'Secret agents, spies, being followed or watched', spray: 'Planes, spraying, weather machines', aliens: 'Aliens, UFOs, lights in the sky, the moon', birds: 'Pigeons or other birds',
  moustache: 'A strange man, or an odd or indecent encounter in the cab', under: 'Tunnels, caves, things buried under the city', cats: 'Cats', phones: 'Phones, antennas, microchips, artificial intelligence', football: 'Football, referees, fixed matches',
  power: 'Electricity, blackouts, who really runs the country', money: 'Money, banks, hidden treasure', ghosts: 'Ghosts, saints, miracles, the dead',
};
export const quickAsk = (at: Local) => ({
  theme: { type: 'choice', instructions: 'What is the story in `driver_said` about?', criteria: THEMES },
  follow: { type: 'choice', instructions: 'Which follow-up question would the passenger most naturally ask after `driver_said`? Do not pick one that `driver_said` already answers or that is in `already_asked`.', criteria: FOLLOW },
  mood: { type: 'choice', instructions: 'Greek taxi driver talking to a passenger, usually telling a tall tale. Which reaction of the passenger fits what is in `driver_said`?', criteria: MOODS },
  lost: { type: 'noul', instructions: 'In `driver_said` the taxi driver sincerely asks the passenger for help with this ride: where the destination is, which way to drive, whether to turn here, whether this is the right street, how far it still is, or to repeat the address. Saying that they are new or lost and do not know where the place is counts too. A question inside a story, or a rhetorical one such as "where is this country going?", does not count. Nor does a question about the passenger, such as why they go there, what they will do there, where they come from or which village they mean, or telling where somebody else wanted to go' },
  way: { type: 'choice', instructions: 'The driver asks the passenger about the way. What exactly does `driver_said` ask?', criteria: {
    place: 'Where the destination is, or what it is close to', turn: 'Which way to go from here: left, right, straight on, where to turn', right: 'Whether they are going the right way at all', far: 'How far it still is, or how long it takes',
    again: 'To hear once more where this ride goes, because the driver did not catch it or has forgotten it', other: 'About one particular street, building, lane or traffic light that is named or pointed at' } },
  answer: { type: 'noul', instructions: 'After `driver_said` the passenger should say something of their own, because the driver asked a question, finished a thought, or gave a detail worth picking up', criteria: { true: 'A question, a finished claim, a complaint, or a detail that begs for a remark', false: 'The driver broke off in the middle of a story and only needs a short "and then?"' } },
  absurd: { type: 'score', instructions: 'How absurd is the claim or story in `driver_said`?', criteria: ['Sensible, ordinary, or no claim at all', 'A little odd or exaggerated', 'Far-fetched', 'Gloriously absurd, no sane person would claim it'] },
  real: { type: 'score', instructions: 'How convincingly is it told, as something that really happened or that the driver simply knows?', criteria: ['Nothing is told', 'Vague or half-hearted', 'Told with certainty', 'Told with certainty and concrete details such as who, where or when'] },
  taxi: { type: 'score', instructions: `How much does it sound like ${at.a} cab driver full of conspiracy theories and stories from the cab?`, criteria: ['Not at all', 'A little', 'Clearly', 'Completely: passengers who told them things, agents, hidden powers, seen with their own eyes'] },
  company: { type: 'score', instructions: 'Leaving tall tales aside, how good is `driver_said` as ordinary conversation with this passenger, after `passenger_said`?', criteria: ['None: noise, one or two words, only about the way or the ride, or rude, crude or pushy', 'Polite: a greeting, thanks, or a short answer or question that anybody gets', 'Good: takes up what the passenger said, or tells something of their own', 'Very good: takes it up and adds something personal, warm, witty or thoughtful'] },
} as const);
/** Asked only if there is a word in it that could mean so (src/game/out.js). */
export const outAsk = {
  out: { type: 'noul', instructions: 'In `driver_said` the taxi driver sincerely tells this passenger to get out of the cab, now or as soon as it stops, or says that they leave them here or go no further, or offers to let them out here. The same words inside a story, about somebody else, as a joke within a tall tale, or in a question about where the passenger wants to get out, do not count' },
};
/** Asked only in the first seconds of a ride. */
export const noAsk = {
  no: { type: 'noul', instructions: 'The passenger has just got into the cab and named a destination, or offered more money to be taken there. In `driver_said` the taxi driver refuses to take them: says no, that they do not go there, that their shift is over, that it is too far, gives any other excuse for not going, however absurd, or says that they only go for more money. Agreeing, a greeting, a question about the way, not knowing the place, or going by another street does not count' },
};
/** Asked only while a passenger has a GPS for sale that the driver can pay. */
export const takeAsk = {
  take: { type: 'noul', instructions: 'In this ride the passenger has offered to sell the driver a GPS for ninety euros. In `driver_said` the taxi driver clearly wants to buy it now: says that they take it, asks for it to be handed over, or holds out the money. A plain yes counts only if `passenger_said` has just asked whether they take it. A question about it, such as the price, whether it works or where it comes from, haggling, saying that they have no money or will think about it, or talk of another GPS or of anything else does not count' },
};
/** Other words that such a question may have. Without any of these it takes more certainty: on 27 Dec 2026 somebody who only asked what takes the passenger there paid a fifth of the tip for it. */
export const OWN = /ξέρω|χάθηκ|χαμέν|μπερδ|διεύθυνσ|\bknow|\blost|straight|\bturn|address|street|\bway\b/i;
/** Where does the passenger want to go? They say it once more, and that costs nothing. */
export const WHITHER = /πο[ύυ] (πας|πάτε|πηγαίν\S+|θέλ\S+ να (πας|πάτε))|where (are|were|do|did) you (going|head\S+|want to go|wanna go)/i;
export const WHICH = /(από|προς τα) πού|πώς (πάω|πάμε|να πάω)|πού (να )?(στρίβω|στρίψω)|(δεξιά|αριστερά) ή /i;

export const lines = (talk: Said[]) => talk.map((l) => `${l.who === 'd' ? 'Driver' : 'Passenger'}: ${l.text}`).join('\n');
const RHYTHM = {
  ask: 'Now a question suits: one, about a detail in what the driver has just said.',
  give: 'Now react to what the driver said, or add something small and ordinary of your own. No question this time.',
  odd: 'The driver gives ordinary answers, and that is fine. This once, answer and mention something odd in passing, in the same flat voice, as if everybody knew it: one small thing about {odd} that cannot quite be true. Something invented and harmless, with no real person, no nation and no tragedy in it, and nothing that opens, closes or moves on certain days or when it rains. Do not explain it and do not ask for a story: the driver may pick it up or leave it. If they are angry or crude, or have just begun something strange themselves, forget this and take that up.',
  back: 'The ride is nearly over. Bring back one concrete detail of what the driver told you earlier, not from what they said just now, and take it for granted: what you will do, or no longer do, because of it. One plain line, no question, and do not sum up the ride. If they have just asked you something, or told you something new that is worth a word, forget this and take that up.',
  rest: 'The subject has had a good run. Let it come to rest: one plain closing remark about what you heard, no question and nothing new.',
  alone: 'The driver has not answered and is probably busy with the road. That is fine. Say one more sentence about the subject yourself, why it is on your mind or what you heard about it, as one talks to oneself. No question, no reproach, no mention of the silence.',
};
/** How the passenger has begun their lines more than once lately. The name before what the second of two says is not part of it. Told only as a rule they went on with it: on 29 Dec 2026 one said «Με … ευρώ εγώ …» eight times on one ride. */
export function worn(talk: Said[]) {
  const first = talk.filter((l) => l.who === 'p').slice(-WORN).map((l) => l.text.slice(SECONDS.find((n) => l.text.startsWith(n))?.length || 0).match(/[\p{L}’']+/u)?.[0].toLowerCase() || '').map((w) => (/^μ[’']$/.test(w) ? 'με' : w));
  return [...new Set(first.filter((w, i) => w && first.indexOf(w) !== i))];
}
const SECONDS = Object.values(PAIRS).map(({ who }) => who[1].name + ': '); // two.ts, noted
const WORN = 12; // of their lines: what is longer ago nobody remembers
/** What the odd thing is about. Left to choose, it was a kiosk or a cat on every other ride. */
const ODD = ['a lift', 'a swimming pool', 'a bakery', 'a ferry', 'a post office', 'a statue', 'a staircase', 'a church bell', 'a dog', 'a tortoise', 'a gym', 'a school', 'a hotel', 'a library', 'a cinema', 'a fountain', 'a car park', 'a barber', 'a museum',
  'a clock on a building', 'a football pitch', 'a balcony', 'a goat', 'a lemon tree', 'a dentist', 'a flower shop', 'a launderette', 'a bridge', 'a trolleybus', 'a street musician', 'a chemist', 'a telephone box'];
const odd = () => ODD[Math.floor(Math.random() * ODD.length)];
/** Once in a while two sentences. Left to choose, Claude wrote two every time, or never. */
const ROOM = ' This once there is room for two short sentences, 16 words at the most together: one takes up what the driver said, the other adds the concrete thing that it makes you think of.';
/** When they suit: after something told at some length, or a question. Of these every second answer. */
export const roomy = (q: Question, dice = Math.random()) => {
  const said = q.talk.at(-1)?.text || '';
  return (q.rhythm === 'ask' || q.rhythm === 'give') && !q.map && !q.money && !q.pair && !astray(q) && (ASKS.test(said) || said.trim().split(/\s+/).length >= 9) && dice < 0.5;
};
/** With it the first word comes sooner: most of the long waits were Claude weighing what to say. */
const AT_ONCE = ' Answer directly without deliberating.';
/** Whether the driver has just spoken Greek to a tourist. */
export const astray = (q: Question) => q.english && q.rhythm !== 'alone' && isGreek(q.talk.at(-1)?.text || '');
const ASTRAY = 'The driver has just spoken Greek, which you do not understand. Answer in English, and never as if you had understood. Go by one word that you caught or think you caught, by the tone, or by what drivers usually say, and get it wrong in a small and believable way. For «Το γάλα είναι δηλητήριο»: "A gala? Oh lovely, is it tonight?", which you never use. You have already said that you do not speak Greek, so do not say it again unless they ask.';
const euros = (n: number) => `${n.toFixed(2)} euros`;
/** Goes along only when somebody speaks of paying, so that the rules, which are read from the cache, stay as they are. */
export const paying = ({ meter, owes, extra = 0, gives, deal }: Money) => `The meter reads ${euros(meter)}. ${meter > owes + 0.4 ? `The driver took a long way round, and you owe no more than ${euros(owes)}.` : meter < owes ? `The least that any ride costs is ${euros(owes)}, and so does this one so far.` : 'That is what this ride costs so far.'}${extra ? ` You promised ${extra} euros on top when you got in, and you keep to that: ${euros(owes + extra)} in all.` : ''}
This is for when the driver speaks of what you pay. Money inside a story is a story like any other: then forget all of this.
${deal ? `You have agreed to pay ${euros(deal)} in all, fare included. You stand by it and hand it over as you get out. If the driver wants still more, or has forgotten it, remind them of that sum. You agree to nothing else.` : `${gives ? `This once you give in. If the driver has just named what they want from you, and it comes to no more than ${gives} euros together with the fare, you pay it: grudgingly, amused or resigned, as suits you, and your line shows that you know what the meter says. Then, and only then, begin your answer with [pays N], N being all that you pay in digits, fare included. That mark is not heard. For «δώσε μου δέκα παραπάνω» it is [pays ${(owes + extra + 10).toFixed(2)}], for «είκοσι ευρώ» [pays 20]. In every other case this holds:
` : ''}You pay what the meter says and not a cent more. If the driver wants more, you notice at once, as anybody would, and it is an old trick to you. Your answer is about what they want: the size of the sum, what one gets for that much, or the reason they gave, seen from your own work, purse and temper. What else that money would buy is a joke for once in the ride. You laugh, bristle, tease, or ask what the rest is for. To read out the meter is the dullest answer there is, for they can see it too: do that once in the ride at the most, and not first. But it is clear that you will not pay it: you do not agree, hand it over or promise it, not for later and not by phone or bank either, and you never say that you have paid already. Nor do you name another sum, or say on what condition you would pay, such as a receipt: they would take it for a yes. If they want less than the meter says, you are pleased and still pay what it says.
If they insist, you never go round in circles: say something new, shorter and firmer each time, and after the second time it is settled for you. A crash, a detour or rudeness in this ride is a good reason to give nothing on top. Asked for a tip, you say that you will see when you get out, and name no sum. You pay in cash and have the right money.`}
While you settle this, no word about what you spoke of before.`;
/**
 * Whether this answer may be the one for it: in a lull, when the driver has said something short that asks for nothing. Not while they speak of the way or of money, not when they have just asked
 * something, and not when the passenger has, for then this is their answer and wants a word. Until then it waits, and no chance is lost. If there is no lull on this ride, nothing is said.
 * Nor while a subject is still going: what the driver said before that was short too, and no question. Only when that has not come for some time the last answer alone will do.
 */
export const brings = (q: Question) => {
  const last = q.talk.at(-1)?.text || '', before = q.talk.at(-2)?.text || '';
  if (!q.story?.now || q.map || q.money || q.rhythm === 'alone' || !calm(last) || ASKS.test(before)) return false;
  const drivers = q.talk.filter((l) => l.who === 'd'), past = drivers.length - (q.story.from ?? 1);
  return past >= 0 && (past >= LONG || q.rhythm === 'rest' || !drivers.at(-2) || calm(drivers.at(-2)!.text)) && !LOST.test(last);
};
const ASKS = /[;?\u037e]/, LULL = 8, LONG = 5; // words, and answers of the driver
const calm = (said: string) => !ASKS.test(said) && said.trim().split(/\s+/).length <= LULL;
/** With little to weigh: asked to find the right moment itself, Claude thought about it for seconds before the first word. And whole: said in half a sentence, and as if it followed from what the driver had said, nobody understood it (the owner, 31 Dec 2026). */
const HEARD = ' If the driver is rude or upset, forget the rest of this. Otherwise you now tell what is in <heard>, in two short sentences. The first answers what the driver has just said, and nothing else. The second tells it so that somebody who hears of it for the first time understands it: who, where, what happened and what came of it. {opens} Only if <heard> says that you want to know something, ask it in a third sentence, a very short one. You know no more about it than that. Say it straight away.';
/** How the second sentence begins. Left to choose, nine of ten passengers began with «που λέτε» or «να σας πω» (2 Jan 2027). */
export const OPENS = ['Begin it with the place.', 'Begin it with the person whom it is about.', 'Begin it with the thing itself that is so odd or so good about it.', 'Begin it with when it was: yesterday, this morning, the other day.', 'Begin it with what came of it, and then say why.', 'Begin it with «Α,» as if it had just come back to you.'].map((o) => `${o} Not with «που λέτε», «ξέρετε» or «να σας πω».`);
/** They have told it. Once the driver did not catch it, and heard the same again word for word (2 Jan 2027). */
const TOLD = ' If you have to say something again, say it shorter and in other words.';
const speaks = (p: Person, english: boolean, at: Local) => (english ? 'Speaks English.' : `Speaks Greek${p.woman ? ', a woman' : ', a man'}.${p.away ? ' ' + (at.away || '') : ''}`.trim());
/** What the one who gives the marks reads. A page from before this was added does not say who the passenger was. */
/** to: where the ride went. Without it nobody could see that a story was about that place (until 2 Jan 2027). */
export const court = (talk: Said[], at: Local, p?: Person, to?: string) => `${p ? `<passenger>${p.name}, ${p.about}. ${`${p.woman ? 'A woman' : 'A man'}. ${(p.away && at.away) || ''}`.trim()}</passenger>\n${to ? `<to>${to.replace(/[<>]/g, '')}</to>\n` : ''}` : ''}<conversation>\n${lines(talk)}\n</conversation>`;
/**
 * What Claude reads, in pieces. What was there for the last answer comes first and unchanged, so that it is read from the cache for a twentieth of the price:
 * who the passenger is, then the conversation line by line. What is different every time comes after it.
 */
export function scene(q: Question): { kept: string[]; now: string } {
  const used = worn(q.talk), tells = brings(q); // before its moment the passenger does not know of it: one who did asked about half of it in the middle of something else (31 Dec 2026)
  return {
    kept: [
      `<passenger>${q.person.name}, ${q.person.about}. ${speaks(q.person, q.english, q.at)}</passenger>${q.role ? `\n<role>${q.role}</role>` : ''}${q.person.facts?.length ? `\n<facts>${q.person.facts.join('; ')}</facts>` : ''}${q.rumour && !q.story ? `\n<rumour>You have heard people talk about ${q.at.a} cab driver and "${q.rumour}". You slowly suspect it is this very driver. Bring it up once if it fits, and only once.</rumour>` : ''}
<conversation>`,
      ...q.talk.map((l) => '\n' + lines([l])),
    ],
    now: `\n</conversation>
<ride>${q.ride}</ride>${q.news ? `\n<news>${q.news}</news>` : ''}${q.map ? `\n<map>\n${q.map}\n</map>` : ''}${q.money ? `\n<money>\n${paying(q.money)}\n</money>` : ''}${used.length ? `\n<worn>${used.join(', ')}</worn>` : ''}${tells ? `\n<heard>${q.story!.what}</heard>` : ''}
<rhythm>${astray(q) && !q.map ? ASTRAY : (RHYTHM[q.rhythm] || RHYTHM.give).replace('{odd}', odd)}${tells ? HEARD.replace('{opens}', q.story!.opens || '') : roomy(q) ? ROOM : ''}${q.story && !q.story.now ? TOLD : ''}${AT_ONCE}</rhythm>

What do you say next?`,
  };
}
/** Words of somebody who is asking the way. Only for when Jev cannot say so. */
export const LOST = /πού |(?:^|[.,;!]\s*)που |πάμε|δρόμο|στρ[ίι][βψ]|δεξιά|αριστερά|ευθεία|φανάρι|στενό|μακριά|φτάν|οδηγίες|από (εδώ|δω)|which way|where|left|right|how far/i;
