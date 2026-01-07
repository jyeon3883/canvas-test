// 3D 변환 및 유틸리티 함수

// 3D 투영 함수
export const project3D = (
  x: number,
  y: number,
  z: number,
  centerX: number,
  centerY: number,
  distance: number = 1000
) => {
  const scale = distance / (distance + z);
  return {
    x: centerX + x * scale,
    y: centerY + y * scale,
    scale: scale,
  };
};

// 3D 회전 함수 (Y축 회전)
export const rotateY = (x: number, z: number, angle: number) => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: x * cos - z * sin,
    z: x * sin + z * cos,
  };
};

// 3D 회전 함수 (X축 회전)
export const rotateX = (y: number, z: number, angle: number) => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    y: y * cos - z * sin,
    z: y * sin + z * cos,
  };
};

// 모바일 감지 (SSR 안전)
export const isMobileDevice = () => {
  // 서버 사이드에서는 false 반환
  if (typeof window === "undefined") {
    return false;
  }
  
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    ) || window.innerWidth < 768
  );
};

// 이미지에서 파티클 위치 추출
export const extractParticlePositionsFromImage = async (
  imgUrl: string
): Promise<Array<{ x: number; y: number }>> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const tempCanvas = document.createElement("canvas");
      const tempCtx = tempCanvas.getContext("2d");
      if (!tempCtx) {
        resolve([]);
        return;
      }

      const maxSize = 400;
      const scale = Math.min(maxSize / img.width, maxSize / img.height);
      tempCanvas.width = img.width * scale;
      tempCanvas.height = img.height * scale;
      tempCtx.drawImage(img, 0, 0, tempCanvas.width, tempCanvas.height);

      const imageData = tempCtx.getImageData(
        0,
        0,
        tempCanvas.width,
        tempCanvas.height
      );
      const data = imageData.data;
      const positions: Array<{ x: number; y: number }> = [];

      const sampleRate = 2;
      for (let y = 0; y < tempCanvas.height; y += sampleRate) {
        for (let x = 0; x < tempCanvas.width; x += sampleRate) {
          const index = (y * tempCanvas.width + x) * 4;
          const r = data[index];
          const g = data[index + 1];
          const b = data[index + 2];
          const alpha = data[index + 3];

          const brightness = (r + g + b) / 3;

          if (alpha > 128 && brightness < 200) {
            positions.push({
              x: (x - tempCanvas.width / 2) * 0.8,
              y: (y - tempCanvas.height / 2) * 0.8,
            });
          }
        }
      }

      resolve(positions);
    };
    img.onerror = () => resolve([]);
    img.src = imgUrl;
  });
};

