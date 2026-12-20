import { useId, type CSSProperties } from "react";
import type { PlaceId } from "@/lib/campaign/types";
import { SCENERY } from "./places";
import "./scene.css";

/** The set of a scene. Fills its parent; a phone shows the middle third of it. */
export function Backdrop({ place, still, className }: { place: PlaceId; still?: boolean; className?: string }) {
  const id = useId();
  const { light, rain, draw } = SCENERY[place];
  return (
    <div
      aria-hidden
      className={`scene ${still ? "scene-still" : ""} ${className ?? ""}`}
      style={{ "--luz": light } as CSSProperties}
    >
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        {draw(id)}
      </svg>
      {rain === "in" && !still && (
        <>
          <div className="scene-rain scene-rain-far" />
          <div className="scene-rain" />
        </>
      )}
      <div className="scene-vignette" />
    </div>
  );
}
