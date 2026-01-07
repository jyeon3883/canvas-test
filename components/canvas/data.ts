import { Product } from "./types";

// 1단계 메뉴 (그룹)
export const mainMenuItems = ["HOME", "SERIES", "PRODUCTS"];

// 2단계 메뉴 (하위 메뉴)
export const subMenuItems: { [key: string]: string[] } = {
  SERIES: ["SERIES-1", "SERIES-2", "SERIES-3"],
  PRODUCTS: ["BASIC", "CUFF", "EARRING", "RING", "BRACELET", "NECKLACE"],
};

// 제품 데이터
export const productData: { [key: string]: Product[] } = {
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

