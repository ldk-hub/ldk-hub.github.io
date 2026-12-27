# LDK Devlog

9년 차 시니어 백엔드·프로덕트 엔지니어 이동옥의 기술 블로그 및 포트폴리오 저장소입니다.
기존 Jekyll/Minimal Mistakes 구조를 **Vite 8 + Node SSG** 기반의 초경량 정적 사이트로 전면 개편하고, **AI위클리 v4(Aqua Splash + Luminous Blue)** 디자인 시스템과 단일 브랜드로 통일했습니다.

- 블로그 홈: https://ldk-hub.github.io/
- 기술 포트폴리오: https://ldk-hub.github.io/portfolio/
- 개발자 소개: https://ldk-hub.github.io/about/
- AI위클리 라이브: https://ldk-hub.github.io/ai-weekly/

## 아키텍처 및 주요 기능

- **엔진**: Vite 8 (클라이언트 에셋 번들링) + Node SSG (`scripts/build-ssg.mjs`, 기존 30편 + 신규 위클리 서울 개발기 총 31편 퍼머링크 호환)
- **디자인 시스템**: 3계층 CSS 토큰(`tokens.css`: Dark `#060a11` / Light `#f3f7fa`, Aqua Splash `#85ced1`, Deep Ocean Teal `#0b6e78`), 로컬 시스템 폰트 스택(외부 폰트 CDN 의존 0건)
- **검색 · UX**: `Cmd+K` / `/` 즉시 검색 모달(`/search-index.json`), 스크롤스파이 TOC, 읽기 진행률 바, 코드 블록 원클릭 복사(`highlight.js`), 네이티브 `<dialog>` 이미지 라이트박스, 무댓글(Disqus 제거)
- **포트폴리오**: 프로젝트별 아키텍처/ADR/갤러리 전환 탭, STAR 도메인 필터, AI위클리 라이브 텔레메트리 연동
- **자동 데이터 동기화**: `npm run sync:data` (`src/data/live-sync.json`)로 AI위클리 최신 커밋·스타보드(추적 763/활성 523·144일)·뉴스(11매체·일 18건)·소셜(일 16건·38일)·벤치마크(6서비스·21모델·8출처)·위클리 서울 3D 지표를 자동 반영하고, 로컬 `../ldk-hub` 프로필 `README.md`까지 함께 동기화

## 스크립트

```bash
npm install               # 의존성 설치
npm run sync:data         # AI위클리 최신 실측 데이터 동기화 (로컬 우선 + 원격 폴백)
npm run capture:screens   # AI위클리 v4 및 위클리 서울 스크린샷 재촬영/최적화
npm run build             # Vite 8 클라이언트 빌드 + Node SSG 정적 페이지 생성
npm run test:unit         # 퍼머링크·SSG·동기화·금지어 단위 테스트
npm run verify            # 단위 테스트 + 빌드 + 번들 예산 + 링크/SEO/보안 감사
npm run verify:e2e        # 위 검증 + Playwright 데스크톱(1440)/모바일(360) E2E
```

## 배포

- `master` 브랜치 푸시 및 매주 월요일 10:00 KST 스케줄에 GitHub Actions(`.github/workflows/deploy-pages.yml`)가 `sync:data` -> `verify` -> GitHub Pages 배포를 자동 수행합니다.
- 저장소 `Settings -> Pages -> Build and deployment -> Source`가 `GitHub Actions`로 설정되어 있어야 합니다.

## 디렉터리 구조

```text
ldk-hub.github.io/
├── _posts/                 # 기술 아티클 31편 (기존 퍼머링크 호환 + 위클리 서울 3D 개발기)
├── content/                # 개발자 소개(about.md) 및 포트폴리오(portfolio.json) SSOT
├── public/assets/images/   # 최적화된 프로필·BMAD·AI위클리 최신 캡처
├── src/
│   ├── client/             # 경량 바닐라 ES 모듈 (테마·Cmd+K·TOC·라이트박스·포트폴리오)
│   ├── data/live-sync.json # AI위클리 실측 동기화 스냅샷
│   └── styles/             # v4 3계층 디자인 토큰 및 모듈 CSS
├── scripts/                # sync-data · capture · build-ssg · verify · 단위 테스트
└── .github/workflows/      # Pages 자동 배포 및 PR 검증 게이트
```

Maintained by [이동옥 (ldk-hub)](https://github.com/ldk-hub) · orm6711@gmail.com
