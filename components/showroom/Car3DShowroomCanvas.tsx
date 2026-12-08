"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  Box,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { CarBodyType, LanguageCode } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { StylizedCarModel } from "./StylizedCarModel";
import { CustomGlbModel, GlbErrorBoundary } from "./CustomGlbModel";

export interface Car3DShowroomProps {
  carName: string;
  bodyType: CarBodyType;
  colorHex?: string;
  modelUrl?: string;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(4.5, 1.85, 4.35);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.58, 0);

const HUD_TEXT: Record<
  LanguageCode,
  {
    badge: string;
    reset: string;
    autoRotate: string;
    fullscreen: string;
    exitFullscreen: string;
  }
> = {
  en: {
    badge: "3D Interactive View • Drag to Rotate",
    reset: "Reset View",
    autoRotate: "Auto-Rotate",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit Fullscreen",
  },
  ar: {
    badge: "عرض ثلاثي الأبعاد تفاعلي • اسحب للتدوير",
    reset: "إعادة الزاوية",
    autoRotate: "تدوير تلقائي",
    fullscreen: "ملء الشاشة",
    exitFullscreen: "خروج من ملء الشاشة",
  },
  fr: {
    badge: "Vue 3D Interactive • Glissez pour Pivoter",
    reset: "Réinitialiser",
    autoRotate: "Rotation Auto",
    fullscreen: "Plein Écran",
    exitFullscreen: "Quitter Plein Écran",
  },
  de: {
    badge: "3D-Interaktiv • Ziehen zum Drehen",
    reset: "Ansicht Zurücksetzen",
    autoRotate: "Auto-Drehung",
    fullscreen: "Vollbild",
    exitFullscreen: "Vollbild Beenden",
  },
  it: {
    badge: "Vista 3D Interattiva • Trascina per Ruotare",
    reset: "Reimposta Vista",
    autoRotate: "Rotazione Auto",
    fullscreen: "Schermo Intero",
    exitFullscreen: "Esci Schermo Intero",
  },
  ru: {
    badge: "Интерактивный 3D Обзор • Потяните для Вращения",
    reset: "Сбросить Вид",
    autoRotate: "Автовращение",
    fullscreen: "На Весь Экран",
    exitFullscreen: "Выйти",
  },
};

function ShowroomCameraRig({
  controlsRef,
  resetSignal,
  autoRotate,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  resetSignal: number;
  autoRotate: boolean;
}) {
  const { camera } = useThree();
  const isResettingRef = useRef(false);

  useEffect(() => {
    if (resetSignal > 0) {
      isResettingRef.current = true;
    }
  }, [resetSignal]);

  useFrame((_, delta) => {
    if (!isResettingRef.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 6.5);
    camera.position.lerp(DEFAULT_CAMERA_POS, t);
    controlsRef.current.target.lerp(DEFAULT_TARGET, t);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.03 &&
      controlsRef.current.target.distanceTo(DEFAULT_TARGET) < 0.02
    ) {
      camera.position.copy(DEFAULT_CAMERA_POS);
      controlsRef.current.target.copy(DEFAULT_TARGET);
      controlsRef.current.update();
      isResettingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      target={[DEFAULT_TARGET.x, DEFAULT_TARGET.y, DEFAULT_TARGET.z]}
      enableDamping
      dampingFactor={0.05}
      enablePan={false}
      enableZoom
      minDistance={2.8}
      maxDistance={9.2}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.485}
      autoRotate={autoRotate}
      autoRotateSpeed={0.85}
      rotateSpeed={0.75}
      zoomSpeed={0.85}
      onStart={() => {
        isResettingRef.current = false;
      }}
    />
  );
}

function LuxuryGarageEnvironment() {
  return (
    <>
      <color attach="background" args={["#1D1D1B"]} />
      <fog attach="fog" args={["#1D1D1B", 9.5, 22]} />

      {/* Studio Key, Rim, and Soft Ambient Illumination */}
      <ambientLight intensity={0.35} />
      <spotLight
        position={[5.5, 7.5, 5.0]}
        angle={0.48}
        penumbra={0.9}
        intensity={90}
        color="#fffaf0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0002}
      />
      <spotLight
        position={[-6.0, 5.0, -5.5]}
        angle={0.55}
        penumbra={1}
        intensity={45}
        color="#FFBD00"
      />
      <directionalLight position={[0, 6, -4]} intensity={0.9} color="#dbe8ff" />

      {/* Procedural Studio Reflections via Lightformers (Zero External HDR CDN) */}
      <Environment resolution={256} frames={1}>
        {/* Main overhead softbox */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffffff"
          scale={[8, 2.2, 1]}
          position={[0, 5.2, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Secondary parallel overhead LED strips */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#f8f6f0"
          scale={[7, 0.55, 1]}
          position={[0, 4.8, 2.8]}
          rotation={[Math.PI / 2.2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#f8f6f0"
          scale={[7, 0.55, 1]}
          position={[0, 4.8, -2.8]}
          rotation={[Math.PI / 1.85, 0, 0]}
        />
        {/* Warm JOY Gold architectural rim accent strip */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#FFBD00"
          scale={[6.5, 0.45, 1]}
          position={[-5.5, 2.2, -3.5]}
          target={[0, 0.6, 0]}
        />
        {/* Cool side fill panel for crisp fender highlights */}
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#cfe0ff"
          scale={[6, 2.0, 1]}
          position={[5.8, 2.0, 3.2]}
          target={[0, 0.6, 0]}
        />
      </Environment>

      {/* Visible Architectural Overhead LED Light Strips in Studio Ceiling */}
      <group position={[0, 4.35, 0]}>
        <mesh position={[0, 0, -1.65]}>
          <boxGeometry args={[5.8, 0.05, 0.36]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#fffdf7"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0, 1.65]}>
          <boxGeometry args={[5.8, 0.05, 0.36]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#fffdf7"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        {/* Subtle Gold Architectural Center Accent Bar */}
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[4.4, 0.03, 0.08]} />
          <meshStandardMaterial
            color="#FFBD00"
            emissive="#FFBD00"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Reflective Dark Luxury Showroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <MeshReflectorMaterial
          blur={[320, 100]}
          resolution={512}
          mixBlur={0.95}
          mixStrength={32}
          roughness={0.52}
          depthScale={0.8}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#171715"
          metalness={0.58}
          mirror={0.45}
        />
      </mesh>

      {/* Subtle Showroom Turntable Rings on the Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[3.18, 3.215, 96]} />
        <meshBasicMaterial color="#FFBD00" transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[2.86, 2.875, 96]} />
        <meshBasicMaterial color="#434343" transparent opacity={0.65} />
      </mesh>

      {/* Grounded Soft Contact Shadows beneath Tires & Chassis */}
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.78}
        scale={11}
        blur={2.1}
        far={3.5}
        resolution={512}
        color="#000000"
      />
    </>
  );
}

export function Car3DShowroomCanvas({
  carName,
  bodyType,
  colorHex = "#0B0B0B",
  modelUrl,
}: Car3DShowroomProps) {
  const { lang } = useI18n();
  const hud = HUD_TEXT[lang] || HUD_TEXT.en;

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const hasCustomGlb = Boolean(modelUrl && modelUrl.trim().length > 0);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const fallbackSilhouette = (
    <StylizedCarModel
      bodyType={bodyType}
      colorHex={colorHex}
      spinWheels={autoRotate}
    />
  );

  const showroom = (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[70] flex h-[100dvh] w-screen flex-col bg-[#1D1D1B] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          : "relative overflow-hidden rounded-2xl border border-[#434343] bg-[#1D1D1B]"
      }
    >
      {/* WebGL 60fps 3D Stage */}
      <div
        className={`relative w-full select-none bg-[#1D1D1B] ${
          isFullscreen ? "flex-1" : "aspect-[16/10] sm:aspect-[16/9]"
        }`}
        style={{ touchAction: "none" }}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{
            position: [
              DEFAULT_CAMERA_POS.x,
              DEFAULT_CAMERA_POS.y,
              DEFAULT_CAMERA_POS.z,
            ],
            fov: 36,
            near: 0.1,
            far: 60,
          }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            powerPreference: "high-performance",
          }}
        >
          <LuxuryGarageEnvironment />

          {hasCustomGlb && modelUrl ? (
            <GlbErrorBoundary fallback={fallbackSilhouette}>
              <Suspense fallback={fallbackSilhouette}>
                <CustomGlbModel modelUrl={modelUrl} />
              </Suspense>
            </GlbErrorBoundary>
          ) : (
            fallbackSilhouette
          )}

          <ShowroomCameraRig
            controlsRef={controlsRef}
            resetSignal={resetSignal}
            autoRotate={autoRotate}
          />
        </Canvas>

        {/* Top-Start Subtle 3D Interactive HUD Badge */}
        <div className="pointer-events-none absolute start-3.5 top-3.5 z-10 inline-flex items-center gap-2 rounded-full border border-[#434343]/90 bg-[#1D1D1B]/80 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
          <Box className="h-3.5 w-3.5 shrink-0 text-[#FFBD00]" />
          <span className="truncate">{hud.badge}</span>
        </div>

        {/* Top-End Controls: Reset Camera + Fullscreen */}
        <div className="absolute end-3.5 top-3.5 z-20 flex items-center gap-2">
          <button
            id="showroom-reset-camera-btn"
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            aria-label={hud.reset}
            title={hud.reset}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#434343] bg-[#1D1D1B]/85 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer sm:h-10 sm:w-10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            id="showroom-fullscreen-btn"
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? hud.exitFullscreen : hud.fullscreen}
            title={isFullscreen ? hud.exitFullscreen : hud.fullscreen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#434343] bg-[#1D1D1B]/85 text-white backdrop-blur-md transition-colors hover:border-[#FFBD00] hover:bg-[#FFBD00] hover:text-[#1D1D1B] active:scale-95 cursor-pointer sm:h-10 sm:w-10"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Fullscreen Vehicle Title Pill (Bottom-Start) */}
        {isFullscreen && (
          <div className="pointer-events-none absolute bottom-4 start-4 z-10 rounded-full border border-[#434343] bg-[#1D1D1B]/85 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-md">
            {carName}
          </div>
        )}
      </div>

      {/* Bottom Showroom Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#434343]/70 bg-[#1D1D1B] px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-[#B5B5B0]">
          <span
            className="h-3 w-3 shrink-0 rounded-full ring-1 ring-white/30"
            style={{ backgroundColor: colorHex || "#0B0B0B" }}
          />
          <span className="truncate font-medium text-white/90">{carName}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setResetSignal((n) => n + 1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#434343] bg-[#262623] px-3 py-1 text-xs font-semibold text-white transition-colors hover:border-[#FFBD00] active:scale-95 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3 text-[#FFBD00]" />
            <span>{hud.reset}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors active:scale-95 cursor-pointer ${
              autoRotate
                ? "bg-[#FFBD00] text-[#1D1D1B]"
                : "border border-[#434343] bg-[#262623] text-white hover:border-[#FFBD00]"
            }`}
          >
            {autoRotate ? (
              <Pause className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
            <span>{hud.autoRotate}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return isFullscreen && typeof document !== "undefined"
    ? createPortal(showroom, document.body)
    : showroom;
}
