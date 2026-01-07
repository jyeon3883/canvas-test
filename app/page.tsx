"use client";

import CanvasComponent from "@/components/CanvasComponent";

export default function Home() {
  return (
    <main
      style={{
        width: "100vw",
        height: "100vh",
        margin: 0,
        padding: 0,
        overflow: "hidden",
        background: "linear-gradient(135deg, #f5f5f5 0%, #ffffff 100%)",
      }}
    >
      <CanvasComponent imageUrl="https://m.oeneseoul.com/web/product/big/201807/43_shop1_15305897196274.jpg" />
    </main>
  );
}
