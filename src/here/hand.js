// The city as src/side.js sees it: whether they drive on the left there. And as src/game/seldom.js sees it: whether the rare scenes belong to it. page.js and node.js put theirs in, and on the web nobody does. So the web may read words and rules of the game that have a left and a right.
/** @type {{ of: { left?: boolean, scenes?: boolean } }} */
export const hand = { of: {} };
