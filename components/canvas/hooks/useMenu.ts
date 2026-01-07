import { useRef } from "react";
import { MenuState } from "../types";

// 메뉴 상태 관리 훅
export const useMenu = () => {
  const menuStateRef = useRef<MenuState>({
    isOpen: false,
    animationProgress: 0,
    selectedGroup: null,
    subMenuAnimationProgress: 0,
    selectedSubMenu: null,
  });

  const openMenu = () => {
    menuStateRef.current.isOpen = true;
  };

  const closeMenu = () => {
    menuStateRef.current.isOpen = false;
    menuStateRef.current.animationProgress = 0;
    menuStateRef.current.selectedGroup = null;
    menuStateRef.current.subMenuAnimationProgress = 0;
    menuStateRef.current.selectedSubMenu = null;
  };

  const selectMenuGroup = (group: string | null) => {
    menuStateRef.current.selectedGroup = group;
    if (group === null) {
      menuStateRef.current.subMenuAnimationProgress = 0;
    }
  };

  const selectSubMenu = (subMenu: string | null) => {
    menuStateRef.current.selectedSubMenu = subMenu;
  };

  const updateAnimations = () => {
    const state = menuStateRef.current;

    // 메뉴 애니메이션
    if (state.isOpen && state.animationProgress < 1) {
      state.animationProgress = Math.min(1, state.animationProgress + 0.03);
    } else if (!state.isOpen && state.animationProgress > 0) {
      state.animationProgress = Math.max(0, state.animationProgress - 0.03);
    }

    // 2단계 메뉴 애니메이션
    if (state.selectedGroup && state.subMenuAnimationProgress < 1) {
      state.subMenuAnimationProgress = Math.min(
        1,
        state.subMenuAnimationProgress + 0.05
      );
    } else if (!state.selectedGroup && state.subMenuAnimationProgress > 0) {
      state.subMenuAnimationProgress = Math.max(
        0,
        state.subMenuAnimationProgress - 0.05
      );
    }
  };

  return {
    menuState: menuStateRef.current,
    openMenu,
    closeMenu,
    selectMenuGroup,
    selectSubMenu,
    updateAnimations,
  };
};

