// What an ordinary passenger leaves on top of the fare. The rides of fares.js and a follower in the back of a streamer's cab (followers.js) both go by this, so that whoever raises it here raises it for both.
const LEAST = 0.22, LUCK = 0.12; // of the fare, for a ride without a fault, and how much more by chance
const FREE = 2.5; // stars, up to which nobody leaves anything
const RAIN = 1.3; // times as much for whoever was fetched in the rain
const MOOD = 0.15, WORST = -0.3, BEST = 0.6; // for every step of their mood, and how far that goes

/** Euros, in tenths. fare: what the way was worth. stars: how the ride was. luck: 0 to 1. */
export const leaves = (fare, stars, { wet, mood }, luck = Math.random()) => Math.round(fare * Math.max(0, (stars - FREE) / (5 - FREE)) * (LEAST + luck * LUCK) * (wet ? RAIN : 1) * (1 + Math.max(WORST, Math.min(BEST, mood * MOOD))) * 10) / 10;
/** The most that anybody could leave for such a ride. */
export const most = (fare, { wet }) => leaves(fare, 5, { wet, mood: BEST / MOOD }, 1);
