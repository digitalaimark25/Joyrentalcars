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
  hasRoofRails: boolean;
  bodyPoints: () => THREE.Shape;
  cabinPoints: () => THREE.Shape;
}

function getBodySpec(bodyType: CarBodyType): BodySpec {
  switch (bodyType) {
    case "suv":
      return {
        halfWidth: 0.96,
        cabinHalfWidth: 0.80,
        wheelBaseFront: 1.44,
        wheelBaseRear: -1.42,
        wheelRadius: 0.42,
        wheelWidth: 0.28,
        wheelTrack: 0.90,
        frontX: 2.38,
        rearX: -2.32,
        headlightY: 0.86,
        taillightY: 0.98,
        grilleY: 0.72,
        grilleHeight: 0.36,
        grilleWidth: 0.96,
        mirrorX: 0.72,
        mirrorY: 1.15,
        hasRoofRails: true,
        bodyPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.30, 0.34);
          s.lineTo(2.34, 0.34);
          s.quadraticCurveTo(2.42, 0.44, 2.38, 0.72);
          s.quadraticCurveTo(2.34, 0.96, 2.12, 1.02);
          s.lineTo(1.12, 1.08);
          s.lineTo(0.44, 1.66);
          s.lineTo(-1.72, 1.66);
          s.quadraticCurveTo(-2.14, 1.60, -2.26, 1.12);
          s.lineTo(-2.34, 0.62);
          s.quadraticCurveTo(-2.35, 0.40, -2.30, 0.34);
          return s;
        },
        cabinPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.06, 1.06);
          s.lineTo(1.06, 1.06);
          s.lineTo(0.48, 1.59);
          s.lineTo(-1.66, 1.59);
          s.quadraticCurveTo(-1.98, 1.52, -2.06, 1.06);
          return s;
        },
      };

    case "van":
      return {
        halfWidth: 0.95,
        cabinHalfWidth: 0.85,
        wheelBaseFront: 1.56,
        wheelBaseRear: -1.48,
        wheelRadius: 0.37,
        wheelWidth: 0.25,
        wheelTrack: 0.89,
        frontX: 2.48,
        rearX: -2.42,
        headlightY: 0.76,
        taillightY: 0.98,
        grilleY: 0.64,
        grilleHeight: 0.34,
        grilleWidth: 0.96,
        mirrorX: 1.02,
        mirrorY: 1.12,
        hasRoofRails: true,
        bodyPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.38, 0.26);
          s.lineTo(2.44, 0.26);
          s.quadraticCurveTo(2.52, 0.38, 2.48, 0.68);
          s.quadraticCurveTo(2.44, 0.90, 2.18, 0.96);
          s.lineTo(1.56, 1.04);
          s.lineTo(0.86, 1.72);
          s.lineTo(-2.16, 1.72);
          s.quadraticCurveTo(-2.38, 1.68, -2.42, 1.38);
          s.lineTo(-2.44, 0.48);
          s.quadraticCurveTo(-2.44, 0.30, -2.38, 0.26);
          return s;
        },
        cabinPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.28, 1.02);
          s.lineTo(1.48, 1.02);
          s.lineTo(0.88, 1.64);
          s.lineTo(-2.10, 1.64);
          s.quadraticCurveTo(-2.26, 1.60, -2.28, 1.02);
          return s;
        },
      };

    case "coupe":
      return {
        halfWidth: 0.94,
        cabinHalfWidth: 0.74,
        wheelBaseFront: 1.40,
        wheelBaseRear: -1.36,
        wheelRadius: 0.35,
        wheelWidth: 0.27,
        wheelTrack: 0.89,
        frontX: 2.34,
        rearX: -2.24,
        headlightY: 0.60,
        taillightY: 0.72,
        grilleY: 0.48,
        grilleHeight: 0.24,
        grilleWidth: 0.92,
        mirrorX: 0.56,
        mirrorY: 0.88,
        hasRoofRails: false,
        bodyPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.20, 0.22);
          s.lineTo(2.30, 0.22);
          s.quadraticCurveTo(2.39, 0.30, 2.34, 0.54);
          s.quadraticCurveTo(2.26, 0.72, 1.90, 0.78);
          s.lineTo(0.88, 0.86);
          s.quadraticCurveTo(0.24, 1.28, -0.34, 1.28);
          s.quadraticCurveTo(-1.12, 1.24, -1.84, 0.90);
          s.lineTo(-2.18, 0.84);
          s.quadraticCurveTo(-2.27, 0.64, -2.24, 0.34);
          s.closePath();
          return s;
        },
        cabinPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-1.58, 0.84);
          s.lineTo(0.84, 0.84);
          s.quadraticCurveTo(0.24, 1.22, -0.34, 1.22);
          s.quadraticCurveTo(-0.98, 1.18, -1.58, 0.84);
          return s;
        },
      };

    case "sedan":
    default:
      return {
        halfWidth: 0.92,
        cabinHalfWidth: 0.75,
        wheelBaseFront: 1.46,
        wheelBaseRear: -1.40,
        wheelRadius: 0.35,
        wheelWidth: 0.25,
        wheelTrack: 0.87,
        frontX: 2.40,
        rearX: -2.32,
        headlightY: 0.66,
        taillightY: 0.76,
        grilleY: 0.55,
        grilleHeight: 0.27,
        grilleWidth: 0.88,
        mirrorX: 0.66,
        mirrorY: 0.94,
        hasRoofRails: false,
        bodyPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-2.28, 0.24);
          s.lineTo(2.36, 0.24);
          s.quadraticCurveTo(2.44, 0.34, 2.40, 0.60);
          s.quadraticCurveTo(2.34, 0.78, 2.02, 0.84);
          s.lineTo(1.02, 0.92);
          s.quadraticCurveTo(0.54, 1.36, 0.14, 1.38);
          s.lineTo(-0.74, 1.38);
          s.quadraticCurveTo(-1.18, 1.34, -1.54, 0.95);
          s.lineTo(-2.22, 0.90);
          s.quadraticCurveTo(-2.34, 0.72, -2.32, 0.36);
          s.closePath();
          return s;
        },
        cabinPoints: () => {
          const s = new THREE.Shape();
          s.moveTo(-1.46, 0.90);
          s.lineTo(0.96, 0.90);
          s.quadraticCurveTo(0.52, 1.32, 0.12, 1.33);
          s.lineTo(-0.72, 1.33);
          s.quadraticCurveTo(-1.12, 1.30, -1.46, 0.90);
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
      wheelRef.current.rotation.z -= delta * 0.45;
    }
  });

  const spokes = [0, 1, 2, 3, 4];

  return (
    <group ref={wheelRef} position={position}>
      {/* Sculpted rubber tire */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 36]} />
        <meshStandardMaterial color="#141416" roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Dark recessed inner wheel barrel */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.72, radius * 0.72, width + 0.01, 28]} />
        <meshStandardMaterial color="#1d1e22" roughness={0.4} metalness={0.75} />
      </mesh>

      {/* Outer machined alloy rim ring */}
      <mesh
        position={[0, 0, sideSign * (width / 2 + 0.004)]}
        rotation={[0, 0, 0]}
      >
        <torusGeometry args={[radius * 0.68, radius * 0.055, 12, 32]} />
        <meshStandardMaterial color="#d9dde4" metalness={0.94} roughness={0.14} />
      </mesh>

      {/* Brake rotor behind spokes */}
      <mesh
        position={[0, 0, sideSign * (width / 2 - 0.04)]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, 0.02, 24]} />
        <meshStandardMaterial color="#666b74" metalness={0.85} roughness={0.35} />
      </mesh>

      {/* 5-twin-spoke AMG-style alloy spokes */}
      {spokes.map((idx) => {
        const angle = (idx * Math.PI * 2) / 5;
        return (
          <group key={idx} rotation={[0, 0, angle]}>
            <mesh position={[0, radius * 0.34, sideSign * (width / 2 + 0.002)]}>
              <boxGeometry args={[radius * 0.085, radius * 0.62, 0.018]} />
              <meshStandardMaterial
                color="#dce0e8"
                metalness={0.95}
                roughness={0.12}
              />
            </mesh>
          </group>
        );
      })}

      {/* Gold JOY center hub cap */}
      <mesh
        position={[0, 0, sideSign * (width / 2 + 0.01)]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[radius * 0.16, radius * 0.16, 0.015, 20]} />
        <meshStandardMaterial color="#FFBD00" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function StylizedCarModel({
  bodyType,
  colorHex = "#0B0B0B",
  spinWheels = true,
}: StylizedCarModelProps) {
  const spec = useMemo(() => getBodySpec(bodyType), [bodyType]);

  // Smooth beveled main body extrusion centered on Z = 0
  const bodyGeometry = useMemo(() => {
    const shape = spec.bodyPoints();
    const depth = spec.halfWidth * 2 - 0.24;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.09,
      bevelSegments: 5,
      curveSegments: 24,
    });
    geom.translate(0, 0, -depth / 2);
    geom.computeVertexNormals();
    return geom;
  }, [spec]);

  // Sculpted tinted glass cabin greenhouse slightly inset from shoulder line
  const cabinGeometry = useMemo(() => {
    const shape = spec.cabinPoints();
    const depth = spec.cabinHalfWidth * 2 - 0.08;
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.03,
      bevelSegments: 4,
      curveSegments: 20,
    });
    geom.translate(0, 0, -depth / 2);
    geom.computeVertexNormals();
    return geom;
  }, [spec]);

  const paintColor = /^#[0-9A-Fa-f]{6}$/.test(colorHex) ? colorHex : "#0B0B0B";

  return (
    <group>
      {/* Main Glossy Clearcoat Automotive Body */}
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.55}
          roughness={0.18}
          clearcoat={1.0}
          clearcoatRoughness={0.07}
          envMapIntensity={1.65}
        />
      </mesh>

      {/* Dark Underbody Chassis Tray */}
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <boxGeometry
          args={[
            spec.frontX - spec.rearX - 0.35,
            0.09,
            spec.halfWidth * 1.72,
          ]}
        />
        <meshStandardMaterial color="#0b0b0c" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Tinted Luxury Glass Greenhouse */}
      <mesh geometry={cabinGeometry} castShadow>
        <meshPhysicalMaterial
          color="#06090f"
          metalness={0.2}
          roughness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.04}
          envMapIntensity={2.1}
        />
      </mesh>

      {/* Chrome Side Window Beltline Accent Strips */}
      {[-1, 1].map((side) => (
        <mesh
          key={`trim-${side}`}
          position={[
            (spec.frontX + spec.rearX) * 0.02 - 0.22,
            bodyType === "coupe" ? 0.85 : bodyType === "suv" ? 1.07 : bodyType === "van" ? 1.03 : 0.91,
            side * (spec.halfWidth - 0.02),
          ]}
        >
          <boxGeometry
            args={[
              bodyType === "van" ? 3.45 : bodyType === "suv" ? 2.95 : 2.35,
              0.022,
              0.025,
            ]}
          />
          <meshStandardMaterial color="#d8dce3" metalness={0.95} roughness={0.14} />
        </mesh>
      ))}

      {/* Sculpted Side Mirrors */}
      {[-1, 1].map((side) => (
        <group
          key={`mirror-${side}`}
          position={[spec.mirrorX, spec.mirrorY, side * (spec.halfWidth + 0.07)]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.19, 0.095, 0.14]} />
            <meshPhysicalMaterial
              color={paintColor}
              metalness={0.55}
              roughness={0.18}
              clearcoat={1.0}
              clearcoatRoughness={0.07}
            />
          </mesh>
          {/* Mirror LED indicator strip */}
          <mesh position={[0.08, 0, side * 0.04]}>
            <boxGeometry args={[0.03, 0.015, 0.08]} />
            <meshStandardMaterial
              color="#fff6d6"
              emissive="#FFBD00"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Optional Aluminum Roof Rails (SUV & VIP Van) */}
      {spec.hasRoofRails &&
        [-1, 1].map((side) => (
          <mesh
            key={`rail-${side}`}
            position={[
              bodyType === "van" ? -0.58 : -0.62,
              bodyType === "van" ? 1.76 : 1.70,
              side * (spec.cabinHalfWidth - 0.16),
            ]}
          >
            <boxGeometry args={[bodyType === "van" ? 2.75 : 2.0, 0.038, 0.045]} />
            <meshStandardMaterial
              color="#c8cdd6"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        ))}

      {/* Front Luxury Grille + Chrome Louvers + Center Star Emblem */}
      <group position={[spec.frontX + 0.075, spec.grilleY, 0]}>
        <mesh>
          <boxGeometry args={[0.05, spec.grilleHeight, spec.grilleWidth]} />
          <meshStandardMaterial color="#121316" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Horizontal Chrome Louvers */}
        {[-0.06, 0.06].map((yOff, i) => (
          <mesh key={i} position={[0.025, yOff, 0]}>
            <boxGeometry args={[0.02, 0.018, spec.grilleWidth * 0.92]} />
            <meshStandardMaterial
              color="#e3e7ee"
              metalness={0.96}
              roughness={0.12}
            />
          </mesh>
        ))}
        {/* Center Chrome Emblem Ring */}
        <mesh position={[0.032, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.082, 0.014, 12, 28]} />
          <meshStandardMaterial
            color="#f0f3f8"
            metalness={0.98}
            roughness={0.08}
          />
        </mesh>
      </group>

      {/* Twin Emissive LED Headlight Blades */}
      {[-1, 1].map((side) => (
        <group
          key={`headlight-${side}`}
          position={[spec.frontX + 0.03, spec.headlightY, side * (spec.halfWidth - 0.24)]}
        >
          <mesh>
            <boxGeometry args={[0.14, 0.09, 0.34]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#e8f3ff"
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
          {/* Crisp DRL Eyebrow */}
          <mesh position={[-0.02, 0.052, side * 0.02]}>
            <boxGeometry args={[0.24, 0.018, 0.32]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={3.0}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Lower Front Chrome Splitter */}
      <mesh position={[spec.frontX + 0.04, 0.29, 0]}>
        <boxGeometry args={[0.06, 0.03, spec.halfWidth * 1.65]} />
        <meshStandardMaterial color="#cfd4dc" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Rear Sculpted Emissive Crimson LED Taillights + Connecting Light Strip */}
      <group position={[spec.rearX - 0.075, spec.taillightY, 0]}>
        {/* Full-width signature LED light blade */}
        <mesh position={[-0.01, 0, 0]}>
          <boxGeometry args={[0.03, 0.032, spec.halfWidth * 1.68]} />
          <meshStandardMaterial
            color="#ff2630"
            emissive="#ff1420"
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
        {/* Left & Right Taillight Clusters */}
        {[-1, 1].map((side) => (
          <mesh
            key={`tail-${side}`}
            position={[0.02, bodyType === "van" ? 0.08 : 0, side * (spec.halfWidth - 0.22)]}
          >
            <boxGeometry
              args={[0.12, bodyType === "van" ? 0.34 : 0.11, 0.34]}
            />
            <meshStandardMaterial
              color="#e61924"
              emissive="#ff1824"
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Rear Diffuser & Twin Chrome Exhaust Tips */}
      <group position={[spec.rearX - 0.05, 0.30, 0]}>
        <mesh>
          <boxGeometry args={[0.07, 0.10, spec.halfWidth * 1.45]} />
          <meshStandardMaterial color="#121214" roughness={0.6} metalness={0.3} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={`exhaust-${side}`}
            position={[-0.03, -0.01, side * (spec.halfWidth * 0.56)]}
          >
            <boxGeometry args={[0.05, 0.055, 0.22]} />
            <meshStandardMaterial
              color="#d8dce3"
              metalness={0.95}
              roughness={0.15}
            />
          </mesh>
        ))}
      </group>

      {/* 4 Rotating Multi-Spoke Alloy Wheels */}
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
