import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { PhoneColorOption, PhoneSpec } from '../data/phones';

interface Phone3DViewerProps {
  phone: PhoneSpec;
  selectedColor: PhoneColorOption;
  heightClass?: string;
  compact?: boolean;
}

type ViewPreset = 'front' | 'camera' | 'edge';

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createScreenCanvasTexture(phone: PhoneSpec, color: PhoneColorOption): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 1024);
    grad.addColorStop(0, '#0B1320');
    grad.addColorStop(0.42, color.accentHex || '#0F4C81');
    grad.addColorStop(0.78, '#162942');
    grad.addColorStop(1, '#090D16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1024);

    // Subtle geometric light arc on screen
    const glow = ctx.createRadialGradient(256, 390, 20, 256, 390, 320);
    glow.addColorStop(0, 'rgba(130, 195, 255, 0.34)');
    glow.addColorStop(0.55, 'rgba(30, 95, 165, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 512, 1024);

    // Dynamic island / punch-hole cutout
    ctx.fillStyle = '#050608';
    if (phone.brand === 'Apple') {
      ctx.beginPath();
      ctx.roundRect(184, 34, 144, 38, 19);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(256, 46, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lockscreen clock
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.font = '600 108px Outfit, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('12:45', 256, 218);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(phone.brand.toUpperCase(), 256, 266);

    // Clean hardware summary card on lockscreen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    ctx.roundRect(44, 690, 424, 180, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 28px Outfit, system-ui, sans-serif';
    ctx.fillText(phone.model, 256, 752);

    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(color.name, 256, 792);

    ctx.fillStyle = 'rgba(148, 197, 255, 0.95)';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(`${phone.releaseYear} · 5G`, 256, 834);

    // Home indicator bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.roundRect(176, 982, 160, 8, 4);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export default function Phone3DViewer({
  phone,
  selectedColor,
  heightClass = 'h-[430px] lg:h-[520px]',
  compact = false,
}: Phone3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetRotRef = useRef<{ x: number; y: number }>({ x: 0.1, y: -0.45 });
  const autoRotateRef = useRef<boolean>(true);
  const [activePreset, setActivePreset] = useState<ViewPreset>('front');

  const applyPreset = (preset: ViewPreset) => {
    setActivePreset(preset);
    autoRotateRef.current = false;
    if (preset === 'front') {
      targetRotRef.current = { x: 0.08, y: -0.32 };
    } else if (preset === 'camera') {
      targetRotRef.current = { x: 0.1, y: Math.PI - 0.35 };
    } else {
      targetRotRef.current = { x: 0.14, y: Math.PI / 2 - 0.18 };
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 4.9);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Three-point studio lighting
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x334155, 1.3);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(3.5, 4.5, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.1);
    fillLight.position.set(-4, 1.5, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf1f5f9, 1.4);
    rimLight.position.set(0, 3.5, -4.5);
    scene.add(rimLight);

    // Composite smartphone group (multiple distinct PBR parts)
    const phoneGroup = new THREE.Group();
    scene.add(phoneGroup);

    const disposables: Array<{ dispose: () => void }> = [];

    const bodyWidth = phone.cameraStyle === 'fold-strip' ? 1.32 : 1.08;
    const bodyHeight = 2.24;
    const bodyDepth = 0.095;

    // 1. Primary metallic frame (ExtrudeGeometry with bevel)
    const frameShape = createRoundedRectShape(bodyWidth, bodyHeight, 0.14);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: bodyDepth,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 4,
      curveSegments: 16,
    });
    frameGeo.center();
    disposables.push(frameGeo);

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(selectedColor.frameHex),
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    });
    disposables.push(frameMat);

    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    phoneGroup.add(frameMesh);

    // 2. Back matte frosted glass panel
    const backShape = createRoundedRectShape(bodyWidth - 0.05, bodyHeight - 0.05, 0.12);
    const backGeo = new THREE.ShapeGeometry(backShape, 16);
    disposables.push(backGeo);

    const backMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(selectedColor.hex),
      metalness: 0.16,
      roughness: 0.56,
      clearcoat: 0.22,
      clearcoatRoughness: 0.35,
    });
    disposables.push(backMat);

    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.z = -(bodyDepth / 2 + 0.017);
    backMesh.rotation.y = Math.PI;
    phoneGroup.add(backMesh);

    // 3. Front OLED bezel + live canvas display
    const bezelShape = createRoundedRectShape(bodyWidth - 0.04, bodyHeight - 0.04, 0.12);
    const bezelGeo = new THREE.ShapeGeometry(bezelShape, 16);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x07080a,
      roughness: 0.18,
      metalness: 0.1,
    });
    disposables.push(bezelGeo, bezelMat);
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.z = bodyDepth / 2 + 0.0165;
    phoneGroup.add(bezelMesh);

    const screenTexture = createScreenCanvasTexture(phone, selectedColor);
    disposables.push(screenTexture);

    const screenWidth = bodyWidth - 0.095;
    const screenHeight = bodyHeight - 0.095;
    const screenGeo = new THREE.PlaneGeometry(screenWidth, screenHeight);
    const screenMat = new THREE.MeshPhysicalMaterial({
      map: screenTexture,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    disposables.push(screenGeo, screenMat);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = bodyDepth / 2 + 0.0175;
    phoneGroup.add(screenMesh);

    // 4. Side hardware buttons (Power + Volume)
    const buttonGeo = new THREE.BoxGeometry(0.018, 0.22, 0.032);
    const smallBtnGeo = new THREE.BoxGeometry(0.018, 0.14, 0.032);
    disposables.push(buttonGeo, smallBtnGeo);

    const powerBtn = new THREE.Mesh(buttonGeo, frameMat);
    powerBtn.position.set(bodyWidth / 2 + 0.018, 0.28, 0);
    phoneGroup.add(powerBtn);

    const volUpBtn = new THREE.Mesh(smallBtnGeo, frameMat);
    volUpBtn.position.set(-(bodyWidth / 2 + 0.018), 0.38, 0);
    phoneGroup.add(volUpBtn);

    const volDownBtn = new THREE.Mesh(smallBtnGeo, frameMat);
    volDownBtn.position.set(-(bodyWidth / 2 + 0.018), 0.18, 0);
    phoneGroup.add(volDownBtn);

    // 5. Rear camera module matching each model's true layout
    const lensRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(selectedColor.frameHex),
      metalness: 0.92,
      roughness: 0.18,
    });
    const lensHousingMat = new THREE.MeshStandardMaterial({
      color: 0x111316,
      metalness: 0.35,
      roughness: 0.28,
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1628,
      metalness: 0.1,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      emissive: new THREE.Color(0x0f4c81),
      emissiveIntensity: 0.22,
    });
    const flashMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfde68a,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    disposables.push(lensRingMat, lensHousingMat, lensGlassMat, flashMat);

    const addCameraLens = (x: number, y: number, z: number, radius: number) => {
      const ringGeo = new THREE.CylinderGeometry(radius, radius, 0.024, 32);
      ringGeo.rotateX(Math.PI / 2);
      const innerGeo = new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.027, 28);
      innerGeo.rotateX(Math.PI / 2);
      const glassGeo = new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, 0.03, 24);
      glassGeo.rotateX(Math.PI / 2);
      disposables.push(ringGeo, innerGeo, glassGeo);

      const ringMesh = new THREE.Mesh(ringGeo, lensRingMat);
      ringMesh.position.set(x, y, z);
      const innerMesh = new THREE.Mesh(innerGeo, lensHousingMat);
      innerMesh.position.set(x, y, z - 0.002);
      const glassMesh = new THREE.Mesh(glassGeo, lensGlassMat);
      glassMesh.position.set(x, y, z - 0.003);

      phoneGroup.add(ringMesh, innerMesh, glassMesh);
    };

    const rearZ = -(bodyDepth / 2 + 0.022);

    if (phone.cameraStyle === 'triple-square' || phone.cameraStyle === 'dual-pill') {
      const plateauW = phone.cameraStyle === 'dual-pill' ? 0.26 : 0.48;
      const plateauH = 0.5;
      const plateauShape = createRoundedRectShape(plateauW, plateauH, 0.09);
      const plateauGeo = new THREE.ExtrudeGeometry(plateauShape, {
        depth: 0.026,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 3,
      });
      plateauGeo.center();
      disposables.push(plateauGeo);

      const plateauMesh = new THREE.Mesh(plateauGeo, backMat);
      const offsetX = phone.cameraStyle === 'dual-pill' ? 0.26 : 0.18;
      plateauMesh.position.set(offsetX, 0.69, rearZ - 0.006);
      phoneGroup.add(plateauMesh);

      if (phone.cameraStyle === 'triple-square') {
        addCameraLens(0.28, 0.81, rearZ - 0.022, 0.088);
        addCameraLens(0.28, 0.58, rearZ - 0.022, 0.088);
        addCameraLens(0.08, 0.695, rearZ - 0.022, 0.088);
      } else {
        addCameraLens(0.26, 0.81, rearZ - 0.022, 0.085);
        addCameraLens(0.26, 0.58, rearZ - 0.022, 0.085);
      }
    } else if (phone.cameraStyle === 'quad-vertical' || phone.cameraStyle === 'fold-strip') {
      addCameraLens(0.28, 0.83, rearZ - 0.006, 0.078);
      addCameraLens(0.28, 0.63, rearZ - 0.006, 0.078);
      addCameraLens(0.28, 0.43, rearZ - 0.006, 0.078);
      if (phone.cameraStyle === 'quad-vertical') {
        addCameraLens(0.08, 0.63, rearZ - 0.004, 0.055);
      }
    } else if (phone.cameraStyle === 'circular-leica' || phone.cameraStyle === 'circular-hasselblad') {
      const moduleRadius = 0.36;
      const outerGeo = new THREE.CylinderGeometry(moduleRadius, moduleRadius, 0.036, 48);
      outerGeo.rotateX(Math.PI / 2);
      const discGeo = new THREE.CylinderGeometry(moduleRadius * 0.9, moduleRadius * 0.9, 0.04, 48);
      discGeo.rotateX(Math.PI / 2);
      disposables.push(outerGeo, discGeo);

      const centerX = phone.cameraStyle === 'circular-hasselblad' ? 0.12 : 0;
      const outerMesh = new THREE.Mesh(outerGeo, lensRingMat);
      outerMesh.position.set(centerX, 0.56, rearZ - 0.01);
      const discMesh = new THREE.Mesh(discGeo, lensHousingMat);
      discMesh.position.set(centerX, 0.56, rearZ - 0.012);
      phoneGroup.add(outerMesh, discMesh);

      addCameraLens(centerX - 0.13, 0.67, rearZ - 0.032, 0.076);
      addCameraLens(centerX + 0.13, 0.67, rearZ - 0.032, 0.076);
      addCameraLens(centerX - 0.13, 0.45, rearZ - 0.032, 0.076);
      addCameraLens(centerX + 0.13, 0.45, rearZ - 0.032, 0.076);
    } else if (phone.cameraStyle === 'visor-bar') {
      const barShape = createRoundedRectShape(0.88, 0.28, 0.13);
      const barGeo = new THREE.ExtrudeGeometry(barShape, {
        depth: 0.036,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 3,
      });
      barGeo.center();
      disposables.push(barGeo);
      const barMesh = new THREE.Mesh(barGeo, lensRingMat);
      barMesh.position.set(0, 0.68, rearZ - 0.014);
      phoneGroup.add(barMesh);

      addCameraLens(0.22, 0.68, rearZ - 0.034, 0.068);
      addCameraLens(0.02, 0.68, rearZ - 0.034, 0.068);
      addCameraLens(-0.18, 0.68, rearZ - 0.034, 0.068);
    }

    const flashGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16);
    flashGeo.rotateX(Math.PI / 2);
    disposables.push(flashGeo);
    const flashMesh = new THREE.Mesh(flashGeo, flashMat);
    flashMesh.position.set(-0.28, 0.85, rearZ - 0.004);
    phoneGroup.add(flashMesh);

    // 6. Subtle floor shadow disc
    const shadowGeo = new THREE.CircleGeometry(0.95, 48);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.08,
    });
    disposables.push(shadowGeo, shadowMat);
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.position.set(0, -1.35, 0);
    scene.add(shadowDisc);

    // Interactive pointer drag with inertia
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = 'pan-y';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      autoRotateRef.current = false;
      prevX = e.clientX;
      prevY = e.clientY;
      canvasEl.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotRef.current.y += dx * 0.011;
      targetRotRef.current.x = THREE.MathUtils.clamp(
        targetRotRef.current.x + dy * 0.008,
        -0.7,
        0.7
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (canvasEl.hasPointerCapture(e.pointerId)) {
        canvasEl.releasePointerCapture(e.pointerId);
      }
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('pointercancel', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 320);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (autoRotateRef.current && !prefersReducedMotion) {
        targetRotRef.current.y += 0.0045;
      }

      phoneGroup.rotation.y = THREE.MathUtils.lerp(
        phoneGroup.rotation.y,
        targetRotRef.current.y,
        0.1
      );
      phoneGroup.rotation.x = THREE.MathUtils.lerp(
        phoneGroup.rotation.x,
        targetRotRef.current.x,
        0.1
      );

      if (!prefersReducedMotion) {
        phoneGroup.position.y = Math.sin(elapsed * 1.6) * 0.055;
        const scalePulse = 1 - phoneGroup.position.y * 0.22;
        shadowDisc.scale.set(scalePulse, 1, scalePulse);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('pointercancel', onPointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [phone, selectedColor]);

  return (
    <div className="relative flex flex-col justify-between rounded-2xl bg-[#ECECE8] border border-black/[0.06] overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-4 text-xs text-[#616770]">
        <span className="font-medium text-[#111315]">
          {phone.brand} {phone.model} · 3D ko‘rinish
        </span>
        <span>Aylantirish uchun suring</span>
      </div>

      <div
        ref={containerRef}
        className={`w-full cursor-grab active:cursor-grabbing select-none ${heightClass}`}
        aria-label={`${phone.brand} ${phone.model} interaktiv 3D modeli`}
      />

      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] bg-white/70 backdrop-blur-sm ${
          compact ? 'px-4 py-3' : 'px-5 py-3.5'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset('front')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePreset === 'front'
                ? 'bg-[#111315] text-white'
                : 'text-[#616770] hover:text-[#111315] hover:bg-black/[0.04]'
            }`}
          >
            Old ekran
          </button>
          <button
            type="button"
            onClick={() => applyPreset('camera')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePreset === 'camera'
                ? 'bg-[#111315] text-white'
                : 'text-[#616770] hover:text-[#111315] hover:bg-black/[0.04]'
            }`}
          >
            Orqa kamera
          </button>
          <button
            type="button"
            onClick={() => applyPreset('edge')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePreset === 'edge'
                ? 'bg-[#111315] text-white'
                : 'text-[#616770] hover:text-[#111315] hover:bg-black/[0.04]'
            }`}
          >
            Yon korpus
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            autoRotateRef.current = !autoRotateRef.current;
          }}
          className="text-xs font-medium text-[#0F4C81] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Avto aylanish
        </button>
      </div>
    </div>
  );
}
