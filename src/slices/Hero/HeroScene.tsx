"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame, ThreeEvent } from "@react-three/fiber";
import { Environment, Float, PresentationControls } from "@react-three/drei";
import * as THREE from "three";

// 模拟“战术快拆扣”的抽象几何体
function TacticalCarabinerMock() {
  const groupRef = useRef<THREE.Group>(null);
  const latchRef = useRef<THREE.Mesh>(null);
  const [isOpen, setIsOpen] = useState(false);

  // 预加载音效（这里我们用 Web Audio API 生成简单的电子“咔哒”声，避免依赖外部 mp3）
  const playClickSound = () => {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    // 机械感的短促方波
    osc.type = 'square';
    
    if (isOpen) {
      // 锁上：声音稍微低沉、更紧实
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    } else {
      // 打开：清脆的高音
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.8, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.1);
    }
  };

  const handleToggle = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation(); // 防止触发拖拽
    setIsOpen(!isOpen);
    playClickSound();
  };

  // 根据鼠标位置实现微颤（Parallax Effect）
  useFrame((state) => {
    if (groupRef.current) {
      // 目标旋转角度基于鼠标位置，稍微放大小幅度
      const targetX = (state.pointer.y * Math.PI) / 10;
      const targetY = (state.pointer.x * Math.PI) / 10;
      
      // 使用 lerp 平滑过渡
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        0.1
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        0.1
      );
    }

    // 动画开合锁舌 (Latch)
    if (latchRef.current) {
      const targetRotationZ = isOpen ? -Math.PI / 3 : 0; // 打开时向下倾斜约 60 度
      latchRef.current.rotation.z = THREE.MathUtils.lerp(
        latchRef.current.rotation.z,
        targetRotationZ,
        0.2 // 速度，带一点弹簧感
      );
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        
        {/* === 快拆扣主体结构 (C 型) === */}
        {/* 左侧长臂 */}
        <mesh position={[-0.8, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 4, 0.6]} />
          <meshStandardMaterial color="#222225" roughness={0.2} metalness={0.8} />
        </mesh>
        
        {/* 顶部横臂 */}
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.4, 0.6]} />
          <meshStandardMaterial color="#222225" roughness={0.2} metalness={0.8} />
        </mesh>
        
        {/* 底部横臂 (连接带子的地方) */}
        <mesh position={[0, -1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[2, 0.6, 0.6]} />
          <meshStandardMaterial color="#222225" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* 底部织带 (模拟挂在衣服上的织带) */}
        <mesh position={[0, -2.6, 0]} castShadow>
          <boxGeometry args={[1.6, 1.5, 0.1]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} metalness={0.1} />
        </mesh>

        {/* 右侧固定短臂 (上半部) */}
        <mesh position={[0.8, 1.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.4, 0.8, 0.6]} />
          <meshStandardMaterial color="#222225" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* === 动态锁舌 (Latch) 核心交互区 === */}
        <group position={[0.8, 0.8, 0]}>
          <mesh 
            ref={latchRef}
            position={[0, -0.9, 0]} // 旋转轴在上方，模型主体往下延伸
            castShadow 
            onClick={handleToggle}
            onPointerOver={() => document.body.style.cursor = 'pointer'}
            onPointerOut={() => document.body.style.cursor = 'auto'}
          >
            {/* 锁舌本体 */}
            <boxGeometry args={[0.2, 2.2, 0.4]} />
            <meshStandardMaterial 
              color={isOpen ? "#ea580c" : "#3f3f46"} // 打开时亮起橙色警告
              roughness={0.4} 
              metalness={0.6} 
              emissive={isOpen ? "#ea580c" : "#000000"}
              emissiveIntensity={isOpen ? 0.5 : 0}
            />
          </mesh>
        </group>
        
        {/* 交互提示点缀：发光小点 */}
        <mesh position={[0.8, 0.4, 0.25]} onClick={handleToggle}>
          <circleGeometry args={[0.08, 16]} />
          <meshBasicMaterial color={isOpen ? "#ea580c" : "#06b6d4"} />
        </mesh>

      </Float>
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="absolute inset-0 h-full w-full">
      <Canvas shadows camera={{ position: [0, 0, 8], fov: 45 }}>
        <color attach="background" args={['transparent']} />
        
        {/* 机能风打光 */}
        <ambientLight intensity={0.5} />
        <spotLight 
          position={[10, 10, 10]} 
          angle={0.15} 
          penumbra={1} 
          intensity={2} 
          castShadow 
        />
        <spotLight 
          position={[-10, -10, -10]} 
          angle={0.15} 
          penumbra={1} 
          intensity={1} 
          color="#38bdf8" // 补一点蓝光
        />

        {/* 允许用户拖拽查看 */}
        <PresentationControls
          global
          snap={true}
          rotation={[0, 0.3, 0]}
          polar={[-Math.PI / 3, Math.PI / 3]}
          azimuth={[-Math.PI / 1.4, Math.PI / 2]}
        >
          <TacticalCarabinerMock />
        </PresentationControls>

        {/* 替换外部 preset HDR，使用内部灯光环境模拟，避免拉取外部资源报错 */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 2, 0, 0]}>
            <mesh>
              <sphereGeometry args={[10, 32, 32]} />
              <meshBasicMaterial side={THREE.BackSide} color="#111" />
            </mesh>
            <spotLight position={[5, 10, 5]} intensity={2} color="#fff" />
            <spotLight position={[-5, 10, -5]} intensity={1.5} color="#38bdf8" />
            <spotLight position={[0, -10, 0]} intensity={0.5} color="#ea580c" />
          </group>
        </Environment>
      </Canvas>
    </div>
  );
}