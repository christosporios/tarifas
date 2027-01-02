// What a cab costs to and from the airport of Athens, as the law has it: ΦΕΚ Β΄ 5674/18.09.2026, and the airport's own page, https://www.aia.gr/el/traveller/prosvash-sto-aerodromio/idiotika-mesa-metaforas (both read on 1 January 2027).
// Between the terminal and the centre it is one price by day and one from midnight to five, whichever way, with every extra in it, and the hour of arrival says which. The centre is what lies inside the Δακτύλιος, by its streets: ΦΕΚ Β΄ 3063/16.06.2022,
// article 1: Αλεξάνδρας, Ζαχάρωφ, Μεσογείων, Φειδιππίδου, Μιχαλακοπούλου, Σπ. Μερκούρη, Βρυάξιδος, Υμηττού, Ηλ. Ηλιού, Φραντζή, Συγγρού, Χαμοστέρνας, Πειραιώς, Ιερά Οδός, Κωνσταντινουπόλεως, Αχιλλέως, πλ. Καραϊσκάκη, Καρόλου, Μάρνη, Πατησίων.
// Piraeus has no such price: there and everywhere else the meter runs, and the airport costs `extra` on top.
export const AIR = {
  at: [18600, 4350, 900], // the terminal: its middle, and how far round it somebody still gets in or out there
  day: 50, night: 65, extra: 4, // euros, with VAT
  ring: [[2226, -1240], [2245, -1207], [2225, -1092], [2264, -1057], [2516, -1167], [2667, -1134], [2585, -1060], [2527, -935], [2400, -851], [2304, -711], [2089, -647], [1887, -547], [1821, -226], [1682, -95], [1565, -15], [1157, 75], [1045, 1060], [139, 1746], [-364, 1922],
    [-904, 1397], [-1021, 1586], [-1286, 1620], [-1464, 1484], [-1626, 1305], [-1840, 1259], [-2148, 1323], [-2494, 1207], [-2910, 890], [-3061, 755], [-2858, 622], [-2046, -65], [-1718, -269], [-1580, -396], [-2055, -609], [-1788, -931], [-1227, -1083], [-1166, -1168], [-938, -1126], [-348, -1563], [-301, -1796], [690, -1598]],
};
