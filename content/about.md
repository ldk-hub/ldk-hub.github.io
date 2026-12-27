---
title: "개발자 소개"
description: "9년 차 시니어 백엔드·프로덕트 엔지니어 이동옥 — 실행계획 기반 DB 튜닝, 캐시 장애 격리, 인가 보안, 멀티 스택 완결"
---

금융 인프라(코스콤), 클라우드·DB 이관(LG D&O), 한·일 B2B SaaS(NHN DATA)를 거치며 9년간 가용성과 데이터 정합성을 책임져 온 백엔드·프로덕트 엔지니어 이동옥입니다.

MySQL 실행계획 재설계로 대시보드 차트 스캔 행 수를 약 1/30로 줄인 뒤 Redis `NoOpCache` 자동 폴백을 결합해 개발 환경 기준 목록 응답을 7~9초에서 0.3초로 단축했습니다. 회귀 비용을 실측해 통합 식별자 전환을 의도적으로 보류하고, 생성 컬럼 조건부 `UNIQUE`로 동시 가입 경합을 풀었습니다. Python 연계 서비스, Nuxt 3 화면, AWS 정적 문서 배포까지 출시 병목 없이 완결해 왔으며, 개인 사이드 프로젝트로 운영비 0원 AI 인텔리전스 포털 [AI위클리](https://ldk-hub.github.io/ai-weekly/)를 운영 중입니다.

## 핵심 엔지니어링 요약

| 영역 | 해결한 문제 | 설계 및 조치 | 실측 결과 |
| :--- | :--- | :--- | :--- |
| 장애 격리 · 가용성 | 목록 조회 API 지연(7~9초) 및 캐시 도입 시 SPOF 전이 위험 | 선행 인덱스 튜닝 후 AWS ElastiCache 도입, 커스텀 `CacheManager`로 연결 실패 시 `NoOpCache`(DB 직접 조회) 즉시 우회 및 헬스체크 자동 복구 | 개발 환경 목록 API 응답 **7~9초 -> 0.3초**, 캐시 중단 모의 검증 장애 전파 **0건** |
| 실행계획 DB 튜닝 · 배치 | 차트 집계 및 페이징 `COUNT(*)` 풀스캔으로 인한 DB CPU·커넥션 점유 | MySQL `EXPLAIN` 복합·커버링 인덱스 설계 및 온라인 DDL 반영, 동일 페이징 병목 전수 정비, AWS EventBridge + Spring Batch 5 분리 및 HikariCP 튜닝 | 차트 쿼리 스캔 행 수 **약 1/30 축소**, 페이징 병목 **8개소** 정비, 레거시 **약 3,800줄** 제거 |
| 보안 · 동시성 정합성 | B2B 멀티테넌트 IDOR 위협, 동시 가입 경합, 모의해킹 지적사항 | 단일 인가 인터셉터, MySQL 생성 컬럼 조건부 `UNIQUE`, 일회성 HMAC 서명 토큰, AES-256 컬럼 암호화, 위험수용 공식 결재 | 모의해킹·보안검수 **전수 해소**, 신규 캠페인 서비스 단위테스트 **95개** |
| 멀티 스택 · 외부 API 복원력 | 외부 API 한도·SSRF 위험, 양국 리전 장애 재발 방지, FE·인프라 출시 병목 | Meta Graph API·oEmbed 공식 익명 전환 및 Fail-Open 제어, Python·FastAPI 안정화, Nuxt 3 화면 및 CloudFront OAC·WAF 문서 배포 | 외부 API 한도 초과 시 캠페인 생성 중단 **0건**, 양국 리전 동일 결함 핫픽스 완료 |

## 핵심 기술 스택

| 분류 | 상세 기술 |
| :--- | :--- |
| Backend & Data | `Java 17`, `Spring Boot 3`, `Spring Batch 5`, `Spring Data JPA`, `QueryDSL 5`, `Spring Security`, `Spring Cache`, `WebClient`, `MyBatis`, `MySQL 8`, `MariaDB`, `PostgreSQL (pgvector)`, `Oracle`, `Redis / AWS ElastiCache`, `HikariCP`, `Flyway` |
| Cloud & Security | `AWS (ECS, S3, CloudFront OAC, WAF, EventBridge, SES, Secrets Manager)`, `MS Azure (L4 LB, HA)`, `Terraform`, `Docker`, `Linux`, `GitHub Actions`, `Grafana`, `OAuth 2.1 / OIDC`, `JWT (HttpOnly)`, `HMAC`, `AES-256` |
| Product & Quality | `Python`, `FastAPI`, `SQLAlchemy`, `Alembic`, `TypeScript`, `Nuxt 3`, `Vue 3`, `Pinia`, `React`, `Konva.js`, `JUnit 5`, `Mockito`, `AssertJ`, `SpotBugs`, `JEUS / WebToB` |

## 경력 사항 (4개사, 약 9년)

### NHN DATA (2022.12 ~ 재직중)
`SocialBiz개발팀 (데이터솔루션개발팀)` · `선임연구원`

한국·일본 리전 인스타그램 DM 마케팅 자동화 SaaS(`SocialBiz`) 백엔드 코어 및 멀티 스택 연계 서비스를 개발·운영합니다.

- **실행계획 기반 DB 튜닝 및 배치 분리**: MySQL `EXPLAIN` 분석으로 카디널리티 기반 복합·커버링 인덱스를 재설계하고 온라인 DDL로 무중단 반영해 대시보드 차트 스캔 행 수를 약 1/30로 줄였습니다. 페이징 카운트 풀스캔 병목 조치 후 전체 코드를 점검해 동일 안티패턴 8곳을 일괄 정비하고, 대량 삭제는 `Native Bulk`로 전환했습니다. 단일 서버 스케줄러는 AWS EventBridge + Spring Batch 5 청크 컨테이너 구조로 분리했고 RDS 실측 지표를 기준으로 HikariCP 커넥션 풀과 누수 감지를 재조정했습니다.
- **선행 튜닝 기반 캐시·인증 이중화**: 선행 인덱스 정비로 DB 기저 부하를 먼저 낮춘 뒤 AWS ElastiCache(Redis)를 도입해 개발 환경 기준 목록 API 응답 시간을 7~9초에서 0.3초로 단축했습니다. 커스텀 `CacheManager`로 타임아웃·연결 실패 시 즉시 `NoOpCache` DB 조회로 우회하고, 백그라운드 헬스체크 복구 감지 시 재배포 없이 자동 재활성화합니다. 인증번호 저장소도 Redis 우선·DB 폴백 이중화 패턴으로 설계해 팀 내 인증 경로로 확산했습니다.
- **통계 API 무중단 전환 및 신규 캠페인 모듈**: 소재 문구 수정 후에도 연속된 성과 집계가 유지되도록 통계용 고정 식별자와 UTC 저장 원칙을 일원화했습니다. 구·신 통계 API를 병행 운영하며 실데이터 병렬 QA 검증을 마친 뒤 레거시 약 3,800줄을 무중단 제거했습니다. 별도 JWT `HttpOnly` 쿠키와 조직 경계를 갖춘 신규 캠페인 관리 모듈을 신설해 캐시 폴백 포함 단위테스트 95개를 작성하고, 소재 자동 OFF 도메인 이벤트 리스너, 조직 종료 14일 유예 삭제, S3 소유 prefix 물리 분리를 구현했습니다.
- **회원 동시성·식별자 의사결정 및 다층 보안**: 소셜 로그인을 Authorization Code 서버 교환 방식으로 전환한 뒤, 25곳 이상의 해석 지점 변경 회귀 위험을 실측해 통합 식별자 전환을 의도적으로 보류했습니다. 탈퇴 후 재가입 정책과 동시 가입 경합의 충돌은 외부 OAuth 호출 트랜잭션 분리 + MySQL 생성 컬럼 조건부 `UNIQUE`로 해소했으며, 계정 탈취 방어를 위해 동일 이메일이라도 수동 연동 원칙을 적용했습니다. 경로 변수 단일 `HandlerInterceptor`로 IDOR을 차단하고, 프록시 마지막 홉 IP 허용 목록, 일회성 HMAC 서명 토큰, AES-256 컬럼 암호화, 추천 코드 열거 취약점의 비용 대비 효용 분석 기반 공식 위험수용 결재를 완료해 모의해킹을 전수 해소했습니다.
- **외부 API 복원력, 장애 대응 및 멀티 스택 완결**: 게시물 노출 판정에서 SSRF 위험이 있던 HTML 스크래핑 PoC를 폐기하고 Meta Graph API·oEmbed 공식 익명 호출과 시간당 한도 분산 제어·Fail-Open 연동을 BE·FE에 직접 구현했습니다. 자동응답 DM 미발송 장애를 당일 복구한 뒤 발송 코드 전수 점검으로 KR·JP 양국 리전에 동일 결함 핫픽스를 반영했습니다. Python·FastAPI·SQLAlchemy·Alembic·Terraform 기반 링크 서비스 안정화, 운영 API 문서 차단, E2E Docker 시드 복구, Nuxt 3 화면 구현 및 CloudFront OAC·WAF 정적 DB 문서 사이트 구축까지 출시 병목 없이 완결했습니다.

### (주)코스콤 (2020.12 ~ 2022.12)
`시장인프라부 기반기술팀` · `대리`

- **금융 메시지 통신 미들웨어 모니터링 웹 구축**: C++ 저지연 체결 엔진과 Java 서비스 간 메시지 큐 구간 처리 상태와 지연을 실시간 추적하는 모니터링 웹(Spring Boot, Spring Security, JPA, PostgreSQL)을 개발해 장애 구간 분석 시간을 단축하고 거래 데이터 정합성을 확보했습니다.
- **클라우드 전환 대비 매칭엔진 POC**: C++ 매칭엔진과 Java 미들웨어 간 JNI 연동 모듈을 개발해 메모리 버퍼·호출 오버헤드를 개선하고, Vue.js 기반 가상 체결 시뮬레이션으로 부하 테스트와 정합성 검증을 수행했습니다.
- **증권 계정계 미들웨어 운영**: `JEUS`, `WebToB` 상시 관제 및 Linux 커널·JVM 튜닝을 지원했습니다.

### LG D&O (구 LG 에스앤아이코퍼레이션) (2018.08 ~ 2020.05)
`IOC 통합운영센터` · `주임(계장) 매니저`

- **MS Azure 클라우드 전면 이관**: 노후 온프레미스 인프라를 MS Azure로 이관하고 WAF, L4 로드밸런싱, 서버 이중화, 공유 스토리지 기반 자동 페일오버 고가용성 환경을 구축했습니다.
- **Oracle -> PostgreSQL DB 마이그레이션**: 상용 DB 라이선스 비용 절감을 위해 PL/SQL 프로시저와 특화 함수를 PostgreSQL 표준 SQL·함수로 재작성하고 슬로우 쿼리를 튜닝했습니다.
- **IoT 실시간 관제 개발**: 빌딩 화재수신반 실시간 조작감시 시스템과 긴급 상황 SMS 자동 전파 API, 통합 관제 대시보드를 구축했습니다.

### 한국상조공제조합 (2016.01 ~ 2017.04)
`전산팀` · `사원`

- **전자정부 프레임워크 통합정보시스템 개발**: Spring, MyBatis, Oracle 기반 공제 계약, 담보금 정산, 증서 발급 모듈과 대외 SMS 알림, `OZ Report` 계약 서류 자동 출력 파이프라인을 구축해 수기 정산 오류를 방지했습니다.
- **IDC 온프레미스 운영**: 물리 서버 정기 점검, CPU/메모리/디스크 모니터링, 일일 DB 백업 및 배치 스케줄러 관리를 수행했습니다.

## 대표 사이드 프로젝트

1. **[AI위클리 (AI Weekly)](https://ldk-hub.github.io/ai-weekly/)** (`2026.07 ~ 운영중` · MIT 오픈소스 포크 후 1인 재설계·운영)
   - 운영비 0원 서버리스 4계층 파이프라인, 30초 브리핑, 11매체 데일리 뉴스, 4채널 소셜 피드, 144일 실데이터 스타보드, Benchmarks 2.0 파레토 콕핏(6서비스·21모델·8출처), 3D 위클리 서울(4,600m 1:1 실측 OSM 10개 권역 · 서울 2호선 시뮬레이터), 14종 설치 진입점 공급망 정적 스캐너(`tokentab` 드로퍼 실제 차단).
   - [포트폴리오 상세](/portfolio/) · [기술 구축·운영기](/project/ai/ai-weekly-review/) · [GitHub](https://github.com/ldk-hub/ai-weekly)
2. **[bmad-2d-monitor](https://github.com/ldk-hub/bmad-2d-monitor)** (`2026.04 ~ 운영중`)
   - Konva.js 2D Canvas 60FPS 가상 오피스 모니터링, 동적 Y-Sorting, FSM 상태 동기화, Spring AI + PostgreSQL `pgvector` 사고 로그 벡터 유사도 검색.
   - [시스템 아키텍처](/project/ai/bmad-ai-monitor-system/) · [Canvas 엔진 분석](/project/ai/bmad-ai-monitor/)
3. **[엔터프라이즈 실시간 통합 대시보드](https://github.com/ldk-hub/DashBoard)** (`2024 ~ 2025`)
   - Oracle -> PostgreSQL 이관, JPA `Fetch Join` N+1 최적화, Spring Boot Proxy 외부 API 캡슐화, `SpotBugs` 취약점 6건 패치, WebSocket 실시간 관제.
   - [마이그레이션 리뷰](/대시보드/realtime_system/)

## 학력 · 자격 · 교육

- **국가평생교육진흥원 학점은행** | 컴퓨터공학과 학사 졸업 (`2013.06 ~ 2014.08`, 학점 `74 / 100`)
- **수원과학대학교** | 컴퓨터정보과 전문학사 졸업 (`2008.03 ~ 2013.02`, 학점 `3.57 / 4.5`)
- **경기영상과학고등학교** | 졸업 (`2005.03 ~ 2008.02`)
- **정보처리기사** | 한국산업인력공단 (`2015년 5월`)
- **컴퓨터활용능력 1급** | 대한상공회의소 (`2014년 7월`)
- **직무 교육**: 패스트캠퍼스 The Red(코드리뷰·리팩토링·TDD, 2024.06), 인프런 NHN 사내교육(Spring Boot & Vue.js / 토비의 스프링부트, 2023), 코스콤 사내교육(Spring Cloud MSA·DevOps, 2020.12~2022.11), MS Azure 실무자 과정(2019)
