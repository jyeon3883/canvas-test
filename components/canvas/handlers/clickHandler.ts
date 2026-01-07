import { mainMenuItems, subMenuItems, productData } from "../data";

interface ClickHandlerProps {
  x: number;
  y: number;
  canvas: HTMLCanvasElement;
  isMobile: boolean;
  menuSystem: any;
  gallerySystem: any;
  imageSystem: any;
  getTorusCenter: () => { x: number; y: number };
  getTorusRadius: () => number;
  isClickOnTorus: (x: number, y: number) => boolean;
  isInGalleryArea: (x: number, y: number) => boolean;
}

// 메뉴 아이템 클릭 감지
const isClickOnMenuItem = (
  x: number,
  y: number,
  menuX: number,
  menuY: number,
  radius: number,
  isMobile: boolean
) => {
  const distance = Math.sqrt(Math.pow(x - menuX, 2) + Math.pow(y - menuY, 2));
  const touchBuffer = isMobile ? 20 : 10;
  return distance < radius + touchBuffer;
};

// 닫기 버튼 클릭 감지
const isClickOnCloseButton = (
  x: number,
  y: number,
  canvas: HTMLCanvasElement,
  isMobile: boolean,
  selectedSubMenu: string | null,
  galleryAnimationProgress: number
) => {
  if (!isMobile || !selectedSubMenu || galleryAnimationProgress < 0.5) {
    return false;
  }

  const closeButtonSize = 35;
  const closeButtonX = canvas.width - closeButtonSize - 15;
  const closeButtonY = 15;
  const centerX = closeButtonX + closeButtonSize / 2;
  const centerY = closeButtonY + closeButtonSize / 2;

  const distance = Math.sqrt(
    Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2)
  );

  return distance < closeButtonSize / 2 + 10;
};

// 클릭 핸들러
export const handleCanvasClick = ({
  x,
  y,
  canvas,
  isMobile,
  menuSystem,
  gallerySystem,
  imageSystem,
  getTorusCenter,
  getTorusRadius,
  isClickOnTorus,
  isInGalleryArea,
}: ClickHandlerProps) => {
  // 닫기 버튼 클릭
  if (
    isClickOnCloseButton(
      x,
      y,
      canvas,
      isMobile,
      menuSystem.menuState.selectedSubMenu,
      gallerySystem.galleryState.animationProgress
    )
  ) {
    menuSystem.selectSubMenu(null);
    gallerySystem.resetGallery();
    return;
  }

  // 메뉴가 닫혀있으면 토러스 클릭으로 열기
  if (!menuSystem.menuState.isOpen) {
    if (isClickOnTorus(x, y)) {
      menuSystem.openMenu();
    }
    return;
  }

  const center = getTorusCenter();
  const majorRadius = getTorusRadius();
  const menuRadius =
    majorRadius *
    (1 + menuSystem.menuState.animationProgress * (isMobile ? 0.8 : 0.5));

  let clicked = false;

  // 1단계 메뉴 클릭
  mainMenuItems.forEach((item, index) => {
    const angle = (index / mainMenuItems.length) * Math.PI * 2;
    const menuX = center.x + menuRadius * Math.cos(angle);
    const menuY = center.y + menuRadius * Math.sin(angle);
    const baseItemSize = isMobile ? 10 : 8;

    if (
      isClickOnMenuItem(
        x,
        y,
        menuX,
        menuY,
        baseItemSize * menuSystem.menuState.animationProgress,
        isMobile
      )
    ) {
      if (item === "HOME") {
        menuSystem.closeMenu();
        gallerySystem.resetGallery();
      } else if (subMenuItems[item]) {
        if (menuSystem.menuState.selectedGroup === item) {
          menuSystem.selectMenuGroup(null);
        } else {
          menuSystem.selectMenuGroup(item);
        }
      }
      clicked = true;
    }
  });

  // 2단계 메뉴 클릭 (부채꼴 스타일에 맞게 수정)
  if (
    menuSystem.menuState.selectedGroup &&
    subMenuItems[menuSystem.menuState.selectedGroup]
  ) {
    const subItems = subMenuItems[menuSystem.menuState.selectedGroup];
    const mainIndex = mainMenuItems.indexOf(menuSystem.menuState.selectedGroup);
    const mainAngle = (mainIndex / mainMenuItems.length) * Math.PI * 2;
    const mainMenuX = center.x + menuRadius * Math.cos(mainAngle);
    const mainMenuY = center.y + menuRadius * Math.sin(mainAngle);

    // 부채꼴 설정 (drawMenu.ts와 동일)
    const fanSpreadAngle = isMobile ? Math.PI * 0.7 : Math.PI * 0.6;
    const baseFanRadius = isMobile ? 110 : 95;

    subItems.forEach((subItem, subIndex) => {
      // 부채꼴 각도 계산
      const normalizedIndex = (subIndex / Math.max(1, subItems.length - 1)) - 0.5;
      const fanAngle = mainAngle + normalizedIndex * fanSpreadAngle;

      // 거리 변화
      const distanceMultiplier = 1 + Math.abs(normalizedIndex) * 0.3;
      const currentRadius = baseFanRadius * distanceMultiplier;

      // 부채꼴 위치 계산
      const subMenuX = mainMenuX + currentRadius * Math.cos(fanAngle);
      const subMenuY = mainMenuY + currentRadius * Math.sin(fanAngle);

      const baseSubItemSize = isMobile ? 8 : 6;
      const clickRadius = baseSubItemSize * menuSystem.menuState.subMenuAnimationProgress * 1.5; // 클릭 영역 넓게
      
      if (
        isClickOnMenuItem(
          x,
          y,
          subMenuX,
          subMenuY,
          clickRadius,
          isMobile
        )
      ) {
        if (menuSystem.menuState.selectedSubMenu === subItem) {
          menuSystem.selectSubMenu(null);
          gallerySystem.resetGallery();
        } else {
          menuSystem.selectSubMenu(subItem);
          gallerySystem.selectProduct(0);
          gallerySystem.setScrollOffset(0);

          // 이미지 미리 로드
          if (productData[subItem]) {
            imageSystem.preloadImages(
              productData[subItem].map((p) => p.imageUrl)
            );
          }
        }
        clicked = true;
      }
    });
  }

  // 제품 목록 클릭
  if (
    menuSystem.menuState.selectedSubMenu &&
    productData[menuSystem.menuState.selectedSubMenu] &&
    gallerySystem.galleryState.animationProgress > 0.5
  ) {
    const products = productData[menuSystem.menuState.selectedSubMenu];
    const bottomMargin = isMobile ? 80 : 100;
    const itemSpacing = isMobile ? 100 : 120;
    const thumbnailSize = isMobile ? 60 : 60;
    const listY = canvas.height - bottomMargin;
    const listStartX = isMobile ? 50 : canvas.width * 0.5 + 50;

    products.forEach((product, index) => {
      let itemX, itemY, imgX, imgY;

      if (isMobile) {
        itemX = listStartX + index * itemSpacing + gallerySystem.galleryState.scrollOffset;
        itemY = listY;
        imgX = itemX;
        imgY = itemY - thumbnailSize / 2;

        if (imgX < -thumbnailSize || imgX > canvas.width + thumbnailSize) {
          return;
        }
      } else {
        const rightAreaStart = canvas.width * 0.5;
        const availableWidth = canvas.width - rightAreaStart - 100;
        const itemsPerRow = Math.max(1, Math.floor(availableWidth / itemSpacing));
        const rowSpacing = 130;

        const col = index % itemsPerRow;
        const row = Math.floor(index / itemsPerRow);

        itemX = listStartX + col * itemSpacing;
        itemY = listY - row * rowSpacing;
        imgX = itemX;
        imgY = itemY - thumbnailSize / 2;

        if (itemY < 0 || itemY > canvas.height) {
          return;
        }
      }

      const isSelected = gallerySystem.galleryState.selectedProductIndex === index;
      const currentSize =
        thumbnailSize * (isSelected ? 1.4 : 1) * gallerySystem.galleryState.animationProgress;

      const imgDistance = Math.sqrt(
        Math.pow(x - imgX, 2) + Math.pow(y - imgY, 2)
      );

      const titleY = itemY + thumbnailSize / 2 + 20;
      const titleHeight = 20;
      const titleClickArea = {
        x: itemX - 50,
        y: titleY - titleHeight / 2,
        width: 100,
        height: titleHeight,
      };

      if (
        imgDistance < currentSize / 2 + 10 ||
        (x >= titleClickArea.x &&
          x <= titleClickArea.x + titleClickArea.width &&
          y >= titleClickArea.y &&
          y <= titleClickArea.y + titleClickArea.height)
      ) {
        gallerySystem.selectProduct(index);
        clicked = true;
      }
    });
  }

  // 메뉴 외부 클릭 시 닫기
  if (!clicked && !isClickOnTorus(x, y) && !isInGalleryArea(x, y)) {
    if (menuSystem.menuState.selectedSubMenu) {
      menuSystem.selectSubMenu(null);
      gallerySystem.resetGallery();
    } else {
      menuSystem.closeMenu();
    }
  }
};

