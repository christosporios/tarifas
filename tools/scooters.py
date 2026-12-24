# Makes src/world/bikes.js: the scooters that stand and ride everywhere in Athens. Nobody's drawings are in here: the shapes are described below, as
# side views with a width, melted into one another, and then cut down to as few triangles as they need.
#   pip install numpy scipy pillow trimesh embreex fast-simplification scikit-image
#   python tools/scooters.py
# In metres, x forward, y up, z to the right, the ground at 0. White parts take the colour of each scooter: their third number is how much sky they see.
import base64
from pathlib import Path
import fast_simplification
import numpy as np
import trimesh
from skimage.measure import marching_cubes
from trimesh.ray.ray_pyembree import RayMeshIntersector

OUT = Path(__file__).parent.parent / 'src/world/bikes.js'
BODY, DARK, SEAT, STEEL, TYRE, LAMP, RED, AMBER, PLATE = (255, 255, 255), (34, 35, 38), (24, 22, 22), (150, 153, 156), (22, 22, 23), (225, 232, 236), (165, 18, 22), (214, 120, 24), (215, 214, 205)
CELL = 0.0075

class Field:
    """How far every place in a box is from a surface: below 0 is inside."""
    def __init__(self, lo, hi):
        self.lo = np.array(lo, float)
        self.n = np.ceil((np.array(hi) - lo) / CELL).astype(int) + 1
        self.x, self.y, self.z = (self.lo[k] + np.arange(self.n[k]).reshape([-1 if j == k else 1 for j in range(3)]) * CELL for k in range(3))
def most(a, b, k): h = np.clip(0.5 - 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h + k * h * (1 - h)   # both, with a round edge
def least(a, b, k): return -most(-a, -b, k)                                                                      # either, melted together
def curve(pts, n=3):
    """Round corners into a closed line."""
    p = np.array(pts, float)
    for _ in range(n):
        q = np.roll(p, -1, 0)
        p = np.stack([p * 0.75 + q * 0.25, p * 0.25 + q * 0.75], 1).reshape(-1, 2)
    return p
def side(f, pts, n=3):
    """A side view: how far each (x, y) is from its outline."""
    p = curve(pts, n)
    X, Y = np.broadcast_arrays(f.x[:, :, 0], f.y[:, :, 0])
    best, inside = np.full(X.shape, 1e9), np.zeros(X.shape, bool)
    for a, b in zip(p, np.roll(p, -1, 0)):
        e, wx, wy = b - a, X - a[0], Y - a[1]
        t = np.clip((wx * e[0] + wy * e[1]) / max(e @ e, 1e-12), 0, 1)
        best = np.minimum(best, (wx - e[0] * t) ** 2 + (wy - e[1] * t) ** 2)
        up = (a[1] <= Y) != (b[1] <= Y)
        inside ^= up & (X < a[0] + (Y - a[1]) * e[0] / (e[1] if abs(e[1]) > 1e-12 else 1e-12))
    return (np.sqrt(best) * np.where(inside, -1, 1))[:, :, None]
def slab(f, pts, width, k=0.05, n=3): return most(side(f, pts, n), np.abs(f.z) - width, k)
def egg(f, c, r):
    q = np.sqrt(((f.x - c[0]) / r[0]) ** 2 + ((f.y - c[1]) / r[1]) ** 2 + ((f.z - c[2]) / r[2]) ** 2)
    return (q - 1) * min(r)
def rod(f, a, b, r0, r1=None):
    a, b, r1 = np.array(a, float), np.array(b, float), r0 if r1 is None else r1
    e = b - a
    t = np.clip(((f.x - a[0]) * e[0] + (f.y - a[1]) * e[1] + (f.z - a[2]) * e[2]) / (e @ e), 0, 1)
    return np.sqrt((f.x - a[0] - e[0] * t) ** 2 + (f.y - a[1] - e[1] * t) ** 2 + (f.z - a[2] - e[2] * t) ** 2) - (r0 + (r1 - r0) * t)
def block(f, c, h, r):
    q = [np.abs(v - c[k]) - h[k] + r for k, v in enumerate((f.x, f.y, f.z))]
    return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
def arch(f, c, r, a0, a1, thick, width, k=0.02):
    """A mudguard: a strip round a wheel between two angles, bent over at its sides."""
    dx, dy = f.x - c[0], f.y - c[1]
    R, A = np.sqrt(dx ** 2 + dy ** 2 + (f.z * 0.75) ** 2), np.degrees(np.arctan2(dy, dx)) % 360
    end = np.maximum(a0 - A, A - a1) * np.pi / 180 * r
    return most(most(np.abs(R - r) - thick, np.abs(f.z) - width, k), end, k)

line = lambda y, *pts: np.interp(y, *zip(*pts))
parts = []  # of one scooter: [colour, triangles near, triangles far, points, faces, normals]
def cast(colour, near, far, lo, hi, make):
    f = Field(lo, hi)
    d = np.broadcast_to(make(f), f.n)
    p, F, _, _ = marching_cubes(d.astype(np.float32), 0, spacing=(CELL,) * 3)
    p = p + f.lo
    m = trimesh.Trimesh(p, F[:, ::-1] if trimesh.Trimesh(p, F, process=False).volume < 0 else F, process=False)
    parts.append([colour, near, far, np.array(m.vertices), np.array(m.faces), np.array(m.vertex_normals)])
def plain(colour, m, far=True): parts.append([colour, 0, 0 if far else -1, np.array(m.vertices), np.array(m.faces), None])
def pipe(colour, a, b, r, sides=6, far=True, r1=None):
    a, b = np.array(a, float), np.array(b, float)
    e = b - a
    L = np.linalg.norm(e)
    w = e / L
    u = np.cross(w, [0, 0, 1] if abs(w[2]) < 0.9 else [0, 1, 0]); u /= np.linalg.norm(u)
    v = np.cross(w, u)
    t = np.arange(sides) / sides * 2 * np.pi
    ring = np.cos(t)[:, None] * u + np.sin(t)[:, None] * v
    p = np.vstack([a + ring * r, b + ring * (r1 or r)])
    F = [[i, (i + 1) % sides, sides + i] for i in range(sides)] + [[(i + 1) % sides, sides + (i + 1) % sides, sides + i] for i in range(sides)]
    F += [[sides, sides + i, sides + i + 1] for i in range(1, sides - 1)] + [[0, i + 1, i] for i in range(1, sides - 1)]
    plain(colour, trimesh.Trimesh(p, F, process=False), far)
def wheel(x, r, thick, spokes, disc):
    """Tyre, rim and spokes. The first number of a part's `far` says whether it is also there from far away."""
    def tyre(big, small, w, h, colour, lod):
        a, b = np.arange(big) / big * 2 * np.pi, np.arange(small) / small * 2 * np.pi
        R = (r - w) + np.cos(b) * w
        p = np.array([[x + np.cos(i) * R[j], r + np.sin(i) * R[j], np.sin(b[j]) * h] for i in a for j in range(small)])
        F = [q for i in range(big) for j in range(small) for q in ([i * small + j, i * small + (j + 1) % small, (i + 1) % big * small + j], [(i + 1) % big * small + j, i * small + (j + 1) % small, (i + 1) % big * small + (j + 1) % small])]
        m = trimesh.Trimesh(p, F, process=False)
        n = np.array([[np.cos(i) * np.cos(j), np.sin(i) * np.cos(j), np.sin(j)] for i in a for j in b])
        if (np.cross(p[m.faces[0][1]] - p[m.faces[0][0]], p[m.faces[0][2]] - p[m.faces[0][0]]) @ n[m.faces[0][0]]) < 0: m = trimesh.Trimesh(p, m.faces[:, ::-1], process=False)
        parts.append([colour, 0 if lod else -1, -1 if lod else 0, np.array(m.vertices), np.array(m.faces), n])
    tyre(15, 6, thick, thick * 1.02, TYRE, True), tyre(10, 4, thick, thick, TYRE, False)
    hub = trimesh.creation.cylinder(0.045, thick * 1.7, sections=8).apply_translation([x, r, 0]); plain(STEEL, hub, False)
    face = trimesh.creation.cylinder(r - thick * 1.7, thick * 0.7, sections=9).apply_translation([x, r, 0]); parts.append([(96, 98, 100), -1, 0, np.array(face.vertices), np.array(face.faces), None])
    R = r - thick * 1.75
    for k in range(spokes):
        a = k / spokes * 2 * np.pi + 0.3
        m = trimesh.creation.box([R, 0.036, thick * 0.8]).apply_translation([R / 2 + 0.02, 0, 0]).apply_transform(trimesh.transformations.rotation_matrix(a, [0, 0, 1])).apply_translation([x, r, 0])
        plain(STEEL, m, False)
    if disc: plain((112, 114, 118), trimesh.creation.cylinder(0.11, 0.006, sections=12).apply_translation([x, r, thick + 0.012]), False)
def bars(y, x, z=0.33, mirror=0.2):
    pipe(DARK, [x, y, -z], [x, y, z], 0.013, 5)
    for s in (-1, 1):
        pipe((18, 18, 19), [x - 0.005, y, s * (z - 0.12)], [x - 0.012, y, s * (z + 0.005)], 0.021, 7, False)
        pipe(DARK, [x + 0.02, y + 0.02, s * (z - 0.13)], [x + 0.045, y + mirror, s * (z - 0.03)], 0.007, 4, False)
        m = trimesh.creation.uv_sphere(1, count=[5, 7]).apply_scale([0.018, 0.042, 0.066]).apply_translation([x + 0.045, y + mirror + 0.03, s * (z - 0.01)])
        plain(DARK, m, False)

def city():
    """The one with large wheels that half of Athens rides to work, with a box for the helmet."""
    R, XF, XR = 0.29, 0.66, -0.64
    wheel(XF, R, 0.05, 5, True), wheel(XR, R, 0.055, 5, False)
    for s in (-1, 1): pipe(STEEL, [XF, R, s * 0.075], [0.50, 0.74, s * 0.06], 0.021, 6, s > 0)
    cast(BODY, 84, 24, [0.3, 0.3, -0.1], [1.05, 0.7, 0.1], lambda f: arch(f, (XF, R), 0.325, 42, 165, 0.008, 0.062))
    # the shield before the legs, with the lamp of the front let into it
    cast(BODY, 190, 54, [0.2, 0.25, -0.3], [0.75, 1.1, 0.3], lambda f: slab(f, [(0.43, 1.0), (0.55, 0.96), (0.62, 0.80), (0.565, 0.66), (0.47, 0.52), (0.40, 0.30), (0.29, 0.30), (0.33, 0.5), (0.40, 0.70), (0.37, 0.96)], line(f.y, (0.28, 0.13), (0.45, 0.17), (0.7, 0.205), (0.9, 0.16), (1.0, 0.11)) - 1.1 * np.maximum(f.x - 0.5, 0), 0.05))
    cast(BODY, 108, 28, [0.25, 0.9, -0.25], [0.65, 1.2, 0.25], lambda f: least(egg(f, (0.43, 1.045, 0), (0.115, 0.07, 0.155)), egg(f, (0.36, 1.05, 0), (0.09, 0.05, 0.2)), 0.05))
    cast(LAMP, 40, 10, [0.4, 0.9, -0.15], [0.65, 1.15, 0.15], lambda f: egg(f, (0.507, 1.035, 0), (0.062, 0.046, 0.105)))
    for s in (-1, 1): plain(AMBER, trimesh.creation.icosphere(0).apply_scale([0.03, 0.022, 0.03]).apply_translation([0.575, 0.86, s * 0.105]), False)
    # where the feet are, and the tunnel under it
    cast(DARK, 60, 12, [-0.25, 0.2, -0.25], [0.5, 0.5, 0.25], lambda f: slab(f, [(0.42, 0.33), (0.40, 0.25), (-0.1, 0.23), (-0.18, 0.3), (-0.14, 0.4), (-0.05, 0.36)], 0.165, 0.03))
    # the tail: high and narrow at the end
    cast(BODY, 240, 72, [-1.1, 0.3, -0.3], [0.1, 1.0, 0.3], lambda f: slab(f, [(-0.05, 0.36), (0.0, 0.58), (-0.03, 0.76), (-0.3, 0.79), (-0.62, 0.84), (-0.93, 0.88), (-1.0, 0.83), (-0.86, 0.70), (-0.6, 0.62), (-0.42, 0.52), (-0.3, 0.38)], line(f.x, (-1.0, 0.055), (-0.8, 0.11), (-0.45, 0.165), (-0.1, 0.15), (0.0, 0.12)) + 0.02 * np.sin((f.y - 0.55) * 9), 0.06))
    cast(SEAT, 110, 32, [-0.95, 0.65, -0.25], [0.1, 1.0, 0.25], lambda f: slab(f, [(0.0, 0.76), (-0.03, 0.83), (-0.3, 0.83), (-0.4, 0.875), (-0.72, 0.91), (-0.84, 0.89), (-0.82, 0.82), (-0.4, 0.77)], line(f.x, (-0.85, 0.09), (-0.5, 0.14), (-0.2, 0.135), (0, 0.085)), 0.045))
    # engine and exhaust
    cast((70, 72, 76), 84, 12, [-0.8, 0.12, -0.26], [0.0, 0.5, 0.02], lambda f: least(block(f, (-0.42, 0.31, -0.13), (0.27, 0.075, 0.045), 0.04), egg(f, (-0.62, 0.30, -0.13), (0.12, 0.12, 0.055)), 0.05))
    cast((104, 106, 110), 60, 16, [-1.0, 0.15, 0.05], [-0.2, 0.5, 0.3], lambda f: least(rod(f, (-0.86, 0.38, 0.17), (-0.52, 0.30, 0.165), 0.055, 0.045), rod(f, (-0.52, 0.30, 0.165), (-0.25, 0.24, 0.1), 0.022), 0.05))
    # behind: rack, light, plate, mudguard
    cast(DARK, 60, 0, [-1.12, 0.35, -0.12], [-0.6, 0.85, 0.12], lambda f: least(slab(f, [(-0.86, 0.72), (-0.95, 0.72), (-1.04, 0.45), (-1.0, 0.44)], 0.075, 0.015, 1), arch(f, (XR, R), 0.32, 95, 165, 0.008, 0.055), 0.02))
    # far away a board does for the holder of the plate
    m = trimesh.creation.box([0.012, 0.34, 0.12]).apply_transform(trimesh.transformations.rotation_matrix(-0.3, [0, 0, 1])).apply_translation([-0.985, 0.62, 0]); parts.append([DARK, -1, 0, np.array(m.vertices), np.array(m.faces), None])
    plain(RED, trimesh.creation.box([0.05, 0.05, 0.13]).apply_translation([-0.975, 0.80, 0]))
    plain(PLATE, trimesh.creation.box([0.008, 0.13, 0.17]).apply_transform(trimesh.transformations.rotation_matrix(-0.3, [0, 0, 1])).apply_translation([-1.025, 0.60, 0]))
    cast(DARK, 88, 24, [-1.15, 0.85, -0.25], [-0.6, 1.25, 0.25], lambda f: most(block(f, (-0.88, 1.055, 0), (0.18, 0.13, 0.19), 0.07), 0.93 - f.y + 0.0 * f.x, 0.02))
    plain((60, 62, 66), trimesh.creation.box([0.30, 0.025, 0.2]).apply_translation([-0.86, 0.92, 0]))
    bars(1.06, 0.36)

def round_one():
    """The Italian one, all curves."""
    R, XF, XR = 0.225, 0.62, -0.56
    wheel(XF, R, 0.05, 0, False), wheel(XR, R, 0.05, 0, False)
    for x in (XF, XR): plain((168, 170, 172), trimesh.creation.cylinder(0.125, 0.075, sections=12).apply_translation([x, R, 0]), False)
    cast(BODY, 140, 40, [0.3, 0.1, -0.15], [0.95, 0.62, 0.15], lambda f: most(egg(f, (XF, R + 0.015, 0), (0.275, 0.265, 0.09)), 0.235 - f.y + 0.3 * np.abs(f.x - XF), 0.02))
    pipe(STEEL, [XF - 0.02, R, -0.07], [0.47, 0.62, -0.045], 0.024)
    # the shield: a wide curved sheet
    def shield(f):
        flat = np.abs(f.x - line(f.y, (0.24, 0.30), (0.36, 0.385), (0.6, 0.43), (1.0, 0.36)) + 1.9 * f.z ** 2) - 0.014
        wide = np.abs(f.z) - line(f.y, (0.22, 0.15), (0.32, 0.20), (0.6, 0.245), (0.85, 0.20), (0.96, 0.08))
        return least(most(most(flat, wide, 0.03), np.abs(f.y - 0.6) - 0.37, 0.03), rod(f, (0.47, 0.5, 0), (0.39, 0.96, 0), 0.05, 0.04), 0.03)
    cast(BODY, 230, 68, [0.15, 0.2, -0.32], [0.65, 1.05, 0.32], shield)
    cast(BODY, 150, 40, [0.2, 0.9, -0.25], [0.62, 1.2, 0.25], lambda f: least(egg(f, (0.42, 1.06, 0), (0.12, 0.075, 0.08)), rod(f, (0.36, 1.04, -0.19), (0.36, 1.04, 0.19), 0.032), 0.06))
    cast(LAMP, 44, 12, [0.4, 0.95, -0.12], [0.62, 1.18, 0.12], lambda f: egg(f, (0.515, 1.065, 0), (0.035, 0.06, 0.06)))
    cast(DARK, 80, 22, [-0.2, 0.18, -0.25], [0.5, 0.42, 0.25], lambda f: slab(f, [(0.37, 0.31), (0.34, 0.24), (-0.1, 0.23), (-0.12, 0.3)], 0.185, 0.03))
    # the body: a narrow middle with a round cheek on either side
    cast(BODY, 350, 104, [-1.05, 0.2, -0.32], [0.05, 0.9, 0.32], lambda f: least(slab(f, [(-0.08, 0.27), (0.0, 0.5), (-0.06, 0.74), (-0.4, 0.78), (-0.8, 0.74), (-0.95, 0.55), (-0.9, 0.36), (-0.76, 0.40), (-0.6, 0.50), (-0.42, 0.42), (-0.33, 0.27)], line(f.x, (-0.95, 0.07), (-0.6, 0.12), (0, 0.10)), 0.05), least(egg(f, (-0.50, 0.50, 0.135), (0.37, 0.215, 0.115)), egg(f, (-0.50, 0.50, -0.135), (0.37, 0.215, 0.115)), 0.01), 0.035))
    cast((92, 52, 32), 110, 40, [-0.95, 0.65, -0.22], [0.1, 0.98, 0.22], lambda f: slab(f, [(0.0, 0.76), (-0.02, 0.82), (-0.2, 0.845), (-0.45, 0.835), (-0.7, 0.86), (-0.82, 0.83), (-0.8, 0.77), (-0.4, 0.75)], line(f.x, (-0.82, 0.10), (-0.5, 0.15), (-0.2, 0.135), (0, 0.075)), 0.05))
    pipe(STEEL, [-0.55, 0.23, 0.13], [-0.85, 0.25, 0.13], 0.035, 7)
    for s in (-1, 1): pipe(STEEL, [-0.80, 0.80, s * 0.1], [-1.0, 0.86, s * 0.1], 0.009, 4, False)
    pipe(STEEL, [-1.0, 0.86, -0.1], [-1.0, 0.86, 0.1], 0.009, 4, False)
    plain(RED, trimesh.creation.icosphere(1).apply_scale([0.03, 0.045, 0.045]).apply_translation([-0.94, 0.645, 0]))
    plain(PLATE, trimesh.creation.box([0.008, 0.12, 0.16]).apply_translation([-0.965, 0.48, 0]))
    bars(1.05, 0.355, 0.32, 0.22)

def fewer(p, F, want):
    """Down to so many triangles. Perfectly flat places stop the simplifier, so nothing is left perfectly flat."""
    rng = np.random.default_rng(1)
    for go in range(12):
        if len(F) <= want * 1.1: break
        p = p + rng.normal(0, 0.0004, p.shape)
        p, F = fast_simplification.simplify(p.astype(np.float32), F.astype(np.int32), min(0.7, 1 - want / len(F)), agg=4 + go)
    return p, F

def finish(name, near):
    at, normal, colour, index, n0 = [], [], [], [], 0
    whole = trimesh.util.concatenate([trimesh.Trimesh(p[3], p[4], process=False) for p in parts if p[1] >= 0])
    ground = trimesh.creation.box([6, 0.02, 6]).apply_translation([0, -0.012, 0])
    ray = RayMeshIntersector(whole if name.startswith('HELMET') else trimesh.util.concatenate([whole, ground]))
    for col, a, b, p, F, n in parts:
        want = a if near else b
        if want < 0 or (not near and a > 0 and b == 0): continue
        if n is None:  # flat faces keep their edges
            m = trimesh.Trimesh(p, F, process=False)
            p, n, F = p[F].reshape(-1, 3), np.repeat(m.face_normals, 3, 0), np.arange(len(F) * 3).reshape(-1, 3)
        elif want:
            q, f = fewer(p, F, want)
            from scipy.spatial import cKDTree
            d, i = cKDTree(p).query(q, k=4)
            w = 1 / (d + 1e-4)
            n = (n[i] * w[..., None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True)
            p, F = q.astype(float), f
        if want and len(F) > want * 1.2: print('  ', col, want, len(F))
        # how much sky it sees
        k = np.arange(64) + 0.5
        z, t = np.sqrt(1 - k / 64), k * 2.399963
        l = np.stack([np.sqrt(k / 64) * np.cos(t), np.sqrt(k / 64) * np.sin(t), z], 1)
        u = np.cross(n, np.where(np.abs(n[:, :1]) < 0.8, [[1.0, 0, 0]], [[0, 1.0, 0]])); u /= np.linalg.norm(u, axis=1, keepdims=True)
        v = np.cross(n, u)
        d = (l[None, :, 0:1] * u[:, None] + l[None, :, 1:2] * v[:, None] + l[None, :, 2:3] * n[:, None]).reshape(-1, 3)
        o = np.repeat(p[:, None] + n[:, None] * 0.004, 64, 1).reshape(-1, 3)
        hit, who, _ = ray.intersects_location(o, d, multiple_hits=False)
        light = np.ones(len(o)); light[who] = np.clip(np.linalg.norm(hit - o[who], axis=1) / 0.35, 0, 1) ** 0.6
        ao = 0.35 + 0.65 * light.reshape(-1, 64).mean(1)
        at.append(p), normal.append(n), colour.append(np.stack([np.full(len(p), 255), np.full(len(p), 255), ao * 255], 1) if col == BODY else np.array(col)[None] * ao[:, None]), index.append(F + n0)
        n0 += len(p)
    at, normal, colour, index = (np.concatenate(a) for a in (at, normal, colour, index))
    print(name, len(index), 'triangles', len(at), 'points')
    blob = b''.join([np.array([len(at), len(index) * 3], '<u2').tobytes(), np.round(at * 16000).astype('<i2').tobytes(), index.astype('<u2').tobytes(), np.round(normal * 127).astype('i1').tobytes(), np.clip(np.round(colour), 0, 255).astype('u1').tobytes()])
    return f"export const {name} = '{base64.b64encode(blob).decode()}';"

def helmet():
    """Its middle is where that of the head would be."""
    shell = lambda f: least(egg(f, (-0.015, 0.02, 0), (0.148, 0.14, 0.124)), egg(f, (0.03, -0.05, 0), (0.108, 0.088, 0.098)), 0.07)
    cast((226, 226, 220), 120, 36, [-0.25, -0.25, -0.25], [0.25, 0.25, 0.25], shell)
    cast((26, 28, 33), 60, 14, [-0.25, -0.25, -0.25], [0.25, 0.25, 0.25], lambda f: most(most(shell(f) - 0.006, np.abs(f.y - 0.008) - 0.048, 0.012), 0.012 - f.x, 0.012))

text = ['// Made by tools/scooters.py. Not to be changed by hand.']
for name, make in (('CITY', city), ('ROUND', round_one), ('HELMET', helmet)):
    parts.clear()
    make()
    text += [finish(name, True), finish(name + '_FAR', False)]
OUT.write_text('\n'.join(text) + '\n')
