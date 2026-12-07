/**
 * 과제 01. 프로필 목록 ★
 * ------------------------------------------------------------
 * 쓰는 것 : props · 리스트와 key · 조건부 렌더링 · useState     (복습: 01_basic 2 · 5 · 6)
 * 만들 것 : 사람 목록을 보여 주고, "온라인만 보기" 체크박스로 걸러 보기
 *
 * [화면 규칙] ← tasks/tests/task01_profile_list.test.tsx 가 확인하는 것
 *  1. 사람마다 <li> 하나. 안에 이름은 <strong>, 역할, 상태("🟢 온라인" 또는 "⚪ 오프라인")
 *  2. <label> 이 붙은 체크박스 "온라인만 보기" → 켜면 online 인 사람만
 *  3. 지금 보이는 사람 수를 "총 N명" 으로 (공백 없이 N명)
 *  4. 보여 줄 사람이 0 명이면 목록(<ul>) 대신 "아무도 없음"
 *
 * [확인]  npm run test:task -- task01      (저장할 때마다: npm run test:task:watch -- task01)
 *         화면은 npm run dev → 왼쪽 tasks 에서 바로 보임
 *
 * [힌트] (막히면 하나씩)
 *  - state 는 체크 여부(boolean) 하나면 충분. 걸러진 목록은 렌더 중에 filter 로 계산
 *  - 체크박스: <label><input type="checkbox" checked={…} onChange={e => …(e.target.checked)} /> 온라인만 보기</label>
 */
import { useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 1, title: "프로필 목록 ★", summary: "props · 리스트 · 조건부 렌더링 · useState. '온라인만 보기' 체크박스 만들기." };

export type Person = { id: number; name: string; role: string; online: boolean };

export function ProfileList({ people }: { people: Person[] }) {
    // TODO: "온라인만 보기" 체크 state, 걸러진 목록, "총 N명", 빈 목록일 때 "아무도 없음"
    const [showOnlineOnly, setShowOnlineOnly] = useState(false)
    const shown = showOnlineOnly ? people.filter(p => p.online) : people;
    return (
        <div>
            <label>
                <input type="checkbox" checked={showOnlineOnly} onChange={(e) => setShowOnlineOnly(e.target.checked)} /> 온라인만 보기
            </label>
            <p>총 {shown.length}명</p>
            {shown.length === 0 ? (
                <p>아무도 없음</p>
            ) : (
                <ul>
                    {shown.map(p => (
                        <li key={p.id}>
                            <strong>{p.name}</strong> · {p.role} · {p.online ? "🟢 온라인" : "⚪ 오프라인"}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const people: Person[] = [
    { id: 1, name: "민수", role: "프론트엔드", online: true },
    { id: 2, name: "지영", role: "백엔드", online: false },
    { id: 3, name: "준호", role: "디자이너", online: true },
];

export default function Task() {
    return <ProfileList people={people} />;
}
