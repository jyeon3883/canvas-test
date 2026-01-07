import { useRef } from "react";
import { Particle } from "../Particle";
import { extractParticlePositionsFromImage, isMobileDevice } from "../utils";

// 파티클 관리 훅
export const useParticles = () => {
  const particlesRef = useRef<Particle[]>([]);
  const rotationRef = useRef({ x: 0, y: 0 });

  const initializeParticles = async (
    canvasWidth: number,
    canvasHeight: number,
    imageUrl?: string
  ) => {
    particlesRef.current = [];

    // 파티클 개수 계산 (클라이언트에서만)
    const isMobile = isMobileDevice();
    const particleCount = isMobile ? 45 : 100;

    if (imageUrl) {
      const positions = await extractParticlePositionsFromImage(imageUrl);
      if (positions.length > 0) {
        const positionsToUse = positions.slice(0, particleCount);
        positionsToUse.forEach((pos, index) => {
          const particle = new Particle(
            canvasWidth,
            canvasHeight,
            index,
            positionsToUse.length
          );
          particle.setImagePosition(
            pos.x,
            pos.y,
            (Math.random() - 0.5) * 50
          );
          particlesRef.current.push(particle);
        });
        return;
      }
    }

    // 기본 토러스 형태
    for (let i = 0; i < particleCount; i++) {
      particlesRef.current.push(
        new Particle(canvasWidth, canvasHeight, i, particleCount)
      );
    }
  };

  const updateParticles = (
    canvasWidth: number,
    canvasHeight: number,
    offsetX: number,
    offsetY: number
  ) => {
    particlesRef.current.forEach((particle) => {
      particle.update(
        canvasWidth,
        canvasHeight,
        rotationRef.current.x,
        rotationRef.current.y,
        offsetX,
        offsetY
      );
    });
  };

  const sortParticlesByDepth = () => {
    particlesRef.current.sort((a, b) => a.z3d - b.z3d);
  };

  return {
    particlesRef,
    rotationRef,
    initializeParticles,
    updateParticles,
    sortParticlesByDepth,
  };
};

