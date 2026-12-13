---
layout: single                 
title: "개발자 소개"
permalink: /about/
excerpt: "핵심 비즈니스를 책임지는 9년 차 시니어 백엔드 엔지니어 — 캐시 장애 격리, 실행계획 기반 DB 튜닝, 인가 보안, 데이터 정합성"
toc: true                      
toc_sticky: true             
author_profile: true          
classes: wide                  
---

# 👨‍💻 개발자 소개

**핵심 비즈니스를 책임지는 9년 차 시니어 백엔드 엔지니어 — 캐시 장애 격리, 인가 보안, 데이터 정합성**

소프트웨어 전 생명주기에서 **시스템 가용성**과 **데이터 정합성**을 최우선 가치로 두는 9년 차 백엔드 엔지니어 이동옥입니다.  
초기 금융권(**코스콤**)에서 체결 엔진·미들웨어 모니터링을 통해 거래 데이터 정합성과 저지연 통신 안정성을 체득했고, 온프레미스 인프라의 클라우드(MS Azure) 및 데이터베이스(Oracle ➔ PostgreSQL) 전면 마이그레이션(**LG D&O**)을 거쳐, 현재 **NHN DATA**에서 글로벌 메신저 마케팅 자동화 SaaS(**SocialBiz**, KR·JP) 백엔드 핵심 개발자로 재직 중입니다.

서비스 초기 론칭부터 신규 캠페인 관리 서비스(2026.09 배포) 출시까지 3년 10개월간 **백엔드 3인 중 1인으로서 팀 전체 PR의 약 35%(440건 작성·381건 머지)와 동료 PR 360건 심층 리뷰**를 주도하며 핵심 도메인 설계부터 운영까지 책임졌습니다. 또한 개인 개발 환경에 **Claude Code·MCP 엔지니어링 하네스**를 구축하고 자율 AI 기술 큐레이션 플랫폼 **[AI위클리](https://ldk-hub.github.io/ai-weekly/)**를 1인 기획·개발·운영하고 있습니다.

---

## ⚡ 3초 핵심 엔지니어링 요약 (Executive Summary)

| 핵심 영역 | 당면 과제 (Problem) | 아키텍처 설계 및 해결책 (Engineering Solution) | 실측 성과 및 운영 임팩트 (Impact) |
| :--- | :--- | :--- | :--- |
| **🛡️ 장애 격리 & 가용성** | 데이터 누적으로 인한 목록 조회 API 지연(7~9초) 및 캐시 도입 시 단일 장애점(SPOF) 전이 위험 | • **커스텀 `CacheManager` & 백그라운드 헬스체크** 설계<br>• Redis 타임아웃/연결 실패 시 즉시 **`NoOpCache`(DB 직접 조회)**로 자동 폴백, 복구 감지 시 무중단 재활성화<br>• 외부 플랫폼(Meta oEmbed) 호출 한도·약관 제약 대응 **전역 레이트리밋 Fail-Open** 설계 | • 목록 API 응답 **7~9초 ➔ 0.3초 단축** (개발 환경 실측)<br>• 캐시 서버 다운 모의 테스트 장애 전파 **0건**<br>• 외부 API 한도 초과 시에도 캠페인 생성 중단 **0건** |
| **🚀 실행계획 기반 DB 튜닝 & 배치 현대화** | 통계 차트 집계 및 페이징 `COUNT(*)` 쿼리의 풀 테이블 스캔으로 인한 DB CPU·커넥션 점유 급증 | • MySQL **`EXPLAIN` 실행계획 정밀 분석** 및 카디널리티 기반 복합·커버링 인덱스 재설계<br>• 무중단 온라인 DDL(**`ALGORITHM=INPLACE, LOCK=NONE`**) 적용 및 대량 삭제 Native Bulk 전환<br>• 단일 서버 크론을 **AWS EventBridge + Spring Batch 5** 청크 처리 구조로 전환 | • 차트 쿼리 스캔 행 수 **약 1/30 축소**<br>• 시스템 내 동일 페이징 풀스캔 병목 **8개소 일괄 정비**<br>• 통계 전용 API 무중단 전환 및 **레거시 약 3,800줄 제거** |
| **🔒 멀티테넌트 인가 보안 & 데이터 무결성** | B2B SaaS 환경의 파라미터 조작(IDOR) 위협 차단, 전사 모의해킹 통과 및 동시 가입 경쟁 조건 방어 | • 컨트롤러 진입 전 리소스 소유권·세션을 일괄 검증하는 **단일 인가 인터셉터 계층** 구축<br>• JPA `AttributeConverter` 기반 민감 개인정보 **AES-256 컬럼 투명 암호화**<br>• 동시 가입 **TOCTOU DB 제약 차단**, 일회성 서명 토큰(재전송 방어), OTP 무작위 대입 레이트리밋 | • 전사 보안검수 및 모의해킹 지적사항 **전수 해소**<br>• 신규 캠페인 관리 서비스(2026.09 배포) 인증·소재 격리(`REQUIRES_NEW`) 및 **단위테스트 95개** 검증 |
| **🤖 AI 엔지니어링 하네스 & 금융/클라우드 기반** | 요구사항 분석부터 테스트·코드 리뷰까지의 품질 표준화 및 이종 시스템(C++/Java, Oracle/PG) 간 정합성 보장 | • 개인 개발 환경 **Claude Code·MCP 엔지니어링 하네스**(도메인 스킬 10종·자동화 훅 4종) 구축<br>• 코스콤 **C++ 체결엔진 ↔ Java 미들웨어 JNI 연동** 및 구간별 트랜잭션 추적 웹 구축<br>• LG D&O **MS Azure HA 아키텍처** 및 **Oracle ➔ PostgreSQL** PL/SQL 표준 SQL 재작성 | • 팀 전체 PR 약 35%(**440건 작성·381건 머지**), 동료 PR **360건 리뷰**, 사내 위키 **70페이지+** 문서화<br>• **[AI위클리](https://ldk-hub.github.io/ai-weekly/)** 6대 메인 탭(30초 브리핑·630개 활성 OSS·Benchmarks 2.0 콕핏) 무인 자동화 및 `tokentab` 공급망 악성코드 정적 차단 |

---

## 🛠 핵심 직무 스킬 (Tech Stack)

| 분류 | 상세 기술 스택 |
| :--- | :--- |
| **Backend & Architecture** | `Java 17`, `Spring Boot 3.1~3.5.6`, `Spring Security`, `Spring Data JPA / Hibernate`, `QueryDSL 5`, `Spring Batch 5`, `Spring Cache`, `WebClient / Reactor`, `MyBatis`, `Gradle Kotlin DSL (Multi-Module)` |
| **Database & Cache** | `MySQL / MariaDB`, `PostgreSQL (pgvector)`, `Oracle`, `Redis / AWS ElastiCache (Valkey)`, `HikariCP`, `Flyway`, `온라인 DDL (INPLACE/LOCK=NONE)`, `EXPLAIN 실행계획 튜닝` |
| **Cloud & DevOps** | `AWS (ECS, S3, ElastiCache, EventBridge, SES, Secrets Manager)`, `MS Azure (L4 LB, HA)`, `Docker`, `Linux`, `GitHub Actions`, `Jenkins` |
| **Security & External Auth** | `IDOR 단일 인가 인터셉터`, `AES-256 컬럼 암호화`, `JWT (HttpOnly)`, `HMAC 서명 토큰`, `Google OAuth2`, `LINE OAuth2.1 / OIDC`, `Naver OAuth`, `Meta Graph API (Webhook / oEmbed)` |
| **Testing & Observability** | `JUnit 5`, `Mockito`, `AssertJ`, `SpotBugs`, `Prometheus`, `Grafana`, `Spring Actuator`, `JEUS / WebToB` |
| **AI & Frontend (Sub)** | `Claude Code / MCP 하네스`, `Spring AI`, `Node.js`, `Nuxt 3 / Vue 3`, `React / Next.js`, `TypeScript`, `Konva.js (2D Canvas)` |

---

## 🧑‍💼 경력 사항 (Professional Experience — 4개사, 약 9년)

### 1. NHN DATA (2022.12 ~ 재직중)
**SocialBiz개발팀 (데이터솔루션개발팀) · 선임연구원**  
*글로벌 인스타그램 DM 마케팅 자동화 SaaS(SocialBiz, KR·JP) 백엔드 핵심 개발 (BE 3인 중 1인 · 팀 내 PR 비중 약 35% 담당)*

- **Redis 캐시 도입 및 무중단 장애 격리 아키텍처 설계**
  - 서비스 이용 데이터 누적으로 지연되던 목록 조회 API 응답속도를 **7~9초에서 0.3초로 단축** (개발 환경 실측, PR 기재)
  - 캐시 서버 장애가 전체 서비스 장애(SPOF)로 전이되지 않도록 연결 실패 시 **`NoOpCache`(DB 직접 조회)로 즉시 자동 전환**하고, 백그라운드 헬스체크로 복구 감지 시 실시간 자동 재연결하는 커스텀 캐시매니저 구현
- **실행계획(EXPLAIN) 기반 쿼리 튜닝 및 배치 현대화**
  - MySQL `EXPLAIN` 실행계획 정밀 분석 및 복합·커버링 인덱스 재설계로 대시보드 차트 쿼리 스캔 행 수 **약 1/30 축소**
  - 무중단 온라인 DDL(`ALGORITHM=INPLACE, LOCK=NONE`) 적용, 페이징 카운트 풀스캔 병목 조치 후 시스템 전수 조사로 **동일 안티패턴 8개소 일괄 정비**, 대량 삭제 Native Bulk 전환
  - 단일 서버 크론 작업을 **AWS EventBridge + Spring Batch 5** 기반 청크 처리 및 재시도 구조로 전환, DB 커넥션 풀(HikariCP) 실측 기반 재설계
- **1~3depth 성과 대시보드 구축 및 통계 전용 API 무중단 전환**
  - 발송·소재·팔로워 1~3depth 분석 API 및 소재 수정 시에도 일관성을 유지하는 통계용 고정 식별자 설계, DB(UTC)와 JVM(KST) 타임존 정규화
  - 레거시와 신규 통계 모듈을 병행 운영하며 병렬 QA로 데이터 정합성을 검증한 뒤 무중단 전환 완료(**레거시 코드 약 3,800줄 제거**)
- **객체 참조 인가(IDOR) 방어 및 전사 보안 검수 대응**
  - 멀티테넌트 SaaS 환경에서 파라미터 조작을 통한 타 고객사 리소스 접근을 원천 차단하는 **단일 인가 인터셉터 계층** 설계 및 표준화
  - 회원·파트너·관리자 민감 개인정보 대상 JPA `AttributeConverter` 기반 **AES-256 컬럼 투명 암호화** 전면 적용
  - 전사 모의해킹 및 보안검수 지적사항 전수 해소: 일회성 서명 토큰(재전송 공격 차단), OTP 무작위 대입 레이트리밋, 파일 업로드 검증, 내부 API 보호(API Key·IP 허용목록·감사 로그)
- **신규 캠페인 관리 서비스 BE 구축 (2026.09 운영 배포) 및 회원체계 개편**
  - 신규 서비스 스켈레톤 구축, **JWT HttpOnly 보안 쿠키 인증 및 휴대폰·이메일 OTP(캐시 장애 시 DB 자동 폴백, 단위테스트 95개)** 구현
  - 이벤트 기반 소재 자동 비활성화 시 **`REQUIRES_NEW` 트랜잭션 분리**로 상태 정합성 보장 및 이미지 스토리지 분리·정리 배치 설계
  - 회원체계 개편: 이메일 가입·계정찾기·탈퇴 이력 보존 재가입, **DB 제약조건 기반 동시 가입(TOCTOU) 차단**, 계정 탈취(Account Takeover) 방어를 위한 동일 이메일 소셜 계정 수동 연동 원칙 수립
- **외부 API 제약 극복, 코어 도메인(자동답장·어드민·파트너스) 및 멀티 소셜 인증 구축**
  - **oEmbed 기반 게시물 노출 판정(2026.09 운영)**: 외부 플랫폼 호출 쿼터 및 판정 결과 DB 영구 저장 금지 약관 아래 **전역 레이트리밋 Fail-Open(비차단 통과)** 아키텍처 설계 및 BE·FE 직접 구현
  - **인스타그램 자동답장 코어 도메인(변경 PR의 75% 작성)**: DM·FAQ·스토리·게시물 댓글 자동응답, 다중 답장 로테이션, 키워드 필터, 팔로워 타겟팅, 예약발송 파이프라인 전담 개발
  - **멀티 소셜 로그인 모듈화**: 기존 페이스북 전용 인증을 플랫폼 전략 구조로 일반화하고 **Google OAuth2, LINE OAuth2.1/OIDC(코드 교환·자동 갱신·idToken), Naver OAuth** 클라이언트 모듈 신설
  - **사내 통합 어드민 모듈 신설 및 파트너스 프로그램 BE**: Spring Security 세션 인증, QueryDSL 다조건 통합검색·개인정보 마스킹·대리 로그인 구축, 파트너 정산서류 S3 다중 업로드 및 신분증 기한 경과 자동 파기 배치 구현
- **코드 품질, 장애 대응 및 개인 AI 엔지니어링 하네스 구축**
  - 자동 DM 미발송 장애 당일 정상화 및 전수조사 기반 KR·JP 핫픽스 배포, 고객문의 개발 에스컬레이션 담당 및 반복 문의의 기술 과제화, 운영 데이터 실측 기반 저효율 기획안 폐기 근거 제시
  - Spring Boot `3.1 ➔ 3.5.6`, Meta Graph API `v18 ➔ v24`, AWS SDK S3 `v1 ➔ v2`, Gradle `8.11` 버전 업그레이드 전담
  - 개인 개발 환경에서 요구사항 분석 ➔ 설계 ➔ 구현 ➔ 단위테스트 ➔ PR 초안을 연결한 **Claude Code·MCP 엔지니어링 하네스(도메인 스킬 10종·자동화 훅 4종, AI 보조 리뷰 38건 교차 검증)** 구축 및 동료 PR **360건** 심층 코드 리뷰, 사내 위키 **70페이지 이상** 문서화

---

### 2. (주)코스콤 (2020.12 ~ 2022.12)
**시장인프라부 기반기술팀 · 대리**  
*증권 시장 핵심 인프라 모니터링 시스템 구축 및 금융 미들웨어 운영*

- **금융 메시지 통신 미들웨어 모니터링 웹 시스템 구축**
  - Tech: `Java`, `Spring Boot`, `Spring Security`, `JPA`, `PostgreSQL`, `C++ Middleware Queue`
  - C++ 저지연 체결 엔진과 Java 서비스 간 미들웨어 메시지 큐 통신 구간별 트랜잭션 추적 및 실시간 상태 모니터링 웹 시스템 개발
  - 이종 시스템 구간별 처리 가시성을 확보하여 장애 발생 시 원인 규명 시간을 단축하고 금융 거래 데이터 정합성 보장
- **금융 클라우드 전환 대비 SaaS 매칭엔진 검증 POC 주도**
  - Tech: `Java`, `Spring Boot`, `JNI`, `C++ 매칭엔진`, `Vue.js`
  - 차세대 클라우드 전환 타당성 검증을 위한 증권 코어 매칭엔진의 Java 환경 성능 벤치마크 및 신뢰성 검증 주도
  - C++ 매칭엔진과 Java 미들웨어 간 **JNI 연동 모듈 개발**, 메모리 버퍼 및 통신 오버헤드 최적화 수행
  - 풀스택 가상 체결 시뮬레이션 환경 구축을 통한 극한 부하 테스트 및 매칭엔진 정합성 검증 완수
- **증권 계정계 미들웨어 서버 운영 및 안정화**
  - 증권 계정계 미들웨어(`JEUS`, `WebToB`) 운영 및 주식시장 시스템 상시 관제
  - 리눅스 환경 서버 리소스 모니터링 및 주기적 커널·JVM 튜닝을 통한 무중단 금융 서비스 지원

---

### 3. LG D&O (구 LG 에스앤아이코퍼레이션) (2018.08 ~ 2020.05)
**IOC 통합운영센터 · 주임 매니저**  
*스마트 빌딩 실시간 관제 시스템 개발 및 전사 인프라·DB 클라우드 마이그레이션*

- **온프레미스 인프라의 MS Azure 클라우드 전면 마이그레이션**
  - Tech: `MS Azure`, `L4 Load Balancing`, `WAF`, `Shared Storage`, `Linux`
  - 노후화된 온프레미스 인프라를 **MS Azure 클라우드로 전면 이관**하고 고가용성(HA) 아키텍처 재설계
  - 트래픽 분산을 위한 L4 로드밸런싱, WAF 보안 정책, 서버 이중화 및 공유 스토리지 체계 구축으로 자동 페일오버 및 운영 안정성 확보
- **엔터프라이즈 데이터베이스 마이그레이션 (Oracle ➔ PostgreSQL) 및 쿼리 최적화**
  - Tech: `Oracle`, `PostgreSQL`, `PL/SQL`, `Java`, `Spring Boot`, `JPA`, `MyBatis`
  - 상용 DB 라이선스 비용 절감을 위해 **Oracle에서 PostgreSQL로 데이터베이스 전면 마이그레이션** 수행
  - Oracle 종속적인 PL/SQL 저장 프로시저 및 특화 함수를 PostgreSQL 표준 SQL과 함수로 전면 재작성하고 쿼리 리팩토링·튜닝으로 처리 성능 개선
- **IoT 기반 실시간 통합 관제 시스템 풀스택 개발**
  - 빌딩 내 화재수신반 실시간 조작감시 시스템 구축 및 스마트오피스 환경 IoT 센서 연동 미들웨어 개발
  - 긴급 상황 발생 시 조작 감시 및 SMS 상황 전파 자동화 API와 반응형 통합 관제 대시보드 개발

---

### 4. 한국상조공제조합 (2016.01 ~ 2017.04)
**전산팀 · 사원**  
*통합정보시스템 공제 계약 관리 모듈 개발 및 온프레미스 인프라 운영*

- **전자정부 프레임워크 기반 통합정보시스템 구축 및 업무 로직 개발**
  - Tech: `Java`, `Spring (전자정부 프레임워크)`, `MyBatis`, `Oracle`, `JEUS / WebToB`, `OZ Report`
  - 공제 계약 관리, 담보금 정산 및 증서 발급 모듈 개발로 수작업 정산 오류를 방지하고 업무 처리 효율성 증대
  - 대외 연계 SMS 알림 발송 모듈, `OZ Report` 기반 공제 계약 서류 자동 출력 파이프라인 및 소켓 통신 모듈 운영
- **IDC 온프레미스 인프라 정기 점검 및 무중단 운영 지원**
  - IDC 센터 물리 서버 정기 점검 및 서버 리소스(CPU, 메모리, 디스크) 상시 모니터링 수행
  - 데이터베이스 일일 정기 백업 및 배치 스케줄러 점검을 통한 데이터 무결성 유지 및 장애 대응

---

## 📁 대표 엔지니어링 포트폴리오 쇼케이스

1. **[AI위클리 (AI Weekly)](https://ldk-hub.github.io/ai-weekly/)** *(2026.07 ~ 현재 · MIT 오픈소스 포크 후 1인 기획·개발·운영 · 467+커밋 · 운영비 0원)*  
   - **핵심 설계**: 10매체·4채널 시드 Scrapling 최우선 스텔스 수집(+세션 폴백)과 요약 분리, 사실 필드 Hard Override(메타 변조 0건), 14종 설치 진입점 정적 스캐너(`scan-install-entry.js`)로 `tokentab` 원격 C2 드로퍼 실제 차단, `--validate` 품질 게이트 및 단위 테스트 13/13 PASS.
   - **라이브 서비스**: `⚡ 30초 브리핑` · `🧩 인기 플러그인(Rising/Classic)` · `📰 AI 뉴스(일 18건·누적 82일 1,368건)` · `💬 소셜 피드(누적 26일 469건)` · `📈 스타보드(630개 활성·130일 원장)` · `📊 점유율·성능(3출처 평균·19모델 파레토 콕핏·1:1 비교)` · `🎡 위클리랜드 3D`.
   - 🔗 [라이브 서비스](https://ldk-hub.github.io/ai-weekly/) · [30초 브리핑](https://ldk-hub.github.io/ai-weekly/briefing) · [GitHub 저장소](https://github.com/ldk-hub/ai-weekly) · [기술 구축·운영기](/project/ai/ai-weekly-review/)

2. **[bmad-2d-monitor](https://github.com/ldk-hub/bmad-2d-monitor)** *(2026.04 ~ 현재 · 1인 아키텍처 설계 및 풀스택 구현)*  
   - **핵심 설계**: Konva.js 2D Canvas 60FPS 렌더링 파이프라인(DOM 리플로우 병목 해소), 2.5D 동적 Y-Sorting 깊이 정렬, FSM 기반 자율 에이전트 상태 동기화, Spring AI & PostgreSQL `pgvector` 기반 사고 로그 벡터 유사도 검색.
   - 🔗 [GitHub 저장소](https://github.com/ldk-hub/bmad-2d-monitor) · [시스템 아키텍처 리뷰](/project/ai/bmad-ai-monitor-system/) · [프론트엔드 엔진 분석](/project/ai/bmad-ai-monitor/)

3. **[엔터프라이즈 실시간 통합 대시보드 (DashBoard)](https://github.com/ldk-hub/DashBoard)**  
   - **핵심 설계**: 이기종 DB(Oracle ➔ PostgreSQL) 이관 및 ORM 전환(MyBatis ➔ JPA `Fetch Join` N+1 최적화), 서드파티 API Spring Boot Proxy 캡슐화(CORS 해결), `SpotBugs` 정적 보안 취약점 패치 및 WebSocket 실시간 자원 관제.
   - 🔗 [GitHub 저장소](https://github.com/ldk-hub/DashBoard) · [마이그레이션 & 최적화 리뷰](/대시보드/realtime_system/)

4. **[AI 해커톤 — AI SNS Coach]** *(2026.03)*  
   - 소상공인용 인스타그램 콘텐츠·DM 생성 서비스. FE·UI 주도(`Next.js 16`, `Tailwind`, `shadcn/ui`), 영상 생성 API의 FE·DB 통합 및 비용 산출 파이프라인 구현(팀 커밋 328건 중 본인 54건).

---

## 📜 자격증 및 학력·교육 (Certifications & Education)

### 자격증 (Certifications)
- **정보처리기사** | 한국산업인력공단 (2015.05)
- **컴퓨터활용능력 1급** | 대한상공회의소 (2014.07)

### 학력 (Education)
- **국가평생교육진흥원 학점은행** | 컴퓨터공학과 학사 졸업 (2013.06 ~ 2014.08)
- **수원과학대학교** | 컴퓨터정보과 전문학사 졸업 (2008.03 ~ 2013.02)
- **경기영상과학고등학교** | 졸업 (2005.03 ~ 2008.02)

### 직무 교육 (Professional Training)
- **패스트캠퍼스 비즈니스 (The Red)** : 코드리뷰, 리팩토링, TDD 실무 과정 (2024.06)
- **인프런 (NHN 사내교육)** : Spring Boot & Vue.js 풀스택 실무 과정 (2023.09 ~ 2023.11)
- **인프런 (NHN 사내교육)** : 토비의 스프링부트 - 원리와 활용 (2023.03 ~ 2023.05)
- **(주)코스콤 사내 역량강화 교육** : Spring Cloud MSA 아키텍처 설계 및 DevOps (2020.12 ~ 2022.11)
- **MS Azure 실무자 과정** : 엔터프라이즈 클라우드 아키텍처 (2019)
