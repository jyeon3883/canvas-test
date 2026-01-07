import { useRef } from "react";

// 이미지 캐시 관리 훅
export const useImageCache = () => {
  const imageCacheRef = useRef<{ [key: string]: HTMLImageElement }>({});

  const loadImage = (url: string): HTMLImageElement => {
    if (imageCacheRef.current[url]) {
      return imageCacheRef.current[url];
    }

    const img = new Image();
    try {
      img.crossOrigin = "anonymous";
    } catch (e) {
      // crossOrigin 설정 실패 시 무시
    }
    img.onload = () => {
      imageCacheRef.current[url] = img;
    };
    img.onerror = () => {
      console.warn(`Failed to load image: ${url}`);
    };
    img.src = url;
    imageCacheRef.current[url] = img;

    return img;
  };

  const getImage = (url: string): HTMLImageElement | undefined => {
    return imageCacheRef.current[url];
  };

  const preloadImages = (urls: string[]) => {
    urls.forEach((url) => {
      if (!imageCacheRef.current[url]) {
        loadImage(url);
      }
    });
  };

  return { loadImage, getImage, preloadImages, imageCache: imageCacheRef.current };
};

