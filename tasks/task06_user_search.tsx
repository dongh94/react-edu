/**
 * 과제 06. 사용자 검색 (debounce) ★★★
 * ------------------------------------------------------------
 * 쓰는 것 : 커스텀 훅(제네릭) · useEffect 정리 함수 · 늦게 온 응답 무시     (복습: 01_basic 9 예제 5 · 02_hooks 3 예제 5)
 * 만들 것 : 이름을 치면, 치는 걸 멈추고 0.3 초 뒤에만 서버에 검색하는 입력칸
 *
 * [화면 규칙] ← tasks/tests/task06_user_search.test.tsx 가 확인하는 것
 *  1. export function useDebounce<T>(value: T, delay: number): T  ← 이 훅도 따로 테스트함
 *  2. 입력칸 placeholder="이름 검색". 앞뒤 공백은 빼고(trim), 300ms 동안 안 바뀌면 api.searchUsers(글자) 한 번
 *  3. 빈 칸이면 요청하지 않고 아무것도 안 보임 (지우면 이전 결과도 사라짐)
 *  4. 응답을 기다리는 동안 "⏳ 검색 중"
 *  5. 결과는 사람마다 <li> "민수 · 서울". 0 명이면 "결과 없음"
 *  6. 늦게 온 옛날 검색의 응답은 무시 ("민" 응답이 "지" 응답보다 늦게 와도 "지" 결과가 남아야 함)
 *
 * [확인]  npm run test:task -- task06
 *
 * [힌트]
 *  - const query = useDebounce(text.trim(), 300) → 검색은 query 를 의존성으로 하는 effect 에서
 *  - effect 안에서 let ignore = false; … return () => { ignore = true; }
 *  - "검색 중" 은 따로 state 를 두지 않아도 됨: "결과가 어떤 query 의 것인지" 같이 저장해 두고,
 *    지금 query 와 다르면 = 아직 검색 중
 */
import { useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 6, title: "사용자 검색 ★★★", summary: "useDebounce 커스텀 훅 + effect 로 검색. 멈춘 뒤에만 요청, 늦은 응답은 무시." };

export function useDebounce<T>(value: T, delay: number): T {
    // TODO: delay 동안 값이 안 바뀌면 그때 돌려주기 (지금은 바로 돌려줌)
    void delay;
    return value;
}

export function UserSearch() {
    const [text, setText] = useState("");
    // TODO: debounce · api.searchUsers (import { api } from "../03_app/fake_api") · 검색 중 · 결과 · 결과 없음
    return (
        <div>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="이름 검색" />
        </div>
    );
}

export default function Task() {
    return <UserSearch />;
}
