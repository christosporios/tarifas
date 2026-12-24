# Makes src/actors/figure.js: the people on the pavements, near and far, as src/actors/people.js draws them, and those on scooters.
# The body is that of MakeHuman, which is free for any use (CC0), dressed here: jacket, trousers, shoes, hair, skirt. See tools/passenger.py for where it comes from:
#   python tools/people.py anny/data/mpfb2
# In here: metres, x forward, y up, z to the right, the ground at 0. Everybody stands with their arms down and their joints where src/actors/gait.js wants them.
import base64, gzip, json, sys
from pathlib import Path
import fast_simplification
import numpy as np
import trimesh
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector

SRC, OUT = Path(sys.argv[1]), Path(__file__).parent.parent / 'src/actors/figure.js'
TALL, HIP, KNEE, ANKLE, SHOULDER = 1.75, 0.92, 0.48, 0.07, 1.38
SKIN, TOP, LEGS, HAIR, SHOE, LONG, SKIRT, EYE = 0, 1, 2, 3, 4, 7, 8, 12

# ---------------------------------------------------------------- the model
v, faces, group = [], {}, None
for line in open(SRC / '3dobjs/base.obj'):
    p = line.split()
    if not p: continue
    if p[0] == 'v': v.append([float(x) for x in p[1:4]])
    elif p[0] == 'g': group = p[1]
    elif p[0] == 'f': faces.setdefault(group, []).append([int(q.split('/')[0]) - 1 for q in p[1:]])
V = np.array(v)
N = len(V)
def target(name):
    d = np.zeros((N, 3))
    for line in gzip.open(SRC / f'targets/{name}.target.gz', 'rt'):
        p = line.split()
        if len(p) == 4 and p[0] != '#': d[int(p[0])] = [float(x) for x in p[1:]]
    return d
def body(sex, muscle, weight, **more): return V + target(f'macrodetails/caucasian-{sex}-young') + target(f'macrodetails/universal-{sex}-young-{muscle}muscle-{weight}weight') + target('expression/units/caucasian/mouth-corner-puller') * 0.35 + sum(target(n.replace('__', '/').replace('_', '-')) * k for n, k in more.items())

rig = json.load(open(SRC / 'rigs/standard/rig.game_engine.json'))
rig = rig.get('bones', rig)
weights = json.load(open(SRC / 'rigs/standard/weights.game_engine.json'))['weights']
where = {g[6:]: np.unique(F) for g, F in faces.items() if g.startswith('joint-')}
share = {}
for bone, l in weights.items():
    share[bone] = np.zeros(N)
    np.add.at(share[bone], np.array([a for a, _ in l], int), np.array([b for _, b in l]))
total = np.maximum(sum(share.values()), 1e-9)
of = lambda *names: sum(share[b] for b in share if any(n in b for n in names)) / total

# ---------------------------------------------------------------- standing with the arms down
unit = lambda a: np.asarray(a, float) / np.linalg.norm(a)
def spin(axis, a):
    x, y, z = unit(axis)
    K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def turn(a, b):
    a, b = unit(a), unit(b)
    return spin(np.cross(a, b), np.arccos(np.clip(a @ b, -1, 1)))

def stand(rest):
    joint = lambda n: rest[where[n]].mean(0)
    pose = {}
    for s, m in (('l', 1), ('r', -1)):
        sh, el, ha, hip, knee, ank, toe = (joint(f'{s}-{n}') for n in ('shoulder', 'elbow', 'hand', 'upper-leg', 'knee', 'ankle', 'toe-1-1' if f'{s}-toe-1-1' in where else 'foot-1'))
        up, fore = turn(el - sh, [m * 0.10, -1, 0.02]), turn(ha - el, [m * 0.0, -1, 0.17])
        pose[f'upperarm_{s}'], pose[f'lowerarm_{s}'] = (sh, up), (el, up.T @ fore)
        thigh, calf = turn(knee - hip, [m * -0.02, -1, 0]), turn(ank - knee, [m * -0.01, -1, 0])
        pose[f'thigh_{s}'], pose[f'calf_{s}'], pose[f'foot_{s}'] = (hip, thigh), (knee, thigh.T @ calf), (ank, calf.T)
        for k, name in enumerate(('index', 'middle', 'ring', 'pinky'), 2):  # fingers a little bent, as they are when nobody thinks of them
            along, across = joint(f'{s}-finger-{k}-2') - joint(f'{s}-finger-{k}-1'), joint(f'{s}-finger-2-1') - joint(f'{s}-finger-5-1')
            palm = np.cross(along, across) * m
            for j, a in ((1, 0.3), (2, 0.5), (3, 0.3)): pose[f'{name}_0{j}_{s}'] = (joint(f'{s}-finger-{k}-{j}'), spin(np.cross(along, palm), a))
        thumb = joint(f'{s}-finger-1-3') - joint(f'{s}-finger-1-1')
        pose[f'thumb_01_{s}'] = (joint(f'{s}-finger-1-1'), turn(thumb, unit(thumb) + unit(joint(f'{s}-finger-2-2') - joint(f'{s}-finger-2-1')) * 1.3))
    def world(bone):
        if not bone or bone not in rig: return np.eye(3), np.zeros(3)
        R, t = world(rig[bone]['parent'])
        if bone not in pose: return R, t
        at, r = pose[bone]
        return R @ r, R @ (at - r @ at) + t
    out = np.zeros((N, 3))
    where_to = {}
    for bone in share:
        R, t = world(bone)
        out += (rest @ R.T + t) * (share[bone] / total)[:, None]
        where_to[bone] = (R, t)
    put = lambda bone, n: where_to[bone][0] @ joint(n) + where_to[bone][1]
    out[total < 1e-6] = rest[total < 1e-6]
    skin = np.unique(faces['body'])
    lo, hi = out[skin, 1].min(), out[skin, 1].max()
    k = TALL / (hi - lo)
    hip, knee, ank, sh = put('pelvis', 'l-upper-leg'), put('thigh_l', 'l-knee'), put('calf_l', 'l-ankle'), put('clavicle_l', 'l-shoulder')
    y = np.interp((out[:, 1] - lo) * k, [0, *((q[1] - lo) * k for q in (ank, knee, hip, sh)), TALL], [0, ANKLE, KNEE, HIP, SHOULDER, TALL])
    up = np.clip((y - 1.28) / 0.2, 0, 1)
    return np.stack([(out[:, 2] - hip[2]) * k - 0.036 * up * up * (3 - 2 * up), y, -out[:, 0] * k], -1)  # heads held high: caps and hats are made for a head right over the feet

# ---------------------------------------------------------------- what they wear
tri = lambda F: np.array([[f[0], f[k], f[k + 1]] for f in F for k in range(1, len(f) - 1)])
tights, skin = tri(faces['helper-tights']), tri(faces['body'])
arm, leg, hand, foot, head = of('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky'), of('thigh', 'calf', 'foot', 'ball'), of('hand', 'thumb', 'index', 'middle', 'ring', 'pinky'), of('foot', 'ball'), of('head')
man = stand(body('male', 'average', 'average'))
sm = lambda a, b, t: (lambda k: k * k * (3 - 2 * k))(np.clip((t - a) / (b - a), 0, 1))

def ring(F):
    """Who lies next to whom."""
    e = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
    return e
def smooth(P, F, times, hold=None):
    e, n = ring(F), np.zeros(N)
    np.add.at(n, e.ravel(), 1)
    P = P.copy()
    for _ in range(times):
        s = np.zeros((N, 3))
        np.add.at(s, e[:, 0], P[e[:, 1]]); np.add.at(s, e[:, 1], P[e[:, 0]])
        q = np.where(n[:, None] > 0, s / np.maximum(n, 1)[:, None], P)
        P = q if hold is None else P + (q - P) * hold[:, None]
    return P
def border(F):
    e, n = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0, return_counts=True)
    return e[n == 1]
def even(P, F, times=10):
    """Hems and hairlines without teeth: each point of an edge moves between its two neighbours on it."""
    e, n, P = border(F), np.zeros(N), P.copy()
    np.add.at(n, e.ravel(), 1)
    for _ in range(times):
        s = np.zeros((N, 3))
        np.add.at(s, e[:, 0], P[e[:, 1]]); np.add.at(s, e[:, 1], P[e[:, 0]])
        P = np.where(n[:, None] > 1, P * 0.4 + 0.6 * s / np.maximum(n, 1)[:, None], P)
    return P
def normals(P, F):
    n, w = np.zeros((N, 3)), np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    for k in range(3): np.add.at(n, F[:, k], w)
    return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
def hang(P, who, cz, taper, floor):
    """Cloth falls from where the body is widest: going down it never comes in by more than `taper` for each metre."""
    x, y, z = P[who, 0], P[who, 1], P[who, 2] - cz
    a, r = np.arctan2(z, x), np.hypot(x, z)
    A, Y = 40, np.linspace(floor, 1.6, 90)
    grid = np.zeros((A, len(Y)))
    ia, iy = np.floor((a / (2 * np.pi) + 0.5) * A).astype(int) % A, np.clip(np.searchsorted(Y, y), 0, len(Y) - 1)
    np.maximum.at(grid, (ia, iy), r)
    for d in (1, -1): grid = np.maximum(grid, np.roll(grid, d, 0) * 0.97)
    dy = Y[1] - Y[0]
    for j in range(len(Y) - 2, -1, -1): grid[:, j] = np.maximum(grid[:, j], grid[:, j + 1] - taper * dy)
    for _ in range(3): grid = (np.roll(grid, 1, 0) + 2 * grid + np.roll(grid, -1, 0)) / 4
    fa = (a / (2 * np.pi) + 0.5) * A - 0.5
    i0, f = np.floor(fa).astype(int), fa - np.floor(fa)
    want = grid[i0 % A, iy] * (1 - f) + grid[(i0 + 1) % A, iy] * f
    k = np.maximum(want / np.maximum(r, 1e-6), 1)
    out = P.copy()
    out[who, 0], out[who, 2] = x * k, z * k + cz
    return out

every = lambda q, F: q[F].all(1)
x, y, z = man.T
F_top = tights[every((y > 0.835) & (leg < 0.97) & (hand < 0.55) | (arm > 0.5) & (hand < 0.8), tights)]
F_top = F_top[~(every((arm < 0.5) & (y < 0.85), F_top))]
F_legs = tights[every((y < 0.97) & (y > 0.035) & (arm < 0.3) & (foot < 0.93), tights)]
F_shoe = tights[every((foot > 0.25) & (y < 0.135), tights)]
F_hand = skin[every(hand > 0.35, skin)]
F_eye = np.vstack([tri(faces[f'helper-{s}-eye']) for s in 'lr'])

eye = np.array([man[np.unique(faces[f'helper-{s}-eye'])].mean(0) for s in 'lr'])
EX, EY = eye[:, 0].mean(), eye[:, 1].mean()
# where hair grows: over a line that comes down from the forehead before the ears and round to the neck
def scalp(P): return P[:, 1] - EY - np.interp(P[:, 0] - EX, [-0.175, -0.12, -0.085, -0.062, -0.03, 0.02], [-0.085, -0.055, -0.012, -0.022, 0.045, 0.062])
face = skin[every((head + of('neck') > 0.5) & (y > 1.36), skin)]
def seen(P, F, p, n, count=96, reach=0.45):
    """Share of the half sphere over a point from which light comes in."""
    k = np.arange(count) + 0.5
    zz, a = np.sqrt(1 - k / count), k * 2.399963
    local = np.stack([np.sqrt(k / count) * np.cos(a), np.sqrt(k / count) * np.sin(a), zz], 1)
    t = np.cross(n, np.where(np.abs(n[:, :1]) < 0.8, [[1.0, 0, 0]], [[0, 1.0, 0]])); t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9)
    b = np.cross(n, t)
    d = (local[None, :, 0:1] * t[:, None] + local[None, :, 1:2] * b[:, None] + local[None, :, 2:3] * n[:, None]).reshape(-1, 3)
    o = np.repeat(p[:, None] + n[:, None] * 0.001, count, 1).reshape(-1, 3)
    hits, who, _ = RayMeshIntersector(trimesh.Trimesh(P, F, process=False)).intersects_location(o, d, multiple_hits=False)
    light = np.ones(len(o))
    light[who] = np.clip(np.linalg.norm(hits - o[who], axis=1) / reach, 0, 1) ** 0.5
    return light.reshape(-1, count).mean(1)
grown = scalp(man)
F_hair, F_head = face[every(grown > 0, face)], face[~every(grown > 0.03, face)]

faceN = normals(man, face)
i = np.unique(face)
dark = np.zeros(N)
dark[i] = seen(man, face, man[i], faceN[i], 64, 0.05)
F_head = F_head[~every((dark < 0.16) & (x > EX - 0.09), F_head)]  # nobody looks into their mouths

def dress(P):
    """All garments on one body: places for every point of the model, one set for each garment."""
    out = {}
    q = smooth(even(P, F_top), F_top, 6)
    q = np.where(arm[:, None] > 0.5, P + (q - P) * 0.6, q)
    n = normals(q, F_top)
    q = q + n * np.where(arm > 0.5, 0.013, 0.017)[:, None]
    trunk = np.unique(F_top[every(arm < 0.45, F_top)])
    q = hang(q, trunk, 0.0, 0.10, 0.8)
    q = smooth(q, F_top, 3)
    low = np.intersect1d(np.unique(F_top), np.nonzero((arm < 0.4) & (y < 0.875))[0])
    q[low, 1] = 0.845
    edge = np.unique(border(F_top))
    collar = edge[y[edge] > 1.3]
    q[collar, 1] = 1.478 - 0.34 * (q[collar, 0] - 0.01)
    for m in (1, -1):  # sleeves end straight, at the wrist
        cuff = np.intersect1d(np.unique(F_top), np.nonzero((arm > 0.5) & (z * m > 0) & (y < 0.95))[0])
        q[cuff, 1] = np.maximum(q[cuff, 1], 0.852)
    out[TOP] = q
    q = smooth(even(P, F_legs), F_legs, 4)
    q = q + normals(q, F_legs) * 0.011
    for s, m in (('r', 1), ('l', -1)):
        i = np.intersect1d(np.unique(F_legs), np.nonzero((y < 0.80) & (z * m > 0))[0])
        q = hang(q, i, P[i, 2].mean(), 0.075, 0.03)
    q = smooth(q, F_legs, 2)
    q = q - normals(q, F_legs) * (0.022 * sm(0.85, 0.89, y))[:, None]  # under the jacket
    q[:, 2] = np.where((np.abs(z) > 0.004) & (y < 0.84), np.sign(z) * np.maximum(np.abs(q[:, 2]), 0.006), q[:, 2])
    out[LEGS] = q
    q = smooth(P, F_shoe, 5)
    q = q + normals(q, F_shoe) * 0.013
    q[:, 1] = np.where(q[:, 1] < 0.02, 0, q[:, 1])
    out[SHOE] = q
    q = smooth(even(P, F_hair, 14), F_hair, 9)
    lift = 0.004 + 0.016 * sm(0.0, 0.05, grown) + 0.006 * sm(0.09, 0.13, y - EY)
    out[HAIR] = q + normals(q, F_hair) * lift[:, None]
    q = P.copy()
    for m in (1, -1):  # those of the model are large ones
        i = (hand > 0) & (z * m > 0)
        wrist = P[(hand > 0.3) & (hand < 0.6) & (z * m > 0)].mean(0)
        q[i] = P[i] + (wrist + (P[i] - wrist) * [0.85, 0.9, 0.85] - P[i]) * hand[i, None]
    out[SKIN] = out[EYE] = q
    return out

bodies = {k: dress(stand(b)) for k, b in {
    'man': body('male', 'average', 'average'), 'woman': body('female', 'average', 'average'), 'fat': body('male', 'min', 'max', stomach__stomach_pregnant_incr=0.7, head__head_fat_incr=1, neck__neck_double_incr=1, torso__measure_waist_circ_incr=0.6)}.items()}
base = bodies['man']
parts = [(TOP, F_top), (LEGS, F_legs), (SHOE, F_shoe), (SKIN, F_head), (SKIN, F_hand), (HAIR, F_hair), (EYE, F_eye)]
SIZES = {'NEAR': (740, 480, 220, 880, 230, 220, 56), 'FAR': (132, 96, 36, 84, 24, 40, 0), 'RIDER': (360, 260, 96, 0, 130, 0, 0)}  # triangles for each part. The rider has a helmet on: src/world/scooters.js

def reach(who, slots, centre, a, h):
    """How far out the clothes and the head go, seen from an upright line: in each of these directions, at each of these heights."""
    m = [(bodies[who][k], F[every(arm < 0.45, F)] if k == TOP else F) for i, (k, F) in enumerate(parts) if i in slots]
    ray = RayMeshIntersector(trimesh.Trimesh(np.vstack([P for P, _ in m]), np.vstack([F + i * N for i, (_, F) in enumerate(m)]), process=False))
    d = np.array([[np.cos(t), 0, np.sin(t)] for t in a for _ in h])
    o = np.array([[centre, y_, 0] for _ in a for y_ in h])
    at, i, _ = ray.intersects_location(o + d * 0.6, -d, multiple_hits=False)
    r = np.zeros(len(d))
    r[i] = np.linalg.norm((at - o[i])[:, [0, 2]], axis=1)
    return r.reshape(len(a), len(h))
def sheet(p, closed):
    """A grid of places as a surface: triangles and normals."""
    A, H = p.shape[:2]
    F = [[i * H + j, i * H + j + 1, (i + 1) % A * H + j] for i in range(A if closed else A - 1) for j in range(H - 1)] + [[(i + 1) % A * H + j, i * H + j + 1, (i + 1) % A * H + j + 1] for i in range(A if closed else A - 1) for j in range(H - 1)]
    p, F = p.reshape(-1, 3), np.array(F)
    n = np.zeros_like(p)
    w = np.cross(p[F[:, 1]] - p[F[:, 0]], p[F[:, 2]] - p[F[:, 0]])
    for k in range(3): np.add.at(n, F[:, k], w)
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    if (n[:, 0] * (p[:, 0] - p[:, 0].mean()) + n[:, 2] * p[:, 2]).sum() < 0: n, F = -n, F[:, ::-1]
    return n, F
def skirt(who, near):
    """Falls from under the hem of the jacket to the knees."""
    a, h = np.linspace(-np.pi, np.pi, 18 if near else 8, endpoint=False), np.array([0.95, 0.87, 0.835, 0.74, 0.5] if near else [0.9, 0.5])
    r = reach(who, (0, 1), 0.0, a, np.array([0.875]))[:, :1]
    for _ in range(2): r = (np.roll(r, 1, 0) + 2 * r + np.roll(r, -1, 0)) / 4
    r = r * np.interp(h, [0.5, 0.74, 0.835, 0.87, 0.95], [1.10, 1.04, 0.95, 0.86, 0.78])[None]
    return np.stack([r * np.cos(a)[:, None], np.repeat(h[None], len(a), 0), r * np.sin(a)[:, None]], -1)
def long_hair(near):
    """From the temples round the back of the head and down over the shoulders. Only women have it, so it is made for theirs."""
    a, h = np.linspace(np.radians(78), np.radians(282), 17 if near else 7), np.array([1.735, 1.70, 1.655, 1.60, 1.54, 1.48, 1.42, 1.37] if near else [1.72, 1.6, 1.47, 1.37])
    mid = EX - 0.085
    r = reach('woman', (0, 3, 5), mid, a, h)
    level = r[:, np.abs(h - 1.655).argmin()][:, None]
    r = np.where(h > 1.62, r, np.maximum(r, level * np.interp(h, [1.37, 1.6], [0.94, 1.02]))) + np.interp(h, [1.37, 1.45, 1.6, 1.735], [0.012, 0.022, 0.02, 0.012])
    out = np.abs(a - np.pi) / np.radians(102)
    r = np.minimum(r, 0.155) * (1 - 0.10 * out[:, None] ** 4)
    for _ in range(2): r[1:-1] = (r[:-2] + 2 * r[1:-1] + r[2:]) / 4
    drop = 0.03 * np.sin(a * 7)[:, None] * (h < 1.4)
    return np.stack([mid + r * np.cos(a)[:, None], np.repeat(h[None], len(a), 0) + drop, r * np.sin(a)[:, None]], -1)

solid = [(k, F) for k, F in parts if k != EYE]
whole = np.vstack([base[k] for k, _ in solid]), np.vstack([F + i * N for i, (_, F) in enumerate(solid)])

# ---------------------------------------------------------------- fewer triangles, and every point knows what it was on the full body
def nearest(P, F, q):
    """The place on a surface next to each of these points: which triangle, and how much of each corner."""
    use = np.unique(F)
    by = [[] for _ in range(N)]
    for i, f in enumerate(F):
        for c in f: by[c].append(i)
    _, near = cKDTree(P[use]).query(q, k=min(8, len(use)))
    who, bary = np.zeros(len(q), int), np.zeros((len(q), 3))
    for i, l in enumerate(near):
        c = np.unique([t for j in l for t in by[use[j]]])
        T = P[F[c]]
        at = trimesh.triangles.closest_point(T, np.repeat(q[i][None], len(c), 0))
        ok = trimesh.triangles.area(T) > 1e-12
        d = np.where(ok, np.linalg.norm(at - q[i], axis=1), 9)
        b = d.argmin()
        who[i], bary[i] = c[b], np.clip(trimesh.triangles.points_to_barycentric(T[b][None], at[b][None])[0], 0, 1)
    return who, bary / bary.sum(1, keepdims=True)

side = np.where(z > 0, 1, 0)
def make(name):
    near = name != 'FAR'
    keys = ('at', 'normal', 'slot', 'limb', 'bond', 'woman', 'fat', 'ao')
    out, index, n0 = {k: [] for k in keys}, [], 0
    for i, (slot, F) in enumerate(parts):
        want = SIZES[name][i]
        if not want: continue
        P = base[slot]
        used, inv = np.unique(F, return_inverse=True)
        f = inv.reshape(-1, 3).astype(np.int32)
        p = P[used].astype(np.float32)
        if want < len(f): p, f = fast_simplification.simplify(p, f, 1 - want / len(f), agg=3 if near else 7)
        p = p.astype(float)
        who, bary = nearest(P, F, p)
        mix = lambda a: np.einsum('ij,ij...->i...', bary, a[F[who]])
        n = mix(normals(P, F)); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        s = np.where(p[:, 2] > 0, 1, 0)
        limb, bond = np.zeros(len(p)), np.zeros(len(p))
        middle = sm(0.0, 0.045, np.abs(p[:, 2]))  # what is between the legs goes with neither
        if slot in (LEGS, SHOE): limb, bond = 1.0 + s, np.where(p[:, 1] > 0.8, mix(leg) * middle, mix(leg)) if slot == LEGS else np.ones(len(p))
        elif slot == TOP or i == 4:
            a, l = mix(arm), mix(leg) * middle * (i == 0)
            limb, bond = np.where(a >= l, 3.0 + s, 1.0 + s), np.maximum(a, l)
        out['at'].append(p); out['normal'].append(n); out['slot'].append(np.full(len(p), slot)); out['limb'].append(limb); out['bond'].append(bond)
        out['woman'].append(mix(bodies['woman'][slot] - P)); out['fat'].append(mix(bodies['fat'][slot] - P))
        out['ao'].append(np.maximum(seen(*whole, p, n), 0.4 if slot == TOP or not near else 0.15)); index.append(f + n0); n0 += len(p)
        print(name, slot, len(f), 'triangles', len(p), 'points')
    for slot, p, woman, fat in () if name == 'RIDER' else ((SKIRT, skirt('man', near), skirt('woman', near), skirt('fat', near)), (LONG, *[long_hair(near)] * 3)):
        n, f = sheet(p, slot == SKIRT)
        P, zero = p.reshape(-1, 3), np.zeros(p.shape[0] * p.shape[1])
        for k, a in dict(at=P, normal=n, slot=zero + slot, limb=zero, bond=zero + 1, woman=woman.reshape(-1, 3) - P, fat=fat.reshape(-1, 3) - P, ao=np.interp(P[:, 1], [0.5, 0.87, 0.9, 1.4, 1.6], [0.9, 0.95, 0.5, 0.65, 0.95])).items(): out[k].append(a)
        index.append(f + n0); n0 += len(P)
        print(name, slot, len(f), 'triangles', len(P), 'points')
    out = {k: np.concatenate(a) for k, a in out.items()}
    return out, np.vstack(index)

# ---------------------------------------------------------------- one line of text for each
text = ["// Made by tools/people.py from the MakeHuman body (CC0). Not to be changed by hand."]
for name in SIZES:
    o, index = make(name)
    big = lambda a, k: np.round(a * k)
    woman, fat = o['woman'], o['fat']
    print(name, len(index), 'triangles', len(o['at']), 'points; woman', np.abs(woman).max().round(3), 'fat', np.abs(fat).max().round(3), 'ao', o['ao'].min().round(2), o['ao'].mean().round(2))
    blob = b''.join([
        np.array([len(o['at']), len(index) * 3], '<u2').tobytes(), big(o['at'], 16000).astype('<i2').tobytes(), index.astype('<u2').tobytes(),
        big(o['normal'], 127).astype('i1').tobytes(), np.clip(big(woman, 1000), -127, 127).astype('i1').tobytes(), np.clip(big(fat, 1000), -127, 127).astype('i1').tobytes(),
        o['slot'].astype('u1').tobytes(), o['limb'].astype('u1').tobytes(), big(o['bond'], 255).astype('u1').tobytes(), big(o['ao'], 255).astype('u1').tobytes()])
    text.append(f"export const {name} = '{base64.b64encode(blob).decode()}';")
OUT.write_text('\n'.join(text) + '\n')
print('eyes', eye.round(4).tolist(), len(gzip.compress(OUT.read_bytes())) // 1024, 'KB packed')
