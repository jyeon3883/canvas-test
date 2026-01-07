import { productData } from "../data";

interface DrawLargeImageProps {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  isMobile: boolean;
  selectedSubMenu: string;
  selectedProductIndex: number | null;
  galleryAnimationProgress: number;
  menuAnimationProgress: number;
  getTorusCenter: () => { x: number; y: number };
  getTorusRadius: () => number;
  imageCache: { [key: string]: HTMLImageElement };
}

// 큰 이미지 그리기
export const drawLargeImage = ({
  ctx,
  canvas,
  isMobile,
  selectedSubMenu,
  selectedProductIndex,
  galleryAnimationProgress,
  menuAnimationProgress,
  getTorusCenter,
  getTorusRadius,
  imageCache,
}: DrawLargeImageProps) => {
  if (
    !selectedSubMenu ||
    !productData[selectedSubMenu] ||
    selectedProductIndex === null ||
    !productData[selectedSubMenu][selectedProductIndex] ||
    galleryAnimationProgress === 0
  ) {
    return;
  }

  const products = productData[selectedSubMenu];
  const selectedProduct = products[selectedProductIndex];

  const leftAreaWidth = isMobile ? canvas.width : canvas.width * 0.5;
  const rightAreaStart = isMobile ? 0 : leftAreaWidth;
  const rightCenterX = isMobile
    ? canvas.width / 2
    : rightAreaStart + (canvas.width - rightAreaStart) / 2;

  let topMargin;
  if (isMobile && galleryAnimationProgress > 0.5) {
    topMargin = canvas.height * 0.1;
  } else {
    const torusCenter = getTorusCenter();
    const torusRadius = getTorusRadius();
    const menuRadius =
      torusRadius * (1 + menuAnimationProgress * (isMobile ? 0.8 : 0.5));
    const menuBottomY = torusCenter.y + menuRadius + 80;
    topMargin = isMobile ? Math.max(menuBottomY, 150) : 80;
  }

  let largeImg = imageCache[selectedProduct.imageUrl];
  if (!largeImg) {
    const newImg = new Image();
    try {
      newImg.crossOrigin = "anonymous";
    } catch (e) {}
    newImg.src = selectedProduct.imageUrl;
    imageCache[selectedProduct.imageUrl] = newImg;
    largeImg = newImg;
  }

  let largeImgWidth = 400;
  let largeImgHeight = 400;

  if (
    largeImg &&
    largeImg.complete &&
    largeImg.naturalWidth > 0 &&
    largeImg.naturalHeight > 0
  ) {
    const imgAspectRatio = largeImg.naturalWidth / largeImg.naturalHeight;

    let maxWidth, maxHeight;
    if (isMobile && galleryAnimationProgress > 0.5) {
      maxWidth = canvas.width * 0.95;
      const bottomMargin = 80;
      const galleryHeight = 150;
      maxHeight = canvas.height - topMargin - bottomMargin - galleryHeight - 30;
    } else {
      maxWidth = isMobile
        ? canvas.width * 0.85
        : (canvas.width - rightAreaStart) * 0.7;

      const bottomMargin = isMobile ? 80 : 100;
      const thumbnailSize = isMobile ? 55 : 60;
      const titleSpaceForCard = isMobile ? 50 : 60;

      let galleryHeight;
      if (isMobile) {
        galleryHeight = thumbnailSize + 80;
      } else {
        const itemSpacing = 120;
        const rowSpacing = 130;
        const availableWidth = canvas.width - rightAreaStart - 100;
        const itemsPerRow = Math.max(
          1,
          Math.floor(availableWidth / itemSpacing)
        );
        const totalItems = productData[selectedSubMenu]?.length || 0;
        const numRows = Math.ceil(totalItems / itemsPerRow);
        galleryHeight = numRows * rowSpacing + 30;
      }

      const availableHeight =
        canvas.height -
        topMargin -
        bottomMargin -
        galleryHeight -
        titleSpaceForCard -
        20;
      maxHeight = isMobile
        ? Math.min(availableHeight, 400)
        : Math.max(200, availableHeight);
    }

    if (imgAspectRatio > 1) {
      largeImgWidth = Math.min(maxWidth, 500);
      largeImgHeight = largeImgWidth / imgAspectRatio;
      if (largeImgHeight > maxHeight) {
        largeImgHeight = maxHeight;
        largeImgWidth = largeImgHeight * imgAspectRatio;
      }
    } else {
      largeImgHeight = Math.min(maxHeight, 500);
      largeImgWidth = largeImgHeight * imgAspectRatio;
      if (largeImgWidth > maxWidth) {
        largeImgWidth = maxWidth;
        largeImgHeight = largeImgWidth / imgAspectRatio;
      }
    }

    largeImgWidth *= galleryAnimationProgress;
    largeImgHeight *= galleryAnimationProgress;
  } else {
    const defaultSize = Math.min(
      400,
      isMobile ? canvas.width * 0.8 : (canvas.width - rightAreaStart) * 0.7
    );
    largeImgWidth = defaultSize * galleryAnimationProgress;
    largeImgHeight = defaultSize * galleryAnimationProgress;
  }

  const largeImgX = rightCenterX - largeImgWidth / 2;
  const largeImgY = topMargin;

  ctx.save();
  if (!isMobile) {
    ctx.beginPath();
    ctx.rect(rightAreaStart, 0, canvas.width - rightAreaStart, canvas.height);
    ctx.clip();
  }

  const cardPadding =
    isMobile && galleryAnimationProgress > 0.5 ? 10 : isMobile ? 15 : 30;
  const cardRadius = 15;
  const titleHeight = isMobile ? 50 : 60;
  const cardX = largeImgX - cardPadding;
  const cardY = largeImgY - cardPadding;
  const cardWidth = largeImgWidth + cardPadding * 2;
  const cardHeight = largeImgHeight + cardPadding * 2 + titleHeight;

  // 그림자
  ctx.save();
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  ctx.beginPath();
  const shadowX = cardX + 5;
  const shadowY = cardY + 5;
  ctx.moveTo(shadowX + cardRadius, shadowY);
  ctx.lineTo(shadowX + cardWidth - cardRadius, shadowY);
  ctx.quadraticCurveTo(
    shadowX + cardWidth,
    shadowY,
    shadowX + cardWidth,
    shadowY + cardRadius
  );
  ctx.lineTo(shadowX + cardWidth, shadowY + cardHeight - cardRadius);
  ctx.quadraticCurveTo(
    shadowX + cardWidth,
    shadowY + cardHeight,
    shadowX + cardWidth - cardRadius,
    shadowY + cardHeight
  );
  ctx.lineTo(shadowX + cardRadius, shadowY + cardHeight);
  ctx.quadraticCurveTo(
    shadowX,
    shadowY + cardHeight,
    shadowX,
    shadowY + cardHeight - cardRadius
  );
  ctx.lineTo(shadowX, shadowY + cardRadius);
  ctx.quadraticCurveTo(shadowX, shadowY, shadowX + cardRadius, shadowY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 카드 배경
  ctx.save();
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = "rgba(255, 255, 255, 1.0)";
  ctx.beginPath();
  ctx.moveTo(cardX + cardRadius, cardY);
  ctx.lineTo(cardX + cardWidth - cardRadius, cardY);
  ctx.quadraticCurveTo(
    cardX + cardWidth,
    cardY,
    cardX + cardWidth,
    cardY + cardRadius
  );
  ctx.lineTo(cardX + cardWidth, cardY + cardHeight - cardRadius);
  ctx.quadraticCurveTo(
    cardX + cardWidth,
    cardY + cardHeight,
    cardX + cardWidth - cardRadius,
    cardY + cardHeight
  );
  ctx.lineTo(cardX + cardRadius, cardY + cardHeight);
  ctx.quadraticCurveTo(
    cardX,
    cardY + cardHeight,
    cardX,
    cardY + cardHeight - cardRadius
  );
  ctx.lineTo(cardX, cardY + cardRadius);
  ctx.quadraticCurveTo(cardX, cardY, cardX + cardRadius, cardY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(200, 200, 200, 1.0)`;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // 이미지 그리기
  if (
    largeImg &&
    largeImg.complete &&
    largeImg.naturalWidth > 0 &&
    largeImg.naturalHeight > 0
  ) {
    try {
      ctx.save();
      ctx.globalAlpha = 1.0;
      ctx.drawImage(largeImg, largeImgX, largeImgY, largeImgWidth, largeImgHeight);
      ctx.restore();
    } catch (error) {
      console.error("Error drawing large image:", error);
      ctx.save();
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = `rgba(200, 200, 200, 1.0)`;
      ctx.fillRect(largeImgX, largeImgY, largeImgWidth, largeImgHeight);
      ctx.font = `20px Arial`;
      ctx.fillStyle = `rgba(128, 128, 128, 1.0)`;
      ctx.textAlign = "center";
      ctx.fillText("Loading...", rightCenterX, largeImgY + largeImgHeight / 2);
      ctx.restore();
    }
  } else {
    ctx.save();
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = `rgba(200, 200, 200, 1.0)`;
    ctx.fillRect(largeImgX, largeImgY, largeImgWidth, largeImgHeight);
    ctx.font = `20px Arial`;
    ctx.fillStyle = `rgba(128, 128, 128, 1.0)`;
    ctx.textAlign = "center";
    ctx.fillText("Loading...", rightCenterX, largeImgY + largeImgHeight / 2);
    ctx.restore();
  }

  // 제품명
  ctx.save();
  const titleY = largeImgY + largeImgHeight + cardPadding + 15;
  ctx.font = `bold ${
    isMobile ? 18 : 22
  }px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
  ctx.fillStyle = `rgba(32, 32, 32, 1.0)`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
  ctx.shadowBlur = 3;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;
  ctx.fillText(selectedProduct.name, rightCenterX, titleY);
  ctx.restore();

  ctx.restore();

  // 모바일 닫기 버튼
  if (isMobile && galleryAnimationProgress > 0.5) {
    const closeButtonSize = 35;
    const closeButtonX = canvas.width - closeButtonSize - 15;
    const closeButtonY = 15;

    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.beginPath();
    ctx.arc(
      closeButtonX + closeButtonSize / 2,
      closeButtonY + closeButtonSize / 2,
      closeButtonSize / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";

    const crossSize = 12;
    const centerX = closeButtonX + closeButtonSize / 2;
    const centerY = closeButtonY + closeButtonSize / 2;

    ctx.beginPath();
    ctx.moveTo(centerX - crossSize / 2, centerY - crossSize / 2);
    ctx.lineTo(centerX + crossSize / 2, centerY + crossSize / 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX + crossSize / 2, centerY - crossSize / 2);
    ctx.lineTo(centerX - crossSize / 2, centerY + crossSize / 2);
    ctx.stroke();

    ctx.restore();
  }
};

