export type ProgramId = "diagnose" | "strategy" | "operations";
export type Program = {
  id: ProgramId;
  title: string;
  summary: string;
  audience: string;
  challenge: string;
  offerings: [string, string, string];
  deliverables: string[];
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
};

// Illustrative content and imagery for the demo, not claims about actual engagements.
export const siteCopy = {
  hero: {
    eyebrow: "병·의원 개원 컨설팅",
    titleLines: ["개원의 시작부터,", "안정적인 운영까지."],
    descriptionLines: [
      "입지 검토부터 개원 준비와 운영 계획까지,",
      "복잡한 결정을 한 흐름으로 정리합니다.",
    ],
    primaryLabel: "상담 폼 체험하기",
    secondaryLabel: "개원 프로그램 살펴보기",
    demoLabel: "DEMO",
  },
  about: {
    eyebrow: "개원 준비의 동반자",
    titleLines: ["진료에 집중할 수 있도록,", "개원의 결정을 함께 정리합니다."],
    description:
      "개원을 준비할 때 필요한 선택을 살펴보고, 진료과와 운영 방향에 맞춰 실행 순서를 정리하는 컨설팅 예시입니다.",
    rows: [
      { title: "진료과에 맞는 입지", description: "후보 지역과 주변 환경을 진료과 관점에서 비교합니다." },
      { title: "빠짐없는 개원 준비", description: "공간, 장비, 인력 등 준비 항목과 우선순위를 정리합니다." },
      { title: "운영까지 이어지는 설계", description: "개원 이후의 업무 흐름과 운영 과제도 함께 살펴봅니다." },
    ],
    imageSrc: "/media/medical-planning.webp",
    imageAlt: "청진기와 노트북이 놓인 의료 계획 예시 이미지",
    imageCaption: "예시 이미지 · 의료 계획을 검토하는 장면",
  },
  programs: {
    eyebrow: "개원 컨설팅 프로그램",
    titleLines: ["필요한 단계부터", "차근히 살펴봅니다."],
    description: "개원 준비 단계와 현재 운영 상황에 따라 필요한 검토 항목을 선택할 수 있습니다.",
  },
  process: {
    eyebrow: "진행 과정",
    titleLines: ["상담부터 운영 점검까지", "결정의 흐름을 정리합니다."],
    description: "상황을 듣고 검토할 항목과 실행 방향을 함께 정리하는 과정 예시입니다.",
  },
  reviews: {
    eyebrow: "디자인 예시 후기",
    titleLines: ["복잡한 결정의 우선순위를", "정리하는 과정을 담았습니다."],
    description: "아래 후기는 페이지 구성을 위한 예시 문구이며 실제 고객의 경험이나 평가가 아닙니다.",
  },
  contact: {
    eyebrow: "개원 상담",
    title: "개원 상담",
    description: "개원 예정 지역과 진료과, 목표 시기와 궁금한 점을 적어 데모 입력 흐름을 확인해 보세요.",
    messagePlaceholder: "개원 예정 지역, 진료과, 목표 시기와 궁금한 점을 알려주세요.",
  },
  footer: {
    tagline: "개원의 준비와 운영 계획을 함께 정리하는 컨설팅 예시입니다.",
    demoLabel: "DEMO",
  },
  metadata: {
    title: "병·의원 개원 컨설팅 | DEMO",
    description: "입지 검토, 개원 준비, 운영 계획을 살펴보는 병·의원 개원 컨설팅 데모입니다.",
  },
} as const;

export const programs: Program[] = [
  {
    id: "diagnose",
    title: "신규 개원 컨설팅",
    summary: "개원 준비 항목과 실행 순서를 함께 정리합니다.",
    audience: "개원을 준비하는 원장",
    challenge: "처음부터 준비할 항목과 실행 순서를 정해야 하는 상황",
    offerings: ["개원 준비항목 점검", "공간·장비·인력 계획 정리", "개원 일정과 우선순위 설계"],
    deliverables: ["개원 준비 체크리스트", "단계별 실행 로드맵"],
    imageSrc: "/media/clinic-interior.webp",
    imageAlt: "병원 내부 공간 예시 이미지",
    imageCaption: "예시 이미지 · 진료 공간 구성 참고",
  },
  {
    id: "strategy",
    title: "입지·사업성 분석",
    summary: "후보 지역과 진료과에 맞는 입지 조건을 비교합니다.",
    audience: "후보지역과 입지를 비교하는 원장",
    challenge: "접근성·상권·진료과 적합성을 함께 비교해야 하는 상황",
    offerings: ["후보지역 비교", "주변환경·접근성 검토", "규모·운영조건 정리"],
    deliverables: ["입지 비교표", "검토항목 요약"],
    imageSrc: "/media/medical-planning.webp",
    imageAlt: "청진기와 노트북이 놓인 의료 계획 예시 이미지",
    imageCaption: "예시 이미지 · 입지와 사업성 검토 참고",
  },
  {
    id: "operations",
    title: "운영·리뉴얼",
    summary: "현재 운영 흐름을 살펴보고 개선 과제를 정리합니다.",
    audience: "운영체계를 재정비하는 원장",
    challenge: "진료 외 운영 업무·환자 경험·업무 동선을 정리해야 하는 상황",
    offerings: ["운영현황 점검", "인력·업무흐름 검토", "개선과제 우선순위 정리"],
    deliverables: ["운영 점검표", "개선 실행안"],
    imageSrc: "/media/medical-professional.webp",
    imageAlt: "의료 전문가의 모습을 담은 예시 이미지",
    imageCaption: "예시 이미지 · 의료 현장 운영 참고",
  },
];

export const steps = [
  { title: "초기 상담", description: "개원 배경과 현재 고민, 검토가 필요한 내용을 듣습니다.", deliverable: "상담 요약" },
  { title: "입지·사업성 검토", description: "후보 입지와 접근성, 진료과 적합성을 살펴봅니다.", deliverable: "후보 입지 비교표" },
  { title: "개원 실행계획", description: "준비 항목과 우선순위를 실행 흐름으로 정리합니다.", deliverable: "개원 준비 로드맵" },
  { title: "운영 점검", description: "업무 흐름과 개선이 필요한 운영 과제를 점검합니다.", deliverable: "운영 점검표" },
];

export const reviews = [
  {
    label: "디자인 예시 후기",
    specialty: "내과",
    region: "서울 · 마포구",
    preparation: "예시 · 8주",
    result: "예시 · 준비 항목과 실행 순서 정리",
    situation: "공간·장비·인력 준비가 한꺼번에 겹친 상황",
    summary: "여러 준비 과제를 우선순위에 따라 살펴보는 과정을 담았습니다.",
    body: "공간과 장비, 인력 계획을 한 번에 결정하기 어려운 상황을 가정한 예시입니다. 검토할 항목을 나누고, 먼저 확인할 일과 이후 결정할 일을 실행 순서로 정리했습니다. 실제 상담이나 수행 사례, 고객 평가를 바탕으로 한 내용이 아닙니다.",
    quote: "무엇부터 정리할지 순서를 잡으니 준비 과정이 한결 또렷해졌습니다.",
  },
  {
    label: "디자인 예시 후기",
    specialty: "피부과",
    region: "경기 · 성남시",
    preparation: "예시 · 6주",
    result: "예시 · 입지 비교 기준과 검토표 구성",
    situation: "서로 다른 후보 지역의 조건을 비교해야 하는 상황",
    summary: "후보 지역을 같은 기준으로 살펴보는 상담 구성을 담았습니다.",
    body: "접근성과 주변 환경, 진료과 적합성을 함께 검토해야 하는 상황을 가정한 예시입니다. 후보마다 비교 기준을 동일하게 두고, 추가 확인이 필요한 질문을 정리하는 흐름을 담았습니다. 실제 입지 분석이나 수행 결과를 뜻하지 않습니다.",
    quote: "비교할 기준을 먼저 맞추니 각 후보의 차이를 살펴보기 쉬웠습니다.",
  },
  {
    label: "디자인 예시 후기",
    specialty: "정형외과",
    region: "부산 · 해운대구",
    preparation: "예시 · 4주",
    result: "예시 · 운영 과제와 개선 순서 정리",
    situation: "업무 흐름과 운영 과제를 다시 살펴보는 상황",
    summary: "운영 과제를 정리하고 먼저 확인할 항목을 살펴보는 예시입니다.",
    body: "진료 외 업무 흐름과 운영 과제를 다시 살펴보는 상황을 가정했습니다. 현재 과제를 나눈 뒤 영향과 실행 난이도를 기준으로 우선 점검할 항목을 정리하는 상담 구성을 담았습니다. 실제 운영 개선이나 성과를 의미하지 않습니다.",
    quote: "과제를 하나씩 나누어 보니 먼저 점검할 부분이 보였습니다.",
  },
];
