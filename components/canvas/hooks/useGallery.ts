import { useRef } from "react";
import { GalleryState } from "../types";

// 갤러리 상태 관리 훅
export const useGallery = () => {
  const galleryStateRef = useRef<GalleryState>({
    animationProgress: 0,
    selectedProductIndex: null,
    scrollOffset: 0,
  });

  const selectProduct = (index: number | null) => {
    galleryStateRef.current.selectedProductIndex = index;
  };

  const setScrollOffset = (offset: number) => {
    galleryStateRef.current.scrollOffset = offset;
  };

  const resetGallery = () => {
    galleryStateRef.current.animationProgress = 0;
    galleryStateRef.current.selectedProductIndex = null;
    galleryStateRef.current.scrollOffset = 0;
  };

  const updateAnimation = (isOpen: boolean) => {
    if (isOpen && galleryStateRef.current.animationProgress < 1) {
      galleryStateRef.current.animationProgress = Math.min(
        1,
        galleryStateRef.current.animationProgress + 0.04
      );
    } else if (!isOpen && galleryStateRef.current.animationProgress > 0) {
      galleryStateRef.current.animationProgress = Math.max(
        0,
        galleryStateRef.current.animationProgress - 0.04
      );
      if (galleryStateRef.current.animationProgress === 0) {
        resetGallery();
      }
    }
  };

  const constrainScroll = (
    products: any[],
    canvasWidth: number,
    isMobile: boolean
  ) => {
    const itemSpacing = isMobile ? 100 : 120;
    const maxScroll = 0;
    const minScroll = Math.min(
      0,
      -(products.length * itemSpacing - canvasWidth + 100)
    );
    galleryStateRef.current.scrollOffset = Math.max(
      minScroll,
      Math.min(maxScroll, galleryStateRef.current.scrollOffset)
    );
  };

  return {
    galleryState: galleryStateRef.current,
    selectProduct,
    setScrollOffset,
    resetGallery,
    updateAnimation,
    constrainScroll,
  };
};

