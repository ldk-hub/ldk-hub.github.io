<div align="center">

# LDK Devlog

**9년 차 시니어 백엔드 엔지니어 이동옥의 기술 블로그 · 엔지니어링 포트폴리오**  
장애 격리·DB 튜닝 실무 기록부터 서버리스 AI 데이터 파이프라인·3D/2.5D 시각화 시스템 구축기까지 실측 근거로 정리합니다.

[🌐 블로그 홈](https://ldk-hub.github.io/) ·
[💼 Portfolio](https://ldk-hub.github.io/portfolio/) ·
[👤 About](https://ldk-hub.github.io/about/) ·
[📰 AI위클리 (Live)](https://ldk-hub.github.io/ai-weekly/) ·
[⚡ 30초 브리핑](https://ldk-hub.github.io/ai-weekly/briefing) ·
[💻 GitHub Profile](https://github.com/ldk-hub)

![Platform](https://img.shields.io/badge/Engine-Jekyll%20%7C%20Minimal%20Mistakes%20Dark-2563eb?style=flat-square)
![Posts](https://img.shields.io/badge/Articles-30%20Tech%20Posts-10b981?style=flat-square)
![Focus](https://img.shields.io/badge/Focus-Backend%20%C2%B7%20DB%20%C2%B7%20AI%20Systems-d97757?style=flat-square)
![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages%20Auto-0e0e0e?style=flat-square)

</div>

---

## 한눈에 보는 블로그 구성

| 대표 프로젝트 리뷰 | 백엔드 · DB · 인프라 노트 | 경력 · 포트폴리오 허브 | 검색 · 배포 자동화 |
| :---: | :---: | :---: | :---: |
| **3대 시스템 심층 분석** | **총 30편 기술 아티클** | **9년 4개사 실측 정리** | **GitHub Pages 무중단** |
| AI위클리 · BMAD · 대시보드 | Backend 17 · DevOps/Arch 4 · Project 5 · Career 4 | `/about/` · `/portfolio/` STAR 요약 | Lunr 전체검색 · RSS · Sitemap |

---

## 대표 프로젝트 아티클

| 프로젝트 | 핵심 해결 과제 & 주요 실측 지표 | 바로가기 |
| :--- | :--- | :---: |
| **📰 AI위클리 구축·운영기** | 운영비 0원 서버리스 4계층 파이프라인 · **30초 브리핑** · **Benchmarks 2.0 파레토 콕핏**(6서비스·19모델) · **630개 활성**(누적 717) 130일 실데이터 스타보드 · Scrapling 스텔스 수집 · `tokentab` 공급망 악성코드 정적 차단 · **467+커밋 · 테스트 13/13 PASS** | [리뷰](https://ldk-hub.github.io/project/ai/ai-weekly-review/) · [Live](https://ldk-hub.github.io/ai-weekly/) · [Repo](https://github.com/ldk-hub/ai-weekly) |
| **🎮 BMAD 2.5D AI 모니터** | Konva.js 2D Canvas **60FPS** 렌더링(DOM 리플로우 돌파) · 동적 Y-Sorting 깊이 정렬 · FSM 상태-모션 동기화 · Spring AI + PostgreSQL `pgvector` 사고 로그 벡터 유사도 검색 | [시스템](https://ldk-hub.github.io/project/ai/bmad-ai-monitor-system/) · [엔진](https://ldk-hub.github.io/project/ai/bmad-ai-monitor/) · [Repo](https://github.com/ldk-hub/bmad-2d-monitor) |
| **📊 엔터프라이즈 실시간 대시보드** | 상용 DB 라이선스 절감을 위한 **Oracle → PostgreSQL** 무중단 이관 · JPA `Fetch Join` N+1 최적화 · Spring Boot Proxy 외부 API 캡슐화 · `SpotBugs` 취약점 6건 패치 · WebSocket 관제 | [리뷰](https://ldk-hub.github.io/%EB%8C%80%EC%8B%9C%EB%B3%B4%EB%93%9C/realtime_system/) · [Repo](https://github.com/ldk-hub/DashBoard) |

---

## 주요 페이지 & 백엔드 실무 아티클

| 구분 | 경로 · 아티클 | 다루는 내용 |
| :--- | :--- | :--- |
| **허브 페이지** | [💼 엔지니어링 포트폴리오 (`/portfolio/`)](https://ldk-hub.github.io/portfolio/) | 핵심 프로젝트 3선 Overview Matrix · STAR 문제해결 · 라이브 화면 갤러리 |
| **허브 페이지** | [👤 개발자 소개 (`/about/`)](https://ldk-hub.github.io/about/) | 3초 핵심 엔지니어링 요약 · NHN DATA / 코스콤 / LG D&O / 한국상조공제조합 9년 경력 |
| **Backend** | [레디스 도입 위한 스터디 (`/backend/redis_study/`)](https://ldk-hub.github.io/backend/redis_study/) | 캐시 전략 · Redis 아키텍처 · 운영 트러블슈팅 핵심 정리 |
| **Backend** | [2025 CS 스터디 (`/backend/cs_study/`)](https://ldk-hub.github.io/backend/cs_study/) | JVM · OS · 네트워크 · Spring · DB 핵심 CS 원리 요약 |
| **Backend** | [자바 ORM 표준 JPA 프로그래밍 (`/backend/orm_jpa_book_study/`)](https://ldk-hub.github.io/backend/orm_jpa_book_study/) | 영속성 컨텍스트 · 연관관계 매핑 · 조회 성능 최적화 실무 정리 |

<details>
<summary>📂 카테고리별 전체 아카이브 현황 (총 30편)</summary>

| 카테고리 | 편수 | 주요 키워드 | 바로가기 |
| :--- | :---: | :--- | :---: |
| **Backend** | 17 | Java · Spring Boot · JPA · Redis · Kafka · OAuth2 · TDD · CS | [카테고리 보기](https://ldk-hub.github.io/categories/#backend) |
| **Project / AI / 대시보드** | 5 | AI위클리 · BMAD 2.5D 모니터 · 실시간 관제 · Oracle→PG 이관 | [카테고리 보기](https://ldk-hub.github.io/categories/#project) |
| **Career** | 4 | 세미나 · 사내 스터디 · 개발자 로드맵 | [카테고리 보기](https://ldk-hub.github.io/categories/#career) |
| **DevOps** | 2 | Cloud 운영 · Kubernetes · Jenkins | [카테고리 보기](https://ldk-hub.github.io/categories/#devops) |
| **Architecture** | 2 | Spring Cloud MSA · 분산 시스템 설계 | [카테고리 보기](https://ldk-hub.github.io/categories/#architecture) |

</details>

---

## 저장소 구조 & 로컬 실행

- **테마 · 검색**: Jekyll (`ldk-hub/minimal-mistakes` 커스텀 다크 스킨) · Lunr 전체 본문 검색 · Atom RSS · Sitemap · Disqus 댓글
- **자동 배포**: `master` 브랜치 푸시 시 GitHub Pages 자동 빌드·배포

```text
ldk-hub.github.io/
├── _posts/          # 프로젝트 리뷰 및 백엔드·인프라·CS 기술 포스트 (30편)
├── _pages/          # 개발자 소개(/about/), 포트폴리오(/portfolio/), 카테고리·태그 아카이브
├── _data/           # 상단 내비게이션(navigation.yml) 및 사이트 메타 데이터
├── _includes/       # 커스텀 헤더·SEO·컴포넌트 템플릿
├── _layouts/        # 홈·단일 포스트 레이아웃 오버라이드
├── _sass/           # 다크 테마·포트폴리오 커스텀 스타일시트
├── assets/images/   # AI위클리(2026-12 최신 캡처)·BMAD·포스트 미디어 자산
└── _config.yml      # 사이트 설정, SEO, Lunr 검색, 페이지네이션(9건) 구성
```

```bash
# 로컬 미리보기 (Ruby / Bundler 환경)
bundle exec jekyll serve --livereload
```

---

<div align="center">

**Maintained by** [이동옥 (ldk-hub)](https://github.com/ldk-hub) · [orm6711@gmail.com](mailto:orm6711@gmail.com)

</div>
