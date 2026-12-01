(function (global) {
  "use strict";

  var STORAGE_KEY = "the_bench_grow_endings";
  var BUDGET = 10;
  var COSTS = [1, 2, 3, 4];
  var RAM_GB_BY_COST = [8, 16, 32, 64];
  var memoryDiscoveredEndings = [];

  var CATEGORIES = [
    {
      id: "gpu",
      name: "그래픽카드 (GPU)",
      shortName: "GPU",
      role: "게이밍 화력",
      options: [
        {
          cost: 1,
          title: "내장그래픽 / 유물 글카",
          desc: "롤·유튜브는 현역, 최신 AAA는 슬라이드쇼",
          img: "../img/grow/parts/gpu-1.jpg"
        },
        {
          cost: 2,
          title: "국민 보급형 (FHD 가성비)",
          desc: "옵션 타협하면 웬만한 게임은 다 돌아감",
          img: "../img/grow/parts/gpu-1.jpg"
        },
        {
          cost: 3,
          title: "QHD 하이엔드 게이밍",
          desc: "144Hz 모니터 본전 뽑는 묵직한 화력",
          img: "../img/grow/parts/gpu-2.jpg"
        },
        {
          cost: 4,
          title: "4K 풀옵션 괴물 플래그십",
          desc: "그래픽카드 가격이 내 PC 반값 이상",
          img: "../img/grow/parts/gpu-3.jpg"
        }
      ]
    },
    {
      id: "cpu",
      name: "프로세서 (CPU)",
      shortName: "CPU",
      role: "연산 두뇌",
      options: [
        {
          cost: 1,
          title: "사무실 구형 4코어",
          desc: "크롬 창 15개만 띄워도 숨이 턱턱 막힘",
          svgTier: 1
        },
        {
          cost: 2,
          title: "가성비 국민 6코어",
          desc: "게이밍·인강·작업까지 무난한 만능 일꾼",
          svgTier: 2
        },
        {
          cost: 3,
          title: "게이밍 8코어 스윗스팟",
          desc: "최소 프레임 방어까지 깔끔한 고성능 두뇌",
          svgTier: 2
        },
        {
          cost: 4,
          title: "X3D / 최상위 플래그십",
          desc: "연산·편집·프레임까지 다 씹어먹는 끝판왕",
          svgTier: 3
        }
      ]
    },
    {
      id: "ram",
      name: "메모리 (RAM)",
      shortName: "RAM",
      role: "멀티태스킹",
      options: [
        {
          cost: 1,
          title: "8GB 아슬아슬 생존형",
          desc: "게임 켜려면 카톡이랑 크롬부터 꺼야 함",
          img: "../img/grow/parts/ram-1.jpg"
        },
        {
          cost: 2,
          title: "16GB 국민 듀얼채널",
          desc: "FHD 게이밍 국룰, 딱 적당한 기본기",
          img: "../img/grow/parts/ram-2.jpg"
        },
        {
          cost: 3,
          title: "32GB 쾌적한 다다익램",
          desc: "게임+디스코드+유튜브 10개 동시 실행 가능",
          img: "../img/grow/parts/ram-2.jpg"
        },
        {
          cost: 4,
          title: "64GB RGB 튜닝 풀뱅크",
          desc: "작업·AI·로컬 LLM까지 메모리가 남아돎",
          img: "../img/grow/parts/ram-3.jpg"
        }
      ]
    },
    {
      id: "support",
      name: "파워 · 쿨링 · 보드",
      shortName: "파워·쿨링",
      role: "전력 · 온도 · 기반",
      options: [
        {
          cost: 1,
          title: "묻지마 번들 + 기쿨",
          desc: "여름철 팬 소음 이륙 준비… 심장 쫄깃",
          img: "../img/grow/parts/power-1.jpg"
        },
        {
          cost: 2,
          title: "정격 600W + 공랭 타워",
          desc: "조용하고 정직한 국민 국밥 안정성 세팅",
          img: "../img/grow/parts/cooling-2.jpg"
        },
        {
          cost: 3,
          title: "골드 850W + 대장급 쿨러",
          desc: "풀로드에서도 온도·전압 모두 든든한 철벽",
          img: "../img/grow/parts/power-2.jpg"
        },
        {
          cost: 4,
          title: "1000W + 3열 수냉 + 튜닝",
          desc: "감성 RGB와 칼전압, 오버클럭까지 완벽 대응",
          img: "../img/grow/parts/cooling-3.jpg"
        }
      ]
    }
  ];

  var CATEGORY_MAP = {};
  CATEGORIES.forEach(function (cat) {
    CATEGORY_MAP[cat.id] = cat;
  });

  var ENDINGS = [
    {
      id: "perfect-balance",
      grade: "S",
      badge: "GOLDEN RATIO",
      title: "10점 황금 밸런스 장인",
      tagline: "10점 예산을 한 톨의 병목도 없이 꽉 채워 뽑아낸 모범 견적!",
      hint: "전 부품 2점 이상 & 부품 간 격차 1점 이하로 9~10점 알차게 투자",
      description:
        "CPU·GPU·RAM·파워·쿨링 어느 하나 과하거나 모자라지 않게 완벽히 맞물렸습니다. 실제 조립 PC 커뮤니티에서도 극찬받는 가성비와 안정성의 정점입니다."
    },
    {
      id: "gpu-cannon",
      grade: "A+",
      badge: "GPU CANNON",
      title: "원툴 GPU 몰빵 캐논",
      tagline: "모니터에 프레임만 잘 나오면 장땡! 화력 올인 게이밍 견적",
      hint: "파워·쿨링 최소 안전선만 넘긴 뒤 GPU에 3~4점 화력을 집중 투자",
      description:
        "예산의 상당 부분을 그래픽카드에 몰아넣어 그래픽 품질과 해상도 화력을 극대화했습니다. CPU는 조금 바쁘지만 게임 화면 하나만큼은 눈이 호강합니다."
    },
    {
      id: "ram-workstation",
      grade: "A",
      badge: "WORKSTATION",
      title: "다다익램 연산 워크스테이션",
      tagline: "창 100개 띄워도 끄떡없는 묵직한 두뇌와 광활한 메모리!",
      hint: "GPU보다 CPU·RAM(합 6점 이상 또는 RAM 3~4점)에 비중을 크게 배분",
      description:
        "브라우저 탭, 코드 컴파일, 영상 편집, AI 작업까지 멀티태스킹에 최적화된 세팅입니다. 그래픽카드에 돈을 덜 쓴 대신 작업 쾌적도가 압도적입니다."
    },
    {
      id: "budget-survivor",
      grade: "B+",
      badge: "BUDGET KING",
      title: "짠테크 가성비 생존왕",
      tagline: "남은 돈은 치킨 값으로! 최소 비용으로 굴러가는 알뜰 실속 PC",
      hint: "예산을 크게 남기거나(총 8점 이하) 소박하고 안전하게 4부품 구성",
      description:
        "무리한 오버스펙 없이 꼭 필요한 성능만 딱 챙기고 남은 예산은 지갑에 고이 지켜냈습니다. 가성비와 현실감각이 돋보이는 생활 밀착형 견적입니다."
    },
    {
      id: "thermal-bomb",
      grade: "C",
      badge: "THERMAL BOMB",
      title: "전력·발열 폭주 엔딩",
      tagline: "성능에 눈이 멀어 파워와 쿨링을 아낀 대가… 방 안이 찜질방!",
      hint: "고성능 GPU/CPU(3~4점)를 고르고 파워·쿨링에 1~2점만 투자",
      description:
        "괴물 같은 부품들을 빈약한 전원부와 쿨러 위에 얹어 시스템이 비명을 지르고 있습니다. 게임 켠 지 10분 만에 팬이 이륙하며 서멀 쓰로틀링이 찾아옵니다."
    }
  ];

  var ENDING_MAP = {};
  ENDINGS.forEach(function (ending) {
    ENDING_MAP[ending.id] = ending;
  });

  function readStorageArray() {
    if (global.localStorage) {
      try {
        var raw = global.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed.filter(function (id) {
              return Boolean(ENDING_MAP[id]);
            });
          }
        }
      } catch (_e) {
        // Fallback to memory store
      }
    }
    return memoryDiscoveredEndings.slice();
  }

  function writeStorageArray(arr) {
    var clean = arr.filter(function (id) {
      return Boolean(ENDING_MAP[id]);
    });
    memoryDiscoveredEndings = clean.slice();
    if (global.localStorage) {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch (_e) {
        // Ignore storage errors in sandboxed/private contexts
      }
    }
  }

  function getDiscoveredEndings() {
    return readStorageArray();
  }

  function markEndingDiscovered(endingId) {
    if (!ENDING_MAP[endingId]) {
      return getDiscoveredEndings();
    }
    var list = readStorageArray();
    if (list.indexOf(endingId) === -1) {
      list.push(endingId);
      writeStorageArray(list);
    }
    return list;
  }

  function getCategoryById(categoryId) {
    return CATEGORY_MAP[categoryId] || null;
  }

  function getEndingById(endingId) {
    return ENDING_MAP[endingId] || null;
  }

  function clampCost(val) {
    var n = Number(val);
    if (!isFinite(n) || n < 1) return 1;
    if (n > 4) return 4;
    return Math.round(n);
  }

  function createInitialState() {
    return {
      budget: BUDGET,
      selections: {
        gpu: null,
        cpu: null,
        ram: null,
        support: null
      },
      finished: false,
      endingId: null,
      recommendation: null,
      rp: 0
    };
  }

  function cloneState(state) {
    var base = state || createInitialState();
    return {
      budget: typeof base.budget === "number" ? base.budget : BUDGET,
      selections: Object.assign(
        { gpu: null, cpu: null, ram: null, support: null },
        base.selections || {}
      ),
      finished: Boolean(base.finished),
      endingId: base.endingId || null,
      recommendation: base.recommendation || null,
      rp: typeof base.rp === "number" ? base.rp : 0
    };
  }

  function getBudgetInfo(state) {
    var s = state || createInitialState();
    var sel = s.selections || {};
    var spent = 0;
    var selectedCount = 0;

    CATEGORIES.forEach(function (cat) {
      var val = sel[cat.id];
      if (typeof val === "number" && val >= 1 && val <= 4) {
        spent += val;
        selectedCount += 1;
      }
    });

    var budget = typeof s.budget === "number" ? s.budget : BUDGET;
    return {
      budget: budget,
      spent: spent,
      remaining: Math.max(0, budget - spent),
      selectedCount: selectedCount,
      totalCategories: CATEGORIES.length,
      isComplete: selectedCount === CATEGORIES.length && spent <= budget
    };
  }

  function canSelectOption(state, categoryId, cost) {
    if (!CATEGORY_MAP[categoryId]) return false;
    if (COSTS.indexOf(cost) === -1) return false;

    var s = state || createInitialState();
    var sel = s.selections || {};
    var budget = typeof s.budget === "number" ? s.budget : BUDGET;

    var spentExcludingThis = 0;
    var unselectedOthers = 0;

    CATEGORIES.forEach(function (cat) {
      if (cat.id === categoryId) return;
      var val = sel[cat.id];
      if (typeof val === "number" && val >= 1 && val <= 4) {
        spentExcludingThis += val;
      } else {
        unselectedOthers += 1;
      }
    });

    // Reserve minimum 1 PT per remaining unselected row so player never soft-locks
    return spentExcludingThis + cost + unselectedOthers <= budget;
  }

  function selectOption(state, categoryId, cost) {
    var next = cloneState(state);
    if (!CATEGORY_MAP[categoryId] || COSTS.indexOf(cost) === -1) {
      return next;
    }

    // Reset finished result when editing picks
    next.finished = false;
    next.endingId = null;
    next.recommendation = null;
    next.rp = 0;

    if (next.selections[categoryId] === cost) {
      next.selections[categoryId] = null;
      return next;
    }

    if (!canSelectOption(next, categoryId, cost)) {
      return cloneState(state);
    }

    next.selections[categoryId] = cost;
    return next;
  }

  function scoreToGpuCost(score) {
    if (score <= 9) return 1;
    if (score <= 19) return 2;
    if (score <= 28) return 3;
    return 4;
  }

  function scoreToCpuCost(score) {
    if (score <= 17) return 1;
    if (score <= 29) return 2;
    if (score <= 44) return 3;
    return 4;
  }

  function fallbackCpuCost(cpuName) {
    var name = String(cpuName || "").toLowerCase();
    if (!name) return 2;
    if (/i9|r9|ryzen 9|x3d|ultra 9|7950|9950|14900|13900/.test(name)) return 4;
    if (/i7|r7|ryzen 7|ultra 7|7700|9700|14700|13700|12700/.test(name)) return 3;
    if (/celeron|pentium|athlon|i3-?9|i3-?10|i5-?8|i5-?9|r3/.test(name)) return 1;
    return 2;
  }

  function fallbackGpuCost(gpuName) {
    var name = String(gpuName || "").toLowerCase();
    if (!name) return 2;
    if (/uhd|hd graphics|iris|vega|gt 7|gt 1030|rx 550|mx\d/.test(name)) return 1;
    if (/4090|4080|5090|5080|5070 ti|7900 xtx|9070 xt/.test(name)) return 4;
    if (/4070|3080|3070|5070|7800|7900|9060|9070|6800|6900/.test(name)) return 3;
    return 2;
  }

  function unwrapMatchedHardware(matchResult) {
    if (!matchResult) return null;
    if (matchResult.matched && matchResult.item) return matchResult.item;
    if (!("matched" in matchResult) && typeof matchResult.score === "number") return matchResult;
    return null;
  }

  function calculateUserSpecCosts(spec, benchmarksData) {
    var data = benchmarksData || {};
    var engine = global.BenchmarkEngine || global.BenchmarkCompare || null;

    var matchedCpu = null;
    var matchedGpu = null;

    if (engine && typeof engine.matchCpu === "function" && spec && spec.cpuName && Array.isArray(data.cpus)) {
      matchedCpu = unwrapMatchedHardware(engine.matchCpu(spec.cpuName, data));
    }
    if (engine && typeof engine.matchGpu === "function" && spec && spec.gpuName && Array.isArray(data.gpus)) {
      matchedGpu = unwrapMatchedHardware(engine.matchGpu(spec.gpuName, data));
    }

    var cpuCost =
      matchedCpu && typeof matchedCpu.score === "number"
        ? scoreToCpuCost(matchedCpu.score)
        : fallbackCpuCost(spec && spec.cpuName);

    var gpuCost =
      matchedGpu && typeof matchedGpu.score === "number"
        ? scoreToGpuCost(matchedGpu.score)
        : fallbackGpuCost(spec && spec.gpuName);

    var ramGb = Number(spec && spec.ramGb) || 16;
    var ramCost = ramGb <= 8 ? 1 : ramGb <= 16 ? 2 : ramGb <= 32 ? 3 : 4;

    return {
      gpu: gpuCost,
      cpu: cpuCost,
      ram: ramCost,
      totalCost: gpuCost + cpuCost + ramCost,
      matchedCpuName: matchedCpu ? matchedCpu.name : (spec && spec.cpuName) || "",
      matchedGpuName: matchedGpu ? matchedGpu.name : (spec && spec.gpuName) || ""
    };
  }

  function resolveBuildTier(cpuScore, gpuScore, ramGb, tiers, gamingTiers) {
    if (Array.isArray(gamingTiers) && gamingTiers.length > 0) {
      var totalScore = Math.round(cpuScore * 0.4 + gpuScore * 0.6);
      var sortedGaming = gamingTiers.slice().sort(function (a, b) {
        return (a.minTotalScore || 0) - (b.minTotalScore || 0);
      });
      var bestIdx = 0;
      for (var g = sortedGaming.length - 1; g >= 0; g--) {
        var gt = sortedGaming[g];
        if (
          totalScore >= (gt.minTotalScore || 0) &&
          gpuScore >= (gt.minGpuScore || 0)
        ) {
          bestIdx = g;
          break;
        }
      }
      if (ramGb < 8) {
        bestIdx = Math.max(0, bestIdx - 2);
      } else if (ramGb < 16 && bestIdx >= 4) {
        bestIdx = Math.max(0, bestIdx - 1);
      }
      return sortedGaming[bestIdx];
    }

    if (Array.isArray(tiers) && tiers.length > 0) {
      var sorted = tiers.slice().sort(function (a, b) {
        return (a.minCpuScore || 0) + (a.minGpuScore || 0) - ((b.minCpuScore || 0) + (b.minGpuScore || 0));
      });
      for (var i = sorted.length - 1; i >= 0; i--) {
        var t = sorted[i];
        if (
          cpuScore >= (t.minCpuScore || 0) &&
          gpuScore >= (t.minGpuScore || 0) &&
          ramGb >= (t.minRamGb || 0)
        ) {
          return t;
        }
      }
      return sorted[0];
    }

    return {
      rank: gpuScore < 6 ? 1 : gpuScore < 13 ? 3 : gpuScore < 25 ? 5 : 8,
      label: gpuScore < 6 ? "사무·웹서핑 전용" : gpuScore < 13 ? "FHD 입문 게이밍" : gpuScore < 25 ? "QHD 주류 게이밍" : "4K 하이엔드",
      targetRes: gpuScore < 6 ? "웹·영상 시청" : gpuScore < 13 ? "1080p 60Hz" : gpuScore < 25 ? "1440p 144Hz" : "4K Ultra",
      reason: "GPU·CPU·RAM 종합 점수 기반 추정"
    };
  }

  function pickModelByCost(items, cost, percentileBands, supportRatio) {
    if (!Array.isArray(items) || items.length === 0) return null;
    var sorted = items.slice().sort(function (a, b) {
      return (a.score || 0) - (b.score || 0);
    });
    var band = percentileBands[cost - 1] || [0, 0.2];
    var minIdx = Math.floor((sorted.length - 1) * band[0]);
    var maxIdx = Math.max(minIdx, Math.floor((sorted.length - 1) * band[1]));
    var pickIdx = minIdx + Math.round((maxIdx - minIdx) * supportRatio);
    pickIdx = Math.max(0, Math.min(sorted.length - 1, pickIdx));
    return sorted[pickIdx];
  }

  function recommendBuildSpec(selectionsOrState, benchmarksData) {
    var sel = (selectionsOrState && selectionsOrState.selections) || selectionsOrState || {};
    var data = benchmarksData || {};

    var gpuCost = clampCost(sel.gpu || 1);
    var cpuCost = clampCost(sel.cpu || 1);
    var ramCost = clampCost(sel.ram || 1);
    var supportCost = clampCost(sel.support || 1);

    var supportRatio = (supportCost - 1) / 3;

    // 1pt keeps low index on purpose so 1+1+1+1 maps cleanly to Office/Web (Intel UHD Graphics, score 4)
    var cpuBands = [
      [0.0, 0.12],
      [0.2, 0.42],
      [0.5, 0.74],
      [0.82, 1.0]
    ];
    var gpuBands = [
      [0.0, 0.05],
      [0.16, 0.36],
      [0.48, 0.74],
      [0.82, 1.0]
    ];

    var cpuFallbackScores = [11, 22, 34, 58];
    var gpuFallbackScores = [4, 15, 23, 35];

    var cpuItem = pickModelByCost(data.cpus, cpuCost, cpuBands, supportRatio);
    var gpuItem = pickModelByCost(data.gpus, gpuCost, gpuBands, supportRatio);

    var cpuName = cpuItem ? cpuItem.name : cpuCost + "점대 추천 CPU";
    var cpuBrand = (cpuItem && cpuItem.brand) || "Unknown";
    var cpuScore = cpuItem && typeof cpuItem.score === "number" ? cpuItem.score : cpuFallbackScores[cpuCost - 1];
    var cpuThreads = (cpuItem && cpuItem.threads) || [4, 12, 16, 24][cpuCost - 1];

    var gpuName = gpuItem ? gpuItem.name : gpuCost + "점대 추천 GPU";
    var gpuBrand = (gpuItem && gpuItem.brand) || "Unknown";
    var gpuScore = gpuItem && typeof gpuItem.score === "number" ? gpuItem.score : gpuFallbackScores[gpuCost - 1];
    var gpuVramGb = (gpuItem && gpuItem.vramGb) || [2, 8, 12, 24][gpuCost - 1];

    var ramGb = RAM_GB_BY_COST[ramCost - 1] || 16;
    var tier = resolveBuildTier(cpuScore, gpuScore, ramGb, data.tiers, data.gamingTiers);
    var tierRank = (tier && tier.rank) || 1;
    var tierLabel = (tier && tier.label) || "FHD/QHD 주류 게이밍";
    var targetRes = (tier && tier.targetRes) || "1440p 144Hz";
    var tierReason = (tier && tier.reason) || "";

    var ramBonus = ramGb >= 64 ? 6 : ramGb >= 32 ? 4 : ramGb >= 16 ? 2 : 0;
    var supportBonus = (supportCost - 1) * 1.5;
    var combinedScore = Math.round(cpuScore * 0.4 + gpuScore * 0.6 + ramBonus + supportBonus);

    var summaryText =
      cpuName + " · " + gpuName + " · " + ramGb + "GB RAM (" + tierLabel + " / " + targetRes + ")";

    return {
      cpuName: cpuName,
      cpuBrand: cpuBrand,
      cpuScore: cpuScore,
      cpuThreads: cpuThreads,
      gpuName: gpuName,
      gpuBrand: gpuBrand,
      gpuScore: gpuScore,
      gpuVramGb: gpuVramGb,
      ramGb: ramGb,
      tierRank: tierRank,
      tierLabel: tierLabel,
      targetRes: targetRes,
      tierReason: tierReason,
      combinedScore: combinedScore,
      summaryText: summaryText
    };
  }

  function determineEnding(selections, budgetInfo) {
    var g = clampCost(selections.gpu || 1);
    var c = clampCost(selections.cpu || 1);
    var r = clampCost(selections.ram || 1);
    var s = clampCost(selections.support || 1);
    var total = budgetInfo ? budgetInfo.spent : g + c + r + s;

    // 1. Thermal/Power overload when flagship heat meets minimal cooling/PSU
    if ((s === 1 && (g >= 3 || c >= 3)) || (g + c >= 7 && s <= 2)) {
      return "thermal-bomb";
    }

    // 2. Golden Balance: uses 9-10 PT evenly with no weak link
    var minVal = Math.min(g, c, r, s);
    var maxVal = Math.max(g, c, r, s);
    if (total >= 9 && minVal >= 2 && maxVal - minVal <= 1) {
      return "perfect-balance";
    }

    // 3. GPU Cannon: heavy GPU bias with safe enough support
    if ((g >= 3 && g >= c && g > r) || g === 4) {
      return "gpu-cannon";
    }

    // 4. Workstation: RAM/CPU focus over gaming GPU
    if (r >= 3 || (c + r >= 6 && c + r > g + s)) {
      return "ram-workstation";
    }

    // 5. Budget Survivor: frugal / saved budget builds
    return "budget-survivor";
  }

  function finalizeBuild(state, benchmarksData) {
    var next = cloneState(state);
    var info = getBudgetInfo(next);
    if (!info.isComplete) {
      return next;
    }

    var endingId = determineEnding(next.selections, info);
    var recommendation = recommendBuildSpec(next, benchmarksData || {});
    var savedBonus = Math.max(0, info.budget - info.spent) * 4;
    var gradeBonus = endingId === "perfect-balance" ? 30 : endingId === "thermal-bomb" ? 5 : 15;
    var rp = recommendation.combinedScore * 2 + savedBonus + gradeBonus;

    next.finished = true;
    next.endingId = endingId;
    next.recommendation = recommendation;
    next.rp = rp;
    return next;
  }

  function generateRandomValidState() {
    var state = createInitialState();
    var shuffledCats = CATEGORIES.slice().sort(function () {
      return Math.random() - 0.5;
    });

    shuffledCats.forEach(function (cat) {
      var validCosts = COSTS.filter(function (cost) {
        return canSelectOption(state, cat.id, cost);
      });
      var picked = validCosts[Math.floor(Math.random() * validCosts.length)] || 1;
      state = selectOption(state, cat.id, picked);
    });

    return state;
  }

  var GrowEngine = {
    STORAGE_KEY: STORAGE_KEY,
    BUDGET: BUDGET,
    COSTS: COSTS,
    CATEGORIES: CATEGORIES,
    ENDINGS: ENDINGS,
    calculateUserSpecCosts: calculateUserSpecCosts,
    createInitialState: createInitialState,
    getBudgetInfo: getBudgetInfo,
    canSelectOption: canSelectOption,
    selectOption: selectOption,
    generateRandomValidState: generateRandomValidState,
    finalizeBuild: finalizeBuild,
    recommendBuildSpec: recommendBuildSpec,
    getDiscoveredEndings: getDiscoveredEndings,
    markEndingDiscovered: markEndingDiscovered,
    getEndingById: getEndingById,
    getCategoryById: getCategoryById
  };

  global.GrowEngine = GrowEngine;
})(typeof window !== "undefined" ? window : globalThis);
