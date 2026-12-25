// The two rocks of Athens. Height data at this scale melts them into gentle mounds, so their upper part is built:
// `ring` is the edge of the level top (x, z), `top` its height, `wall` the masonry above the bare rock,
// `reach` how far the foot of the crag lies outside the edge.
export const ROCKS = {
  acropolis: {
    top: 154, wall: 10, reach: 24, tone: [0xa39377, 0x86795f],
    ring: [[-876, 396], [-871, 389], [-856, 385], [-836, 377], [-800, 366], [-770, 357], [-745, 353], [-716, 352], [-690, 353], [-665, 357], [-640, 363], [-612, 374], [-584, 384], [-557, 388], [-551, 396], [-553, 420], [-558, 446], [-566, 473], [-585, 478], [-620, 481], [-660, 484], [-700, 489], [-735, 493], [-768, 492], [-800, 486], [-830, 476], [-850, 464], [-866, 454], [-881, 449], [-882, 437], [-874, 432], [-878, 414]],
  },
  lycabettus: {
    top: 281, wall: 2.2, reach: 26, tone: [0xb0a288, 0x8b7f68],
    ring: [[738, -716], [741, -726], [752, -733], [766, -732], [775, -723], [778, -710], [775, -696], [766, -686], [754, -683], [744, -689], [738, -702]],
  },
};
