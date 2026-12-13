---
title: "Technical Portfolio"
permalink: /portfolio/
layout: single
classes: wide
author_profile: true
toc: false
---

<div class="portfolio-wrapper">

  <!-- 1. HERO SHOWCASE -->
  <section class="pf-hero">
    <div class="pf-tag-pill">Senior Backend Engineer (9 Years) &amp; AI Systems Builder</div>
    <h1 class="pf-hero-title">
      장애를 격리하는 견고한 백엔드 아키텍처와<br>
      무결성 AI 데이터 파이프라인을 설계합니다.
    </h1>
    <p class="pf-hero-desc">
      9년 차 백엔드 엔지니어(NHN DATA · 코스콤 · LG D&amp;O)로서 축적한 <strong>캐시 장애 격리(NoOp 폴백), 실행계획 기반 DB 튜닝, 멀티테넌트 인가 보안</strong> 역량을 바탕으로, 
      <strong>결정적(Deterministic) 수집·검증 파이프라인</strong>과 <strong>Canvas 2D 실시간 시각화</strong>를 결합해 신뢰할 수 있는 프로덕션 시스템을 구현합니다.
    </p>

    <div class="pf-metrics">
      <div class="pf-metric-item">
        <span class="pf-metric-val">9 Years</span>
        <span class="pf-metric-lbl">글로벌 SaaS · 금융 미들웨어 · 클라우드 백엔드</span>
      </div>
      <div class="pf-metric-item">
        <span class="pf-metric-val">7~9s ➔ 0.3s</span>
        <span class="pf-metric-lbl">Redis 캐시 단축 &amp; NoOp 무중단 폴백 (개발 실측)</span>
      </div>
      <div class="pf-metric-item">
        <span class="pf-metric-val">630 OSS</span>
        <span class="pf-metric-lbl">AI위클리 6대 탭·3D 무인 파이프라인 &amp; 공급망 보안 스캔</span>
      </div>
      <div class="pf-metric-item">
        <span class="pf-metric-val">1/30 Scan</span>
        <span class="pf-metric-lbl">EXPLAIN 인덱스 튜닝 &amp; 이종 DB(Oracle➔PG) 이관</span>
      </div>
    </div>

    <div class="pf-quick-links">
      <a href="https://ldk-hub.github.io/ai-weekly/" class="pf-btn pf-btn--primary" target="_blank" rel="noopener">AI Weekly 라이브 방문</a>
      <a href="/about/" class="pf-btn pf-btn--secondary">개발자 소개 &amp; 실무 경력 (/about)</a>
      <a href="https://github.com/ldk-hub" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">GitHub 프로필</a>
      <a href="mailto:orm6711@gmail.com" class="pf-btn pf-btn--secondary">이메일 문의</a>
    </div>
  </section>

  <!-- 2. PROJECT OVERVIEW MATRIX (3-COLUMN RESPONSIVE CARDS) -->
  <div class="pf-section-head">
    <h2 class="pf-section-title">Project Overview Matrix</h2>
    <span class="pf-section-sub">핵심 포트폴리오 3초 요약 매트릭스</span>
  </div>

  <div class="pf-matrix-grid">
    <!-- Card 1: AI Weekly -->
    <div class="pf-mcard">
      <div class="pf-mcard-top">
        <div class="pf-mcard-tag">Autonomous AI Pipeline · Solo Full-Stack</div>
        <h3 class="pf-mcard-title">AI위클리 (AI Weekly)</h3>
        <div class="pf-mcard-role">MIT 오픈소스 포크 후 1인 기획·개발·운영 (2026.07 ~ 현재)</div>
        <ul class="pf-mcard-bullets">
          <li>10매체 결정적 수집(Scrapling 최우선+세션 폴백) + Hard Override(메타 변조 0건) + <code>--validate</code> 게이트</li>
          <li>14종 설치 진입점 정적 스캐너(<code>scan-install-entry.js</code>)로 <code>tokentab</code> 원격 C2 드로퍼 실제 차단</li>
          <li><strong>30초 브리핑</strong> + <strong>Benchmarks 2.0 파레토 콕핏</strong>(3출처 교차검증·19모델) + <strong>630개 활성 스타보드</strong>(130일 원장)</li>
          <li>Obsidian/Pearl 글래스 스킨, Vite 8 SSR/JSON-LD 주입, 3D 위클리랜드 및 옵시디언 역동기화 (<strong>운영비 0원 · 467+커밋</strong>)</li>
        </ul>
      </div>
      <div>
        <div class="pf-mcard-stacks">
          <span class="pf-badge">Node.js</span>
          <span class="pf-badge">Vite 8</span>
          <span class="pf-badge">Scrapling</span>
          <span class="pf-badge">Three.js</span>
          <span class="pf-badge">GitHub Actions</span>
        </div>
        <div class="pf-mcard-actions">
          <a href="https://ldk-hub.github.io/ai-weekly/" class="pf-btn pf-btn--primary" target="_blank" rel="noopener">Live Service</a>
          <a href="/project/ai/ai-weekly-review/" class="pf-btn pf-btn--secondary">기술 개발기</a>
          <a href="https://github.com/ldk-hub/ai-weekly" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">GitHub</a>
        </div>
      </div>
    </div>

    <!-- Card 2: bmad-2d-monitor -->
    <div class="pf-mcard">
      <div class="pf-mcard-top">
        <div class="pf-mcard-tag">2.5D Canvas &amp; Agentic Monitor · Solo Design &amp; Dev</div>
        <h3 class="pf-mcard-title">bmad-2d-monitor</h3>
        <div class="pf-mcard-role">가상 오피스 아키텍처 1인 설계 및 풀스택 개발 (2026.04 ~ 현재)</div>
        <ul class="pf-mcard-bullets">
          <li>수백 개 오브젝트 렌더링 시 DOM 리플로우를 탈피하고 Konva.js 60 FPS 방어</li>
          <li>동적 Y좌표 기반 깊이 정렬(Y-Sorting) 렌더링 파이프라인 자체 구현</li>
          <li>FSM(유한상태기계) 기반 백엔드-프론트엔드 자율 에이전트 애니메이션 동기화</li>
          <li>Spring AI &amp; PostgreSQL <code>pgvector</code> 확장 기반 사고 로그 벡터 유사도 검색 구축</li>
        </ul>
      </div>
      <div>
        <div class="pf-mcard-stacks">
          <span class="pf-badge">Java 21</span>
          <span class="pf-badge">Spring Boot 3.4</span>
          <span class="pf-badge">Spring AI</span>
          <span class="pf-badge">pgvector</span>
          <span class="pf-badge">React 18</span>
          <span class="pf-badge">Konva.js</span>
        </div>
        <div class="pf-mcard-actions">
          <a href="/project/ai/bmad-ai-monitor-system/" class="pf-btn pf-btn--primary">시스템 아키텍처</a>
          <a href="/project/ai/bmad-ai-monitor/" class="pf-btn pf-btn--secondary">프론트엔드 분석</a>
          <a href="https://github.com/ldk-hub/bmad-2d-monitor" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">GitHub</a>
        </div>
      </div>
    </div>

    <!-- Card 3: DashBoard -->
    <div class="pf-mcard">
      <div class="pf-mcard-top">
        <div class="pf-mcard-tag">Enterprise Real-Time System · Backend Architecture</div>
        <h3 class="pf-mcard-title">통합 관제 대시보드</h3>
        <div class="pf-mcard-role">백엔드 코어 아키텍처 설계 및 DB 마이그레이션 (2024 ~ 2025)</div>
        <ul class="pf-mcard-bullets">
          <li>상용 라이선스 절감을 위한 이기종 DB(Oracle ➔ PostgreSQL) 전면 무중단 이관</li>
          <li>JPA 다중 테이블 조인 N+1 쿼리 병목 식별 및 <code>Fetch Join</code> 세밀 튜닝</li>
          <li>Spring Boot Proxy 계층 도입으로 서드파티 외부 API 종속성 캡슐화 및 CORS 해결</li>
          <li>OS별 파일 경로 동적 맵핑 및 <code>SpotBugs</code> 정적 분석 기반 보안 취약점 6건 선제 조치</li>
        </ul>
      </div>
      <div>
        <div class="pf-mcard-stacks">
          <span class="pf-badge">Java 8/17</span>
          <span class="pf-badge">Spring Boot</span>
          <span class="pf-badge">PostgreSQL</span>
          <span class="pf-badge">JPA</span>
          <span class="pf-badge">WebSocket</span>
          <span class="pf-badge">TUI-GRID</span>
        </div>
        <div class="pf-mcard-actions">
          <a href="/대시보드/realtime_system/" class="pf-btn pf-btn--primary">마이그레이션 리뷰</a>
          <a href="https://github.com/ldk-hub/DashBoard" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">GitHub</a>
        </div>
      </div>
    </div>
  </div>

  <!-- 3. DETAILED ENGINEERING STORYTELLING SECTIONS -->
  <div class="pf-section-head">
    <h2 class="pf-section-title">Detailed Engineering Highlights</h2>
    <span class="pf-section-sub">문제 해결 및 아키텍처 심층 분석</span>
  </div>

  <!-- Project 01: AI Weekly -->
  <article class="pf-detail-block" id="-1-ai위클리-20-ai-weekly-20---자율-ai-에이전트--기술-신호-큐레이션-플랫폼">
    <div class="pf-detail-head">
      <span class="pf-detail-num">PROJECT 01</span>
      <h3 class="pf-detail-title">AI위클리 (AI Weekly) — 자율 AI 기술 신호 · 오픈소스 스타보드 · 벤치마크 플랫폼</h3>
      <div class="pf-detail-meta">
        <span class="pf-meta-item">운영 기간: <strong>2026.07 ~ 현재 (MIT 오픈소스 포크 후 1인 기획·개발·운영 · 467+커밋 · 운영비 0원)</strong></span>
        <span class="pf-meta-item">핵심 구성: <strong>6대 메인 탭 (30초 브리핑 · 인기 플러그인 · AI 뉴스 · 소셜 피드 · 스타보드 630개 · Benchmarks 2.0 콕핏) + 위클리랜드 3D</strong></span>
      </div>
      <p class="pf-detail-summary">
        매일 쏟아지는 글로벌 AI 기술 신호와 현장 소셜 피드, Claude Code 생태계 실데이터 스타보드, 그리고 3출처 교차검증 프론티어 LLM 점유율·성능 콕핏을 
        Scrapling 스텔스 수집기와 다단계 품질·보안 게이트(<code>--validate</code> · 14종 진입점 스캔)로 정제해 제공하는 운영비 0원 서버리스 데이터 플랫폼입니다.
      </p>
      <div class="pf-detail-actions">
        <a href="https://ldk-hub.github.io/ai-weekly/" class="pf-btn pf-btn--primary" target="_blank" rel="noopener">실서비스 방문 (Live)</a>
        <a href="https://ldk-hub.github.io/ai-weekly/briefing" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">오늘의 30초 브리핑</a>
        <a href="https://ldk-hub.github.io/ai-weekly/benchmarks" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">Benchmarks 2.0 콕핏</a>
        <a href="/project/ai/ai-weekly-review/" class="pf-btn pf-btn--secondary">기술 구축·운영기</a>
        <a href="https://github.com/ldk-hub/ai-weekly" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">GitHub 저장소</a>
      </div>
    </div>

    <!-- Media Gallery -->
    <div class="pf-media-grid">
      <div class="pf-media-item">
        <img src="/assets/images/ai-weekly/screen_briefing.png" alt="오늘의 30초 브리핑">
        <div class="pf-media-caption">[30초 브리핑] AI 뉴스 스토리 · 프론티어 코딩 vs 월 비용 레이더 · 급상승 도구 Top 3</div>
      </div>
      <div class="pf-media-item">
        <img src="/assets/images/ai-weekly/screen_benchmarks.png" alt="Benchmarks 2.0 파레토 콕핏">
        <div class="pf-media-caption">[점유율·성능] 3출처 평균 점유율 · 19모델 파레토 가격-성능 매트릭스 · 5축 레이더 · 1:1 비교</div>
      </div>
      <div class="pf-media-item">
        <img src="/assets/images/ai-weekly/screen_starboard.png" alt="스타보드 체급별 순위표">
        <div class="pf-media-caption">[스타보드] 630개 활성 OSS (메가 135 · 라이징 157 · 얼리 338) · 130일 실데이터 원장</div>
      </div>
    </div>

    <!-- STAR Highlights -->
    <div class="pf-star-block">
      <div class="pf-star-card">
        <h4 class="pf-star-title">1. Scrapling 최우선 결정적 수집 + 사실 필드 Hard Override로 메타 변조 0건 격리</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            웹 크롤링부터 요약·메타데이터 생성까지 전 과정을 LLM에 위임하면 봇 차단·타임아웃 시 파이프라인이 중단되고 가짜 URL·스타 수·발행일이 섞이는 메타 변조 발생.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            10매체 뉴스·4채널 소셜 수집은 <strong>Scrapling 3단계 스텔스 크롤러(30분 캐시) + 세션 폴백</strong>과 Node.js 결정적 스크립트로 분리하고, 사실 필드(<code>url</code>, <code>publish_date</code>, <code>author_profile</code>)는 원본 수집 JSON으로 <strong>강제 덮어쓰기(Hard Override)</strong>. 7일 크로스데이 중복 필터와 <code>--validate</code> 게이트로 링크 404·메타 변조 0건 달성.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">2. 14종 설치 진입점 공급망 보안 정적 스캐너 (<code>scan-install-entry.js</code>) 도입</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            급상승 오픈소스 중 <code>setup.py</code>나 <code>install.sh</code>에 하드코딩된 외부 C2 IP로 원격 페이로드를 내려받아 <code>exec(compile(...))</code>을 실행하는 공급망 악성 드로퍼 위험 존재.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            14종 설치 진입점과 파생 경로의 5대 위험 패턴(공인 IP·동적 실행·난독화 파이프·<code>curl|bash</code>·파일 읽기 실행)을 정적 분석하고 버전 문자열 오탐을 분리. <strong>실제 수집 후보였던 <code>tokentab/setup.py</code> 원격 C2 드로퍼를 사전 탐지·격리 차단</strong>.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">3. 630개 활성 실데이터 스타보드(130일 원장) &amp; Benchmarks 2.0 3출처 교차검증 콕핏</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            과거 태그 혼입(<code>2026-07-20</code>)으로 14일치 스타 증감이 하루로 뭉개지는 시계열 왜곡과, 단일 LLM 리더보드 편향 및 갱신 중단 지표(<code>swebench.com</code>) 잔존 문제.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            <code>observedDate</code> 재정렬·7일 속도 보정·공백 <code>backfill</code> 격리로 <strong>630개 활성(누적 717개) 3체급(메가 135·라이징 157·얼리 338)</strong> 정합성을 복구. 점유율 3출처(Similarweb·Trakkr·OpenRouter) 합 <code>100% ±0.15</code> 및 리더보드 3곳(LMArena·AA·LiveBench) 편차 <code>&lt;= 0.05</code>·KST TTL(21/30/45일) 게이트 위에 <strong>파레토 가격-성능 2D 매트릭스·5축 레이더·1:1 비교 콕핏</strong> 구축.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">4. 30초 브리핑 · Vite 8 SSR/JSON-LD · 3D 위클리랜드 &amp; 자동화 테스트 13/13 PASS</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            다중 탭에 흩어진 일일 핵심 신호의 탐색 피로도, SPA 정적 사이트의 검색 크롤러 인덱싱 한계 및 무인 배포 회귀 위험.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            <strong>30초 브리핑(<code>/briefing</code>)</strong>과 Obsidian/Pearl 글래스 스킨, 빌드 타임 <strong>SSR 스냅샷·JSON-LD 자동 주입</strong>, 비공개 GA4 어드민(<code>/admin</code>), Three.js+Trystero 3D 위클리랜드를 통합하고 <strong>단위 테스트 11파일 13/13 PASS</strong> 및 코스터 물리엔진 회귀 검증 체계 확립.
          </p>
        </div>
      </div>
    </div>
  </article>

  <!-- Project 02: bmad-2d-monitor -->
  <article class="pf-detail-block" id="-2-차세대-ai-가상-오피스-모니터링-시스템-bmad-2d-monitor">
    <div class="pf-detail-head">
      <span class="pf-detail-num">PROJECT 02</span>
      <h3 class="pf-detail-title">bmad-2d-monitor — 차세대 2.5D 가상 오피스 AI 모니터링 시스템</h3>
      <div class="pf-detail-meta">
        <span class="pf-meta-item">진행 기간: <strong>2026.04 ~ 현재</strong></span>
        <span class="pf-meta-item">담당 역할: <strong>시스템 아키텍처 1인 설계, Canvas 엔진 최적화 및 풀스택 구현</strong></span>
      </div>
      <p class="pf-detail-summary">
        단순 텍스트 기반의 정적인 서버 로그 뷰어를 탈피하여, 다수의 자율 AI 에이전트들이 사고하고 협업하는 과정을 
        16-bit 픽셀아트 기반 가상 오피스 공간에 60 FPS로 실시간 시각화한 지능형 모니터링 플랫폼입니다.
      </p>
      <div class="pf-detail-actions">
        <a href="/project/ai/bmad-ai-monitor-system/" class="pf-btn pf-btn--primary">백엔드 아키텍처 분석</a>
        <a href="/project/ai/bmad-ai-monitor/" class="pf-btn pf-btn--secondary">프론트엔드 Canvas 엔진 분석</a>
        <a href="https://github.com/ldk-hub/bmad-2d-monitor" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">GitHub 저장소</a>
      </div>
    </div>

    <!-- Media Showcase -->
    <div style="margin: 1.5rem 0 2rem;">
      <div class="pf-media-item" style="max-width: 900px; margin: 0 auto;">
        <img src="/assets/images/bmad-monitor-preview.png" alt="2D Virtual Office Monitor Preview">
        <div class="pf-media-caption">[가상 오피스 관제 화면] Konva 2D Canvas 기반 60 FPS 실시간 에이전트 시뮬레이션</div>
      </div>
    </div>

    <!-- STAR Highlights -->
    <div class="pf-star-block">
      <div class="pf-star-card">
        <h4 class="pf-star-title">1. Konva.js 2D Canvas 채택으로 HTML DOM 리플로우 병목 돌파 (60 FPS 방어)</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            수십 명의 에이전트 캐릭터와 수백 개의 오피스 가구 객체를 일반 HTML DOM 엘리먼트로 구성할 경우, 
            애니메이션 틱(Tick)마다 잦은 Reflow/Repaint가 발생하여 브라우저 프레임이 15 FPS 이하로 급락하고 메모리 누수 발생.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            DOM 조작을 전면 배제하고 <strong>Konva.js 기반 2D Canvas 렌더링 파이프라인</strong>으로 전환. 
            스프라이트 캐싱 및 레이어 분리 기법을 적용하여 100개 이상의 동적 오브젝트가 상시 상호작용하는 환경에서도 
            <strong>안정적인 60 FPS 렌더링 유지</strong>.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">2. 2.5D 입체 깊이 표현을 위한 동적 Y-Sorting 알고리즘 자체 구현</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            2D Canvas 공간에서 캐릭터가 책상, 모니터 등 고정 사물 앞뒤로 이동할 때 렌더링 Z-Index가 고정되어 있으면 
            캐릭터가 사물을 뚫고 지나가거나 책상 뒤로 들어갔을 때 사물 위에 겹쳐 렌더링되는 공간적 시각 왜곡 발생.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            모든 동적 캐릭터 및 정적 사물의 지면 접점 실시간 Y좌표를 매 프레임마다 연산하여 렌더링 순서를 동적으로 재배열하는 
            <strong>Y-Sorting(깊이 우선 정렬) 알고리즘</strong>을 구현. 책상 뒤로 숨거나 앞으로 걸어 나오는 자연스러운 2.5D 깊이감(Depth) 재현.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">3. FSM(유한 상태 기계) 기반 자율 에이전트 상태-애니메이션 동기화</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            백엔드에서 비동기로 전달되는 에이전트의 복잡한 사고 상태(Idle, Moving, Working, Thinking, Error)가 
            프론트엔드 렌더링 루프와 즉시 맞물리지 않으면 모션 전환 간 프레임 튐이나 잘못된 애니메이션 상태 고착 현상 발생.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            Zustand 전역 상태 저장소와 연동되는 <strong>FSM(Finite State Machine) 아키텍처</strong>를 설계하여, 
            상태 전이(State Transition) 규칙에 정의된 경우에만 모션을 변경하도록 통제. 상태 변화에 따른 이동 경로 보간 및 스프라이트 전환 결함 차단.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">4. Spring AI &amp; PostgreSQL pgvector 기반 사고 로그 벡터 유사도 검색</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            누적되는 에이전트 사고 로그에서 단순 키워드 매칭(`LIKE`) 방식만으로는 유사한 맥락의 시스템 이상 징후나 에이전트 간 의사소통 오류 패턴을 포착하기 어려움.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            <strong>Spring AI 프레임워크</strong>와 <strong>PostgreSQL pgvector 확장</strong>을 도입하여 에이전트의 사고 로그를 임베딩 벡터로 색인하고, 
            자연어 질의를 통한 <strong>코사인 유사도(Cosine Similarity) 검색</strong>으로 에이전트 오류 맥락을 신속히 추적하도록 구현.
          </p>
        </div>
      </div>
    </div>
  </article>

  <!-- Project 03: DashBoard -->
  <article class="pf-detail-block" id="-3-엔터프라이즈-실시간-통합-대시보드-dashboard">
    <div class="pf-detail-head">
      <span class="pf-detail-num">PROJECT 03</span>
      <h3 class="pf-detail-title">엔터프라이즈 실시간 통합 대시보드 (DashBoard)</h3>
      <div class="pf-detail-meta">
        <span class="pf-meta-item">진행 기간: <strong>2024 ~ 2025</strong></span>
        <span class="pf-meta-item">담당 역할: <strong>백엔드 아키텍처 설계, 이종 DB 마이그레이션 및 풀스택 구현</strong></span>
      </div>
      <p class="pf-detail-summary">
        상용 라이선스 비용 절감을 위한 이기종 데이터베이스 마이그레이션부터 외부 서드파티 API 격리, 
        실시간 서버 시스템 자원 관제까지 백엔드 엔지니어링의 신뢰성과 보안성을 검증한 통합 대시보드 시스템입니다.
      </p>
      <div class="pf-detail-actions">
        <a href="/대시보드/realtime_system/" class="pf-btn pf-btn--primary">마이그레이션 &amp; 최적화 상세 리뷰</a>
        <a href="https://github.com/ldk-hub/DashBoard" class="pf-btn pf-btn--secondary" target="_blank" rel="noopener">GitHub 저장소</a>
      </div>
    </div>

    <!-- Media Showcase -->
    <div class="pf-media-grid">
      <div class="pf-media-item">
        <img src="https://user-images.githubusercontent.com/12209348/71539042-5dd14980-2979-11ea-973a-dc58d91aa385.gif" alt="실시간 자원 모니터링">
        <div class="pf-media-caption">[서버 자원 관제] Sigar &amp; amCharts4 기반 실시간 하드웨어 메트릭 스트리밍</div>
      </div>
      <div class="pf-media-item">
        <img src="https://user-images.githubusercontent.com/12209348/170851816-fd207a88-1003-4120-bb40-73d88d1864f4.gif" alt="실시간 통신 인터페이스">
        <div class="pf-media-caption">[실시간 통신] WebSocket 양방향 브로드캐스팅 인터페이스</div>
      </div>
    </div>

    <!-- STAR Highlights -->
    <div class="pf-star-block">
      <div class="pf-star-card">
        <h4 class="pf-star-title">1. 이기종 DB 마이그레이션 (Oracle ➔ PostgreSQL) 및 JPA N+1 쿼리 최적화</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            상용 Oracle DB의 높은 라이선스 비용 이슈와 레거시 SQL 매핑(MyBatis)의 유지보수 한계 존재. 
            또한 JPA 전환 시 연관 관계 매핑에 따른 N+1 쿼리 발생으로 다중 차트 조회 지연 우려.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            오픈소스 PostgreSQL로 데이터를 전면 이관하고 멀티차트 조회 및 인증 도메인부터 단계적으로 JPA로 전환. 
            연관 관계 조회 구간에 <strong>Fetch Join과 Lazy 로딩 전략을 세밀하게 적용</strong>하여 N+1 쿼리 병목을 해소하고 응답 지연을 단축.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">2. 서드파티 API 종속성 캡슐화 및 브라우저 CORS 충돌 방어</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            브라우저 클라이언트가 외부 날씨·지도 API를 직접 호출할 경우 발생하는 브라우저 동일 출처 정책(CORS) 에러와, 
            외부 서비스 명세 변경 시 프론트엔드 코드가 직접 손상되는 강한 결합도 문제 발생.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            외부 API 호출부를 백엔드 <strong>Service Layer로 캡슐화하고 Spring Boot 프록시(Proxy) 파이프라인</strong>을 구축하여 
            브라우저 CORS 제약을 해소하고 외부 API 변경이 프론트엔드로 전파되지 않는 느슨한 결합(Loose Coupling) 구조 확립.
          </p>
        </div>
      </div>

      <div class="pf-star-card">
        <h4 class="pf-star-title">3. 이기종 OS 파일 경로 종속성 해결 및 SpotBugs 정적 보안 감사</h4>
        <div class="pf-problem">
          <span class="pf-label">Challenge</span>
          <p>
            개발 환경(Windows)과 운영 서버(Linux) 간 파일 구분자 차이로 인해 이미지 로드 오류가 발생하고, 소스코드 레벨의 잠재적 보안 취약점 사전 검증 필요.
          </p>
        </div>
        <div class="pf-solution">
          <span class="pf-label">Engineering Action &amp; Impact</span>
          <p>
            <code>System.getProperty("os.name")</code> 및 Spring <code>ResourceLoader</code>를 활용한 <strong>동적 OS 감지 경로 분기 체계</strong>를 구축하여 환경 종속 오류를 제거하고, 
            <strong>SpotBugs</strong> 정적 코드 분석으로 잠재적 취약점 6건을 선제 패치 및 해외 비정상 IP 차단 인터셉터 적용.
          </p>
        </div>
      </div>
    </div>
  </article>

  <!-- 4. FOOTER NOTE -->
  <div class="pf-footer-note">
    현업(NHN DATA · 코스콤 · LG D&amp;O · 한국상조공제조합) 상세 엔지니어링 성과는 <a href="/about/"><strong>개발자 소개 (/about)</strong></a> 페이지에서 확인하실 수 있습니다.
  </div>

</div>
