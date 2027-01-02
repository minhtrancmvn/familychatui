"use client";

import { useEffect, useRef, useState } from "react";
import {
  AmbientLight,
  Box3,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import type { ReplyFile } from "@/lib/files";
import { Button } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { isClosed, modelTriangles, type Triangles } from "@/lib/model3d";

type Result = { triangles: Triangles; size: number[]; closed: boolean } | { error: string };

/** A 3D model that turns with a drag or the arrow keys and zooms with a pinch or the wheel. */
export default function ModelView({ file, onFix }: { file: ReplyFile; onFix: (problem: string) => void }) {
  const t = useT();
  const holder = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<Result | null>(null);
  const { lang, text } = file;

  useEffect(() => {
    let gone = false;
    modelTriangles({ name: "", kind: "model", lang, text }).then(
      (triangles) => {
        if (gone) return;
        const size = new Box3().setFromArray(triangles).getSize(new Vector3()).toArray();
        setResult({ triangles, size, closed: isClosed(triangles) });
      },
      (err) => !gone && setResult({ error: err instanceof Error ? err.message : String(err) }),
    );
    return () => {
      gone = true;
    };
  }, [lang, text]);

  const triangles = result && "triangles" in result ? result.triangles : null;
  useEffect(() => {
    if (!triangles || !holder.current) return;
    try {
      return show(holder.current, triangles);
    } catch (err) {
      console.error("[model] no 3D view:", err);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the drawing surface itself failed
      setResult({ error: "WebGL" });
    }
  }, [triangles]);

  if (!result) {
    return (
      <p role="status" className="p-5 text-sm text-muted">
        {t("file.building")}…
      </p>
    );
  }
  if ("error" in result) {
    return (
      <div role="alert" className="p-5 text-sm">
        <p>{t(result.error === "WebGL" ? "file.no3d" : "file.modelFailed")}</p>
        {result.error !== "WebGL" && <p className="mt-2 break-words font-mono text-xs text-muted">{result.error}</p>}
        {result.error !== "WebGL" && (
          <Button variant="primary" className="mt-4" onClick={() => onFix(result.error)}>
            {t("file.fix")}
          </Button>
        )}
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <div
        ref={holder}
        role="img"
        tabIndex={0}
        aria-label={t("file.modelLabel", { name: file.name })}
        className="min-h-0 flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
      />
      <div className="px-4 py-3 text-sm text-muted">
        <p>{t("file.size", { size: result.size.map((n) => Number(n.toFixed(1))).join(" × ") })}</p>
        {!result.closed && (
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="text-danger">{t("file.gaps")}</p>
            <Button className="shrink-0" onClick={() => onFix("The mesh has open edges, so it is not watertight.")}>
              {t("file.fix")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function show(holder: HTMLElement, triangles: Triangles): () => void {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.domElement.style.display = "block";
  holder.appendChild(renderer.domElement);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(triangles, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const { center, radius } = geometry.boundingSphere ?? new Sphere(new Vector3(), 1);
  const material = new MeshStandardMaterial({ color: 0xff7a33, roughness: 0.65, flatShading: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  // Outlines: lettering and steps in one colour are hard to see by shading alone.
  const edges = new EdgesGeometry(geometry, 30);
  const ink = new LineBasicMaterial({ color: 0x5a1e00 });

  const camera = new PerspectiveCamera(40, 1, radius / 100, radius * 100);
  camera.up.set(0, 0, 1);
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(-1, 1.5, 1);
  camera.add(key);
  const scene = new Scene();
  scene.add(new Mesh(geometry, material), new LineSegments(edges, ink), new AmbientLight(0xffffff, 1.1), camera);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(center);
  controls.minDistance = radius * 0.3;
  controls.maxDistance = radius * 20;
  const draw = () => renderer.render(scene, camera);
  controls.addEventListener("change", draw);

  let placed = false;
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = holder;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!placed) {
      placed = true;
      // Far enough back that the whole model fits the narrow side too.
      const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect));
      camera.position.copy(center).addScaledVector(new Vector3(0.6, -1, 0.65).normalize(), (radius * 1.1) / Math.sin(half));
      controls.update();
    }
    draw();
  });
  resize.observe(holder);

  const onKey = (e: KeyboardEvent) => {
    const turn = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!turn) return;
    e.preventDefault();
    const offset = camera.position.clone().sub(center);
    const sideways = new Vector3().crossVectors(camera.up, offset).normalize();
    const tilted = offset.clone().applyAxisAngle(sideways, turn[1] * 0.2);
    // Not over the top: the view would flip.
    if (Math.abs(tilted.clone().normalize().z) < 0.98) offset.copy(tilted);
    camera.position.copy(center).add(offset.applyAxisAngle(camera.up, turn[0] * 0.2));
    controls.update();
  };
  holder.addEventListener("keydown", onKey);

  return () => {
    holder.removeEventListener("keydown", onKey);
    resize.disconnect();
    controls.dispose();
    geometry.dispose();
    material.dispose();
    edges.dispose();
    ink.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
