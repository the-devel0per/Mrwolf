"use client";
import { useRef, useMemo, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useLoader, useThree } from "@react-three/fiber";

const Stars = ({
  starCount = 100,
  starSize = 0.12,
  starColors = [
    [0.18, 0.42, 0.58],
    [0.12, 0.24, 0.38],
  ],
  starTexture = "/assets/works/ai/ai.webp",
}) => {
  const meshRef = useRef();
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const geometryRef = useRef();
  const { viewport, size } = useThree();
  const texture = useLoader(THREE.TextureLoader, starTexture);
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    const col = new Float32Array(starCount * 3);
    const fieldWidth = Math.max(viewport.width * 8, 40);
    const fieldHeight = Math.max(viewport.height * 8, 40);
    const fieldDepth = 56;

    for (let i = 0; i < starCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * fieldWidth;
      pos[i * 3 + 1] = (Math.random() - 0.5) * fieldHeight;
      pos[i * 3 + 2] = (Math.random() - 0.5) * fieldDepth;

      const color = starColors[Math.floor(Math.random() * starColors.length)];
      col[i * 3] = color[0];
      col[i * 3 + 1] = color[1];
      col[i * 3 + 2] = color[2];
    }

    return [pos, col];
  }, [starCount, starColors, viewport.height, viewport.width]);

  useEffect(() => {
    const handleMouseMove = (event) => {
      const normalizedX = (event.clientX / size.width) * 2 - 1;
      const normalizedY = -((event.clientY / size.height) * 2 - 1);
      mouseRef.current = {
        x: normalizedX,
        y: normalizedY,
      };
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [size.height, size.width]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;

    const time = clock.getElapsedTime() * 0.06;
    const maxOffsetX = viewport.width * 0.12;
    const maxOffsetY = viewport.height * 0.12;

    targetMouseRef.current.x = mouseRef.current.x * maxOffsetX;
    targetMouseRef.current.y = mouseRef.current.y * maxOffsetY;

    meshRef.current.position.x +=
      (targetMouseRef.current.x - meshRef.current.position.x) * 0.02;
    meshRef.current.position.y +=
      (targetMouseRef.current.y - meshRef.current.position.y) * 0.02;
    meshRef.current.rotation.z = -time * 0.5;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={starSize}
        map={texture}
        vertexColors
        blending={THREE.AdditiveBlending}
        transparent
        opacity={0.08}
        depthTest={false}
        sizeAttenuation
      />
    </points>
  );
};

export default Stars;
