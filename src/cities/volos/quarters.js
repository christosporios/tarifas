// The parts of Volos that one knows without reading a street sign: which look each has (src/world/quarters.js), where it is, and what it does in its own way. A place belongs to the first ring it is in.
import { EXARCHIA, KOLONAKI, KOUKAKI, MIKROLIMANO, PASALIMANI, PLAKA, PORT, SMYRNI } from '../../world/looks.js';

const SEA = 0x1f5f86, CREAM = 0xf1e8d6, WHITE = 0xf4f3ee, BRICK = 0xb4482f;
/** Frost comes down from Πήλιο: nobody plants a palm in a back street. */
const palms = 0;

export default [
  // the seafront: cafés one beside the other, and τσιπουράδικα towards Άγιος Κωνσταντίνος
  [PASALIMANI, [[-560, -20], [-420, 20], [-200, 150], [60, 250], [330, 380], [420, 430], [420, 600], [-600, 200]], {
    palms, paint: [0xefe8da, 0xe6dcc8, 0xd9d2c2, 0xf3eee3, 0xcfd8dc, 0xe9ddc6], awnings: [0.8, [CREAM, WHITE, SEA, CREAM, 0x7a8a94], false],
    dishes: [['ΚΑΦΕΣ', 'φρέντο', 'με θέα', 'την Αργώ'], ['ΣΗΜΕΡΑ', 'λουκουμάδες', 'με μέλι', 'Πηλίου'], ['ΒΑΦΛΑ', 'με σοκολάτα', 'και βόλτα', 'μετά']],
  }],
  [MIKROLIMANO, [[420, 430], [720, 480], [900, 640], [900, 860], [420, 760]], {
    palms, paint: [0xe8d5a8, 0xdcb27c, 0xefe3cb, 0xd99a6c, 0xe6c79a, 0xcfc4ae], awnings: [0.7, [SEA, WHITE, CREAM, BRICK], true],
    dishes: [['ΤΣΙΠΟΥΡΟ', 'με ή χωρίς', 'ο μεζές', 'έκπληξη'], ['ΣΗΜΕΡΑ', 'γαρίδα', 'καλαμάρι', 'μύδια σαγανάκι'], ['ΜΕΖΕΔΕΣ', 'γαύρος', 'χταπόδι', 'κι άλλο ένα']],
  }],
  // Παλαιά: the old quarter by the station, sheds and small houses, with τσιπουράδικα in them
  [PORT, [[-1420, -420], [-1050, -440], [-720, -240], [-760, -60], [-1300, -80]], { dishes: [['ΤΣΙΠΟΥΡΟ', 'με γλυκάνισο', 'ή χωρίς', 'αυτό ρωτάνε'], ['ΣΗΜΕΡΑ', 'σπετζοφάι', 'σουπιά', 'και βλέπουμε']] }],
  // the shops: Ερμού, Δημητριάδος and Ιάσονος
  [KOLONAKI, [[-440, -130], [-240, -160], [120, 40], [520, 280], [520, 430], [330, 380], [60, 250], [-200, 150], [-420, 20]], { palms, paint: [0xefe6d4, 0xe8dac0, 0xf2ece0, 0xdcd4c4, 0xd6cfc2, 0xecdcc0] }],
  // the students of the engineering schools
  [EXARCHIA, [[-1950, -120], [-1420, -20], [-1420, 260], [-1950, 260]], { sheets: [['ΣΗΜΕΙΩΣΕΙΣ', 'από όποιον πέρασε'], ['ΕΝΟΙΚΙΑΖΕΤΑΙ', 'δέκα λεπτά από θάλασσα']] }],
  // Νέα Ιωνία: low houses in straight rows, which refugees built
  [SMYRNI, [[-2100, -1950], [-1000, -1950], [-820, -1300], [-1150, -1000], [-2100, -1250]]],
  // the villages on the slope
  [PLAKA, [[2650, -4950], [3750, -4950], [3750, -4050], [2650, -4150]]],
  [PLAKA, [[3900, -3700], [4600, -3700], [4600, -2950], [3900, -2950]]],
  // flats of the seventies and eighties
  [KOUKAKI, [[-700, -900], [-250, -700], [700, -100], [1100, 200], [900, 420], [520, 280], [120, 40], [-440, -300]]],
  [KOUKAKI, [[1200, -200], [1800, -100], [1800, 600], [1300, 500]]],
];
