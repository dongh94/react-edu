/**
 * [풀이] 과제 07. 서버 할 일 목록 (TanStack Query) ★★★★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - 목록은 useQuery(["todos"]) 하나. 서버 데이터를 useState 에 또 복사하지 않기
 *  - 추가 · 체크는 useMutation. 성공하면 invalidateQueries(["todos"]) → 목록을 다시 불러옴
 *  - 입력칸 비우기는 "성공했을 때" (mutate 의 onSuccess) → 실패하면 쓴 글자가 남음
 *  - 완료 개수는 data 로 계산
 *
 * [함정]
 *  - invalidate 를 빼먹으면 서버엔 저장됐는데 화면은 옛날 목록 (app_tanstack_query 예제 4)
 *  - isPending(처음 데이터 없음) 일 때 data 는 undefined → 먼저 if 로 걸러야 data.map 을 쓸 수 있음
 *  - useQueryClient() 는 QueryClientProvider 안에서만 → 테스트도 Provider 로 감싸서 그림
 */
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { api } from "../03_app/fake_api";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 7, title: "[풀이] 서버 할 일 목록 ★★★★", summary: "useQuery 로 목록, useMutation + invalidate 로 추가 · 체크." };

export function TodoBoard() {
    const queryClient = useQueryClient();
    const [text, setText] = useState("");
    const { data, isPending, error } = useQuery({ queryKey: ["todos"], queryFn: api.getTodos });

    const refresh = () => queryClient.invalidateQueries({ queryKey: ["todos"] });
    const add = useMutation({ mutationFn: api.addTodo, onSuccess: refresh });
    const toggle = useMutation({ mutationFn: api.toggleTodo, onSuccess: refresh });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;
        add.mutate(trimmed, { onSuccess: () => setText("") });
    };

    if (isPending) return <p>⏳ 불러오는 중</p>;
    if (error) return <p>⚠️ 불러오기 실패</p>;

    const doneCount = data.filter(t => t.done).length;
    return (
        <div>
            <form onSubmit={submit}>
                <input value={text} onChange={e => setText(e.target.value)} placeholder="새 할 일" />
                <button disabled={add.isPending}>{add.isPending ? "추가 중…" : "추가"}</button>
            </form>
            <ul>
                {data.map(t => (
                    <li key={t.id}>
                        <label>
                            <input type="checkbox" checked={t.done} onChange={() => toggle.mutate(t.id)} />
                            {t.text}
                        </label>
                    </li>
                ))}
            </ul>
            <p>
                완료 {doneCount} / 전체 {data.length}
            </p>
        </div>
    );
}

const queryClient = new QueryClient();
export default function Task() {
    return (
        <QueryClientProvider client={queryClient}>
            <TodoBoard />
        </QueryClientProvider>
    );
}
