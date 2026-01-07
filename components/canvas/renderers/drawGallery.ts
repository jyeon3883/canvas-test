import { GalleryState } from "../types";
import { productData } from "../data";

interface DrawGalleryProps {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  isMobile: boolean;
  selectedSubMenu: string;
  galleryState: GalleryState;
  imageCache: { [key: string]: HTMLImageElement };
}

// 갤러리 썸네일 그리기
export const drawGallery = ({
  ctx,
  canvas,
  isMobile,
  selectedSubMenu,
  galleryState,
  imageCache,
}: DrawGalleryProps) => {
  const products = productData[selectedSubMenu];
  if (!products) return;

  const leftAreaWidth = isMobile ? canvas.width : canvas.width * 0.5;
  const rightAreaStart = isMobile ? 0 : leftAreaWidth;
  const bottomMargin = isMobile ? 60 : 100;
  const itemSpacing = isMobile ? 90 : 120;
  const thumbnailSize = isMobile ? 55 : 60;
  const listStartX = isMobile ? 50 : rightAreaStart + 50;

  let itemsPerRow = 1;
  let rowSpacing = 0;

  if (!isMobile) {
    const availableWidth = canvas.width - rightAreaStart - 100;
    itemsPerRow = Math.max(1, Math.floor(availableWidth / itemSpacing));
    rowSpacing = 130;
  }

  products.forEach((product, index) => {
    let itemX, itemY;

    if (isMobile) {
      itemX = listStartX + index * itemSpacing + galleryState.scrollOffset;
      itemY =
        galleryState.animationProgress > 0.5
          ? canvas.height - bottomMargin
          : canvas.height - bottomMargin;

      if (itemX < -thumbnailSize * 2 || itemX > canvas.width + thumbnailSize) {
        return;
      }
    } else {
      const col = index % itemsPerRow;
      const row = Math.floor(index / itemsPerRow);
      itemX = listStartX + col * itemSpacing;
      itemY = canvas.height - bottomMargin - row * rowSpacing;

      if (itemY < 0 || itemY > canvas.height) {
        return;
      }
    }

    const img = imageCache[product.imageUrl];
    const imgX = itemX;
    const imgY = itemY - thumbnailSize / 2;
    const isSelected = galleryState.selectedProductIndex === index;
    const currentSize =
      thumbnailSize * (isSelected ? 1.2 : 1) * galleryState.animationProgress;

    // 그림자
    const shadowGradient = ctx.createRadialGradient(
      imgX,
      imgY,
      currentSize / 2,
      imgX,
      imgY,
      currentSize / 2 + 15
    );
    shadowGradient.addColorStop(0, `rgba(0, 0, 0, 0.15)`);
    shadowGradient.addColorStop(0.5, `rgba(0, 0, 0, 0.08)`);
    shadowGradient.addColorStop(1, `rgba(0, 0, 0, 0)`);

    ctx.save();
    ctx.fillStyle = shadowGradient;
    ctx.beginPath();
    ctx.arc(imgX, imgY + 3, currentSize / 2 + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 카드 배경
    const cardPadding = 8;
    const cardRadius = 12;
    const cardX = imgX - currentSize / 2 - cardPadding;
    const cardY = imgY - currentSize / 2 - cardPadding;
    const cardW = currentSize + cardPadding * 2;
    const cardH = currentSize + cardPadding * 2;

    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, 1.0)`;
    ctx.beginPath();
    ctx.moveTo(cardX + cardRadius, cardY);
    ctx.lineTo(cardX + cardW - cardRadius, cardY);
    ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + cardRadius);
    ctx.lineTo(cardX + cardW, cardY + cardH - cardRadius);
    ctx.quadraticCurveTo(
      cardX + cardW,
      cardY + cardH,
      cardX + cardW - cardRadius,
      cardY + cardH
    );
    ctx.lineTo(cardX + cardRadius, cardY + cardH);
    ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - cardRadius);
    ctx.lineTo(cardX, cardY + cardRadius);
    ctx.quadraticCurveTo(cardX, cardY, cardX + cardRadius, cardY);
    ctx.closePath();
    ctx.fill();

    if (isSelected) {
      ctx.strokeStyle = `rgba(100, 100, 100, 0.9)`; // 진한 회색으로 변경
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();

    // 이미지 로드
    if (!img) {
      const newImg = new Image();
      try {
        newImg.crossOrigin = "anonymous";
      } catch (e) {}
      newImg.onload = () => {
        imageCache[product.imageUrl] = newImg;
      };
      newImg.onerror = () => {
        console.warn(`Failed to load image: ${product.imageUrl}`);
      };
      newImg.src = product.imageUrl;
      imageCache[product.imageUrl] = newImg;
    }

    // 이미지 그리기
    const imageToDraw = imageCache[product.imageUrl];
    if (
      imageToDraw &&
      imageToDraw.complete &&
      imageToDraw.naturalWidth > 0 &&
      imageToDraw.naturalHeight > 0
    ) {
      try {
        ctx.save();
        ctx.globalAlpha = 1.0;
        ctx.beginPath();
        ctx.arc(imgX, imgY, currentSize / 2, 0, Math.PI * 2);
        ctx.save();
        ctx.clip();
        ctx.drawImage(
          imageToDraw,
          imgX - currentSize / 2,
          imgY - currentSize / 2,
          currentSize,
          currentSize
        );
        ctx.restore();
        ctx.restore();

        if (isSelected) {
          const glowGradient = ctx.createRadialGradient(
            imgX,
            imgY,
            currentSize / 2,
            imgX,
            imgY,
            currentSize / 2 + 10
          );
          glowGradient.addColorStop(0, `rgba(64, 64, 64, 0.4)`);
          glowGradient.addColorStop(1, `rgba(64, 64, 64, 0)`);

          ctx.save();
          ctx.strokeStyle = glowGradient;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(imgX, imgY, currentSize / 2 + 5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } catch (error) {
        console.error("Error drawing image:", error, product.imageUrl);
        ctx.fillStyle = `rgba(200, 200, 200, 1.0)`;
        ctx.beginPath();
        ctx.arc(imgX, imgY, currentSize / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = `rgba(200, 200, 200, 1.0)`;
      ctx.beginPath();
      ctx.arc(imgX, imgY, currentSize / 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.font = `10px Arial`;
      ctx.fillStyle = `rgba(128, 128, 128, 1.0)`;
      ctx.textAlign = "center";
      ctx.fillText("...", imgX, imgY + 3);
      ctx.restore();
    }
  });

  // 모바일 스크롤 인디케이터
  if (isMobile && products.length > 3) {
    const indicatorY =
      canvas.height - (galleryState.animationProgress > 0.5 ? 10 : 20);
    const indicatorWidth = canvas.width * 0.7;
    const indicatorX = canvas.width / 2 - indicatorWidth / 2;
    const indicatorHeight = 4;

    ctx.save();
    ctx.globalAlpha = galleryState.animationProgress * 0.3;
    ctx.fillStyle = "rgba(200, 200, 200, 0.5)";
    ctx.beginPath();
    ctx.roundRect(indicatorX, indicatorY, indicatorWidth, indicatorHeight, 2);
    ctx.fill();

    const totalWidth = products.length * itemSpacing;
    const scrollableWidth = totalWidth - canvas.width + 100;
    const scrollProgress =
      scrollableWidth > 0 ? -galleryState.scrollOffset / scrollableWidth : 0;
    const thumbWidth = Math.max(
      30,
      indicatorWidth * (canvas.width / totalWidth)
    );
    const thumbX = indicatorX + (indicatorWidth - thumbWidth) * scrollProgress;

    ctx.globalAlpha = galleryState.animationProgress * 0.6;
    ctx.fillStyle = "rgba(100, 100, 100, 0.8)";
    ctx.beginPath();
    ctx.roundRect(thumbX, indicatorY - 1, thumbWidth, indicatorHeight + 2, 2);
    ctx.fill();
    ctx.restore();
  }
};

