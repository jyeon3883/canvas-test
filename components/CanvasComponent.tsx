"use client";

import { useEffect, useRef } from "react";
import { productData } from "./canvas/data";
import { handleCanvasClick } from "./canvas/handlers/clickHandler";
import { useCanvasEvents } from "./canvas/hooks/useCanvasEvents";
import { useGallery } from "./canvas/hooks/useGallery";
import { useImageCache } from "./canvas/hooks/useImageCache";
import { useMenu } from "./canvas/hooks/useMenu";
import { useParticles } from "./canvas/hooks/useParticles";
import { drawBackground } from "./canvas/renderers/drawBackground";
import { drawGallery } from "./canvas/renderers/drawGallery";
import { drawLargeImage } from "./canvas/renderers/drawLargeImage";
import { drawMenu } from "./canvas/renderers/drawMenu";
import { drawParticles } from "./canvas/renderers/drawParticles";
import { isMobileDevice } from "./canvas/utils";

interface CanvasComponentProps {
  imageUrl?: string;
}

export default function CanvasComponent({
  imageUrl,
}: CanvasComponentProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 커스텀 훅 사용
  const particleSystem = useParticles();
  const menuSystem = useMenu();
  const gallerySystem = useGallery();
  const imageSystem = useImageCache();
  const eventSystem = useCanvasEvents();

  // 토러스 오프셋
  const torusOffsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = isMobileDevice();
    let animationId: number;

    // 캔버스 크기 설정
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    setCanvasSize();
    window.addEventListener("resize", setCanvasSize);

    // 회전 속도
    const rotationSpeedX = 0.001;
    const rotationSpeedY = 0.0008;

    // 파티클 초기화
    particleSystem.initializeParticles(canvas.width, canvas.height, imageUrl);

    // 토러스 중심 및 반지름 계산
    const getTorusCenter = () => ({
      x: canvas.width / 2 + torusOffsetRef.current.x,
      y: canvas.height / 2 + torusOffsetRef.current.y,
    });

    const getTorusRadius = () => {
      const maxRadius = Math.min(canvas.width, canvas.height) / 2 - 50;
      return maxRadius * 0.5;
    };

    // 클릭 위치가 토러스 위에 있는지 확인
    const isClickOnTorus = (x: number, y: number) => {
      const center = getTorusCenter();
      const majorRadius = getTorusRadius();
      const distance = Math.sqrt(
        Math.pow(x - center.x, 2) + Math.pow(y - center.y, 2)
      );
      return Math.abs(distance - majorRadius) < 80;
    };

    // 갤러리 영역 확인
    const isInGalleryArea = (x: number, y: number) => {
      if (
        !menuSystem.menuState.selectedSubMenu ||
        !productData[menuSystem.menuState.selectedSubMenu] ||
        gallerySystem.galleryState.animationProgress < 0.5
      ) {
        return false;
      }

      if (isMobile) {
        const bottomMargin = 60;
        const galleryTop = canvas.height - bottomMargin - 120;
        return y >= galleryTop && y <= canvas.height;
      } else {
        const rightAreaStart = canvas.width * 0.5;
        const galleryHeight = 200;
        const galleryTop = canvas.height - galleryHeight;
        return x >= rightAreaStart && y >= galleryTop && y <= canvas.height;
      }
    };

    // 이벤트 핸들러
    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      handleCanvasClick({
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
      });
    };

    const handleMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const isGallery = isInGalleryArea(x, y);

      eventSystem.startDrag(e.clientX, e.clientY, isGallery);
      if (isGallery) {
        eventSystem.galleryDragState.galleryDragStartOffset =
          gallerySystem.galleryState.scrollOffset;
      }
      canvas.style.cursor = "grabbing";
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (
        !eventSystem.dragState.isDragging &&
        !eventSystem.galleryDragState.isGalleryDragging
      )
        return;

      const result = eventSystem.updateDrag(
        e.clientX,
        e.clientY,
        gallerySystem.galleryState.scrollOffset
      );
      if (result.scrollOffset !== undefined) {
        gallerySystem.setScrollOffset(result.scrollOffset);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      const wasGalleryDragging = eventSystem.galleryDragState.isGalleryDragging;
      eventSystem.endDrag();
      canvas.style.cursor = "grab";

      if (wasGalleryDragging) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (eventSystem.isQuickClick(x, y)) {
          handleCanvasClick({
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
          });
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;

      eventSystem.touchState.touchStartX = touch.clientX;
      eventSystem.touchState.touchStartY = touch.clientY;
      eventSystem.touchState.hasMoved = false;

      const isGallery = isInGalleryArea(x, y);
      eventSystem.startDrag(touch.clientX, touch.clientY, isGallery);
      if (isGallery) {
        eventSystem.galleryDragState.galleryDragStartOffset =
          gallerySystem.galleryState.scrollOffset;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (
        !eventSystem.dragState.isDragging &&
        !eventSystem.galleryDragState.isGalleryDragging
      )
        return;
      e.preventDefault();

      const touch = e.touches[0];
      const moveDistance = Math.sqrt(
        Math.pow(touch.clientX - eventSystem.touchState.touchStartX, 2) +
          Math.pow(touch.clientY - eventSystem.touchState.touchStartY, 2)
      );

      if (moveDistance > 15) {
        eventSystem.touchState.hasMoved = true;
      }

      const result = eventSystem.updateDrag(
        touch.clientX,
        touch.clientY,
        gallerySystem.galleryState.scrollOffset
      );
      if (result.scrollOffset !== undefined) {
        gallerySystem.setScrollOffset(result.scrollOffset);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      eventSystem.endDrag();

      if (!eventSystem.touchState.hasMoved && e.changedTouches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const touch = e.changedTouches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        handleCanvasClick({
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
        });
      }

      eventSystem.touchState.hasMoved = false;
    };

    const handleWheel = (e: WheelEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (isInGalleryArea(x, y)) {
        e.preventDefault();
        gallerySystem.setScrollOffset(
          gallerySystem.galleryState.scrollOffset - e.deltaY * 0.5
        );
      }
    };

    // 이벤트 리스너 등록
    canvas.addEventListener("click", handleClick);
    canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mouseleave", handleMouseUp);
    canvas.addEventListener("wheel", handleWheel, { passive: false });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvas.addEventListener("touchend", handleTouchEnd);
    canvas.addEventListener("touchcancel", handleTouchEnd);

    // 애니메이션 루프
    const animate = () => {
      // 배경 그리기
      drawBackground(ctx, canvas.width, canvas.height);

      // 애니메이션 업데이트
      menuSystem.updateAnimations();
      gallerySystem.updateAnimation(!!menuSystem.menuState.selectedSubMenu);

      // 갤러리 스크롤 제한
      if (
        menuSystem.menuState.selectedSubMenu &&
        productData[menuSystem.menuState.selectedSubMenu]
      ) {
        gallerySystem.constrainScroll(
          productData[menuSystem.menuState.selectedSubMenu],
          canvas.width,
          isMobile
        );
      }

      // 토러스 오프셋 애니메이션
      let targetOffsetX = 0;
      let targetOffsetY = 0;

      if (menuSystem.menuState.selectedSubMenu) {
        if (isMobile) {
          targetOffsetY = -canvas.height * 0.15;
        } else {
          targetOffsetX = -canvas.width * 0.25;
        }
      } else if (menuSystem.menuState.selectedGroup) {
        if (isMobile) {
          targetOffsetY = -canvas.height * 0.08;
        }
      }

      const offsetSpeed = 0.05;
      if (Math.abs(torusOffsetRef.current.x - targetOffsetX) > 1) {
        torusOffsetRef.current.x +=
          (targetOffsetX - torusOffsetRef.current.x) * offsetSpeed;
      } else {
        torusOffsetRef.current.x = targetOffsetX;
      }

      if (Math.abs(torusOffsetRef.current.y - targetOffsetY) > 1) {
        torusOffsetRef.current.y +=
          (targetOffsetY - torusOffsetRef.current.y) * offsetSpeed;
      } else {
        torusOffsetRef.current.y = targetOffsetY;
      }

      // 회전 업데이트
      const newRotation = eventSystem.updateRotation(
        particleSystem.rotationRef.current.x,
        particleSystem.rotationRef.current.y,
        rotationSpeedX,
        rotationSpeedY
      );
      particleSystem.rotationRef.current.x = newRotation.rotX;
      particleSystem.rotationRef.current.y = newRotation.rotY;

      // 파티클 업데이트
      particleSystem.updateParticles(
        canvas.width,
        canvas.height,
        torusOffsetRef.current.x,
        torusOffsetRef.current.y
      );
      particleSystem.sortParticlesByDepth();

      // 파티클 먼저 그리기 (배경으로)
      drawParticles({
        ctx,
        particles: particleSystem.particlesRef.current,
        isMobile,
        selectedSubMenu: menuSystem.menuState.selectedSubMenu,
        galleryAnimationProgress: gallerySystem.galleryState.animationProgress,
      });

      // 큰 이미지는 파티클 위에 그리기
      if (
        menuSystem.menuState.selectedSubMenu &&
        productData[menuSystem.menuState.selectedSubMenu]
      ) {
        drawLargeImage({
          ctx,
          canvas,
          isMobile,
          selectedSubMenu: menuSystem.menuState.selectedSubMenu,
          selectedProductIndex: gallerySystem.galleryState.selectedProductIndex,
          galleryAnimationProgress:
            gallerySystem.galleryState.animationProgress,
          menuAnimationProgress: menuSystem.menuState.animationProgress,
          getTorusCenter,
          getTorusRadius,
          imageCache: imageSystem.imageCache,
        });
      }

      // 메뉴 그리기
      if (menuSystem.menuState.animationProgress > 0) {
        drawMenu({
          ctx,
          canvas,
          isMobile,
          menuState: menuSystem.menuState,
          particles: particleSystem.particlesRef.current,
          getTorusCenter,
          getTorusRadius,
        });
      }

      // 갤러리 그리기
      if (
        menuSystem.menuState.selectedSubMenu &&
        productData[menuSystem.menuState.selectedSubMenu] &&
        gallerySystem.galleryState.animationProgress > 0
      ) {
        drawGallery({
          ctx,
          canvas,
          isMobile,
          selectedSubMenu: menuSystem.menuState.selectedSubMenu,
          galleryState: gallerySystem.galleryState,
          imageCache: imageSystem.imageCache,
        });
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    // 클린업
    return () => {
      window.removeEventListener("resize", setCanvasSize);
      canvas.removeEventListener("click", handleClick);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("mouseleave", handleMouseUp);
      canvas.removeEventListener("wheel", handleWheel);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleTouchEnd);
      canvas.removeEventListener("touchcancel", handleTouchEnd);
      cancelAnimationFrame(animationId);
    };
  }, [imageUrl]);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        margin: 0,
        padding: 0,
        overflow: "hidden",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          cursor: "grab",
        }}
      />
    </div>
  );
}
