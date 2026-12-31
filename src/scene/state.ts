import * as THREE from "three";
import type { PinnedLocation } from "@/data/earthLocations";

export interface SimTime {
  days: number; // days since J2000
  speed: number; // days per second
  paused: boolean;
  live: boolean; // true 1x UTC real time
}

export const sim: SimTime = {
  days: (Date.now() - Date.UTC(2000, 0, 1, 12)) / 86400000,
  speed: 1 / 86400, // default starts in real-time 1x!
  paused: false,
  live: true,
};

/** Shared bridge between the DOM UI and the 3D loop (no re-renders) */
export const viewport = {
  camera: null as THREE.PerspectiveCamera | null,
  controls: null as { target: THREE.Vector3; update: () => void } | null,
  positions: {} as Record<string, THREE.Vector3>,
  focusRadius: {} as Record<string, number>,
  earthSpinObj: null as THREE.Object3D | null,
  pinnedPinWorld: new THREE.Vector3(),
  hasPinnedPinWorld: false,
  pinnedLocation: null as PinnedLocation | null,
  tourOrbit: false,
  request: null as
    | null
    | "in"
    | "out"
    | "reset"
    | "recenter"
    | "focusPin"
    | "enterSky"
    | "exitSky"
    | "ringEdge"
    | "poleView"
    | "nightSide"
    | "overviewLook",
};

export const requestZoomIn = () => (viewport.request = "in");
export const requestZoomOut = () => (viewport.request = "out");
export const requestReset = () => (viewport.request = "reset");
export const requestRecenter = () => (viewport.request = "recenter");
export const requestFocusPin = () => (viewport.request = "focusPin");
export const requestCameraPreset = (
  preset: "ringEdge" | "poleView" | "nightSide" | "overviewLook",
) => {
  viewport.request = preset;
};
