"use client";

import * as THREE from "three";
import { useCallback, useEffect, useRef, useState, Suspense } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { generateSVGString, downloadSVG } from "@/lib/svg-tools/mesh-svg";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  ThreeScene,
  ThreeSceneSkeleton,
  useWebGLAvailability,
} from "@/components/r3f/scene";

const MESH_TYPES = ["sphere", "torus", "box"] as const;
type MeshType = (typeof MESH_TYPES)[number];

/** onCapture gets null when a capture fails, so the exporter can stop waiting and retry. */
function MeshCapture({
  meshType = "sphere",
  wireframe = true,
  onCapture,
  registerCapture,
}: {
  meshType: MeshType;
  wireframe: boolean;
  onCapture: (svg: string | null) => void;
  registerCapture: (captureMethod: () => void) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const capture = useCallback(() => {
    if (!meshRef.current) return onCapture(null);

    try {
      onCapture(
        generateSVGString(meshRef.current, camera, 400, 400, {
          stroke: "#ffffff",
          strokeWidth: 1,
          background: "#000000",
        })
      );
    } catch (error) {
      console.error("Error during SVG capture:", error);
      onCapture(null);
    }
  }, [camera, onCapture]);

  useEffect(() => {
    registerCapture(capture);
  }, [capture, registerCapture]);

  useEffect(() => {
    const timer = setTimeout(capture, 1000);
    return () => clearTimeout(timer);
  }, [capture, meshType]);

  return (
    <mesh ref={meshRef} rotation={[0, Math.PI / 4, 0]}>
      {meshType === "sphere" && <sphereGeometry args={[1, 32, 32]} />}
      {meshType === "torus" && <torusGeometry args={[1, 0.4, 32, 64]} />}
      {meshType === "box" && <boxGeometry args={[1, 1, 1, 4, 4, 4]} />}
      <meshBasicMaterial color="#ffffff" wireframe={wireframe} />
    </mesh>
  );
}

/**
 * Scene component for the mesh SVG exporter
 */
function CaptureableScene({
  meshType,
  onCapture,
  registerCapture,
}: {
  meshType: MeshType;
  onCapture: (svg: string | null) => void;
  registerCapture: (captureMethod: () => void) => void;
}) {
  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={[0, 0, 3]}
        fov={50}
        near={0.1}
        far={1000}
      />

      <MeshCapture
        meshType={meshType}
        wireframe={true}
        onCapture={onCapture}
        registerCapture={registerCapture}
      />

      <OrbitControls makeDefault enablePan={false} enableDamping={false} />

      <ambientLight intensity={1} />
      <directionalLight position={[5, 5, 5]} intensity={0.5} />
    </>
  );
}

/**
 * Main component for exporting 3D meshes as SVG
 */
export default function MeshSVGExporter() {
  const [svgData, setSvgData] = useState<string | null>(null);
  const [meshType, setMeshType] = useState<MeshType>("sphere");
  const [isLoading, setIsLoading] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  // Without WebGL the scene never mounts, so no capture ever ends the wait.
  const canCapture = useWebGLAvailability() !== false;
  const capturing = isLoading && canCapture;

  const handleCapture = useCallback((svg: string | null) => {
    setSvgData(svg);
    setIsLoading(false);
  }, []);

  function handleDownload() {
    if (svgData) {
      downloadSVG(svgData, `${meshType}-wireframe.svg`);
    }
  }

  const captureMethodRef = useRef<(() => void) | null>(null);

  const registerCaptureMethod = useCallback((captureMethod: () => void) => {
    captureMethodRef.current = captureMethod;
  }, []);

  function triggerCapture() {
    if (!captureMethodRef.current) return;

    setIsLoading(true);
    setTimeout(() => captureMethodRef.current?.(), 100);
  }

  // Kevelle's RadioGroup reports a plain string, or null with no choice.
  function handleMeshTypeChange(value: string | null) {
    const next = MESH_TYPES.find((type) => type === value);
    if (!next) return;
    setIsLoading(true);
    setMeshType(next);
  }

  return (
    <div className="border-primary flex w-full flex-col gap-2 border p-2 md:flex-row">
      {/* Canvas Container */}
      <div
        ref={canvasRef}
        className="border-primary/60 aspect-square w-full overflow-hidden rounded-lg border bg-black md:w-2/3"
      >
        <Suspense fallback={<ThreeSceneSkeleton />}>
          <ThreeScene
            className="h-full w-full"
            glProps={{
              preserveDrawingBuffer: true,
            }}
          >
            <CaptureableScene
              meshType={meshType}
              onCapture={handleCapture}
              registerCapture={registerCaptureMethod}
            />
          </ThreeScene>
        </Suspense>
      </div>

      {/* Controls and Preview */}
      <div className="flex w-full flex-col justify-between gap-2 md:h-full md:w-1/3">
        {/* Mesh Settings Panel */}
        <div className="border-primary/30 flex flex-col justify-between space-y-2 border p-2 md:h-full">
          <h3 className="font-mono text-lg font-medium">Mesh Settings</h3>
          <RadioGroup
            value={meshType}
            onValueChange={handleMeshTypeChange}
            className="pb-2 font-mono"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem
                value="sphere"
                id="sphere"
                className="cursor-pointer"
              />
              <Label htmlFor="sphere">Sphere</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem
                value="torus"
                id="torus"
                className="cursor-pointer"
              />
              <Label htmlFor="torus">Torus</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="box" id="box" className="cursor-pointer" />
              <Label htmlFor="box">Box</Label>
            </div>
          </RadioGroup>
          <div className="flex flex-col items-center space-y-2">
            <Button
              onClick={triggerCapture}
              className="w-full cursor-pointer"
              disabled={capturing || !canCapture}
            >
              {capturing ? "Capturing..." : "Capture SVG"}
            </Button>
            <Button
              onClick={handleDownload}
              disabled={!svgData || capturing}
              variant="outline"
              className="w-full cursor-pointer"
            >
              Download SVG
            </Button>
          </div>
        </div>
        {/* SVG Preview Section */}
        <div className="border-primary/30 space-y-2 border p-2">
          <h3 className="font-mono text-lg font-medium">SVG Preview</h3>
          <div className="flex aspect-square w-full max-w-full items-center justify-center overflow-hidden bg-black">
            {capturing ? (
              <Skeleton className="h-3/4 w-3/4" />
            ) : svgData ? (
              <div className="flex h-full w-full max-w-full items-center justify-center overflow-hidden">
                <div
                  className="flex h-full w-full items-center justify-center"
                  dangerouslySetInnerHTML={{
                    __html: svgData.replace(
                      "<svg",
                      '<svg style="max-width:100%;height:auto" '
                    ),
                  }}
                />
              </div>
            ) : (
              <div className="text-muted-foreground font-mono text-sm">
                No preview available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
