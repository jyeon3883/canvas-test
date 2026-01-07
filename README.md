# Next.js 16 Canvas 애플리케이션

Next.js 16을 사용한 Canvas 기반 인터랙티브 웹 애플리케이션입니다.

## 기술 스택

- **Next.js 16**: React 기반 풀스택 프레임워크
- **React 19**: 최신 React 버전
- **TypeScript**: 타입 안정성을 위한 TypeScript
- **HTML5 Canvas**: 그래픽 및 애니메이션 렌더링

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

### 3. 빌드

```bash
npm run build
```

### 4. 프로덕션 실행

```bash
npm start
```

## 프로젝트 구조

```
nextjs-canvas-app/
├── app/
│   ├── layout.tsx      # 루트 레이아웃
│   ├── page.tsx        # 메인 페이지
│   └── globals.css     # 전역 스타일
├── components/
│   └── CanvasComponent.tsx  # Canvas 컴포넌트
├── next.config.js      # Next.js 설정
├── tsconfig.json       # TypeScript 설정
└── package.json        # 프로젝트 의존성
```

## Canvas 컴포넌트

`components/CanvasComponent.tsx`는 파티클 애니메이션을 구현한 예제입니다. 
이 컴포넌트를 참고하여 자신만의 Canvas 애플리케이션을 만들어보세요.

## 커스터마이징

Canvas 컴포넌트를 수정하여 다양한 그래픽 효과를 구현할 수 있습니다:
- 파티클 시스템
- 게임 개발
- 데이터 시각화
- 인터랙티브 아트

## 참고 자료

- [Next.js 문서](https://nextjs.org/docs)
- [Canvas API 문서](https://developer.mozilla.org/ko/docs/Web/API/Canvas_API)

