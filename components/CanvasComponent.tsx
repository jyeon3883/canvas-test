"use client";

import { useEffect, useRef } from "react";

interface CanvasComponentProps {
  imageUrl?: string;
}

export default function CanvasComponent({
  imageUrl,
}: CanvasComponentProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvas === null || canvas === undefined) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Canvas 크기 설정
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    setCanvasSize();
    window.addEventListener("resize", setCanvasSize);

    // 애니메이션 변수
    let animationId: number;
    let particles: Particle[] = [];
    const particleCount = 100;
    let rotationX = 0;
    let rotationY = 0;
    const rotationSpeedX = 0.001;
    const rotationSpeedY = 0.0008;

    // 메뉴 상태
    let menuOpen = false;
    let menuAnimationProgress = 0; // 0 ~ 1
    let selectedMenuGroup: string | null = null; // 선택된 1단계 메뉴
    let subMenuAnimationProgress = 0; // 2단계 메뉴 애니메이션
    let selectedSubMenu: string | null = null; // 선택된 2단계 메뉴
    let galleryAnimationProgress = 0; // 갤러리 애니메이션
    let selectedProductIndex: number | null = null; // 선택된 제품 인덱스
    let torusOffsetX = 0; // 토러스 X축 오프셋 (이동)
    let torusOffsetY = 0; // 토러스 Y축 오프셋

    // 1단계 메뉴 (그룹)
    const mainMenuItems = ["HOME", "SERIES", "PRODUCTS"];

    // 2단계 메뉴 (하위 메뉴)
    const subMenuItems: { [key: string]: string[] } = {
      SERIES: ["SERIES-1", "SERIES-2", "SERIES-3"],
      PRODUCTS: ["BASIC", "CUFF", "EARRING", "RING", "BRACELET", "NECKLACE"],
    };

    // 제품 데이터 구조
    interface Product {
      id: string;
      name: string;
      imageUrl: string;
    }

    const productData: { [key: string]: Product[] } = {
      "SERIES-1": [
        {
          id: "A-020",
          name: "A-020",
          imageUrl: "/images/fe6730a26bf203700d6a3a2ee8ebae30.jpg",
        },
        {
          id: "A-019",
          name: "A-019",
          imageUrl: "/images/d78a30161e518d733c4bef49a73fee68.jpg",
        },
        {
          id: "A-018",
          name: "A-018",
          imageUrl: "/images/4550596099cc90ea366212bb5a22e2ac.jpg",
        },
        {
          id: "A-017",
          name: "A-017",
          imageUrl: "/images/14e78c080902121040435db34448307d.jpg",
        },
        {
          id: "A-015",
          name: "A-015",
          imageUrl: "/images/44_shop1_15306018678686.jpg",
        },
        {
          id: "A-014",
          name: "A-014",
          imageUrl: "/images/43_shop1_15305897196274.jpg",
        },
        {
          id: "A-013",
          name: "A-013",
          imageUrl: "/images/42_shop1_15300688468971.jpg",
        },
        {
          id: "A-012",
          name: "A-012",
          imageUrl: "/images/41_shop1_1532429249122.jpg",
        },
        {
          id: "A-011",
          name: "A-011",
          imageUrl: "/images/40_shop1_15324878167075.jpg",
        },
        {
          id: "A-010",
          name: "A-010",
          imageUrl: "/images/39_shop1_15324854626473.jpg",
        },
      ],
    };

    // 이미지 캐시
    const imageCache: { [key: string]: HTMLImageElement } = {};

    // 3D 투영 함수
    const project3D = (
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
    const rotateY = (x: number, z: number, angle: number) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: x * cos - z * sin,
        z: x * sin + z * cos,
      };
    };

    // 3D 회전 함수 (X축 회전)
    const rotateX = (y: number, z: number, angle: number) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        y: y * cos - z * sin,
        z: y * sin + z * cos,
      };
    };

    // 파티클 클래스
    class Particle {
      x3d: number;
      y3d: number;
      z3d: number;
      majorRadius: number; // 토러스의 주요 반지름
      minorRadius: number; // 토러스의 부 반지름
      initialU: number; // 주요 원 주위 각도
      initialV: number; // 작은 원 주위 각도
      initialX: number; // 이미지 기반 초기 X 좌표
      initialY: number; // 이미지 기반 초기 Y 좌표
      initialZ: number; // 이미지 기반 초기 Z 좌표
      isImageBased: boolean; // 이미지 기반인지 여부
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
        // 토러스 크기 설정
        const maxRadius = Math.min(canvasWidth, canvasHeight) / 2 - 50;
        this.majorRadius = maxRadius * 0.5; // 주요 반지름 (메인 원)
        this.minorRadius = maxRadius * 0.15; // 부 반지름 (작은 원의 반지름)
        this.orbitRadius = this.majorRadius;

        // 토러스 표면에 균등하게 분포
        // u: 주요 원 주위 각도 (0 ~ 2π)
        this.initialU = (index / totalParticles) * Math.PI * 2;
        // v: 작은 원 주위 각도 (0 ~ 2π) - 약간의 랜덤성 추가
        this.initialV = Math.random() * Math.PI * 2;

        // 초기 각도 저장 (회전용)
        this.angle = 0;
        // 각속도: 각 파티클마다 다른 속도로 회전
        this.angularVelocity = (Math.random() - 0.5) * 0.002;

        // 기본값: 토러스 모드
        this.isImageBased = false;
        this.initialX = 0;
        this.initialY = 0;
        this.initialZ = 0;

        // 토러스 좌표 계산: x = (R + r*cos(v)) * cos(u), y = (R + r*cos(v)) * sin(u), z = r*sin(v)
        const rv =
          this.majorRadius + this.minorRadius * Math.cos(this.initialV);
        this.x3d = rv * Math.cos(this.initialU);
        this.y3d = rv * Math.sin(this.initialU);
        this.z3d = this.minorRadius * Math.sin(this.initialV);
        // 파티클 크기
        this.radius = Math.random() * 3 + 1;
        // 진한 회색 계열 색상으로 변경
        const grayValue = Math.random() * 50 + 50;
        this.color = `rgba(${grayValue}, ${grayValue}, ${grayValue}, 0.8)`;
        // 투영 좌표 초기화
        this.projectedX = 0;
        this.projectedY = 0;
        this.projectedScale = 1;
      }

      // 이미지 기반 파티클 초기화 메서드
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
        // 중앙 좌표 업데이트 (토러스 오프셋 적용)
        this.centerX = canvasWidth / 2 + offsetX;
        this.centerY = canvasHeight / 2 + offsetY;

        if (this.isImageBased) {
          // 이미지 기반: 초기 위치에서 3D 회전만 적용
          this.x3d = this.initialX;
          this.y3d = this.initialY;
          this.z3d = this.initialZ;
        } else {
          // 토러스 기반: 각도 증가 후 좌표 계산
          this.angle += this.angularVelocity;
          const currentU = this.initialU + this.angle;
          const rv =
            this.majorRadius + this.minorRadius * Math.cos(this.initialV);
          this.x3d = rv * Math.cos(currentU);
          this.y3d = rv * Math.sin(currentU);
          this.z3d = this.minorRadius * Math.sin(this.initialV);
        }

        // 전체 구체의 3D 회전 적용
        let rotatedY = rotateY(this.x3d, this.z3d, rotY);
        this.x3d = rotatedY.x;
        this.z3d = rotatedY.z;

        let rotatedX = rotateX(this.y3d, this.z3d, rotX);
        this.y3d = rotatedX.y;
        this.z3d = rotatedX.z;

        // 3D 투영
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
        const alpha = Math.max(0.3, Math.min(0.8, this.projectedScale));
        const colorWithAlpha = this.color.replace(/0\.\d+/, alpha.toFixed(2));

        ctx.beginPath();
        ctx.arc(this.projectedX, this.projectedY, size, 0, Math.PI * 2);
        ctx.fillStyle = colorWithAlpha;
        ctx.fill();
      }
    }

    // 이미지에서 파티클 위치 추출 함수
    const extractParticlePositionsFromImage = async (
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

          // 이미지를 적절한 크기로 리사이즈
          const maxSize = 400;
          const scale = Math.min(maxSize / img.width, maxSize / img.height);
          tempCanvas.width = img.width * scale;
          tempCanvas.height = img.height * scale;
          tempCtx.drawImage(img, 0, 0, tempCanvas.width, tempCanvas.height);

          // 픽셀 데이터 읽기
          const imageData = tempCtx.getImageData(
            0,
            0,
            tempCanvas.width,
            tempCanvas.height
          );
          const data = imageData.data;
          const positions: Array<{ x: number; y: number }> = [];

          // 알파 값이 있거나 밝기가 낮은 픽셀 찾기 (반지 형태 감지)
          const sampleRate = 2; // 샘플링 간격
          for (let y = 0; y < tempCanvas.height; y += sampleRate) {
            for (let x = 0; x < tempCanvas.width; x += sampleRate) {
              const index = (y * tempCanvas.width + x) * 4;
              const r = data[index];
              const g = data[index + 1];
              const b = data[index + 2];
              const alpha = data[index + 3];

              // 밝기 계산
              const brightness = (r + g + b) / 3;

              // 알파가 있거나 (투명 배경), 밝기가 낮은 부분 (반지 형태) 감지
              // 배경은 보통 밝으므로, 어두운 부분을 반지로 인식
              if (alpha > 128 && brightness < 200) {
                // 중앙 기준으로 좌표 변환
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

    // 파티클 초기화 함수
    const initializeParticles = async () => {
      particles = [];

      if (imageUrl) {
        // 이미지에서 위치 추출
        const positions = await extractParticlePositionsFromImage(imageUrl);
        if (positions.length > 0) {
          // 이미지 위치에 파티클 배치
          const positionsToUse = positions.slice(0, particleCount);
          positionsToUse.forEach((pos, index) => {
            const particle = new Particle(
              canvas.width,
              canvas.height,
              index,
              positionsToUse.length
            );
            // 이미지 위치로 초기 좌표 설정
            particle.setImagePosition(
              pos.x,
              pos.y,
              (Math.random() - 0.5) * 50 // 약간의 깊이 추가
            );
            particles.push(particle);
          });
        } else {
          // 이미지 로드 실패 시 기본 토러스 형태
          for (let i = 0; i < particleCount; i++) {
            particles.push(
              new Particle(canvas.width, canvas.height, i, particleCount)
            );
          }
        }
      } else {
        // 이미지가 없으면 기본 토러스 형태
        for (let i = 0; i < particleCount; i++) {
          particles.push(
            new Particle(canvas.width, canvas.height, i, particleCount)
          );
        }
      }
    };

    // 토러스 중심과 크기 계산 (클릭 감지용)
    const getTorusCenter = () => {
      return {
        x: canvas.width / 2 + torusOffsetX,
        y: canvas.height / 2 + torusOffsetY,
      };
    };

    const getTorusRadius = () => {
      const maxRadius = Math.min(canvas.width, canvas.height) / 2 - 50;
      return maxRadius * 0.5; // majorRadius
    };

    // 클릭 위치가 토러스 위에 있는지 감지
    const isClickOnTorus = (x: number, y: number) => {
      const center = getTorusCenter();
      const majorRadius = getTorusRadius();
      const distance = Math.sqrt(
        Math.pow(x - center.x, 2) + Math.pow(y - center.y, 2)
      );
      // 토러스의 주요 반지름 근처에 있는지 확인 (여유 범위 포함)
      return Math.abs(distance - majorRadius) < 80;
    };

    // 메뉴 아이템 클릭 감지
    const isClickOnMenuItem = (
      x: number,
      y: number,
      menuX: number,
      menuY: number,
      radius: number
    ) => {
      const distance = Math.sqrt(
        Math.pow(x - menuX, 2) + Math.pow(y - menuY, 2)
      );
      return distance < radius + 10; // 클릭 영역 여유
    };

    // 클릭 이벤트 핸들러
    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (!menuOpen) {
        // 메뉴가 닫혀있으면 토러스 클릭으로 열기
        if (isClickOnTorus(x, y)) {
          menuOpen = true;
        }
      } else {
        // 메뉴가 열려있으면 메뉴 아이템 클릭 감지
        const center = getTorusCenter();
        const majorRadius = getTorusRadius();
        const menuRadius = majorRadius * (1 + menuAnimationProgress * 0.5);

        let clicked = false;
        mainMenuItems.forEach((item, index) => {
          const angle = (index / mainMenuItems.length) * Math.PI * 2;
          const menuX = center.x + menuRadius * Math.cos(angle);
          const menuY = center.y + menuRadius * Math.sin(angle);

          if (
            isClickOnMenuItem(x, y, menuX, menuY, 8 * menuAnimationProgress)
          ) {
            if (item === "HOME") {
              // HOME은 특별 처리
              menuOpen = false;
              menuAnimationProgress = 0;
              selectedMenuGroup = null;
              subMenuAnimationProgress = 0;
            } else if (subMenuItems[item]) {
              // 1단계 메뉴 클릭 시 2단계 메뉴 표시
              if (selectedMenuGroup === item) {
                // 같은 메뉴 클릭 시 닫기
                selectedMenuGroup = null;
                subMenuAnimationProgress = 0;
              } else {
                selectedMenuGroup = item;
                subMenuAnimationProgress = 0; // 애니메이션 시작
              }
            }
            clicked = true;
          }
        });

        // 2단계 메뉴 클릭 감지
        if (selectedMenuGroup && subMenuItems[selectedMenuGroup]) {
          const subItems = subMenuItems[selectedMenuGroup];
          subItems.forEach((subItem, subIndex) => {
            const subAngle =
              (mainMenuItems.indexOf(selectedMenuGroup!) /
                mainMenuItems.length) *
                Math.PI *
                2 +
              ((subIndex - (subItems.length - 1) / 2) / subItems.length) * 0.8; // 1단계 메뉴 주변에 배치
            const subRadius = majorRadius * (1 + menuAnimationProgress * 0.8);
            const subMenuX = center.x + subRadius * Math.cos(subAngle);
            const subMenuY = center.y + subRadius * Math.sin(subAngle);

            if (
              isClickOnMenuItem(
                x,
                y,
                subMenuX,
                subMenuY,
                6 * subMenuAnimationProgress
              )
            ) {
              // 2단계 메뉴 클릭 시 갤러리 표시
              if (selectedSubMenu === subItem) {
                // 같은 메뉴 클릭 시 갤러리 닫기
                selectedSubMenu = null;
                galleryAnimationProgress = 0;
              } else {
                selectedSubMenu = subItem;
                galleryAnimationProgress = 0; // 갤러리 애니메이션 시작
                selectedProductIndex = null; // 선택된 제품 초기화
                // 제품 이미지 미리 로드
                if (productData[subItem]) {
                  productData[subItem].forEach((product) => {
                    if (!imageCache[product.imageUrl]) {
                      const img = new Image();
                      // CORS 문제를 피하기 위해 crossOrigin 설정 시도
                      // 일부 서버에서는 지원하지 않을 수 있음
                      try {
                        img.crossOrigin = "anonymous";
                      } catch (e) {
                        // crossOrigin 설정 실패 시 무시
                      }
                      img.onload = () => {
                        // 이미지 로드 성공
                      };
                      img.onerror = () => {
                        // 이미지 로드 실패 시 캐시에서 제거
                        delete imageCache[product.imageUrl];
                      };
                      img.src = product.imageUrl;
                      imageCache[product.imageUrl] = img;
                    }
                  });
                }
              }
              clicked = true;
            }
          });
        }

        // 제품 목록 클릭 감지 (이미지와 타이틀)
        if (
          selectedSubMenu &&
          productData[selectedSubMenu] &&
          galleryAnimationProgress > 0.5
        ) {
          const products = productData[selectedSubMenu];
          const leftAreaWidth = canvas.width * 0.5;
          const rightAreaStart = leftAreaWidth;
          const bottomMargin = 100;
          const itemSpacing = 120;
          const thumbnailSize = 60;
          const listY = canvas.height - bottomMargin;
          const listStartX = rightAreaStart + 50;
          const availableWidth = canvas.width - rightAreaStart - 100;
          const maxItemsPerRow = Math.floor(availableWidth / itemSpacing);

          products.forEach((product, index) => {
            const col = index % maxItemsPerRow;
            const row = Math.floor(index / maxItemsPerRow);
            const itemX = listStartX + col * itemSpacing;
            const itemY = listY - row * 100;
            const imgX = itemX;
            const imgY = itemY - thumbnailSize / 2;
            const isSelected = selectedProductIndex === index;
            const currentSize =
              thumbnailSize * (isSelected ? 1.2 : 1) * galleryAnimationProgress;

            // 동그란 이미지 클릭 감지
            const imgDistance = Math.sqrt(
              Math.pow(x - imgX, 2) + Math.pow(y - imgY, 2)
            );

            // 타이틀 클릭 감지 (이미지 아래 영역)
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
              // 제품 클릭 시 선택
              selectedProductIndex = index;
              clicked = true;
            }
          });
        }

        // 메뉴 외부 클릭 시 닫기
        if (!clicked && !isClickOnTorus(x, y)) {
          // 갤러리가 열려있으면 갤러리만 닫기
          if (selectedSubMenu) {
            selectedSubMenu = null;
            galleryAnimationProgress = 0;
            selectedProductIndex = null;
          } else {
            menuOpen = false;
            menuAnimationProgress = 0;
            selectedMenuGroup = null;
            subMenuAnimationProgress = 0;
          }
        }
      }
    };

    canvas.addEventListener("click", handleClick);

    // 파티클 초기화 후 애니메이션 시작
    initializeParticles().then(() => {
      // 파티클 초기화 완료 후 애니메이션 시작
    });

    // 애니메이션 루프
    const animate = () => {
      // 배경 그라데이션 그리기 (중앙에서 외곽으로 갈수록 진한 회색)
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);

      const gradient = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        maxRadius
      );
      gradient.addColorStop(0, "#ffffff"); // 중앙: 흰색
      gradient.addColorStop(0.5, "#e0e0e0"); // 중간: 밝은 회색
      gradient.addColorStop(1, "#808080"); // 외곽: 진한 회색

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 메뉴 애니메이션 업데이트
      if (menuOpen && menuAnimationProgress < 1) {
        menuAnimationProgress = Math.min(1, menuAnimationProgress + 0.03);
      } else if (!menuOpen && menuAnimationProgress > 0) {
        menuAnimationProgress = Math.max(0, menuAnimationProgress - 0.03);
      }

      // 2단계 메뉴 애니메이션 업데이트
      if (selectedMenuGroup && subMenuAnimationProgress < 1) {
        subMenuAnimationProgress = Math.min(1, subMenuAnimationProgress + 0.05);
      } else if (!selectedMenuGroup && subMenuAnimationProgress > 0) {
        subMenuAnimationProgress = Math.max(0, subMenuAnimationProgress - 0.05);
      }

      // 갤러리 애니메이션 업데이트
      if (selectedSubMenu && galleryAnimationProgress < 1) {
        galleryAnimationProgress = Math.min(1, galleryAnimationProgress + 0.04);
      } else if (!selectedSubMenu && galleryAnimationProgress > 0) {
        galleryAnimationProgress = Math.max(0, galleryAnimationProgress - 0.04);
        if (galleryAnimationProgress === 0) {
          selectedProductIndex = null; // 갤러리가 닫히면 선택된 제품 초기화
        }
      }

      // 토러스 위치 애니메이션 (갤러리가 열리면 왼쪽으로 이동)
      const targetOffsetX = selectedSubMenu ? -canvas.width * 0.25 : 0;
      const targetOffsetY = 0;
      const offsetSpeed = 0.05;

      if (Math.abs(torusOffsetX - targetOffsetX) > 1) {
        torusOffsetX += (targetOffsetX - torusOffsetX) * offsetSpeed;
      } else {
        torusOffsetX = targetOffsetX;
      }

      if (Math.abs(torusOffsetY - targetOffsetY) > 1) {
        torusOffsetY += (targetOffsetY - torusOffsetY) * offsetSpeed;
      } else {
        torusOffsetY = targetOffsetY;
      }

      // 3D 회전 업데이트
      rotationX += rotationSpeedX;
      rotationY += rotationSpeedY;

      // 파티클 업데이트 (z 깊이 순으로 정렬)
      particles.forEach((particle) => {
        particle.update(
          canvas.width,
          canvas.height,
          rotationX,
          rotationY,
          torusOffsetX,
          torusOffsetY
        );
      });

      // z 깊이 순으로 정렬 (뒤에서 앞으로 그리기)
      particles.sort((a, b) => a.z3d - b.z3d);

      // 파티클 간 연결선 그리기
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].projectedX - particles[j].projectedX;
          const dy = particles[i].projectedY - particles[j].projectedY;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            const avgScale =
              (particles[i].projectedScale + particles[j].projectedScale) / 2;
            ctx.beginPath();
            ctx.moveTo(particles[i].projectedX, particles[i].projectedY);
            ctx.lineTo(particles[j].projectedX, particles[j].projectedY);
            ctx.strokeStyle = `rgba(64, 64, 64, ${
              0.6 * (1 - distance / 150) * avgScale
            })`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // 오른쪽 영역 상단: 선택된 제품의 큰 이미지 표시 (파티클 그리기 전에 그려서 파티클이 가리지 않도록)
      if (
        selectedSubMenu &&
        productData[selectedSubMenu] &&
        selectedProductIndex !== null &&
        productData[selectedSubMenu][selectedProductIndex] &&
        galleryAnimationProgress > 0
      ) {
        const products = productData[selectedSubMenu];
        const selectedProduct = products[selectedProductIndex];
        const leftAreaWidth = canvas.width * 0.5;
        const rightAreaStart = leftAreaWidth;
        const rightCenterX =
          rightAreaStart + (canvas.width - rightAreaStart) / 2;
        const topMargin = 80; // 상단 여백
        const largeImgSize =
          Math.min(400, (canvas.width - rightAreaStart) * 0.7) *
          galleryAnimationProgress;
        const largeImgX = rightCenterX - largeImgSize / 2;
        const largeImgY = topMargin;

        // 오른쪽 영역에만 그리기 위해 클리핑
        ctx.save();
        ctx.beginPath();
        ctx.rect(
          rightAreaStart,
          0,
          canvas.width - rightAreaStart,
          canvas.height
        );
        ctx.clip();

        // 큰 이미지 배경 - 세련된 카드 스타일
        const cardPadding = 40;
        const cardRadius = 20;
        const cardX = largeImgX - cardPadding;
        const cardY = largeImgY - cardPadding;
        const cardWidth = largeImgSize + cardPadding * 2;
        const cardHeight = largeImgSize + cardPadding * 2 + 50; // 제품명 공간 포함

        // 그림자 효과
        ctx.save();
        ctx.globalAlpha = galleryAnimationProgress * 0.3;
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.beginPath();
        // 둥근 사각형 그림자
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

        // 카드 배경 (그라데이션)
        const cardGradient = ctx.createLinearGradient(
          cardX,
          cardY,
          cardX,
          cardY + cardHeight
        );
        cardGradient.addColorStop(
          0,
          `rgba(255, 255, 255, ${0.98 * galleryAnimationProgress})`
        );
        cardGradient.addColorStop(
          1,
          `rgba(250, 250, 250, ${0.95 * galleryAnimationProgress})`
        );

        ctx.save();
        ctx.globalAlpha = galleryAnimationProgress;
        ctx.fillStyle = cardGradient;
        ctx.beginPath();
        // 둥근 사각형 그리기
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

        // 카드 테두리
        ctx.strokeStyle = `rgba(200, 200, 200, ${
          0.3 * galleryAnimationProgress
        })`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // 큰 이미지 그리기
        let largeImg = imageCache[selectedProduct.imageUrl];

        // 이미지가 캐시에 없으면 로드 시도
        if (!largeImg) {
          const newImg = new Image();
          try {
            newImg.crossOrigin = "anonymous";
          } catch (e) {
            // crossOrigin 설정 실패 시 무시
          }
          newImg.onload = () => {
            imageCache[selectedProduct.imageUrl] = newImg;
          };
          newImg.onerror = () => {
            console.warn(`Failed to load image: ${selectedProduct.imageUrl}`);
          };
          newImg.src = selectedProduct.imageUrl;
          imageCache[selectedProduct.imageUrl] = newImg;
          largeImg = newImg;
        }

        if (
          largeImg &&
          largeImg.complete &&
          largeImg.naturalWidth > 0 &&
          largeImg.naturalHeight > 0
        ) {
          try {
            ctx.save();
            ctx.globalAlpha = galleryAnimationProgress;
            ctx.drawImage(
              largeImg,
              largeImgX,
              largeImgY,
              largeImgSize,
              largeImgSize
            );
            ctx.restore();
          } catch (error) {
            console.error("Error drawing large image:", error);
            ctx.fillStyle = `rgba(200, 200, 200, ${galleryAnimationProgress})`;
            ctx.fillRect(largeImgX, largeImgY, largeImgSize, largeImgSize);
            ctx.save();
            ctx.font = `${20 * galleryAnimationProgress}px Arial`;
            ctx.fillStyle = `rgba(128, 128, 128, ${galleryAnimationProgress})`;
            ctx.textAlign = "center";
            ctx.fillText(
              "Loading...",
              rightCenterX,
              largeImgY + largeImgSize / 2
            );
            ctx.restore();
          }
        } else {
          ctx.fillStyle = `rgba(200, 200, 200, ${galleryAnimationProgress})`;
          ctx.fillRect(largeImgX, largeImgY, largeImgSize, largeImgSize);
          ctx.save();
          ctx.font = `${20 * galleryAnimationProgress}px Arial`;
          ctx.fillStyle = `rgba(128, 128, 128, ${galleryAnimationProgress})`;
          ctx.textAlign = "center";
          ctx.fillText(
            "Loading...",
            rightCenterX,
            largeImgY + largeImgSize / 2
          );
          ctx.restore();
        }

        // 제품명 표시 - 세련된 타이포그래피
        ctx.save();
        ctx.font = `bold ${
          24 * galleryAnimationProgress
        }px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
        ctx.fillStyle = `rgba(32, 32, 32, ${galleryAnimationProgress})`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        // 텍스트 그림자
        ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;

        ctx.fillText(
          selectedProduct.name,
          rightCenterX,
          largeImgY + largeImgSize + 35
        );
        ctx.restore();

        ctx.restore(); // 클리핑 해제
      }

      // 파티클 그리기
      particles.forEach((particle) => {
        particle.draw(ctx);
      });

      // 1단계 메뉴 아이템 그리기 (고정된 위치)
      if (menuAnimationProgress > 0) {
        const center = getTorusCenter();
        const majorRadius = getTorusRadius();
        const menuRadius = majorRadius * (1 + menuAnimationProgress * 0.5);

        const menuPositions: Array<{ x: number; y: number; item: string }> = [];

        mainMenuItems.forEach((item, index) => {
          // 고정된 각도 (회전하지 않음)
          const angle = (index / mainMenuItems.length) * Math.PI * 2;
          const menuX = center.x + menuRadius * Math.cos(angle);
          const menuY = center.y + menuRadius * Math.sin(angle);
          menuPositions.push({ x: menuX, y: menuY, item });

          // 선택된 메뉴 강조
          const isSelected = selectedMenuGroup === item;
          const highlightSize = isSelected ? 1.3 : 1;

          // 메뉴 아이템 원 그리기
          const itemSize = 8 * menuAnimationProgress * highlightSize;
          ctx.beginPath();
          ctx.arc(menuX, menuY, itemSize, 0, Math.PI * 2);
          ctx.fillStyle = isSelected
            ? `rgba(100, 100, 100, ${0.9 * menuAnimationProgress})`
            : `rgba(64, 64, 64, ${0.8 * menuAnimationProgress})`;
          ctx.fill();

          // 메뉴 아이템 텍스트 그리기
          if (menuAnimationProgress > 0.5) {
            ctx.save();
            ctx.font = `${14 * menuAnimationProgress}px Arial`;
            ctx.fillStyle = `rgba(64, 64, 64, ${menuAnimationProgress})`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const textY = menuY + itemSize + 20;
            ctx.fillText(item, menuX, textY);
            ctx.restore();
          }

          // 메뉴 아이템과 가까운 파티클 찾기 및 연결
          let closestParticle: Particle | null = null;
          let closestDistance = Infinity;

          for (const particle of particles) {
            const dx = menuX - particle.projectedX;
            const dy = menuY - particle.projectedY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < closestDistance && distance < 200) {
              closestDistance = distance;
              closestParticle = particle;
            }
          }

          // 가장 가까운 파티클과 연결선 그리기
          if (closestParticle !== null) {
            const alpha =
              Math.max(0, 1 - closestDistance / 200) * menuAnimationProgress;
            ctx.beginPath();
            ctx.moveTo(menuX, menuY);
            ctx.lineTo(closestParticle.projectedX, closestParticle.projectedY);
            ctx.strokeStyle = `rgba(64, 64, 64, ${0.4 * alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        });

        // 2단계 메뉴 그리기 (선택된 그룹의 하위 메뉴)
        if (selectedMenuGroup && subMenuItems[selectedMenuGroup]) {
          const subItems = subMenuItems[selectedMenuGroup];
          const mainIndex = mainMenuItems.indexOf(selectedMenuGroup);
          const mainAngle = (mainIndex / mainMenuItems.length) * Math.PI * 2;
          const subRadius = majorRadius * (1 + menuAnimationProgress * 0.8);

          subItems.forEach((subItem, subIndex) => {
            // 1단계 메뉴 주변에 2단계 메뉴 배치
            const subAngle =
              mainAngle +
              ((subIndex - (subItems.length - 1) / 2) / subItems.length) * 0.8;
            const subMenuX = center.x + subRadius * Math.cos(subAngle);
            const subMenuY = center.y + subRadius * Math.sin(subAngle);

            // 2단계 메뉴 원 그리기
            const subItemSize = 6 * subMenuAnimationProgress;
            ctx.beginPath();
            ctx.arc(subMenuX, subMenuY, subItemSize, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(80, 80, 80, ${
              0.7 * subMenuAnimationProgress
            })`;
            ctx.fill();

            // 2단계 메뉴 텍스트 그리기
            if (subMenuAnimationProgress > 0.5) {
              ctx.save();
              ctx.font = `${12 * subMenuAnimationProgress}px Arial`;
              ctx.fillStyle = `rgba(64, 64, 64, ${subMenuAnimationProgress})`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              const subTextY = subMenuY + subItemSize + 18;
              ctx.fillText(subItem, subMenuX, subTextY);
              ctx.restore();
            }

            // 1단계 메뉴와 2단계 메뉴를 선으로 연결
            const mainMenuPos = menuPositions[mainIndex];
            if (mainMenuPos && subMenuAnimationProgress > 0) {
              ctx.beginPath();
              ctx.moveTo(mainMenuPos.x, mainMenuPos.y);
              ctx.lineTo(subMenuX, subMenuY);
              ctx.strokeStyle = `rgba(64, 64, 64, ${
                0.3 * subMenuAnimationProgress
              })`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            // 2단계 메뉴와 가까운 파티클 연결
            let closestParticle: Particle | null = null;
            let closestDistance = Infinity;

            for (const particle of particles) {
              const dx = subMenuX - particle.projectedX;
              const dy = subMenuY - particle.projectedY;
              const distance = Math.sqrt(dx * dx + dy * dy);

              if (distance < closestDistance && distance < 150) {
                closestDistance = distance;
                closestParticle = particle;
              }
            }

            if (closestParticle !== null) {
              const alpha =
                Math.max(0, 1 - closestDistance / 150) *
                subMenuAnimationProgress;
              ctx.beginPath();
              ctx.moveTo(subMenuX, subMenuY);
              ctx.lineTo(
                closestParticle.projectedX,
                closestParticle.projectedY
              );
              ctx.strokeStyle = `rgba(64, 64, 64, ${0.3 * alpha})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          });
        }
      }

      // 제품 목록 뷰 그리기 (2단계 메뉴 클릭 시)
      if (
        selectedSubMenu &&
        productData[selectedSubMenu] &&
        galleryAnimationProgress > 0
      ) {
        const products = productData[selectedSubMenu];
        const leftAreaWidth = canvas.width * 0.5; // 왼쪽 영역 50% (큰 이미지용)
        const rightAreaStart = leftAreaWidth; // 오른쪽 영역 시작점 (제품 목록용)
        const menuCenterX = canvas.width * 0.25; // 왼쪽 영역 중심

        // 제품 목록을 오른쪽 영역의 하단에 가로로 배치 (파티클 영역과 완전히 분리)
        const bottomMargin = 100; // 하단 여백
        const itemSpacing = 120; // 항목 간격 (가로)
        const thumbnailSize = 60;
        const listY = canvas.height - bottomMargin; // 화면 하단에서 고정된 위치
        const listStartX = rightAreaStart + 50; // 오른쪽 영역에서 시작 (왼쪽 여백 50px)
        const availableWidth = canvas.width - rightAreaStart - 100; // 사용 가능한 너비
        const maxItemsPerRow = Math.floor(availableWidth / itemSpacing); // 한 줄에 표시할 수 있는 최대 항목 수

        products.forEach((product, index) => {
          const col = index % maxItemsPerRow;
          const row = Math.floor(index / maxItemsPerRow);
          const itemX = listStartX + col * itemSpacing;
          const itemY = listY - row * 100; // 여러 줄일 경우 위로 배치

          // 화면 밖으로 나가는 항목은 그리지 않음
          if (itemX > canvas.width - 50 || itemY < 50) {
            return;
          }

          // 동그란 제품 이미지
          const img = imageCache[product.imageUrl];
          const imgX = itemX;
          const imgY = itemY - thumbnailSize / 2; // 이미지를 중앙에 배치
          const isSelected = selectedProductIndex === index;
          const hoverScale = 1.1; // 호버 시 확대 비율
          const currentSize =
            thumbnailSize * (isSelected ? 1.2 : 1) * galleryAnimationProgress;

          // 부드러운 그림자 효과를 위한 그라데이션
          const shadowGradient = ctx.createRadialGradient(
            imgX,
            imgY,
            currentSize / 2,
            imgX,
            imgY,
            currentSize / 2 + 15
          );
          shadowGradient.addColorStop(
            0,
            `rgba(0, 0, 0, ${0.15 * galleryAnimationProgress})`
          );
          shadowGradient.addColorStop(
            0.5,
            `rgba(0, 0, 0, ${0.08 * galleryAnimationProgress})`
          );
          shadowGradient.addColorStop(1, `rgba(0, 0, 0, 0)`);

          // 그림자 그리기
          ctx.save();
          ctx.globalAlpha = galleryAnimationProgress;
          ctx.fillStyle = shadowGradient;
          ctx.beginPath();
          ctx.arc(imgX, imgY + 3, currentSize / 2 + 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // 카드 스타일 배경 (둥근 사각형)
          const cardPadding = 8;
          const cardRadius = 12;
          const cardX = imgX - currentSize / 2 - cardPadding;
          const cardY = imgY - currentSize / 2 - cardPadding;
          const cardW = currentSize + cardPadding * 2;
          const cardH = currentSize + cardPadding * 2;

          ctx.save();
          ctx.globalAlpha = galleryAnimationProgress;
          ctx.fillStyle = `rgba(255, 255, 255, ${isSelected ? 0.95 : 0.85})`;
          ctx.beginPath();
          // 둥근 사각형 그리기
          ctx.moveTo(cardX + cardRadius, cardY);
          ctx.lineTo(cardX + cardW - cardRadius, cardY);
          ctx.quadraticCurveTo(
            cardX + cardW,
            cardY,
            cardX + cardW,
            cardY + cardRadius
          );
          ctx.lineTo(cardX + cardW, cardY + cardH - cardRadius);
          ctx.quadraticCurveTo(
            cardX + cardW,
            cardY + cardH,
            cardX + cardW - cardRadius,
            cardY + cardH
          );
          ctx.lineTo(cardX + cardRadius, cardY + cardH);
          ctx.quadraticCurveTo(
            cardX,
            cardY + cardH,
            cardX,
            cardY + cardH - cardRadius
          );
          ctx.lineTo(cardX, cardY + cardRadius);
          ctx.quadraticCurveTo(cardX, cardY, cardX + cardRadius, cardY);
          ctx.closePath();
          ctx.fill();

          // 카드 테두리 (선택된 경우 강조)
          if (isSelected) {
            ctx.strokeStyle = `rgba(64, 64, 64, ${
              0.3 * galleryAnimationProgress
            })`;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ctx.restore();

          // 이미지가 캐시에 없으면 로드 시도
          if (!img) {
            const newImg = new Image();
            try {
              newImg.crossOrigin = "anonymous";
            } catch (e) {
              // crossOrigin 설정 실패 시 무시
            }
            newImg.onload = () => {
              // 이미지 로드 성공 시 캐시에 추가
              imageCache[product.imageUrl] = newImg;
            };
            newImg.onerror = () => {
              // 이미지 로드 실패 시 무시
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
              ctx.globalAlpha = galleryAnimationProgress;
              // 클리핑을 사용하여 동그란 이미지
              ctx.beginPath();
              ctx.arc(imgX, imgY, currentSize / 2, 0, Math.PI * 2);
              ctx.save(); // 클리핑 전에 상태 저장
              ctx.clip();

              // 이미지 그리기
              ctx.drawImage(
                imageToDraw,
                imgX - currentSize / 2,
                imgY - currentSize / 2,
                currentSize,
                currentSize
              );

              ctx.restore(); // 클리핑 해제
              ctx.restore(); // 전체 상태 복원

              // 선택된 이미지 강조 (부드러운 글로우 효과)
              if (isSelected) {
                const glowGradient = ctx.createRadialGradient(
                  imgX,
                  imgY,
                  currentSize / 2,
                  imgX,
                  imgY,
                  currentSize / 2 + 10
                );
                glowGradient.addColorStop(
                  0,
                  `rgba(64, 64, 64, ${0.4 * galleryAnimationProgress})`
                );
                glowGradient.addColorStop(1, `rgba(64, 64, 64, 0)`);

                ctx.save();
                ctx.globalAlpha = galleryAnimationProgress;
                ctx.strokeStyle = glowGradient;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(imgX, imgY, currentSize / 2 + 5, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            } catch (error) {
              console.error("Error drawing image:", error, product.imageUrl);
              // 에러 발생 시 회색 원 표시
              ctx.fillStyle = `rgba(200, 200, 200, ${galleryAnimationProgress})`;
              ctx.beginPath();
              ctx.arc(imgX, imgY, currentSize / 2, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            // 이미지가 아직 로드되지 않았거나 로드 실패
            ctx.fillStyle = `rgba(200, 200, 200, ${galleryAnimationProgress})`;
            ctx.beginPath();
            ctx.arc(imgX, imgY, currentSize / 2, 0, Math.PI * 2);
            ctx.fill();

            // 로딩 중 표시
            ctx.save();
            ctx.font = `${10 * galleryAnimationProgress}px Arial`;
            ctx.fillStyle = `rgba(128, 128, 128, ${galleryAnimationProgress})`;
            ctx.textAlign = "center";
            ctx.fillText("...", imgX, imgY + 3);
            ctx.restore();
          }
        });
      }

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", setCanvasSize);
      canvas.removeEventListener("click", handleClick);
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
        }}
      />
    </div>
  );
}
