import { Particle } from "../Particle";

interface DrawParticlesProps {
  ctx: CanvasRenderingContext2D;
  particles: Particle[];
  isMobile: boolean;
  selectedSubMenu: string | null;
  galleryAnimationProgress: number;
}

// 파티클 및 연결선 그리기
export const drawParticles = ({
  ctx,
  particles,
  isMobile,
  selectedSubMenu,
  galleryAnimationProgress,
}: DrawParticlesProps) => {
  // 파티클 간 연결선 (입체감 강화)
  const connectionDistance = isMobile ? 110 : 150;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].projectedX - particles[j].projectedX;
      const dy = particles[i].projectedY - particles[j].projectedY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < connectionDistance) {
        const avgScale =
          (particles[i].projectedScale + particles[j].projectedScale) / 2;
        
        // 깊이에 따른 선 밝기 조정
        const depthAlpha = avgScale * 0.8 + 0.2; // 0.2 ~ 1.0
        const baseAlpha = isMobile ? 0.5 : 0.6;
        const distanceFade = 1 - distance / connectionDistance;
        
        ctx.beginPath();
        ctx.moveTo(particles[i].projectedX, particles[i].projectedY);
        ctx.lineTo(particles[j].projectedX, particles[j].projectedY);
        
        // 그라데이션으로 입체감
        const gradient = ctx.createLinearGradient(
          particles[i].projectedX,
          particles[i].projectedY,
          particles[j].projectedX,
          particles[j].projectedY
        );
        const color1Alpha = baseAlpha * distanceFade * particles[i].projectedScale;
        const color2Alpha = baseAlpha * distanceFade * particles[j].projectedScale;
        
        gradient.addColorStop(0, `rgba(64, 64, 64, ${color1Alpha})`);
        gradient.addColorStop(1, `rgba(64, 64, 64, ${color2Alpha})`);
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = isMobile ? 1.2 : 1;
        ctx.stroke();
      }
    }
  }

  // 파티클 그리기 (모바일 갤러리 모드에서는 거의 안 보이게)
  const particleAlpha =
    isMobile && selectedSubMenu && galleryAnimationProgress > 0.5 
      ? 0.03  // 거의 투명하게 (0.15 → 0.03)
      : 1;
  
  if (particleAlpha < 1) {
    ctx.save();
    ctx.globalAlpha = particleAlpha;
  }
  
  particles.forEach((particle) => {
    particle.draw(ctx);
  });
  
  if (particleAlpha < 1) {
    ctx.restore();
  }
};

