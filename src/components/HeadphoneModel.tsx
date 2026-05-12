"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, Group } from "three";

interface HeadphoneModelProps {
  color: string;
  isExploded: boolean;
}

export function HeadphoneModel({ color, isExploded }: HeadphoneModelProps) {
  const groupRef = useRef<Group>(null);
  const leftCupRef = useRef<Group>(null);
  const rightCupRef = useRef<Group>(null);
  const headbandRef = useRef<Mesh>(null);
  const cushionLeftRef = useRef<Mesh>(null);
  const cushionRightRef = useRef<Mesh>(null);

  // 缓慢旋转动画
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  // 拆解动画的偏移量
  const explodeOffset = isExploded ? 0.8 : 0;
  const cushionOffset = isExploded ? 0.3 : 0;

  return (
    <group ref={groupRef} scale={1.5}>
      {/* 头梁 */}
      <mesh
        ref={headbandRef}
        position={[0, explodeOffset * 0.5, 0]}
      >
        <torusGeometry args={[1.1, 0.08, 16, 32, Math.PI]} />
        <meshStandardMaterial
          color="#333333"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* 头梁内垫 */}
      <mesh position={[0, 0.95 + explodeOffset * 0.3, 0]}>
        <torusGeometry args={[1, 0.12, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
      </mesh>

      {/* 左耳罩组 */}
      <group
        ref={leftCupRef}
        position={[-1.1 - explodeOffset, -0.1, 0]}
      >
        {/* 耳罩外壳 */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.25, 32]} />
          <meshStandardMaterial
            color={color}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>

        {/* 耳罩边缘装饰 */}
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.13, 0, 0]}>
          <torusGeometry args={[0.55, 0.03, 16, 32]} />
          <meshStandardMaterial
            color="#888888"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>

        {/* 耳垫 */}
        <mesh
          ref={cushionLeftRef}
          position={[-0.15 - cushionOffset, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <torusGeometry args={[0.45, 0.12, 16, 32]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>

        {/* 内部网格 */}
        <mesh position={[-0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.4, 32]} />
          <meshStandardMaterial color="#222222" metalness={0.5} roughness={0.5} />
        </mesh>
      </group>

      {/* 右耳罩组 */}
      <group
        ref={rightCupRef}
        position={[1.1 + explodeOffset, -0.1, 0]}
      >
        {/* 耳罩外壳 */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.25, 32]} />
          <meshStandardMaterial
            color={color}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>

        {/* 耳罩边缘装饰 */}
        <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.13, 0, 0]}>
          <torusGeometry args={[0.55, 0.03, 16, 32]} />
          <meshStandardMaterial
            color="#888888"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>

        {/* 耳垫 */}
        <mesh
          ref={cushionRightRef}
          position={[0.15 + cushionOffset, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <torusGeometry args={[0.45, 0.12, 16, 32]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
        </mesh>

        {/* 内部网格 */}
        <mesh position={[0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.4, 32]} />
          <meshStandardMaterial color="#222222" metalness={0.5} roughness={0.5} />
        </mesh>
      </group>

      {/* 连接杆 - 左 */}
      <mesh position={[-1.1 - explodeOffset * 0.8, 0.4, 0]}>
        <boxGeometry args={[0.06, 0.6, 0.04]} />
        <meshStandardMaterial color="#333333" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* 连接杆 - 右 */}
      <mesh position={[1.1 + explodeOffset * 0.8, 0.4, 0]}>
        <boxGeometry args={[0.06, 0.6, 0.04]} />
        <meshStandardMaterial color="#333333" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}
