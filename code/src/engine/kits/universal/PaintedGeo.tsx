// PaintedGeo — React Three Fiber wrappers for style-short's hand-painted `paint.ts` surfaces + metric `boxUVs`/`planeUVs`.
// Every building wall, pillar, roof, chimney, road, sidewalk, and lawn gets 1024-2048px hand-painted inked joints,
// bump maps, weathering stains, and ground grime with ZERO stretched UVs and ZERO flat untextured toy-block faces!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { paint, boxUVs, planeUVs, type Surface, type PaintOpts } from '../../look/paint';
import { rng } from '../../look/util';

export type V3 = [number, number, number];

/** 3D Box with metric world-space UVs (`boxUVs`) and hand-painted inked/bumped surface (`paint.ts`). */
export const PaintedBox: React.FC<{
  size: [number, number, number];
  surface: Surface;
  paintOpts?: PaintOpts;
  position?: V3;
  rotation?: V3;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
  size,
  surface,
  paintOpts = {},
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
}) => {
  const [w, h, d] = size;
  const seed = paintOpts.seed ?? 1;
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(w, h, d);
    boxUVs(g, w, h, d, rng(seed * 97 + Math.round(w * 13 + h * 7 + d * 5)));
    return g;
  }, [w, h, d, seed]);
  const mat = useMemo(() => paint(surface, paintOpts), [surface, JSON.stringify(paintOpts)]);
  return (
    <mesh
      geometry={geo}
      material={mat}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
};

/** 3D Plane with metric world-space UVs (`planeUVs`) and hand-painted surface (`paint.ts`). */
export const PaintedPlane: React.FC<{
  size: [number, number];
  surface: Surface;
  paintOpts?: PaintOpts;
  position?: V3;
  rotation?: V3;
  receiveShadow?: boolean;
}> = ({
  size,
  surface,
  paintOpts = {},
  position = [0, 0, 0],
  rotation = [-Math.PI / 2, 0, 0],
  receiveShadow = true,
}) => {
  const [w, h] = size;
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h);
    planeUVs(g, w, h);
    return g;
  }, [w, h]);
  const mat = useMemo(() => paint(surface, paintOpts), [surface, JSON.stringify(paintOpts)]);
  return (
    <mesh
      geometry={geo}
      material={mat}
      position={position}
      rotation={rotation}
      receiveShadow={receiveShadow}
    />
  );
};
