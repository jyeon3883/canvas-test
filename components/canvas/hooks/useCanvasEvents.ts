import { useRef, useCallback } from "react";
import { DragState, GalleryDragState, TouchState } from "../types";

// 캔버스 이벤트 관리 훅
export const useCanvasEvents = () => {
  const dragStateRef = useRef<DragState>({
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    dragRotationSpeedX: 0,
    dragRotationSpeedY: 0,
  });

  const galleryDragStateRef = useRef<GalleryDragState>({
    isGalleryDragging: false,
    galleryDragStartX: 0,
    galleryDragStartOffset: 0,
  });

  const touchStateRef = useRef<TouchState>({
    touchStartX: 0,
    touchStartY: 0,
    hasMoved: false,
    mouseDownTime: 0,
    mouseDownX: 0,
    mouseDownY: 0,
  });

  const startDrag = useCallback((x: number, y: number, isGallery: boolean) => {
    if (isGallery) {
      galleryDragStateRef.current.isGalleryDragging = true;
      galleryDragStateRef.current.galleryDragStartX = x;
    } else {
      dragStateRef.current.isDragging = true;
      dragStateRef.current.lastMouseX = x;
      dragStateRef.current.lastMouseY = y;
    }
    touchStateRef.current.mouseDownTime = Date.now();
    touchStateRef.current.mouseDownX = x;
    touchStateRef.current.mouseDownY = y;
  }, []);

  const updateDrag = useCallback((x: number, y: number, scrollOffset: number) => {
    const drag = dragStateRef.current;
    const galleryDrag = galleryDragStateRef.current;

    if (galleryDrag.isGalleryDragging) {
      const deltaX = x - galleryDrag.galleryDragStartX;
      return { scrollOffset: galleryDrag.galleryDragStartOffset + deltaX };
    } else if (drag.isDragging) {
      const deltaX = x - drag.lastMouseX;
      const deltaY = y - drag.lastMouseY;
      drag.dragRotationSpeedY = deltaX * 0.005;
      drag.dragRotationSpeedX = deltaY * 0.005;
      drag.lastMouseX = x;
      drag.lastMouseY = y;
    }
    return { scrollOffset };
  }, []);

  const endDrag = useCallback(() => {
    dragStateRef.current.isDragging = false;
    galleryDragStateRef.current.isGalleryDragging = false;
  }, []);

  const updateRotation = useCallback((rotX: number, rotY: number, speedX: number, speedY: number) => {
    const drag = dragStateRef.current;
    
    if (drag.isDragging) {
      return {
        rotX: rotX + drag.dragRotationSpeedX,
        rotY: rotY + drag.dragRotationSpeedY,
      };
    } else {
      drag.dragRotationSpeedX *= 0.95;
      drag.dragRotationSpeedY *= 0.95;
      if (Math.abs(drag.dragRotationSpeedX) < 0.0001) drag.dragRotationSpeedX = 0;
      if (Math.abs(drag.dragRotationSpeedY) < 0.0001) drag.dragRotationSpeedY = 0;
      
      return {
        rotX: rotX + speedX + drag.dragRotationSpeedX,
        rotY: rotY + speedY + drag.dragRotationSpeedY,
      };
    }
  }, []);

  const isQuickClick = useCallback((x: number, y: number) => {
    const touch = touchStateRef.current;
    const timeDiff = Date.now() - touch.mouseDownTime;
    const distance = Math.sqrt(
      Math.pow(x - touch.mouseDownX, 2) + Math.pow(y - touch.mouseDownY, 2)
    );
    return timeDiff < 200 && distance < 5;
  }, []);

  return {
    dragState: dragStateRef.current,
    galleryDragState: galleryDragStateRef.current,
    touchState: touchStateRef.current,
    startDrag,
    updateDrag,
    endDrag,
    updateRotation,
    isQuickClick,
  };
};

