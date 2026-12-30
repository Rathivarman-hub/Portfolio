import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTheme } from '../context/ThemeContext';

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticFallback({ theme }) {
  const strokeColor = theme === 'dark' ? '#60A5FA' : '#2563EB';
  return (
    <div className="hero-3d-fallback" aria-hidden="true">
      <svg viewBox="0 0 240 240" fill="none" className="hero-3d-fallback-svg">
        <polygon
          points="120,20 206,70 206,170 120,220 34,170 34,70"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.35"
        />
        <polygon
          points="120,46 184,83 184,157 120,194 56,157 56,83"
          stroke={strokeColor}
          strokeWidth="1"
          strokeOpacity="0.22"
        />
        <circle cx="120" cy="120" r="96" stroke={strokeColor} strokeWidth="0.8" strokeDasharray="4 6" strokeOpacity="0.25" />
      </svg>
    </div>
  );
}

function WireframeScene({ theme, isMobile, reducedMotion, pointerRef }) {
  const groupRef = useRef(null);
  const pointsRef = useRef(null);

  const primaryColor = theme === 'dark' ? '#60A5FA' : '#2563EB';
  const secondaryColor = theme === 'dark' ? '#2563EB' : '#60A5FA';
  const particleCount = isMobile ? 8 : 24;

  const positions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 2.0 + ((i * 7) % 5) * 0.22;
      const y = (((i * 13) % 9) - 4) * 0.32;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(angle) * radius * 0.7;
    }
    return arr;
  }, [particleCount]);

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);

    groupRef.current.rotation.y += clampedDelta * 0.16;
    groupRef.current.rotation.x += clampedDelta * 0.06;

    if (!isMobile) {
      const targetX = pointerRef.current.y * 0.22;
      const targetZ = -pointerRef.current.x * 0.16;
      groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x * 0.15) * clampedDelta * 1.4;
      groupRef.current.rotation.z += (targetZ - groupRef.current.rotation.z) * clampedDelta * 2.0;
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y -= clampedDelta * 0.08;
      pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.08;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.35, 0.45, 0.1]}>
      <mesh>
        <icosahedronGeometry args={[1.65, 1]} />
        <meshBasicMaterial
          color={primaryColor}
          wireframe
          transparent
          opacity={theme === 'dark' ? 0.26 : 0.22}
        />
      </mesh>
      <mesh rotation={[0.4, 0.8, 0.2]}>
        <octahedronGeometry args={[1.1, 0]} />
        <meshBasicMaterial
          color={secondaryColor}
          wireframe
          transparent
          opacity={theme === 'dark' ? 0.22 : 0.18}
        />
      </mesh>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color={primaryColor}
          size={isMobile ? 0.055 : 0.065}
          sizeAttenuation
          transparent
          opacity={theme === 'dark' ? 0.75 : 0.65}
        />
      </points>
    </group>
  );
}

export default function HeroScene3D({ isInView = true, reducedMotion = false }) {
  const { theme } = useTheme();
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 991px)').matches : false
  );
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 991px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (reducedMotion || isMobile) return undefined;
    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reducedMotion, isMobile]);

  if (!webglSupported) {
    return <StaticFallback theme={theme} />;
  }

  const isActive = isInView && isTabVisible;
  const frameloop = !isActive ? 'never' : reducedMotion ? 'demand' : 'always';

  return (
    <SceneErrorBoundary fallback={<StaticFallback theme={theme} />}>
      <div className="hero-3d-layer" aria-hidden="true">
        <Canvas
          frameloop={frameloop}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5], fov: 45 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
          style={{ pointerEvents: 'none', width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          <WireframeScene
            theme={theme}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
