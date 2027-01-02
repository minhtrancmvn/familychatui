/* global jscadModeling, Module, MANIFOLD_WASM, LETTERS */
// Runs a model script (JSCAD) in a Web Worker inside a sandboxed frame: see src/lib/model3d.ts. route.ts puts
// JSCAD and Manifold in front of this file. In: the script. Out: { positions } (nine numbers per triangle,
// in mm) or { error }.

self.onmessage = async ({ data: source }) => {
  try {
    const wasm = Uint8Array.from(atob(MANIFOLD_WASM), (c) => c.charCodeAt(0));
    const manifold = await Module({ wasmBinary: wasm.buffer });
    manifold.setup();
    const toSolid = patchBooleans(manifold);
    patchHullChain();
    addLettering(manifold, toSolid);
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
  return toSolid;
}

/** JSCAD joins a chain of hulls with its own union, which brings the gaps back: join them with ours. */
function patchHullChain() {
  const { booleans, geometries, hulls } = jscadModeling;
  const original = hulls.hullChain;
  hulls.hullChain = (...args) => {
    const shapes = args.flat(Infinity);
    if (shapes.length < 2 || !shapes.every((g) => geometries.geom3.isA(g))) return original(...args);
    return booleans.union(shapes.slice(1).map((shape, i) => hulls.hull(shapes[i], shape)));
  };
}

/**
 * text.textSolid({ input, size, height }): raised lettering with every Vietnamese accent, which JSCAD's own font
 * lacks. `size` is the height of a capital letter and `height` the thickness, in mm. It is centered on X and Y and
 * stands on z = 0.
 */
function addLettering({ CrossSection }, toSolid) {
  jscadModeling.text.textSolid = ({ input, size = 10, height = 2 } = {}) => {
    if (!(size > 0) || !(height > 0)) throw new Error("textSolid: size and height must be above 0");
    const scale = size / LETTERS.cap;
    const contours = [];
    String(input ?? "").normalize("NFC").split("\n").forEach((line, row) => {
      // A character without an outline, such as an emoji, is left out.
      const letters = Array.from(line, (c) => LETTERS.letters[c]).filter(Boolean);
      let x = -letters.reduce((sum, [advance]) => sum + advance, 0) / 2;
      const y = -row * LETTERS.cap * 1.8;
      for (const [advance, ...outlines] of letters) {
        for (const o of outlines) {
          const points = [];
          for (let i = 0; i < o.length; i += 2) points.push([(o[i] + x) * scale, (o[i + 1] + y) * scale]);
          contours.push(points);
        }
        x += advance;
      }
    });
    if (!contours.length) throw new Error(`textSolid: no letters in "${input}"`);
    const flat = new CrossSection(contours);
    if (flat.isEmpty()) throw new Error("textSolid: the letters came out empty");
    const { min, max } = flat.bounds();
    return toSolid(flat.translate([-(min[0] + max[0]) / 2, -(min[1] + max[1]) / 2]).extrude(height));
  };
}
