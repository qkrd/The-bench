(function (global) {
  "use strict";

  var DEFAULT_SPEC = {
    cpuName: "Intel Core i5-10400F",
    cpuThreads: 12,
    gpuName: "NVIDIA GeForce GTX 1660",
    gpuVramGb: 6,
    ramGb: 16,
    osName: "Windows 10/11",
    sourceType: "fallback"
  };

  function getEl(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseQueryUser() {
    var params = new URLSearchParams(global.location.search || "");
    var id = (params.get("id") || "").trim();
    var name = (params.get("name") || "").trim();
    return {
      id: id || "guest",
      name: name || id || "게스트",
      hasExplicitUser: Boolean(id)
    };
  }

  function buildQuerySuffix(userInfo) {
    if (!userInfo || !userInfo.hasExplicitUser) {
      return "";
    }
    return "?id=" + encodeURIComponent(userInfo.id) + "&name=" + encodeURIComponent(userInfo.name);
  }

  function readRecentLocalSpec(userId) {
    try {
      var sessionRaw = global.sessionStorage.getItem("hw_active_spec_" + userId);
      if (sessionRaw) {
        var parsedSession = JSON.parse(sessionRaw);
        if (parsedSession && (parsedSession.cpuName || parsedSession.gpuName)) {
          return parsedSession;
        }
      }
    } catch (_e) {
      // Ignore sessionStorage errors
    }

    try {
      var directRaw = global.localStorage.getItem("hw_spec_" + userId);
      if (directRaw) {
        var parsedDirect = JSON.parse(directRaw);
        if (parsedDirect && (parsedDirect.cpuName || parsedDirect.gpuName)) {
          return parsedDirect;
        }
      }
      for (var i = 0; i < global.localStorage.length; i++) {
        var key = global.localStorage.key(i);
        if (key && key.indexOf("hw_spec_") === 0) {
          var raw = global.localStorage.getItem(key);
          if (!raw) continue;
          var parsed = JSON.parse(raw);
          if (parsed && (parsed.cpuName || parsed.gpuName)) {
            return parsed;
          }
        }
      }
    } catch (_e2) {
      // Ignore localStorage errors
    }

    return null;
  }

  async function resolveUserSpec(userId) {
    var localFallback = readRecentLocalSpec(userId);

    if (global.AppDB && typeof global.AppDB.loadUserSpec === "function" && userId && userId !== "guest") {
      try {
        var res = await global.AppDB.loadUserSpec(userId);
        if (res && res.ok && res.spec && (res.spec.cpuName || res.spec.gpuName)) {
          return res.spec;
        }
      } catch (_err) {
        // Fallback to local spec
      }
    }

    return localFallback || Object.assign({}, DEFAULT_SPEC);
  }

  function buildCpuChipInlineSvg(tier, uidSuffix) {
    var t = tier >= 3 ? 3 : tier === 2 ? 2 : 1;
    var uid = String(uidSuffix || t);
    var bgGradStart = t === 3 ? "#0f172a" : t === 2 ? "#e0f2fe" : "#f0fdf4";
    var bgGradEnd = t === 3 ? "#1e1b4b" : t === 2 ? "#bae6fd" : "#dcfce7";
    var pcbFill = t === 3 ? "#111827" : t === 2 ? "#0f2942" : "#15803d";
    var pcbInner = t === 3 ? "#1f2937" : t === 2 ? "#1e3a5f" : "#166534";
    var ihsOuter = t === 3 ? "#334155" : t === 2 ? "#cbd5e1" : "#d1d5db";
    var ihsTop = t === 3 ? "#64748b" : t === 2 ? "#f8fafc" : "#f3f4f6";
    var traceColor = t === 3 ? "#facc15" : t === 2 ? "#38bdf8" : "#86efac";
    var coreStroke = t === 3 ? "url(#cpuRgbGrad-" + uid + ")" : t === 2 ? "#0284c7" : "#475569";
    var pinColor = t === 3 ? "#fbbf24" : "#f59e0b";

    var smdDots = "";
    for (var i = 0; i < 6; i++) {
      var xPos = 38 + i * 17;
      smdDots += '<rect x="' + xPos + '" y="14" width="6" height="4" rx="1" fill="' + pinColor + '" stroke="#1e293b" stroke-width="1"/>';
      smdDots += '<rect x="' + xPos + '" y="90" width="6" height="4" rx="1" fill="' + pinColor + '" stroke="#1e293b" stroke-width="1"/>';
    }

    var rgbRing =
      t === 3
        ? '<rect x="44" y="28" width="72" height="52" rx="10" fill="none" stroke="url(#cpuRgbGrad-' + uid + ')" stroke-width="3.5"/>'
        : t === 2
        ? '<rect x="46" y="30" width="68" height="48" rx="9" fill="none" stroke="#38bdf8" stroke-width="2.5"/>'
        : "";

    return (
      '<svg viewBox="0 0 160 108" class="grow-slot-cpu-svg" aria-hidden="true">' +
      "<defs>" +
      '<linearGradient id="cpuBgGrad-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + bgGradStart + '"/>' +
      '<stop offset="100%" stop-color="' + bgGradEnd + '"/>' +
      "</linearGradient>" +
      '<linearGradient id="cpuRgbGrad-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#22d3ee"/>' +
      '<stop offset="50%" stop-color="#a855f7"/>' +
      '<stop offset="100%" stop-color="#facc15"/>' +
      "</linearGradient>" +
      "</defs>" +
      '<rect x="0" y="0" width="160" height="108" fill="url(#cpuBgGrad-' + uid + ')"/>' +
      '<path d="M10 24 H30 M10 54 H26 M10 84 H30 M130 24 H150 M134 54 H150 M130 84 H150" stroke="' + traceColor + '" stroke-width="2" stroke-linecap="round" opacity="0.7"/>' +
      '<rect x="26" y="12" width="108" height="88" rx="12" fill="#0f172a" opacity="0.22"/>' +
      '<rect x="24" y="8" width="112" height="92" rx="10" fill="' + pcbFill + '" stroke="#1e293b" stroke-width="3"/>' +
      '<rect x="30" y="13" width="100" height="82" rx="7" fill="' + pcbInner + '" stroke="#1e293b" stroke-width="1.5"/>' +
      '<polygon points="28,88 38,88 28,78" fill="' + pinColor + '" stroke="#1e293b" stroke-width="1.2"/>' +
      smdDots +
      '<rect x="38" y="22" width="84" height="64" rx="12" fill="' + ihsOuter + '" stroke="#1e293b" stroke-width="2.5"/>' +
      '<path d="M44 26 H116 L120 34 V74 L116 82 H44 L40 74 V34 Z" fill="' + ihsTop + '" stroke="#1e293b" stroke-width="2"/>' +
      '<polygon points="48,27 72,27 52,81 42,81" fill="#ffffff" opacity="0.38"/>' +
      rgbRing +
      '<rect x="64" y="40" width="32" height="28" rx="5" fill="#1e293b"/>' +
      '<rect x="68" y="44" width="24" height="20" rx="3" fill="none" stroke="' + coreStroke + '" stroke-width="2.2"/>' +
      '<circle cx="80" cy="54" r="4" fill="' + traceColor + '"/>' +
      '<circle cx="33" cy="17" r="2.6" fill="#94a3b8" stroke="#1e293b" stroke-width="1.2"/>' +
      '<circle cx="127" cy="17" r="2.6" fill="#94a3b8" stroke="#1e293b" stroke-width="1.2"/>' +
      '<circle cx="33" cy="91" r="2.6" fill="#94a3b8" stroke="#1e293b" stroke-width="1.2"/>' +
      '<circle cx="127" cy="91" r="2.6" fill="#94a3b8" stroke="#1e293b" stroke-width="1.2"/>' +
      "</svg>"
    );
  }

  function initGrowPage() {
    if (!global.GrowEngine) {
      console.error("GrowEngine이 로드되지 않았습니다.");
      return;
    }

    var Engine = global.GrowEngine;
    var userInfo = parseQueryUser();
    var querySuffix = buildQuerySuffix(userInfo);

    var userBadgeEl = getEl("grow-user-badge");
    if (userBadgeEl) {
      userBadgeEl.textContent = userInfo.hasExplicitUser ? userInfo.name : "게스트";
    }

    var baseDashHref = "dashboard.html" + querySuffix;
    var dashLinkEl = getEl("grow-dashboard-link");
    var setupLinkEl = getEl("grow-setup-link");
    var modalDashLinkEl = getEl("grow-ending-dashboard-link");
    if (dashLinkEl) dashLinkEl.href = baseDashHref;
    if (setupLinkEl) setupLinkEl.href = "spec-setup.html" + querySuffix;
    if (modalDashLinkEl) modalDashLinkEl.href = baseDashHref;

    var securityEl = getEl("grow-security-note");
    if (securityEl && global.SpecDetector && typeof global.SpecDetector.getSecurityPolicyNotice === "function") {
      securityEl.textContent = global.SpecDetector.getSecurityPolicyNotice();
    }

    var remainingBadgeEl = getEl("balance-remaining-badge");
    var budgetPipsEl = getEl("balance-budget-pips");
    var specSummaryEl = getEl("grow-spec-summary");
    var selectionBadgeEl = getEl("balance-selection-badge");
    var gridEl = getEl("balance-grid");
    var submitBtn = getEl("balance-submit-btn");
    var randomBtn = getEl("balance-random-btn");
    var resetBtn = getEl("balance-reset-btn");
    var previewListEl = getEl("balance-preview-list");
    var liveTierEl = getEl("balance-live-tier");
    var endingGridEl = getEl("grow-ending-grid");
    var endingCountEl = getEl("grow-ending-count");

    var endingModal = getEl("grow-ending-modal");
    var dxdiagModal = getEl("grow-dxdiag-modal");

    var benchmarksData = null;
    var currentSpec = Object.assign({}, DEFAULT_SPEC);
    var userSpecCosts = Engine.calculateUserSpecCosts(currentSpec, {});
    var gameState = Engine.createInitialState();

    function resetDashLinks() {
      if (dashLinkEl) dashLinkEl.href = baseDashHref;
      if (modalDashLinkEl) modalDashLinkEl.href = baseDashHref;
    }

    function clearGrowSimSpec() {
      try {
        global.sessionStorage.removeItem("hw_grow_sim_spec_" + userInfo.id);
      } catch (_err) {
        // Ignore storage errors
      }
      resetDashLinks();
    }

    function saveGrowSimSpec(rec, endingId) {
      if (!rec) return;
      var endingObj = endingId ? Engine.getEndingById(endingId) : null;
      var payload = {
        cpuName: rec.cpuName || "",
        cpuThreads: rec.cpuThreads || 12,
        gpuName: rec.gpuName || "",
        gpuVramGb: rec.gpuVramGb || 8,
        ramGb: typeof rec.ramGb === "number" ? rec.ramGb : 16,
        osName: "GROW 10pt Build (" + (endingObj ? endingObj.title : "커스텀 견적") + ")",
        sourceType: "grow-build",
        endingId: endingId || null,
        endingTitle: endingObj ? endingObj.title : "",
        combinedScore: typeof rec.combinedScore === "number" ? rec.combinedScore : null
      };
      try {
        global.sessionStorage.setItem("hw_grow_sim_spec_" + userInfo.id, JSON.stringify(payload));
      } catch (_err) {
        // Ignore storage errors
      }
      var simHref = "dashboard.html" + (querySuffix ? querySuffix + "&sim=grow" : "?sim=grow");
      if (dashLinkEl) dashLinkEl.href = simHref;
      if (modalDashLinkEl) modalDashLinkEl.href = simHref;
    }

    function renderSpecSummary() {
      if (!specSummaryEl) return;
      var sourceTag =
        currentSpec.sourceType === "dxdiag"
          ? "DxDiag 실측"
          : currentSpec.sourceType === "manual" || currentSpec.sourceType === "saved"
          ? "저장된 스펙"
          : "기본 기준 스펙";

      var pills = [
        sourceTag,
        "CPU: " + (currentSpec.cpuName || DEFAULT_SPEC.cpuName),
        "GPU: " + (currentSpec.gpuName || DEFAULT_SPEC.gpuName),
        "RAM: " + (currentSpec.ramGb || 16) + "GB"
      ];

      if (userSpecCosts) {
        pills.push(
          "내 PC 환산: GPU " +
            userSpecCosts.gpu +
            "점 · CPU " +
            userSpecCosts.cpu +
            "점 · RAM " +
            userSpecCosts.ram +
            "점"
        );
      }

      specSummaryEl.innerHTML = pills
        .map(function (text, idx) {
          var isHighlight = idx === pills.length - 1 && userSpecCosts;
          var style = isHighlight ? ' style="background:#dcfce7; border-color:#1e293b;"' : "";
          return '<span class="grow-spec-pill"' + style + ">" + escapeHtml(text) + "</span>";
        })
        .join("");
    }

    function renderBudgetHud(budgetInfo) {
      if (remainingBadgeEl) {
        remainingBadgeEl.textContent =
          "남은 포인트: " + budgetInfo.remaining + " / " + budgetInfo.budget + " PT";
      }

      if (budgetPipsEl) {
        var pipsHtml = "";
        for (var i = 0; i < budgetInfo.budget; i++) {
          var isSpent = i < budgetInfo.spent;
          pipsHtml += '<span class="balance-pip' + (isSpent ? " is-spent" : "") + '"></span>';
        }
        budgetPipsEl.innerHTML = pipsHtml;
      }

      if (selectionBadgeEl) {
        selectionBadgeEl.textContent =
          budgetInfo.selectedCount + " / " + budgetInfo.totalCategories + " 선택";
      }

      if (submitBtn) {
        submitBtn.disabled = !budgetInfo.isComplete;
        submitBtn.textContent = budgetInfo.isComplete
          ? "결과 확인하기! (사용 " + budgetInfo.spent + "/" + budgetInfo.budget + " PT)"
          : "결과 확인하기! (" + budgetInfo.selectedCount + "/" + budgetInfo.totalCategories + " 선택 필요)";
      }
    }

    function renderBalanceGrid() {
      if (!gridEl) return;
      var html = [];

      // Table column headers
      html.push('<div class="balance-corner-head" role="columnheader">부품 \\ 비용</div>');
      Engine.COSTS.forEach(function (cost) {
        html.push(
          '<div class="balance-col-head cost-' +
            cost +
            '" role="columnheader">' +
            cost +
            "점</div>"
        );
      });

      // 4 category rows
      Engine.CATEGORIES.forEach(function (cat) {
        html.push(
          '<div class="balance-row-head" role="rowheader">' +
            '<span class="balance-row-head-name">' +
            escapeHtml(cat.shortName) +
            "</span>" +
            '<span class="balance-row-head-role">' +
            escapeHtml(cat.role) +
            "</span>" +
            "</div>"
        );

        cat.options.forEach(function (opt) {
          var selectedCost = gameState.selections[cat.id];
          var isSelected = selectedCost === opt.cost;
          var allowed = isSelected || Engine.canSelectOption(gameState, cat.id, opt.cost);
          var isMyPc = Boolean(userSpecCosts && userSpecCosts[cat.id] === opt.cost);

          var cls = "balance-cell";
          if (isSelected) cls += " is-selected";
          if (!allowed) cls += " is-unaffordable";

          var mediaHtml =
            cat.id === "cpu"
              ? buildCpuChipInlineSvg(opt.svgTier || 1, opt.cost)
              : '<img src="' + escapeHtml(opt.img) + '" alt="' + escapeHtml(opt.title) + '" loading="lazy">';

          html.push(
            '<button type="button" class="' +
              cls +
              '" role="gridcell"' +
              ' data-category-id="' +
              escapeHtml(cat.id) +
              '"' +
              ' data-cost="' +
              opt.cost +
              '"' +
              ' aria-pressed="' +
              (isSelected ? "true" : "false") +
              '"' +
              (allowed ? "" : " disabled") +
              ">" +
              (isMyPc ? '<span class="balance-mypc-tag">내 PC</span>' : "") +
              (isSelected ? '<span class="balance-selected-tag">선택됨</span>' : "") +
              '<div class="balance-cell-media">' +
              mediaHtml +
              "</div>" +
              '<span class="balance-cell-title">' +
              escapeHtml(opt.title) +
              "</span>" +
              '<span class="balance-cell-desc">' +
              escapeHtml(opt.desc) +
              "</span>" +
              "</button>"
          );
        });
      });

      gridEl.innerHTML = html.join("");
    }

    function renderPreviewSidebar(budgetInfo) {
      if (previewListEl) {
        previewListEl.innerHTML = Engine.CATEGORIES.map(function (cat) {
          var chosenCost = gameState.selections[cat.id];
          var chosenOpt = null;
          if (typeof chosenCost === "number") {
            for (var i = 0; i < cat.options.length; i++) {
              if (cat.options[i].cost === chosenCost) {
                chosenOpt = cat.options[i];
                break;
              }
            }
          }

          return (
            '<div class="balance-preview-item' +
            (chosenOpt ? " is-filled" : "") +
            '">' +
            '<span class="balance-preview-cat">' +
            escapeHtml(cat.shortName) +
            "</span>" +
            '<span class="balance-preview-val">' +
            (chosenOpt
              ? escapeHtml(chosenOpt.title) +
                '<span class="balance-preview-cost">' +
                chosenOpt.cost +
                "점</span>"
              : "아직 선택 전") +
            "</span>" +
            "</div>"
          );
        }).join("");
      }

      if (liveTierEl) {
        if (budgetInfo.selectedCount === 0) {
          liveTierEl.innerHTML =
            "<strong>예상 포지션: 대기 중</strong><br>" +
            "표에서 4개 부품을 하나씩 고르면 예상 PC 등급과 권장 해상도가 바로 계산됩니다.";
          return;
        }

        var previewRec = Engine.recommendBuildSpec(gameState, benchmarksData || {});
        var statusNote = budgetInfo.isComplete
          ? "조합 완료! 왼쪽 아래 <strong>[결과 확인하기!]</strong> 버튼을 누르세요."
          : "남은 예산 <strong>" +
            budgetInfo.remaining +
            " PT</strong> · 미선택 항목은 1점 기준으로 임시 계산됩니다.";

        liveTierEl.innerHTML =
          "<strong>예상 포지션: " +
          escapeHtml(previewRec.tierLabel) +
          " (" +
          escapeHtml(previewRec.targetRes) +
          ")</strong><br>" +
          escapeHtml(previewRec.cpuName) +
          " + " +
          escapeHtml(previewRec.gpuName) +
          " + " +
          previewRec.ramGb +
          "GB<br>" +
          '<span style="color:var(--grow-blue-deep);">' +
          statusNote +
          "</span>";
      }
    }

    function renderEndingCollection() {
      if (!endingGridEl || !endingCountEl) return;
      var discovered = Engine.getDiscoveredEndings();
      endingCountEl.textContent = "발견 " + discovered.length + " / " + Engine.ENDINGS.length;

      endingGridEl.innerHTML = Engine.ENDINGS.map(function (ending) {
        var unlocked = discovered.indexOf(ending.id) !== -1;
        var cardClass =
          "grow-ending-card" +
          (unlocked ? " is-unlocked" : "") +
          (unlocked && ending.grade === "S" ? " is-secret" : "");

        if (unlocked) {
          return (
            '<div class="' +
            cardClass +
            '">' +
            "<strong>[" +
            escapeHtml(ending.grade) +
            "] " +
            escapeHtml(ending.title) +
            "</strong>" +
            '<span style="font-size:0.72rem; font-weight:700;">' +
            escapeHtml(ending.tagline) +
            "</span>" +
            "</div>"
          );
        }

        return (
          '<div class="' +
          cardClass +
          '">' +
          "<strong>??? (미발견)</strong>" +
          '<span style="font-size:0.71rem; font-weight:700;">힌트: ' +
          escapeHtml(ending.hint) +
          "</span>" +
          "</div>"
        );
      }).join("");
    }

    function closeEndingModal() {
      if (endingModal) endingModal.classList.remove("is-open");
    }

    function openEndingModal() {
      if (!endingModal || !gameState.finished || !gameState.endingId) return;
      var ending = Engine.getEndingById(gameState.endingId);
      if (!ending) return;

      var titleEl = getEl("grow-ending-title");
      var rankEl = getEl("grow-ending-rank");
      var rpEl = getEl("grow-ending-rp");
      var badgeTagEl = getEl("grow-ending-badge-tag");
      var reasonEl = getEl("grow-ending-reason");
      var recommendEl = getEl("grow-ending-recommend");

      var budgetInfo = Engine.getBudgetInfo(gameState);
      var sel = gameState.selections || {};

      if (titleEl) titleEl.textContent = ending.title;
      if (rankEl) rankEl.textContent = "RANK " + ending.grade;
      if (rpEl) rpEl.textContent = String(gameState.rp || 0);
      if (badgeTagEl) badgeTagEl.textContent = ending.badge || "엔딩 달성";
      if (reasonEl) {
        reasonEl.innerHTML =
          "<strong>" +
          escapeHtml(ending.tagline) +
          "</strong><br>" +
          escapeHtml(ending.description) +
          '<br><span style="font-size:0.82rem; color:var(--grow-ink-muted);">' +
          "배분: GPU " +
          sel.gpu +
          "점 · CPU " +
          sel.cpu +
          "점 · RAM " +
          sel.ram +
          "점 · 파워/쿨링 " +
          sel.support +
          "점 (총 " +
          budgetInfo.spent +
          "/" +
          budgetInfo.budget +
          " PT)</span>";
      }

      if (recommendEl) {
        var rec = gameState.recommendation || Engine.recommendBuildSpec(gameState, benchmarksData || {});
        if (rec) {
          saveGrowSimSpec(rec, gameState.endingId);
          var gradeText = [rec.tierLabel, rec.targetRes].filter(Boolean).join(" · ") || "-";

          recommendEl.innerHTML =
            '<div class="grow-recommend-header">' +
            '<span class="grow-recommend-title">추천 PC 스펙 &amp; 벤치마크</span>' +
            '<span class="grow-recommend-score-pill">종합 ' +
            escapeHtml(String(rec.combinedScore)) +
            "점</span>" +
            "</div>" +
            '<div class="grow-recommend-grid">' +
            '<div class="grow-recommend-item">' +
            '<span class="grow-recommend-label">추천 CPU</span>' +
            '<strong class="grow-recommend-value">' +
            escapeHtml(rec.cpuName) +
            "</strong>" +
            '<span class="grow-recommend-sub">벤치마크 ' +
            escapeHtml(String(rec.cpuScore)) +
            "점</span>" +
            "</div>" +
            '<div class="grow-recommend-item">' +
            '<span class="grow-recommend-label">추천 GPU</span>' +
            '<strong class="grow-recommend-value">' +
            escapeHtml(rec.gpuName) +
            "</strong>" +
            '<span class="grow-recommend-sub">벤치마크 ' +
            escapeHtml(String(rec.gpuScore)) +
            "점</span>" +
            "</div>" +
            '<div class="grow-recommend-item">' +
            '<span class="grow-recommend-label">추천 RAM &amp; 등급</span>' +
            '<strong class="grow-recommend-value">RAM ' +
            escapeHtml(String(rec.ramGb)) +
            "GB</strong>" +
            '<span class="grow-recommend-sub">' +
            escapeHtml(gradeText) +
            "</span>" +
            "</div>" +
            '<div class="grow-recommend-item is-highlight">' +
            '<span class="grow-recommend-label">종합 예상 점수</span>' +
            '<strong class="grow-recommend-value">' +
            escapeHtml(String(rec.combinedScore)) +
            " PT</strong>" +
            '<span class="grow-recommend-sub">' +
            escapeHtml(rec.tierReason || "목표 해상도 " + rec.targetRes) +
            "</span>" +
            "</div>" +
            "</div>";
          recommendEl.style.display = "flex";
        } else {
          recommendEl.innerHTML = "";
          recommendEl.style.display = "none";
        }
      }

      endingModal.classList.add("is-open");
    }

    function renderAll() {
      var budgetInfo = Engine.getBudgetInfo(gameState);
      renderSpecSummary();
      renderBudgetHud(budgetInfo);
      renderBalanceGrid();
      renderPreviewSidebar(budgetInfo);
      renderEndingCollection();
    }

    function resetGame() {
      closeEndingModal();
      clearGrowSimSpec();
      gameState = Engine.createInitialState();
      renderAll();
    }

    async function handleDxDiagFile(file) {
      var fb = getEl("grow-dxdiag-feedback");
      if (!file) return;
      if (!global.SpecDetector || typeof global.SpecDetector.parseDxDiagText !== "function") {
        if (fb) fb.textContent = "SpecDetector 모듈을 찾을 수 없습니다.";
        return;
      }
      try {
        var text = await file.text();
        var parsed = global.SpecDetector.parseDxDiagText(text);
        if (!parsed || !parsed.ok) {
          if (fb) fb.textContent = (parsed && parsed.error) || "DxDiag.txt 파싱에 실패했습니다.";
          return;
        }
        currentSpec = {
          cpuName: parsed.cpuName || DEFAULT_SPEC.cpuName,
          cpuThreads: parsed.cpuThreads || DEFAULT_SPEC.cpuThreads,
          gpuName: parsed.gpuName || DEFAULT_SPEC.gpuName,
          gpuVramGb: parsed.gpuVramGb || DEFAULT_SPEC.gpuVramGb,
          ramGb: parsed.ramGb || DEFAULT_SPEC.ramGb,
          osName: parsed.osName || DEFAULT_SPEC.osName,
          sourceType: "dxdiag",
          updatedAt: new Date().toISOString()
        };
        try {
          global.sessionStorage.setItem("hw_active_spec_" + userInfo.id, JSON.stringify(currentSpec));
        } catch (_err) {
          // Ignore storage error
        }
        if (global.AppDB && typeof global.AppDB.saveUserSpec === "function" && userInfo.hasExplicitUser) {
          await global.AppDB.saveUserSpec(userInfo.id, currentSpec);
        }
        userSpecCosts = Engine.calculateUserSpecCosts(currentSpec, benchmarksData || {});
        if (fb) {
          fb.textContent =
            "적용 완료: " + currentSpec.cpuName + " / " + currentSpec.gpuName + " / " + currentSpec.ramGb + "GB";
        }
        if (dxdiagModal) dxdiagModal.classList.remove("is-open");
        renderAll();
      } catch (err) {
        if (fb) fb.textContent = "파일 읽기 오류: " + err.message;
      }
    }

    if (gridEl) {
      gridEl.addEventListener("click", function (event) {
        var cell = event.target.closest(".balance-cell");
        if (!cell || cell.disabled) return;
        var categoryId = cell.getAttribute("data-category-id");
        var cost = Number(cell.getAttribute("data-cost"));
        if (!categoryId || !cost) return;
        clearGrowSimSpec();
        gameState = Engine.selectOption(gameState, categoryId, cost);
        renderAll();
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        var budgetInfo = Engine.getBudgetInfo(gameState);
        if (!budgetInfo.isComplete) return;
        gameState = Engine.finalizeBuild(gameState, benchmarksData || {});
        if (gameState.finished && gameState.endingId) {
          Engine.markEndingDiscovered(gameState.endingId);
          renderAll();
          openEndingModal();
        }
      });
    }

    if (randomBtn) {
      randomBtn.addEventListener("click", function () {
        closeEndingModal();
        clearGrowSimSpec();
        gameState = Engine.generateRandomValidState();
        renderAll();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetGame);
    }

    var closeEndingBtn = getEl("close-ending-modal-btn");
    if (closeEndingBtn) closeEndingBtn.addEventListener("click", closeEndingModal);

    var retryEndingBtn = getEl("grow-ending-retry-btn");
    if (retryEndingBtn) retryEndingBtn.addEventListener("click", resetGame);

    if (endingModal) {
      endingModal.addEventListener("click", function (event) {
        if (event.target === endingModal) closeEndingModal();
      });
    }

    var openDxDiagBtn = getEl("open-dxdiag-modal-btn");
    if (openDxDiagBtn && dxdiagModal) {
      openDxDiagBtn.addEventListener("click", function () {
        var fb = getEl("grow-dxdiag-feedback");
        if (fb) fb.textContent = "";
        dxdiagModal.classList.add("is-open");
      });
    }

    var closeDxDiagBtn = getEl("close-dxdiag-modal-btn");
    if (closeDxDiagBtn && dxdiagModal) {
      closeDxDiagBtn.addEventListener("click", function () {
        dxdiagModal.classList.remove("is-open");
      });
    }

    if (dxdiagModal) {
      dxdiagModal.addEventListener("click", function (event) {
        if (event.target === dxdiagModal) dxdiagModal.classList.remove("is-open");
      });
    }

    var dxdiagInput = getEl("grow-dxdiag-file-input");
    if (dxdiagInput) {
      dxdiagInput.addEventListener("change", function (event) {
        var file = event.target.files && event.target.files[0];
        handleDxDiagFile(file);
        dxdiagInput.value = "";
      });
    }

    var dxdiagDropzone = getEl("grow-dxdiag-dropzone");
    if (dxdiagDropzone) {
      dxdiagDropzone.addEventListener("dragover", function (event) {
        event.preventDefault();
        dxdiagDropzone.style.background = "#fef3c7";
      });
      dxdiagDropzone.addEventListener("dragleave", function () {
        dxdiagDropzone.style.background = "";
      });
      dxdiagDropzone.addEventListener("drop", function (event) {
        event.preventDefault();
        dxdiagDropzone.style.background = "";
        var file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        handleDxDiagFile(file);
      });
    }

    (async function bootstrap() {
      try {
        var res = await global.fetch("../data/benchmarks.json");
        if (res && res.ok) {
          benchmarksData = await res.json();
        }
      } catch (err) {
        console.warn("benchmarks.json load failed:", err);
      }

      currentSpec = await resolveUserSpec(userInfo.id);
      userSpecCosts = Engine.calculateUserSpecCosts(currentSpec, benchmarksData || {});
      renderAll();
    })();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGrowPage);
  } else {
    initGrowPage();
  }
})(window);
