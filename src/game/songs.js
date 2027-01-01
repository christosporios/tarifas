// What the station ΕΛΕΥΘΕΡΟ plays (audio.js): music that whoever shows the game live on Twitch or YouTube may have in their picture, also if they earn money with it. The real stations of the dial get them into trouble there.
// All of it is by Loyalty Freak Music, who has given up every right in it: CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/. Nobody has to be named. The albums stand in the Internet Archive, where the files are from,
// and in the Free Music Archive (https://freemusicarchive.org/music/Loyalty_Freak_Music), and both say of each that it is CC0. Read on 1 Jan 2027.
// For a new one «free to listen to» is not enough, nor is a licence that forbids to earn money with it or to change it. Each was made like this, at the loudness of the other stations:
// ffmpeg -i in.mp3 -map 0:a -map_metadata -1 -af loudnorm=I=-14:TP=-1.5 -ar 44100 -b:a 112k public/songs/<name>.mp3
// Should anybody claim one of them all the same, take its line out.
const CHILL = 'https://archive.org/details/LoyaltyFreakMusicTOCHILLANDSTAYAWAKE20170923132621469';
const BEATS = 'https://archive.org/details/LoyaltyFreakMusic-INSTRUMENTALRBBEATSTOSINGORRAPON';
const MELODIES = 'https://archive.org/details/LoyaltyFreakMusicMELODIESWITHABEAT2018030251947223';
const POSITIVE = 'https://archive.org/details/LoyaltyFreakMusicPOSITIVEATTITUDE20170920175908839';
const ROLLER = 'https://archive.org/details/LoyaltyFreakMusic-ROLLERDISCODANCEDANCE';
export const SONGS = [
  { url: '/songs/sunglasses.mp3', title: 'Sunglasses', from: BEATS },
  { url: '/songs/grab-a-partner.mp3', title: 'Grab A Partner', from: ROLLER },
  { url: '/songs/chillin.mp3', title: 'Chillin with a drink at the club', from: CHILL },
  { url: '/songs/shoepop.mp3', title: 'Shoepop', from: MELODIES },
  { url: '/songs/friend-to-friend.mp3', title: 'Friend to friend', from: BEATS },
  { url: '/songs/people-are-spinning.mp3', title: 'People are spinning', from: CHILL },
  { url: '/songs/picnic.mp3', title: 'Go to the Picnic', from: POSITIVE },
  { url: '/songs/i-care.mp3', title: 'I care', from: BEATS },
  { url: '/songs/hangover.mp3', title: 'Hangover', from: MELODIES },
  { url: '/songs/take-a-break.mp3', title: 'Take A Break', from: ROLLER },
  { url: '/songs/monarch.mp3', title: 'Monarch of the street', from: CHILL },
  { url: '/songs/street-of-love.mp3', title: 'Street of love', from: POSITIVE },
];
