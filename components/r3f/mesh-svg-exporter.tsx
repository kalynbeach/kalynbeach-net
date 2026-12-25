"use client";

import type * as THREE from "three";
import { useEffect, useRef, useState, Suspense } from "react";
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

type CaptureRequest = { meshType: MeshType };
type CaptureResult = { request: CaptureRequest; svg: string | null };

function CaptureScene({
  request,
  onCapture,
}: {
  request: CaptureRequest;
  onCapture: (result: CaptureResult) => void;
}) {
  const { meshType } = request;
  const meshRef = useRef<THREE.Mesh>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    const camera = cameraRef.current;
    if (!mesh || !camera) return onCapture({ request, svg: null });

    try {
      mesh.updateWorldMatrix(true, false);
      camera.updateWorldMatrix(true, false);
      const svg = generateSVGString(mesh, camera, 400, 400, {
        stroke: "#ffffff",
        strokeWidth: 1,
        background: "#000000",
      });
      onCapture({ request, svg });
    } catch (error) {
      console.error("Error during SVG capture:", error);
      onCapture({ request, svg: null });
    }
  }, [request, onCapture]);

  return (
    <>
      <PerspectiveCamera
        ref={cameraRef}
        makeDefault
        position={[0, 0, 3]}
        fov={50}
        near={0.1}
        far={1000}
      />

      <mesh ref={meshRef} rotation={[0, Math.PI / 4, 0]}>
        {meshType === "sphere" && <sphereGeometry args={[1, 32, 32]} />}
        {meshType === "torus" && <torusGeometry args={[1, 0.4, 32, 64]} />}
        {meshType === "box" && <boxGeometry args={[1, 1, 1, 4, 4, 4]} />}
        <meshBasicMaterial color="#ffffff" wireframe />
      </mesh>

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
  const [request, setRequest] = useState<CaptureRequest>({
    meshType: "sphere",
  });
  const [result, setResult] = useState<CaptureResult | null>(null);
  const { meshType } = request;
  const svgData = result?.request === request ? result.svg : undefined;
  const canvasRef = useRef<HTMLDivElement>(null);
  // Without WebGL the scene never mounts, so no capture ever ends the wait.
  const canCapture = useWebGLAvailability() !== false;
  const capturing = svgData === undefined && canCapture;

  function handleDownload() {
    if (svgData) {
      downloadSVG(svgData, `${meshType}-wireframe.svg`);
    }
  }

  function handleMeshTypeChange(value: string | null) {
    const next = MESH_TYPES.find((type) => type === value);
    if (next) setRequest({ meshType: next });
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
            <CaptureScene request={request} onCapture={setResult} />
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
              onClick={() => setRequest({ meshType })}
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
