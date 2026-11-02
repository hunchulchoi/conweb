export type ProgramId = "diagnose" | "strategy" | "operations";
export type Program = {
  id: ProgramId;
  title: string;
  summary: string;
  audience: string;
  challenge: string;
  offerings: [string, string, string];
  deliverables: string[];
};

// Illustrative content for the demo, not claims about actual engagements.
export const programs: Program[] = [
  { id: "diagnose", title: "현황 진단", summary: "현재의 과제와 가능성을 함께 살펴봅니다.", audience: "우선순위를 정리하고 싶은 팀", challenge: "흩어진 현황과 과제를 정리하기 어려운 상황", offerings: ["현황 인터뷰", "자료 검토", "핵심 과제 정리"], deliverables: ["현황 정리", "핵심 과제 도출"] },
  { id: "strategy", title: "실행 전략", summary: "방향을 구체적인 선택과 계획으로 연결합니다.", audience: "다음 단계의 방향이 필요한 팀", challenge: "목표를 실행 가능한 계획으로 연결해야 하는 상황", offerings: ["목표 정리", "전략 대안 검토", "실행 순서 설계"], deliverables: ["전략 방향", "실행 로드맵"] },
  { id: "operations", title: "운영 개선", summary: "실행 과정과 일하는 방식을 점검합니다.", audience: "지속 가능한 운영을 고민하는 팀", challenge: "운영 과정과 역할을 다시 살펴야 하는 상황", offerings: ["운영 과정 점검", "개선 기회 도출", "점검 기준 설계"], deliverables: ["운영 개선안", "실행 점검 기준"] },
];
export const steps = [
  { title: "초기 상담", description: "현재의 고민과 목표를 듣습니다.", deliverable: "상담 내용 정리" },
  { title: "현황 진단", description: "맥락과 핵심 과제를 함께 정리합니다.", deliverable: "현황 진단 요약" },
  { title: "실행안 설계", description: "상황에 맞는 실행 방향을 구체화합니다.", deliverable: "실행 계획안" },
  { title: "실행 점검", description: "실행 과정을 살피고 다음 단계를 생각합니다.", deliverable: "점검 결과 요약" },
];
export const reviews = [
  { label: "디자인 예시 후기", situation: "우선순위를 정리하는 팀", summary: "복잡했던 과제를 차분히 정리하는 데 도움이 되었어요.", body: "여러 과제를 한눈에 살펴보고 어떤 순서로 접근할지 생각해 볼 수 있었어요.", quote: "복잡했던 과제를 차분히 정리하는 데 도움이 되었어요.", attribution: "데모 후기 01" },
  { label: "디자인 예시 후기", situation: "다음 방향을 고민하는 팀", summary: "우리에게 필요한 다음 단계를 구체적으로 생각해 볼 수 있었어요.", body: "막연했던 방향을 나누어 보고 실행 가능한 선택을 살펴보는 시간이었어요.", quote: "우리에게 필요한 다음 단계를 구체적으로 생각해 볼 수 있었어요.", attribution: "데모 후기 02" },
  { label: "디자인 예시 후기", situation: "운영 방식을 점검하는 팀", summary: "실행 과정까지 함께 살펴보는 접근이 인상적이었어요.", body: "일하는 과정을 돌아보고 앞으로 점검할 기준을 정리해 볼 수 있었어요.", quote: "실행 과정까지 함께 살펴보는 접근이 인상적이었어요.", attribution: "데모 후기 03" },
];
