// 타입 정의
export interface Product {
  id: string;
  name: string;
  imageUrl: string;
}

export interface MenuState {
  isOpen: boolean;
  animationProgress: number;
  selectedGroup: string | null;
  subMenuAnimationProgress: number;
  selectedSubMenu: string | null;
}

export interface GalleryState {
  animationProgress: number;
  selectedProductIndex: number | null;
  scrollOffset: number;
}

export interface DragState {
  isDragging: boolean;
  lastMouseX: number;
  lastMouseY: number;
  dragRotationSpeedX: number;
  dragRotationSpeedY: number;
}

export interface GalleryDragState {
  isGalleryDragging: boolean;
  galleryDragStartX: number;
  galleryDragStartOffset: number;
}

export interface TouchState {
  touchStartX: number;
  touchStartY: number;
  hasMoved: boolean;
  mouseDownTime: number;
  mouseDownX: number;
  mouseDownY: number;
}

export interface TorusOffset {
  x: number;
  y: number;
}

