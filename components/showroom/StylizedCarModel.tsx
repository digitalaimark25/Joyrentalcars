"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { CarBodyType } from "@/lib/types";

interface StylizedCarModelProps {
  bodyType: CarBodyType;
  colorHex?: string;
  spinWheels?: boolean;
}

interface BodySpec {
  halfWidth: number;
  cabinHalfWidth: number;
  wheelBaseFront: number;
  wheelBaseRear: number;
  wheelRadius: number;
  wheelWidth: number;
  wheelTrack: number;
  frontX: number;
  rearX: number;
  headlightY: number;
  taillightY: number;
  grilleY: number;
  grilleHeight: number;
  grilleWidth: number;
  mirrorX: number;
  mirrorY: number;
  beltY: number;
  hasRoofRails: boolean;
  bodyShape: () => THREE.Shape;
  cabinShape: () => THREE.Shape;
  sideWindowShape: () => THREE.Shape;
}

function getBodySpec(bodyType: CarBodyType): BodySpec {
  switch (bodyType) {
    case "suv":
      return {
        halfWidth: 0.96,
        cabinHalfWidth: 0.78,
        wheelBaseFront: 1.46,
        wheelBaseRear: -1.42,
        wheelRadius: 0.42,
        wheelWidth: 0.28,
        wheelTrack: 0.90,
        frontX: 2.38,
        rearX: -2.30,
        headlightY: 0.90,
        taillightY: 1.02,
        grilleY: 0.72,
        grilleHeight: 0.38,
        grilleWidth: 0.96,
        mirrorX: 0.68,
        mirrorY: 1.18,
        beltY: 1.08,
        hasRoofRails: true,
        bodyShape: () => {
          const s = new THREE.Shape();
          // Ground rocker panel
          s.moveTo(-2.22, 0.34);
          s.lineTo(2.26, 0.34);
          // Aerodynamic tapered front bumper & sculpted nose
          s.bezierCurveTo(2.42, 0.38, 2.45, 0.56, 2.40, 0.80);
          s.bezierCurveTo(2.36, 0.96, 2.24, 1.02, 1.98, 1.05);
          // Sleek sloped SUV hood
          s.bezierCurveTo(1.62, 1.08, 1.28, 1.10, 1.04, 1.12);
          // Raked windshield
          s.bezierCurveTo(0.84, 1.32, 0.62, 1.56, 0.34, 1.66);
          // Modern gently arched SUV roofline
          s.bezierCurveTo(-0.22, 1.71, -1.06, 1.70, -1.68, 1.64);
          // Sleek fastback rear hatch & spoiler lip
          s.bezierCurveTo(-1.98, 1.60, -2.14, 1.38, -2.24, 1.08);
          s.bezierCurveTo(-2.34, 0.84, -2.36, 0.56, -2.28, 0.40);
          s.quadraticCurveTo(-2.26, 0.34, -2.22, 0.34);
          return s;
        },
        cabinShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.06, 1.09);
          s.lineTo(1.00, 1.09);
          s.bezierCurveTo(0.82, 1.30, 0.60, 1.52, 0.34, 1.61);
          s.bezierCurveTo(-0.22, 1.66, -1.04, 1.65, -1.64, 1.59);
          s.bezierCurveTo(-1.90, 1.55, -2.02, 1.32, -2.06, 1.09);
          return s;
        },
        sideWindowShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-1.82, 1.12);
          s.lineTo(0.76, 1.12);
          s.bezierCurveTo(0.58, 1.32, 0.44, 1.48, 0.24, 1.55);
          s.bezierCurveTo(-0.34, 1.58, -1.02, 1.57, -1.56, 1.52);
          s.bezierCurveTo(-1.74, 1.48, -1.80, 1.28, -1.82, 1.12);
          return s;
        },
      };

    case "van":
      return {
        halfWidth: 0.95,
        cabinHalfWidth: 0.82,
        wheelBaseFront: 1.58,
        wheelBaseRear: -1.48,
        wheelRadius: 0.37,
        wheelWidth: 0.25,
        wheelTrack: 0.89,
        frontX: 2.48,
        rearX: -2.40,
        headlightY: 0.78,
        taillightY: 1.02,
        grilleY: 0.63,
        grilleHeight: 0.35,
        grilleWidth: 0.96,
        mirrorX: 1.04,
        mirrorY: 1.12,
        beltY: 1.04,
        hasRoofRails: true,
        bodyShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.34, 0.26);
          s.lineTo(2.38, 0.26);
          // Modern aerodynamic V-Class front bumper & sloped short hood
          s.bezierCurveTo(2.52, 0.30, 2.54, 0.50, 2.48, 0.74);
          s.bezierCurveTo(2.42, 0.90, 2.26, 0.97, 1.96, 1.01);
          s.bezierCurveTo(1.74, 1.04, 1.58, 1.06, 1.44, 1.10);
          // Sleek sweeping panoramic windshield
          s.bezierCurveTo(1.24, 1.34, 1.02, 1.62, 0.74, 1.72);
          // Smooth sculpted luxury van roofline
          s.bezierCurveTo(0.05, 1.77, -1.30, 1.76, -2.14, 1.70);
          // Tapered rear spoiler & vertical tailgate
          s.bezierCurveTo(-2.34, 1.68, -2.40, 1.48, -2.42, 1.14);
          s.bezierCurveTo(-2.45, 0.80, -2.44, 0.44, -2.38, 0.30);
          s.quadraticCurveTo(-2.36, 0.26, -2.34, 0.26);
          return s;
        },
        cabinShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.28, 1.05);
          s.lineTo(1.38, 1.05);
          s.bezierCurveTo(1.18, 1.30, 0.98, 1.56, 0.72, 1.66);
          s.bezierCurveTo(0.05, 1.70, -1.26, 1.70, -2.08, 1.64);
          s.bezierCurveTo(-2.24, 1.62, -2.28, 1.38, -2.28, 1.05);
          return s;
        },
        sideWindowShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.14, 1.08);
          s.lineTo(1.18, 1.08);
          s.bezierCurveTo(1.02, 1.30, 0.86, 1.50, 0.64, 1.59);
          s.bezierCurveTo(0.02, 1.62, -1.22, 1.62, -2.00, 1.57);
          s.bezierCurveTo(-2.12, 1.54, -2.14, 1.32, -2.14, 1.08);
          return s;
        },
      };

    case "coupe":
      return {
        halfWidth: 0.95,
        cabinHalfWidth: 0.72,
        wheelBaseFront: 1.44,
        wheelBaseRear: -1.36,
        wheelRadius: 0.35,
        wheelWidth: 0.27,
        wheelTrack: 0.90,
        frontX: 2.38,
        rearX: -2.22,
        headlightY: 0.60,
        taillightY: 0.74,
        grilleY: 0.48,
        grilleHeight: 0.24,
        grilleWidth: 0.92,
        mirrorX: 0.50,
        mirrorY: 0.89,
        beltY: 0.85,
        hasRoofRails: false,
        bodyShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.12, 0.20);
          s.lineTo(2.26, 0.20);
          // Low aggressive aerodynamic front splitter & sloped nose
          s.bezierCurveTo(2.42, 0.24, 2.44, 0.42, 2.36, 0.58);
          s.bezierCurveTo(2.24, 0.72, 1.96, 0.78, 1.52, 0.82);
          s.bezierCurveTo(1.24, 0.85, 1.00, 0.86, 0.82, 0.88);
          // Steeply raked windshield flowing into a fastback coupe arch
          s.bezierCurveTo(0.54, 1.12, 0.20, 1.28, -0.22, 1.29);
          s.bezierCurveTo(-0.76, 1.30, -1.32, 1.14, -1.86, 0.90);
          // Subtle ducktail rear deck & sculpted bumper
          s.bezierCurveTo(-2.06, 0.88, -2.22, 0.84, -2.26, 0.72);
          s.bezierCurveTo(-2.30, 0.54, -2.26, 0.30, -2.18, 0.22);
          s.closePath();
          return s;
        },
        cabinShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-1.58, 0.87);
          s.lineTo(0.76, 0.87);
          s.bezierCurveTo(0.50, 1.08, 0.18, 1.23, -0.22, 1.24);
          s.bezierCurveTo(-0.72, 1.24, -1.18, 1.08, -1.58, 0.87);
          return s;
        },
        sideWindowShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-1.26, 0.90);
          s.lineTo(0.56, 0.90);
          s.bezierCurveTo(0.32, 1.08, 0.08, 1.18, -0.24, 1.19);
          s.bezierCurveTo(-0.64, 1.19, -0.98, 1.06, -1.26, 0.90);
          return s;
        },
      };

    case "sedan":
    default:
      // 2022/2023 Mercedes-Benz E-Class Executive Sedan silhouette
      return {
        halfWidth: 0.93,
        cabinHalfWidth: 0.73,
        wheelBaseFront: 1.48,
        wheelBaseRear: -1.42,
        wheelRadius: 0.35,
        wheelWidth: 0.25,
        wheelTrack: 0.88,
        frontX: 2.42,
        rearX: -2.30,
        headlightY: 0.66,
        taillightY: 0.78,
        grilleY: 0.54,
        grilleHeight: 0.27,
        grilleWidth: 0.90,
        mirrorX: 0.62,
        mirrorY: 0.96,
        beltY: 0.91,
        hasRoofRails: false,
        bodyShape: () => {
          const s = new THREE.Shape();
          // Ground sill / sculpted rocker line
          s.moveTo(-2.18, 0.22);
          s.lineTo(2.30, 0.22);
          // Aerodynamic tapered front bumper & nose curve
          s.bezierCurveTo(2.46, 0.26, 2.48, 0.46, 2.42, 0.66);
          s.bezierCurveTo(2.36, 0.78, 2.18, 0.83, 1.88, 0.86);
          // Long sleek sloped executive hood
          s.bezierCurveTo(1.52, 0.90, 1.20, 0.91, 0.98, 0.94);
          // Raked aerodynamic windshield
          s.bezierCurveTo(0.72, 1.16, 0.44, 1.35, 0.08, 1.39);
          // Flowing coupe-like executive sedan roofline
          s.bezierCurveTo(-0.34, 1.41, -0.78, 1.39, -1.10, 1.24);
          // Smooth C-pillar into sculpted rear trunk deck
          s.bezierCurveTo(-1.34, 1.12, -1.50, 0.98, -1.68, 0.95);
          s.bezierCurveTo(-1.94, 0.93, -2.14, 0.91, -2.26, 0.84);
          // Tapered rear bumper & diffuser undercut
          s.bezierCurveTo(-2.36, 0.72, -2.36, 0.42, -2.26, 0.26);
          s.quadraticCurveTo(-2.22, 0.22, -2.18, 0.22);
          return s;
        },
        cabinShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-1.52, 0.92);
          s.lineTo(0.92, 0.92);
          s.bezierCurveTo(0.68, 1.13, 0.42, 1.30, 0.08, 1.34);
          s.bezierCurveTo(-0.32, 1.36, -0.74, 1.34, -1.04, 1.20);
          s.bezierCurveTo(-1.26, 1.09, -1.38, 0.98, -1.52, 0.92);
          return s;
        },
        sideWindowShape: () => {
          const s = new THREE.Shape();
          s.moveTo(-1.30, 0.95);
          s.lineTo(0.72, 0.95);
          s.bezierCurveTo(0.50, 1.12, 0.30, 1.26, 0.04, 1.29);
          s.bezierCurveTo(-0.32, 1.30, -0.68, 1.28, -0.94, 1.16);
          s.bezierCurveTo(-1.12, 1.08, -1.20, 1.00, -1.30, 0.95);
          return s;
        },
      };
  }
}

function AlloyWheel({
  position,
  radius,
  width,
  spin,
}: {
  position: [number, number, number];
  radius: number;
  width: number;
  spin: boolean;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const sideSign = position[2] >= 0 ? 1 : -1;

  useFrame((_, delta) => {
    if (spin && wheelRef.current) {
      wheelRef.current.rotation.z -= delta * 0.4;
    }
  });

  const spokes = [0, 1, 2, 3, 4];

  return (
    <group position={position}>
      {/* Recessed dark wheel-well arch backing so wheels sit naturally inside fenders */}
      <mesh
        position={[0, 0.03, -sideSign * 0.04]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[radius * 1.12, radius * 1.12, width * 1.18, 32]} />
        <meshStandardMaterial color="#070708" roughness={0.95} metalness={0.05} />
      </mesh>

      <group ref={wheelRef}>
        {/* Rounded low-profile tire */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[radius, radius, width, 40]} />
          <meshStandardMaterial color="#151517" roughness={0.82} metalness={0.08} />
        </mesh>

        {/* Outer sidewall torus lip for curved tire shoulder */}
        <mesh position={[0, 0, sideSign * (width / 2 - 0.015)]}>
          <torusGeometry args={[radius * 0.85, radius * 0.14, 12, 36]} />
          <meshStandardMaterial color="#18181b" roughness={0.78} metalness={0.1} />
        </mesh>

        {/* Dark concave inner rim barrel */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.72, radius * 0.72, width + 0.01, 32]} />
          <meshStandardMaterial color="#1d1e23" roughness={0.35} metalness={0.78} />
        </mesh>

        {/* Machined diamond-cut outer rim ring */}
        <mesh position={[0, 0, sideSign * (width / 2 + 0.005)]}>
          <torusGeometry args={[radius * 0.69, radius * 0.048, 12, 36]} />
          <meshStandardMaterial color="#e0e4ec" metalness={0.96} roughness={0.12} />
        </mesh>

        {/* Ventilated brake disc */}
        <mesh
          position={[0, 0, sideSign * (width / 2 - 0.045)]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[radius * 0.56, radius * 0.56, 0.02, 24]} />
          <meshStandardMaterial color="#6e737d" metalness={0.86} roughness={0.32} />
        </mesh>

        {/* 5 Twin-Spoke AMG-style machined spokes */}
        {spokes.map((idx) => {
          const baseAngle = (idx * Math.PI * 2) / 5;
          return (
            <group key={idx}>
              {[-0.14, 0.14].map((offset, sIdx) => (
                <group key={sIdx} rotation={[0, 0, baseAngle + offset]}>
                  <mesh position={[0, radius * 0.34, sideSign * (width / 2 + 0.002)]}>
                    <boxGeometry args={[radius * 0.055, radius * 0.62, 0.016]} />
                    <meshStandardMaterial
                      color="#e3e7ef"
                      metalness={0.96}
                      roughness={0.12}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          );
        })}

        {/* JOY Gold center hub cap */}
        <mesh
          position={[0, 0, sideSign * (width / 2 + 0.01)]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[radius * 0.15, radius * 0.15, 0.016, 24]} />
          <meshStandardMaterial color="#FFBD00" metalness={0.88} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

export function StylizedCarModel({
  bodyType,
  colorHex = "#0B0B0B",
  spinWheels = true,
}: StylizedCarModelProps) {
  const spec = useMemo(() => getBodySpec(bodyType), [bodyType]);

  // Smooth sculpted curved main body shell with generous beveled shoulders
  const bodyGeometry = useMemo(() => {
    const shape = spec.bodyShape();
    const depth = spec.halfWidth * 2 - 0.28;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.10,
      bevelSegments: 8,
      curveSegments: 40,
    });
    geom.translate(0, 0, -depth / 2);
    geom.computeVertexNormals();
    return geom;
  }, [spec]);

  // Sculpted tapered cabin greenhouse (narrower than lower fenders for authentic modern stance)
  const cabinGeometry = useMemo(() => {
    const shape = spec.cabinShape();
    const depth = spec.cabinHalfWidth * 2 - 0.16;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.10,
      bevelSize: 0.05,
      bevelSegments: 6,
      curveSegments: 32,
    });
    geom.translate(0, 0, -depth / 2);
    geom.computeVertexNormals();
    return geom;
  }, [spec]);

  // Recessed side window glazing silhouette on left & right sides
  const sideWindowGeometry = useMemo(() => {
    const shape = spec.sideWindowShape();
    const depth = spec.cabinHalfWidth * 2 + 0.05;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 28,
    });
    geom.translate(0, 0, -depth / 2);
    geom.computeVertexNormals();
    return geom;
  }, [spec]);

  // Trapezoidal diamond-style front grille shape
  const grilleGeometry = useMemo(() => {
    const hwTop = spec.grilleWidth * 0.5;
    const hwBot = spec.grilleWidth * 0.42;
    const hh = spec.grilleHeight * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hwBot, -hh);
    shape.lineTo(hwBot, -hh);
    shape.quadraticCurveTo(hwTop + 0.04, 0, hwTop, hh);
    shape.lineTo(-hwTop, hh);
    shape.quadraticCurveTo(-hwTop - 0.04, 0, -hwBot, -hh);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
    });
    geom.rotateY(Math.PI / 2);
    return geom;
  }, [spec]);

  const paintColor = /^#[0-9A-Fa-f]{6}$/.test(colorHex) ? colorHex : "#0B0B0B";

  return (
    <group>
      {/* Main Glossy Clearcoat Sculpted Body */}
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.58}
          roughness={0.16}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
          envMapIntensity={1.75}
        />
      </mesh>

      {/* Sculpted Fender Haunches (subtle wider shoulder flares over all 4 wheel arches) */}
      {[spec.wheelBaseFront, spec.wheelBaseRear].map((wx, wIdx) =>
        [-1, 1].map((side) => (
          <mesh
            key={`fender-${wIdx}-${side}`}
            position={[wx, spec.wheelRadius + 0.14, side * (spec.halfWidth - 0.03)]}
            scale={[1.45, 0.72, 0.34]}
            castShadow
          >
            <sphereGeometry args={[spec.wheelRadius * 1.05, 24, 16]} />
            <meshPhysicalMaterial
              color={paintColor}
              metalness={0.58}
              roughness={0.16}
              clearcoat={1.0}
              clearcoatRoughness={0.06}
              envMapIntensity={1.75}
            />
          </mesh>
        ))
      )}

      {/* Dark Aerodynamic Underbody Floor Pan */}
      <mesh position={[0, 0.21, 0]} receiveShadow>
        <boxGeometry
          args={[
            spec.frontX - spec.rearX - 0.38,
            0.08,
            spec.halfWidth * 1.66,
          ]}
        />
        <meshStandardMaterial color="#09090b" roughness={0.92} metalness={0.08} />
      </mesh>

      {/* Tinted Luxury Cabin Glass Greenhouse */}
      <mesh geometry={cabinGeometry} castShadow>
        <meshPhysicalMaterial
          color="#05080f"
          metalness={0.22}
          roughness={0.04}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMapIntensity={2.3}
        />
      </mesh>

      {/* Flush Tinted Side Glazing */}
      <mesh geometry={sideWindowGeometry}>
        <meshPhysicalMaterial
          color="#070c16"
          metalness={0.25}
          roughness={0.04}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMapIntensity={2.4}
        />
      </mesh>

      {/* Subtle Chrome Beltline & Rocker Trim Accents */}
      {[-1, 1].map((side) => (
        <group key={`trims-${side}`}>
          {/* Window beltline chrome accent */}
          <mesh
            position={[
              bodyType === "van" ? -0.45 : -0.24,
              spec.beltY,
              side * (spec.cabinHalfWidth + 0.035),
            ]}
          >
            <boxGeometry
              args={[
                bodyType === "van" ? 3.2 : bodyType === "suv" ? 2.5 : 1.95,
                0.02,
                0.02,
              ]}
            />
            <meshStandardMaterial
              color="#dde2eb"
              metalness={0.96}
              roughness={0.12}
            />
          </mesh>
          {/* Lower side-skirt chrome spear */}
          <mesh position={[0.02, 0.26, side * (spec.halfWidth + 0.005)]}>
            <boxGeometry args={[2.1, 0.024, 0.02]} />
            <meshStandardMaterial
              color="#cfd5df"
              metalness={0.94}
              roughness={0.16}
            />
          </mesh>
        </group>
      ))}

      {/* Sculpted Aerodynamic Side Mirrors */}
      {[-1, 1].map((side) => (
        <group
          key={`mirror-${side}`}
          position={[spec.mirrorX, spec.mirrorY, side * (spec.halfWidth + 0.06)]}
        >
          {/* Mirror stalk */}
          <mesh position={[-0.02, -0.02, -side * 0.06]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.10, 0.035, 0.10]} />
            <meshStandardMaterial color="#121215" roughness={0.4} metalness={0.4} />
          </mesh>
          {/* Rounded mirror housing */}
          <mesh scale={[1.35, 0.68, 0.92]} castShadow>
            <sphereGeometry args={[0.075, 18, 14]} />
            <meshPhysicalMaterial
              color={paintColor}
              metalness={0.58}
              roughness={0.16}
              clearcoat={1.0}
              clearcoatRoughness={0.06}
            />
          </mesh>
          {/* Amber LED turn signal accent */}
          <mesh position={[0.07, 0, side * 0.025]}>
            <boxGeometry args={[0.028, 0.012, 0.065]} />
            <meshStandardMaterial
              color="#fff6d6"
              emissive="#FFBD00"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Aluminum Roof Rails (SUV & VIP Van) */}
      {spec.hasRoofRails &&
        [-1, 1].map((side) => (
          <mesh
            key={`rail-${side}`}
            position={[
              bodyType === "van" ? -0.64 : -0.62,
              bodyType === "van" ? 1.77 : 1.71,
              side * (spec.cabinHalfWidth - 0.14),
            ]}
          >
            <boxGeometry args={[bodyType === "van" ? 2.65 : 1.95, 0.035, 0.042]} />
            <meshStandardMaterial
              color="#cfd4dd"
              metalness={0.92}
              roughness={0.18}
            />
          </mesh>
        ))}

      {/* Trapezoidal Diamond-Style Front Grille + Chrome Louver + Central Emblem Ring */}
      <group position={[spec.frontX + 0.04, spec.grilleY, 0]}>
        <mesh geometry={grilleGeometry}>
          <meshStandardMaterial color="#111216" metalness={0.82} roughness={0.25} />
        </mesh>
        {/* Horizontal Chrome Twin-Bar Louver */}
        <mesh position={[0.045, 0.01, 0]}>
          <boxGeometry args={[0.022, 0.024, spec.grilleWidth * 0.92]} />
          <meshStandardMaterial
            color="#e7ebf2"
            metalness={0.98}
            roughness={0.1}
          />
        </mesh>
        {/* Central Emblem Ring */}
        <mesh position={[0.056, 0.01, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.088, 0.014, 14, 32]} />
          <meshStandardMaterial
            color="#f5f7fb"
            metalness={0.98}
            roughness={0.08}
          />
        </mesh>
        {/* Subtle Gold Inner Accent Core */}
        <mesh position={[0.052, 0.01, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.045, 0.008, 10, 24]} />
          <meshStandardMaterial
            color="#FFBD00"
            metalness={0.9}
            roughness={0.15}
          />
        </mesh>
      </group>

      {/* Swept-Back Angular LED DRL Headlights */}
      {[-1, 1].map((side) => (
        <group
          key={`headlight-${side}`}
          position={[spec.frontX - 0.06, spec.headlightY, side * (spec.halfWidth - 0.24)]}
          rotation={[0, -side * 0.28, 0.06]}
        >
          {/* Dark headlight housing */}
          <mesh>
            <boxGeometry args={[0.32, 0.085, 0.34]} />
            <meshStandardMaterial color="#0c0d10" metalness={0.8} roughness={0.18} />
          </mesh>
          {/* Glowing projector beam */}
          <mesh position={[0.13, -0.005, 0]}>
            <boxGeometry args={[0.07, 0.048, 0.24]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#e8f3ff"
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
          {/* Swept-back DRL Eyebrow signature */}
          <mesh position={[0.02, 0.038, side * 0.02]}>
            <boxGeometry args={[0.32, 0.016, 0.30]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={3.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Lower Front Aerodynamic Chrome Splitter */}
      <mesh position={[spec.frontX + 0.02, 0.27, 0]}>
        <boxGeometry args={[0.06, 0.026, spec.halfWidth * 1.56]} />
        <meshStandardMaterial color="#d4dae3" metalness={0.94} roughness={0.16} />
      </mesh>

      {/* Sleek Horizontal Wrap-Around Crimson LED Taillights */}
      <group position={[spec.rearX - 0.04, spec.taillightY, 0]}>
        {/* Full-width signature crimson light bar */}
        <mesh position={[-0.025, 0, 0]}>
          <boxGeometry args={[0.032, 0.026, spec.halfWidth * 1.66]} />
          <meshStandardMaterial
            color="#ff2630"
            emissive="#ff1420"
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
        {/* Wrap-around corner taillight clusters */}
        {[-1, 1].map((side) => (
          <group
            key={`tail-${side}`}
            position={[0.06, bodyType === "van" ? 0.09 : 0, side * (spec.halfWidth - 0.20)]}
            rotation={[0, side * 0.22, 0]}
          >
            <mesh>
              <boxGeometry
                args={[0.24, bodyType === "van" ? 0.34 : 0.095, 0.34]}
              />
              <meshStandardMaterial
                color="#d91420"
                emissive="#ff1624"
                emissiveIntensity={2.6}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
        {/* Chrome trunk garnish bar */}
        <mesh position={[-0.03, 0.036, 0]}>
          <boxGeometry args={[0.02, 0.016, spec.halfWidth * 1.32]} />
          <meshStandardMaterial
            color="#e1e6ef"
            metalness={0.95}
            roughness={0.14}
          />
        </mesh>
      </group>

      {/* Sculpted Rear Diffuser & Twin Chrome Exhaust Tips */}
      <group position={[spec.rearX - 0.03, 0.28, 0]}>
        <mesh>
          <boxGeometry args={[0.08, 0.10, spec.halfWidth * 1.42]} />
          <meshStandardMaterial color="#101013" roughness={0.55} metalness={0.35} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={`exhaust-${side}`}
            position={[-0.035, -0.01, side * (spec.halfWidth * 0.56)]}
          >
            <boxGeometry args={[0.06, 0.052, 0.24]} />
            <meshStandardMaterial
              color="#dce0e8"
              metalness={0.96}
              roughness={0.14}
            />
          </mesh>
        ))}
      </group>

      {/* 4 Recessed Rotating Multi-Spoke Alloy Wheels */}
      <AlloyWheel
        position={[spec.wheelBaseFront, spec.wheelRadius, spec.wheelTrack]}
        radius={spec.wheelRadius}
        width={spec.wheelWidth}
        spin={spinWheels}
      />
      <AlloyWheel
        position={[spec.wheelBaseFront, spec.wheelRadius, -spec.wheelTrack]}
        radius={spec.wheelRadius}
        width={spec.wheelWidth}
        spin={spinWheels}
      />
      <AlloyWheel
        position={[spec.wheelBaseRear, spec.wheelRadius, spec.wheelTrack]}
        radius={spec.wheelRadius}
        width={spec.wheelWidth}
        spin={spinWheels}
      />
      <AlloyWheel
        position={[spec.wheelBaseRear, spec.wheelRadius, -spec.wheelTrack]}
        radius={spec.wheelRadius}
        width={spec.wheelWidth}
        spin={spinWheels}
      />
    </group>
  );
}
