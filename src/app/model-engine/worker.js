/* global jscadModeling, Module, MANIFOLD_WASM */
// Runs a model script (JSCAD) in a Web Worker inside a sandboxed frame: see src/lib/model3d.ts. route.ts puts
// JSCAD and Manifold in front of this file. In: the script. Out: { positions } (nine numbers per triangle,
// in mm) or { error }.

self.onmessage = async ({ data: source }) => {
  try {
    const wasm = Uint8Array.from(atob(MANIFOLD_WASM), (c) => c.charCodeAt(0));
    const manifold = await Module({ wasmBinary: wasm.buffer });
    manifold.setup();
    patchBooleans(manifold);
    const positions = trianglesOf(runScript(source));
    self.postMessage({ positions }, [positions.buffer]);
  } catch (err) {
    self.postMessage({ error: String(err?.message ?? err) });
  }
};

function runScript(source) {
  const require = (name) => {
    if (name === "@jscad/modeling") return jscadModeling;
    throw new Error(`Cannot load "${name}"`);
  };
  const mod = { exports: {} };
  const main = new Function("require", "module", "exports", `${source}\n;return module.exports.main ?? (typeof main === "function" ? main : null);`)(
    require,
    mod,
    mod.exports,
  );
  if (typeof main !== "function") throw new Error("The script has no main()");
  return main({});
}

function trianglesOf(result) {
  const { geom3 } = jscadModeling.geometries;
  const solids = [result].flat(Infinity).filter((g) => geom3.isA(g));
  if (!solids.length) throw new Error("main() returned no solid");
  const out = [];
  // One clean body: overlapping parts are joined, so a slicer sees no walls inside.
  for (const { vertices } of geom3.toPolygons(jscadModeling.booleans.union(solids))) {
    for (let i = 2; i < vertices.length; i++) out.push(...vertices[0], ...vertices[i - 1], ...vertices[i]);
  }
  return new Float32Array(out);
}

/**
 * JSCAD's own union/subtract/intersect leave hairline gaps, which slicers reject. Manifold's results are always
 * closed, so it does those three; JSCAD remains the fallback for a shape Manifold can't read.
 */
function patchBooleans({ Manifold, Mesh }) {
  const { booleans, geometries } = jscadModeling;
  const { geom3, poly3 } = geometries;

  const toManifold = (solid) => {
    const ids = new Map();
    const vertices = [];
    const triangles = [];
    const idOf = (v) => {
      const key = v.map((n) => Math.round(n * 1e5)).join();
      let id = ids.get(key);
      if (id === undefined) {
        id = ids.size;
        ids.set(key, id);
        vertices.push(...v);
      }
      return id;
    };
    for (const polygon of geom3.toPolygons(solid)) {
      const p = polygon.vertices.map(idOf);
      for (let i = 2; i < p.length; i++) {
        if (p[0] !== p[i - 1] && p[i - 1] !== p[i] && p[0] !== p[i]) triangles.push(p[0], p[i - 1], p[i]);
      }
    }
    return new Manifold(new Mesh({ numProp: 3, vertProperties: new Float32Array(vertices), triVerts: new Uint32Array(triangles) }));
  };

  const toSolid = (body) => {
    const { numProp, vertProperties, triVerts } = body.getMesh();
    const at = (i) => Array.from(vertProperties.subarray(triVerts[i] * numProp, triVerts[i] * numProp + 3));
    const polygons = [];
    for (let i = 0; i < triVerts.length; i += 3) polygons.push(poly3.create([at(i), at(i + 1), at(i + 2)]));
    return geom3.create(polygons);
  };

  for (const [name, operation] of [["union", "union"], ["subtract", "difference"], ["intersect", "intersection"]]) {
    const original = booleans[name];
    booleans[name] = (...args) => {
      const solids = args.flat(Infinity);
      if (!solids.every((g) => geom3.isA(g))) return original(...args);
      try {
        return toSolid(Manifold[operation](solids.map(toManifold)));
      } catch {
        return original(...args);
      }
    };
  }
}
