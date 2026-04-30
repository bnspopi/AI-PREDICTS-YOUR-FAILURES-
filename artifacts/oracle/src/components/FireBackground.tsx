import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface FireBackgroundProps {
  intensify?: boolean;
}

export function FireBackground({ intensify = false }: FireBackgroundProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{ scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, fireSystem: THREE.Points, smokeSystem: THREE.Points, pointLight: THREE.PointLight } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    const scene = new THREE.Scene();
    // fog to fade out particles as they rise
    scene.fog = new THREE.FogExp2(0x0a0000, 0.002);

    const camera = new THREE.PerspectiveCamera(60, w / h, 1, 1000);
    camera.position.z = 100;
    camera.position.y = 20;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch (err) {
      // WebGL unavailable (e.g. headless browsers, sandboxed envs).
      // Fall back to a CSS-only ember glow so the rest of the experience still works.
      console.warn('FireBackground: WebGL unavailable, falling back to CSS glow.', err);
      const fallback = document.createElement('div');
      fallback.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 110%, rgba(255,107,53,0.45), rgba(204,0,0,0.18) 35%, transparent 65%);filter:blur(8px);';
      mountRef.current.appendChild(fallback);
      return () => {
        if (fallback.parentNode) fallback.parentNode.removeChild(fallback);
      };
    }
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // performance
    mountRef.current.appendChild(renderer.domElement);

    // Fire Particles
    const fireGeometry = new THREE.BufferGeometry();
    const particleCount = 800;
    const posArray = new Float32Array(particleCount * 3);
    const scaleArray = new Float32Array(particleCount);
    const speedArray = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3] = (Math.random() - 0.5) * 200; // x
      posArray[i * 3 + 1] = -50 + (Math.random() * 20); // y
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 50; // z
      scaleArray[i] = Math.random() * 2;
      speedArray[i] = 0.5 + Math.random() * 1.5;
    }

    fireGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    fireGeometry.setAttribute('aScale', new THREE.BufferAttribute(scaleArray, 1));
    fireGeometry.setAttribute('aSpeed', new THREE.BufferAttribute(speedArray, 1));

    // Simple circular particle texture generated via canvas
    const getParticleTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d')!;
      const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.2, 'rgba(255,150,0,0.8)');
      grad.addColorStop(0.5, 'rgba(255,50,0,0.2)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
      const tex = new THREE.Texture(canvas);
      tex.needsUpdate = true;
      return tex;
    };

    const fireMaterial = new THREE.PointsMaterial({
      size: 4,
      map: getParticleTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xff6b35
    });

    const fireSystem = new THREE.Points(fireGeometry, fireMaterial);
    scene.add(fireSystem);

    // Smoke Particles
    const smokeGeometry = new THREE.BufferGeometry();
    const smokeCount = 300;
    const smokePosArray = new Float32Array(smokeCount * 3);
    for(let i=0; i<smokeCount; i++){
      smokePosArray[i*3] = (Math.random() - 0.5) * 250;
      smokePosArray[i*3+1] = -20 + (Math.random() * 100);
      smokePosArray[i*3+2] = (Math.random() - 0.5) * 80;
    }
    smokeGeometry.setAttribute('position', new THREE.BufferAttribute(smokePosArray, 3));
    const smokeMaterial = new THREE.PointsMaterial({
      size: 15,
      map: getParticleTexture(),
      transparent: true,
      opacity: 0.1,
      blending: THREE.NormalBlending,
      depthWrite: false,
      color: 0x333333
    });
    const smokeSystem = new THREE.Points(smokeGeometry, smokeMaterial);
    scene.add(smokeSystem);

    const pointLight = new THREE.PointLight(0xff6b35, 1, 300);
    pointLight.position.set(0, -20, 50);
    scene.add(pointLight);

    sceneRef.current = { scene, camera, renderer, fireSystem, smokeSystem, pointLight };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      time += 0.016;
      animationFrameId = requestAnimationFrame(animate);
      
      const firePos = fireSystem.geometry.attributes.position.array as Float32Array;
      const fireSpeed = fireSystem.geometry.attributes.aSpeed.array as Float32Array;
      
      for(let i=0; i<particleCount; i++) {
        firePos[i*3+1] += fireSpeed[i];
        if(firePos[i*3+1] > 100) {
          firePos[i*3+1] = -50;
        }
      }
      fireSystem.geometry.attributes.position.needsUpdate = true;

      const smokePos = smokeSystem.geometry.attributes.position.array as Float32Array;
      for(let i=0; i<smokeCount; i++) {
        smokePos[i*3+1] += 0.2;
        smokePos[i*3] += Math.sin(time + i) * 0.1;
        if(smokePos[i*3+1] > 150) {
          smokePos[i*3+1] = -20;
        }
      }
      smokeSystem.geometry.attributes.position.needsUpdate = true;

      // Light flicker
      pointLight.intensity = 1 + Math.random() * 0.5;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if(mountRef.current) mountRef.current.removeChild(renderer.domElement);
      renderer.dispose();
      fireMaterial.dispose();
      fireGeometry.dispose();
      smokeMaterial.dispose();
      smokeGeometry.dispose();
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current) return;
    const { fireSystem, pointLight } = sceneRef.current;
    
    if (intensify) {
      (fireSystem.material as THREE.PointsMaterial).size = 8;
      (fireSystem.material as THREE.PointsMaterial).color.setHex(0xffaa00);
      pointLight.color.setHex(0xff3300);
      pointLight.intensity = 3;
    } else {
      (fireSystem.material as THREE.PointsMaterial).size = 4;
      (fireSystem.material as THREE.PointsMaterial).color.setHex(0xff6b35);
      pointLight.color.setHex(0xff6b35);
      pointLight.intensity = 1;
    }
  }, [intensify]);

  return (
    <div 
      ref={mountRef} 
      className="fixed inset-0 z-0 pointer-events-none opacity-60"
      aria-hidden="true"
    />
  );
}
