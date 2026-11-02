// Illustrative content only; replace with verified information before launch.
export const trustMetrics = [
  { value: 12, suffix: "+", label: "계획 검토 항목" },
  { value: 4, suffix: "단계", label: "준비 과정 예시" },
  { value: 5, suffix: "가지", label: "개원 계획 영역" },
  { value: 1, suffix: ":1", animate: false, label: "상담 방식 예시" },
] as const;

export const consultantProfile = {
  name: "서지안",
  role: "개원 계획 컨설턴트",
  career: ["개원 준비 항목 정리", "입지와 공간 검토", "운영 계획 수립 지원", "단계별 실행 일정 설계"],
  tags: ["개원 계획", "공간 검토", "운영 준비"],
  philosophy: "좋은 계획은 지금의 질문을 차분히 살피는 것에서 시작합니다. 각자의 상황에 맞는 선택을 함께 정리합니다.",
} as const;
