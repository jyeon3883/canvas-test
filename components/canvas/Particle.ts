import { project3D, rotateX, rotateY, isMobileDevice } from "./utils";

// 파티클 클래스
export class Particle {
  x3d: number;
  y3d: number;
  z3d: number;
  majorRadius: number;
  minorRadius: number;
  initialU: number;
  initialV: number;
  initialX: number;
  initialY: number;
  initialZ: number;
  isImageBased: boolean;
  angle: number;
  orbitRadius: number;
  angularVelocity: number;
  radius: number;
  color: string;
  centerX: number;
  centerY: number;
  projectedX: number;
  projectedY: number;
  projectedScale: number;

  constructor(
    canvasWidth: number,
    canvasHeight: number,
    index: number,
    totalParticles: number
  ) {
    this.centerX = canvasWidth / 2;
    this.centerY = canvasHeight / 2;

    const isMobile = isMobileDevice();
    const maxRadius =
      Math.min(canvasWidth, canvasHeight) / 2 - (isMobile ? 80 : 50);
    this.majorRadius = maxRadius * (isMobile ? 0.55 : 0.5); // 모바일 토러스 크기 증가
    this.minorRadius = maxRadius * (isMobile ? 0.15 : 0.1);
    this.orbitRadius = this.majorRadius;

    const uSegments = Math.ceil(Math.sqrt(totalParticles) * 2);
    const vSegments = Math.ceil(totalParticles / uSegments);
    const uIndex = index % uSegments;
    const vIndex = Math.floor(index / uSegments);

    this.initialU = (uIndex / uSegments) * Math.PI * 2;
    this.initialV = (vIndex / vSegments) * Math.PI * 2;

    this.angle = 0;
    this.angularVelocity = (Math.random() - 0.5) * 0.002;

    this.isImageBased = false;
    this.initialX = 0;
    this.initialY = 0;
    this.initialZ = 0;

    const rv = this.majorRadius + this.minorRadius * Math.cos(this.initialV);
    this.x3d = rv * Math.cos(this.initialU);
    this.y3d = rv * Math.sin(this.initialU);
    this.z3d = this.minorRadius * Math.sin(this.initialV);

    const baseRadius = isMobile ? 2 : 1; // 모바일 파티클 크기 감소
    const randomRange = isMobile ? 1.5 : 3;
    this.radius = Math.random() * randomRange + baseRadius;

    // 차분한 진한 회색 계열 (입체감을 위한 명암 차이)
    const grayValue = Math.random() * 45 + 50; // 50~95 (어두운 회색)
    this.color = `rgba(${grayValue}, ${grayValue}, ${grayValue}, 0.8)`;

    this.projectedX = 0;
    this.projectedY = 0;
    this.projectedScale = 1;
  }

  setImagePosition(x: number, y: number, z: number) {
    this.isImageBased = true;
    this.initialX = x;
    this.initialY = y;
    this.initialZ = z;
    this.x3d = x;
    this.y3d = y;
    this.z3d = z;
  }

  update(
    canvasWidth: number,
    canvasHeight: number,
    rotX: number,
    rotY: number,
    offsetX: number = 0,
    offsetY: number = 0
  ) {
    this.centerX = canvasWidth / 2 + offsetX;
    this.centerY = canvasHeight / 2 + offsetY;

    if (this.isImageBased) {
      this.x3d = this.initialX;
      this.y3d = this.initialY;
      this.z3d = this.initialZ;
    } else {
      this.angle += this.angularVelocity;
      const currentU = this.initialU + this.angle;
      const rv = this.majorRadius + this.minorRadius * Math.cos(this.initialV);
      this.x3d = rv * Math.cos(currentU);
      this.y3d = rv * Math.sin(currentU);
      this.z3d = this.minorRadius * Math.sin(this.initialV);
    }

    let rotatedY = rotateY(this.x3d, this.z3d, rotY);
    this.x3d = rotatedY.x;
    this.z3d = rotatedY.z;

    let rotatedX = rotateX(this.y3d, this.z3d, rotX);
    this.y3d = rotatedX.y;
    this.z3d = rotatedX.z;

    const projected = project3D(
      this.x3d,
      this.y3d,
      this.z3d,
      this.centerX,
      this.centerY
    );
    this.projectedX = projected.x;
    this.projectedY = projected.y;
    this.projectedScale = projected.scale;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const size = this.radius * this.projectedScale;
    const alpha = Math.max(0.3, Math.min(0.9, this.projectedScale));
    
    // 깊이에 따른 회색 밝기 조정 (입체감 강화)
    const depthFactor = (this.projectedScale - 0.5) * 0.3 + 0.85; // 0.7 ~ 1.0
    const baseColor = this.color.match(/\d+/g)?.map(Number) || [70, 70, 70];
    const baseGray = baseColor[0]; // 회색이므로 R, G, B 모두 동일
    
    // 깊이에 따른 회색 톤 계산 (모두 동일한 값 사용)
    const adjustedGray = Math.floor(baseGray * depthFactor);
    
    // 차분한 회색 그라데이션으로 입체감 추가
    const gradient = ctx.createRadialGradient(
      this.projectedX - size * 0.3,
      this.projectedY - size * 0.3,
      0,
      this.projectedX,
      this.projectedY,
      size
    );
    
    // 하이라이트: 기존 색상보다 살짝만 밝게
    const highlightGray = Math.min(100, adjustedGray + 15);
    const shadowGray = Math.max(30, adjustedGray - 15);
    
    // 순수 회색만 사용 (R = G = B)
    gradient.addColorStop(0, `rgba(${highlightGray}, ${highlightGray}, ${highlightGray}, ${alpha})`);
    gradient.addColorStop(0.7, `rgba(${adjustedGray}, ${adjustedGray}, ${adjustedGray}, ${alpha})`);
    gradient.addColorStop(1, `rgba(${shadowGray}, ${shadowGray}, ${shadowGray}, ${alpha * 0.8})`);

    ctx.beginPath();
    ctx.arc(this.projectedX, this.projectedY, size, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // 미세한 하이라이트 (앞쪽 파티클만, 매우 은은하게)
    if (this.projectedScale > 0.75) {
      ctx.beginPath();
      ctx.arc(
        this.projectedX - size * 0.35,
        this.projectedY - size * 0.35,
        size * 0.2,
        0,
        Math.PI * 2
      );
      // 순수 회색 하이라이트
      ctx.fillStyle = `rgba(180, 180, 180, ${alpha * 0.15})`;
      ctx.fill();
    }
  }
}

