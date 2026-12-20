// Record<K, V> : 키 타입 K → 값 타입 V 사전. C++의 std::map<K, V>를 타입으로만 선언한 것과 비슷하다.
// as const : 값을 "글자 그대로의 타입"으로 고정한다. C++의 constexpr 배열에 가깝다.
export const KIND = { paper: '논문', course: '수업', contest: '공모전', personal: '개인' } as const;
export const STATUS = { planned: '예정', active: '진행 중', done: '완료', archived: '보관' } as const;

export type Kind = keyof typeof KIND; // keyof typeof : 객체의 키들을 합쳐 'paper' | 'course' | ... 타입으로 만든다
export type Status = keyof typeof STATUS;
