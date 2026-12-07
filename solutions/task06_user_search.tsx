/**
 * [풀이] 과제 06. 사용자 검색 (debounce) ★★★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - 입력칸 글자(text) 와 실제로 검색할 글자(query = useDebounce(text.trim(), 300)) 를 나눔
 *  - 검색은 query 가 바뀔 때만 effect 로. 빈 칸이면 요청하지 않음
 *  - 상태는 유니온 하나: idle(아무것도 안 보임) · loading · done(결과 배열)
 *  - 늦게 온 옛날 응답은 ignore 플래그로 버림 (basic_useEffect 예제 5)
 *
 * [함정]
 *  - 빈 칸으로 돌아왔을 때 이전 결과를 그대로 두면 "결과가 남아 있는" 화면 → 화면에서 query 가 비었으면 그리지 않기
 *    (effect 안에서 setState({ status: "idle" }) 로 되돌리는 대신, 렌더 중에 query 로 판단)
 *  - 타이머 정리를 안 하면 debounce 가 안 됨 (글자마다 요청)
 *  - 결과를 보여 줄 때 key 는 사용자 id
 */
import { useEffect, useState } from "react";
import { api, type User } from "../03_app/fake_api";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 6, title: "[풀이] 사용자 검색 ★★★", summary: "useDebounce 로 입력이 멈춘 뒤에만 요청. 늦게 온 응답은 ignore." };

export function useDebounce<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return debounced;
}

type SearchState = { status: "loading"; query: string } | { status: "done"; query: string; users: User[] };

export function UserSearch() {
    const [text, setText] = useState("");
    const query = useDebounce(text.trim(), 300);
    const [state, setState] = useState<SearchState | null>(null);

    useEffect(() => {
        if (!query) return;
        let ignore = false;
        // 요청 시작은 effect 안에서 바로 setState 하지 않고, 응답 전까지는 아래 렌더에서 "loading" 으로 판단
        api.searchUsers(query).then(users => {
            if (!ignore) setState({ status: "done", query, users });
        });
        return () => {
            ignore = true;
        };
    }, [query]);

    // 지금 query 에 대한 결과가 아직 없으면 = 검색 중
    const view: SearchState | null = !query ? null : state && state.query === query ? state : { status: "loading", query };

    return (
        <div>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="이름 검색" />
            {view?.status === "loading" && <p>⏳ 검색 중</p>}
            {view?.status === "done" &&
                (view.users.length === 0 ? (
                    <p>결과 없음</p>
                ) : (
                    <ul>
                        {view.users.map(u => (
                            <li key={u.id}>
                                {u.name} · {u.city}
                            </li>
                        ))}
                    </ul>
                ))}
        </div>
    );
}

export default function Task() {
    return <UserSearch />;
}
