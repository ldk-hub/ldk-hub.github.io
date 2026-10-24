---
title: "정보 과잉 시대, 나는 AI로 AI 뉴스를 읽는다 (feat. AI위클리 2.0 UX 대개편 & 벤치마크 탭 신설)"
excerpt: "매일 쏟아지는 AI 뉴스와 오픈소스 도구, 프론티어 모델 점유율·성능을 3초 만에 훑어보는 초압축 정보 구조와 다단계 품질 게이트 파이프라인 구축기"
categories:
  - Project
  - AI
tags:
  - AI
  - 사이드프로젝트
  - ClaudeCode
  - 트렌드
  - UX개편
  - 자동화
  - 아키텍처
  - 데이터파이프라인
  - 포트폴리오
header:
  teaser: /assets/images/ai-weekly/news-v2.png
last_modified_at: 2026-10-24T22:00:00+09:00
sticky: true
---

## 🛑 프롤로그: "아무리 유익해도 눈에 안 들어오면 끝이다"

매일 아침 눈을 뜨면 새로운 AI 논문과 모델이 쏟아지고, 퇴근할 때쯤이면 어제 배운 프롬프트 기법과 워크플로우가 구식이 되어버리는 시대입니다. 

Hacker News, GeekNews, Reddit, GitHub, Hugging Face Daily Papers, Bluesky... 정보의 출처는 넘쳐나는데, 정작 개발자로서 내 업무와 기술적 성장에 **'진짜 필요한' 엑기스**만 걸러내기란 쉽지 않습니다. 결국 북마크만 잔뜩 쌓아두고 *"나중에 읽어야지"* 하며 스크롤만 넘기다 피로에 지쳐버린 경험, 다들 한 번쯤 있으실 겁니다.

글로벌 메신저 마케팅 자동화 SaaS의 백엔드 핵심 도메인과 안정적 운영을 책임지는 9년 차 시니어 백엔드 엔지니어로서, 제가 가장 경계하는 것은 시스템의 기술 부채뿐만 아니라 **'엔지니어의 정보 부채(Information Debt)'**였습니다.

> **"매일 쏟아지는 방대한 AI 뉴스와 오픈소스 도구, 모델 성능 지표를 피로도 없이 한곳에서 스캐닝할 수는 없을까?"**

이러한 문제의식에서 출발하여, MIT 오픈소스(`weeklaude`)를 포크한 뒤 1인 기획·설계·개발로 24시간 무중단 자동 운영되는 기술 신호 큐레이션 플랫폼 **[AI위클리 (AI Weekly)](https://ldk-hub.github.io/ai-weekly/)**를 구축하여 운영해오고 있습니다.

하지만 매일 수집과 배포를 거듭하며 한 가지 뼈아픈 사용자 피드백에 직면했습니다:

> **"모든 내용이 알차고 좋은 건 알겠는데... 텍스트가 빽빽해서 출퇴근 모바일 화면에서 눈에 확 들어오지 않는다!"**

바쁜 개발자들에게 절실했던 것은 장황한 기사 전문이 아니라, **"3초 만에 핵심 요점을 스캐닝하고, 깊게 알고 싶을 때만 펼쳐보는 초압축 정보 구조(Progressive Disclosure)"**였습니다. 

이에 따라 **5대 핵심 탭(인기 플러그인 · AI 뉴스 · 스타보드 · 라운지 · 점유율/성능)**의 정보 계층과 UI를 대수술한 **AI위클리 2.0 전면 개편**을 단행했습니다.

---

## 🚀 AI위클리 2.0, 무엇이 어떻게 달라졌을까?

AI위클리는 사람의 수동 개입 없이 **결정적 데이터 수집(Deterministic Collection)**과 **자율 AI 에이전트(Claude Code)**가 유기적으로 맞물려 돌아가는 '종합 AI 기술 동향 대시보드'입니다.

사용자가 사이트에 접속했을 때 1초의 인지 부하 없이 직관적인 기술 인사이트를 얻어갈 수 있도록 **5개 핵심 탭**과 전역 UX를 재설계했습니다.

---

### 1. 🧩 인기 플러그인 (홈): "원형 체크 불릿 & 원클릭 미니 CLI 설치 칩"

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/ai-weekly/plugins-v2.png" alt="개편된 인기 플러그인 화면 캡처" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.12); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ [인기 플러그인] 원형 체크 불릿, #01~#03·신상 스티커, 원클릭 미니 CLI 설치 칩</div>
</div>

Claude Code 생태계에서 수많은 스킬과 MCP 도구들이 쏟아지지만, 실제로 프로덕션에서 신뢰할 수 있는 도구를 발굴하기란 쉽지 않습니다.

- **직관적인 3종 순위 스티커 (`#01`, `#02/#03`, `신상`) & 한국어 지원(`KR`) 칩**:
  - 복잡한 배지 대신 데이터 순위 기반의 `#01~#03` 및 `신상` 스티커로 시각적 위계를 정리하고, 한국어 지원 도구는 카테고리 옆 `KR` 칩으로 표시했습니다.
- **원형 체크포인트 불릿 (`✓`)**:
  - 각 도구의 3대 핵심 차별점을 주황색 체크 불릿으로 구조화하여 도구의 쓰임새가 한눈에 읽힙니다.
- **원클릭 미니 CLI 설치 칩 (`❯ /install ...`)**:
  - 카드 하단의 터미널 스타일 칩을 탭하면 즉시 클립보드에 설치 명령어가 복사되어 Claude Code 창에 바로 붙여넣을 수 있습니다.
- **🔥 이번 주 뜨는 (Rising 20선) & ⭐ 이미 유명한 (Classic) + `⭐ 저장` 북마크**:
  - 주간 성장률과 커뮤니티 버즈를 종합 분석한 4축 코호트 스코어링으로 도구를 선별하며, 관심 있는 도구는 브라우저에 즉시 북마크(`⭐ 저장`)할 수 있습니다.

---

### 2. 📰 AI 뉴스: "3초 스캐닝 3대 포인트 배지 & 아코디언 심층 해설"

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/ai-weekly/news-v2.png" alt="개편된 데일리뉴스 화면 캡처" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.12); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ [AI 뉴스] 3대 핵심 포인트 넘버 배지 및 접이식 심층 해설 카드 UI</div>
</div>

- **주황색 3대 핵심 포인트 넘버 배지 (`1`, `2`, `3`)**:
  - `비용 역설 :`, `발생 원인 :`, `실무 시사점 :` 등 앞머리 핵심 키워드를 볼드로 강조하고 전용 넘버 배지를 부여하여 3초 만에 전체 이슈의 골자가 잡힙니다.
- **네이티브 `<details>` 아코디언 (Deep-Dive)**:
  - 5~10문장에 달하는 심층 기술 배경 해설은 기본적으로 접어두어 카드 높이를 슬림화하고, 더 깊이 알고 싶은 기사만 펼쳐볼 수 있게 했습니다.
- **기술 신호 6축 분류 & 8개 매체 균형 수집**:
  - GeekNews, Hacker News, AI타임스, Reddit, GitHub, Bluesky, X, HF Daily Papers에서 수집한 소식을 `모델 출시(model)`, `제품 기능(product)`, `개발자 도구(devtool)`, `개인 오픈소스(oss)`, `연구/논문(research)`, `실무 활용(practice)` 6축으로 분류하고 그리드/리스트 뷰 전환(`☷`) 및 `⭐ 저장` 모아보기를 지원합니다.

---

### 3. 📈 스타보드: "620개 오픈소스 3체급(헤비·미들·라이트) 리그 & 한국어 요약 박스"

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/ai-weekly/starboard-v2.png" alt="개편된 스타보드 화면 캡처" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.12); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ [스타보드] 620개 오픈소스 리포지토리 주간 모멘텀 및 3대 체급 리그 랭킹</div>
</div>

생태계 내 **620개 핵심 오픈소스**의 일간/주간 성장 궤적을 시계열 원장(`stars_ledger.json`)으로 추적하는 리더보드입니다.

- **3대 체급 리그 정규화 (League System)**:
  - 스타 수 규모에 따라 **`🥊 헤비급(10,000★ 이상)`**, **`🥋 미들급(1,000★ ~ 10,000★)`**, **`🪶 라이트급(1,000★ 미만)`**으로 체급을 구분하여 거대 프로젝트에 가려지지 않고 신생 리포지토리의 성장 속도를 공정하게 비교합니다.
- **한국어 핵심 설명 우선 박스 (`desc_ko`) & 주간 급상승 배지**:
  - 낯선 영문 오픈소스라도 무슨 역할을 하는 도구인지 즉시 파악할 수 있도록 한국어 요약을 상단 강조 박스로 배치하고, 주간 스타 증가 폭(`+N/w`)을 함께 표기합니다.

---

### 4. 💬 라운지 & 5. 📊 점유율·성능 (Benchmarks — NEW)

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/ai-weekly/lounge-v2.png" alt="개편된 AI 라운지 화면 캡처" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.12); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ [라운지] GitHub Discussions &amp; Giscus 기반 무백엔드 커뮤니티</div>
</div>

- **💬 라운지 (`lounge.html`)**:
  - GitHub Discussions 스냅샷(`lounge_latest.json`)과 Giscus를 결합해 별도 백엔드 DB 없이도 자유 대화 스레드와 사이트 전체 최근 댓글을 한곳에서 모아보고 소통할 수 있습니다.
- **📊 점유율·성능 (`benchmarks.html` — 신규 5번째 탭)**:
  - **AI 챗봇 리퍼럴 점유율**: Statcounter 월간 데이터를 기반으로 ChatGPT, Gemini, Perplexity, Copilot, Claude 등의 웹 트래픽 리퍼럴 점유율과 전월 대비 증감(`%p`)을 시각화합니다.
  - **프론티어 LLM 성능 & 가성비 리더보드**: LMArena 종합 선호도 Elo, LMArena 코딩 Elo, OpenRouter 입출력 토큰 단가(`$/1M`) 및 컨텍스트 윈도우를 결합해 **`리퍼럴 1위` · `코딩 최고점` · `선호도 최고점` · `가성비 1위(코딩 상위 절반 중 최저가)`** 4대 요약 칩과 정렬 기능을 제공합니다. 모든 수치는 수집 기준일 및 원본 증빙(`evidence/`)과 함께 투명하게 공개됩니다.

---

## 🛠 엔지니어링 비하인드: "결정적 파이프라인과 다단계 품질 게이트"

단순히 AI 프롬프트에 기사를 던져주고 나온 결과를 맹신하는 방식은 프로덕션 파이프라인에서 치명적인 데이터 오염을 유발합니다. 백엔드 엔지니어로서 저는 **"비결정적(Non-Deterministic) AI 연산과 결정적(Deterministic) 백엔드 파이프라인의 명확한 경계 분리"**를 설계 원칙으로 삼았습니다.

```
[ 8개 글로벌 매체 크롤링 / GitHub GraphQL API / Statcounter·LMArena·OpenRouter ]
                      │
                      ▼ 1단계: 결정적 수집 & 팩트 고정
[ .tmp/candidates.json ] ─── (Stars, 원문 URL, 발행 날짜 Hard Override)
                      │
                      ▼ 2단계: 공급망 보안 진입점 정적 스캔
[ node scripts/plugins/scan-install-entry.js ] ──→ 원격 드로퍼/악성 패키지 격리 차단!
                      │
                      ▼ 3단계: 에이전트 분류 및 한국어 초압축 큐레이션
[ Claude Code 에이전트 큐레이션 ]
                      │
                      ▼ 4단계: 배포 전 CLI 품질 게이트 (단 1건 위반 시 배포 차단)
[ node scripts/news/curate_news.js --validate ]
                      │
                      ▼ 무중단 배포 및 지식 베이스 역동기화
[ Vite 정적 빌드 (0.2초) ──→ GitHub Pages 배포 ──→ 로컬 옵시디언(Second Brain) 자동 동기화 ]
```

1. **결정적 수집기(Deterministic Collector)와 에이전트의 분리**: 웹 크롤링, HTML 파싱, 네트워크 재시도, JSON 스키마 정규화 등 I/O 바운드 작업은 `Node.js` 스크립트로 고정하고, 맥락 분류와 3초 요약 생성만 에이전트에 위임했습니다.
2. **원격 드로퍼 차단 보안 스캐너 (`scan-install-entry.js`)**: 실제로 큐레이션 후보 중 `setup.py`에 도메인 없는 공개 IP를 하드코딩하고 원격 코드를 내려받아 `exec()` 하려던 악성 패키지 등 2건을 탐지하여 설치 진입점 정적 검사기를 도입했습니다.
3. **LLM 환각(Hallucination) 0% 격리 아키텍처**: 사실 메타데이터(Stars, 날짜, URL, 작성자)는 원천 크롤러가 수집한 값으로 강제 덮어쓰기(Hard Override)하여 데이터 왜곡을 원천 차단했습니다.
4. **배포 전 자동 품질 검증 (`--validate`)**: 3대 포인트 요약 포맷, `body_ko` 5~10문장 완결성, 금융/주식/광고성 기사 정규식 필터(`FINANCE_RE`), 매체별 쿼터 균형을 통과해야만 배포됩니다.

---

### 🔗 관련 링크
- **🌐 AI위클리 실서비스**: [https://ldk-hub.github.io/ai-weekly/](https://ldk-hub.github.io/ai-weekly/)
- **📊 AI 점유율·성능 벤치마크**: [https://ldk-hub.github.io/ai-weekly/benchmarks](https://ldk-hub.github.io/ai-weekly/benchmarks)
- **⭐ GitHub 오픈소스 저장소**: [https://github.com/ldk-hub/ai-weekly](https://github.com/ldk-hub/ai-weekly)
- **💼 엔지니어링 포트폴리오**: [https://ldk-hub.github.io/portfolio/](https://ldk-hub.github.io/portfolio/)
- **👨‍💻 개발자 소개 (About)**: [https://ldk-hub.github.io/about/](https://ldk-hub.github.io/about/)
- **📡 통합 RSS 피드**: [feed.xml](https://ldk-hub.github.io/ai-weekly/feed.xml) · [news-feed.xml](https://ldk-hub.github.io/ai-weekly/news-feed.xml)
