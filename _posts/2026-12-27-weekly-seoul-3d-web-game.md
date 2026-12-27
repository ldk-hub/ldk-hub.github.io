---
title: "위클리 서울 3D 개발기: 실측 OSM 4,600m 서울시 모델 기반 웹 오픈월드·지하철 2호선 시뮬레이터 구축"
excerpt: "운영비 0원 정적 웹에서 23km×23km 실측 OpenStreetMap 서울(건물 42,500동·도로 29,252개·10개 1:1 HD 권역), 블렌더 PBR 차량 6종, 10게이트 서울 그랑프리, 2호선 43개 역 3D 운전실 시뮬레이터를 구현하며 해결한 Three.js 렌더링·물리·GIS 최적화 기록."
categories:
  - Project
  - Web3D
tags:
  - Three.js
  - WebGL
  - OpenStreetMap
  - Blender
  - 게임개발
  - 위클리서울
  - 성능최적화
  - 아키텍처
header:
  teaser: /assets/images/weekly-seoul/screen_drive_day.png
last_modified_at: 2026-12-27T10:30:00+09:00
---

## 1. 왜 브라우저 안에 23km × 23km 서울을 올렸나

별도 게임 서버나 유료 타일 API 없이 **GitHub Pages 정적 웹(월 운영비 0원)** 위에서 실제 서울 도심을 차로 달리고 지하철 2호선을 직접 몰 수 있다면 어떨까요. [AI위클리(AI Weekly)](https://ldk-hub.github.io/ai-weekly/)의 3D 공간(`/sanctuary`)을 단순 테마파크 프로토타입에서 **실측 OpenStreetMap 기반 오픈월드 게임 「위클리 서울(Weekly Seoul)」**로 확장했습니다.

2026년 12월 15일 첫 서울 지형 커밋 이후 **29개 커밋** 동안 `sanctuary`·`weeklyland` 전용 **35개 JS 모듈(35,276줄)**을 구축했고, 현재 라이브 빌드에서 검증된 3D/오디오 에셋 **61종**과 자동화 회귀 테스트 **8개 스위트**가 통과합니다.

| 실측 도시 스케일 | 1:1 HD 권역 스트리밍 | 주행 · 랠리 · 지하철 | 코드 · 검증 규모 |
| :---: | :---: | :---: | :---: |
| **4,600m (23km × 23km)** | **10개 비중첩 권역** | **차량 6종 · 4노선 79역** | **35모듈 · 35,276줄** |
| OSM 건물 42,500동 · 도로 29,252개 · 교량 18개 | 23,415동 · 15,248도로 · 5,418교차로 (8.00MB) | AI 트래픽 44대 · 10게이트 그랑프리 · 2호선 43역 | 검증 에셋 61종 · 단위 테스트 8/8 PASS |

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/weekly-seoul/screen_title_seoul.png" alt="위클리 서울 3D 풀블리드 타이틀 화면 (2026-12-27 캡처)" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.14); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ 위클리 서울 3D 풀블리드 타이틀 화면 — 좌측 슬림 런처(서울 그랑프리 · 자유 드라이브 · 2호선 운전 시뮬레이터)와 우측 실시간 3D 테헤란로 뷰</div>
</div>

---

## 2. 전체 시스템 아키텍처 & 4계층 파이프라인

브라우저 메모리와 프레임 예산을 지키기 위해 **오프라인 GIS·3D 에셋 베이킹**, **Three.js 비의존 결정적 시뮬 코어**, **스트리밍 PBR 렌더링**, **100dvh 게임 HUD·정적 배포**를 4계층으로 분리했습니다.

```text
[L1. 오프라인 GIS · Blender 5.3 베이킹]
  OpenFreeMap / OSM z14 · Overpass Line 2 rel:4729409 (ODbL)
  fetch_seoul_osm.mjs -> seoul_osm_world.json (4.42MB, 384×384 RLE Landmask)
  bake_seoul_hd_districts.mjs -> 10개 비중첩 HD JSON (8.00MB)
  Blender 5.3 최적화 -> 노로고 PBR 차량 6종+LOD · CC0/MIT 프롭 · HDRI 4종 (총 61종 프로비넌스)
       ↓
[L2. Three.js 비의존 결정적 시뮬 코어 (Node 단위 테스트 직접 검증)]
  CarCollision.js (24m 균일 격자 폴리곤 충돌 · 17교량 가드레일 · 서브스텝)
  SeoulSubwaySim.js (12단 노치 물리 · 초성 검색 · ±cm 정밀 정차 채점)
  SeoulVehicleEngine.js / SeoulRallyEngine.js (드리프트 운동학 · 선분-원 게이트 판정)
       ↓
[L3. Three.js 0.170 스트리밍 · PBR 렌더링 계층]
  3 Eager + 7 Background HD 권역 로더 · 1,450m 거리 컬링 · InstancedMesh
  월드 좌표계 프로시저럴 파사드 + 우레탄 옥상 셰이더 · 야간 안전 PMREM(_nightSafeRT)
       ↓
[L4. 100dvh 게임 HUD · 멀티플레이 · 정적 배포]
  Chakra Petch 전술 글래스 HUD · SVG 듀얼 아크 속도계 · 초성 레이더(M)
  Trystero(WebRTC/Nostr) P2P 채팅 · Vite 8 빌드 타임 SSR 스냅샷·JSON-LD 주입 · GitHub Pages
```

| 핵심 모듈 | 위치 (`site/src/pages/`) | 역할 |
| :--- | :--- | :--- |
| `SeoulMapData.js` | `weeklyland/` | 4,600m 무왜곡 아핀 투영, RLE 랜드마스크, 10개 HD 권역 레지스트리, 한강·샛강 18개 교량 SSOT |
| `SeoulHDDistrictBuilder.js` | `weeklyland/` | 10개 HD 권역 지오메트리 병합(`mergeGeometries`), 공유 도로 텍스처 캐시, `1,450m` 거리 컬링 |
| `SeoulRoadGeometry.js` | `weeklyland/` | 폴리라인 스티칭, 계층별 교차로 클러스터링, `earcut` 백페이스 와인딩 강제, 연석 스냅 |
| `CarCollision.js` | `weeklyland/` | Three.js 비의존 `24m` 균일 격자 건물 폴리곤 충돌, 17교량 가드레일 슬라이드, 수면 오탐 방지 |
| `SeoulVehicleEngine.js` | `weeklyland/` | 블렌더 PBR 차량 6종, `Q` 드리프트·`Shift` 니트로·`Space` 2단 점프, AI 트래픽 44대, GPU 누수 해제 |
| `SeoulSubwaySim.js` | `weeklyland/` | 12단 노치 가감속, 자동운전(`A`), 정차 보조, 초성 역 검색, 정밀 정차 채점 순수 코어 |
| `SeoulSubwayEngine.js` | `weeklyland/` | 4노선 79역 트랙·고가 철교·3D 운전실 TCMS·객실(`Q`)·스크린도어·지하철 출구 렌더링 |
| `SeoulRallyEngine.js` | `weeklyland/` | 10게이트 서울 그랑프리 타임어택, 터보 패드 6종, 선분-원 교차 판정, PB 로컬 저장 |
| `RealisticPBRMaterials.js` | `weeklyland/` | 월드 좌표계 미터법 파사드/옥상 GLSL 셰이더, HDRI 클램핑, 야간 안전 PMREM(`_nightSafeRT`) |
| `SanctuaryAtmosphere.js` | `sanctuary/` | 낮/노을/야간/우천 4종 시간·날씨 대기 원근 안개, 계절 파티클, 절제된 야간 폭죽 플래시 |

---

## 3. 1:1 실측 OSM 서울 도시 모델링과 10개 HD 권역 스트리밍

### 무왜곡 단일 아핀 투영과 `384×384` RLE 랜드마스크

오프라인 베이킹 스크립트(`fetch_seoul_osm.mjs`, `bake_seoul_hd_districts.mjs`)와 런타임(`SeoulMapData.js`)이 정확히 동일한 투영 상수를 공유합니다. 실제 서울 23km × 23km 영역을 **축척 0.20 (1 unit = 5m)**으로 내려 `4,600m` 월드에 매핑해 좌표 이음새나 교량-도로 어긋남을 원천 배제했습니다.

```javascript
// site/src/pages/weeklyland/SeoulMapData.js
export const SEOUL_PROJECTION = {
  originLat: 37.5260,
  originLon: 127.0000,
  mPerLat: 111000,
  mPerLon: 88284,
  scale: 0.20,
  worldSize: 4600,
};
```

- **전체 원장(`seoul_osm_world.json`, 4.42MB)**: 원본 건물 `127,733동`에서 실측 OSM 건물 **`31,000동`**과 빈 도심 블록을 보완하는 2패스 인필 건물 **`11,500동`**을 결합해 총 **`42,500동`**, 도로 세그먼트 **`29,252개`**, 교량 세그먼트 **`1,243개`**, 2호선 순환선 43역(트랙 포인트 `295개`)을 담았습니다.
- **`384×384` RLE Landmask**: 수계 셀(`waterCells: 7,823`)과 공원·산림 셀(`parkCells: 23,108`)을 `landmaskRLE`(`24,244` 엔트리)로 압축해 런타임에 `Uint8Array`로 복원합니다. 한강·샛강·석촌호수·남산·서울숲 지형 조각을 O(1) 조회로 처리합니다.

### 10개 비중첩 1:1 HD 권역 스트리밍 (`8.00MB`)

핵심 상권 10곳은 별도 정밀 JSON으로 분리해 **`eager: true` 3곳(영등포 · 강남·역삼 · COEX·잠실)은 부팅 시 병렬 로드**, 나머지 7곳은 백그라운드로 순차 스트리밍합니다. 매 프레임 `updateAllHDDistrictsCulling(camX, camZ, 1450)`으로 반경 `1,450m` 밖 권역을 일괄 숨겨 GPU 부하를 억제합니다.

| 권역 ID | 권역명 | 로딩 | 건물 수 | 도로 수 | 교차로 수 | 파일 크기 |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `yeongdeungpo` | 영등포 · 문래 · 신길 | Eager | 769 | 802 | 332 | 382.9 KB |
| `gangnam_yeoksam` | 강남 · 역삼 · 서초 | Eager | 2,024 | 1,093 | 438 | 608.7 KB |
| `coex_jamsil` | 삼성 COEX · 잠실 · 석촌호수 | Eager | 3,596 | 1,331 | 496 | 959.9 KB |
| `yeouido_noryangjin` | 여의도 · 노량진 | Bg | 936 | 795 | 281 | 409.7 KB |
| `jongno_gwanghwamun` | 종로 · 광화문 · 경복궁 · 서울역 · DDP | Bg | 3,800 | 3,416 | 1,211 | 1,637.0 KB |
| `seongsu_konkuk` | 성수 · 서울숲 · 건대입구 | Bg | 2,451 | 1,272 | 429 | 748.8 KB |
| `hongdae_sinchon` | 홍대입구 · 합정 · 신촌 | Bg | 2,007 | 1,765 | 529 | 833.8 KB |
| `yongsan_namsan` | 용산 · 이태원 · 남산 | Bg | 3,467 | 1,642 | 536 | 1,072.6 KB |
| `sindorim_sadang` | 사당 · 서울대입구 · 신림 | Bg | 3,800 | 2,332 | 856 | 1,226.6 KB |
| `sindorim_guro` | 신도림 · 대림 · 구로디지털 | Bg | 565 | 800 | 310 | 309.8 KB |
| **합계 (10개 권역)** | **서울 전역 비중첩 HD** | **3+7** | **23,415** | **15,248** | **5,418** | **8.00 MB** |

- **도로·지오메트리 공유**: 10개 권역 모두 `_roadTexCache` 캔버스 도로 텍스처(BRT 양방·일방·간선·보행로)를 공유하고, 아키타입별 `mergeGeometries`로 병합해 드로우콜 증가를 억제합니다.
- **스트레칭 없는 월드 좌표계 파사드 + 한국형 옥상 셰이더**: 임의의 비정형 OSM 건물 폴리곤에서도 창문 텍스처가 늘어나지 않도록 `vArchWorldPos.xz` 기반 미터법 UV를 GLSL에서 계산합니다. 옥상은 선형 알베도 과노출을 막고, 저·중층 건물 일부(높이 `22m` 미만)에 한국 도심 특유의 세이지 슬레이트 우레탄 방수 옥상과 패러핏 줄눈 AO를 절차적으로 입혔습니다.

---

## 4. 게임플레이 3축: 드라이브 · 서울 그랑프리 · 2호선 3D 운전실

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/weekly-seoul/screen_drive_day.png" alt="위클리 서울 3D 낮 테헤란로 주행 화면 (2026-12-27 캡처)" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.14); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ 테헤란로 낮 주행 화면 — 블렌더 5.3 PBR RAY-GT, 10개 HD 권역 건물·중앙차로 파란 버스선, 좌하단 컴팩트 레이더 및 우하단 SVG 듀얼 아크 속도계</div>
</div>

### 블렌더 5.3 노로고 PBR 차량 6종 & 살아있는 도심

차체는 Blender 5.3으로 경량 최적화한 노로고 PBR GLB(플레이어용 하이폴리 + AI 트래픽용 LOD) 6종을 탑재했습니다. 차종별 체급에 맞춘 `DRIVER_SEAT_OFFSETS`로 리깅된 드라이버가 유리 캐노피 안에 클리핑 없이 착석하며, **AI 트래픽 44대**와 **인스턴싱 보행자(영등포 64명 · 서울 전역 96명 · 횡단보도 보행 6명)**가 도심을 채웁니다.

| 차량 ID | 차명 | 스타일 | 일반 최고속도 | 부스트 최고속도 | 특이점 |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `ray-gt` | RAY-GT 패스트백 | 쿠페 | 130 km/h | 170 km/h | 기본 출격 크림슨 레드 GT |
| `seoul-n` | SEOUL-N 쿠페 | 해치 | 130 km/h | 171 km/h | 높은 선회율(`turnRate: 2.55`) |
| `han-v12` | HAN-V12 스파이더 | 슈퍼카 | 140 km/h | 180 km/h | 미드십 최상위 최고속도 |
| `seoul-g` | SEOUL-G SUV | SUV | 110 km/h | 148 km/h | 최상위 유압 점프력(`jumpVel: 15.2`) |
| `taxi-turbo` | 해치 터보 택시 | 택시 | 120 km/h | 160 km/h | 최상위 코너링(`turnRate: 2.68`) |
| `seoul-ev` | SEOUL-EV 넥서스 GT | 하이퍼 | 140 km/h | 180 km/h | 최고 가속도(`accel: 28 / boostAccel: 48`) |

- **주행 손맛(3C)**: `WASD`/방향키 주행, `Q` 사이드브레이크 드리프트(탈출 시 미니 부스트), `Shift` 니트로 부스터, `Space` 유압 점프 및 2단 점프, `C` 실시간 차량 교체, `H` 경적·인사를 지원합니다.

### 서울 그랑프리 10게이트 타임어택 (`SeoulRallyEngine.js`)

강남역 테헤란로에서 출발해 역삼 → 선릉 → 삼성 COEX → 잠실종합운동장 → 잠실새내 → **롯데월드타워(555m)** → 올림픽공원 동단 턴 → 종합운동장 리턴 → 선릉 리턴 → **신논현 피니시**까지 마른 도로 위에 검증된 10개 게이트와 터보 부스트 패드 6종을 배치했습니다.

- **고속 터널링 방지**: 프레임 사이 이동 거리가 큰 부스트 상태에서도 게이트를 뚫고 지나가지 않도록 직전·현재 좌표의 **선분-원 최단거리 교차 판정(`evalCheckpointPass`)**을 적용했습니다.
- **랭크·PB 기록**: 완료 시간과 드리프트/니어미스 콤보 점수로 `S / A / B / C` 등급을 부여하고 `localStorage`(`wl-seoul-rally-pb-v1`)에 개인 최고 기록을 영구 저장합니다.

### 서울 2호선 43개 역 3D 운전실·객실 시뮬레이터 (`SeoulSubwaySim.js`)

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/weekly-seoul/screen_subway_cockpit.png" alt="위클리 서울 2호선 강변→잠실철교→잠실나루 3D 운전실 시뮬레이터 (2026-12-27 캡처)" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.14); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ 서울 2호선 3D 운전실 시점 — 노을빛 잠실철교 진입 구간, TCMS·아날로그 계기판, 5역 롤링 노선 스트립, 12단 노치(P1~P4·N·B1~B6·EB) 컨트롤</div>
</div>

4개 노선 **총 79개 역**(2호선 순환 43역·고가 11역, 1호선 13역, 5호선 12역, 9호선 급행 11역)을 실제 역 번호·영문명·환승 노선·출입문 방향(`doorSide`) 메타데이터와 함께 구현했습니다.

- **운전 물리 & 시점**: 12단 노치(`EB, B6..B1, N, P1..P4`), 자동운전(`A`), 정차 보조, 정차 중 출입문 인터락(`D`), 3D 운전실(`V`) ↔ 3D 객실(`Q`) 전환, 한국어 역 안내방송(Web Speech TTS 선택), `1×/2×/4×` 배속 운행을 지원합니다.
- **한글 초성 역 검색**: `ㄱㄴ`(강남), `ㅈㅅ`(잠실나루·잠실·잠실새내), `222`, `hongik` 같은 혼합 입력을 즉시 매칭해 대표 6개 구간(잠실철교, 당산철교, 성수 고가 등)으로 바로 출격할 수 있습니다.
- **`±cm` 정밀 정차 채점 수식**:

```javascript
// site/src/pages/weeklyland/SeoulSubwaySim.js
export function computeDockingScore({ errorCm = 0, comfort = 100, deltaSec = 0 }) {
  const absCm = Math.abs(Number(errorCm) || 0);
  const stopScore = absCm <= 15
    ? 100
    : Math.max(0, Math.round(100 - ((absCm - 15) / 785) * 100));
  const comfortScore = Math.max(0, Math.min(100, Math.round(Number(comfort) || 0)));
  const absDelta = Math.abs(Number(deltaSec) || 0);
  const punctualityScore = absDelta <= 12
    ? 100
    : Math.max(20, Math.round(100 - ((absDelta - 12) / 90) * 80));
  const totalScore = Math.round(stopScore * 0.45 + comfortScore * 0.30 + punctualityScore * 0.25);
  // 15cm 이내 만점 · 승차감 30% · 정시성(±12초 이내 만점) 25% 가중 평균
```

---

## 5. 결정적 물리·충돌 엔진: 균일 격자 충돌 & 한강 18개 교량 가드레일

물리 버그는 브라우저 없이도 Node 단위 테스트로 잡을 수 있도록 **`CarCollision.js`를 Three.js 비의존 순수 모듈**로 설계했습니다.

- **`24m` 균일 격자 공간 인덱스**: 4만 동이 넘는 서울 건물 전수를 매 프레임 검사하는 대신 `24m` 셀 해시 맵에 등록하고 `stampCounter`로 중복 검사를 O(1)에 배제합니다. `pointInPolygon` + `pointSegment`로 비정형 폴리곤 법선을 구하고, `state.y >= b.topY - 1.35`이면 충돌 대신 **옥상 주행**을 허용합니다.
- **속도 비례 서브스텝**: `computeSubSteps(speed, dt, 1.0, 8)`로 고속 주행 시 프레임당 이동 거리를 `1.0m` 이하로 쪼개 벽 뚫기(tunneling)를 차단합니다.
- **18개 한강·샛강 교량(도로 17개 + 1호선 한강철교) 경사로 & 가드레일**:
  - 양단 `36m` 물리 경사로(`SEOUL_BRIDGE_RAMP_LEN = 36`)를 지형과 교량 상판(`deckY`) 사이에 매끄럽게 연결했습니다.
  - `resolveBridgeGuardrails`는 진입 램프 입구와 교차 도로는 막지 않고 수면 본선 구간(`deckStart..deckEnd`) 양측 난간만 방어합니다. 난간을 긁으면 교량 축 방향으로 헤딩을 완만히 정렬해 벽면 슬라이드를 만들고, 점프로 `deckY + 1.25` 이상 뛰어오르면 월담을 허용합니다.
  - **`isWaterAt` 교량 오탐 제거**: 교량 위를 달리는데 아래 한강 수면 높이를 읽어 리스폰되는 버그를 막기 위해 `getBridgeDeckHeightAt(x, z) !== null`을 최우선 검사합니다.

```javascript
// site/src/pages/weeklyland/CarCollision.js (핵심 요약)
export function resolveBridgeGuardrails(resolvedBridges, state, radius = 1.05) {
  for (const rb of resolvedBridges) {
    // AABB 선행 컬링 -> 본선 구간(deckStart..deckEnd) 및 난간 높이(deckY + 1.25)만 검사
    const rx = state.x - rb.x1, rz = state.z - rb.z1;
    const s = rx * rb.ux + rz * rb.uz;
    if (s < rb.deckStart - 1 || s > rb.deckEnd + 1) continue;
    if (state.y < rb.deckY - 0.8 || state.y > rb.deckY + 1.25) continue;

    const lat = rx * -rb.uz + rz * rb.ux;
    const maxLat = Math.max(0.8, (rb.width || 10.6) * 0.5 - 0.05 - radius);
    if (Math.abs(lat) <= maxLat || Math.abs(lat) > (rb.width || 10.6) * 0.5 + 0.65) continue;

    // 내측 법선으로 보정 + 교량 축 방향으로 헤딩 정렬(벽면 슬라이드)
    const sign = lat >= 0 ? 1 : -1;
    state.x += sign * rb.uz * (Math.abs(lat) - maxLat);
    state.z += -sign * rb.ux * (Math.abs(lat) - maxLat);
    // ...헤딩 슬라이드 정렬
  }
}
```

---

## 6. 리얼리즘 풀패스 & WebGL 실전 트러블슈팅 5선

<div align="center" style="margin: 1.5rem 0;">
  <img src="/assets/images/weekly-seoul/screen_night_hanriver.png" alt="위클리 서울 3D 야간 잠실대교와 한강 반사·롯데월드타워 야경 (2026-12-27 캡처)" style="max-width: 100%; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.14); border: 1px solid rgba(255,255,255,0.08);" />
  <div style="font-size: 0.85em; color: #94a3b8; margin-top: 0.5rem;">▲ 야간 잠실대교 한강 횡단 뷰 — 안전 PMREM(_nightSafeRT) 교체 후 청록 블룸 폭발이 사라진 한강 수면, 헤드라이트 투사, 롯데월드타워 야간 발광</div>
</div>

### 1) 야간 한강 수면 청록 블룸 폭발 해결 (`6fd5efc`)
- **원인**: `night_urban_1k.hdr` 내부의 초고휘도 청록 핫스팟 픽셀이 PMREM 환경맵으로 베이킹되면서 한강 수면(`MeshPhysicalMaterial`)과 금속·유리 반사, 폭죽 플래시 포인트 라이트(`intensity: 7.5`)가 맞물려 청록색으로 폭발했습니다.
- **해결**: PMREM 생성 전 `Float32Array` HDR 픽셀을 시간대별 상한(야간 `2.2` / 노을 `8.0` / 낮 `10.0`)으로 클램핑하고, 야간 환경반사 전용 절차적 **안전 PMREM(`_nightSafeRT`)**으로 분리했습니다. 폭죽 플래시 강도도 `2.6`으로 절제하고, 4종 시간·날씨별 한강 수면 `roughness`·`clearcoat`·`envMapIntensity`를 선형 보간했습니다.

### 2) 야간 전환 셰이더 스톨 & 차량 교체 GPU 누수 제거 (`987c86c`)
- **원인**: 야간 전환 시 차량 헤드라이트 `PointLight`의 `visible`을 토글하면 Three.js가 `NUM_POINT_LIGHTS` 매크로를 변경해 씬 전체 셰이더를 재컴파일하며 화면이 멈췄습니다. 또한 `C` 키로 차량을 교체할 때마다 복제한 PBR 머티리얼이 해제되지 않고 VRAM에 쌓였습니다.
- **해결**: `PointLight` 1개를 영구 `visible = true` 상태로 고정하고 **낮에는 `intensity = 0.0`, 밤에는 `1.45`만 변조**해 재컴파일을 0회로 차단했습니다. 플레이어 차량 머티리얼은 `_ownedCarMats` 배열에 추적해 `_disposeCarRoot()`에서 일괄 해제했습니다.

### 3) 드로우콜 76% · 폴리곤 51% 최적화 (`45d1f50`, `aaeb6df`, `987c86c`)
- **조치**: 한강 철교 워런 트러스·교각 부재를 개별 `Mesh`에서 `InstancedMesh` 2개로 통합하고, Poly Haven CC0 포토스캔 14종·Khronos CC-BY 4.0 2종·OpenGame MIT/CC0 2종(총 18종)을 Blender 5.3 경량화 후 `InstancedMesh`로 전역 배치했습니다. 유리·창문·히트박스 공유 머티리얼 풀(`userData.isSharedPool`)과 파빌리온 `680m` 거리 컬링을 더해 드로우콜 **76%**, 폴리곤 **51%**를 절감했습니다.

### 4) 교차로 백페이스 컬링 소실 · 도로 Z-fighting · 도심 지면 sRGB 보정 (`405d5f6`, `1aa2915`, `99c5e83`, `e9e543b`)
- **조치**:
  - `earcut` 삼각분할 결과 중 법선이 아래(`normalY < 0`)를 향하는 삼각형의 정점 순서를 뒤집어 교차로 구멍을 제거했습니다.
  - 간선·분리차로와 이면도로 교차로 클러스터링 반경을 분리하고(간선 `maxClusterRadius: 22`, 이면도로 `7.0`), 지면 알베도를 sRGB 중립 서울 화강석 기저색(`0x666c75`)으로 보정해 대낮 지면 백화 현상을 해결했습니다.
  - 버스정류장 90° 회전 및 차로 침범, 교차로 차선 마스킹, 지하철 폴사인·출구 이격을 한꺼번에 교정했습니다.

### 5) `100dvh` 풀블리드 게임 UI/UX 전면 개편 (`29d29e0`)
- **조치**: 64px 레거시 웹 헤더를 제거하고 전체 화면 `100dvh` 3D 스테이지로 전환했습니다. 레이싱 디스플레이 폰트(`Chakra Petch`), 비대칭 라이브 타이틀 런처, 13개 평면 버튼 나열 → 슬림 탑바 + `Esc` 게임 메뉴 드로어, 우하단 SVG 듀얼 아크 속도계, 좌하단 컴팩트 레이더(`M` 확장 시 초성 검색·12거점 이동)로 재배치해 `1440×900` / `390×844` 양쪽 `overlaps: []`, `clipped: []`를 확인했습니다.

---

## 7. 핵심 설계 결정(ADR) 6선 & 자동화 검증 실측

| 설계 결정 | 채택 배경 | 구현 방식 | 달성 효과 |
| :--- | :--- | :--- | :--- |
| **1. 단일 투영 + RLE 랜드마스크** | 타일 API 비용 0원 및 지형-도로-교량 이음새 제거 | `SEOUL_PROJECTION` 공유 + `384×384` RLE 마스크 | `4,600m` 전역 O(1) 수계·공원 조회 |
| **2. 10개 HD 권역 3+7 스트리밍** | 서울 전체 고밀도 건물 초기 로딩 블로킹 방지 | 3곳 Eager + 7곳 백그라운드 + `1,450m` 컬링 | 23,415동·8.00MB 무중단 스트리밍 |
| **3. Three.js 비의존 결정적 코어** | 브라우저 없이 물리·충돌·지하철 규칙 회귀 방지 | `CarCollision.js` · `SeoulSubwaySim.js` 순수 모듈 분리 | Node 단위 테스트 8개 스위트 즉시 검증 |
| **4. 61종 에셋 프로비넌스 관리** | CC0·MIT·자체 제작 에셋 출처·경량화 일관성 확보 | `ASSET_PROVENANCE.json` + Blender 5.3 최적화 | 차량·프롭·HDRI 라이선스 투명화 |
| **5. 영구 라이트 · 인스턴싱 · 안전 PMREM** | 야간 스톨, GPU 누수, 한강 수면 블룸 폭발 차단 | `intensity` 변조 · `_disposeCarRoot` · `_nightSafeRT` | 드로우콜 -76% · 폴리곤 -51% · 스톨 0건 |
| **6. 정적 웹 + P2P 멀티플레이** | 개인 프로젝트 백엔드 유지비 0원 원칙 유지 | GitHub Pages + Trystero(WebRTC/Nostr) + Vite 8 SSR | 운영비 0원 · SEO/JSON-LD 8/8 주입 |

### 자동화 테스트 실측 (`2026-12-27` 실행)

| 테스트 스위트 (`scripts/sanctuary/`) | 핵심 검증 범위 | 결과 |
| :--- | :--- | :---: |
| `test_car_collision.mjs` | 건물 폴리곤 충돌 · 차량 운동학 · 17개 교량 경사로·가드레일·월담·수면 오탐 0건 | **PASS** |
| `test_coaster_physics.mjs` | 코스터 EFN 물리 · 서울 지하철 4노선 79역(2호선 43역·고가 11역) 무결성 | **PASS** |
| `test_living_seoul.mjs` | 보행자(영등포 64 · 전역 96 · 횡단보도 6) 수면 진입 0 · 영웅 건물 겹침 0 | **PASS** |
| `test_quality_craft_upgrade.mjs` | 리깅 캐릭터 5종(8애니메이션) · `SEOUL-EV` 부스트 180km/h 검증 | **PASS** |
| `test_rally_and_showcase.mjs` | 그랑프리 미션 6종 · 쇼케이스 GLB 3종 · JSON-LD `@graph` 4타입 검증 | **PASS** |
| `test_seoul_hd_and_roads.mjs` | 10개 HD 권역 건물·도로·교차로 개수 및 도로 기하 무결성 검증 | **PASS** |
| `test_subway_sim.mjs` | 12단 노치 · 초성 검색 · 정밀 정차 채점(`S`등급 99점) · 대표 구간 6종 검증 | **PASS** |
| `test_yeongdeungpo_hd.mjs` | 영등포 HD 랜드마크 GLB 4종 폴리곤/바닥 접지(`minY: 0`) 및 스폰 검증 | **PASS** |

- 통합 검증(`npm run verify:e2e`, `2026-12-26` 기준): `vite build` **1.56s**, SSR/JSON-LD **8/8**, 8개 페이지 콘솔 에러 **0건**, 실브라우저 Free Drive **44~52 FPS** 확인. (위 스크린샷은 SwiftShader 소프트웨어 WebGL 헤드리스 환경에서 캡처했으며, 실제 GPU 브라우저 환경과 FPS 수치가 다릅니다.)
- 캡처 검증 중 추가 확인 수치(`dayStats`): 현재 런타임 `osmBuildings: 62,411`, `seoulLandmarks: 82`, `hdDistricts: 10`, `line2Stations: 43`, `ogAssets` 로드 완료(`hdriLoaded: 4`, `facadeMapsLoaded: 7`, `pbrGroundLoaded: 8`, `propsLoaded: 42`, `opengameKitsLoaded: 9`).

---

### 🔗 관련 링크

- **🚗 위클리 서울 3D 라이브**: [https://ldk-hub.github.io/ai-weekly/sanctuary](https://ldk-hub.github.io/ai-weekly/sanctuary)
- **📰 AI위클리 홈**: [https://ldk-hub.github.io/ai-weekly/](https://ldk-hub.github.io/ai-weekly/)
- **📖 AI위클리 구축·운영기 포스트**: [https://ldk-hub.github.io/project/ai/ai-weekly-review/](https://ldk-hub.github.io/project/ai/ai-weekly-review/)
- **⭐ GitHub 저장소**: [https://github.com/ldk-hub/ai-weekly](https://github.com/ldk-hub/ai-weekly)
- **💼 엔지니어링 포트폴리오**: [https://ldk-hub.github.io/portfolio/](https://ldk-hub.github.io/portfolio/)
- **👤 개발자 소개 (About)**: [https://ldk-hub.github.io/about/](https://ldk-hub.github.io/about/)
