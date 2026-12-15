import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type SceneMode = "ambient" | "orbit" | "pan";
export type ThemeMode = "dark" | "light";

interface BlueprintScene3DProps {
  mode: SceneMode;
  resetSignal: number;
  scrollProgress: number;
  theme?: ThemeMode;
}

export default function BlueprintScene3D({
  mode,
  resetSignal,
  scrollProgress,
  theme = "dark",
}: BlueprintScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<SceneMode>(mode);
  const scrollRef = useRef<number>(scrollProgress);
  const themeRef = useRef<ThemeMode>(theme);
  const applyThemeRef = useRef<((t: ThemeMode) => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeRef.current?.(theme);
  }, [theme]);

  const cameraStateRef = useRef({
    rotX: 0.28,
    rotY: -0.45,
    targetRotX: 0.28,
    targetRotY: -0.45,
    panX: 0,
    panY: 0,
    targetPanX: 0,
    targetPanY: 0,
    zoom: 1,
    targetZoom: 1,
    pointerX: 0,
    pointerY: 0,
  });

  useEffect(() => {
    const s = cameraStateRef.current;
    s.targetRotX = 0.28;
    s.targetRotY = -0.45;
    s.targetPanX = 0;
    s.targetPanY = 0;
    s.targetZoom = 1;
  }, [resetSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmallScreen = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSmallScreen,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a1a2e, 0.042);

    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      120
    );
    camera.position.set(0, 1.2, isSmallScreen ? 13.5 : 10.5);

    // Master Pivot Group for Orbit + Pan
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x5ec8de, 0.7);
    scene.add(ambientLight);

    const cyanLight = new THREE.PointLight(0x5ec8de, 3.2, 30);
    cyanLight.position.set(5, 6, 6);
    scene.add(cyanLight);

    const amberLight = new THREE.PointLight(0xf2a65a, 2.5, 25);
    amberLight.position.set(-6, -3, 5);
    scene.add(amberLight);

    // ------------------------------------------------------------------
    // 1. CAD Mechanical-to-Digital Gyroscope Assembly (Hero right focal)
    // ------------------------------------------------------------------
    const assemblyGroup = new THREE.Group();
    assemblyGroup.position.set(isSmallScreen ? 0 : 3.2, isSmallScreen ? 0.6 : 0.35, 0);
    worldGroup.add(assemblyGroup);

    // Core glowing icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const coreWire = new THREE.WireframeGeometry(coreGeo);
    const coreMat = new THREE.LineBasicMaterial({
      color: 0x5ec8de,
      transparent: true,
      opacity: 0.78,
    });
    const coreMesh = new THREE.LineSegments(coreWire, coreMat);
    assemblyGroup.add(coreMesh);

    // Inner amber octahedron
    const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xf2a65a,
      emissive: 0xf2a65a,
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.2,
      wireframe: true,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    assemblyGroup.add(innerMesh);

    // Three mechanical precision gyroscope rings
    const ringMatCyan = new THREE.MeshStandardMaterial({
      color: 0x5ec8de,
      emissive: 0x164e63,
      emissiveIntensity: 0.6,
      metalness: 0.85,
      roughness: 0.25,
    });
    const ringMatAmber = new THREE.MeshStandardMaterial({
      color: 0xf2a65a,
      emissive: 0x7c4312,
      emissiveIntensity: 0.55,
      metalness: 0.8,
      roughness: 0.3,
    });

    const ring3Mat = new THREE.MeshBasicMaterial({ color: 0x3d6e8f, transparent: true, opacity: 0.65 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.025, 12, 80), ringMatCyan);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.022, 12, 90), ringMatAmber);
    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.018, 12, 100),
      ring3Mat
    );

    ring1.rotation.x = Math.PI / 3;
    ring2.rotation.y = Math.PI / 4;
    ring3.rotation.z = Math.PI / 6;

    assemblyGroup.add(ring1, ring2, ring3);

    // Orbital tech nodes around rings
    const orbitalNodes: THREE.Mesh[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.07, 12, 12);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf2a65a : 0x5ec8de,
      });
      const node = new THREE.Mesh(nodeGeo, mat);
      const angle = (i / 6) * Math.PI * 2;
      const radius = i % 2 === 0 ? 2.35 : 2.85;
      node.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      if (i % 2 === 0) ring2.add(node);
      else ring3.add(node);
      orbitalNodes.push(node);
    }

    // CAD Reticle Axes
    const axisPoints = [
      new THREE.Vector3(-3.6, 0, 0),
      new THREE.Vector3(3.6, 0, 0),
      new THREE.Vector3(0, -3.6, 0),
      new THREE.Vector3(0, 3.6, 0),
      new THREE.Vector3(0, 0, -3.6),
      new THREE.Vector3(0, 0, 3.6),
    ];
    const axisGeo = new THREE.BufferGeometry().setFromPoints(axisPoints);
    const axisMat = new THREE.LineBasicMaterial({ color: 0x5ec8de, transparent: true, opacity: 0.22 });
    const axisLines = new THREE.LineSegments(
      axisGeo,
      axisMat
    );
    assemblyGroup.add(axisLines);

    // ------------------------------------------------------------------
    // 2. Undulating 3D Blueprint Terrain Wave Plane
    // ------------------------------------------------------------------
    const segX = isSmallScreen ? 28 : 48;
    const segY = isSmallScreen ? 20 : 36;
    const terrainGeo = new THREE.PlaneGeometry(34, 24, segX, segY);
    terrainGeo.rotateX(-Math.PI / 2.25);

    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      baseY[i] = posAttr.getY(i);
    }

    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0x3d6e8f,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -3.4, -4);
    worldGroup.add(terrainMesh);

    // ------------------------------------------------------------------
    // 3. Spatial 3D Particle Field
    // ------------------------------------------------------------------
    const particleCount = isSmallScreen ? 180 : 420;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const cyanColor = new THREE.Color(0x5ec8de);
    const amberColor = new THREE.Color(0xf2a65a);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 26;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;

      const c = i % 5 === 0 ? amberColor : cyanColor;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: isSmallScreen ? 0.075 : 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    worldGroup.add(particles);

    const applyThemeColors = (t: ThemeMode) => {
      const isLight = t === "light";
      scene.fog = new THREE.FogExp2(isLight ? 0xf3f7fc : 0x0a1a2e, isLight ? 0.032 : 0.042);

      const cPrimary = isLight ? 0x0284c7 : 0x5ec8de;
      const cAmber = isLight ? 0xd97706 : 0xf2a65a;
      const cLine = isLight ? 0x94a3b8 : 0x3d6e8f;

      coreMat.color.setHex(cPrimary);
      coreMat.opacity = isLight ? 0.68 : 0.78;
      innerMat.color.setHex(cAmber);
      innerMat.emissive.setHex(cAmber);
      innerMat.emissiveIntensity = isLight ? 0.25 : 0.45;

      ringMatCyan.color.setHex(cPrimary);
      ringMatCyan.emissive.setHex(isLight ? 0x0369a1 : 0x164e63);
      ringMatAmber.color.setHex(cAmber);
      ringMatAmber.emissive.setHex(isLight ? 0x92400e : 0x7c4312);
      ring3Mat.color.setHex(cLine);
      ring3Mat.opacity = isLight ? 0.48 : 0.65;

      axisMat.color.setHex(cPrimary);
      axisMat.opacity = isLight ? 0.2 : 0.22;

      terrainMat.color.setHex(isLight ? 0x64748b : 0x3d6e8f);
      terrainMat.opacity = isLight ? 0.18 : 0.2;

      const c1 = new THREE.Color(cPrimary);
      const c2 = new THREE.Color(cAmber);
      const colAttr = particleGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const c = i % 5 === 0 ? c2 : c1;
        colAttr.setXYZ(i, c.r, c.g, c.b);
      }
      colAttr.needsUpdate = true;
      particleMat.opacity = isLight ? 0.55 : 0.72;
    };

    applyThemeRef.current = applyThemeColors;
    applyThemeColors(themeRef.current);

    // ------------------------------------------------------------------
    // Interaction Handlers (Pointer Parallax + Orbit + Pan + Wheel Zoom)
    // ------------------------------------------------------------------
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let activeButton = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      cameraStateRef.current.pointerX = nx;
      cameraStateRef.current.pointerY = ny;

      if (!isDragging || modeRef.current === "ambient") return;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const isPanGesture = modeRef.current === "pan" || activeButton === 2 || e.shiftKey;
      if (isPanGesture) {
        cameraStateRef.current.targetPanX = THREE.MathUtils.clamp(
          cameraStateRef.current.targetPanX + dx * 0.012,
          -6,
          6
        );
        cameraStateRef.current.targetPanY = THREE.MathUtils.clamp(
          cameraStateRef.current.targetPanY - dy * 0.012,
          -4,
          4
        );
      } else {
        cameraStateRef.current.targetRotY += dx * 0.0065;
        cameraStateRef.current.targetRotX = THREE.MathUtils.clamp(
          cameraStateRef.current.targetRotX + dy * 0.0065,
          -1.2,
          1.2
        );
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (modeRef.current === "ambient") return;
      isDragging = true;
      activeButton = e.button;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handleWheel = (e: WheelEvent) => {
      if (modeRef.current === "ambient") return;
      e.preventDefault();
      cameraStateRef.current.targetZoom = THREE.MathUtils.clamp(
        cameraStateRef.current.targetZoom + e.deltaY * 0.0008,
        0.65,
        1.75
      );
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (modeRef.current !== "ambient") {
        e.preventDefault();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);
    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("contextmenu", handleContextMenu);

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // ------------------------------------------------------------------
    // Animation Loop
    // ------------------------------------------------------------------
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const s = cameraStateRef.current;

      // Smooth damping
      s.rotX += (s.targetRotX - s.rotX) * 0.07;
      s.rotY += (s.targetRotY - s.rotY) * 0.07;
      s.panX += (s.targetPanX - s.panX) * 0.08;
      s.panY += (s.targetPanY - s.panY) * 0.08;
      s.zoom += (s.targetZoom - s.zoom) * 0.08;

      const baseZ = window.innerWidth < 768 ? 13.5 : 10.5;
      camera.position.z = baseZ * s.zoom;
      camera.position.x = s.pointerX * 0.55;
      camera.position.y = 1.2 + s.pointerY * 0.35 - scrollRef.current * 1.4;
      camera.lookAt(0, -scrollRef.current * 0.6, 0);

      // Apply pan & orbit to world group
      worldGroup.position.x = s.panX;
      worldGroup.position.y = s.panY;

      if (!prefersReduced) {
        coreMesh.rotation.y = elapsed * 0.25;
        coreMesh.rotation.x = elapsed * 0.14;
        innerMesh.rotation.y = -elapsed * 0.45;
        innerMesh.rotation.z = elapsed * 0.3;

        ring1.rotation.z = elapsed * 0.32;
        ring1.rotation.y = Math.sin(elapsed * 0.4) * 0.35;

        ring2.rotation.x = elapsed * 0.22;
        ring2.rotation.z = -elapsed * 0.18;

        ring3.rotation.y = -elapsed * 0.15;
        ring3.rotation.x = Math.cos(elapsed * 0.25) * 0.25;

        particles.rotation.y = elapsed * 0.025;

        // Wave terrain mesh
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i);
          const z = posAttr.getZ(i);
          const wave = Math.sin(x * 0.38 + elapsed * 0.9) * Math.cos(z * 0.38 + elapsed * 0.7) * 0.42;
          posAttr.setY(i, baseY[i] + wave);
        }
        posAttr.needsUpdate = true;
      }

      assemblyGroup.rotation.x = s.rotX + s.pointerY * 0.15;
      assemblyGroup.rotation.y = s.rotY + s.pointerX * 0.22 + scrollRef.current * 1.8;

      // Subtle shift on scroll so hero CAD object moves gracefully into depth
      const scrollScale = Math.max(0.68, 1 - scrollRef.current * 0.28);
      assemblyGroup.scale.setScalar(scrollScale);

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("resize", handleResize);

      coreGeo.dispose();
      coreWire.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringMatCyan.dispose();
      ringMatAmber.dispose();
      nodeGeo.dispose();
      axisGeo.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  const cursorClass =
    mode === "ambient"
      ? "pointer-events-none"
      : mode === "pan"
      ? "pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
      : "pointer-events-auto cursor-move touch-none";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-cursor={mode !== "ambient" ? "pan" : undefined}
      className={`fixed inset-0 z-0 select-none transition-opacity duration-500 ${cursorClass}`}
    />
  );
}
