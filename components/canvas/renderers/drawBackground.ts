// 배경 그리기
export const drawBackground = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) => {
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    maxRadius
  );
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.5, "#e0e0e0");
  gradient.addColorStop(1, "#808080");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
};

