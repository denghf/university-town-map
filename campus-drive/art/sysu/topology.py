"""Non-destructive audit in local metric coordinates, after reopening.

The campus is kilometres from the original scene origin. Calculating
triangle area by accumulating cross-products of uncentred world-space
float32 vertices loses precision on very small features, so use double
precision lengths of local edges. Separate shared edges of several
touching components from actual reversed adjacent faces.
"""
from pathlib import Path
import bpy, json
import numpy as np

root = Path(__file__).resolve().parents[2]
out = root / '.cache/review'
out.mkdir(exist_ok=True, parents=True)
expected = json.loads((root / '.cache/blend/check.json').read_text())
totals = dict(meshes=0, triangles=0, collapsed=0, inconsistent=0,
              multiEdges=0, shortEdges=0, minimumArea=1e20)
issues = []
for ob in bpy.context.scene.objects:
    if ob.type != 'MESH' or not ob.name.startswith('UT_'):
        continue
    me = ob.data
    nv, nf = len(me.vertices), len(me.polygons)
    assert len(me.loops) == nf * 3
    coord = np.empty(nv * 3, np.float32)
    me.vertices.foreach_get('co', coord)
    coord = coord.reshape((-1, 3)).astype(np.float64)
    corners = np.empty(nf * 3, np.int32)
    me.loops.foreach_get('vertex_index', corners)
    faces = corners.reshape((-1, 3))
    assert np.isfinite(coord).all() and faces.max() < nv and faces.min() >= 0
    base = coord[faces[:, 0]]
    u, v = coord[faces[:, 1]] - base, coord[faces[:, 2]] - base
    area = np.linalg.norm(np.cross(u, v), axis=1) * 0.5
    assert np.isfinite(area).all()
    totals['meshes'] += 1
    totals['triangles'] += nf
    totals['minimumArea'] = min(totals['minimumArea'], float(area.min()))
    dropped = int(np.count_nonzero(area < 1e-10))
    totals['collapsed'] += dropped
    # Group by unordered endpoints. On a two-face edge the two direction
    # signs must be opposite. Three or more faces can meet along the edge
    # of two joined box sections, particularly on railings and bleachers.
    a = corners
    b = np.roll(faces, -1, axis=1).ravel()
    pairs = np.minimum(a, b).astype('int64') * nv + np.maximum(a, b)
    short = int(np.count_nonzero(np.sum((coord[a] - coord[b])**2, axis=1) < 1e-14))
    totals['shortEdges'] += short
    sequence = np.argsort(pairs)
    keys = pairs[sequence]
    flags = (a < b)[sequence]
    first = np.r_[0, 1 + np.flatnonzero(keys[:-1] != keys[1:])]
    counts = np.diff(np.r_[first, len(keys)])
    twins = first[counts == 2]
    totals['multiEdges'] += int(np.count_nonzero(counts > 2))
    bad = int(np.count_nonzero(flags[twins] == flags[twins + 1]))
    totals['inconsistent'] += bad
    if dropped or short or bad:
        issues.append(dict(name=ob.name, small=dropped, short=short, flipped=bad))

print('Local geometry', totals, 'issues', issues[:6], flush=True)
(out / 'local-geometry.json').write_text(json.dumps(dict(totals=totals, issues=issues),
                                                    ensure_ascii=False, indent=2))
assert totals['triangles'] == expected['triangles']
assert totals['meshes'] == len(expected['parts'])
assert not issues, 'Inspect .cache/review/local-geometry.json'
