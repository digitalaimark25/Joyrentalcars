"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";

interface CustomGlbModelProps {
  modelUrl: string;
}

/**
 * Loads a custom .glb model via useGLTF, auto-normalizes its scale & floor alignment,
 * and enhances opaque body materials with glossy automotive clearcoat.
 */
export function CustomGlbModel({ modelUrl }: CustomGlbModelProps) {
  const { scene } = useGLTF(modelUrl);

  const normalizedScene = useMemo(() => {
    const clone = scene.clone(true);

    // Apply subtle glossy clearcoat enhancement and shadows
    clone.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;

        const enhanceMat = (mat: THREE.Material) => {
          if (
            mat instanceof THREE.MeshStandardMaterial ||
            mat instanceof THREE.MeshPhysicalMaterial
          ) {
            const clonedMat = mat.clone();
            if (clonedMat instanceof THREE.MeshPhysicalMaterial) {
              if (!clonedMat.transparent && clonedMat.roughness < 0.65) {
                clonedMat.clearcoat = Math.max(clonedMat.clearcoat || 0, 0.9);
                clonedMat.clearcoatRoughness = Math.min(
                  clonedMat.clearcoatRoughness || 0.15,
                  0.12
                );
              }
            }
            clonedMat.envMapIntensity = Math.max(
              clonedMat.envMapIntensity || 1,
              1.4
            );
            return clonedMat;
          }
          return mat;
        };

        if (Array.isArray(node.material)) {
          node.material = node.material.map(enhanceMat);
        } else if (node.material) {
          node.material = enhanceMat(node.material);
        }
      }
    });

    // Compute bounding box to auto-normalize scale (~4.6 units longest axis) and place on y = 0
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    const targetLength = 4.6;
    const scale = targetLength / maxAxis;

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    return clone;
  }, [scene]);

  return <primitive object={normalizedScene} />;
}

interface GlbErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface GlbErrorBoundaryState {
  hasError: boolean;
}

export class GlbErrorBoundary extends React.Component<
  GlbErrorBoundaryProps,
  GlbErrorBoundaryState
> {
  constructor(props: GlbErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): GlbErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Failed to load custom .glb model, falling back to 3D silhouette:", error.message);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
