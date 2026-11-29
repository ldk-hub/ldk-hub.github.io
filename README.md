# LDK Devlog

**9년 차 시니어 백엔드 엔지니어 이동옥의 기술 블로그 & 포트폴리오 저장소**  
백엔드 장애 격리·DB 튜닝 실무 기록과 AI 데이터 파이프라인 구축기를 정리합니다.

[🌐 블로그 홈](https://ldk-hub.github.io/) ·
[💼 Portfolio](https://ldk-hub.github.io/portfolio/) ·
[👤 About](https://ldk-hub.github.io/about/) ·
[📰 AI위클리 (Live)](https://ldk-hub.github.io/ai-weekly/) ·
[💻 GitHub Profile](https://github.com/ldk-hub)

---

## 주요 기술 아티클 & 프로젝트

| 프로젝트 · 주제 | 핵심 요약 | 바로가기 |
| :--- | :--- | :---: |
| **AI위클리 구축·운영기** | 운영비 0원 서버리스 4계층 파이프라인, 613개 활성 실데이터 스타보드, 3출처 교차검증 벤치마크, `tokentab` 공급망 악성코드 정적 차단 | [글 읽기](https://ldk-hub.github.io/project/ai/ai-weekly-review/) · [Live](https://ldk-hub.github.io/ai-weekly/) |
| **BMAD 2.5D AI 모니터** | Konva.js 2D Canvas 60FPS 렌더링, Y-Sorting·FSM 상태 동기화, Spring AI + `pgvector` 사고 로그 벡터 검색 | [글 읽기](https://ldk-hub.github.io/project/ai/bmad-ai-monitor-system/) · [Repo](https://github.com/ldk-hub/bmad-2d-monitor) |
| **엔터프라이즈 실시간 대시보드** | Oracle → PostgreSQL 무중단 이관, JPA `Fetch Join` N+1 최적화, 프록시 캡슐화 및 WebSocket 관제 | [글 읽기](https://ldk-hub.github.io/%EB%8C%80%EC%8B%9C%EB%B3%B4%EB%93%9C/realtime_system/) · [Repo](https://github.com/ldk-hub/DashBoard) |

---

## 사이트 구성 & 구조

- **엔진 / 배포**: Jekyll (Minimal Mistakes 커스텀 다크 테마) · GitHub Pages 자동 배포
- **주요 경로**:
  - `_posts/` — 프로젝트 리뷰, 백엔드·아키텍처 기술 포스트
  - `_pages/` — 개발자 소개(`/about/`), 기술 포트폴리오(`/portfolio/`), 카테고리 아카이브
  - `assets/` — 포스트 캡처 이미지, 커스텀 SCSS·스크립트
  - `_config.yml` — 사이트 메타데이터, SEO·Sitemap·Pretendard 타이포그래피 설정

```bash
# 로컬 미리보기
bundle exec jekyll serve --livereload
```

---

**Maintained by** [이동옥 (ldk-hub)](https://github.com/ldk-hub) · `orm6711@gmail.com`
