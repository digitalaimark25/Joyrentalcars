"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { Car3DShowroomProps } from "./showroom/Car3DShowroomCanvas";

const Car3DShowroomCanvas = dynamic(
  () =>
    import("./showroom/Car3DShowroomCanvas").then(
      (mod) => mod.Car3DShowroomCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-[#434343] bg-[#1D1D1B] sm:aspect-[16/9]">
        <Loader2 className="h-7 w-7 animate-spin text-[#FFBD00]" />
        <span className="text-xs font-semibold tracking-wider text-[#B5B5B0] uppercase">
          3D Showroom
        </span>
      </div>
    ),
  }
);

export function Car3DShowroom(props: Car3DShowroomProps) {
  return <Car3DShowroomCanvas {...props} />;
}
