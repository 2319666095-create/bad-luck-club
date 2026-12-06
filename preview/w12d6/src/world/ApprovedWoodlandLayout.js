// Coordinates traced on the 1292 × 1218 approved overview and registered to the illustrated plate.
const worldWidth = 5760;
const worldHeight = 5440;
export function onOverview(x, y) {
 return {x: Math.round(x * worldWidth / 1292), y: Math.round(y * worldHeight / 1218)};
}
function trail(width, ...points) {
 return {width: width / 80, points: points.map(([x, y]) => {
  const p = onOverview(x, y);
  return [p.x / 80, p.y / 80];
 })};
}
export function clearing(x, y, width, height) {
 const center = onOverview(x, y);
 return [center.x / 80, center.y / 80, width / 160, height / 160];
}

export const woodlandTrails = [
 // The southern corridor joins the preserved Mushroom Pass at its north approach.
 trail(212, [630, 868], [621, 830], [616, 792], [625, 747], [645, 707], [660, 674]),
 // North and west leave the gathering tree on separate sides.
 trail(180, [660, 674], [594, 665], [537, 640], [504, 617], [496, 593], [517, 554],
  [509, 532], [484, 513], [435, 503], [391, 488], [354, 479], [328, 473],
  [291, 455], [264, 413], [241, 407], [195, 426], [159, 455], [131, 488],
  [128, 528], [145, 571], [150, 590], [136, 630]),
 trail(180, [660, 674], [706, 667], [749, 643], [787, 630], [814, 611], [802, 574],
  [777, 550], [742, 534], [716, 519], [675, 510], [640, 498], [626, 477], [627, 454],
  [648, 431], [684, 412], [707, 390], [719, 361], [719, 337], [705, 305], [699, 276],
  [712, 236], [704, 208], [716, 178], [719, 154], [713, 122], [708, 109]),
 // Nib's road bends in front of the shop before continuing to camp.
 trail(182, [594, 665], [557, 691], [536, 715], [515, 748], [478, 764], [450, 763],
  [416, 747], [388, 740], [359, 722], [344, 694], [333, 663], [307, 645], [270, 646],
  [247, 657], [224, 686], [191, 710], [160, 739], [162, 775], [170, 805], [161, 837],
  [160, 863], [184, 891], [215, 907], [232, 928], [260, 942]),
 // The workshop is on its own grass apron, between the two eastern loop junctions.
 trail(182, [777, 550], [816, 512], [854, 494], [897, 493], [954, 499], [1008, 505],
  [1043, 485], [1071, 443], [1113, 421], [1131, 408], [1136, 392]),
 trail(182, [814, 611], [848, 627], [892, 623], [923, 611], [956, 639],
  [981, 664], [989, 693], [981, 736], [967, 773], [951, 806], [921, 831],
  [880, 848], [839, 850]),
 trail(174, [967, 773], [993, 791], [1035, 795], [1070, 774], [1094, 744],
  [1134, 723], [1151, 690], [1157, 650], [1183, 619], [1201, 585],
  [1201, 550], [1184, 507], [1163, 465], [1147, 440], [1126, 424]),
];

export const woodlandAnchor = Object.fromEntries(Object.entries({
 'crooked-tree': [643, 616],
 'rest-bench': [751, 624],
 noticeboard: [688, 683],
 'nib-home': [416, 727],
 'hazel-home': [460, 482],
 'moss-door': [149, 393],
 'camp-door': [260, 869],
 'bramble-shop': [929, 576],
 'hollow-door': [1145, 385],
 'puddle-water': [858, 803],
 'east-home': [1065, 711],
 'boss-tree': [686, 233],
 'north-gate': [706, 104],
 'ruin-arch': [620, 404],
 'hanging-home': [801, 462],
 'west-home': [302, 625],
 'workbench': [856, 583],
 'broken-cart': [979, 606],
 'moss-yard-tools': [95, 417],
 'moss-yard-barrel': [115, 387],
 'moss-repair-cart': [186, 391],
 'old-spore-stump': [658, 866],
}).map(([id, point]) => [id, onOverview(...point)]));

export const approvedDoors = {
 'nib-entry': onOverview(418, 748),
 'hazel-entry': onOverview(455, 500),
 'moss-entry': onOverview(151, 419),
 'drizzle-entry': onOverview(1143, 410),
 'camp-entry': onOverview(262, 899),
};
