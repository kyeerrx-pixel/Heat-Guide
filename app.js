(function () {
  "use strict";

  /* =========================================================
     1. VERIFIED SPATIAL & FACILITY DATA (청량리동)
     - 무더위쉼터 6개소 (주소 기반 좌표 매핑)
     - 공원 및 녹지 2개소 (주소 기반 좌표 매핑)
     - 보전산지 3개 기존 공간 폴리곤 유지
     ========================================================= */

  const DONG_BOUNDARY_PATH =
    "M332,48 L368,62 L384,82 L382,110 L394,126 L378,148 L380,174 L366,192 L366,212 L382,226 L370,244 L358,270 L366,294 L392,306 L418,292 L442,286 L464,300 L482,328 L500,368 L508,396 L496,422 L480,450 L462,478 L444,504 L422,526 L396,554 L368,580 L330,604 L286,626 L252,640 L232,646 " +
    "L220,612 L206,568 L196,522 L186,474 L176,428 L168,386 L164,358 L174,344 L164,332 L174,318 L162,302 L174,288 L162,272 L168,258 L124,254 L154,218 L182,184 L208,150 L234,116 L256,82 L286,62 Z";

  const DONG_ENCLAVE_PATH =
    "M355,360 L382,356 L388,376 L368,388 L374,404 L352,412 L346,396 L362,382 Z M372,414 L388,412 L386,428 L368,426 Z";

  // WGS84 -> SVG (620x680) calibration aligned to Cheongnyangni-dong boundary
  function projectLatLon(lat, lon, offsetX = 0, offsetY = 0) {
    const refLat = 37.5975;
    const refLon = 127.0450;
    const scaleY = 32324;
    const scaleX = 25613;
    return {
      x: Math.round((310 + (lon - refLon) * scaleX + offsetX) * 10) / 10,
      y: Math.round((48 + (refLat - lat) * scaleY + offsetY) * 10) / 10
    };
  }

  // 1) 무더위쉼터 (오직 지정된 6개 시설, 주소 기반 좌표 배치)
  // 청량리동 주민센터 & 청량경로당은 동일 주소(왕산로43다길 5)로 겹침 방지를 위해 좌우로 인접 배치
  const SHELTERS_DATA = [
    {
      id: "sh-community",
      name: "청량리동 주민센터",
      address: "서울특별시 동대문구 왕산로43다길 5",
      ...projectLatLon(37.586263, 127.047258, -14, 0),
      colocatedWith: "청량경로당 (동일 주소)"
    },
    {
      id: "sh-cheongnyang-senior",
      name: "청량경로당",
      address: "서울특별시 동대문구 왕산로43다길 5",
      ...projectLatLon(37.586263, 127.047258, 14, 0),
      colocatedWith: "청량리동 주민센터 (동일 주소)"
    },
    {
      id: "sh-hansin",
      name: "한신아파트경로당",
      address: "서울특별시 동대문구 제기로 131",
      ...projectLatLon(37.5886, 127.0495)
    },
    {
      id: "sh-hongneung-senior",
      name: "홍릉경로당",
      address: "서울특별시 동대문구 제기로23길 10",
      ...projectLatLon(37.5895, 127.0430)
    },
    {
      id: "sh-dongbu2",
      name: "홍릉동부제2경로당",
      address: "서울특별시 동대문구 제기로26길 26",
      ...projectLatLon(37.5855, 127.0450)
    },
    {
      id: "sh-welfare",
      name: "시립동대문노인종합복지관",
      address: "서울특별시 동대문구 제기로33길 25",
      ...projectLatLon(37.587237, 127.050026)
    }
  ];

  // 2) 공원 및 녹지 (주소·명칭이 확인된 2개소만 표시, 미확인 항목 제거)
  const PARKS_DATA = [
    {
      id: "park-hongneung",
      name: "홍릉근린공원",
      address: "서울특별시 동대문구 청량리동 산1-145",
      ...projectLatLon(37.5920, 127.0426)
    },
    {
      id: "park-cheongnyang",
      name: "청량근린공원",
      address: "서울특별시 동대문구 청량리동 산1-1",
      ...projectLatLon(37.59573, 127.04483)
    }
  ];

  // 3) 보전산지 (기존 공간 경계 폴리곤 유지, 임의 명칭·시설명·주소 생성 금지)
  const FORESTS_DATA = [
    {
      id: "forest-poly-a",
      points: "268,78 330,54 368,68 380,104 366,158 344,186 314,174 292,140 274,110"
    },
    {
      id: "forest-poly-b",
      points: "210,152 242,118 262,146 254,196 226,216 196,192"
    },
    {
      id: "forest-poly-c",
      points: "318,198 362,188 374,226 354,264 322,256 310,224"
    }
  ];

  // 4) 보행 네트워크 (기존 보행망 유지)
  const NETWORK_SEGMENTS = [
    { id: "net-ns-1", zone: "중앙 주간선 보행축 (북측)", pts: "216,256 222,306 226,350 230,398", missingPop: false },
    { id: "net-ns-2", zone: "중앙 주간선 보행축 (남측)", pts: "230,398 236,442 240,492 244,544 246,592 248,632", missingPop: false },
    { id: "net-n-edge", zone: "북부 녹지 경계 보행축", pts: "130,254 176,258 216,256 288,266 358,274", missingPop: false },
    { id: "net-nw-diag", zone: "북서부 경사 보행로", pts: "130,254 166,214 202,174 224,256", missingPop: true },
    { id: "net-mw-outer", zone: "중서부 외곽 보행구간", pts: "168,258 164,296 168,336 170,382 178,426 196,472", missingPop: true },
    { id: "net-mw-cross1", zone: "중서부 이면 보행로 (상단)", pts: "164,296 222,306", missingPop: true },
    { id: "net-mw-cross2", zone: "중서부 이면 보행로 (중단)", pts: "168,336 226,350", missingPop: true },
    { id: "net-mw-cross3", zone: "중서부 이면 보행로 (하단)", pts: "170,382 230,398", missingPop: true },
    { id: "net-mw-cross4", zone: "남서부 연결 보행로", pts: "178,426 236,442", missingPop: false },
    { id: "net-ce-1", zone: "중북부 동서 보행축", pts: "222,306 296,305 366,304 444,296 474,322", missingPop: false },
    { id: "net-ce-2", zone: "중앙부 동서 보행축", pts: "226,350 286,349 338,348 420,342 492,368", missingPop: false },
    { id: "net-ce-3", zone: "중남부 동서 보행축", pts: "230,398 286,397 336,396 430,388 502,398", missingPop: false },
    { id: "net-e-loop1", zone: "동부 생활권 외곽 보행축", pts: "444,296 474,322 492,368 502,398 480,446 444,448", missingPop: false },
    { id: "net-e-conn1", zone: "중앙 내부 남북 연결망", pts: "286,266 286,349 286,397 288,446 292,492 298,542 298,588", missingPop: false },
    { id: "net-e-conn2", zone: "중동부 내부 남북 연결망", pts: "338,304 338,348 336,396 338,448 342,492 344,540", missingPop: false },
    { id: "net-e-conn3", zone: "동부 내부 연결 보행망", pts: "420,298 424,342 430,388 444,448 412,492", missingPop: false },
    { id: "net-s-1", zone: "중남부 동서 보행망", pts: "236,442 288,446 338,448 444,448 480,446", missingPop: false },
    { id: "net-s-2", zone: "남부 생활권 동서 보행망", pts: "240,492 292,492 342,492 412,492 444,504", missingPop: false },
    { id: "net-s-3", zone: "남부 하단 동서 보행망", pts: "244,544 298,542 344,540 396,554", missingPop: false },
    { id: "net-s-4", zone: "최남단 연결 보행망", pts: "246,592 298,588 336,598", missingPop: false },
    { id: "net-se-diag", zone: "남동부 외곽 간선 보행축", pts: "480,446 444,504 396,554 330,604 252,638", missingPop: false }
  ];

  // 5) 가로수 (등록 분포 위치)
  const TREE_CLUSTERS = [
    { id: "tree-n-edge-1", x: 152, y: 254, zone: "북서부 경계 도로변" },
    { id: "tree-n-edge-2", x: 184, y: 256, zone: "북부 경계 도로변" },
    { id: "tree-n-edge-3", x: 244, y: 260, zone: "북부 공원 인접 가로" },
    { id: "tree-n-edge-4", x: 274, y: 264, zone: "북부 공원 인접 가로" },
    { id: "tree-n-edge-5", x: 312, y: 268, zone: "북동부 경계 가로" },
    { id: "tree-nw-1", x: 168, y: 212, zone: "북서부 사선 도로변" },
    { id: "tree-nw-2", x: 192, y: 185, zone: "북서부 사선 도로변" },
    { id: "tree-spine-1", x: 221, y: 286, zone: "주간선 남북 가로축 (북측)" },
    { id: "tree-spine-2", x: 224, y: 326, zone: "주간선 남북 가로축 (중북측)" },
    { id: "tree-spine-3", x: 228, y: 374, zone: "주간선 남북 가로축 (중앙)" },
    { id: "tree-spine-4", x: 233, y: 420, zone: "주간선 남북 가로축 (중남측)" },
    { id: "tree-spine-5", x: 238, y: 468, zone: "주간선 남북 가로축 (남측)" },
    { id: "tree-spine-6", x: 242, y: 518, zone: "주간선 남북 가로축 (남측)" },
    { id: "tree-spine-7", x: 245, y: 568, zone: "주간선 남북 가로축 (최남단)" },
    { id: "tree-spine-8", x: 248, y: 614, zone: "주간선 남북 가로축 (최남단)" },
    { id: "tree-mid-ew-1", x: 262, y: 348, zone: "중앙 동서 가로축" },
    { id: "tree-mid-ew-2", x: 312, y: 348, zone: "중앙 동서 가로축" },
    { id: "tree-mid-ew-3", x: 382, y: 345, zone: "중앙 동서 가로축" },
    { id: "tree-mid-ew-4", x: 274, y: 396, zone: "중남부 동서 가로축" },
    { id: "tree-mid-ew-5", x: 454, y: 388, zone: "동부 생활권 가로" },
    { id: "tree-se-1", x: 462, y: 474, zone: "남동부 외곽 간선 가로" },
    { id: "tree-se-2", x: 426, y: 522, zone: "남동부 외곽 간선 가로" },
    { id: "tree-se-3", x: 376, y: 568, zone: "남동부 외곽 간선 가로" },
    { id: "tree-se-4", x: 318, y: 608, zone: "남부 외곽 간선 가로" },
    { id: "tree-s-in-1", x: 272, y: 542, zone: "남부 생활권 가로" },
    { id: "tree-s-in-2", x: 326, y: 540, zone: "남부 생활권 가로" }
  ];

  // 6) 2020년 지표면온도 래스터
  function getLstBandForCell(cx, cy) {
    if (cx >= 346 && cx <= 394 && cy >= 352 && cy <= 432) {
      return {
        band: "nodata",
        label: "온도 자료 없음",
        color: "url(#noDataHatch)",
        rangeText: "자료 미수록 구역 (2020년)",
        zoneName: "온도 자료 미수록 구역",
        desc: "2020년 지표면온도 분포 자료에서 온도 값이 수록되지 않은 구간입니다."
      };
    }
    if (
      (cx >= 160 && cx <= 214 && cy >= 262 && cy <= 380) ||
      (cx >= 220 && cx <= 258 && cy >= 570 && cy <= 644)
    ) {
      return {
        band: "39",
        label: "39°C 구간 (상대적 고온)",
        color: "#dc2626",
        rangeText: "약 39°C 수준 (2020년 지표면온도 분포 상한 구간)",
        zoneName: "남서부·서측 고온 집중 구역",
        desc: "2020년 지표면온도 분포에서 상대적으로 가장 높은 온도 분포(39°C 범례 구간)가 나타나는 남서쪽 및 서측 시가지 구역입니다."
      };
    }
    const inWestHot = cx >= 148 && cx <= 238 && cy >= 246 && cy <= 416;
    const inSouthTipHot = cx >= 204 && cx <= 290 && cy >= 530 && cy <= 650;
    const inMidSwPocket = cx >= 216 && cx <= 284 && cy >= 416 && cy <= 530;
    if (inWestHot || inSouthTipHot || inMidSwPocket || (cx >= 284 && cx <= 376 && cy >= 470 && cy <= 586) || (cx >= 376 && cx <= 474 && cy >= 390 && cy <= 496)) {
      return {
        band: "35",
        label: "35°C 구간 (고온 분포)",
        color: "#f97316",
        rangeText: "약 35°C 수준 (2020년 지표면온도 분포)",
        zoneName: "남서부·중남부 시가지 고온 구역",
        desc: "2020년 지표면온도 분포에서 시가지 밀집 구역을 중심으로 상대적으로 높은 지표면온도(35°C 범례 구간)가 나타나는 구역입니다."
      };
    }
    if (cy >= 210 || cx <= 215 || (cx >= 340 && cy >= 150)) {
      return {
        band: "31",
        label: "31°C 구간 (중간 분포)",
        color: "#fdba74",
        rangeText: "약 31°C 수준 (2020년 지표면온도 분포)",
        zoneName: "중부·녹지 경계 전이 구역",
        desc: "북부 녹지 권역과 남부 고온 시가지 사이에 위치한 2020년 지표면온도 31°C 범례 구간입니다."
      };
    }
    return {
      band: "27",
      label: "27°C 구간 (상대적 저온)",
      color: "#fef08a",
      rangeText: "약 27°C 수준 (2020년 지표면온도 분포 하한 구간)",
      zoneName: "북부 녹지·산지 저온 구역",
      desc: "공원과 보전산지가 집중된 청량리동 북부 영역으로, 2020년 지표면온도 분포에서 상대적으로 낮은 온도(27°C 범례 구간)가 나타납니다."
    };
  }

  /* =========================================================
     2. APPLICATION STATE
     ========================================================= */
  const state = {
    layers: {
      shelters: true,
      parks: true,
      forests: true,
      trees: false,
      lst: false,
      network: true
    },
    analysisMode: "none", // "none" | "baseline" | "scenario"
    selectedForestId: null,
    legendCollapsed: false,
    transform: {
      scale: 1,
      tx: 0,
      ty: 0
    }
  };

  /* =========================================================
     3. DOM REFERENCES
     ========================================================= */
  const introOverlay = document.getElementById("introOverlay");
  const startMapBtn = document.getElementById("startMapBtn");
  const openIntroBtn = document.getElementById("openIntroBtn");
  const leftPanel = document.getElementById("leftPanel");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileBackdrop = document.getElementById("mobileBackdrop");

  const layerCheckboxes = document.querySelectorAll(".layer-checkbox");
  const selectAllLayersBtn = document.getElementById("selectAllLayersBtn");
  const clearAllLayersBtn = document.getElementById("clearAllLayersBtn");

  const btnAnalysisBaseline = document.getElementById("btnAnalysisBaseline");
  const btnAnalysisScenario = document.getElementById("btnAnalysisScenario");
  const openCompareSidebarBtn = document.getElementById("openCompareSidebarBtn");
  const openCompareHeaderBtn = document.getElementById("openCompareHeaderBtn");

  const mapStage = document.getElementById("mapStage");
  const mapViewport = document.getElementById("mapViewport");
  const mapWorld = document.getElementById("mapWorld");
  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const zoomResetBtn = document.getElementById("zoomResetBtn");

  const mapPopup = document.getElementById("mapPopup");
  const popupBadge = document.getElementById("popupBadge");
  const popupBody = document.getElementById("popupBody");
  const popupCloseBtn = document.getElementById("popupCloseBtn");

  const mapScenarioBanner = document.getElementById("mapScenarioBanner");
  const mapScenarioBannerText = document.getElementById("mapScenarioBannerText");
  const bannerQuickSwitchBtn = document.getElementById("bannerQuickSwitchBtn");
  const bannerClearBtn = document.getElementById("bannerClearBtn");

  const legendToggleBtn = document.getElementById("legendToggleBtn");
  const legendBody = document.getElementById("legendBody");

  const rightDrawer = document.getElementById("rightDrawer");
  const drawerBadge = document.getElementById("drawerBadge");
  const drawerHeading = document.getElementById("drawerHeading");
  const drawerContent = document.getElementById("drawerContent");
  const drawerCloseBtn = document.getElementById("drawerCloseBtn");

  /* =========================================================
     4. SVG INITIALIZATION & RENDERING
     ========================================================= */
  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function initMapGeometry() {
    document.getElementById("dongBoundaryClipPath").setAttribute("d", DONG_BOUNDARY_PATH);
    document.getElementById("dongBaseFill").setAttribute("d", DONG_BOUNDARY_PATH);
    document.getElementById("dongEnclavePath").setAttribute("d", DONG_ENCLAVE_PATH);
    document.getElementById("dongBorderStroke").setAttribute("d", DONG_BOUNDARY_PATH);

    // 1) 2020년 지표면온도 래스터
    const lstGroup = document.getElementById("layerLst");
    const cellSize = 14;
    for (let y = 48; y < 652; y += cellSize) {
      for (let x = 118; x < 512; x += cellSize) {
        const cx = x + cellSize / 2;
        const cy = y + cellSize / 2;
        const info = getLstBandForCell(cx, cy);
        const rect = svgEl("rect", {
          x,
          y,
          width: cellSize + 0.4,
          height: cellSize + 0.4,
          fill: info.color,
          opacity: info.band === "nodata" ? "0.95" : "0.86",
          class: "map-clickable"
        });
        rect.addEventListener("click", (e) => {
          e.stopPropagation();
          showMapPopup({
            kind: "heat",
            badgeText: "2020년 지표면온도",
            badgeClass: "badge-heat",
            x: cx,
            y: cy,
            rows: [
              { label: "온도 구간", value: info.label },
              { label: "권역 구분", value: info.zoneName }
            ],
            note: `${info.desc} ※ 2020년 분포 자료이며 현재 기온이나 실시간 체감온도가 아닙니다.`
          });
        });
        lstGroup.appendChild(rect);
      }
    }

    // 2) 보전산지 (진한 초록색 공간 폴리곤 유지, 클릭 시 영역 강조 + 구분: 보전산지만 표시)
    const forestsGroup = document.getElementById("layerForests");
    FORESTS_DATA.forEach((f) => {
      const poly = svgEl("polygon", {
        points: f.points,
        fill: "url(#forestTexture)",
        "fill-opacity": "0.9",
        stroke: "#052e16",
        "stroke-width": "1.6",
        "data-forest-id": f.id,
        class: "forest-polygon"
      });
      const pts = f.points.split(" ").map((p) => p.split(",").map(Number));
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;

      poly.addEventListener("click", (e) => {
        e.stopPropagation();
        clearSelectionVisuals();
        state.selectedForestId = f.id;
        poly.classList.add("selected-forest");

        // 보전산지는 '구분: 보전산지'만 표시 (시설명·주소·임의 명칭 생성 금지)
        showMapPopup({
          kind: "forest",
          badgeText: "지정 구역",
          badgeClass: "badge-forest",
          x: cx,
          y: cy,
          rows: [
            { label: "구분", value: "보전산지" }
          ],
          note: ""
        }, false);
      });
      forestsGroup.appendChild(poly);
    });

    // 3) 보행 네트워크
    const netGroup = document.getElementById("layerNetwork");
    NETWORK_SEGMENTS.forEach((seg) => {
      const pts = seg.pts.split(" ").map((p) => p.split(",").map(Number));
      const mid = pts[Math.floor(pts.length / 2)];
      const hitLine = svgEl("polyline", {
        points: seg.pts,
        fill: "none",
        stroke: "transparent",
        "stroke-width": "11",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        class: "map-clickable"
      });
      const visLine = svgEl("polyline", {
        points: seg.pts,
        fill: "none",
        stroke: "#64748b",
        "stroke-width": "2.6",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "data-seg-id": seg.id,
        pointerEvents: "none"
      });

      hitLine.addEventListener("click", (e) => {
        e.stopPropagation();
        showMapPopup({
          kind: "network",
          badgeText: "보행 네트워크",
          badgeClass: "badge-sky",
          x: mid[0],
          y: mid[1],
          rows: [
            { label: "구분", value: "보행 네트워크" },
            { label: "구간 위치", value: seg.zone }
          ],
          note: "최대 50m 단위 보행구간(1,484개) 기반 보행망입니다. 쉼터 도보 400m 초과 보행망은 기존 13.94km, 후보지 2곳 추가 모의분석 시 5.01km입니다."
        });
      });
      netGroup.appendChild(visLine);
      netGroup.appendChild(hitLine);
    });

    // 4) 가로수 (나무 아이콘)
    const treesGroup = document.getElementById("layerTrees");
    TREE_CLUSTERS.forEach((tr) => {
      const g = svgEl("g", {
        transform: `translate(${tr.x}, ${tr.y})`,
        class: "tree-marker"
      });
      g.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 8, fill: "#ffffff", "fill-opacity": "0.9", stroke: "#15803d", "stroke-width": "1.1" }));
      g.appendChild(svgEl("path", {
        d: "M0,-5.5 L-4,0.5 L-1.8,0.5 L-4.5,4.2 L4.5,4.2 L1.8,0.5 L4,0.5 Z",
        fill: "#15803d"
      }));
      g.appendChild(svgEl("rect", { x: -1, y: 4.1, width: 2, height: 2.3, fill: "#78350f" }));

      g.addEventListener("click", (e) => {
        e.stopPropagation();
        showMapPopup({
          kind: "park",
          badgeText: "가로수",
          badgeClass: "badge-green",
          x: tr.x,
          y: tr.y,
          rows: [
            { label: "구분", value: "등록 가로수 분포" },
            { label: "분포 구간", value: tr.zone }
          ],
          note: "등록 가로수 위치는 실제 그늘이 형성되는 구역이나 그늘 비율을 직접 나타내지 않으며, 실제 그늘 여건은 현장 확인이 필요합니다."
        });
      });
      treesGroup.appendChild(g);
    });

    // 5) 공원 및 녹지 (초록색 아이콘, 검증된 2개소만 표시)
    const parksGroup = document.getElementById("layerParks");
    PARKS_DATA.forEach((pk) => {
      const g = svgEl("g", {
        transform: `translate(${pk.x}, ${pk.y})`,
        class: "park-marker"
      });
      g.appendChild(svgEl("circle", {
        cx: 0, cy: 0, r: 13,
        fill: "#16a34a", stroke: "#ffffff", "stroke-width": "2.2"
      }));
      // Park tree canopy icon inside green badge
      g.appendChild(svgEl("path", {
        d: "M0,-7.2 A4.2,4.2 0 0,0 -3.8,-1.2 A3.2,3.2 0 0,0 -3.1,4.8 L-0.8,4.8 L-0.8,7.2 L0.8,7.2 L0.8,4.8 L3.1,4.8 A3.2,3.2 0 0,0 3.8,-1.2 A4.2,4.2 0 0,0 0,-7.2 Z",
        fill: "#ffffff"
      }));
      const lbl = svgEl("text", {
        x: 0, y: 23, "text-anchor": "middle", fill: "#14532d", class: "marker-label"
      });
      lbl.textContent = pk.name;
      g.appendChild(lbl);

      g.addEventListener("click", (e) => {
        e.stopPropagation();
        showMapPopup({
          kind: "park",
          badgeText: "공원 및 녹지",
          badgeClass: "badge-green",
          x: pk.x,
          y: pk.y,
          rows: [
            { label: "시설명", value: pk.name },
            { label: "주소", value: pk.address }
          ],
          note: ""
        });
      });
      parksGroup.appendChild(g);
    });

    // 6) 무더위쉼터 (파란색 아이콘, 검증된 6개소만 표시)
    const sheltersGroup = document.getElementById("layerShelters");

    // Co-location connector line for 왕산로43다길 5 (청량리동 주민센터 & 청량경로당)
    const coloc = svgEl("line", {
      x1: SHELTERS_DATA[0].x, y1: SHELTERS_DATA[0].y,
      x2: SHELTERS_DATA[1].x, y2: SHELTERS_DATA[1].y,
      stroke: "#0284c7", "stroke-width": "2", "stroke-dasharray": "3 2", opacity: "0.7"
    });
    sheltersGroup.appendChild(coloc);

    SHELTERS_DATA.forEach((sh) => {
      const g = svgEl("g", {
        transform: `translate(${sh.x}, ${sh.y})`,
        class: "shelter-marker"
      });
      g.appendChild(svgEl("rect", {
        x: -11, y: -11, width: 22, height: 22, rx: 6,
        fill: "#0284c7", stroke: "#ffffff", "stroke-width": "2.1"
      }));
      g.appendChild(svgEl("path", {
        d: "M-6,0.5 L0,-5.5 L6,0.5 L6,6.2 L2,6.2 L2,2 L-2,2 L-2,6.2 L-6,6.2 Z",
        fill: "#ffffff"
      }));
      const lbl = svgEl("text", {
        x: 0,
        y: sh.id === "sh-community" ? -15 : 22,
        "text-anchor": "middle",
        fill: "#0369a1",
        class: "marker-label"
      });
      lbl.textContent = sh.name;
      g.appendChild(lbl);

      g.addEventListener("click", (e) => {
        e.stopPropagation();
        showMapPopup({
          kind: "shelter",
          badgeText: "무더위쉼터",
          badgeClass: "badge-sky",
          x: sh.x,
          y: sh.y,
          rows: [
            { label: "시설명", value: sh.name },
            { label: "주소", value: sh.address }
          ],
          note: sh.colocatedWith ? `※ 동일 주소 위치 시설: ${sh.colocatedWith}` : ""
        });
      });
      sheltersGroup.appendChild(g);
    });
  }

  /* =========================================================
     5. POPUP INFO WINDOW ON MAP
     ========================================================= */
  function clearSelectionVisuals() {
    document.getElementById("selectionIndicator").innerHTML = "";
    document.querySelectorAll(".forest-polygon.selected-forest").forEach((el) => {
      el.classList.remove("selected-forest");
    });
    state.selectedForestId = null;
  }

  function showMapPopup(info, showPointRing = true) {
    if (showPointRing) {
      clearSelectionVisuals();
      const ringGroup = document.getElementById("selectionIndicator");
      ringGroup.appendChild(svgEl("circle", {
        cx: info.x,
        cy: info.y,
        r: 18,
        fill: "none",
        stroke: info.kind === "park" ? "#16a34a" : info.kind === "heat" ? "#ea580c" : "#0284c7",
        class: "selected-ring"
      }));
    }

    mapPopup.className = `map-popup visible type-${info.kind}`;
    popupBadge.className = `badge ${info.badgeClass}`;
    popupBadge.textContent = info.badgeText;

    const rowsHtml = info.rows.map((r) => `
      <div class="popup-row">
        <div class="popup-row-label">${escapeHtml(r.label)}</div>
        <div class="popup-row-val">${escapeHtml(r.value)}</div>
      </div>
    `).join("");

    const noteHtml = info.note
      ? `<div class="popup-note">${escapeHtml(info.note)}</div>`
      : "";

    popupBody.innerHTML = `<div class="popup-rows">${rowsHtml}</div>${noteHtml}`;

    positionPopupNearSvgPoint(info.x, info.y);
  }

  function positionPopupNearSvgPoint(svgX, svgY) {
    if (window.innerWidth <= 960) {
      // Mobile uses CSS bottom dock
      mapPopup.style.left = "";
      mapPopup.style.top = "";
      return;
    }
    const stageRect = mapStage.getBoundingClientRect();
    const svgRect = mapViewport.getBoundingClientRect();

    // Compute actual SVG uniform scale & letterbox offsets inside mapViewport
    const scaleFit = Math.min(svgRect.width / 620, svgRect.height / 680);
    const offsetX = (svgRect.width - 620 * scaleFit) / 2;
    const offsetY = (svgRect.height - 680 * scaleFit) / 2;

    // Apply pan/zoom transform on mapWorld
    const wx = svgX * state.transform.scale + state.transform.tx;
    const wy = svgY * state.transform.scale + state.transform.ty;

    const screenX = offsetX + wx * scaleFit;
    const screenY = offsetY + wy * scaleFit;

    const popW = 310;
    const popH = mapPopup.offsetHeight || 190;

    let left = screenX + 20;
    if (left + popW > stageRect.width - 14) {
      left = screenX - popW - 20;
    }
    left = Math.max(14, Math.min(stageRect.width - popW - 14, left));

    let top = screenY - popH / 2;
    top = Math.max(66, Math.min(stageRect.height - popH - 14, top));

    mapPopup.style.left = `${Math.round(left)}px`;
    mapPopup.style.top = `${Math.round(top)}px`;
  }

  function closeMapPopup() {
    mapPopup.classList.remove("visible");
    clearSelectionVisuals();
  }

  popupCloseBtn.addEventListener("click", closeMapPopup);

  /* =========================================================
     6. LAYERS, LEGEND & ANALYSIS SYNC
     ========================================================= */
  function updateLayersVisibility() {
    document.getElementById("layerShelters").style.display = state.layers.shelters ? "block" : "none";
    document.getElementById("layerParks").style.display = state.layers.parks ? "block" : "none";
    document.getElementById("layerForests").style.display = state.layers.forests ? "block" : "none";
    document.getElementById("layerTrees").style.display = state.layers.trees ? "block" : "none";
    document.getElementById("layerLst").style.display = state.layers.lst ? "block" : "none";
    document.getElementById("layerNetwork").style.display = state.layers.network ? "block" : "none";

    layerCheckboxes.forEach((cb) => {
      cb.checked = !!state.layers[cb.value];
      const label = cb.closest(".layer-item");
      if (label) {
        label.classList.toggle("active", cb.checked);
      }
    });

    renderLegend();
  }

  function renderLegend() {
    const rows = [];
    if (state.layers.shelters) {
      rows.push(`
        <div class="legend-row">
          <span class="legend-symbol">
            <svg width="16" height="16" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" fill="#0284c7"/><path d="M6 12l6-5.5L18 12v6h-4v-4h-4v4H6z" fill="#fff"/></svg>
          </span>
          <span><strong>무더위쉼터</strong> (파란색 아이콘 · 6개소)</span>
        </div>
      `);
    }
    if (state.layers.parks) {
      rows.push(`
        <div class="legend-row">
          <span class="legend-symbol">
            <svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#16a34a"/><path d="M12 5a4 4 0 0 0-3.6 5.8A3 3 0 0 0 9 16.5h2V19h2v-2.5h2a3 3 0 0 0 .6-5.7A4 4 0 0 0 12 5z" fill="#fff"/></svg>
          </span>
          <span><strong>공원 및 녹지</strong> (초록색 아이콘 · 2개소)</span>
        </div>
      `);
    }
    if (state.layers.forests) {
      rows.push(`
        <div class="legend-row">
          <span class="legend-symbol"><span style="width:15px;height:15px;border-radius:4px;background:#14532d;border:1.5px solid #052e16;display:block;"></span></span>
          <span><strong>보전산지</strong> (진한 초록색 영역)</span>
        </div>
      `);
    }
    if (state.layers.trees) {
      rows.push(`
        <div class="legend-row">
          <span class="legend-symbol">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#15803d"><path d="M12 2 6.5 10h3L5.5 16h5v5h3v-5h5l-4-6h3L12 2z"/></svg>
          </span>
          <span><strong>가로수</strong> (등록 분포 위치)</span>
        </div>
      `);
    }
    if (state.layers.network) {
      rows.push(`
        <div class="legend-row">
          <span class="legend-symbol"><span style="width:16px;height:3px;background:#64748b;border-radius:2px;display:block;"></span></span>
          <span><strong>보행 네트워크</strong></span>
        </div>
      `);
    }
    if (state.analysisMode === "baseline") {
      rows.push(`
        <div class="legend-row">
          <span class="legend-symbol"><span style="width:16px;height:4px;background:#ea580c;border-radius:2px;display:block;"></span></span>
          <span><strong>모의분석:</strong> 기존 400m 초과 13.94km</span>
        </div>
      `);
    } else if (state.analysisMode === "scenario") {
      rows.push(`
        <div class="legend-row">
          <span class="legend-symbol"><span style="width:16px;height:4px;background:#16a34a;border-radius:2px;display:block;"></span></span>
          <span><strong>모의분석:</strong> 후보 2곳 추가 시 5.01km</span>
        </div>
      `);
    }

    if (state.layers.lst) {
      rows.push(`
        <div class="temp-legend-box">
          <div class="temp-legend-title">2020년 지표면온도 분포 (°C)</div>
          <div class="temp-scale">
            <div><div class="temp-chip" style="background:#fef08a;"></div>27°C</div>
            <div><div class="temp-chip" style="background:#fdba74;"></div>31°C</div>
            <div><div class="temp-chip" style="background:#f97316;"></div>35°C</div>
            <div><div class="temp-chip" style="background:#dc2626;"></div>39°C</div>
            <div><div class="temp-chip" style="background:repeating-linear-gradient(45deg,#f1f5f9,#f1f5f9 3px,#cbd5e1 3px,#cbd5e1 5px);"></div>자료없음</div>
          </div>
          <div class="temp-note">※ 2020년 분포 자료이며 현재 기온·실시간 체감온도가 아닙니다.</div>
        </div>
      `);
    }

    if (rows.length === 0) {
      rows.push(`<div style="color:#64748b;">표시 중인 레이어가 없습니다. 왼쪽 메뉴에서 레이어를 선택하세요.</div>`);
    }

    legendBody.innerHTML = rows.join("");
  }

  function updateNetworkAndAnalysisMap() {
    const netLines = document.querySelectorAll("#layerNetwork polyline[data-seg-id]");
    const overlayGroup = document.getElementById("layerAnalysisOverlay");
    overlayGroup.innerHTML = "";

    netLines.forEach((line) => {
      if (state.analysisMode === "baseline") {
        line.setAttribute("stroke", "#ea580c");
        line.setAttribute("stroke-width", "3.0");
        line.setAttribute("stroke-opacity", "0.82");
      } else if (state.analysisMode === "scenario") {
        line.setAttribute("stroke", "#16a34a");
        line.setAttribute("stroke-width", "3.0");
        line.setAttribute("stroke-opacity", "0.82");
      } else {
        line.setAttribute("stroke", "#64748b");
        line.setAttribute("stroke-width", "2.6");
        line.setAttribute("stroke-opacity", "1");
      }
    });

    btnAnalysisBaseline.classList.toggle("active", state.analysisMode === "baseline");
    btnAnalysisScenario.classList.toggle("active", state.analysisMode === "scenario");

    if (state.analysisMode === "none") {
      overlayGroup.style.display = "none";
      mapScenarioBanner.classList.remove("visible", "scenario-mode");
      return;
    }

    if (!state.layers.network) state.layers.network = true;
    if (!state.layers.shelters) state.layers.shelters = true;
    updateLayersVisibility();

    overlayGroup.style.display = "block";
    mapScenarioBanner.classList.add("visible");

    if (state.analysisMode === "baseline") {
      mapScenarioBanner.classList.remove("scenario-mode");
      mapScenarioBannerText.innerHTML =
        "<strong>[모의분석] 기존 무더위쉼터 기준:</strong> 도보 400m 초과 보행망 <strong style='color:#c2410c;'>13.94km</strong> (경로 미산정 7.71km 제외)";
      bannerQuickSwitchBtn.textContent = "후보지 2곳 추가 시나리오 보기 →";

      const box = svgEl("g", { pointerEvents: "none" });
      box.appendChild(svgEl("rect", {
        x: 132, y: 60, width: 222, height: 48, rx: 10,
        fill: "#fff7ed", stroke: "#ea580c", "stroke-width": "1.6", opacity: "0.95"
      }));
      const t1 = svgEl("text", { x: 144, y: 80, "font-size": "11.5", "font-weight": "800", fill: "#9a3412" });
      t1.textContent = "기존 쉼터 접근성 모의분석";
      const t2 = svgEl("text", { x: 144, y: 97, "font-size": "11", "font-weight": "700", fill: "#c2410c" });
      t2.textContent = "400m 초과 보행망 13.94km";
      box.appendChild(t1);
      box.appendChild(t2);
      overlayGroup.appendChild(box);
    } else {
      mapScenarioBanner.classList.add("scenario-mode");
      mapScenarioBannerText.innerHTML =
        "<strong>[모의분석] 후보지 2곳 추가 시나리오:</strong> 도보 400m 초과 보행망 <strong style='color:#15803d;'>5.01km</strong> (기존 대비 8.93km · 약 64% 감소 추정, 실제 설치 아님)";
      bannerQuickSwitchBtn.textContent = "← 기존 상황으로 전환";

      const box = svgEl("g", { pointerEvents: "none" });
      box.appendChild(svgEl("rect", {
        x: 132, y: 60, width: 258, height: 62, rx: 10,
        fill: "#f0fdf4", stroke: "#16a34a", "stroke-width": "1.6", opacity: "0.96"
      }));
      const t1 = svgEl("text", { x: 144, y: 79, "font-size": "11.5", "font-weight": "800", fill: "#14532d" });
      t1.textContent = "후보지 2곳 추가 모의분석 적용";
      const t2 = svgEl("text", { x: 144, y: 96, "font-size": "10.8", "font-weight": "700", fill: "#15803d" });
      t2.textContent = "400m 초과 13.94km → 5.01km (약 64% 감소)";
      const t3 = svgEl("text", { x: 144, y: 112, "font-size": "10", "font-weight": "600", fill: "#334155" });
      t3.textContent = "※ 후보지 좌표 미지정 · 현장 확인 후 확정";
      box.appendChild(t1);
      box.appendChild(t2);
      box.appendChild(t3);
      overlayGroup.appendChild(box);
    }
  }

  /* =========================================================
     7. ANALYSIS COMPARISON DRAWER
     ========================================================= */
  function openAnalysisDrawer(mode) {
    if (mode === "baseline" || mode === "scenario") {
      state.analysisMode = mode;
    } else if (state.analysisMode === "none") {
      state.analysisMode = "baseline";
    }
    updateNetworkAndAnalysisMap();
    renderAnalysisDrawerContent();
    rightDrawer.classList.remove("hidden");
  }

  function renderAnalysisDrawerContent() {
    const isBaseline = state.analysisMode === "baseline";
    drawerBadge.className = isBaseline ? "drawer-type-badge badge-heat" : "drawer-type-badge badge-green";
    drawerBadge.textContent = "모의분석";
    drawerHeading.textContent = "무더위쉼터 접근성 비교";

    const activeSummary = isBaseline
      ? "현재 <strong>기존 무더위쉼터</strong> 기준 모의분석 상태를 보고 있습니다. 청량리동 내 평가 대상 보행 네트워크 중 무더위쉼터까지 도보 400m를 초과하는 구간은 <strong>13.94km</strong>입니다."
      : "현재 <strong>무더위쉼터 후보지 2곳 추가 시나리오</strong> 모의분석 상태를 보고 있습니다. 도보 400m 이내에 새로 포함되는 보행망이 가장 많이 늘어나는 지점 2곳을 가정했을 때, 400m 초과 보행망이 13.94km에서 <strong>5.01km</strong>로 줄어드는 것으로 추정됩니다.";

    drawerContent.innerHTML = `
      <div>
        <div class="info-label" style="margin-bottom:8px;">시나리오 전환 (지도·수치 동시 전환)</div>
        <div class="scenario-tabs">
          <button id="drawerTabBase" type="button" class="scenario-tab-btn ${isBaseline ? "active-base" : ""}">
            기존 상황 (13.94km)
          </button>
          <button id="drawerTabSim" type="button" class="scenario-tab-btn ${!isBaseline ? "active-sim" : ""}">
            후보지 2곳 추가 (5.01km)
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-box ${isBaseline ? "highlight-base" : ""}">
          <div class="kpi-label">기존 무더위쉼터 (400m 초과)</div>
          <div class="kpi-number" style="color:#c2410c;">13.94 km</div>
        </div>
        <div class="kpi-box ${!isBaseline ? "highlight-sim" : ""}">
          <div class="kpi-label">후보지 2곳 추가 시 (모의)</div>
          <div class="kpi-number" style="color:#15803d;">5.01 km</div>
        </div>
      </div>

      <div class="kpi-delta">
        <div>
          <div style="font-size:0.78rem;font-weight:700;color:#0369a1;">모의분석 추정 개선 효과</div>
          <div class="kpi-delta-main">8.93 km 감소 (약 64% 감소)</div>
        </div>
        <span class="badge badge-sky">비교 기준 400m</span>
      </div>

      <div class="bar-chart-card">
        <div class="bar-chart-title">쉼터까지 도보 400m 초과 보행 네트워크 길이</div>
        <div class="bar-row">
          <div class="bar-row-label">
            <span>기존 쉼터</span>
            <span style="color:#c2410c;">13.94 km</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill bar-fill-base" style="width: 87%;"></div>
          </div>
        </div>
        <div class="bar-row">
          <div class="bar-row-label">
            <span>후보 2곳 추가 (모의분석)</span>
            <span style="color:#15803d;">5.01 km</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill bar-fill-sim" style="width: 31.3%;"></div>
          </div>
        </div>
      </div>

      <div class="info-field" style="background:#ffffff;">
        <div class="info-label">현재 선택 시나리오 설명</div>
        <div class="info-desc">${activeSummary}</div>
      </div>

      <div class="info-field">
        <div class="info-label" style="margin-bottom:8px;">함께 확인된 보행환경 분석 수치</div>
        <ul class="sub-metric-list">
          <li><span>경로 미산정 보행망 (비교 제외)</span><strong>7.71 km</strong></li>
          <li><span>최대 50m 보행구간 (고령인구 결합)</span><strong>1,484개</strong></li>
          <li><span>생활인구 결합 / 결측 구간</span><strong>1,382개 (93.1%) / 102개</strong></li>
          <li><span>쉼터 300m 초과 & 10m 내 가로수 없음</span><strong>16.13 km</strong></li>
          <li><span>쉼터 400m 초과 & 10m 내 가로수 없음</span><strong>11.14 km</strong></li>
          <li><span>쉼터 500m 초과 & 10m 내 가로수 없음</span><strong>7.14 km</strong></li>
        </ul>
      </div>

      <div class="caution-box">
        <strong>모의분석 결과 해석 유의사항</strong>
        후보지 2곳 추가 시나리오는 실제 시설 설치가 완료된 이후의 효과가 아닌 <strong>모의분석 결과</strong>입니다. 후보지 2곳의 구체적 좌표는 지정되어 있지 않으며, 실제 개방 여부·출입구 위치·폭염 시간대 운영시간은 현장 확인이 필요합니다.
      </div>
    `;

    document.getElementById("drawerTabBase").addEventListener("click", () => openAnalysisDrawer("baseline"));
    document.getElementById("drawerTabSim").addEventListener("click", () => openAnalysisDrawer("scenario"));
  }

  function closeRightDrawer() {
    rightDrawer.classList.add("hidden");
  }

  /* =========================================================
     8. PAN & ZOOM INTERACTION
     ========================================================= */
  function applyTransform() {
    const { scale, tx, ty } = state.transform;
    mapWorld.setAttribute("transform", `translate(${tx}, ${ty}) scale(${scale})`);
  }

  function zoomBy(factor, centerX = 310, centerY = 340) {
    const prevScale = state.transform.scale;
    const nextScale = Math.min(4.2, Math.max(0.75, prevScale * factor));
    const ratio = nextScale / prevScale;
    state.transform.tx = centerX - (centerX - state.transform.tx) * ratio;
    state.transform.ty = centerY - (centerY - state.transform.ty) * ratio;
    state.transform.scale = nextScale;
    applyTransform();
  }

  function resetView() {
    state.transform = { scale: 1, tx: 0, ty: 0 };
    applyTransform();
  }

  let isPanning = false;
  let panMoved = false;
  let panStart = { x: 0, y: 0 };

  function clientToSvgDelta(dx, dy) {
    const rect = mapViewport.getBoundingClientRect();
    const scaleX = 620 / rect.width;
    const scaleY = 680 / rect.height;
    const uniform = Math.max(scaleX, scaleY);
    return { dx: dx * uniform, dy: dy * uniform };
  }

  mapViewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isPanning = true;
    panMoved = false;
    panStart = { x: e.clientX, y: e.clientY };
  });

  mapViewport.addEventListener("click", (e) => {
    if (panMoved) {
      e.stopPropagation();
      e.preventDefault();
      panMoved = false;
      return;
    }
    // Clicking empty map area closes popup cleanly
    if (e.target === mapViewport || e.target.id === "dongBaseFill") {
      closeMapPopup();
    }
  }, true);

  window.addEventListener("pointermove", (e) => {
    if (!isPanning) return;
    const rawDx = e.clientX - panStart.x;
    const rawDy = e.clientY - panStart.y;
    if (Math.abs(rawDx) > 3 || Math.abs(rawDy) > 3) {
      panMoved = true;
    }
    const { dx, dy } = clientToSvgDelta(rawDx, rawDy);
    state.transform.tx += dx;
    state.transform.ty += dy;
    panStart = { x: e.clientX, y: e.clientY };
    applyTransform();
  });

  window.addEventListener("pointerup", () => {
    isPanning = false;
  });

  mapViewport.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = mapViewport.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width) * 620;
    const normY = ((e.clientY - rect.top) / rect.height) * 680;
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    zoomBy(factor, normX, normY);
  }, { passive: false });

  zoomInBtn.addEventListener("click", () => zoomBy(1.22));
  zoomOutBtn.addEventListener("click", () => zoomBy(0.82));
  zoomResetBtn.addEventListener("click", resetView);

  /* =========================================================
     9. UI CONTROLS & EVENT BINDINGS
     ========================================================= */
  startMapBtn.addEventListener("click", () => introOverlay.classList.add("hidden"));
  openIntroBtn.addEventListener("click", () => introOverlay.classList.remove("hidden"));

  function closeMobileSidebar() {
    leftPanel.classList.remove("mobile-open");
    mobileBackdrop.classList.remove("visible");
  }

  mobileMenuBtn.addEventListener("click", () => {
    const opening = !leftPanel.classList.contains("mobile-open");
    leftPanel.classList.toggle("mobile-open", opening);
    mobileBackdrop.classList.toggle("visible", opening);
  });

  mobileBackdrop.addEventListener("click", closeMobileSidebar);

  layerCheckboxes.forEach((cb) => {
    cb.addEventListener("change", () => {
      state.layers[cb.value] = cb.checked;
      updateLayersVisibility();
    });
  });

  selectAllLayersBtn.addEventListener("click", () => {
    Object.keys(state.layers).forEach((k) => { state.layers[k] = true; });
    updateLayersVisibility();
  });

  clearAllLayersBtn.addEventListener("click", () => {
    Object.keys(state.layers).forEach((k) => { state.layers[k] = false; });
    updateLayersVisibility();
  });

  btnAnalysisBaseline.addEventListener("click", () => {
    openAnalysisDrawer("baseline");
    closeMobileSidebar();
  });

  btnAnalysisScenario.addEventListener("click", () => {
    openAnalysisDrawer("scenario");
    closeMobileSidebar();
  });

  openCompareSidebarBtn.addEventListener("click", () => {
    openAnalysisDrawer(state.analysisMode === "none" ? "baseline" : state.analysisMode);
    closeMobileSidebar();
  });

  openCompareHeaderBtn.addEventListener("click", () => {
    openAnalysisDrawer(state.analysisMode === "none" ? "baseline" : state.analysisMode);
  });

  bannerQuickSwitchBtn.addEventListener("click", () => {
    const next = state.analysisMode === "baseline" ? "scenario" : "baseline";
    openAnalysisDrawer(next);
  });

  bannerClearBtn.addEventListener("click", () => {
    state.analysisMode = "none";
    updateNetworkAndAnalysisMap();
    closeRightDrawer();
    renderLegend();
  });

  drawerCloseBtn.addEventListener("click", closeRightDrawer);

  legendToggleBtn.addEventListener("click", () => {
    state.legendCollapsed = !state.legendCollapsed;
    legendBody.classList.toggle("collapsed", state.legendCollapsed);
    legendToggleBtn.textContent = state.legendCollapsed ? "펼치기" : "접기";
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Initialize map
  initMapGeometry();
  updateLayersVisibility();
  updateNetworkAndAnalysisMap();
})();
