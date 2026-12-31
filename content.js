// 공개가 승인된 자료만 추가. 링크는 [표시명, https 주소], 이미지는 [경로, 대체 텍스트].
export const projects = [
  {
    name: "주합",
    type: "AI 기반 주류 페어링 서비스",
    images: [["img/juhap.webp", "주합 주종 페어링 인공지능 챗봇 기획서 표지"]],
    links: [
      ["프로토타입 보기", "https://juhap-nmuh.vercel.app/"],
      ["기획서 보기", "https://www.figma.com/deck/9uxt97CJKWjV2fNEXS4oaQ"],
    ],
  },
  {
    name: "MMCA",
    type: "국립현대미술관 영문 웹사이트 리뉴얼",
    images: [["img/mmca.webp", "MMCA 디지털 경험 리뉴얼 기획서 표지"]],
    links: [
      ["프로토타입 보기", "https://konmoori.github.io/mmca02/"],
      ["기획서 보기", "https://www.figma.com/deck/ZpcV6KILknzOZNoh1LiuoD"],
    ],
  },
  {
    name: "뚜벅",
    type: "위치 기반 미션형 도보 탐험 서비스",
    images: [["img/ttubeok.svg", "뚜벅 빨간 캐릭터"]],
    links: [
      [
        "프로토타입 보기",
        "https://www.figma.com/proto/SqXtfXtHVAFheILAU4UvDc/-%ED%9A%A8%EA%B2%BD%ED%8C%80-%EB%9A%9C%EB%B2%85-%EA%B6%8C%ED%95%9C-%EB%88%84%EA%B5%AC%EB%82%98?node-id=5-1030&p=f&viewport=551%2C429%2C0.09&t=wWMl9EqV25omBOzD-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=5%3A1030&show-proto-sidebar=1&page-id=5%3A228",
      ],
    ],
  },
];
// 실무 이미지 순서와 작품명. 블로그 헤더는 SNS 묶음 다음에 표시한다.
const digital = [
  "가을 스킨케어 위크",
  "뷰티 체험단 모집",
  "블로그 헤더 · 섬세한 상담",
  "여성 의료진 상담",
  "나를 돌보는 시간",
  "여성 건강 가이드",
  "초음파 케어",
  "나의 건강 체크",
  "나를 위한 케어",
  "탄력 케어 프로그램",
  "빛을 머금은 피부",
  "건강 관리 노트",
  "가벼운 바디 케어",
  "나에게 필요한 상담",
  "피부 본연의 컨디션",
  "레이저 제모 상담",
].map((title, i) => ({
  title,
  group: i === 2 ? "블로그 헤더" : "SNS",
  src: "img/practice/digital" + (i + 1) + ".png",
}));
const print = [
  "새학기 원생 모집 현수막",
  "헤어 이벤트 전단",
  "영어학원 전단",
  "동물병원 홍보물",
  "한국 방문 안내 리플릿",
  "바디 테라피 배너",
  "상품권",
].map((title, i) => ({
  title,
  group: "인쇄",
  src: "img/practice/print0" + (i + 1) + ".png",
}));

export const archive = [
  {
    name: "실무 디자인",
    digital: [...digital.filter((item) => item.group === "SNS"), digital[2]],
    print,
  },
  {
    name: "개인 디자인",
    images: Array.from({ length: 15 }, (_, i) => ({
      src: "img/study/" + (i + 1) + ".jpg",
      title: "그래픽·편집 디자인 연습 " + (i + 1),
    })),
  },
  {
    name: "영상 콘텐츠",
    films: [
      [
        "market",
        "광장시장",
        "광장시장 웹사이트 첫 화면을 위한 메인 비주얼 영상입니다.",
        "Sora AI · Premiere Pro",
      ],
      [
        "design",
        "디자인 영상",
        "국제컴퓨터아트학원에서 만든 디자인 작업을 영상으로 엮었습니다.",
      ],
      [
        "pool",
        "수박수영장",
        "광진구 육아종합지원센터 서울형키즈카페에서 어린이 놀이 프로그램을 위해 기획하고 제작했습니다.",
        "Google Vids · Suno",
      ],
    ],
  },
];
export const journey = [{ name: "초대장" }];
export const cabinItems = [
  {
    name: "자기소개",
    text: "사람들이 무엇을 먼저 보고, 어떤 순서로 읽는지 고민합니다.\n종이에서 화면까지, 매체에 어울리는 디자인을 만듭니다.",
  },
  { name: "자격증 및 면허" },
  {
    name: "도구와 AI",
    skills: [
      ["그래픽 디자인", "Illustrator · Photoshop", "상"],
      ["UI 디자인", "Figma", "중상"],
      ["영상 편집", "Premiere Pro · After Effects", "중"],
      ["웹 코딩", "VS Code · HTML · CSS · JavaScript", "중"],
    ],
    aiLevel: "중상",
    aiTools: [
      ["pen", "Claude", "문서 정리·코딩"],
      ["chat", "ChatGPT", "기획·웹 구현"],
      ["search", "Perplexity", "자료 조사"],
      ["image", "Midjourney", "이미지 생성"],
      ["layout", "Google Stitch", "UI 시안"],
      ["film", "Google Vids", "영상 편집"],
      ["sound", "Suno", "음악 생성"],
    ],
  },
  {
    name: "경력과 교육",
    records: [
      [
        [
          "2026.05 – 2026.09",
          "광진구육아종합지원센터",
          "게시판·SNS 홍보, 프로그램 기획과 진행, 안전 및 교재·교구 관리",
        ],
        [
          "2024.02 – 2025.07",
          "제이에이치컴퍼니",
          "디자인팀 · 스마트스토어 관리, 상세페이지·SNS 디자인, 인쇄물 편집",
        ],
        [
          "2018.09 – 2022.07",
          "보바컬쳐",
          "어린이 체험전 연극 및 프로그램 기획과 진행",
        ],
      ],
      [
        [
          "2025.12 – 2026.06",
          "이젠아카데미 DX교육센터 강남",
          "AI 활용 UI/UX 디자인·웹 기획·프론트엔드 부트캠프",
        ],
        [
          "2023.09 – 2024.01",
          "국제컴퓨터아트학원 천호점",
          "전자출판·편집 디자인과 영상 제작 과정 · Premiere Pro, After Effects",
        ],
        [
          "2023.02 – 2023.03",
          "이젠컴퓨터학원 송파점",
          "컴퓨터그래픽스운용기능사 대비 및 디자인 실무 · Illustrator, Photoshop, InDesign",
        ],
      ],
    ],
  },
  // 사진 아래 한 줄은 각 caption의 따옴표 안에서 수정하세요.
  {
    name: "성장 이야기",
    photos: [
      // 그림으로 남긴 순간
      { file: "memory_19.jpg", caption: "키미노....나마에와..jpg" },
      { file: "memory_16.jpg", caption: "그림 그리는 걸 원래 좋아해요.jpg" },
      // 로고가 되기까지
      { file: "memory_15.jpg", caption: "월요병 퇴치.jpg" },
      { file: "memory_17.jpg", caption: "눈오리? 난 눈오리를 빚어.jpg" },
      // 화면에서 종이로
      { file: "memory_14.jpg", caption: "나의 첫 일러스트 과제.ai" },
      {
        file: "memory_13.jpg",
        caption: "태극문양 어렵네 자격증 딸 수 있을까.ai",
      },
      // 함께 만든 기획
      {
        file: "memory_11.jpg",
        caption: "학원에 밥 먹으러 가는 사람. 엄마사랑해.jpg",
      },
      { file: "memory_12.jpg", caption: "학원에 밥 먹으러 가는 사람2.jpg" },
      // 손끝으로 만드는 재미
      { file: "memory_18.jpg", caption: "(팀플1)MMCA 로고 손그림.png" },
      { file: "memory_08.jpg", caption: "(팀플1)MMCA 인셋 싹쓸이.jpg" },
      // 학원에서 만난 사람들
      { file: "memory_07.jpg", caption: "(팀플1)나의 애착 MMCA.jpg" },
      { file: "memory_01.jpg", caption: "(팀플1)MMCA 사랑해.jpg" },
      // 작업 사이의 쉼표
      { file: "memory_05.jpg", caption: "취업박람회_주인공은 나.jpg" },
      { file: "memory_03.jpg", caption: "(팀플2)주합...불태웠다.jpg" },
      // 아이들을 만나는 현장
      { file: "memory_09.jpg", caption: "옆자리 세빈..보고시퍼.jpg" },
      { file: "memory_02.jpg", caption: "수박 수영장 끝.jpg" },
    ],
  },
];
