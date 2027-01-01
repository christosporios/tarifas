// The city as src/side.js sees it: only whether they drive on the left there. page.js and node.js put theirs in, and on the web nobody does. So the web may read words and rules of the game that have a left and a right.
/** @type {{ of: { left?: boolean } }} */
export const hand = { of: {} };
