/* ==========================================================================
   MARITIME ENGLISH PRO — INTERACTIVE SVG DIAGRAMS, SHIPPING DOCUMENTS & Q4 TIPS
   Aligned 100% with NTU Maritime English Curriculum (Lessons 1–8 & Exam Q4)
   ========================================================================== */
window.MARITIME_EXTRAS = {
  lessonVisuals: {
    1: {
      lessonId: 1,
      diagramTitle: "Sơ đồ Giải phẫu Tàu thương mại & Phân loại Hầm hàng",
      diagramSubtitle: "Merchant Ship Anatomy, Hull Dimensions & Hold Cross-Sections (Multi-deck vs. Bulk vs. OBO)",
      badge: "NAVAL ARCHITECTURE • LESSON 1",
      svgHtml: `
        <svg viewBox="0 0 820 410" width="100%" role="img" aria-label="Merchant Ship Anatomy and Classification Diagram" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l1Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#0d2847"/>
            </linearGradient>
            <linearGradient id="l1Sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0284c7" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#0369a1" stop-opacity="0.72"/>
            </linearGradient>
            <linearGradient id="l1Hull" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#1e3a5f"/>
              <stop offset="100%" stop-color="#2563eb"/>
            </linearGradient>
          </defs>
          <rect width="820" height="410" rx="14" fill="url(#l1Bg)"/>
          <g stroke="rgba(56,189,248,0.09)" stroke-width="1">
            <line x1="0" y1="70" x2="820" y2="70"/><line x1="0" y1="140" x2="820" y2="140"/>
            <line x1="0" y1="210" x2="820" y2="210"/><line x1="0" y1="280" x2="820" y2="280"/>
            <line x1="140" y1="0" x2="140" y2="410"/><line x1="280" y1="0" x2="280" y2="410"/>
            <line x1="420" y1="0" x2="420" y2="410"/><line x1="560" y1="0" x2="560" y2="410"/>
            <line x1="700" y1="0" x2="700" y2="410"/>
          </g>
          <text x="22" y="28" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.4">FIG 1.1 — GENERAL CARGO / MULTI-DECK VESSEL PROFILE &amp; CLASSIFICATION</text>

          <!-- Water & Waterline -->
          <rect x="16" y="205" width="788" height="72" rx="6" fill="url(#l1Sea)"/>
          <line x1="16" y1="205" x2="804" y2="205" stroke="#38bdf8" stroke-width="2" stroke-dasharray="7 4"/>
          <text x="720" y="199" fill="#38bdf8" font-size="10.5" font-weight="700">WATERLINE (WL)</text>

          <!-- Ship Superstructure & Bridge Aft -->
          <rect x="122" y="88" width="92" height="64" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>
          <rect x="132" y="64" width="76" height="24" rx="3" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.5"/>
          <rect x="142" y="70" width="56" height="9" rx="2" fill="#0284c7"/>
          <!-- Funnel & Mast -->
          <polygon points="102,88 118,88 114,54 98,54" fill="#f59e0b"/>
          <line x1="170" y1="64" x2="170" y2="38" stroke="#cbd5e1" stroke-width="2"/>
          <line x1="158" y1="46" x2="182" y2="46" stroke="#38bdf8" stroke-width="2"/>

          <!-- Ship Hull & Forecastle -->
          <path d="M 74 152 L 615 152 L 650 134 L 748 134 L 716 205 L 696 250 L 96 250 L 74 202 Z" fill="url(#l1Hull)" stroke="#7dd3fc" stroke-width="2"/>
          <!-- Lower Underwater Red Boot-topping -->
          <path d="M 75 205 L 716 205 L 696 250 L 96 250 Z" fill="#991b1b" fill-opacity="0.72" stroke="#f87171" stroke-width="1.2"/>
          <!-- Rudder & Propeller -->
          <rect x="68" y="218" width="10" height="26" rx="2" fill="#cbd5e1"/>
          <circle cx="84" cy="233" r="7" fill="#fbbf24"/>

          <!-- Cargo Holds & 'Tween-deck inside Hull -->
          <rect x="242" y="160" width="160" height="80" rx="4" fill="#09192f" stroke="#38bdf8" stroke-width="1.4"/>
          <line x1="242" y1="196" x2="402" y2="196" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="6 3"/>
          <text x="272" y="182" fill="#fde68a" font-size="10" font-weight="700">'TWEEN-DECK SPACE</text>
          <text x="278" y="224" fill="#93c5fd" font-size="10" font-weight="700">LOWER HOLD #2</text>

          <rect x="424" y="160" width="164" height="80" rx="4" fill="#09192f" stroke="#38bdf8" stroke-width="1.4"/>
          <line x1="424" y1="196" x2="588" y2="196" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="6 3"/>
          <text x="458" y="182" fill="#fde68a" font-size="10" font-weight="700">'TWEEN-DECK #1</text>
          <text x="466" y="224" fill="#93c5fd" font-size="10" font-weight="700">LOWER HOLD #1</text>

          <!-- Hatch Coamings & Cranes -->
          <rect x="266" y="144" width="112" height="8" fill="#38bdf8"/>
          <rect x="450" y="144" width="112" height="8" fill="#38bdf8"/>
          <line x1="413" y1="152" x2="413" y2="96" stroke="#cbd5e1" stroke-width="3"/>
          <line x1="413" y1="104" x2="354" y2="76" stroke="#fbbf24" stroke-width="2"/>
          <line x1="413" y1="104" x2="474" y2="76" stroke="#fbbf24" stroke-width="2"/>

          <!-- Dimension Markers: Freeboard & Draught -->
          <line x1="612" y1="152" x2="612" y2="205" stroke="#34d399" stroke-width="2"/>
          <line x1="606" y1="152" x2="618" y2="152" stroke="#34d399" stroke-width="2"/>
          <line x1="606" y1="205" x2="618" y2="205" stroke="#34d399" stroke-width="2"/>

          <line x1="636" y1="205" x2="636" y2="250" stroke="#fb7185" stroke-width="2"/>
          <line x1="630" y1="205" x2="642" y2="205" stroke="#fb7185" stroke-width="2"/>
          <line x1="630" y1="250" x2="642" y2="250" stroke="#fb7185" stroke-width="2"/>

          <!-- Bottom Comparative Cross-Sections: Container vs Bulk vs OBO -->
          <g transform="translate(24, 290)">
            <rect x="0" y="0" width="244" height="102" rx="10" fill="rgba(15,23,42,0.82)" stroke="rgba(56,189,248,0.35)"/>
            <text x="14" y="20" fill="#38bdf8" font-size="11" font-weight="700">A. CONTAINER / MULTI-DECK</text>
            <path d="M 24 34 L 96 34 L 90 86 L 30 86 Z" fill="#1e293b" stroke="#7dd3fc" stroke-width="1.5"/>
            <rect x="34" y="40" width="23" height="16" fill="#f59e0b"/><rect x="61" y="40" width="23" height="16" fill="#38bdf8"/>
            <rect x="34" y="61" width="23" height="18" fill="#10b981"/><rect x="61" y="61" width="23" height="18" fill="#f59e0b"/>
            <text x="108" y="48" fill="#e2e8f0" font-size="10">• Standard dimensions</text>
            <text x="108" y="65" fill="#cbd5e1" font-size="10">• Easy package stowage</text>
            <text x="108" y="82" fill="#93c5fd" font-size="10">• Modern dry cargo</text>
          </g>

          <g transform="translate(288, 290)">
            <rect x="0" y="0" width="244" height="102" rx="10" fill="rgba(15,23,42,0.82)" stroke="rgba(251,191,36,0.38)"/>
            <text x="14" y="20" fill="#fbbf24" font-size="11" font-weight="700">B. BULK CARRIER (NO 'TWEEN)</text>
            <path d="M 24 34 L 96 34 L 90 86 L 30 86 Z" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5"/>
            <polygon points="24,34 40,34 30,50" fill="#334155"/><polygon points="96,34 80,34 90,50" fill="#334155"/>
            <path d="M 32 72 Q 60 50 88 72 L 88 84 L 32 84 Z" fill="#d97706"/>
            <text x="108" y="48" fill="#e2e8f0" font-size="10">• NO 'tween-decks</text>
            <text x="108" y="65" fill="#cbd5e1" font-size="10">• Cargo carried loose</text>
            <text x="108" y="82" fill="#fde68a" font-size="10">• Grain, coal, ore</text>
          </g>

          <g transform="translate(552, 290)">
            <rect x="0" y="0" width="244" height="102" rx="10" fill="rgba(15,23,42,0.82)" stroke="rgba(16,185,129,0.42)"/>
            <text x="14" y="20" fill="#34d399" font-size="11" font-weight="700">C. OBO SHIP (OIL/BULK/ORE)</text>
            <path d="M 20 34 L 100 34 L 94 86 L 26 86 Z" fill="#1e293b" stroke="#34d399" stroke-width="1.5"/>
            <rect x="25" y="44" width="14" height="38" fill="#0284c7"/>
            <rect x="81" y="44" width="14" height="38" fill="#0284c7"/>
            <path d="M 43 68 Q 60 52 77 68 L 77 82 L 43 82 Z" fill="#f59e0b"/>
            <text x="108" y="48" fill="#e2e8f0" font-size="10">• Dual-purpose carrier</text>
            <text x="108" y="65" fill="#cbd5e1" font-size="10">• Carries dry &amp; liquid</text>
            <text x="108" y="82" fill="#6ee7b7" font-size="10">• Oil / Bulk / Ore holds</text>
          </g>

          <!-- Interactive Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="Bow">
            <circle cx="742" cy="140" r="13" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="742" y="144" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="Forecastle">
            <circle cx="684" cy="134" r="13" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="684" y="138" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Bridge">
            <circle cx="170" cy="68" r="13" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="170" y="72" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Superstructure">
            <circle cx="168" cy="120" r="13" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="168" y="124" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="Tween-deck">
            <circle cx="322" cy="196" r="13" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="322" y="200" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Hull and Cargo Hold">
            <circle cx="572" cy="222" r="13" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="572" y="226" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">6</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="6" tabindex="0" role="button" aria-label="Freeboard">
            <circle cx="612" cy="178" r="13" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="612" y="182" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">7</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="7" tabindex="0" role="button" aria-label="Draught and Waterline">
            <circle cx="636" cy="228" r="13" fill="#fb7185" stroke="#fff" stroke-width="2"/>
            <text x="636" y="232" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">8</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="8" tabindex="0" role="button" aria-label="Stern">
            <circle cx="80" cy="182" r="13" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="80" y="186" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">9</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="9" tabindex="0" role="button" aria-label="OBO vs Bulk vs Container">
            <circle cx="780" cy="306" r="13" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="780" y="310" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="800">10</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "Bow",
          ipa: "/baʊ/",
          meaningVi: "Mũi tàu — phần phía trước nhất của thân tàu; trên phà (ferries) thường có cửa ở mũi hoặc đuôi tàu để xe cộ lên xuống.",
          contextEn: "Many ferries are designed to carry vehicles; therefore, they have doors at the stern or bow."
        },
        {
          id: 2,
          term: "Forecastle",
          ipa: "/ˈfəʊk.səl/",
          meaningVi: "Thượng tầng mũi tàu — boong dâng cao ở mũi tàu nơi bố trí tời neo (windlass) và dây buộc tàu.",
          contextEn: "Attention to NTU pronunciation: Forecastle is pronounced /ˈfəʊk.səl/, not 'fore-castle'."
        },
        {
          id: 3,
          term: "Bridge",
          ipa: "/brɪdʒ/",
          meaningVi: "Buồng lái — trung tâm chỉ huy điều động hàng hải, luôn có sĩ quan trực ca 24/24.",
          contextEn: "An officer is always on watch on the bridge as the Master's representative."
        },
        {
          id: 4,
          term: "Superstructure",
          ipa: "/ˈsuː.pəˌstrʌk.tʃər/",
          meaningVi: "Kiến trúc thượng tầng — khối nhà ở, buồng lái và phòng sinh hoạt nằm phía trên boong chính.",
          contextEn: "The superstructure houses the crew accommodation, bridge, saloon, and radio room."
        },
        {
          id: 5,
          term: "'Tween-deck",
          ipa: "/twiːn dek/",
          meaningVi: "Boong trung gian — chia ngang hầm hàng trên tàu đa boong (multi-deck vessel) giúp chất xếp các kiện hàng lẻ dễ dàng hơn.",
          contextEn: "Multi-deck holds are divided horizontally by one or two 'tween decks; bulk carriers do NOT have 'tween decks."
        },
        {
          id: 6,
          term: "Hull",
          ipa: "/hʌl/",
          meaningVi: "Thân tàu (vỏ tàu) & Hầm hàng (Hold) — kết cấu chịu lực kín nước đảm bảo tàu đủ điều kiện đi biển (seaworthy).",
          contextEn: "Cargo is stowed inside the holds within the watertight hull of the merchant vessel."
        },
        {
          id: 7,
          term: "Freeboard",
          ipa: "/ˈfriː.bɔːd/",
          meaningVi: "Mạn khô — khoảng cách thẳng đứng tính từ đường mớn nước (waterline) lên đến mép boong chính.",
          contextEn: "Adequate freeboard is essential for reserve buoyancy and seaworthiness in rough weather."
        },
        {
          id: 8,
          term: "Draught",
          ipa: "/drɑːft/",
          meaningVi: "Mớn nước (cùng Đường mớn nước Waterline /ˈwɔː.tə.laɪn/) — chiều sâu từ mặt nước xuống đáy sống tàu (keel).",
          contextEn: "Draught (/drɑːft/) determines the minimum depth of water required for safe berthing."
        },
        {
          id: 9,
          term: "Stern",
          ipa: "/stɜːn/",
          meaningVi: "Đuôi tàu (Lái tàu) — phần sau cùng của tàu nơi lắp chân vịt (propeller), bánh lái (rudder) và cửa phà Ro-Ro.",
          contextEn: "Ferries have vehicle ramp doors at either the stern or the bow."
        },
        {
          id: 10,
          term: "OBO (oil, bulk, ore)",
          ipa: "/ɔɪl bʌlk ɔːr/",
          meaningVi: "Tàu hỗn hợp Dầu – Hàng rời – Quặng: chở được CẢ hàng khô lẫn hàng lỏng (khác với Bulk carrier chỉ chở hàng khô rời và Container ship chở container tiêu chuẩn).",
          contextEn: "One type carries dry cargo, the other carries liquid cargo; however, an OBO ship is designed to carry both."
        }
      ],
      documentCard: {
        docType: "SHIP'S PARTICULARS & CLASSIFICATION CARD",
        docCode: "FORM NTU-SP-01 • IMO REGISTRY",
        stampText: "CLASS 100A1 SEAWORTHY",
        titleEn: "Certificate of Vessel Particulars & Fleet Classification",
        titleVi: "Phiếu Thông số Kỹ thuật Tàu & Bảng Phân loại Đội tàu Thương mại",
        introVi: "Chứng từ tóm tắt thông số vỏ tàu (Hull Dimensions) trên buồng lái và đối chiếu đặc điểm thiết kế các nhóm tàu trong Bài 1.",
        fields: [
          {
            labelEn: "Vessel Name & Type",
            labelVi: "Tên tàu & Cấp loại tàu",
            valueEn: "M/V OCEAN HARMONY — Multi-Deck General Cargo Vessel",
            valueVi: "Tàu hàng bách hóa đa boong (chở kiện hàng lẻ & thùng phuy hóa chất)",
            term: "Multi-deck",
            ipa: "/ˈmʌl.ti.dek/"
          },
          {
            labelEn: "Hold Configuration",
            labelVi: "Kết cấu hầm hàng",
            valueEn: "4 Cargo Holds divided horizontally by 2 'Tween-decks",
            valueVi: "4 hầm hàng chia ngang bởi 2 boong trung gian giúp dễ xếp kiện lẻ (individual packages)",
            term: "'Tween-deck",
            ipa: "/twiːn dek/"
          },
          {
            labelEn: "Summer Draught / Freeboard",
            labelVi: "Mớn nước mùa hè / Mạn khô",
            valueEn: "Draught: 9.40 m • Freeboard: 3.85 m at Summer Waterline",
            valueVi: "Mớn nước (phần chìm): 9,40 m • Mạn khô (từ đường nước lên boong): 3,85 m",
            term: "Freeboard",
            ipa: "/ˈfriː.bɔːd/"
          },
          {
            labelEn: "Dry Bulk & Container Fleet Note",
            labelVi: "Đối chiếu Tàu hàng rời & Container",
            valueEn: "Bulk Carriers: No 'tween-decks (loose cargo) • Container Ships: Standard dimensions",
            valueVi: "Tàu hàng rời không có boong trung gian vì hàng chở xá (loose); tàu container hiện đại dùng kích cỡ tiêu chuẩn",
            term: "Loose",
            ipa: "/luːs/"
          },
          {
            labelEn: "Dual & Liquid Bulk Reference",
            labelVi: "Tàu OBO & Tàu chở hàng lỏng",
            valueEn: "OBO (Dry + Liquid) • VLCC Oil Tanker • LNG & Chemical Carriers",
            valueVi: "Tàu OBO chở cả khô & lỏng; tàu dầu rất lớn vì vận hành 1 tàu lớn kinh tế hơn 2 tàu nhỏ",
            term: "OBO (oil, bulk, ore)",
            ipa: "/ɔɪl bʌlk ɔːr/"
          },
          {
            labelEn: "Passenger Vessel Note",
            labelVi: "Ghi chú nhóm tàu khách",
            valueEn: "Passenger Liners (reduced by air transport) • Cruise Ships • Ro-Ro Ferries (bow/stern doors)",
            valueVi: "Tàu khách tuyến cố định giảm mạnh do cạnh tranh hàng không; phà phổ biến nhất, có cửa mũi/đuôi chở xe",
            term: "Seaworthy",
            ipa: "/ˈsiːˌwɜː.ði/"
          }
        ],
        footerEn: "Filed on the Navigation Bridge • Verified seaworthy for international voyages.",
        footerVi: "Lưu tại Buồng lái • Xác nhận tàu đủ khả năng đi biển (Seaworthy) cho tuyến quốc tế."
      }
    },

    2: {
      lessonId: 2,
      diagramTitle: "Sơ đồ Tổ chức Thuyền bộ & Phân cấp Bộ phận Boong",
      diagramSubtitle: "Shipboard Command Hierarchy: Master & 4 Departments (Deck, Engine, Catering, Radio)",
      badge: "CREW MANNING • LESSON 2",
      svgHtml: `
        <svg viewBox="0 0 820 410" width="100%" role="img" aria-label="Shipboard Organization and Deck Department Hierarchy" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l2Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#102a4c"/>
            </linearGradient>
          </defs>
          <rect width="820" height="410" rx="14" fill="url(#l2Bg)"/>
          <text x="22" y="26" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.3">FIG 2.1 — SHIP'S CREW ORGANIZATION &amp; DECK DEPARTMENT CHAIN OF COMMAND</text>

          <!-- Connector Lines -->
          <g stroke="#38bdf8" stroke-width="1.8" fill="none" stroke-opacity="0.7">
            <line x1="410" y1="84" x2="410" y2="108"/>
            <line x1="175" y1="108" x2="730" y2="108"/>
            <line x1="175" y1="108" x2="175" y2="128"/>
            <line x1="470" y1="108" x2="470" y2="128"/>
            <line x1="625" y1="108" x2="625" y2="128"/>
            <line x1="748" y1="108" x2="748" y2="128"/>
            <!-- Deck internal branches -->
            <line x1="175" y1="184" x2="175" y2="206"/>
            <line x1="90" y1="206" x2="310" y2="206"/>
            <line x1="90" y1="206" x2="90" y2="222"/>
            <line x1="255" y1="206" x2="255" y2="222"/>
            <line x1="175" y1="278" x2="175" y2="300"/>
            <line x1="95" y1="300" x2="275" y2="300"/>
            <line x1="95" y1="300" x2="95" y2="314"/>
            <line x1="275" y1="300" x2="275" y2="314"/>
            <line x1="95" y1="362" x2="95" y2="376"/>
          </g>

          <!-- MASTER -->
          <rect x="285" y="38" width="250" height="46" rx="10" fill="#1e3a8a" stroke="#fbbf24" stroke-width="2"/>
          <text x="410" y="58" text-anchor="middle" fill="#fde68a" font-size="12.5" font-weight="800">MASTER (Addressed as "CAPTAIN")</text>
          <text x="410" y="74" text-anchor="middle" fill="#e2e8f0" font-size="10">Overall command: Ship • Cargo • Crew Safety</text>

          <!-- DECK DEPT HEAD: CHIEF OFFICER -->
          <rect x="52" y="128" width="246" height="56" rx="9" fill="#0f294a" stroke="#38bdf8" stroke-width="2"/>
          <text x="175" y="148" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="800">CHIEF OFFICER (FIRST MATE)</text>
          <text x="175" y="164" text-anchor="middle" fill="#e2e8f0" font-size="9.8">Head of Deck • Cargo Stowage &amp; Stability</text>
          <text x="175" y="177" text-anchor="middle" fill="#93c5fd" font-size="9.5">Hold Cleaning &amp; Daily Maintenance Program</text>

          <!-- 2ND MATE & 3RD MATE -->
          <rect x="20" y="222" width="154" height="54" rx="8" fill="#172554" stroke="#60a5fa" stroke-width="1.5"/>
          <text x="97" y="241" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="700">2nd Officer (Mate)</text>
          <text x="97" y="256" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Navigation Equipment</text>
          <text x="97" y="269" text-anchor="middle" fill="#cbd5e1" font-size="9.5">&amp; Keeping Ship on Course</text>

          <rect x="184" y="222" width="158" height="54" rx="8" fill="#172554" stroke="#60a5fa" stroke-width="1.5"/>
          <text x="263" y="241" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="700">3rd Officer (Mate)</text>
          <text x="263" y="256" text-anchor="middle" fill="#cbd5e1" font-size="9.5">Life-Saving Equipment</text>
          <text x="263" y="269" text-anchor="middle" fill="#cbd5e1" font-size="9.5">&amp; Bridge Watchkeeping</text>

          <!-- PETTY OFFICERS: BOSUN & CARPENTER -->
          <rect x="20" y="314" width="154" height="48" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="1.5"/>
          <text x="97" y="333" text-anchor="middle" fill="#6ee7b7" font-size="10.8" font-weight="700">Boatswain (Bosun)</text>
          <text x="97" y="349" text-anchor="middle" fill="#d1fae5" font-size="9.3">Supervises Deck Ratings</text>

          <rect x="186" y="314" width="166" height="48" rx="8" fill="#064e3b" stroke="#34d399" stroke-width="1.5"/>
          <text x="269" y="333" text-anchor="middle" fill="#6ee7b7" font-size="10.8" font-weight="700">Carpenter (Petty Off.)</text>
          <text x="269" y="349" text-anchor="middle" fill="#d1fae5" font-size="9.3">Sounds Bilges • Windlass</text>

          <!-- DECK RATINGS -->
          <rect x="20" y="372" width="332" height="28" rx="6" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2"/>
          <text x="186" y="390" text-anchor="middle" fill="#f8fafc" font-size="10.2" font-weight="700">Deck Ratings: Able Seamen (AB) • EDH • Ordinary Seamen (OS) • Cadets</text>

          <!-- ENGINE DEPARTMENT -->
          <rect x="378" y="128" width="176" height="236" rx="10" fill="rgba(15,23,42,0.85)" stroke="#f59e0b" stroke-width="1.6"/>
          <text x="466" y="149" text-anchor="middle" fill="#fbbf24" font-size="11.5" font-weight="800">ENGINE DEPT.</text>
          <text x="466" y="169" text-anchor="middle" fill="#fff" font-size="10.8" font-weight="700">Chief Engineer</text>
          <line x1="396" y1="179" x2="536" y2="179" stroke="rgba(251,191,36,0.3)"/>
          <text x="392" y="199" fill="#e2e8f0" font-size="9.8">• 2nd, 3rd, 4th, 5th Eng.</text>
          <text x="392" y="218" fill="#e2e8f0" font-size="9.8">• Electrical Officer</text>
          <text x="392" y="242" fill="#fde68a" font-size="9.8" font-weight="700">Petty Officers:</text>
          <text x="392" y="259" fill="#cbd5e1" font-size="9.6">• Storekeeper &amp; Donkeyman</text>
          <text x="392" y="276" fill="#cbd5e1" font-size="9.6">• Pumpman (on Tankers)</text>
          <text x="392" y="300" fill="#fde68a" font-size="9.8" font-weight="700">Ratings:</text>
          <text x="392" y="317" fill="#cbd5e1" font-size="9.6">• Firefighters &amp; Greasers</text>
          <text x="392" y="335" fill="#94a3b8" font-size="9.4">• Engineer Cadets</text>

          <!-- CATERING DEPARTMENT -->
          <rect x="566" y="128" width="122" height="236" rx="10" fill="rgba(15,23,42,0.85)" stroke="#a78bfa" stroke-width="1.6"/>
          <text x="627" y="149" text-anchor="middle" fill="#c4b5fd" font-size="11" font-weight="800">CATERING</text>
          <text x="627" y="169" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">Chief Steward</text>
          <line x1="578" y1="179" x2="676" y2="179" stroke="rgba(167,139,250,0.3)"/>
          <text x="576" y="202" fill="#e9d5ff" font-size="9.6" font-weight="700">1. Saloon Section:</text>
          <text x="576" y="218" fill="#cbd5e1" font-size="9.4">• 2nd Steward</text>
          <text x="576" y="244" fill="#e9d5ff" font-size="9.6" font-weight="700">2. Galley Section:</text>
          <text x="576" y="260" fill="#cbd5e1" font-size="9.4">• Ship's Cook</text>
          <text x="576" y="286" fill="#94a3b8" font-size="9.2">Assisted by stewards,</text>
          <text x="576" y="300" fill="#94a3b8" font-size="9.2">cooks &amp; junior</text>
          <text x="576" y="314" fill="#94a3b8" font-size="9.2">catering ratings.</text>

          <!-- RADIO DEPARTMENT -->
          <rect x="698" y="128" width="104" height="236" rx="10" fill="rgba(15,23,42,0.85)" stroke="#38bdf8" stroke-width="1.6"/>
          <text x="750" y="149" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="800">RADIO</text>
          <text x="750" y="169" text-anchor="middle" fill="#fff" font-size="10.2" font-weight="700">Radio Officer</text>
          <line x1="708" y1="179" x2="792" y2="179" stroke="rgba(56,189,248,0.3)"/>
          <text x="706" y="202" fill="#cbd5e1" font-size="9.3">• Usually 1 officer</text>
          <text x="706" y="222" fill="#cbd5e1" font-size="9.3">• Continuous watch</text>
          <text x="706" y="236" fill="#cbd5e1" font-size="9.3">ships carry Chief,</text>
          <text x="706" y="250" fill="#cbd5e1" font-size="9.3">2nd &amp; 3rd Radio</text>
          <text x="706" y="264" fill="#cbd5e1" font-size="9.3">Officers.</text>

          <!-- Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="Master">
            <circle cx="285" cy="61" r="12.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="285" y="65" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="Chief Officer">
            <circle cx="52" cy="155" r="12.5" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="52" y="159" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Second Officer">
            <circle cx="24" cy="226" r="12.5" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="24" y="230" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Third Officer">
            <circle cx="338" cy="226" r="12.5" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="338" y="230" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="Boatswain">
            <circle cx="24" cy="318" r="12.5" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="24" y="322" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Carpenter">
            <circle cx="348" cy="318" r="12.5" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="348" y="322" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">6</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="6" tabindex="0" role="button" aria-label="Deck Ratings">
            <circle cx="348" cy="386" r="12.5" fill="#94a3b8" stroke="#fff" stroke-width="2"/>
            <text x="348" y="390" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">7</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="7" tabindex="0" role="button" aria-label="Chief Engineer">
            <circle cx="548" cy="146" r="12.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="548" y="150" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">8</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="8" tabindex="0" role="button" aria-label="Chief Steward">
            <circle cx="684" cy="146" r="12.5" fill="#a78bfa" stroke="#fff" stroke-width="2"/>
            <text x="684" y="150" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">9</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "Master",
          ipa: "/ˈmɑː.stər/",
          meaningVi: "Thuyền trưởng — người chỉ huy cao nhất chịu trách nhiệm về tàu, hàng hóa và an toàn thuyền viên; thường được xưng hô là 'Captain'.",
          contextEn: "Although his correct title is the Master, he is addressed as 'Captain'."
        },
        {
          id: 2,
          term: "Chief Officer (First Mate)",
          ipa: "/meɪt/",
          meaningVi: "Đại phó — trưởng bộ phận Boong, phụ trách chất xếp hàng (stowage), vệ sinh hầm hàng/rửa két dầu và lập kế hoạch bảo dưỡng hàng ngày.",
          contextEn: "The stowage of cargo and daily maintenance program are the responsibility of the Chief Officer."
        },
        {
          id: 3,
          term: "Navigator (Second Officer)",
          ipa: "/ˈnæv.ɪ.ɡeɪ.tər/",
          meaningVi: "Phó 2 (Sĩ quan hàng hải) — chịu trách nhiệm trước Thuyền trưởng về việc giữ tàu đi đúng hướng (course) và quản lý toàn bộ thiết bị hàng hải.",
          contextEn: "The Second Officer is responsible to the Master for keeping the ship on course and overseeing navigation equipment."
        },
        {
          id: 4,
          term: "Life saving (Third Officer)",
          ipa: "/laɪf ˈseɪ.vɪŋ/",
          meaningVi: "Phó 3 — phụ trách kiểm tra, bảo quản trang thiết bị cứu sinh & cứu hỏa luôn đầy đủ, hoạt động tốt và trực ca buồng lái.",
          contextEn: "The Third Officer is responsible for the life-saving equipment."
        },
        {
          id: 5,
          term: "Boatswain (Bosun)",
          ipa: "/ˈbəʊ.sən/",
          meaningVi: "Thủy thủ trưởng (Hạ sĩ quan Boong) — trực tiếp nhận lệnh Đại phó, đôn đốc thủy thủ vệ sinh, gõ gỉ, sơn sửa tàu hàng ngày.",
          contextEn: "Constant cleaning, painting, and repair work is done under the supervision of the Boatswain (Bosun)."
        },
        {
          id: 6,
          term: "Carpenter",
          ipa: "/ˈkɑː.pɪn.tər/",
          meaningVi: "Thợ mộc tàu (Hạ sĩ quan) — công việc thường xuyên quan trọng nhất là đo két nước & la canh (sound tanks & bilges) và vận hành tời neo (windlass).",
          contextEn: "His most important regular job is to sound the tanks and bilges and operate the windlass."
        },
        {
          id: 7,
          term: "Rating",
          ipa: "/ˈreɪ.tɪŋ/",
          meaningVi: "Thủy thủ / Thuyền viên phổ thông — gồm Thủy thủ lành nghề (AB), Thủy thủ thành thạo (EDH) và Thủy thủ phổ thông (OS).",
          contextEn: "Deck ratings are made up of Able Seamen (AB), Ordinary Seamen (OS), and Efficient Deck Hands (EDH)."
        },
        {
          id: 8,
          term: "Donkeyman & Pumpman",
          ipa: "/ˈpʌmp.mæn/",
          meaningVi: "Bộ phận Máy đứng đầu là Máy trưởng (Chief Engineer), có các sĩ quan máy 2–5, hạ sĩ quan Storekeeper, Donkeyman, Pumpman (trên tàu dầu) và Greasers.",
          contextEn: "The Chief Engineer heads the Engine Department; on tankers, a Pumpman is also carried as a petty officer."
        },
        {
          id: 9,
          term: "Steward",
          ipa: "/ˈstjuː.əd/",
          meaningVi: "Quản trị trưởng (Chief Steward) — phụ trách bộ phận Phục vụ (Catering), chia làm khu Phòng ăn (Saloon - 2nd Steward) và Nhà bếp (Galley - Ship's Cook).",
          contextEn: "The Catering Department under the Chief Steward is divided into a saloon and a galley section."
        }
      ],
      documentCard: {
        docType: "SHIP'S ARTICLES & CREW MUSTER LIST",
        docCode: "IMO FAL FORM 5 • STCW WATCH SCHEDULE",
        stampText: "APPROVED MANNING",
        titleEn: "Crew List & Departmental Duty Assignment",
        titleVi: "Danh sách Thuyền viên & Bảng Phân công Trách nhiệm trên Tàu",
        introVi: "Bản phân công biên chế chuẩn theo Bài 2 (Manning), thể hiện rõ cấp bậc Sĩ quan (Officers), Hạ sĩ quan (Petty Officers) và Thủy thủ (Ratings).",
        fields: [
          {
            labelEn: "Commanding Officer",
            labelVi: "Chỉ huy trưởng con tàu",
            valueEn: "Master (Addressed as 'Captain') — Well-qualified & experienced navigator",
            valueVi: "Thuyền trưởng — chịu trách nhiệm toàn diện về con tàu, hàng hóa và sinh mạng thuyền bộ",
            term: "Master",
            ipa: "/ˈmɑː.stər/"
          },
          {
            labelEn: "Deck Officers (Bridge & Cargo)",
            labelVi: "Sĩ quan Boong",
            valueEn: "Chief Officer (Stowage/Maintenance) • 2nd Mate (Course/Nav) • 3rd Mate (Life-saving)",
            valueVi: "Đại phó (chất xếp & bảo dưỡng) • Phó 2 (hướng đi & thiết bị hàng hải) • Phó 3 (thiết bị cứu sinh)",
            term: "Officer",
            ipa: "/ˈɒf.ɪ.sər/"
          },
          {
            labelEn: "Deck Petty Officers",
            labelVi: "Hạ sĩ quan Boong",
            valueEn: "Boatswain / Bosun (Seamanship supervision) & Carpenter (Sounding bilges / Windlass)",
            valueVi: "Thủy thủ trưởng (giám sát sơn sửa) & Thợ mộc (đo độ sâu két/la canh & điều khiển tời neo)",
            term: "Petty officer",
            ipa: "/ˈpet.i ˈɒf.ɪ.sər/"
          },
          {
            labelEn: "Deck Ratings & Cadets",
            labelVi: "Thủy thủ Boong & Thực tập sinh",
            valueEn: "Able Seamen (AB) • Efficient Deck Hands (EDH) • Ordinary Seamen (OS) • Navigating Cadets",
            valueVi: "Các bậc thủy thủ trực ca lái, làm dây, bảo dưỡng boong và sinh viên thực tập hàng hải",
            term: "Rating",
            ipa: "/ˈreɪ.tɪŋ/"
          },
          {
            labelEn: "Engine Department Roster",
            labelVi: "Biên chế Bộ phận Máy",
            valueEn: "Chief Engineer + 2nd–5th Engineers, Electrical Officer, Storekeeper, Donkeyman, Pumpman, Greasers",
            valueVi: "Máy trưởng đứng đầu; có Thủ kho, Donkeyman, Thợ bơm (tàu dầu) và Thợ chấm dầu (Greasers)",
            term: "Donkeyman",
            ipa: "/ˈdɒŋ.ki.mæn/"
          },
          {
            labelEn: "Catering & Radio Roster",
            labelVi: "Bộ phận Phục vụ & Vô tuyến",
            valueEn: "Chief Steward (Saloon: 2nd Steward | Galley: Ship's Cook) • Radio Officer (Radio Watch)",
            valueVi: "Quản trị trưởng quản lý Phòng ăn & Nhà bếp; Sĩ quan vô tuyến trực canh thông tin liên lạc",
            term: "Galley",
            ipa: "/ˈɡæl.i/"
          }
        ],
        footerEn: "Signed by the Master • Posted in Crew Messroom & Navigation Bridge.",
        footerVi: "Thuyền trưởng ký duyệt • Niêm yết tại Phòng ăn thuyền viên và Buồng lái."
      }
    },

    3: {
      lessonId: 3,
      diagramTitle: "Quy trình Thủ tục Hải quan Tàu đến, Khám xét & Tàu đi",
      diagramSubtitle: "Port Entry (< 24h), Customs Rummage, Sealing Bonded Stores & Outward Clearance Flow",
      badge: "CUSTOMS CLEARANCE • LESSON 3",
      svgHtml: `
        <svg viewBox="0 0 820 390" width="100%" role="img" aria-label="Customs Entry, Rummage, Sealing and Outward Clearance Flow" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l3Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#112b4a"/>
            </linearGradient>
          </defs>
          <rect width="820" height="390" rx="14" fill="url(#l3Bg)"/>
          <text x="22" y="27" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.3">FIG 3.1 — CUSTOMS FORMALITIES: ENTRY INWARDS, RUMMAGE &amp; PORT CLEARANCE</text>

          <!-- Flow Arrows Row 1 -->
          <g stroke="#38bdf8" stroke-width="2.2" fill="none">
            <line x1="258" y1="112" x2="286" y2="112"/>
            <polygon points="286,107 296,112 286,117" fill="#38bdf8" stroke="none"/>
            <line x1="528" y1="112" x2="556" y2="112"/>
            <polygon points="556,107 566,112 556,117" fill="#38bdf8" stroke="none"/>
            <!-- Down connector from Step 3 to Step 4 -->
            <path d="M 684 176 L 684 206 L 684 224"/>
            <polygon points="679,224 684,234 689,224" fill="#38bdf8" stroke="none"/>
            <!-- Row 2 Right-to-Left arrows -->
            <line x1="566" y1="296" x2="538" y2="296"/>
            <polygon points="538,291 528,296 538,301" fill="#fbbf24" stroke="none"/>
            <line x1="296" y1="296" x2="268" y2="296"/>
            <polygon points="268,291 258,296 268,301" fill="#34d399" stroke="none"/>
          </g>

          <!-- STEP 1 -->
          <rect x="24" y="52" width="234" height="122" rx="11" fill="#0f294a" stroke="#38bdf8" stroke-width="1.8"/>
          <text x="40" y="76" fill="#38bdf8" font-size="11.5" font-weight="800">1. ARRIVAL &amp; FREE PRATIQUE</text>
          <text x="40" y="96" fill="#e2e8f0" font-size="10">• Report to Customs within 24 hours</text>
          <text x="40" y="114" fill="#cbd5e1" font-size="10">• Certificate of Pratique &amp; Bill of Health</text>
          <text x="40" y="132" fill="#cbd5e1" font-size="10">• Captain's Declaration + Ship's Register</text>
          <text x="40" y="150" fill="#93c5fd" font-size="9.8">• Cargo Manifest &amp; List of Stores</text>

          <!-- STEP 2 -->
          <rect x="296" y="52" width="232" height="122" rx="11" fill="#0f294a" stroke="#60a5fa" stroke-width="1.8"/>
          <text x="312" y="76" fill="#93c5fd" font-size="11.5" font-weight="800">2. BOARDING &amp; RUMMAGE</text>
          <text x="312" y="96" fill="#e2e8f0" font-size="10">• Customs officers board &amp; "rummage"</text>
          <text x="312" y="114" fill="#cbd5e1" font-size="10">• Check prohibited &amp; dutiable goods</text>
          <text x="312" y="132" fill="#cbd5e1" font-size="10">• Crew private effects (photocameras)</text>
          <text x="312" y="150" fill="#fde68a" font-size="9.8">• Declare in BLOCK CAPITALS</text>

          <!-- STEP 3 -->
          <rect x="566" y="52" width="230" height="122" rx="11" fill="#1e1b4b" stroke="#f59e0b" stroke-width="1.8"/>
          <text x="582" y="76" fill="#fbbf24" font-size="11.5" font-weight="800">3. BOND &amp; CUSTOMS SEALS</text>
          <text x="582" y="96" fill="#e2e8f0" font-size="10">• Captain signs Ship's Store Bond</text>
          <text x="582" y="114" fill="#cbd5e1" font-size="10">• Leave daily quota for crew use</text>
          <text x="582" y="132" fill="#fde68a" font-size="10">• Seal surplus spirits &amp; cigarettes</text>
          <text x="582" y="150" fill="#cbd5e1" font-size="9.8">• Seal Transit Hold #1 &amp; Radio Room</text>

          <!-- STEP 4 (Bottom Right) -->
          <rect x="566" y="236" width="230" height="122" rx="11" fill="#172554" stroke="#fbbf24" stroke-width="1.8"/>
          <text x="582" y="260" fill="#fde68a" font-size="11.5" font-weight="800">4. SEARCH &amp; JERQUE NOTE</text>
          <text x="582" y="280" fill="#e2e8f0" font-size="10">• Rummage completed aboard</text>
          <text x="582" y="298" fill="#cbd5e1" font-size="10">• Master signs the Search Note</text>
          <text x="582" y="316" fill="#93c5fd" font-size="10">• Customs issues Inward Clearing Bill</text>
          <text x="582" y="334" fill="#7dd3fc" font-size="9.8">  (also called the "Jerque Note")</text>

          <!-- STEP 5 (Bottom Middle) -->
          <rect x="296" y="236" width="232" height="122" rx="11" fill="#0f294a" stroke="#f59e0b" stroke-width="1.8"/>
          <text x="312" y="260" fill="#fbbf24" font-size="11.5" font-weight="800">5. ENTRY OUTWARDS &amp; VICTUALS</text>
          <text x="312" y="280" fill="#e2e8f0" font-size="10">• Sign "Entry Outward" BEFORE</text>
          <text x="312" y="296" fill="#e2e8f0" font-size="10">  any outward cargo is shipped!</text>
          <text x="312" y="316" fill="#cbd5e1" font-size="10">• No export duty on crew victuals</text>
          <text x="312" y="334" fill="#fde68a" font-size="9.8">• Agent obtains Victualling Bill</text>

          <!-- STEP 6 (Bottom Left) -->
          <rect x="24" y="236" width="234" height="122" rx="11" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
          <text x="40" y="260" fill="#6ee7b7" font-size="11.5" font-weight="800">6. CLEARING OUT (SAILING)</text>
          <text x="40" y="280" fill="#ecfdf5" font-size="10">• Cocket Card (Clearance label w/ seal)</text>
          <text x="40" y="298" fill="#d1fae5" font-size="10">• Victualling Bill (crew provisions)</text>
          <text x="40" y="316" fill="#d1fae5" font-size="10">• Official Port Clearance</text>
          <text x="40" y="334" fill="#6ee7b7" font-size="9.8">• Bill of Health — Ready to Sail!</text>

          <!-- Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="Certificate of pratique">
            <circle cx="244" cy="64" r="12.5" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="244" y="68" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="Rummage">
            <circle cx="514" cy="64" r="12.5" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="514" y="68" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Ship's store bond and seal">
            <circle cx="782" cy="64" r="12.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="782" y="68" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Jerque note">
            <circle cx="782" cy="248" r="12.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="782" y="252" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="Enter the vessel outwards">
            <circle cx="514" cy="248" r="12.5" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="514" y="252" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Cocket Card and Port Clearance">
            <circle cx="244" cy="248" r="12.5" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="244" y="252" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">6</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "Certificate of pratique",
          ipa: "/səˈtɪf.ɪ.kət ɒv prəˈtiːk/",
          meaningVi: "Giấy chứng nhận kiểm dịch y tế tàu — nộp cùng Tờ khai thuyền trưởng, Ship's Register, Bill of Health, Cargo Manifest và List of Stores trong vòng 24 giờ khi đến cảng.",
          contextEn: "The master must report his vessel to the Customs House within 24 hours of arrival in a foreign port."
        },
        {
          id: 2,
          term: "Rummage",
          ipa: "/ˈrʌm.ɪdʒ/",
          meaningVi: "Khám xét kỹ tàu — nhân viên hải quan lên tàu lục soát hàng chưa khai báo, hàng cấm (prohibited goods), hàng chịu thuế (dutiable goods) và máy ảnh cá nhân thuyền viên.",
          contextEn: "Customs officers come aboard to search or 'rummage' the vessel for unentered or dutiable goods."
        },
        {
          id: 3,
          term: "To place the stores under seal",
          ipa: "/tuː pleɪs ðə stɔːz ˈʌn.dər siːl/",
          meaningVi: "Niêm phong kho dự trữ — thuyền trưởng ký Ship's Store Bond; hải quan để lại một định mức (quota) rượu/thuốc lá và niêm phong phần dư (cùng hầm hàng quá cảnh hoặc phòng vô tuyến).",
          contextEn: "Customs officers leave the crew only a certain quota and place the surplus stores under seal."
        },
        {
          id: 4,
          term: "Jerque note (Inward clearing bill)",
          ipa: "/dʒɜːk nəʊt/",
          meaningVi: "Giấy chứng nhận hoàn tất kiểm tra hải quan nhập cảnh — cấp sau khi khám xét xong và thuyền trưởng ký Biên bản khám xét (Search note).",
          contextEn: "After signing the search note, Customs will issue the inward clearing bill or a jerque note."
        },
        {
          id: 5,
          term: "To enter the vessel outwards",
          ipa: "/tuː ˈen.tər ðə ˈves.əl ˈaʊt.wədz/",
          meaningVi: "Đăng ký tàu xuất cảnh (tàu đi) — bắt buộc thực hiện TRƯỚC khi xếp bất kỳ hàng hóa nào lên tàu; thực phẩm mua cho thuyền viên được miễn thuế xuất khẩu nhưng cần Victualling Bill.",
          contextEn: "Before any cargo is allowed to be shipped, the vessel must be entered outwards."
        },
        {
          id: 6,
          term: "Cocket Card (Clearance label)",
          ipa: "/ˈkɒk.ɪt kɑːd/",
          meaningVi: "Thẻ thông quan có niêm phong — bộ 4 giấy tờ bắt buộc khi tàu rời cảng gồm: Cocket Card, Victualling Bill, Port Clearance và Bill of Health.",
          contextEn: "Leaving the port, the ship must have the Cocket Card, victualling bill, port clearance, and bill of health."
        }
      ],
      documentCard: {
        docType: "CUSTOMS STORE BOND & SEAL CERTIFICATE",
        docCode: "H.M. CUSTOMS HOUSE • FORM C-142",
        stampText: "PLACED UNDER SEAL",
        titleEn: "Captain's Store Declaration, Crew Effects & Customs Seal Record",
        titleVi: "Tờ khai Dự trữ, Tài sản Thuyền viên & Biên bản Niêm phong Hải quan",
        introVi: "Chứng từ hải quan thực tế minh họa quy định khai báo trong 24 giờ, định mức (quota), niêm phong kho ngoại quan và giấy tờ thông quan rời cảng.",
        fields: [
          {
            labelEn: "Entry Inwards Deadline & Papers",
            labelVi: "Thời hạn & Hồ sơ tàu đến",
            valueEn: "Reported within 24 hrs • Register, Pratique, Bill of Health, Manifest, Store List",
            valueVi: "Khai báo trong vòng 24 giờ từ khi đến cảng; đại lý tàu làm thủ tục clearing in & clearing out",
            term: "To clear in (inwards)",
            ipa: "/tuː klɪər ɪn/"
          },
          {
            labelEn: "Dutiable Stores & Crew Quota",
            labelVi: "Hàng chịu thuế & Định mức",
            valueEn: "Quota released: 200 cigarettes/man • Surplus spirits & tobacco sealed in Bonded Locker #2",
            valueVi: "Để lại định mức dùng hàng ngày cho thuyền viên; rượu mạnh, thuốc lá, nước hoa vượt mức bị niêm phong",
            term: "Surplus stores",
            ipa: "/ˈsɜː.pləs stɔːz/"
          },
          {
            labelEn: "Transit Cargo & Radio Room",
            labelVi: "Hàng quá cảnh & Phòng vô tuyến",
            valueEn: "Hold No. 1 (Transit Goods only) & Radio Room placed under Customs Lead Seal #8841",
            valueVi: "Hầm số 1 chứa hàng quá cảnh và phòng vô tuyến được hải quan kẹp chì niêm phong tại cảng",
            term: "Transit goods",
            ipa: "/ˈtræn.zɪt ɡʊdz/"
          },
          {
            labelEn: "Crew Private Property List",
            labelVi: "Tài sản cá nhân thuyền viên",
            valueEn: "6 Photocameras declared on blank form in BLOCK CAPITALS (Sale ashore prohibited)",
            valueVi: "Máy ảnh cá nhân thuyền viên phải lập danh sách riêng bằng CHỮ IN HOA để tránh bán lậu trốn thuế",
            term: "Block capitals",
            ipa: "/blɒk ˈkæp.ɪ.təlz/"
          },
          {
            labelEn: "Rummage & Inward Clearance",
            labelVi: "Biên bản khám xét & Thông quan nhập",
            valueEn: "Search Note signed by Master -> Jerque Note (Inward Clearing Bill) issued",
            valueVi: "Khám xét (rummage) hoàn tất, Thuyền trưởng ký Search Note để nhận Jerque Note",
            term: "Search note",
            ipa: "/sɜːtʃ nəʊt/"
          },
          {
            labelEn: "Outward Departure Bundle",
            labelVi: "Bộ giấy tờ rời cảng",
            valueEn: "Entry Outward Form -> Cocket Card + Victualling Bill + Port Clearance + Bill of Health",
            valueVi: "Đăng ký tàu đi trước khi xếp hàng; đủ 4 chứng từ thông quan mới được nhổ neo rời cảng",
            term: "Port clearance",
            ipa: "/pɔːt ˈklɪə.rəns/"
          }
        ],
        footerEn: "Customs Boarding Officer Signature • Breaking a Customs seal in port is a serious offence.",
        footerVi: "Chữ ký Hải quan nội cần • Tự ý phá niêm phong hải quan khi chưa được phép là vi phạm nghiêm trọng."
      }
    },

    4: {
      lessonId: 4,
      diagramTitle: "Chu trình Đại lý Thu xếp Cầu bến, NOR, Thu cước & Lập Sơ đồ hàng",
      diagramSubtitle: "Port Turnaround Flow: ETA Radiogram -> NOR -> Freight Visa -> Clean Receipt -> Outward Cargo Plan",
      badge: "PORT AGENCY • LESSON 4",
      svgHtml: `
        <svg viewBox="0 0 820 390" width="100%" role="img" aria-label="Agent Port Turnaround and Cargo Documentation Flow" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l4Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#0f294a"/>
            </linearGradient>
          </defs>
          <rect width="820" height="390" rx="14" fill="url(#l4Bg)"/>
          <text x="22" y="27" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.3">FIG 4.1 — SHIP'S AGENT PORT TURNAROUND &amp; FREIGHT / CARGO COORDINATION</text>

          <!-- Timeline Spine -->
          <line x1="60" y1="115" x2="760" y2="115" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4"/>

          <!-- 5 Connected Milestone Cards -->
          <g transform="translate(20, 48)">
            <rect x="0" y="0" width="146" height="148" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.8"/>
            <text x="12" y="22" fill="#38bdf8" font-size="10.5" font-weight="800">1. ETA RADIOGRAM</text>
            <text x="12" y="42" fill="#e2e8f0" font-size="9.5">• Captain sends ETA &amp;</text>
            <text x="12" y="55" fill="#e2e8f0" font-size="9.5">  cargo disposition</text>
            <text x="12" y="74" fill="#cbd5e1" font-size="9.5">• Agent books berth &amp;</text>
            <text x="12" y="87" fill="#cbd5e1" font-size="9.5">  advises receivers</text>
            <text x="12" y="106" fill="#fde68a" font-size="9.3">• Shore crane booked</text>
            <text x="12" y="119" fill="#fde68a" font-size="9.3">  for extraweights</text>
          </g>

          <g transform="translate(178, 48)">
            <rect x="0" y="0" width="148" height="148" rx="10" fill="#0f294a" stroke="#60a5fa" stroke-width="1.8"/>
            <text x="12" y="22" fill="#93c5fd" font-size="10.5" font-weight="800">2. NOR &amp; SURVEYOR</text>
            <text x="12" y="42" fill="#e2e8f0" font-size="9.5">• Hand in Notice of</text>
            <text x="12" y="55" fill="#e2e8f0" font-size="9.5">  Readiness (NOR)</text>
            <text x="12" y="74" fill="#cbd5e1" font-size="9.5">• 3 gangs / 3 shifts</text>
            <text x="12" y="87" fill="#cbd5e1" font-size="9.5">  (&gt;= 600 tons/day C/P)</text>
            <text x="12" y="106" fill="#fde68a" font-size="9.3">• Break bulk before</text>
            <text x="12" y="119" fill="#fde68a" font-size="9.3">  official surveyor</text>
          </g>

          <g transform="translate(338, 48)">
            <rect x="0" y="0" width="148" height="148" rx="10" fill="#1e1b4b" stroke="#f59e0b" stroke-width="1.8"/>
            <text x="12" y="22" fill="#fbbf24" font-size="10.5" font-weight="800">3. FREIGHT &amp; VISA</text>
            <text x="12" y="42" fill="#e2e8f0" font-size="9.5">• Deliver by Charter</text>
            <text x="12" y="55" fill="#e2e8f0" font-size="9.5">  Party terms</text>
            <text x="12" y="74" fill="#fde68a" font-size="9.5">• Agent collects freight</text>
            <text x="12" y="87" fill="#fde68a" font-size="9.5">  &amp; stamps VISA on B/L</text>
            <text x="12" y="106" fill="#fca5a5" font-size="9.3">• No Agent Visa =</text>
            <text x="12" y="119" fill="#fca5a5" font-size="9.3">  NO Cargo Delivery!</text>
          </g>

          <g transform="translate(498, 48)">
            <rect x="0" y="0" width="146" height="148" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.8"/>
            <text x="12" y="22" fill="#7dd3fc" font-size="10.5" font-weight="800">4. TALLY &amp; RECEIPT</text>
            <text x="12" y="42" fill="#e2e8f0" font-size="9.5">• Supply wire nets &amp;</text>
            <text x="12" y="55" fill="#e2e8f0" font-size="9.5">  chain slings if short</text>
            <text x="12" y="74" fill="#cbd5e1" font-size="9.5">• Careful ship/shore</text>
            <text x="12" y="87" fill="#cbd5e1" font-size="9.5">  tally of all parcels</text>
            <text x="12" y="106" fill="#6ee7b7" font-size="9.3">• Secure Clean Receipts</text>
            <text x="12" y="119" fill="#6ee7b7" font-size="9.3">  from consignees</text>
          </g>

          <g transform="translate(656, 48)">
            <rect x="0" y="0" width="144" height="148" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="1.8"/>
            <text x="12" y="22" fill="#6ee7b7" font-size="10.5" font-weight="800">5. CARGO PLAN</text>
            <text x="12" y="42" fill="#ecfdf5" font-size="9.5">• Clean holds / wash &amp;</text>
            <text x="12" y="55" fill="#ecfdf5" font-size="9.5">  steam oil tanks</text>
            <text x="12" y="74" fill="#d1fae5" font-size="9.5">• Agent + Captain draw</text>
            <text x="12" y="87" fill="#d1fae5" font-size="9.5">  up new Cargo Plan</text>
            <text x="12" y="106" fill="#fde68a" font-size="9.3">• Air-tight tea boxes</text>
            <text x="12" y="119" fill="#fde68a" font-size="9.3">  safe near soap!</text>
          </g>

          <!-- Bottom Tanker Special Engineering Strip (Dialogue 3) -->
          <rect x="20" y="224" width="780" height="144" rx="11" fill="rgba(15,23,42,0.88)" stroke="rgba(56,189,248,0.4)" stroke-width="1.5"/>
          <text x="38" y="248" fill="#38bdf8" font-size="11" font-weight="800">TANKER DISCHARGING &amp; TRANSITION CONNECTION DETAIL (LESSON 4 — DIALOGUE 3)</text>
          <!-- Ship 8-inch pipe -> Reducer -> 6-inch shore hose -->
          <rect x="44" y="274" width="170" height="44" rx="4" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.6"/>
          <text x="129" y="293" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">SHIP DELIVERY PIPE</text>
          <text x="129" y="309" text-anchor="middle" fill="#93c5fd" font-size="10">Outside Diameter: 8 inches</text>

          <polygon points="214,270 286,280 286,312 214,322" fill="#f59e0b" stroke="#fff" stroke-width="1.5"/>
          <text x="250" y="299" text-anchor="middle" fill="#0f172a" font-size="9.5" font-weight="800">TRANSITION</text>

          <rect x="286" y="281" width="166" height="30" rx="4" fill="#065f46" stroke="#34d399" stroke-width="1.6"/>
          <text x="369" y="300" text-anchor="middle" fill="#ecfdf5" font-size="10" font-weight="700">SHORE HOSE: 6 inches</text>

          <text x="478" y="276" fill="#e2e8f0" font-size="10.2">• Pump light grades first (petroleum, white spirit)</text>
          <text x="478" y="296" fill="#fde68a" font-size="10.2">• Working Pressure: 80 psi (~6.3 kg/cm²)</text>
          <text x="478" y="316" fill="#cbd5e1" font-size="10.2">• Wash down, steam up &amp; wipe walls for veg. oil</text>
          <text x="478" y="336" fill="#93c5fd" font-size="10">• Receivers take measurements &amp; samples beforehand</text>

          <!-- Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="ETA and Berthing">
            <circle cx="152" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="152" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="Notice of Readiness and Breaking Bulk">
            <circle cx="312" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="312" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Collecting Freight and Agent Visa">
            <circle cx="472" cy="60" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="472" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Tally and Clean Receipt">
            <circle cx="630" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="630" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="Draw up a cargo plan">
            <circle cx="786" cy="60" r="12" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="786" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Transition connection">
            <circle cx="250" cy="336" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="250" y="340" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">6</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "Expected time of arrival (ETA)",
          ipa: "/ɪkˈspek.tɪd taɪm ɒv əˈraɪ.vəl/",
          meaningVi: "Thời gian dự kiến tàu đến — thuyền trưởng gửi điện báo ETA và sự phân bố hàng (disposition of cargo) để đại lý thu xếp cập cầu ngay và đặt cẩu bờ (shore crane) cho hàng siêu trọng.",
          contextEn: "On the way to port, the captain sends a radiogram to his agent regarding the ETA."
        },
        {
          id: 2,
          term: "Notice of readiness (NOR)",
          ipa: "/ˈnəʊ.tɪs ɒv ˈred.i.nəs/",
          meaningVi: "Thông báo sẵn sàng làm hàng — đại lý giúp thuyền trưởng trao NOR cho người nhận hàng (consignees); nếu nghi ngờ hàng hư hỏng phải mời giám định viên chứng kiến khi mở hầm (break the bulk).",
          contextEn: "The agent helps the captain hand in notices of readiness to consignees."
        },
        {
          id: 3,
          term: "To collect freight",
          ipa: "/tuː kəˈlekt freɪt/",
          meaningVi: "Thu tiền cước vận chuyển — đại lý thu cước cho chủ tàu và đóng dấu xác nhận (visa) lên Vận đơn; không có visa của đại lý thì tàu tuyệt đối không giao hàng!",
          contextEn: "You won't deliver any cargo unless my visa is on the Bill of Lading."
        },
        {
          id: 4,
          term: "Clean receipt",
          ipa: "/kliːn rɪˈsiːt/",
          meaningVi: "Biên lai sạch — xác nhận hàng đã dỡ đủ số lượng, nguyên vẹn không khiếu nại thông qua kiểm đếm (tally) cẩn thận từng lô hàng.",
          contextEn: "The agent secures a careful tally of delivered goods and undertakes to obtain clean receipts."
        },
        {
          id: 5,
          term: "To draw up a cargo plan",
          ipa: "/tuː drɔː ʌp ə ˈkɑː.ɡəʊ plæn/",
          meaningVi: "Lập sơ đồ chất xếp hàng mới — sau khi dỡ xong và vệ sinh hầm hàng, đại lý cùng thuyền trưởng lập sơ đồ xếp hàng (chú ý tính tương thích như trà đóng hộp kim loại kín khí air-tight khi xếp gần xà phòng).",
          contextEn: "Before starting to load, the agent, together with the captain, draws up the cargo plan."
        },
        {
          id: 6,
          term: "Transition connection",
          ipa: "/trænˈzɪʃ.ən kəˈnek.ʃən/",
          meaningVi: "Khớp nối chuyển đổi đường ống — lắp giữa ống đẩy của tàu dầu (8 inches) và ống mềm trên bờ (6 inches), duy trì áp suất bơm 80 psi (~6,3 kg/cm²).",
          contextEn: "Our delivery pipes are 8 inches and shore hoses are 6 inches, so we must fit a transition connection."
        }
      ],
      documentCard: {
        docType: "NOTICE OF READINESS (NOR) & AGENCY ARRANGEMENT",
        docCode: "CHARTER PARTY TURNAROUND FORM • NOR-04",
        stampText: "TENDERED & ACCEPTED",
        titleEn: "Notice of Readiness to Discharge & Port Operations Memo",
        titleVi: "Thông báo Sẵn sàng Làm hàng (NOR) & Phương án Đại lý Giải phóng Tàu",
        introVi: "Mẫu Thông báo sẵn sàng (NOR) thuyền trưởng trao qua đại lý cho người nhận hàng kèm các thỏa thuận bảo vệ quyền lợi chủ tàu.",
        fields: [
          {
            labelEn: "To Consignees / Receivers",
            labelVi: "Kính gửi Người nhận hàng",
            valueEn: "Notice is hereby given that M/V NTU SPIRIT is ready in all respects to discharge at 08:00 AM",
            valueVi: "Thông báo tàu đã cập cầu an toàn và sẵn sàng về mọi mặt để bắt đầu dỡ hàng từ 08:00 sáng mai",
            term: "Notice of readiness (NOR)",
            ipa: "/ˈnəʊ.tɪs ɒv ˈred.i.nəs/"
          },
          {
            labelEn: "Discharging Rate & Shifts",
            labelVi: "Định mức dỡ hàng & Ca kíp",
            valueEn: "3 Stevedore Gangs / 3 Shifts (Day & Night) • Min. 600 Tons/Day per Charter Party",
            valueVi: "Bố trí 3 tổ bốc xếp làm 3 ca ngày đêm, đảm bảo tốc độ tối thiểu 600 tấn/ngày theo hợp đồng thuê tàu",
            term: "Charter party",
            ipa: "/ˈtʃɑː.tər ˈpɑː.ti/"
          },
          {
            labelEn: "Heavy Lift & Cargo Gear",
            labelVi: "Cẩu bờ & Dụng cụ làm hàng",
            valueEn: "Extraweights in Hold #3 -> Special Shore Crane Berth • Agent supplying wire nets & chain slings",
            valueVi: "Hàng siêu trọng hầm 3 chuyển sang bến có cẩu bờ đủ tải; đại lý cấp bổ sung lưới cáp và xích cẩu",
            term: "Shore crane",
            ipa: "/ʃɔː kreɪn/"
          },
          {
            labelEn: "Surveyor Attendance",
            labelVi: "Giám định viên mở hầm",
            valueEn: "Official Surveyor invited 10:00 AM to witness breaking bulk (possible rough-weather damage)",
            valueVi: "Mời giám định viên chính thức có mặt lúc 10:00 sáng chứng kiến mở hầm để bảo lưu miễn trách cho tàu",
            term: "To break the bulk",
            ipa: "/tuː breɪk ðə bʌlk/"
          },
          {
            labelEn: "Freight Release Condition",
            labelVi: "Điều kiện giải phóng hàng",
            valueEn: "STRICT RULE: Deliver NO cargo unless Agent's VISA is stamped on original Bill of Lading",
            valueVi: "Nguyên tắc bắt buộc: Chỉ giao hàng khi Vận đơn có chữ ký xác nhận (Visa) đã thu cước của đại lý",
            term: "Consignee",
            ipa: "/ˌkɒn.saɪˈniː/"
          },
          {
            labelEn: "Post-Discharge Preparation",
            labelVi: "Chuẩn bị xếp chuyến sau",
            valueEn: "Secure Clean Receipts -> Clean holds -> Jointly draw up Outward Cargo Plan (3 ports)",
            valueVi: "Thu biên lai sạch, vệ sinh hầm/rửa két và cùng thuyền trưởng duyệt sơ đồ xếp hàng chuyến kế tiếp",
            term: "Clean receipt",
            ipa: "/kliːn rɪˈsiːt/"
          }
        ],
        footerEn: "Master's Signature • Received by Ship's Agent at 15:00 hrs for immediate service to Consignees.",
        footerVi: "Thuyền trưởng ký • Đại lý tiếp nhận lúc 15:00 để chuyển giao ngay cho các chủ hàng."
      }
    },

    5: {
      lessonId: 5,
      diagramTitle: "Thiết bị Làm hàng, Chèn lót Chằng buộc & Phương pháp Chất xếp Hầm hàng",
      diagramSubtitle: "Cargo Gear, Hatchway, Dunnage, Bilge & Cantline vs. Barrels on Ends, Tomming Up & Marking Symbols",
      badge: "CARGO STOWAGE • LESSON 5",
      svgHtml: `
        <svg viewBox="0 0 820 405" width="100%" role="img" aria-label="Cargo Handling Gear and Hold Stowage Methods" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l5Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#102947"/>
            </linearGradient>
          </defs>
          <rect width="820" height="405" rx="14" fill="url(#l5Bg)"/>
          <text x="22" y="26" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.3">FIG 5.1 — HOLD CROSS-SECTION: DERRICK SLINGING, DUNNAGE &amp; STOWAGE METHODS</text>

          <!-- Derrick / Crane & Slinging 20 Cases Draft -->
          <line x1="92" y1="160" x2="92" y2="48" stroke="#cbd5e1" stroke-width="5"/>
          <line x1="92" y1="82" x2="292" y2="42" stroke="#f59e0b" stroke-width="4"/>
          <line x1="92" y1="52" x2="292" y2="42" stroke="#94a3b8" stroke-width="1.5"/>
          <line x1="292" y1="42" x2="292" y2="102" stroke="#38bdf8" stroke-width="2"/>
          <!-- Draft of Cases -->
          <polygon points="292,98 266,122 318,122" fill="none" stroke="#38bdf8" stroke-width="1.6"/>
          <rect x="270" y="114" width="44" height="24" rx="3" fill="#d97706" stroke="#fde68a" stroke-width="1.5"/>
          <text x="292" y="129" text-anchor="middle" fill="#fff" font-size="8.8" font-weight="800">20 CASES</text>
          <text x="342" y="96" fill="#fde68a" font-size="10" font-weight="700">"Under below!"</text>

          <!-- Main Deck, Hatchway Coaming & Tarpaulin / Hatch Boards -->
          <line x1="30" y1="160" x2="195" y2="160" stroke="#7dd3fc" stroke-width="3"/>
          <line x1="395" y1="160" x2="790" y2="160" stroke="#7dd3fc" stroke-width="3"/>
          <!-- Coamings -->
          <rect x="188" y="144" width="12" height="18" fill="#38bdf8"/>
          <rect x="390" y="144" width="12" height="18" fill="#38bdf8"/>
          <!-- Folded Tarpaulin & Numbered Hatch Boards on Deck -->
          <rect x="424" y="146" width="58" height="12" rx="2" fill="#10b981"/>
          <text x="453" y="141" text-anchor="middle" fill="#6ee7b7" font-size="9" font-weight="700">Tarpaulin</text>
          <rect x="492" y="148" width="46" height="10" rx="2" fill="#f59e0b"/>
          <text x="515" y="141" text-anchor="middle" fill="#fde68a" font-size="9" font-weight="700">Hatch Boards</text>

          <!-- Hold Enclosure & Cargo Cluster Light -->
          <rect x="52" y="162" width="724" height="222" rx="6" fill="#09182c" stroke="#38bdf8" stroke-width="1.8"/>
          <!-- Deck Head Beams -->
          <rect x="530" y="162" width="18" height="12" fill="#64748b"/>
          <rect x="610" y="162" width="18" height="12" fill="#64748b"/>
          <rect x="690" y="162" width="18" height="12" fill="#64748b"/>
          <!-- Cluster light -->
          <circle cx="212" cy="176" r="8" fill="#fef08a"/>
          <polygon points="212,184 188,220 236,220" fill="rgba(254,240,138,0.14)"/>

          <!-- ZONE 1: Bilge & Cantline Fashion vs Barrels on Ends -->
          <g transform="translate(72, 232)">
            <rect x="0" y="0" width="218" height="136" rx="8" fill="rgba(15,23,42,0.85)" stroke="rgba(56,189,248,0.35)"/>
            <text x="12" y="19" fill="#38bdf8" font-size="10.2" font-weight="800">BILGE &amp; CANTLINE (2 TIERS)</text>
            <!-- Bottom tier 3 horizontal casks -->
            <ellipse cx="42" cy="74" rx="22" ry="14" fill="#b45309" stroke="#fde68a" stroke-width="1.3"/>
            <ellipse cx="88" cy="74" rx="22" ry="14" fill="#b45309" stroke="#fde68a" stroke-width="1.3"/>
            <ellipse cx="134" cy="74" rx="22" ry="14" fill="#b45309" stroke="#fde68a" stroke-width="1.3"/>
            <!-- Top tier 2 casks nested in cantlines -->
            <ellipse cx="65" cy="52" rx="22" ry="14" fill="#d97706" stroke="#fef08a" stroke-width="1.3"/>
            <ellipse cx="111" cy="52" rx="22" ry="14" fill="#d97706" stroke="#fef08a" stroke-width="1.3"/>
            <!-- Dunnage bed -->
            <rect x="18" y="90" width="142" height="6" fill="#fbbf24"/>
            <!-- Small barrels upright on ends -->
            <rect x="172" y="54" width="16" height="36" rx="3" fill="#0284c7" stroke="#bae6fd"/>
            <rect x="192" y="54" width="16" height="36" rx="3" fill="#0284c7" stroke="#bae6fd"/>
            <text x="12" y="112" fill="#cbd5e1" font-size="9.2">• Cement casks: bilge &amp; cantline</text>
            <text x="12" y="126" fill="#93c5fd" font-size="9.2">• Small barrels: stowed on ends</text>
          </g>

          <!-- ZONE 2: Iron Rails on Athwartships Dunnage + Rice Separation Cloth -->
          <g transform="translate(304, 232)">
            <rect x="0" y="0" width="212" height="136" rx="8" fill="rgba(15,23,42,0.85)" stroke="rgba(251,191,36,0.35)"/>
            <text x="12" y="19" fill="#fbbf24" font-size="10.2" font-weight="800">DUNNAGE &amp; SEPARATION</text>
            <!-- Rice Parcel A & B separated by cloth -->
            <rect x="16" y="34" width="76" height="22" rx="4" fill="#1e3a8a" stroke="#93c5fd"/>
            <text x="54" y="48" text-anchor="middle" fill="#fff" font-size="8.8">RICE LOT A</text>
            <line x1="98" y1="30" x2="98" y2="62" stroke="#34d399" stroke-width="3" stroke-dasharray="4 2"/>
            <rect x="104" y="34" width="76" height="22" rx="4" fill="#065f46" stroke="#6ee7b7"/>
            <text x="142" y="48" text-anchor="middle" fill="#fff" font-size="8.8">RICE LOT B</text>
            <!-- Heavy Wood Dunnage + Interlocked Rails -->
            <rect x="16" y="92" width="180" height="7" fill="#d97706"/>
            <rect x="24" y="76" width="164" height="14" rx="2" fill="#475569" stroke="#cbd5e1"/>
            <text x="106" y="86" text-anchor="middle" fill="#f8fafc" font-size="8.5" font-weight="700">IRON RAILS + CHAIN LASHINGS</text>
            <text x="12" y="114" fill="#cbd5e1" font-size="9.2">• Separation cloth between lots</text>
            <text x="12" y="127" fill="#fde68a" font-size="9.2">• Heavy wood dunnage athwartships</text>
          </g>

          <!-- ZONE 3: Big Crates Tommed Up + Top Uppermost Fragile Symbols -->
          <g transform="translate(530, 174)">
            <!-- Tomming posts from deck head beams -->
            <rect x="44" y="0" width="8" height="62" fill="#f59e0b"/>
            <rect x="120" y="0" width="8" height="62" fill="#f59e0b"/>
            <!-- Big Crate -->
            <rect x="28" y="62" width="116" height="74" rx="5" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
            <text x="86" y="84" text-anchor="middle" fill="#fde68a" font-size="9.8" font-weight="800">BIG CRATE / FRAGILE</text>
            <text x="86" y="102" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="800">↑↑ TOP UPPERMOST</text>
            <text x="86" y="120" text-anchor="middle" fill="#cbd5e1" font-size="8.8">Wire lashings fore &amp; aft</text>
            <!-- Side Timber Chocks -->
            <polygon points="10,136 28,116 28,136" fill="#d97706"/>
            <polygon points="162,136 144,116 144,136" fill="#d97706"/>

            <!-- Rejected / Tampered Packing Box -->
            <rect x="170" y="58" width="64" height="78" rx="6" fill="#450a0a" stroke="#f87171" stroke-width="1.6" stroke-dasharray="4 2"/>
            <text x="202" y="80" text-anchor="middle" fill="#fca5a5" font-size="8.8" font-weight="800">PUT ASIDE</text>
            <text x="202" y="96" text-anchor="middle" fill="#fecaca" font-size="8.3">Tampered /</text>
            <text x="202" y="109" text-anchor="middle" fill="#fecaca" font-size="8.3">Leaky / Torn</text>
            <text x="202" y="124" text-anchor="middle" fill="#fde68a" font-size="8">Recondition!</text>

            <text x="10" y="156" fill="#e2e8f0" font-size="9.3">• Tommed up from deck head beams &amp; chocked at sides</text>
            <text x="10" y="172" fill="#fca5a5" font-size="9.3">• Reject bad packing unless B/L claused "Shipped in damaged condition"</text>
          </g>

          <!-- Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="Draft and Derrick">
            <circle cx="292" cy="64" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="292" y="68" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="Hatchway, Coaming and Tarpaulin">
            <circle cx="404" cy="146" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="404" y="150" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Bilge and cantline fashion">
            <circle cx="170" cy="252" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="170" y="256" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Dunnage">
            <circle cx="410" cy="312" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="410" y="316" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="To tom up and chock">
            <circle cx="616" cy="204" r="12" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="616" y="208" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Top uppermost and Sound packing">
            <circle cx="732" cy="242" r="12" fill="#fb7185" stroke="#fff" stroke-width="2"/>
            <text x="732" y="246" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">6</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "Draft",
          ipa: "/drɑːft/",
          meaningVi: "Mã hàng (mỗi lượt cẩu bằng dây sling) — tổ bốc xếp gồm 1 foreman, 1 hatch-man (hô 'Under below!'), 2–3 winchmen và 8–10 stevedores.",
          contextEn: "We shall sling exactly 20 cases for each draft. Hold taut the guy! Lower the sling! Under below!"
        },
        {
          id: 2,
          term: "Tarpaulin",
          ipa: "/tɑːˈpɔː.lɪn/",
          meaningVi: "Vải bạt dầu che miệng hầm (Hatch / Coaming) — gấp gọn bạt, xếp ván nắp hầm (hatch boards) đúng thứ tự số và để giám định viên kiểm tra hầm trước khi dỡ.",
          contextEn: "Fold the tarpaulins and stow the hatch boards near the hatch in accordance with their numbers."
        },
        {
          id: 3,
          term: "In bilge and cantline fashion",
          ipa: "/ɪn bɪldʒ ænd ˈkænt.laɪn ˈfæʃ.ən/",
          meaningVi: "Xếp thùng nằm ngang so le (phần bụng phình tầng trên nằm vào khe lõm tầng dưới thành 2 tầng cho thùng xi măng), còn thùng nhỏ đặt đứng (on their ends).",
          contextEn: "Put the cement casks on sides in bilge and cantline fashion in two tiers. Place the small barrels on their ends."
        },
        {
          id: 4,
          term: "Dunnage",
          ipa: "/ˈdʌn.ɪdʒ/",
          meaningVi: "Vật liệu chèn lót hàng — lót gỗ nặng ngang tàu (athwartships) dưới thanh ray sắt, chằng xích và dùng vải ngăn cách (separation cloth) giữa hai lô gạo.",
          contextEn: "Lay heavy wood dunnage athwartships and separate the two parcels of rice bags with a separation cloth."
        },
        {
          id: 5,
          term: "To tom up",
          ipa: "/tuː tɒm ʌp/",
          meaningVi: "Chống chèn bằng cột gỗ từ xà boong trên (deck head beams) xuống kiện lớn, kết hợp chèn gỗ hai bên (chock with timbers) và chằng cáp dọc tàu (wire lashings fore & aft).",
          contextEn: "Use wire lashings fore and aft, chock with timbers at the sides, and tom them up from the deck head beams."
        },
        {
          id: 6,
          term: "Top uppermost",
          ipa: "/tɒp ˈʌp.ə.məʊst/",
          meaningVi: "Mặt trên hướng lên trên (hàng dễ vỡ không được lật ngược) — hàng bao bì bị cạy mở (tampered with) hoặc thùng rò chảy phải để riêng sửa lại (recondition/hoop afresh) trước khi nhận.",
          contextEn: "Fragile cases must be stowed top uppermost; packed goods are received only in sound packing."
        }
      ],
      documentCard: {
        docType: "CARGO OFFICER'S STOWAGE & PACKING INSTRUCTION",
        docCode: "DECK LOG SUPPLEMENT • FORM CW-05",
        stampText: "SOUND PACKING ONLY",
        titleEn: "Second Mate's Hatch Instruction & Stevedore Gang Sheet",
        titleVi: "Phiếu Chỉ dẫn Chất xếp, Chằng buộc & Kiểm tra Bao bì của Phó 2",
        introVi: "Tài liệu nghiệp vụ tại miệng hầm hàng của Phó 2 (Cargo Officer) làm việc với Boss Stevedore, Foreman và đại diện người gửi hàng.",
        fields: [
          {
            labelEn: "Stevedore Gang Allocation",
            labelVi: "Biên chế 1 Tổ bốc xếp",
            valueEn: "1 Foreman + 1 Hatchman + 2–3 Winchmen + 8–10 Ordinary Stevedores per hatch",
            valueVi: "Điều động viên trưởng (Boss stevedore) phân công 1 tổ cố định cho mỗi hầm hàng và giám sát chung",
            term: "Boss stevedore",
            ipa: "/bɒs ˈstiː.və.dɔː/"
          },
          {
            labelEn: "Casks & Small Barrels",
            labelVi: "Thùng xi măng & Thùng nhỏ",
            valueEn: "Cement casks: On sides in bilge & cantline fashion (2 tiers) • Small barrels: On ends",
            valueVi: "Thùng xi măng xếp nằm ngang so le 2 tầng; các thùng phuy nhỏ đặt đứng trên đáy",
            term: "In bilge and cantline fashion",
            ipa: "/ɪn bɪldʒ ænd ˈkænt.laɪn ˈfæʃ.ən/"
          },
          {
            labelEn: "Iron Rails & Big Crates",
            labelVi: "Ray sắt & Kiện khung gỗ lớn",
            valueEn: "Rails: Heavy wood dunnage athwartships + chain lashings • Crates: Wire lashings, chocked & tommed up",
            valueVi: "Ray sắt lót gỗ ngang tàu, chằng xích; thùng lớn chằng cáp dọc tàu, chèn gỗ 2 bên và chống từ xà boong trên",
            term: "Athwartships",
            ipa: "/əˈθwɔːt.ʃɪps/"
          },
          {
            labelEn: "Fragile Cases & Rice Parcels",
            labelVi: "Hàng dễ vỡ & Bao gạo",
            valueEn: "Fragile cases: Handle with care, TOP UPPERMOST (20 cases/draft) • Rice: Separation cloth",
            valueVi: "Hàng dễ vỡ tuyệt đối không lật ngược (Top uppermost); dùng vải ngăn cách 2 lô gạo khác nhau",
            term: "Fragile",
            ipa: "/ˈfrædʒ.aɪl/"
          },
          {
            labelEn: "Damaged Packing Action",
            labelVi: "Xử lý bao bì hư hỏng trước xếp",
            valueEn: "Reject tampered/broken cases & hoop leaky barrels afresh (or B/L clause: 'Shipped in damaged condition')",
            valueVi: "Từ chối kiện bị cạy mở, đóng đai lại thùng rò, kẻ lại ký mã hiệu mờ; chỉ nhận nếu chủ hàng chịu ghi chú vận đơn",
            term: "To recondition",
            ipa: "/tuː ˌriː.kənˈdɪʃ.ən/"
          },
          {
            labelEn: "Torn Bags & Sweepings (Discharge)",
            labelVi: "Bao rách & Hàng vương vãi",
            valueEn: "Put aside 10 torn bags -> Sew up -> Separate draft • Collect all sweepings carefully",
            valueVi: "Để riêng bao rách, khâu lại đưa lên mã cẩu riêng và quét gom toàn bộ hàng rơi vãi (sweepings)",
            term: "Sweepings",
            ipa: "/ˈswiː.pɪŋz/"
          }
        ],
        footerEn: "Issued by 2nd Officer (Cargo Officer) • Safety precautions & cluster lighting verified.",
        footerVi: "Lập bởi Phó 2 (Sĩ quan hàng hóa) • Đã kiểm tra đèn chùm làm hàng (cluster light) và an toàn lao động."
      }
    },

    6: {
      lessonId: 6,
      diagramTitle: "Chuỗi Pháp lý Tiếp nhận Hàng hóa: Từ Kiểm đếm đến Ký Vận đơn",
      diagramSubtitle: "Loading Custody Chain: Shipping Order -> Tally -> Mate's Receipt (Clean/Claused) -> Signed B/L -> Manifest",
      badge: "LOADING CUSTODY • LESSON 6",
      svgHtml: `
        <svg viewBox="0 0 820 400" width="100%" role="img" aria-label="Loading Custody Chain from Shipper to Signed Bill of Lading" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l6Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#112b4c"/>
            </linearGradient>
          </defs>
          <rect width="820" height="400" rx="14" fill="url(#l6Bg)"/>
          <text x="22" y="26" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.3">FIG 6.1 — CARGO RECEPTION CUSTODY CHAIN, ANTI-FRAUD B/L RULES &amp; TANKER SIGNALS</text>

          <!-- Arrows -->
          <g stroke="#38bdf8" stroke-width="2" fill="none">
            <line x1="166" y1="126" x2="184" y2="126"/><polygon points="184,122 192,126 184,130" fill="#38bdf8" stroke="none"/>
            <line x1="332" y1="126" x2="350" y2="126"/><polygon points="350,122 358,126 350,130" fill="#38bdf8" stroke="none"/>
            <line x1="508" y1="126" x2="526" y2="126"/><polygon points="526,122 534,126 526,130" fill="#fbbf24" stroke="none"/>
            <line x1="668" y1="126" x2="686" y2="126"/><polygon points="686,122 694,126 686,130" fill="#34d399" stroke="none"/>
          </g>

          <!-- Stage 1: Shipper & Approved Cargo Plan -->
          <rect x="18" y="48" width="148" height="160" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.7"/>
          <text x="30" y="70" fill="#38bdf8" font-size="10.3" font-weight="800">1. CARGO PLAN &amp; S/O</text>
          <text x="30" y="90" fill="#e2e8f0" font-size="9.3">• Master approves plan:</text>
          <text x="30" y="105" fill="#fde68a" font-size="9.3">  1) Stability &amp; Trim</text>
          <text x="30" y="120" fill="#fde68a" font-size="9.3">  2) Compatibility</text>
          <text x="30" y="135" fill="#fde68a" font-size="9.3">  3) No Over-stowage</text>
          <text x="30" y="156" fill="#cbd5e1" font-size="9.2">• Agent sends Shipping</text>
          <text x="30" y="170" fill="#cbd5e1" font-size="9.2">  Order (S/O) per lot</text>

          <!-- Stage 2: Tally Sheet -->
          <rect x="192" y="48" width="140" height="160" rx="10" fill="#0f294a" stroke="#60a5fa" stroke-width="1.7"/>
          <text x="204" y="70" fill="#93c5fd" font-size="10.3" font-weight="800">2. SHIPSIDE TALLY</text>
          <text x="204" y="90" fill="#e2e8f0" font-size="9.3">• 2nd Mate tallies</text>
          <text x="204" y="105" fill="#e2e8f0" font-size="9.3">  quantity &amp; packing</text>
          <text x="204" y="124" fill="#cbd5e1" font-size="9.2">• Sugar lot: 912 vs 920</text>
          <text x="204" y="138" fill="#cbd5e1" font-size="9.2">  (8 rejected/burst)</text>
          <text x="204" y="157" fill="#fca5a5" font-size="9.2">• Rubber: 658/665 bales</text>
          <text x="204" y="171" fill="#fca5a5" font-size="9.2">  (7 short-shipped)</text>

          <!-- Stage 3: Mate's Receipt -->
          <rect x="358" y="48" width="150" height="160" rx="10" fill="#1e1b4b" stroke="#f59e0b" stroke-width="1.8"/>
          <text x="370" y="70" fill="#fbbf24" font-size="10.3" font-weight="800">3. MATE'S RECEIPT</text>
          <text x="370" y="90" fill="#6ee7b7" font-size="9.3">• Clean M/R: all sound</text>
          <text x="370" y="108" fill="#fde68a" font-size="9.3">• Claused/Foul M/R:</text>
          <text x="370" y="122" fill="#e2e8f0" font-size="9">  remarks on shortage,</text>
          <text x="370" y="135" fill="#e2e8f0" font-size="9">  2nd-hand bags, dispute</text>
          <text x="370" y="156" fill="#fca5a5" font-size="9.1" font-weight="700">• REFUSE Letters of</text>
          <text x="370" y="170" fill="#fca5a5" font-size="9.1" font-weight="700">  Guarantee for missing!</text>

          <!-- Stage 4: Master Signs Bill of Lading -->
          <rect x="534" y="48" width="134" height="160" rx="10" fill="#3b0764" stroke="#f472b6" stroke-width="1.8"/>
          <text x="544" y="70" fill="#f9a8d4" font-size="10.3" font-weight="800">4. SIGNED B/L</text>
          <text x="544" y="90" fill="#e2e8f0" font-size="9.2">• Agent inserts ALL</text>
          <text x="544" y="104" fill="#e2e8f0" font-size="9.2">  M/R remarks into B/L</text>
          <text x="544" y="122" fill="#fde68a" font-size="9.2">• Master verifies w/</text>
          <text x="544" y="136" fill="#fde68a" font-size="9.2">  2nd Mate &amp; signs on</text>
          <text x="544" y="150" fill="#fde68a" font-size="9.2">  ACTUAL shipment date</text>
          <text x="544" y="170" fill="#fca5a5" font-size="9" font-weight="700">• NEVER accept LOI!</text>

          <!-- Stage 5: Stowage Plan & Cargo Manifest -->
          <rect x="694" y="48" width="108" height="160" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="1.8"/>
          <text x="703" y="70" fill="#6ee7b7" font-size="10.1" font-weight="800">5. MANIFEST</text>
          <text x="703" y="90" fill="#ecfdf5" font-size="9.1">• Compile Final</text>
          <text x="703" y="104" fill="#ecfdf5" font-size="9.1">  Stowage Plan &amp;</text>
          <text x="703" y="118" fill="#ecfdf5" font-size="9.1">  Cargo Manifest</text>
          <text x="703" y="139" fill="#d1fae5" font-size="9">• Sent ahead to</text>
          <text x="703" y="153" fill="#d1fae5" font-size="9">  discharge port</text>
          <text x="703" y="171" fill="#fde68a" font-size="9">• Copy for Customs</text>

          <!-- Bottom Red Fraud Alert + Tanker Whistle Signals -->
          <rect x="18" y="232" width="382" height="148" rx="10" fill="rgba(69,10,10,0.72)" stroke="#f87171" stroke-width="1.5"/>
          <text x="34" y="255" fill="#fca5a5" font-size="10.8" font-weight="800">STRICT ANTI-FRAUD RULES FOR THE MASTER</text>
          <text x="34" y="278" fill="#fecaca" font-size="9.8">1. NEVER sign Ante-dated or Post-dated Bills of Lading</text>
          <text x="48" y="294" fill="#e2e8f0" font-size="9.2">-> Leaves an opening for fraud; sales contracts depend on date.</text>
          <text x="34" y="317" fill="#fecaca" font-size="9.8">2. NEVER accept a Letter of Indemnity (LOI) for a clean B/L</text>
          <text x="48" y="333" fill="#e2e8f0" font-size="9.2">-> Always qualify B/L with statements true in substance &amp; fact.</text>
          <text x="34" y="356" fill="#fde68a" font-size="9.4">3. 2nd Mate retains a reference copy of every signed B/L.</text>

          <rect x="416" y="232" width="386" height="148" rx="10" fill="rgba(15,23,42,0.88)" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="432" y="255" fill="#38bdf8" font-size="10.8" font-weight="800">TANKER LOADING WHISTLE SIGNALS (DIALOGUE 7)</text>
          <text x="432" y="280" fill="#fde68a" font-size="10" font-weight="700">• • • • • •  (6 Short Blasts)</text>
          <text x="615" y="280" fill="#e2e8f0" font-size="10">= Ready to load</text>
          <text x="432" y="304" fill="#7dd3fc" font-size="10" font-weight="700">━━━━      (1 Long Blast)</text>
          <text x="615" y="304" fill="#e2e8f0" font-size="10">= Slow down loading rate</text>
          <text x="432" y="328" fill="#6ee7b7" font-size="10" font-weight="700">• •          (2 Short Blasts)</text>
          <text x="615" y="328" fill="#e2e8f0" font-size="10">= Full speed</text>
          <text x="432" y="352" fill="#fca5a5" font-size="10" font-weight="700">━━━ ━━━ ━━━ (3 Long Blasts)</text>
          <text x="615" y="352" fill="#fca5a5" font-size="10" font-weight="700">= STOP IMMEDIATELY</text>

          <!-- Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="Stability and Seaworthiness">
            <circle cx="152" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="152" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="Our tallies don't agree">
            <circle cx="318" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="318" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Mate's receipt">
            <circle cx="494" cy="60" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="494" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Ante-dated and Post-dated B/L">
            <circle cx="654" cy="60" r="12" fill="#f472b6" stroke="#fff" stroke-width="2"/>
            <text x="654" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="A letter of indemnity">
            <circle cx="382" cy="248" r="12" fill="#f87171" stroke="#fff" stroke-width="2"/>
            <text x="382" y="252" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Stowage Plan and Tanker Signals">
            <circle cx="786" cy="248" r="12" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="786" y="252" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">6</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "Stability",
          ipa: "/stəˈbɪl.ə.ti/",
          meaningVi: "Độ ổn định & Khả năng đi biển (Seaworthiness) — ưu tiên số 1 khi Thuyền trưởng duyệt Cargo Plan, cùng hiệu số mớn (trim), tránh hàng ảnh hưởng lẫn nhau và không xếp đè (over-stowed).",
          contextEn: "The captain ensures the ship retains its stability and seaworthiness and cargo is readily accessible."
        },
        {
          id: 2,
          term: "Our tallies don't agree",
          ipa: "/ˈaʊə ˈtæl.iz dəʊnt əˈɡriː/",
          meaningVi: "Số liệu kiểm đếm không khớp — Phó 2 đối chiếu từng mã hàng theo Shipping Order với kiểm đếm bờ, phát hiện hàng xếp thiếu (short-shipped) hoặc bao rách/ướt.",
          contextEn: "Our tallies don't agree: 7 bales of rubber were short-shipped under Shipping Order No. 7."
        },
        {
          id: 3,
          term: "Mate's receipt",
          ipa: "/meɪts rɪˈsiːt/",
          meaningVi: "Biên lai thuyền phó — Phó 2 lập sau khi nhận hàng lên tàu, ghi rõ mọi thiếu hụt/bao bì cũ rách (Claused M/R) và kiên quyết từ chối nhận Thư bảo lãnh (Letter of Guarantee).",
          contextEn: "In the event of shortage or defects in packing, the second mate makes appropriate remarks on the mate's receipt."
        },
        {
          id: 4,
          term: "Ante-dated",
          ipa: "/ˌæn.tiˈdeɪ.tɪd/",
          meaningVi: "Vận đơn đề ngày sớm hơn thực tế (hoặc Post-dated: đề ngày muộn hơn) — Thuyền trưởng tuyệt đối KHÔNG ĐƯỢC KÝ vì tạo kẽ hở gian lận thương mại (fraud).",
          contextEn: "On no account should the master sign a post-dated or ante-dated bill of lading."
        },
        {
          id: 5,
          term: "A letter of indemnity",
          ipa: "/ə ˈlet.ər ɒv ɪnˈdem.nə.ti/",
          meaningVi: "Thư cam đoan bồi thường (LOI) — người gửi hàng dùng để ép thuyền trưởng ký Vận đơn sạch sai sự thật; Thuyền trưởng phải từ chối và ghi chú trung thực trên B/L.",
          contextEn: "The master should never accept a letter of indemnity, but insist on qualifying the bills of lading."
        },
        {
          id: 6,
          term: "Accessible",
          ipa: "/əkˈses.ə.bəl/",
          meaningVi: "Dễ tiếp cận để dỡ hàng & Gửi trước Stowage Plan / Cargo Manifest tới cảng dỡ (kèm quy ước còi tàu dầu: 6 ngắn sẵn sàng, 1 dài giảm tốc, 2 ngắn tối đa, 3 dài DỪNG).",
          contextEn: "Stowage plan and cargo manifest are sent ahead to the port of discharge for preliminary arrangements."
        }
      ],
      documentCard: {
        docType: "MATE'S RECEIPT -> BILL OF LADING SPECIMEN",
        docCode: "B/L NO. 3782 & 0031 • ORIGINAL NEGOTIABLE",
        stampText: "CLAUSED: TRUE IN FACT",
        titleEn: "Mate's Receipt Remarks & Master's Signed Bill of Lading",
        titleVi: "Đối chiếu Biên lai Thuyền phó (Mate's Receipt) & Vận đơn Đường biển (B/L)",
        introVi: "Minh họa cách mọi ghi chú thực tế từ Biên lai thuyền phó của Phó 2 được chuyển nguyên văn sang Vận đơn trước khi Thuyền trưởng ký.",
        fields: [
          {
            labelEn: "Shipping Order & Tally",
            labelVi: "Lệnh xếp hàng & Kiểm đếm",
            valueEn: "S/O No. 7: 658/665 Rubber Bales loaded (7 short-shipped) • Sugar: 920 bags after substituting 8",
            valueVi: "Chỉ ghi nhận đúng số lượng thực xếp lên tàu; từ chối Thư bảo lãnh (Letter of Guarantee) cho 7 kiện thiếu",
            term: "Discrepancy",
            ipa: "/dɪˈskrep.ən.si/"
          },
          {
            labelEn: "Mate's Receipt Clause",
            labelVi: "Ghi chú Biên lai Thuyền phó",
            valueEn: "\"7 second-hand bags in 15th draft\" • \"Packing damaged on bales\" • \"3 iron bars in dispute\"",
            valueVi: "Phó 2 ghi rõ tình trạng bao bì cũ/rách hoặc số thanh sắt đang tranh chấp lên Mate's Receipt",
            term: "Mate's receipt",
            ipa: "/meɪts rɪˈsiːt/"
          },
          {
            labelEn: "Transfer to Bill of Lading",
            labelVi: "Chuyển ghi chú sang Vận đơn",
            valueEn: "Agent inserts all Mate's Receipt remarks in B/L margin -> Verified jointly by Master & 2nd Mate",
            valueVi: "Đại lý bắt buộc chèn đầy đủ ghi chú từ M/R vào lề Vận đơn; Thuyền trưởng gọi Phó 2 đối chiếu trước khi ký",
            term: "To verify",
            ipa: "/tuː ˈver.ɪ.faɪ/"
          },
          {
            labelEn: "Date of Shipment Rule",
            labelVi: "Nguyên tắc ngày ký Vận đơn",
            valueEn: "Signed ONLY on actual date of shipment (NEVER ante-dated / post-dated • NO Letter of Indemnity)",
            valueVi: "Ký đúng ngày hàng thực sự xếp xong lên tàu; bác bỏ mọi yêu cầu lùi/tiến ngày hoặc đổi lấy LOI",
            term: "Fraud",
            ipa: "/frɔːd/"
          },
          {
            labelEn: "Document Distribution",
            labelVi: "Số lượng bản chứng từ",
            valueEn: "B/L #3782: 4 copies (others: 3 copies) + 2nd Mate reference copy • 5 Manifests + 4 Stowage Plans",
            valueVi: "Phó 2 lưu 1 bản sao B/L đối chiếu; gửi trước Stowage Plan & Manifest tới cảng dỡ và giữ bản trình Hải quan",
            term: "To retain",
            ipa: "/tuː rɪˈteɪn/"
          }
        ],
        footerEn: "Verified by 2nd Officer • Signed by Master on Actual Date of Shipment.",
        footerVi: "Phó 2 xác thực số liệu • Thuyền trưởng ký phát hành đúng ngày xếp hàng thực tế."
      }
    },

    7: {
      lessonId: 7,
      diagramTitle: "Quy trình Giao trả Hàng hóa, Quyền Cầm giữ (Lien) & Bảo vệ Tàu trước Khiếu nại",
      diagramSubtitle: "Discharging Workflow: Original Endorsed B/L -> Freight Visa / Lien -> Tally & Tanker Gauging -> Statement of Facts",
      badge: "DISCHARGING & CLAIMS • LESSON 7",
      svgHtml: `
        <svg viewBox="0 0 820 400" width="100%" role="img" aria-label="Cargo Delivery, Lien, and Claims Protection Flow" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l7Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#102a49"/>
            </linearGradient>
          </defs>
          <rect width="820" height="400" rx="14" fill="url(#l7Bg)"/>
          <text x="22" y="26" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.3">FIG 7.1 — CARGO DELIVERY VERIFICATION, LIEN FOR FREIGHT &amp; CLAIMS PROTECTION</text>

          <!-- Arrows -->
          <g stroke="#38bdf8" stroke-width="2" fill="none">
            <line x1="250" y1="108" x2="282" y2="108"/><polygon points="282,103 292,108 282,113" fill="#38bdf8" stroke="none"/>
            <line x1="528" y1="108" x2="558" y2="108"/><polygon points="558,103 568,108 558,113" fill="#38bdf8" stroke="none"/>
            <line x1="410" y1="172" x2="410" y2="198"/><polygon points="405,198 410,208 415,198" fill="#fb7185" stroke="none"/>
            <line x1="684" y1="172" x2="684" y2="218"/><polygon points="679,218 684,228 689,218" fill="#34d399" stroke="none"/>
          </g>

          <!-- Box 1: Original Endorsed B/L -->
          <rect x="22" y="48" width="228" height="124" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.8"/>
          <text x="36" y="71" fill="#38bdf8" font-size="11" font-weight="800">1. ORIGINAL ENDORSED B/L</text>
          <text x="36" y="91" fill="#e2e8f0" font-size="9.6">• B/L is a negotiable document</text>
          <text x="36" y="108" fill="#cbd5e1" font-size="9.6">• If B/L changed hands, Master checks</text>
          <text x="36" y="122" fill="#cbd5e1" font-size="9.6">  endorsements of ALL holders</text>
          <text x="36" y="141" fill="#93c5fd" font-size="9.4">• Agent introduces legitimate holder</text>
          <text x="36" y="156" fill="#93c5fd" font-size="9.4">  (or legal Power of Attorney)</text>

          <!-- Box 2: Freight Paid Check -->
          <rect x="292" y="48" width="236" height="124" rx="10" fill="#1e1b4b" stroke="#f59e0b" stroke-width="1.8"/>
          <text x="306" y="71" fill="#fbbf24" font-size="11" font-weight="800">2. FREIGHT &amp; CHARGES CHECK</text>
          <text x="306" y="91" fill="#e2e8f0" font-size="9.6">• Master ascertains freight is paid</text>
          <text x="306" y="108" fill="#fde68a" font-size="9.6">• Confirmed by Agent's written</text>
          <text x="306" y="122" fill="#fde68a" font-size="9.6">  notice or VISA on each B/L</text>
          <text x="306" y="144" fill="#fca5a5" font-size="9.5" font-weight="700">If NON-PAYMENT -> Go down to LIEN</text>

          <!-- Lien Warning Branch -->
          <rect x="292" y="210" width="236" height="62" rx="9" fill="#450a0a" stroke="#fb7185" stroke-width="1.8"/>
          <text x="410" y="233" text-anchor="middle" fill="#fda4af" font-size="10.8" font-weight="800">EXERCISE A LIEN UPON CARGO</text>
          <text x="410" y="250" text-anchor="middle" fill="#fecaca" font-size="9.3">Hold goods until freight &amp; charges paid</text>
          <text x="410" y="264" text-anchor="middle" fill="#fde68a" font-size="9">(Agent renders full assistance)</text>

          <!-- Box 3: Discharge Tally -->
          <rect x="568" y="48" width="230" height="124" rx="10" fill="#0f294a" stroke="#34d399" stroke-width="1.8"/>
          <text x="582" y="71" fill="#6ee7b7" font-size="11" font-weight="800">3. DISCHARGE &amp; TALLY</text>
          <text x="582" y="91" fill="#e2e8f0" font-size="9.6">• Stevedoring Co. / Wharfinger</text>
          <text x="582" y="106" fill="#e2e8f0" font-size="9.6">  or direct delivery alongside</text>
          <text x="582" y="124" fill="#cbd5e1" font-size="9.5">• Separate lots -> interim receipts</text>
          <text x="582" y="139" fill="#cbd5e1" font-size="9.5">  exchanged for accomplished B/L</text>
          <text x="582" y="156" fill="#fde68a" font-size="9.4">• Re-check tween-decks for missing!</text>

          <!-- Outcome Branch Bottom Right: Clean Receipt vs Statement of Facts -->
          <rect x="546" y="230" width="252" height="150" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="1.8"/>
          <text x="560" y="252" fill="#6ee7b7" font-size="10.6" font-weight="800">4A. FULL CARGO -> CLEAN RECEIPT</text>
          <text x="560" y="269" fill="#d1fae5" font-size="9.3">• Receiver endorses B/L: full satisfaction</text>
          <line x1="560" y1="281" x2="784" y2="281" stroke="rgba(110,231,183,0.3)"/>
          <text x="560" y="300" fill="#fde68a" font-size="10.4" font-weight="800">4B. SHORTAGE / DEFECT -> CLAIMS</text>
          <text x="560" y="317" fill="#ecfdf5" font-size="9.2">• Immediate check + Statement of Facts</text>
          <text x="560" y="332" fill="#ecfdf5" font-size="9.2">  / Statement of Shortage (Master+Agent)</text>
          <text x="560" y="349" fill="#93c5fd" font-size="9.1">• B/L Clause: "Weight, quality &amp; condition</text>
          <text x="560" y="363" fill="#93c5fd" font-size="9.1">  unknown" relieves ship of liability!</text>

          <!-- Bottom Left: Tanker Ullage, Thieving & Stripping Box -->
          <rect x="22" y="286" width="506" height="94" rx="10" fill="rgba(15,23,42,0.88)" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="36" y="307" fill="#38bdf8" font-size="10.6" font-weight="800">TANKER GAUGING, THIEVING, TRIM &amp; STRIPPING (DIALOGUES 6–14)</text>
          <text x="36" y="326" fill="#e2e8f0" font-size="9.4">• Ullage + Mean Temp (80°F) + Specific Gravity -> Compute oil volume &amp; weight via Ullage Tables</text>
          <text x="36" y="344" fill="#fde68a" font-size="9.4">• Thieve tanks (water-finding paste &amp; water-bob) • Avoid excessive trim aft (protects rudder/propeller)</text>
          <text x="36" y="362" fill="#cbd5e1" font-size="9.4">• Strip tanks dry -> Certificate of Tank Inspection (require written order before pressing shore line!)</text>

          <!-- Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="The bill of lading has changed hands">
            <circle cx="236" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="236" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="To exercise a lien upon the cargo">
            <circle cx="514" cy="224" r="12" fill="#fb7185" stroke="#fff" stroke-width="2"/>
            <text x="514" y="228" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Wharfinger and Clean Receipt">
            <circle cx="784" cy="60" r="12" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="784" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Statement of facts">
            <circle cx="784" cy="244" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="784" y="248" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="To relieve of liability">
            <circle cx="784" cy="352" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="784" y="356" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Ullage, Thieving and Stripping">
            <circle cx="514" cy="302" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="514" y="306" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">6</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "The bill of lading has changed hands",
          ipa: "/ðə bɪl ɒv ˈleɪ.dɪŋ hæz tʃeɪndʒd hændz/",
          meaningVi: "Vận đơn đã chuyển nhượng qua nhiều chủ — vì B/L là chứng từ chuyển nhượng được (negotiable), Thuyền trưởng phải kiểm tra chữ ký hậu (endorsement) hợp lệ của người nhận và từng người nắm giữ.",
          contextEn: "The master must see that the B/L has been properly endorsed by the consignee and each of the holders."
        },
        {
          id: 2,
          term: "To exercise a lien upon the cargo",
          ipa: "/tuː ˈek.sə.saɪz ə liːn əˈpɒn ðə ˈkɑː.ɡəʊ/",
          meaningVi: "Thực hiện quyền cầm giữ hàng hóa — nếu người nhận không thanh toán cước phí (freight) và các chi phí cho tàu, Thuyền trưởng có quyền giữ hàng lại với sự hỗ trợ của đại lý.",
          contextEn: "In the event of non-payment of freight, the master may exercise a lien upon the goods."
        },
        {
          id: 3,
          term: "Wharfinger",
          ipa: "/ˈwɔː.fɪn.dʒər/",
          meaningVi: "Chủ bến cảng / kho bãi — nhận dỡ hàng vào kho cảng hoặc giao thẳng mạn tàu; người nhận ký nhận đủ hàng lên B/L gọi là 'Clean receipt'.",
          contextEn: "The receiver signs on the B/L that full cargo was received to his entire satisfaction ('clean receipt')."
        },
        {
          id: 4,
          term: "Statement of facts",
          ipa: "/ˈsteɪt.mənt ɒv fækts/",
          meaningVi: "Biên bản sự kiện (cùng Statement of shortage — Biên bản thiếu hàng) — lập và ký bởi Thuyền trưởng, Đại lý và Hải quan/Giám định viên ngay khi phát hiện thiếu hụt hoặc hư hỏng.",
          contextEn: "If shortages or defects are found upon discharge, an appropriate statement of facts is drawn up."
        },
        {
          id: 5,
          term: "To relieve of liability",
          ipa: "/tuː rɪˈliːv ɒv ˌlaɪ.əˈbɪl.ə.ti/",
          meaningVi: "Miễn trừ trách nhiệm pháp lý — điều khoản 'Weight, quality & condition unknown. Shippers' responsibility' trên B/L bảo vệ tàu từ chối trách nhiệm đối với phôi thép bị gỉ sẵn.",
          contextEn: "This B/L clause relieves us of any liability; we flatly refuse to bear responsibility for rusty billets."
        },
        {
          id: 6,
          term: "Ullage",
          ipa: "/ˈʌl.ɪdʒ/",
          meaningVi: "Khoảng trống trên mặt dầu trong két — dùng cùng bảng Ullage tables, tỷ trọng (specific gravity), thử nước (thieve the tank) và bơm vét cạn két (strip the tank) trên tàu dầu.",
          contextEn: "Did you thieve the tanks? Once stripping is completed, we make out a certificate of tank inspection."
        }
      ],
      documentCard: {
        docType: "STATEMENT OF FACTS & CARGO DISCREPANCY REPORT",
        docCode: "PORT OF DISCHARGE • SOF-8673",
        stampText: "LIABILITY REPUDIATED",
        titleEn: "Statement of Facts, Shortage Record & Liability Protection",
        titleVi: "Biên bản Sự kiện (Statement of Facts) & Bảo lưu Miễn trách nhiệm Giao hàng",
        introVi: "Chứng từ pháp lý lập tại cảng dỡ hàng khi phát sinh thiếu hụt hoặc khiếu nại chất lượng, bảo vệ chủ tàu trước các đòi hỏi bồi thường vô lý.",
        fields: [
          {
            labelEn: "B/L Endorsement & Freight Visa",
            labelVi: "Kiểm tra Ký hậu & Cước phí",
            valueEn: "Original B/L #3782 & #8673 duly endorsed by holders • Agent's Freight Paid VISA verified",
            valueVi: "Đã kiểm tra dây chuyền ký hậu trên vận đơn gốc và dấu Visa xác nhận thu đủ cước của đại lý",
            term: "Negotiable",
            ipa: "/nɪˈɡəʊ.ʃə.bəl/"
          },
          {
            labelEn: "Reconciled Lot (Cotton Bales)",
            labelVi: "Lô hàng đối chiếu khớp",
            valueEn: "705 bales tallied + 5 bales located in 'tween-deck of adjacent hold = 710 bales COMPLETE",
            valueVi: "5 kiện bông tưởng thiếu được tìm thấy xếp riêng ở boong trung gian hầm bên cạnh -> Đủ 710 kiện",
            term: "To coincide",
            ipa: "/tuː ˌkəʊ.ɪnˈsaɪd/"
          },
          {
            labelEn: "Short-Landed Entry (B/L #8673)",
            labelVi: "Ghi nhận hàng dỡ thiếu",
            valueEn: "Gas Tube Fittings: 298/300 cases landed (2 cases short — already marked 'in dispute' at loading)",
            valueVi: "Lập Biên bản thiếu hàng (Statement of Shortage) ghi nhận 2 kiện thiếu vốn đã ghi tranh chấp khi xếp",
            term: "Statement of shortage",
            ipa: "/ˈsteɪt.mənt ɒv ˈʃɔː.tɪdʒ/"
          },
          {
            labelEn: "Exemption Clause Invoked",
            labelVi: "Điều khoản miễn trách nhiệm",
            valueEn: "Rusty Steel Billets: Vessel invokes B/L clause 'Weight, quality & condition unknown. Shippers' responsibility'",
            valueVi: "Tàu kiên quyết từ chối trách nhiệm (flatly refuse liability) dựa trên điều khoản miễn trừ ghi sẵn trên B/L",
            term: "To relieve of liability",
            ipa: "/tuː rɪˈliːv ɒv ˌlaɪ.əˈbɪl.ə.ti/"
          },
          {
            labelEn: "Tanker Discharge & Stripping Note",
            labelVi: "Nhật ký đo & bơm vét tàu dầu",
            valueEn: "Mean Temp 80°F • Tank #3 Ullage 2'2¾\" (Paste unchanged) • Stripping & Tank Inspection Certificate signed",
            valueVi: "Đo khoảng trống (ullage), thử nước (thieving), giữ hiệu số mớn an toàn chân vịt và lấy lệnh văn bản trước khi ép ống bờ",
            term: "To strip the tank",
            ipa: "/tuː strɪp ðə tæŋk/"
          }
        ],
        footerEn: "Signed jointly by Master, Ship's Agent & Independent Surveyor at Port of Discharge.",
        footerVi: "Ký xác nhận liên tịch bởi Thuyền trưởng, Đại lý tàu biển và Giám định viên tại cảng dỡ."
      }
    },

    8: {
      lessonId: 8,
      diagramTitle: "Quy trình Cung ứng Thực phẩm, Kho Ngoại quan & Kiểm định Chất lượng",
      diagramSubtitle: "Shipchandler Provisioning: Requisition List -> 10% Bulk Discount & Bonded Goods -> Scales & Quality Check -> Agent Settlement",
      badge: "SHIP PROVISIONING • LESSON 8",
      svgHtml: `
        <svg viewBox="0 0 820 395" width="100%" role="img" aria-label="Shipchandler Provisioning and Quality Inspection Flow" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="l8Bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071526"/>
              <stop offset="100%" stop-color="#112b4b"/>
            </linearGradient>
          </defs>
          <rect width="820" height="395" rx="14" fill="url(#l8Bg)"/>
          <text x="22" y="26" fill="#7dd3fc" font-size="11" font-weight="700" letter-spacing="1.3">FIG 8.1 — FOREIGN PORT PROVISIONING, BONDED GOODS &amp; STEWARD QUALITY INSPECTION</text>

          <!-- Flow Arrows -->
          <g stroke="#38bdf8" stroke-width="2" fill="none">
            <line x1="196" y1="120" x2="218" y2="120"/><polygon points="218,115 228,120 218,125" fill="#38bdf8" stroke="none"/>
            <line x1="404" y1="120" x2="426" y2="120"/><polygon points="426,115 436,120 426,125" fill="#f59e0b" stroke="none"/>
            <line x1="612" y1="120" x2="634" y2="120"/><polygon points="634,115 644,120 634,125" fill="#34d399" stroke="none"/>
          </g>

          <!-- Step 1: Requisition List -->
          <rect x="20" y="48" width="176" height="154" rx="10" fill="#0f294a" stroke="#38bdf8" stroke-width="1.8"/>
          <text x="32" y="70" fill="#38bdf8" font-size="10.5" font-weight="800">1. PROVISIONS LIST</text>
          <text x="32" y="90" fill="#e2e8f0" font-size="9.4">• Long-term voyage:</text>
          <text x="32" y="104" fill="#e2e8f0" font-size="9.4">  ship runs out of stores</text>
          <text x="32" y="123" fill="#cbd5e1" font-size="9.4">• Chief Mate compiles</text>
          <text x="32" y="137" fill="#cbd5e1" font-size="9.4">  requisition beforehand</text>
          <text x="32" y="157" fill="#93c5fd" font-size="9.2">• Agent recommends</text>
          <text x="32" y="171" fill="#93c5fd" font-size="9.2">  trustworthy chandlers</text>

          <!-- Step 2: Quotation & Bulk Discount -->
          <rect x="228" y="48" width="176" height="154" rx="10" fill="#0f294a" stroke="#60a5fa" stroke-width="1.8"/>
          <text x="240" y="70" fill="#93c5fd" font-size="10.5" font-weight="800">2. QUOTE &amp; 10% OFF</text>
          <text x="240" y="90" fill="#e2e8f0" font-size="9.4">• Check market prices &amp;</text>
          <text x="240" y="104" fill="#e2e8f0" font-size="9.4">  rate of exchange</text>
          <text x="240" y="123" fill="#fde68a" font-size="9.4">• 10% reduction on</text>
          <text x="240" y="137" fill="#fde68a" font-size="9.4">  12–15 cwt fruit &amp; veg</text>
          <text x="240" y="157" fill="#cbd5e1" font-size="9.2">• Wait 2 days for fresh</text>
          <text x="240" y="171" fill="#cbd5e1" font-size="9.2">  meat (not salted!)</text>

          <!-- Step 3: Chief Steward Weighing & Quality Inspection -->
          <rect x="436" y="48" width="176" height="154" rx="10" fill="#1e1b4b" stroke="#f59e0b" stroke-width="1.8"/>
          <text x="448" y="70" fill="#fbbf24" font-size="10.5" font-weight="800">3. QUALITY &amp; SCALES</text>
          <text x="448" y="90" fill="#e2e8f0" font-size="9.4">• Chief Steward weighs</text>
          <text x="448" y="104" fill="#e2e8f0" font-size="9.4">  butter (110 lbs) &amp; meat</text>
          <text x="448" y="123" fill="#cbd5e1" font-size="9.3">• Cheese: special mould</text>
          <text x="448" y="137" fill="#cbd5e1" font-size="9.3">  crust vs musty check</text>
          <text x="448" y="157" fill="#fca5a5" font-size="9.3" font-weight="700">• REJECT tainted meat</text>
          <text x="448" y="171" fill="#6ee7b7" font-size="9.3" font-weight="700">  -> Substitute fresh!</text>

          <!-- Step 4: Invoice & Agent Disbursement Account -->
          <rect x="644" y="48" width="156" height="154" rx="10" fill="#064e3b" stroke="#34d399" stroke-width="1.8"/>
          <text x="656" y="70" fill="#6ee7b7" font-size="10.5" font-weight="800">4. SETTLEMENT</text>
          <text x="656" y="90" fill="#ecfdf5" font-size="9.4">• Seldom paid in cash!</text>
          <text x="656" y="108" fill="#d1fae5" font-size="9.3">• Captain / Chief Mate</text>
          <text x="656" y="122" fill="#d1fae5" font-size="9.3">  signs verified invoice</text>
          <text x="656" y="142" fill="#fde68a" font-size="9.2">• Agent checks prices,</text>
          <text x="656" y="156" fill="#fde68a" font-size="9.2">  pays &amp; charges to</text>
          <text x="656" y="170" fill="#fde68a" font-size="9.2">  Disbursement Account</text>

          <!-- Bottom Bonded Warehouse Duty-Free Pipeline -->
          <rect x="20" y="226" width="780" height="148" rx="11" fill="rgba(15,23,42,0.88)" stroke="#fbbf24" stroke-width="1.6"/>
          <text x="36" y="250" fill="#fbbf24" font-size="11" font-weight="800">DUTY-FREE BONDED GOODS PROCEDURE (SPIRITS, WINE, CIGARETTES, COFFEE, TEA)</text>

          <rect x="38" y="268" width="224" height="86" rx="8" fill="#172554" stroke="#60a5fa"/>
          <text x="52" y="289" fill="#93c5fd" font-size="10.2" font-weight="700">A. BONDED WAREHOUSE</text>
          <text x="52" y="307" fill="#e2e8f0" font-size="9.4">• Under Customs &amp; Excise control</text>
          <text x="52" y="323" fill="#6ee7b7" font-size="9.4">• NO import duty for ship's crew</text>
          <text x="52" y="339" fill="#cbd5e1" font-size="9.2">  (goods treated as "re-exported")</text>

          <rect x="296" y="268" width="236" height="86" rx="8" fill="#1e1b4b" stroke="#f59e0b"/>
          <text x="310" y="289" fill="#fde68a" font-size="10.2" font-weight="700">B. STORES AUTHORITY FORM</text>
          <text x="310" y="307" fill="#e2e8f0" font-size="9.4">• Filled out &amp; signed in presence</text>
          <text x="310" y="323" fill="#e2e8f0" font-size="9.4">  of Customs &amp; Excise officers</text>
          <text x="310" y="339" fill="#cbd5e1" font-size="9.2">• Delivered to Shipchandler</text>

          <rect x="566" y="268" width="214" height="86" rx="8" fill="#064e3b" stroke="#34d399"/>
          <text x="580" y="289" fill="#6ee7b7" font-size="10.2" font-weight="700">C. VICTUALLING BILL</text>
          <text x="580" y="307" fill="#ecfdf5" font-size="9.4">• Required to bring bonded wine</text>
          <text x="580" y="323" fill="#ecfdf5" font-size="9.4">  (100 gal) &amp; cigarettes aboard</text>
          <text x="580" y="339" fill="#fde68a" font-size="9.2">• Kept for Outward Clearance</text>

          <!-- Hotspots -->
          <g class="me-svg-hotspot" data-hotspot="0" tabindex="0" role="button" aria-label="Shipchandler">
            <circle cx="182" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="182" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">1</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="1" tabindex="0" role="button" aria-label="Rate of exchange and 10% reduction">
            <circle cx="390" cy="60" r="12" fill="#38bdf8" stroke="#fff" stroke-width="2"/>
            <text x="390" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">2</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="2" tabindex="0" role="button" aria-label="Tainted and Musty inspection">
            <circle cx="598" cy="60" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="598" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">3</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="3" tabindex="0" role="button" aria-label="Disbursement account">
            <circle cx="786" cy="60" r="12" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="786" y="64" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">4</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="4" tabindex="0" role="button" aria-label="Bonded goods">
            <circle cx="248" cy="280" r="12" fill="#f59e0b" stroke="#fff" stroke-width="2"/>
            <text x="248" y="284" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">5</text>
          </g>
          <g class="me-svg-hotspot" data-hotspot="5" tabindex="0" role="button" aria-label="Stores Authority form and Victualling bill">
            <circle cx="518" cy="280" r="12" fill="#10b981" stroke="#fff" stroke-width="2"/>
            <text x="518" y="284" text-anchor="middle" fill="#0f172a" font-size="10" font-weight="800">6</text>
          </g>
        </svg>
      `,
      hotspots: [
        {
          id: 1,
          term: "Shipchandler",
          ipa: "/ˈʃɪpˌtʃænd.lər/",
          meaningVi: "Nhà cung ứng tàu biển — chuyên cung cấp thực phẩm (foodstuffs) và vật tư cho tàu; đại lý có nghĩa vụ giới thiệu công ty uy tín (trustworthy firms) với giá hợp lý.",
          contextEn: "In foreign ports, fresh provisions are usually bought either through shipchandlers or direct from sellers."
        },
        {
          id: 2,
          term: "Rate of exchange",
          ipa: "/reɪt ɒv ɪksˈtʃeɪndʒ/",
          meaningVi: "Tỷ giá hối đoái & Giảm giá sỉ 10% — Đại phó thương lượng tỷ giá (2 gulden = $1; 10 gulden = £1) và được giảm giá 10% khi mua 12–15 tạ (cwt) rau quả tươi.",
          contextEn: "If you take 12–15 cwt of vegetables and fruit, I can make a reduction of ten percent."
        },
        {
          id: 3,
          term: "Tainted",
          ipa: "/ˈteɪn.tɪd/",
          meaningVi: "Bị ôi thiu (thịt) / Musty (/ˈmʌs.ti/ — mốc meo) — Quản trị trưởng cân hàng trên bàn cân (scales), kiểm tra lớp vỏ nấm phô mai và buộc đổi ngay lô thịt bị ôi trước khi báo Đại phó ký.",
          contextEn: "This cheese looks musty, and the meat is tainted. Once you substitute better meat, the Chief Mate will sign."
        },
        {
          id: 4,
          term: "Disbursement account",
          ipa: "/dɪsˈbɜːs.mənt əˈkaʊnt/",
          meaningVi: "Bản quyết toán cảng phí — Thuyền trưởng/Đại phó hiếm khi trả tiền mặt (seldom pay in cash) mà ký hóa đơn để Đại lý kiểm tra giá, thanh toán rồi thu lại từ hãng tàu.",
          contextEn: "The agent settles the account on behalf of the ship and includes it in the disbursement account."
        },
        {
          id: 5,
          term: "Bonded goods",
          ipa: "/ˈbɒn.dɪd ɡʊdz/",
          meaningVi: "Hàng miễn thuế lưu kho ngoại quan — gồm rượu vang, rượu mạnh, thuốc lá, trà, cà phê... được miễn thuế nhập khẩu khi cấp cho thuyền viên vì được coi như hàng tái xuất (re-exported).",
          contextEn: "No duty is imposed on bonded goods delivered to a ship for crew use because they are re-exported."
        },
        {
          id: 6,
          term: "Stores Authority form",
          ipa: "/stɔːz ɔːˈθɒr.ə.ti fɔːm/",
          meaningVi: "Phiếu cấp phép nhận hàng ngoại quan — ký trước sự chứng kiến của nhân viên Hải quan & Thuế tiêu thụ đặc biệt (Excise officers), kèm Victualling Bill để đưa hàng lên tàu.",
          contextEn: "The Stores Authority form is signed before customs and excise officers, and a victualling bill brings them aboard."
        }
      ],
      documentCard: {
        docType: "SHIPCHANDLER COMMERCIAL INVOICE & BONDED VOUCHER",
        docCode: "INV NO. SC-208 • MESSRS. HUTCHISON & CO.",
        stampText: "INSPECTED & SUBSTITUTED",
        titleEn: "Shipchandler Provision Invoice & Bonded Stores Authority",
        titleVi: "Hóa đơn Cung ứng Thực phẩm Tàu biển & Phiếu Hàng Ngoại quan Miễn thuế",
        introVi: "Hóa đơn thực tế lập cho tàu thông qua đại lý Messrs. Hutchison & Co., thể hiện đầy đủ chiết khấu 10%, hàng ngoại quan và biên bản kiểm thực phẩm.",
        fields: [
          {
            labelEn: "Requisition & Ship's Agent",
            labelVi: "Đơn đặt hàng & Đại lý thanh toán",
            valueEn: "Ordered per Chief Mate's List • Bill to: Messrs. Hutchison & Co. (Ship's Agents)",
            valueVi: "Đại phó lập danh sách trước khi tàu đến; đại lý kiểm tra giá thị trường và quyết toán thay tàu",
            term: "To settle the account",
            ipa: "/tuː ˈset.əl ði əˈkaʊnt/"
          },
          {
            labelEn: "Fresh Meat, Fish & Produce",
            labelVi: "Thịt tươi, Cá thu & Rau quả",
            valueEn: "3 cwt Fresh Meat (4s 5d/lb FOB) • 5 cwt Mackerel • 14 cwt Fruit & Veg (-10% Bulk Reduction)",
            valueVi: "Chờ nhận thịt tươi thay vì thịt muối; hưởng giảm giá 10% do mua từ 12–15 tạ rau củ và trái cây chín tươi",
            term: "Foodstuffs",
            ipa: "/ˈfuːd.stʌfs/"
          },
          {
            labelEn: "Bonded Warehouse Release",
            labelVi: "Hàng kho ngoại quan miễn thuế",
            valueEn: "100 Gallons (~400L) Ordinary Wine + 4 Blocks Cigarettes • Duty-Free (Re-exported)",
            valueVi: "Xuất kho ngoại quan miễn thuế nhập khẩu theo mẫu Stores Authority ký trước Hải quan và Victualling Bill",
            term: "Bonded goods",
            ipa: "/ˈbɒn.dɪd ɡʊdz/"
          },
          {
            labelEn: "Chief Steward's Scale & Quality Check",
            labelVi: "Kiểm tra cân nặng & Chất lượng",
            valueEn: "Butter: 110 lbs (49.9 kg) OK • Sausage: 80 lbs (36.3 kg) OK • Mould-crust Cheese verified",
            valueVi: "Quản trị trưởng trực tiếp cân kiểm tra ('Not a greenhorn!') và xác nhận loại phô mai vỏ nấm đặc sản",
            term: "Scales",
            ipa: "/skeɪlz/"
          },
          {
            labelEn: "Rejection & Substitution Remark",
            labelVi: "Ghi chú đổi hàng ôi thiu",
            valueEn: "1st meat lot rejected as TAINTED -> Substituted immediately with fresh prime beef prior to signature",
            valueVi: "Lô thịt đầu bị ôi (tainted) đã bị từ chối và buộc nhà cung ứng đổi thịt tươi đạt chuẩn trước khi Đại phó ký",
            term: "Tainted",
            ipa: "/ˈteɪn.tɪd/"
          },
          {
            labelEn: "Payment & Disbursement",
            labelVi: "Phương thức quyết toán",
            valueEn: "No Cash Paid Aboard -> Invoice signed by Master/Chief Mate -> Included in Disbursement Account",
            valueVi: "Không trả tiền mặt trên tàu; Đại lý thanh toán hóa đơn và đưa vào Bản quyết toán cảng phí gửi hãng tàu",
            term: "Disbursement account",
            ipa: "/dɪsˈbɜːs.mənt əˈkaʊnt/"
          }
        ],
        footerEn: "Weighed by Chief Steward • Approved & Signed by Chief Mate for Agent Settlement.",
        footerVi: "Quản trị trưởng đã cân kiểm định • Đại phó ký xác nhận chuyển Đại lý thanh toán."
      }
    }
  },

  q4Tips: {
    1: {
      id: 1,
      setId: 1,
      title: "Chiến thuật nghe Đề 1 — Buying Provisions (Mở đầu bài Cung ứng)",
      audioOrder: "Đoạn 1/8 trong exam-q4.mp3 (~00:00 – 00:42) • Mở đầu bài đọc Lesson 8 (Buying Provisions)",
      sectionOrder: "Phần 1 trong file exam-q4.mp3 (~00:00 – 00:42) — Khớp đoạn 1 bài đọc Buying Provisions",
      strategy: "Tập trung nghe các cụm tính từ/giới từ đi kèm 'provided with' và cụm động từ 'run out of'. Đọc kỹ từ đứng ngay TRƯỚC ô trống để không ghi thừa từ đã in sẵn trên đề!",
      listeningStrategy: "Tập trung nghe các cụm tính từ/giới từ đi kèm 'provided with' và cụm động từ 'run out of'. Đọc kỹ từ đứng ngay TRƯỚC ô trống để không ghi thừa từ đã in sẵn trên đề!",
      tip: "Bẫy lớn nhất ở Câu 2: chữ 'run' đã in sẵn trước chỗ trống ('when may run ___'), nên chỉ điền 'out of some stores' chứ tuyệt đối không viết lặp lại chữ 'run'!",
      summary: "Đoạn mở đầu tốc độ vừa phải; chú ý giới từ 'with', 'out of' và gạch nối tính từ ghép 'a long-term voyage'.",
      grammarTrap: "Chữ 'run' đã có sẵn trước ô trống số 4 -> chỉ điền 'out of some stores'; nhớ 'stores' ở số nhiều và 'long-term' có dấu gạch nối.",
      collocations: [
        "well provided with + N: được trang bị/cung cấp đầy đủ",
        "especially the case: đặc biệt đúng trong trường hợp",
        "run -> [out of some stores]: cạn kiệt một số đồ dự trữ (chữ 'run' đã in sẵn!)",
        "a long-term voyage: chuyến hành trình dài ngày"
      ],
      keyCollocations: [
        "well provided with",
        "to buy something",
        "especially the case",
        "out of some stores",
        "a long-term voyage"
      ],
      traps: [
        "Không viết thừa chữ 'run' ở ô 'when may run ___' -> đáp án chuẩn: 'out of some stores'.",
        "Nhớ âm cuối số nhiều /z/ trong 'some stores'.",
        "Tính từ ghép 'a long-term voyage' có mạo từ 'a' phía trước."
      ],
      grammarTraps: [
        "Không viết thừa chữ 'run' ở ô 'when may run ___' -> đáp án chuẩn: 'out of some stores'.",
        "Nhớ âm cuối số nhiều /z/ trong 'some stores'.",
        "Tính từ ghép 'a long-term voyage' có mạo từ 'a' phía trước."
      ]
    },

    2: {
      id: 2,
      setId: 2,
      title: "Chiến thuật nghe Đề 2 — Shipchandlers & Chuyển đoạn sang Claims",
      audioOrder: "Đoạn 2/8 trong exam-q4.mp3 (~00:43 – 01:30) • Nối từ đoạn 2 Lesson 8 sang đoạn mở đầu bài Claims",
      sectionOrder: "Phần 2 trong file exam-q4.mp3 (~00:43 – 01:30) — Chuyển tiếp giữa Shipchandlers và Claims",
      strategy: "Đề 2 ghép 2 chủ đề liên tiếp: Câu 1–2 nói về nhà cung ứng (shipchandlers), ngay Câu 3 băng chuyển sang giải quyết khiếu nại (Claims are settled...). Hãy chuẩn bị tâm lý đổi mạch từ vựng!",
      listeningStrategy: "Đề 2 ghép 2 chủ đề liên tiếp: Câu 1–2 nói về nhà cung ứng (shipchandlers), ngay Câu 3 băng chuyển sang giải quyết khiếu nại (Claims are settled...). Hãy chuẩn bị tâm lý đổi mạch từ vựng!",
      tip: "Nhìn chữ 'or direct from sellers' ở Câu 1 để bắt cặp cấu trúc tương quan 'either ... or' -> điền 'either through shipchandlers' (viết liền 1 từ, số nhiều!).",
      summary: "Chú ý cặp cấu trúc 'either ... or' xuất hiện ở cả Câu 1 lẫn Câu 2, và toàn bộ danh từ đếm được đều ở dạng số nhiều (-s).",
      grammarTrap: "'shipchandlers' viết liền một từ có '-s'; 'owners or employees', 'kinds of foodstuffs', 'different ways' đều có '-s' số nhiều.",
      collocations: [
        "either through shipchandlers (or direct...): thông qua nhà cung ứng tàu biển",
        "owners or employees: chủ sở hữu hoặc nhân viên",
        "different kinds of foodstuffs: các loại lương thực thực phẩm khác nhau",
        "agree on an amicable settlement: đồng ý giải quyết hòa giải thiện chí"
      ],
      keyCollocations: [
        "either through shipchandlers",
        "owners or employees",
        "different kinds of foodstuffs",
        "in different ways",
        "the parties agree"
      ],
      traps: [
        "'shipchandlers' viết liền và có 's' ở cuối.",
        "'foodstuffs' có 's' ở cuối (khác với 'food' không đếm được).",
        "Câu 3: 'the parties' (số nhiều) nên động từ 'agree' nguyên mẫu không chia '-s'."
      ],
      grammarTraps: [
        "'shipchandlers' viết liền và có 's' ở cuối.",
        "'foodstuffs' có 's' ở cuối (khác với 'food' không đếm được).",
        "Câu 3: 'the parties' (số nhiều) nên động từ 'agree' nguyên mẫu không chia '-s'."
      ]
    },

    3: {
      id: 3,
      setId: 3,
      title: "Chiến thuật nghe Đề 3 — Amicable Settlement & Arbitration (Trọng tài)",
      audioOrder: "Đoạn 3/8 trong exam-q4.mp3 (~01:31 – 02:18) • Đoạn Trọng tài thương mại (Claims & Arbitration)",
      sectionOrder: "Phần 3 trong file exam-q4.mp3 (~01:31 – 02:18) — Chủ đề Hòa giải & Trọng tài hàng hải",
      strategy: "Quan sát dấu phẩy và động từ trong câu để xác định ranh giới chủ ngữ! Ở Câu 1, phía sau ô trống thứ 2 là động từ 'come to a mutual understanding' chưa có chủ ngữ -> chủ ngữ 'the parties' nằm ngay trong ô trống!",
      listeningStrategy: "Quan sát dấu phẩy và động từ trong câu để xác định ranh giới chủ ngữ! Ở Câu 1, phía sau ô trống thứ 2 là động từ 'come to a mutual understanding' chưa có chủ ngữ -> chủ ngữ 'the parties' nằm ngay trong ô trống!",
      tip: "Ô trống 2 Câu 1 chứa cả dấu phẩy ngắt cụm trạng ngữ và chủ ngữ câu: 'contact, the parties'. Ở Câu 3, sau giới từ 'method of' bắt buộc dùng V-ing: 'settling commercial disputes'.",
      summary: "Nắm chắc bộ 3 thuật ngữ pháp lý NTU: amicable settlement (hòa giải), award of an arbitrator (phán quyết trọng tài), resort to law (kiện ra tòa).",
      grammarTrap: "Động từ 'settling' có 2 chữ 't' nhưng chỉ 1 chữ 'l' trước '-ing' (settle -> settling); 'letters' và 'disputes' ở số nhiều.",
      collocations: [
        "exchange of letters: trao đổi thư từ công văn",
        "by personal [contact, the parties] come to...: liên hệ trực tiếp, các bên đạt được...",
        "decision or 'award' as it [is mostly called]: phán quyết trọng tài như cách người ta thường gọi",
        "method of [settling commercial disputes]: phương pháp giải quyết tranh chấp thương mại"
      ],
      keyCollocations: [
        "exchange of letters",
        "contact, the parties",
        "the parties cannot agree",
        "is mostly called",
        "settling commercial disputes"
      ],
      traps: [
        "Đừng quên ', the parties' sau chữ 'contact' ở Câu 1 vì mệnh đề chính cần chủ ngữ cho động từ 'come'.",
        "'cannot' viết liền 1 từ trong 'the parties cannot agree'.",
        "Bị động hiện tại đơn 'is mostly called' (có -ed ở called)."
      ],
      grammarTraps: [
        "Đừng quên ', the parties' sau chữ 'contact' ở Câu 1 vì mệnh đề chính cần chủ ngữ cho động từ 'come'.",
        "'cannot' viết liền 1 từ trong 'the parties cannot agree'.",
        "Bị động hiện tại đơn 'is mostly called' (có -ed ở called)."
      ]
    },

    4: {
      id: 4,
      setId: 4,
      title: "Chiến thuật nghe Đề 4 — Khởi kiện Tòa án & Vai trò Máy trưởng (Chief Engineer)",
      audioOrder: "Đoạn 4/8 trong exam-q4.mp3 (~02:19 – 03:10) • Kết thúc đoạn Claims & mở đầu đoạn Bunker Fuel",
      sectionOrder: "Phần 4 trong file exam-q4.mp3 (~02:19 – 03:10) — Chuyển từ Court Decision sang Chief Engineer",
      strategy: "Tương tự Đề 2, Đề 4 là điểm giao thoa giữa kết đoạn Khiếu nại (go to law / court decision) ở Câu 1 và mở đoạn Mua nhiên liệu của Máy trưởng (Chief Engineer) ở Câu 2–3.",
      listeningStrategy: "Tương tự Đề 2, Đề 4 là điểm giao thoa giữa kết đoạn Khiếu nại (go to law / court decision) ở Câu 1 và mở đoạn Mua nhiên liệu của Máy trưởng (Chief Engineer) ở Câu 2–3.",
      tip: "Cẩn thận Câu 2 có 2 thành ngữ nối liền: 'making up [one's mind as] to what firms to [place orders with],' — rất dễ bỏ sót chữ 'as' hoặc giới từ 'with' ở cuối!",
      summary: "Kiểm tra chia động từ ngôi thứ 3 số ít 'puts an end' (theo chủ ngữ 'the court decision') và sở hữu cách 'one's mind'.",
      grammarTrap: "'the court decision that puts an end' -> 'puts' bắt buộc có '-s'; 'place orders with' -> 'orders' số nhiều kèm giới từ 'with'.",
      collocations: [
        "go to law / court decision puts an end to: khởi kiện / phán quyết tòa chấm dứt tranh chấp",
        "making up [one's mind as] to...: đưa ra quyết định về việc...",
        "what firms to [place orders with]: đặt hàng với những công ty nào",
        "bunker fuel and [other technical supplies]: nhiên liệu và các vật tư kỹ thuật khác"
      ],
      keyCollocations: [
        "the parties do not see",
        "puts an end",
        "one's mind as",
        "place orders with",
        "other technical supplies"
      ],
      traps: [
        "Nhớ dấu sở hữu cách trong 'one's mind as' (ghép với chữ 'to' in sẵn thành 'as to').",
        "Đừng quên giới từ 'with' cuối cụm 'place orders with' (place orders with firms).",
        "'puts an end' chia ngôi thứ 3 số ít theo 'the court decision'."
      ],
      grammarTraps: [
        "Nhớ dấu sở hữu cách trong 'one's mind as' (ghép với chữ 'to' in sẵn thành 'as to').",
        "Đừng quên giới từ 'with' cuối cụm 'place orders with' (place orders with firms).",
        "'puts an end' chia ngôi thứ 3 số ít theo 'the court decision'."
      ]
    },

    5: {
      id: 5,
      setId: 5,
      title: "Chiến thuật nghe Đề 5 — Tiêu chuẩn Nhiên liệu & Duyệt Mẫu (Bunker Samples)",
      audioOrder: "Đoạn 5/8 trong exam-q4.mp3 (~03:11 – 04:00) • Đoạn Máy trưởng kiểm định đặc tính nhiên liệu",
      sectionOrder: "Phần 5 trong file exam-q4.mp3 (~03:11 – 04:00) — Yêu cầu kỹ thuật dầu đốt & duyệt mẫu phân tích",
      strategy: "Lắng nghe kỹ âm /z/ và /ɪz/ ở các từ dài nhiều âm tiết ('preliminary talks', 'characteristics', 'possesses') và nhìn chữ 'than' ở Câu 3 để nhận ra cấp so sánh hơn 'greater'.",
      listeningStrategy: "Lắng nghe kỹ âm /z/ và /ɪz/ ở các từ dài nhiều âm tiết ('preliminary talks', 'characteristics', 'possesses') và nhìn chữ 'than' ở Câu 3 để nhận ra cấp so sánh hơn 'greater'.",
      tip: "Từ dễ sai chính tả nhất toàn bộ 8 đề Q4 là 'possesses' (p-o-s-s-e-s-s-e-s: hai lần chữ 'ss'!). Hãy gõ chậm và đếm đủ chữ 's'.",
      summary: "Cả 3 danh từ cuối các cụm 'talks', 'supplies', 'characteristics' trong Đề 5 đều ở dạng số nhiều!",
      grammarTrap: "So sánh Đề 5 Câu 3 với Đề 6 Câu 1: ở Đề 5 chữ 'usually' NẰM TRONG ô trống ('usually possesses greater'), còn chữ 'professional' đã in sẵn ngoài ô trống!",
      collocations: [
        "stipulate [during preliminary talks]: quy định rõ trong các cuộc đàm phán sơ bộ",
        "other technical supplies: các vật tư kỹ thuật khác",
        "other fuel characteristics: các đặc tính nhiên liệu khác",
        "[usually possesses greater] professional experience than...: thường có kinh nghiệm chuyên môn cao hơn"
      ],
      keyCollocations: [
        "during preliminary talks",
        "other technical supplies",
        "other fuel characteristics",
        "usually possesses greater"
      ],
      traps: [
        "Chính tả 'possesses' gồm 9 chữ cái (p-o-s-s-e-s-s-e-s).",
        "Chính tả 'preliminary' (p-r-e-l-i-m-i-n-a-r-y) và 'characteristics' (có -s cuối).",
        "Có chữ 'than' phía sau nên bắt buộc dùng so sánh hơn 'greater' (không phải 'great')."
      ],
      grammarTraps: [
        "Chính tả 'possesses' gồm 9 chữ cái (p-o-s-s-e-s-s-e-s).",
        "Chính tả 'preliminary' (p-r-e-l-i-m-i-n-a-r-y) và 'characteristics' (có -s cuối).",
        "Có chữ 'than' phía sau nên bắt buộc dùng so sánh hơn 'greater' (không phải 'great')."
      ]
    },

    6: {
      id: 6,
      setId: 6,
      title: "Chiến thuật nghe Đề 6 — Phân tích Nước ngọt & Đặt mua Nhiên liệu",
      audioOrder: "Đoạn 6/8 trong exam-q4.mp3 (~04:01 – 04:52) • Phân công Máy 3/Máy 4 thử nước ngọt & đặt dầu",
      sectionOrder: "Phần 6 trong file exam-q4.mp3 (~04:01 – 04:52) — Fresh Water Analysis & Ordering Bunker",
      strategy: "Đề 6 có 4 câu (nhiều hơn các đề khác 1 câu), trong đó Câu 1 lặp lại câu cuối của Đề 5 nhưng dịch chuyển vị trí đục lỗ! Hãy nhìn kỹ từ in sẵn trước/sau ô trống.",
      listeningStrategy: "Đề 6 có 4 câu (nhiều hơn các đề khác 1 câu), trong đó Câu 1 lặp lại câu cuối của Đề 5 nhưng dịch chuyển vị trí đục lỗ! Hãy nhìn kỹ từ in sẵn trước/sau ô trống.",
      tip: "Ở Câu 2 ('detail one of his engineers ___ of fresh water'), danh từ số nhiều của 'analysis' là 'analyses' (kết thúc bằng '-ses', phát âm /əˈnæl.ə.siːz/)!",
      summary: "Chú ý ranh giới Câu 1 ('usually' đã in sẵn -> bắt đầu bằng 'possesses greater professional') và cấu trúc 'detail sb to do sth' (cử ai làm gì).",
      grammarTrap: "Số nhiều bất quy tắc: 1 analysis -> nhiều analyses ('to make analyses' viết với '-ses', giống 'and analyses' ở Câu 1!).",
      collocations: [
        "usually [possesses greater professional] experience: thường có kinh nghiệm chuyên môn cao hơn",
        "approve [or disapprove samples] and analyses: phê duyệt hoặc từ chối mẫu",
        "detail an engineer [to make analyses] of fresh water: cử sĩ quan máy phân tích nước ngọt",
        "arranges [with the suppliers] the time and procedure: thu xếp với nhà cung cấp"
      ],
      keyCollocations: [
        "possesses greater professional",
        "or disapprove samples",
        "to make analyses",
        "coal or other supplies",
        "with the suppliers"
      ],
      traps: [
        "Câu 1 Đề 6 đã in sẵn 'usually' nên KHÔNG gõ lại 'usually' (điền: 'possesses greater professional').",
        "Viết số nhiều 'analyses' (-ses), tuyệt đối không viết số ít 'analysis'.",
        "Câu 4 cần có mạo từ xác định 'the' và '-s': 'with the suppliers'."
      ],
      grammarTraps: [
        "Câu 1 Đề 6 đã in sẵn 'usually' nên KHÔNG gõ lại 'usually' (điền: 'possesses greater professional').",
        "Viết số nhiều 'analyses' (-ses), tuyệt đối không viết số ít 'analysis'.",
        "Câu 4 cần có mạo từ xác định 'the' và '-s': 'with the suppliers'."
      ]
    },

    7: {
      id: 7,
      setId: 7,
      title: "Chiến thuật nghe Đề 7 — Đo Két Nhiên liệu trước & sau khi Nhận dầu",
      audioOrder: "Đoạn 7/8 trong exam-q4.mp3 (~04:53 – 05:40) • Đo két nhiên liệu (Bunker Tank Measurements)",
      sectionOrder: "Phần 7 trong file exam-q4.mp3 (~04:53 – 05:40) — Kết thúc chuỗi bài Chief Engineer & Bunker",
      strategy: "Cực kỳ chú ý giới từ đứng SAU ô trống ở Câu 2 ('should be ___ of by both parties') và phân biệt cặp từ dễ nhầm 'aboard' (lên tàu) với 'abroad' (nước ngoài) ở Câu 3!",
      listeningStrategy: "Cực kỳ chú ý giới từ đứng SAU ô trống ở Câu 2 ('should be ___ of by both parties') và phân biệt cặp từ dễ nhầm 'aboard' (lên tàu) với 'abroad' (nước ngoài) ở Câu 3!",
      tip: "Trong Câu 2: chữ 'of' ĐÃ ĐƯỢC IN SẴN ngay sau ô trống ('___ of by both parties', do cụm 'approved of'), nên bạn chỉ điền 'agreed upon and approved' (không viết thêm 'of')!",
      summary: "Kiểm tra kỹ 3 điểm: 'makes arrangements with' (có -s ở cả makes và arrangements), không lặp chữ 'of' sau 'approved', và viết đúng 'aboard' (a-b-o-a-r-d).",
      grammarTrap: "Nhầm 'aboard' (lên tàu) thành 'abroad' (ở nước ngoài) là lỗi mất điểm kinh điển ở Câu 3 ('is delivered aboard the ship')!",
      collocations: [
        "[makes arrangements with] the suppliers: thu xếp với nhà cung cấp",
        "taken in [the presence of suppliers]: đo trước sự chứng kiến của nhà cung cấp",
        "should be [agreed upon and approved] of by both parties: được hai bên thống nhất phê duyệt",
        "right quantity of bunker [is delivered aboard] the ship: giao đúng lượng dầu lên tàu"
      ],
      keyCollocations: [
        "makes arrangements with",
        "the presence of suppliers",
        "agreed upon and approved",
        "one of his engineers",
        "is delivered aboard"
      ],
      traps: [
        "Chữ 'of' đã có sẵn sau ô trống Câu 2 -> chỉ gõ 'agreed upon and approved'.",
        "Gõ chính xác 'aboard' (lên tàu = b-o-a-r-d), KHÔNG gõ 'abroad'.",
        "Ở Câu 2 'in the presence of suppliers' KHÔNG có chữ 'the' trước 'suppliers'."
      ],
      grammarTraps: [
        "Chữ 'of' đã có sẵn sau ô trống Câu 2 -> chỉ gõ 'agreed upon and approved'.",
        "Gõ chính xác 'aboard' (lên tàu = b-o-a-r-d), KHÔNG gõ 'abroad'.",
        "Ở Câu 2 'in the presence of suppliers' KHÔNG có chữ 'the' trước 'suppliers'."
      ]
    },

    8: {
      id: 8,
      setId: 8,
      title: "Chiến thuật nghe Đề 8 — Thủ tục Hải quan (Customs Formalities — Lesson 3)",
      audioOrder: "Đoạn 8/8 cuối file exam-q4.mp3 (~05:41 – hết băng) • Trích nguyên văn từ bài đọc Lesson 3",
      sectionOrder: "Phần 8 (Cuối băng) trong exam-q4.mp3 (~05:41 – hết) — Trích từ bài Examining the Ship by the Customs",
      strategy: "Đoạn cuối cùng trong băng trích trực tiếp từ bài đọc Lesson 3 (Examining the Ship by the Customs). Chú ý 2 cấu trúc bị động liên tiếp ở Câu 3 ('allowed to be shipped' và 'must be entered outwards').",
      listeningStrategy: "Đoạn cuối cùng trong băng trích trực tiếp từ bài đọc Lesson 3 (Examining the Ship by the Customs). Chú ý 2 cấu trúc bị động liên tiếp ở Câu 3 ('allowed to be shipped' và 'must be entered outwards').",
      tip: "Ở Câu 2: 'each' luôn đi với danh từ SỐ ÍT + động từ chia NGÔI THỨ 3 SỐ ÍT -> 'each [country imposes] import duties on [certain goods]'.",
      summary: "Kiểm tra giới từ 'with' đã in sẵn ở Câu 1 ('connected' đi với 'with'), chia '-s' ở 'country imposes', và gấp đôi phụ âm 'p' trong 'to be shipped'.",
      grammarTrap: "'shipped' gấp đôi chữ 'p' (s-h-i-p-p-e-d); 'each country imposes' động từ 'imposes' bắt buộc có '-s'.",
      collocations: [
        "fulfils all [the formalities connected] with clearing in/out: hoàn tất mọi thủ tục liên quan",
        "each [country imposes] import duties on [certain goods]: mỗi nước đánh thuế nhập khẩu lên một số hàng hóa",
        "allowed [to be shipped]: được phép xếp xuống tàu (bị động với to-V)",
        "the vessel [must be entered] outwards: tàu phải được đăng ký xuất cảnh (tàu đi)"
      ],
      keyCollocations: [
        "the formalities connected",
        "country imposes",
        "certain goods",
        "to be shipped",
        "must be entered"
      ],
      traps: [
        "Chữ 'with' đã in sẵn ở Câu 1 -> chỉ điền 'the formalities connected'.",
        "Sau 'each' là danh từ số ít 'country' + động từ 'imposes' (có -s).",
        "Gấp đôi chữ 'p' trong bị động 'to be shipped' và có '-ed' trong 'must be entered'."
      ],
      grammarTraps: [
        "Chữ 'with' đã in sẵn ở Câu 1 -> chỉ điền 'the formalities connected'.",
        "Sau 'each' là danh từ số ít 'country' + động từ 'imposes' (có -s).",
        "Gấp đôi chữ 'p' trong bị động 'to be shipped' và có '-ed' trong 'must be entered'."
      ]
    }
  }
};
