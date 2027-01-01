// The hill of the Φρούριο as the survey of the ground has it, for tools/hill.mjs. The build smooths the ground twice, and took three of its seven metres away.
/** x0, z0: the first point; step: metres; then row by row from north to south, beginning behind the wall above the street along the river, decimetres above the river as in height.bin. */
export const SURVEY = {
  x0: -300, z0: -375, step: 25,
  rows: [
    [57, 87, 112, 131, 145, 151, 154, 154, 150, 140, 133, 127, 119, 104, 86, 75],
    [77, 107, 130, 150, 163, 168, 170, 173, 169, 156, 146, 137, 126, 109, 91, 80],
    [90, 116, 136, 153, 163, 167, 170, 173, 168, 156, 146, 137, 125, 108, 93, 83],
    [94, 116, 136, 152, 161, 166, 168, 168, 161, 149, 139, 130, 119, 105, 93, 84],
    [94, 112, 131, 145, 155, 161, 163, 157, 147, 137, 131, 122, 111, 100, 91, 84],
    [93, 106, 122, 134, 143, 150, 150, 138, 126, 122, 121, 114, 104, 95, 89, 83],
    [93, 102, 112, 122, 128, 132, 127, 109, 100, 107, 111, 106, 98, 91, 86, 82],
  ],
};
/** The yard of Άγιος Αχίλλιος is level and has retaining walls towards the street: [x, z, decimetres]. */
export const YARD = [[-275, -350, 132], [-250, -350, 132], [-300, -325, 114], [-275, -325, 132], [-250, -325, 132], [-300, -300, 114], [-275, -300, 132], [-250, -300, 132]];
