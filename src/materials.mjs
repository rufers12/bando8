export function materialDetails(item, extras) {
  const extra = extras[item.id];
  if (!extra || extra.sourceSpec === item.spec) return extra;
  return {
    status: '재확인 필요',
    note: '시트의 모델 또는 구성이 바뀌었습니다. 기존 제품 정보와 판매 링크를 재확인해야 합니다.',
    links: [],
  };
}
