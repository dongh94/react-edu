/**
 * [풀이] 과제 01. 프로필 목록 ★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - state 는 "온라인만 보기" 체크 여부 하나뿐. 보여 줄 목록 · 개수는 렌더 중에 계산 (state 로 또 두지 않기)
 *  - 목록이 비었는지는 "걸러진 목록" 기준 → 온라인만 보기를 켰는데 아무도 없을 때도 "아무도 없음"
 *  - key 는 id (index 아님)
 *
 * [함정]
 *  - shown 을 useState 로 따로 두고 effect 로 맞추기 → 한 박자 늦고 코드만 길어짐 (hooks_effect_deps 예제 1)
 *  - {list.length && …} → 0 이 화면에 찍힘. 조건은 비교식으로 (basic_conditional)
 */
import { useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 1, title: "[풀이] 프로필 목록 ★", summary: "state 는 체크 여부 하나. 목록과 개수는 렌더 중에 계산." };

export type Person = { id: number; name: string; role: string; online: boolean };

export function ProfileList({ people }: { people: Person[] }) {
    const [onlineOnly, setOnlineOnly] = useState(false);
    const shown = onlineOnly ? people.filter(p => p.online) : people;
    return (
        <div>
            <label>
                <input type="checkbox" checked={onlineOnly} onChange={e => setOnlineOnly(e.target.checked)} /> 온라인만 보기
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
