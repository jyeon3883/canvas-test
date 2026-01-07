import { Particle } from "../Particle";
import { MenuState } from "../types";
import { mainMenuItems, subMenuItems } from "../data";

interface DrawMenuProps {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  isMobile: boolean;
  menuState: MenuState;
  particles: Particle[];
  getTorusCenter: () => { x: number; y: number };
  getTorusRadius: () => number;
}

// 메뉴 그리기
export const drawMenu = ({
  ctx,
  canvas,
  isMobile,
  menuState,
  particles,
  getTorusCenter,
  getTorusRadius,
}: DrawMenuProps) => {
  const menuAlpha =
    isMobile && menuState.selectedSubMenu && menuState.animationProgress > 0.5
      ? 0.15
      : 1;

  const center = getTorusCenter();
  const majorRadius = getTorusRadius();
  const menuDistanceMultiplier = isMobile ? 0.8 : 0.5;
  const menuRadius =
    majorRadius * (1 + menuState.animationProgress * menuDistanceMultiplier);

  if (menuAlpha < 1) {
    ctx.save();
    ctx.globalAlpha = menuAlpha;
  }

  // 1단계 메뉴 그리기
  mainMenuItems.forEach((item, index) => {
    const angle = (index / mainMenuItems.length) * Math.PI * 2;
    const menuX = center.x + menuRadius * Math.cos(angle);
    const menuY = center.y + menuRadius * Math.sin(angle);

    const isSelected = menuState.selectedGroup === item;
    const highlightSize = isSelected ? 1.3 : 1;
    const baseItemSize = isMobile ? 10 : 8;
    const itemSize = baseItemSize * menuState.animationProgress * highlightSize;

    ctx.beginPath();
    ctx.arc(menuX, menuY, itemSize, 0, Math.PI * 2);
    ctx.fillStyle = isSelected
      ? `rgba(100, 100, 100, ${0.9 * menuState.animationProgress})`
      : `rgba(64, 64, 64, ${0.8 * menuState.animationProgress})`;
    ctx.fill();

    if (menuState.animationProgress > 0.5) {
      ctx.save();
      const fontSize = isMobile ? 14 : 14;
      ctx.font = `bold ${fontSize * menuState.animationProgress}px Arial`;
      ctx.fillStyle = `rgba(64, 64, 64, ${menuState.animationProgress})`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const textY = menuY + itemSize + 20;
      ctx.fillText(item, menuX, textY);
      ctx.restore();
    }

    // 가까운 파티클과 연결
    let closestParticle: Particle | null = null;
    let closestDistance = Infinity;

    for (const particle of particles) {
      const dx = menuX - particle.projectedX;
      const dy = menuY - particle.projectedY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < closestDistance && distance < 200) {
        closestDistance = distance;
        closestParticle = particle;
      }
    }

    if (closestParticle !== null) {
      const alpha =
        Math.max(0, 1 - closestDistance / 200) * menuState.animationProgress;
      ctx.beginPath();
      ctx.moveTo(menuX, menuY);
      ctx.lineTo(closestParticle.projectedX, closestParticle.projectedY);
      ctx.strokeStyle = `rgba(64, 64, 64, ${0.4 * alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  });

  // 2단계 메뉴 그리기 (부채꼴 + 웨이브 스타일)
  if (menuState.selectedGroup && subMenuItems[menuState.selectedGroup]) {
    const subItems = subMenuItems[menuState.selectedGroup];
    const mainIndex = mainMenuItems.indexOf(menuState.selectedGroup);
    const mainAngle = (mainIndex / mainMenuItems.length) * Math.PI * 2;
    const mainMenuX = center.x + menuRadius * Math.cos(mainAngle);
    const mainMenuY = center.y + menuRadius * Math.sin(mainAngle);

    // 부채꼴 기본 설정
    const fanSpreadAngle = isMobile ? Math.PI * 0.7 : Math.PI * 0.6; // 부채 펼침 각도 (약 108도 ~ 126도)
    const baseFanRadius = isMobile ? 110 : 95;
    const time = Date.now() * 0.001; // 시간 기반 애니메이션

    subItems.forEach((subItem, subIndex) => {
      // 순차적 애니메이션
      const staggerDelay = 0.1;
      const individualProgress = Math.max(
        0,
        Math.min(
          1,
          (menuState.subMenuAnimationProgress - subIndex * staggerDelay) /
            (1 - staggerDelay * (subItems.length - 1))
        )
      );

      // 부드러운 이징
      const easeProgress =
        individualProgress * individualProgress * (3 - 2 * individualProgress);

      if (easeProgress <= 0) return;

      // 부채꼴 각도 계산 (중앙을 기준으로 좌우 대칭 펼침)
      const normalizedIndex = (subIndex / Math.max(1, subItems.length - 1)) - 0.5; // -0.5 ~ 0.5
      const fanAngle = mainAngle + normalizedIndex * fanSpreadAngle;

      // 웨이브 효과 1: 반지름 변화 (호흡하는 느낌)
      const waveOffset1 = Math.sin(time * 1.2 + subIndex * 0.8) * 8;
      
      // 웨이브 효과 2: 각도 흔들림 (부채가 미세하게 흔들림)
      const waveOffset2 = Math.sin(time * 0.9 + subIndex * 1.1) * 0.05;
      
      // 최종 각도 (웨이브 적용)
      const finalAngle = fanAngle + waveOffset2 * easeProgress;

      // 거리 변화: 바깥쪽으로 갈수록 더 멀리 (부채 효과 강조)
      const distanceMultiplier = 1 + Math.abs(normalizedIndex) * 0.3;
      const currentRadius = (baseFanRadius * distanceMultiplier + waveOffset1) * easeProgress;

      // 부채꼴 위치 계산
      const subMenuX = mainMenuX + currentRadius * Math.cos(finalAngle);
      const subMenuY = mainMenuY + currentRadius * Math.sin(finalAngle);

      const isSubSelected = menuState.selectedSubMenu === subItem;

      // 웨이브 효과 3: 크기 변화 (펄스)
      const pulseScale = 1 + Math.sin(time * 2 + subIndex * 0.5) * 0.12;
      const baseSubItemSize = isMobile ? 8 : 6;
      const subItemSize = baseSubItemSize * easeProgress * (isSubSelected ? 1.4 : pulseScale);

      // 웨이브 효과 4: 투명도 변화 (반짝임)
      const alphaWave = 0.75 + Math.sin(time * 1.5 + subIndex * 0.6) * 0.2;

      // 부채꼴 가이드 라인 표시 (희미하게)
      if (easeProgress > 0.3 && subIndex === 0) {
        ctx.save();
        ctx.globalAlpha = 0.08 * easeProgress;
        ctx.strokeStyle = `rgba(120, 120, 120, 0.4)`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        
        // 부채꼴 테두리 호 그리기
        const maxFanRadius = baseFanRadius * 1.3 * easeProgress;
        ctx.beginPath();
        ctx.arc(
          mainMenuX, 
          mainMenuY, 
          maxFanRadius, 
          mainAngle - fanSpreadAngle / 2, 
          mainAngle + fanSpreadAngle / 2
        );
        ctx.stroke();
        
        // 부채 살 그리기
        ctx.beginPath();
        ctx.moveTo(mainMenuX, mainMenuY);
        ctx.lineTo(
          mainMenuX + maxFanRadius * Math.cos(mainAngle - fanSpreadAngle / 2),
          mainMenuY + maxFanRadius * Math.sin(mainAngle - fanSpreadAngle / 2)
        );
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(mainMenuX, mainMenuY);
        ctx.lineTo(
          mainMenuX + maxFanRadius * Math.cos(mainAngle + fanSpreadAngle / 2),
          mainMenuY + maxFanRadius * Math.sin(mainAngle + fanSpreadAngle / 2)
        );
        ctx.stroke();
        
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 메뉴 아이템 원 그리기
      ctx.save();
      
      // 글로우 효과 (선택된 항목)
      if (isSubSelected) {
        const glowGradient = ctx.createRadialGradient(
          subMenuX,
          subMenuY,
          subItemSize * 0.5,
          subMenuX,
          subMenuY,
          subItemSize * 2
        );
        glowGradient.addColorStop(0, `rgba(100, 100, 100, ${0.3 * easeProgress})`);
        glowGradient.addColorStop(1, `rgba(100, 100, 100, 0)`);
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(subMenuX, subMenuY, subItemSize * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(subMenuX, subMenuY, subItemSize, 0, Math.PI * 2);
      ctx.fillStyle = isSubSelected
        ? `rgba(100, 100, 100, ${0.9 * easeProgress})`
        : `rgba(80, 80, 80, ${alphaWave * easeProgress})`;
      ctx.fill();

      // 테두리 (선택된 경우)
      if (isSubSelected) {
        ctx.strokeStyle = `rgba(120, 120, 120, ${0.8 * easeProgress})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // 텍스트 그리기
      if (easeProgress > 0.4) {
        ctx.save();
        const subFontSize = isMobile ? 12 : 13;
        const textProgress = Math.min(1, (easeProgress - 0.4) / 0.6);
        ctx.font = `${isMobile ? "bold " : ""}${subFontSize * easeProgress}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
        ctx.fillStyle = `rgba(64, 64, 64, ${textProgress})`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        // 텍스트 위치 (메뉴 바깥쪽, 방사형)
        const textDistance = subItemSize + 20;
        const textX = subMenuX + textDistance * Math.cos(finalAngle);
        const textY = subMenuY + textDistance * Math.sin(finalAngle);
        
        // 텍스트 그림자
        ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
        
        ctx.fillText(subItem, textX, textY);
        ctx.restore();
      }

      // 연결선 (부드러운 곡선)
      if (easeProgress > 0.2) {
        ctx.save();
        
        // 베지어 곡선으로 우아한 연결
        const controlDistance = currentRadius * 0.6;
        const controlAngle = (mainAngle + finalAngle) / 2;
        const controlX = mainMenuX + controlDistance * Math.cos(controlAngle);
        const controlY = mainMenuY + controlDistance * Math.sin(controlAngle);

        ctx.beginPath();
        ctx.moveTo(mainMenuX, mainMenuY);
        ctx.quadraticCurveTo(controlX, controlY, subMenuX, subMenuY);

        // 우아한 그라데이션 연결선
        const gradient = ctx.createLinearGradient(
          mainMenuX,
          mainMenuY,
          subMenuX,
          subMenuY
        );
        gradient.addColorStop(0, `rgba(110, 110, 110, ${0.5 * easeProgress})`);
        gradient.addColorStop(0.5, `rgba(130, 130, 130, ${0.35 * easeProgress})`);
        gradient.addColorStop(1, `rgba(150, 150, 150, ${0.2 * easeProgress})`);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = (isSubSelected ? 2 : 1.5) * easeProgress;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();
      }

      // 파티클 연결 (선택된 항목만)
      if (easeProgress > 0.6 && isSubSelected) {
        let closestParticle: Particle | null = null;
        let closestDistance = Infinity;

        for (const particle of particles) {
          const dx = subMenuX - particle.projectedX;
          const dy = subMenuY - particle.projectedY;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < closestDistance && distance < 120) {
            closestDistance = distance;
            closestParticle = particle;
          }
        }

        if (closestParticle !== null) {
          const particleProgress = Math.min(1, (easeProgress - 0.6) / 0.4);
          const alpha = Math.max(0, 1 - closestDistance / 120) * particleProgress;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(subMenuX, subMenuY);
          ctx.lineTo(closestParticle.projectedX, closestParticle.projectedY);
          ctx.strokeStyle = `rgba(100, 100, 100, ${0.3 * alpha})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 4]);
          ctx.stroke();
          ctx.restore();
        }
      }
    });
  }

  if (menuAlpha < 1) {
    ctx.restore();
  }
};

