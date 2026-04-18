"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";

// Moving Deep Space Starfield Map
function DeepSpace() {
  const starsRef = useRef<THREE.Group>(null);
  
  useFrame((_, delta) => {
    if (starsRef.current) {
      // Slow rotation for deep organic parallax
      starsRef.current.rotation.y += delta * 0.05;
      starsRef.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <group ref={starsRef}>
      <Stars radius={100} depth={50} count={10000} factor={5} saturation={0} fade speed={1} />
    </group>
  );
}

export default function ThreeBackground() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
      <Canvas
        camera={{ position: [0, 2, 0], fov: 75 }}
        gl={{ alpha: true, antialias: true }}
      >
        <DeepSpace />
      </Canvas>
    </div>
  );
}
