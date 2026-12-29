import assert from 'node:assert/strict';
import { test } from 'node:test';
import { natural, naturally } from './talk/natural';

const SAID: [string, string][] = [
  ['Στρίψτε στον χάρτη, στην πρίζα, στον τόνο.', 'Στρίψτε στο χάρτη, στη μπρίζα, στο ντόνο.'],
  ['Στην Πλάκα, στην Καλλιθέα ή στον Ταύρο;', 'Στη Μπλάκα, στη Γκαλλιθέα ή στο Νταύρο;'],
  ['Δεν πειράζει, δεν θέλω. Μην το λέτε.', 'Δε μπειράζει, δε θέλω. Μη ντο λέτε.'],
  ['Έναν καφέ στην μπανιέρα.', 'Ένα γκαφέ στη μπανιέρα.'],
  ['Στην Τσιμισκή, στην τσάντα, στην Ξάνθου.', 'Στη Τζιμισκή, στη τζάντα, στη Ξάνθου.'],
  ['στην Πτολεμαίων', 'στη Πτολεμαίων'],
  ['Από εδώ. Έρχονται από την Αθήνα, από εκεί.', 'Από δω. Έρχονται απ’ την Αθήνα, από κει.'],
  ['Δεν το έχουν πει σε εμένα, και είμαστε από τον Πειραιά.', 'Δε ντο ’χουν πει σ’ εμένα, κι είμαστε απ’ το Μπειραιά.'],
  ['Με έστειλε για αυτό. Να είναι καλά, τα είπαμε. Θα έρθουν;', 'Μ’ έστειλε γι’ αυτό. Να ’ναι καλά, τα ’παμε. Θα ’ρθουν;'],
  ['Στις οκτώ και επτά, σε δύο ώρες.', 'Στις οχτώ κι εφτά, σε δυο ώρες.'],
  ['Δημητρίου των Κυπρίων, σε εκατόν πενήντα μέτρα. Εκατόν δύο.', 'Δημητρίου τω Γκυπρίων, σε εκατό μπενήντα μέτρα. Εκατό δύο.'],
  ['[out of breath] Από την Αθήνα. [deadpan] Δεν το έχω.', '[out of breath] Απ’ την Αθήνα. [deadpan] Δε ντο ’χω.'],
  ['Στην Plaka, στο Acropolis House.', 'Στη Μπλάκα, στο Ακρόπολις Χάους.'],
];
const SAME = ['Στον ουρανό, στην Αθήνα, δεν είναι.', 'Τον βλέπω. Τον λένε Θανάση, τον ψάχνουν.', 'στην ΚΤΕΛ', 'Έναν και καλό.', 'Δεν, πάω.', 'παιδεν ποτέ', 'στην 3η', 'Σεπτέμβριος τώρα', 'Λιοσίων και Αγίου Μελετίου, στην Επτανήσου', 'Στις δύο και δέκα. Σε εφτακόσια μέτρα.', 'Στα εκατόν ένα, των Αθηνών', 'με έξι, το είδα, το ένα', 'Μένω Google'];

test('the voice reads what is said, and not what is written', () => {
  for (const [written, said] of SAID) assert.equal(natural(written), said);
  for (const line of SAME) assert.equal(natural(line), line);
  for (const [, said] of SAID) assert.equal(natural(said), said, 'twice is the same as once');
});
test('who speaks with care swallows nothing', () => {
  assert.equal(natural('Δεν το έχουν πει από την Αθήνα στις οκτώ.', true), 'Δε ντο έχουν πει από την Αθήνα στις οχτώ.');
});
test('wherever a live line is cut, it is said as if it were whole', () => {
  const line = [...SAID.map(([l]) => l), ...SAME].join(' '), whole = natural(line);
  for (let n = 1; n < 30; n++) {
    const g = naturally();
    let said = '';
    for (let i = 0; i < line.length; i += n) said += g.more(line.slice(i, i + n));
    assert.equal(said + g.end(), whole, `pieces of ${n}`);
  }
  const g = naturally();
  assert.equal(g.more('Καλά. Πάμε στην πλ'), 'Καλά. Πάμε ', 'only the last words wait');
});
