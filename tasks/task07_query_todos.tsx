/**
 * 과제 07. 서버 할 일 목록 (TanStack Query) ★★★★
 * ------------------------------------------------------------
 * 쓰는 것 : useQuery · useMutation · invalidateQueries · 폼     (복습: 03_app 2)
 * 만들 것 : 가짜 서버(03_app/fake_api)의 할 일을 불러오고, 추가 · 체크하는 화면
 *
 * [화면 규칙] ← tasks/tests/task07_query_todos.test.tsx 가 확인하는 것
 *  1. 목록은 useQuery({ queryKey: ["todos"], queryFn: api.getTodos })
 *     처음엔 "⏳ 불러오는 중", 실패하면 "⚠️ 불러오기 실패"
 *  2. 할 일마다 <li>: <label> 로 감싼 체크박스 + 글자. 체크 = done
 *     체크박스를 누르면 api.toggleTodo(id) → 성공하면 목록 다시 불러오기
 *  3. 폼: 입력칸 placeholder="새 할 일" + 버튼 "추가". 빈 칸 · 공백은 무시
 *     저장하는 동안 버튼은 "추가 중…" + disabled, 성공하면 입력칸 비우고 목록 다시 불러오기
 *  4. 맨 아래 "완료 N / 전체 M"
 *  5. TodoBoard 는 Provider 를 만들지 않음 (테스트가 QueryClientProvider 로 감싸서 그림)
 *
 * [확인]  npm run test:task -- task07
 *
 * [힌트]
 *  - const queryClient = useQueryClient();  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] })
 *  - 성공했을 때만 입력칸 비우기: add.mutate(text, { onSuccess: () => setText("") })
 *  - if (isPending) … if (error) … 를 먼저 하면 그 아래에서는 data 가 있다고 TS 가 알아 줌
 */
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { api } from "../03_app/fake_api";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 7, title: "서버 할 일 목록 ★★★★", summary: "TanStack Query. 목록은 useQuery, 추가 · 체크는 useMutation + invalidate." };

export function TodoBoard() {
    const { data } = useQuery({ queryKey: ["todos"], queryFn: api.getTodos });
    // TODO: 로딩 · 에러, 체크박스(label), 추가 폼(useMutation), "완료 N / 전체 M"
    return <ul>{data?.map(t => <li key={t.id}>{t.text}</li>)}</ul>;
}

const queryClient = new QueryClient();
export default function Task() {
    return (
        <QueryClientProvider client={queryClient}>
            <TodoBoard />
        </QueryClientProvider>
    );
}
