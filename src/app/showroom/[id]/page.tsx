"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { getProductById, ProductColor } from "@/data/products";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { useUserStore } from "@/store/userStore";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { ChatPanel } from "@/components/ChatPanel";
import * as THREE from "three";

// 颜色变体生成函数 - 所有部位都基于baseColor变化
function getColorVariants(baseColor: string) {
  const isLight = baseColor === "#e8e8e8" || baseColor === "#f0f0f0" || baseColor === "#a0a0a0";

  if (isLight) {
    // 浅色：头梁和连接臂用深灰，耳罩用主色
    return {
      headband: "#2a2a2a",        // 头梁 - 深灰
      arm: "#3a3a3a",             // 连接臂 - 中灰
      shell: baseColor,           // 耳罩外壳 - 主色
      ring: "#4a4a4a",            // 装饰环 - 灰色
      pad1: "#2a2a2a",            // 耳垫圆环1
      pad2: "#3a3a3a",            // 耳垫圆环2
      pad3: "#353535",            // 耳垫圆环3
      pad4: "#252525",            // 耳垫圆环4
      pad5: "#383838",            // 耳垫圆环5
      pad6: "#2e2e2e",            // 耳垫圆环6
    };
  }

  // 深色：基于baseColor调整亮度和饱和度
  // 将baseColor转换为RGB
  const hex = baseColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // 头梁：更暗的版本
  const darkenAmount = 0.4;
  const headbandR = Math.floor(r * darkenAmount);
  const headbandG = Math.floor(g * darkenAmount);
  const headbandB = Math.floor(b * darkenAmount);

  // 连接臂：稍微亮一点
  const armAmount = 0.5;
  const armR = Math.floor(r * armAmount);
  const armG = Math.floor(g * armAmount);
  const armB = Math.floor(b * armAmount);

  // 装饰环：更亮的版本
  const ringAmount = 0.65;
  const ringR = Math.min(255, Math.floor(r * ringAmount + 60));
  const ringG = Math.min(255, Math.floor(g * ringAmount + 60));
  const ringB = Math.min(255, Math.floor(b * ringAmount + 60));

  // 耳垫圆环：不同深浅
  const pad1R = Math.floor(r * 0.3);
  const pad1G = Math.floor(g * 0.3);
  const pad1B = Math.floor(b * 0.3);

  const pad2R = Math.floor(r * 0.45);
  const pad2G = Math.floor(g * 0.45);
  const pad2B = Math.floor(b * 0.45);

  const pad3R = Math.floor(r * 0.4);
  const pad3G = Math.floor(g * 0.4);
  const pad3B = Math.floor(b * 0.4);

  const pad4R = Math.floor(r * 0.35);
  const pad4G = Math.floor(g * 0.35);
  const pad4B = Math.floor(b * 0.35);

  const pad5R = Math.floor(r * 0.42);
  const pad5G = Math.floor(g * 0.42);
  const pad5B = Math.floor(b * 0.42);

  const pad6R = Math.floor(r * 0.38);
  const pad6G = Math.floor(g * 0.38);
  const pad6B = Math.floor(b * 0.38);

  return {
    headband: `#${headbandR.toString(16).padStart(2, '0')}${headbandG.toString(16).padStart(2, '0')}${headbandB.toString(16).padStart(2, '0')}`,
    arm: `#${armR.toString(16).padStart(2, '0')}${armG.toString(16).padStart(2, '0')}${armB.toString(16).padStart(2, '0')}`,
    shell: baseColor,           // 耳罩外壳 - 主色
    ring: `#${ringR.toString(16).padStart(2, '0')}${ringG.toString(16).padStart(2, '0')}${ringB.toString(16).padStart(2, '0')}`,
    pad1: `#${pad1R.toString(16).padStart(2, '0')}${pad1G.toString(16).padStart(2, '0')}${pad1B.toString(16).padStart(2, '0')}`,
    pad2: `#${pad2R.toString(16).padStart(2, '0')}${pad2G.toString(16).padStart(2, '0')}${pad2B.toString(16).padStart(2, '0')}`,
    pad3: `#${pad3R.toString(16).padStart(2, '0')}${pad3G.toString(16).padStart(2, '0')}${pad3B.toString(16).padStart(2, '0')}`,
    pad4: `#${pad4R.toString(16).padStart(2, '0')}${pad4G.toString(16).padStart(2, '0')}${pad4B.toString(16).padStart(2, '0')}`,
    pad5: `#${pad5R.toString(16).padStart(2, '0')}${pad5G.toString(16).padStart(2, '0')}${pad5B.toString(16).padStart(2, '0')}`,
    pad6: `#${pad6R.toString(16).padStart(2, '0')}${pad6G.toString(16).padStart(2, '0')}${pad6B.toString(16).padStart(2, '0')}`,
  };
}

// ============================================
// 降噪波系统组件
// ============================================
function NoiseWaveSystem({ isNoiseMode, isAntiWaveActive }: { isNoiseMode: boolean; isAntiWaveActive: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const wavesRef = useRef<Map<number, { mesh: THREE.Mesh; type: 'noise' | 'anti'; startTime: number; lifetime: number; startPos: THREE.Vector3; endPos: THREE.Vector3; startRadius: number; endRadius: number; earSide: 'left' | 'right'; }>>(new Map());
  const nextIdRef = useRef(0);
  const lastNoiseTime = useRef(0);
  const lastAntiTime = useRef(0);
  const prevNoiseMode = useRef(false);

  const leftEarPos = useRef(new THREE.Vector3(-1.26, 0.3, 0));
  const rightEarPos = useRef(new THREE.Vector3(1.26, 0.3, 0));

  // 颜色材质
  const noiseMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const antiMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  useEffect(() => {
    noiseMatRef.current = new THREE.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: 0.6, depthWrite: false });
    antiMatRef.current = new THREE.MeshBasicMaterial({ color: '#00e5ff', transparent: true, opacity: 0.6, depthWrite: false });
    return () => {
      noiseMatRef.current?.dispose();
      antiMatRef.current?.dispose();
    };
  }, []);

  // 噪音模式关闭时清除所有波
  useEffect(() => {
    if (!isNoiseMode && prevNoiseMode.current) {
      wavesRef.current.forEach((w) => {
        groupRef.current?.remove(w.mesh);
        w.mesh.geometry.dispose();
      });
      wavesRef.current.clear();
    }
    prevNoiseMode.current = isNoiseMode;
  }, [isNoiseMode]);

  const removeWave = (id: number) => {
    const w = wavesRef.current.get(id);
    if (w) {
      groupRef.current?.remove(w.mesh);
      w.mesh.geometry.dispose();
      wavesRef.current.delete(id);
    }
  };

  // 噪音波交替计数器（确保左右对称）
  const noiseSideRef = useRef<'left' | 'right'>('left');

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;

    // 和耳机模型同步旋转，确保波环始终和耳罩圆环平行
    group.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1 + state.clock.elapsedTime * 0.1;

    const t = state.clock.elapsedTime;

    // 噪音波：左右交替对称生成，从更远处来，速度更慢
    if (isNoiseMode && t - lastNoiseTime.current > 1.0) {
      lastNoiseTime.current = t;
      // 严格左右交替
      const isLeft = noiseSideRef.current === 'left';
      noiseSideRef.current = isLeft ? 'right' : 'left';
      const targetEar = isLeft ? leftEarPos.current : rightEarPos.current;
      const id = nextIdRef.current++;

      // 从更远处生成噪音波
      const sideDir = isLeft ? -1 : 1; // 左耳罩从左边来，右耳罩从右边来
      const dist = 4.0 + Math.random() * 1.5; // 更远：4-5.5单位
      const sx = targetEar.x + sideDir * dist;
      const sy = targetEar.y + (Math.random() - 0.5) * 1.0; // 高度变化减小
      const sz = targetEar.z + (Math.random() - 0.5) * 1.0;
      const startPos = new THREE.Vector3(sx, sy, sz);
      // 终点精确对准耳罩中心
      const endPos = new THREE.Vector3(targetEar.x, targetEar.y, targetEar.z);
      const startRadius = 0.8 + Math.random() * 0.4;
      const endRadius = 0.4; // 到达耳罩时半径约等于耳罩
      const lifetime = 1.8 + Math.random() * 0.6; // 1.8-2.4秒

      const geom = new THREE.TorusGeometry(1, 0.03, 16, 48);
      const mesh = new THREE.Mesh(geom, noiseMatRef.current!);
      // 圆环和耳罩圆环平行（yz平面，竖直）
      mesh.rotation.set(0, Math.PI / 2, 0);
      mesh.position.copy(startPos);
      mesh.scale.setScalar(startRadius);
      group.add(mesh);

      wavesRef.current.set(id, {
        mesh, type: 'noise', startTime: t, lifetime,
        startPos, endPos, startRadius, endRadius, earSide: isLeft ? 'left' : 'right',
      });
    }

    // 降噪波：从耳罩中产出，左右对称同时发出
    if (isAntiWaveActive && t - lastAntiTime.current > 0.45) {
      lastAntiTime.current = t;
      // 左右耳罩同时对称发出降噪波
      const ears: { pos: THREE.Vector3; side: 'left' | 'right' }[] = [
        { pos: leftEarPos.current, side: 'left' },
        { pos: rightEarPos.current, side: 'right' },
      ];
      ears.forEach((ear) => {
        const id = nextIdRef.current++;
        const sideDir = ear.side === 'left' ? -1 : 1;
        // 降噪波从耳罩中心向外对称扩展
        const dist = 1.5;
        const ex = ear.pos.x + sideDir * dist;
        const ey = ear.pos.y; // 高度不偏移，从耳罩中心发出
        const ez = ear.pos.z + (Math.random() - 0.5) * 0.6;
        const startPos = ear.pos.clone(); // 从耳罩精确位置开始
        const endPos = new THREE.Vector3(ex, ey, ez);
        const startRadius = 0.35; // 从耳罩半径开始
        const endRadius = 1.0 + Math.random() * 0.3;
        const lifetime = 0.8 + Math.random() * 0.25; // 降噪波稍快

        const geom = new THREE.TorusGeometry(1, 0.025, 12, 36);
        const mesh = new THREE.Mesh(geom, antiMatRef.current!);
        mesh.rotation.set(0, Math.PI / 2, 0);
        mesh.position.copy(startPos);
        mesh.scale.setScalar(startRadius);
        group.add(mesh);

        wavesRef.current.set(id, {
          mesh, type: 'anti', startTime: t, lifetime,
          startPos, endPos, startRadius, endRadius, earSide: ear.side,
        });
      });
    }

    // 更新波环
    const toRemove: number[] = [];
    const noiseList: { id: number; pos: THREE.Vector3; radius: number }[] = [];
    const antiList: { id: number; pos: THREE.Vector3; radius: number }[] = [];

    wavesRef.current.forEach((w, id) => {
      const progress = Math.min((t - w.startTime) / w.lifetime, 1.0);
      if (progress >= 1.0) {
        toRemove.push(id);
        return;
      }
      w.mesh.position.lerpVectors(w.startPos, w.endPos, progress);
      const r = w.startRadius + (w.endRadius - w.startRadius) * progress;
      w.mesh.scale.setScalar(r);
      const mat = w.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.6 * (1 - progress * 0.5);

      if (w.type === 'noise') {
        noiseList.push({ id, pos: w.mesh.position.clone(), radius: r });
      } else {
        antiList.push({ id, pos: w.mesh.position.clone(), radius: r });
      }
    });

    // 碰撞检测：噪音波和降噪波相遇时相互抵消
    if (isAntiWaveActive) {
      const collided = new Set<number>();
      for (const n of noiseList) {
        for (const a of antiList) {
          if (collided.has(n.id) || collided.has(a.id)) continue;
          const dist = n.pos.distanceTo(a.pos);
          if (dist < (n.radius + a.radius) * 0.5) {
            collided.add(n.id);
            collided.add(a.id);
          }
        }
      }
      collided.forEach((id) => toRemove.push(id));
    }

    // 移除
    toRemove.forEach((id) => removeWave(id));
  });

  return <group ref={groupRef} />;
}

// 部件信息接口
interface PartInfo {
  name: string;
  description: string;
  material: string;
  dimensions: string;
}

// 耳机模型
function HeadphoneModel({ color, isExploded, onPartHover, onPartClick }: {
  color: string;
  isExploded: boolean;
  onPartHover: (partName: string | null) => void;
  onPartClick: (partName: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const colors = getColorVariants(color);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  // 部件信息数据
  const partInfo: Record<string, PartInfo> = {
    headband: {
      name: "头梁",
      description: "连接左右耳罩的金属结构",
      material: "铝合金",
      dimensions: "直径21cm"
    },
    headbandPad: {
      name: "头梁软垫",
      description: "提升佩戴舒适度的硅胶垫",
      material: "记忆海绵",
      dimensions: "宽1.9cm"
    },
    leftArm: {
      name: "左连接臂",
      description: "连接头梁和左耳罩的调节臂",
      material: "不锈钢",
      dimensions: "长12.5cm"
    },
    rightArm: {
      name: "右连接臂",
      description: "连接头梁和右耳罩的调节臂",
      material: "不锈钢",
      dimensions: "长12.5cm"
    },
    leftShell: {
      name: "左耳罩外壳",
      description: "包裹耳机的声学外壳",
      material: "ABS塑料",
      dimensions: "直径10cm"
    },
    rightShell: {
      name: "右耳罩外壳",
      description: "包裹耳机的声学外壳",
      material: "ABS塑料",
      dimensions: "直径10cm"
    },
    leftRing: {
      name: "左装饰环",
      description: "耳罩的金属装饰圈",
      material: "抛光金属",
      dimensions: "直径10cm"
    },
    rightRing: {
      name: "右装饰环",
      description: "耳罩的金属装饰圈",
      material: "抛光金属",
      dimensions: "直径10cm"
    },
    leftPad1: {
      name: "左外层圆环",
      description: "耳罩最外层结构",
      material: "工程塑料",
      dimensions: "直径6cm"
    },
    leftPad2: {
      name: "左粗圆环",
      description: "耳罩主要支撑结构",
      material: "工程塑料",
      dimensions: "直径8cm"
    },
    leftPad3: {
      name: "左细圆环",
      description: "耳罩中层装饰",
      material: "工程塑料",
      dimensions: "直径7.6cm"
    },
    leftPad4: {
      name: "左内层圆环",
      description: "耳罩内层结构",
      material: "工程塑料",
      dimensions: "直径5cm"
    },
    leftPad5: {
      name: "左新细圆环1",
      description: "耳罩中层装饰",
      material: "工程塑料",
      dimensions: "直径7cm"
    },
    leftPad6: {
      name: "左新细圆环2",
      description: "耳罩中层装饰",
      material: "工程塑料",
      dimensions: "直径6.6cm"
    },
    rightPad1: {
      name: "右外层圆环",
      description: "耳罩最外层结构",
      material: "工程塑料",
      dimensions: "直径6cm"
    },
    rightPad2: {
      name: "右粗圆环",
      description: "耳罩主要支撑结构",
      material: "工程塑料",
      dimensions: "直径8cm"
    },
    rightPad3: {
      name: "右细圆环",
      description: "耳罩中层装饰",
      material: "工程塑料",
      dimensions: "直径7.6cm"
    },
    rightPad4: {
      name: "右内层圆环",
      description: "耳罩内层结构",
      material: "工程塑料",
      dimensions: "直径5cm"
    },
    rightPad5: {
      name: "右新细圆环1",
      description: "耳罩中层装饰",
      material: "工程塑料",
      dimensions: "直径7cm"
    },
    rightPad6: {
      name: "右新细圆环2",
      description: "耳罩中层装饰",
      material: "工程塑料",
      dimensions: "直径6.6cm"
    },
    leftMesh: {
      name: "左内部网罩",
      description: "保护扬声器的金属网",
      material: "不锈钢",
      dimensions: "直径3.6cm"
    },
    rightMesh: {
      name: "右内部网罩",
      description: "保护扬声器的金属网",
      material: "不锈钢",
      dimensions: "直径3.6cm"
    }
  };

  useFrame((state) => {
    if (groupRef.current) {
      // 基础旋转（只在合体状态下）
      if (!isExploded) {
        groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1 + state.clock.elapsedTime * 0.1;
      }

      // 拆解动画
      if (isExploded) {
        // 安全检查 children 数组
        if (groupRef.current.children && groupRef.current.children.length > 0) {
          // 头梁上下分离（缓慢拉开距离）
          if (groupRef.current.children[0]) {
            const headbandMesh = groupRef.current.children[0] as THREE.Mesh;
            // 使用平滑过渡，模拟拆解效果
            const targetY = 1.5;
            const currentY = headbandMesh.position.y;
            headbandMesh.position.y = currentY + (targetY - currentY) * 0.05; // 每帧移动5%
          }

          // 左右耳罩横向分离（保持原有顺序，只是拉开距离）
          if (groupRef.current.children[3]) {
            const leftEarGroup = groupRef.current.children[3] as THREE.Group;
            const targetX = -1.05 - 0.5; // 减小到0.5
            const currentX = leftEarGroup.position.x;
            leftEarGroup.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
            leftEarGroup.rotation.z = 0.15; // 保持原有旋转
          }

          if (groupRef.current.children[5]) { // 修正索引为5
            const rightEarGroup = groupRef.current.children[5] as THREE.Group;
            const targetX = 1.05 + 0.5; // 减小到0.5
            const currentX = rightEarGroup.position.x;
            rightEarGroup.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
            rightEarGroup.rotation.z = -0.15; // 保持原有旋转
          }

          // 耳罩内圆环保持原有顺序，等间距拉开
          // 左耳罩圆环：小粗圆环、新细圆环1、新细圆环2、大粗圆环、大细圆环、小细圆环
          if (groupRef.current.children[3]) {
            const leftEarGroup = groupRef.current.children[3] as THREE.Group;
            if (leftEarGroup.children && leftEarGroup.children.length > 2) {
              const leftEarRings = leftEarGroup.children.slice(2, 9) as THREE.Mesh[];
              leftEarRings.forEach((ring, index) => {
                const baseX = [-0.28, -0.18, -0.10, 0, -0.12, -0.08];
                // 计算等间距的目标位置
                const spacing = 0.2; // 减小间距到0.2
                const targetX = baseX[index] - spacing * (index + 1); // 从-0.2到-1.2的等间距
                const currentX = ring.position.x;
                ring.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
                ring.position.y = 0; // 保持原有Y位置
              });
            }
          }

          // 右耳罩圆环：小粗圆环、新细圆环1、新细圆环2、大粗圆环、大细圆环、小细圆环
          if (groupRef.current.children[5]) { // 修正索引为5
            const rightEarGroup = groupRef.current.children[5] as THREE.Group;
            if (rightEarGroup.children && rightEarGroup.children.length > 2) {
              const rightEarRings = rightEarGroup.children.slice(2, 9) as THREE.Mesh[];
              rightEarRings.forEach((ring, index) => {
                const baseX = [0.28, 0.18, 0.10, 0, 0.12, 0.08];
                // 计算等间距的目标位置
                const spacing = 0.2; // 减小间距到0.2
                const targetX = baseX[index] + spacing * (index + 1); // 从0.2到1.2的等间距
                const currentX = ring.position.x;
                ring.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
                ring.position.y = 0; // 保持原有Y位置
              });
            }
          }
        }
      }
      // 合体动画
      else {
        // 头梁回到原位
        if (groupRef.current.children[0]) {
          const headbandMesh = groupRef.current.children[0] as THREE.Mesh;
          const targetY = 1.05;
          const currentY = headbandMesh.position.y;
          headbandMesh.position.y = currentY + (targetY - currentY) * 0.05; // 每帧移动5%
        }

        // 左右耳罩回到原位
        if (groupRef.current.children[3]) {
          const leftEarGroup = groupRef.current.children[3] as THREE.Group;
          const targetX = -1.05;
          const currentX = leftEarGroup.position.x;
          leftEarGroup.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
          leftEarGroup.rotation.z = 0.15; // 恢复原始旋转
        }

        if (groupRef.current.children[5]) { // 修正索引为5
          const rightEarGroup = groupRef.current.children[5] as THREE.Group;
          const targetX = 1.05;
          const currentX = rightEarGroup.position.x;
          rightEarGroup.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
          rightEarGroup.rotation.z = -0.15; // 恢复原始旋转
        }

        // 耳罩内圆环回到原位
        if (groupRef.current.children[3]) {
          const leftEarGroup = groupRef.current.children[3] as THREE.Group;
          if (leftEarGroup.children && leftEarGroup.children.length > 2) {
            const leftEarRings = leftEarGroup.children.slice(2, 9) as THREE.Mesh[];
            leftEarRings.forEach((ring, index) => {
              const baseX = [-0.28, -0.18, -0.10, 0, -0.12, -0.08];
              const targetX = baseX[index];
              const currentX = ring.position.x;
              ring.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
              ring.position.y = 0; // 回到原始Y位置
            });
          }
        }

        if (groupRef.current.children[5]) { // 修正索引为5
          const rightEarGroup = groupRef.current.children[5] as THREE.Group;
          if (rightEarGroup.children && rightEarGroup.children.length > 2) {
            const rightEarRings = rightEarGroup.children.slice(2, 9) as THREE.Mesh[];
            rightEarRings.forEach((ring, index) => {
              const baseX = [0.28, 0.18, 0.10, 0, 0.12, 0.08];
              const targetX = baseX[index];
              const currentX = ring.position.x;
              ring.position.x = currentX + (targetX - currentX) * 0.05; // 每帧移动5%
              ring.position.y = 0; // 回到原始Y位置
            });
          }
        }
      }
    }
  });

  const isLightColor = color === "#e8e8e8" || color === "#f0f0f0" || color === "#a0a0a0";

  const handleMeshHover = (event: any, partName: string) => {
    event.stopPropagation();
    setHoveredPart(partName);
    onPartHover(partName);
  };

  const handleMeshClick = (event: any, partName: string) => {
    event.stopPropagation();
    onPartClick(partName);
  };

  return (
    <group ref={groupRef} position={[0, -0.1, 0]} scale={1.2}>
      {/* 头梁 */}
      <mesh
        position={[0, 1.05, 0]}
        onPointerOver={(e) => handleMeshHover(e, 'headband')}
        onPointerOut={() => setHoveredPart(null)}
        onPointerDown={(e) => handleMeshClick(e, 'headband')}
      >
        <torusGeometry args={[1.05, 0.06, 32, 64, Math.PI]} />
        <meshStandardMaterial color={colors.headband} metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 头梁软垫 */}
      <mesh
        position={[0, 1.1, 0]}
        onPointerOver={(e) => handleMeshHover(e, 'headbandPad')}
        onPointerOut={() => setHoveredPart(null)}
        onPointerDown={(e) => handleMeshClick(e, 'headbandPad')}
      >
        <torusGeometry args={[0.95, 0.1, 24, 48, Math.PI]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.95} />
      </mesh>

      {/* 左连接臂 - 长度改成1.25 */}
      <mesh
        position={[-1.05, 0.5, 0]}
        onPointerOver={(e) => handleMeshHover(e, 'leftArm')}
        onPointerOut={() => setHoveredPart(null)}
        onPointerDown={(e) => handleMeshClick(e, 'leftArm')}
      >
        <boxGeometry args={[0.05, 1.25, 0.03]} />
        <meshStandardMaterial color={colors.arm} metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 左耳罩 */}
      <group position={[-1.05, 0.35, 0]} rotation={[0.15, 0, 0.1]}>
        {/* 耳罩外壳 */}
        <mesh
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftShell')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftShell')}
        >
          <cylinderGeometry args={[0.5, 0.5, 0.25, 64]} />
          <meshStandardMaterial
            color={colors.shell}
            metalness={isLightColor ? 0.3 : 0.8}
            roughness={isLightColor ? 0.25 : 0.15}
          />
        </mesh>

        {/* 装饰环 */}
        <mesh
          rotation={[0, Math.PI / 2, 0]}
          position={[0.13, 0, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftRing')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftRing')}
        >
          <torusGeometry args={[0.5, 0.02, 16, 48]} />
          <meshStandardMaterial color={colors.ring} metalness={0.95} roughness={0.05} />
        </mesh>

        {/* 由外到里六层圆环 */}

        {/* 1. 小号粗圆环 - 最外面 */}
        <mesh
          position={[-0.28, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftPad1')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftPad1')}
        >
          <torusGeometry args={[0.3, 0.08, 24, 48]} />
          <meshStandardMaterial color={colors.pad1} roughness={0.95} />
        </mesh>

        {/* 2. 新细圆环1 */}
        <mesh
          position={[-0.18, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftPad5')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftPad5')}
        >
          <torusGeometry args={[0.35, 0.02, 16, 48]} />
          <meshStandardMaterial color={colors.pad5} roughness={0.9} />
        </mesh>

        {/* 3. 新细圆环2 */}
        <mesh
          position={[-0.10, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftPad6')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftPad6')}
        >
          <torusGeometry args={[0.33, 0.02, 16, 48]} />
          <meshStandardMaterial color={colors.pad6} roughness={0.9} />
        </mesh>

        {/* 4. 大号粗圆环 */}
        <mesh
          position={[0, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftPad2')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftPad2')}
        >
          <torusGeometry args={[0.4, 0.12, 24, 48]} />
          <meshStandardMaterial color={colors.pad2} roughness={0.95} />
        </mesh>

        {/* 5. 大号细圆环 */}
        <mesh
          position={[-0.12, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftPad3')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftPad3')}
        >
          <torusGeometry args={[0.38, 0.03, 16, 48]} />
          <meshStandardMaterial color={colors.pad3} roughness={0.9} />
        </mesh>

        {/* 6. 小号细圆环 - 最里面 */}
        <mesh
          position={[-0.08, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftPad4')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftPad4')}
        >
          <torusGeometry args={[0.25, 0.02, 16, 32]} />
          <meshStandardMaterial color={colors.pad4} roughness={0.85} />
        </mesh>

        {/* 内部网罩 */}
        <mesh
          position={[-0.05, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'leftMesh')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'leftMesh')}
        >
          <circleGeometry args={[0.18, 32]} />
          <meshStandardMaterial color="#151515" roughness={0.8} />
        </mesh>
      </group>

      {/* 右连接臂 - 长度改成1.25 */}
      <mesh
        position={[1.05, 0.5, 0]}
        onPointerOver={(e) => handleMeshHover(e, 'rightArm')}
        onPointerOut={() => setHoveredPart(null)}
        onPointerDown={(e) => handleMeshClick(e, 'rightArm')}
      >
        <boxGeometry args={[0.05, 1.25, 0.03]} />
        <meshStandardMaterial color={colors.arm} metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 右耳罩 */}
      <group position={[1.05, 0.35, 0]} rotation={[0.15, 0, -0.1]}>
        {/* 耳罩外壳 */}
        <mesh
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightShell')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightShell')}
        >
          <cylinderGeometry args={[0.5, 0.5, 0.25, 64]} />
          <meshStandardMaterial
            color={colors.shell}
            metalness={isLightColor ? 0.3 : 0.8}
            roughness={isLightColor ? 0.25 : 0.15}
          />
        </mesh>

        <mesh
          rotation={[0, Math.PI / 2, 0]}
          position={[-0.13, 0, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightRing')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightRing')}
        >
          <torusGeometry args={[0.5, 0.02, 16, 48]} />
          <meshStandardMaterial color={colors.ring} metalness={0.95} roughness={0.05} />
        </mesh>

        {/* 由外到里六层圆环 */}

        {/* 1. 小号粗圆环 - 最外面 */}
        <mesh
          position={[0.28, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightPad1')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightPad1')}
        >
          <torusGeometry args={[0.3, 0.08, 24, 48]} />
          <meshStandardMaterial color={colors.pad1} roughness={0.95} />
        </mesh>

        {/* 2. 新细圆环1 */}
        <mesh
          position={[0.18, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightPad5')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightPad5')}
        >
          <torusGeometry args={[0.35, 0.02, 16, 48]} />
          <meshStandardMaterial color={colors.pad5} roughness={0.9} />
        </mesh>

        {/* 3. 新细圆环2 */}
        <mesh
          position={[0.10, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightPad6')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightPad6')}
        >
          <torusGeometry args={[0.33, 0.02, 16, 48]} />
          <meshStandardMaterial color={colors.pad6} roughness={0.9} />
        </mesh>

        {/* 4. 大号粗圆环 */}
        <mesh
          position={[0, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightPad2')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightPad2')}
        >
          <torusGeometry args={[0.4, 0.12, 24, 48]} />
          <meshStandardMaterial color={colors.pad2} roughness={0.95} />
        </mesh>

        {/* 5. 大号细圆环 */}
        <mesh
          position={[0.12, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightPad3')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightPad3')}
        >
          <torusGeometry args={[0.38, 0.03, 16, 48]} />
          <meshStandardMaterial color={colors.pad3} roughness={0.9} />
        </mesh>

        {/* 6. 小号细圆环 - 最里面 */}
        <mesh
          position={[0.08, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightPad4')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightPad4')}
        >
          <torusGeometry args={[0.25, 0.02, 16, 32]} />
          <meshStandardMaterial color={colors.pad4} roughness={0.85} />
        </mesh>

        {/* 内部网罩 */}
        <mesh
          position={[0.05, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => handleMeshHover(e, 'rightMesh')}
          onPointerOut={() => setHoveredPart(null)}
          onPointerDown={(e) => handleMeshClick(e, 'rightMesh')}
        >
          <circleGeometry args={[0.18, 32]} />
          <meshStandardMaterial color="#151515" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

export default function ShowroomPage() {
  const params = useParams();
  const product = getProductById(params.id as string);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(
    product?.colors[0] || { name: "黑色", value: "black", hex: "#2d2d2d" }
  );
  const [isExploded, setIsExploded] = useState(false);
  const [isNoiseCancelling, setIsNoiseCancelling] = useState(false);
  const [isAntiWaveActive, setIsAntiWaveActive] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const { addItem, openCart } = useCartStore();
  const { isLoggedIn } = useAuthStore();
  const { trackView, toggleFavorite, isFavorite, addToCompare, isComparing, removeFromCompare } = useUserStore();

  // Track browse duration
  const enterTimeRef = useRef(Date.now());

  useEffect(() => {
    enterTimeRef.current = Date.now();
    return () => {
      if (isLoggedIn && product) {
        const duration = (Date.now() - enterTimeRef.current) / 1000;
        trackView(product.id, duration);
      }
    };
  }, [product?.id]);

  if (!product) {
    return (
      <main className="min-h-screen bg-neutral-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-neutral-900 mb-4">产品未找到</h1>
          <Link href="/" className="text-neutral-500 hover:text-neutral-900 transition-colors">返回首页</Link>
        </div>
      </main>
    );
  }

  const handleAddToCart = () => {
    addItem(product, selectedColor, 1);
    openCart();
  };

  const handlePartHover = (partName: string | null) => {
    setHoveredPart(partName);
  };

  const handlePartClick = (partName: string) => {
    // 只有开启降噪模式后，点击耳罩才会触发蓝色反波
    if (!isNoiseCancelling) return;
    if (partName.startsWith('left') || partName.startsWith('right')) {
      setIsAntiWaveActive(!isAntiWaveActive);
    }
  };

  return (
    <main className="fixed inset-0 bg-gradient-to-b from-neutral-200 via-neutral-100 to-white">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/70 rounded-full blur-3xl" />
        <div className="absolute top-20 right-1/3 w-64 h-64 bg-white/50 rounded-full blur-3xl" />
      </div>

      <div className="absolute top-0 left-0 right-0 z-10 p-6 flex items-center justify-between">
        <Link href={`/product/${product.id}`} className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          返回
        </Link>
        <h1 className="text-neutral-700 font-medium bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm">{product.name}</h1>
        <div className="w-20" />
      </div>

      <Canvas camera={{ position: [0, 0, 6], fov: 55 }} style={{ background: 'transparent' }} gl={{ antialias: true }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[0, 5, 3]} intensity={2} color="#ffffff" />
        <directionalLight position={[-3, 2, 2]} intensity={1.5} color="#fff8f0" />
        <directionalLight position={[3, 2, 2]} intensity={1.5} color="#f0f8ff" />
        <directionalLight position={[0, 0, 5]} intensity={1} color="#ffffff" />

        <HeadphoneModel
          color={selectedColor.hex}
          isExploded={isExploded}
          onPartHover={handlePartHover}
          onPartClick={handlePartClick}
        />

        <ContactShadows position={[0, -0.9, 0]} opacity={0.3} scale={5} blur={2} far={3} color="#888" />

        <NoiseWaveSystem isNoiseMode={isNoiseCancelling} isAntiWaveActive={isAntiWaveActive} />

        <OrbitControls enablePan={false} minDistance={3} maxDistance={10} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2} />
      </Canvas>

      <div className="absolute top-24 left-1/2 -translate-x-1/2 text-neutral-400 text-sm pointer-events-none bg-white/40 backdrop-blur-sm px-4 py-2 rounded-full">拖动旋转 · 滚轮缩放</div>

      {/* 拆解/合体控制按钮 */}
      <div className="absolute top-36 right-8 z-30">
        <button
          onClick={() => setIsExploded(!isExploded)}
          className="px-6 py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors shadow-lg"
        >
          {isExploded ? '合体' : '拆解'}
        </button>
      </div>

      {/* 降噪模式按钮 - 底部 */}
      <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2">
        <button
          onClick={() => {
            const next = !isNoiseCancelling;
            setIsNoiseCancelling(next);
            if (!next) setIsAntiWaveActive(false);
          }}
          className={`px-6 py-3 rounded-full font-medium transition-all shadow-lg ${
            isNoiseCancelling
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'bg-neutral-800 text-white hover:bg-neutral-700'
          }`}
        >
          {isNoiseCancelling ? '关闭降噪模式' : '开启降噪模式'}
        </button>
        {isNoiseCancelling && (
          <span className="text-neutral-500 text-xs bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full">
            点击耳罩激活反相位波
          </span>
        )}
        {isAntiWaveActive && (
          <span className="text-cyan-500 text-xs bg-white/60 backdrop-blur-sm px-3 py-1 rounded-full">
            反相位波已激活
          </span>
        )}
      </div>

      {/* 部件信息显示 */}
      {hoveredPart && (
        <div className="absolute top-48 right-8 bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-2xl max-w-xs z-20">
          <h3 className="text-neutral-900 font-semibold mb-2">{hoveredPart}</h3>
          <p className="text-neutral-500 text-sm">点击部件查看详细信息</p>
        </div>
      )}

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
        <div className="bg-white/80 backdrop-blur-xl rounded-full p-3 flex gap-2 shadow-lg border border-neutral-200/50">
          {product.colors.map((color) => (
            <button key={color.value} onClick={() => setSelectedColor(color)}
              className={`w-9 h-9 rounded-full transition-all ${selectedColor.value === color.value ? "ring-2 ring-neutral-900 ring-offset-2 scale-110" : "hover:scale-105"}`}
              style={{ backgroundColor: color.hex, border: color.hex === '#f0f0f0' || color.hex === '#e8e8e8' || color.hex === '#a0a0a0' ? '1px solid rgba(0,0,0,0.15)' : 'none' }}
              title={color.name} />
          ))}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => toggleFavorite(product.id)}
            className={`p-3 rounded-full transition-all shadow-lg border backdrop-blur-xl ${
              isFavorite(product.id)
                ? "bg-red-50 text-red-500 border-red-200"
                : "bg-white/80 text-neutral-400 border-neutral-200/50 hover:text-red-400"
            }`}
            title={isFavorite(product.id) ? "取消收藏" : "收藏"}
          >
            <svg className="w-5 h-5" fill={isFavorite(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </button>
          <button
            onClick={() => isComparing(product.id) ? removeFromCompare(product.id) : addToCompare(product.id)}
            className={`p-3 rounded-full transition-all shadow-lg border backdrop-blur-xl ${
              isComparing(product.id)
                ? "bg-blue-50 text-blue-500 border-blue-200"
                : "bg-white/80 text-neutral-400 border-neutral-200/50 hover:text-blue-400"
            }`}
            title={isComparing(product.id) ? "取消对比" : "加入对比"}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
            </svg>
          </button>
        </div>
        <button onClick={handleAddToCart} className="px-8 py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-colors shadow-lg">加入购物车</button>
      </div>

      <ChatPanel product={product} />
    </main>
  );
}
