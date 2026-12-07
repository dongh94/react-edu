/**
 * 데이터 불러오기 2 - TanStack Query (서버 데이터 캐시)
 * ------------------------------------------------------------
 * 한 줄 요약 : 서버 데이터는 "내 state" 가 아니라 "서버 것의 복사본(캐시)". 불러오기 · 캐시 · 다시 불러오기를 라이브러리에 맡김
 * 모양       : const { data, isPending, error } = useQuery({ queryKey: ["user", id], queryFn: () => api.getUser(id) });
 *              const add = useMutation({ mutationFn: api.addTodo, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }) });
 *              <QueryClientProvider client={queryClient}> … </QueryClientProvider>   ← 앱 맨 위에 한 번
 *
 * [useEffect 로 직접 vs useQuery]
 *  |                           | useEffect + useState           | useQuery                         |
 *  |---------------------------|--------------------------------|----------------------------------|
 *  | 로딩 · 에러 state         | 직접 3 개                      | isPending · error 로 받음        |
 *  | 같은 데이터를 두 곳에서   | 요청 2 번                      | 한 번 (queryKey 가 같으면 공유)  |
 *  | 다시 들어왔을 때          | 처음부터 로딩                  | 캐시를 바로 보여 주고 뒤에서 갱신 |
 *  | 실패하면                  | 끝                             | 자동 재시도 (기본 3 번)          |
 *  | 늦게 온 옛날 응답         | ignore 플래그 직접             | 알아서                           |
 *
 * [queryKey 규칙]
 *  - 배열. 데이터를 구분하는 모든 값을 넣기: ["user", id], ["posts", { page, sort }]
 *  - queryFn 에서 쓰는 변수가 key 에 없으면 → 값이 바뀌어도 옛날 캐시가 나옴 (useEffect 의존성과 같은 함정)
 *  - invalidateQueries({ queryKey: ["todos"] }) 는 앞부분이 같은 key 전부 ("todos" 로 시작하는 것)
 *
 * [함정]
 *  - 저장 · 수정(useMutation) 뒤에 목록 캐시를 무효화하지 않으면 화면에 옛날 목록 (예제 4)
 *  - staleTime 기본값은 0 → 화면에 다시 나타날 때마다 뒤에서 다시 요청함. 자주 안 바뀌는 데이터는 staleTime 을 늘리기 (예제 2)
 *  - 서버 데이터를 useState 에 또 복사하지 않기 → data 를 그대로 쓰기
 *  - isPending(처음 데이터 없음) 과 isFetching(뒤에서 갱신 중) 은 다름
 *
 * [타입]
 *  - queryFn 이 Promise<User> 를 돌려주면 data 는 User | undefined (아직 없을 수 있음)
 *  - error 는 Error | null
 */
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";
import { api, apiSettings, useApiLog, type User } from "./fake_api";

export const meta: LessonMeta = {
    order: 2,
    title: "TanStack Query",
    summary: "서버 데이터는 캐시로. queryKey 로 공유 · 재사용, 바꾼 뒤엔 invalidate. 로딩 · 에러 · 재시도는 라이브러리가.",
};

// 앱 전체에서 하나 (보통 main.tsx 에서 만듦). 레슨에서는 이 파일 맨 바깥에
const queryClient = new QueryClient();

function ApiLog() {
    const log = useApiLog();
    return <p style={{ fontSize: 12, color: "#656d76" }}>요청 기록 (최근 6 개): {log.slice(-6).join(" → ") || "-"}</p>;
}

// ============================================================
// 예제 1. useQuery 기본 - 로딩 · 에러 · 다시 불러오기 · 자동 재시도
// ============================================================
function TodoList() {
    const { data, isPending, isFetching, error, refetch } = useQuery({
        queryKey: ["todos"],
        queryFn: api.getTodos,
    });
    if (isPending) return <p>⏳ 처음 불러오는 중…</p>;
    if (error) return <p style={{ color: "crimson" }}>⚠️ {error.message}</p>;
    return (
        <div>
            <button onClick={() => refetch()}>다시 불러오기</button>
            <button
                onClick={() => {
                    apiSettings.failNext = true;
                    refetch();
                }}
            >
                한 번 실패하게 하고 다시 불러오기
            </button>
            {isFetching && <span> 🔄 갱신 중</span>}
            <ul>
                {data.map(t => (
                    <li key={t.id}>
                        {t.done ? "✅" : "⬜"} {t.text}
                    </li>
                ))}
            </ul>
        </div>
    );
}

// ============================================================
// 예제 2. 같은 데이터를 두 곳에서 - 요청 횟수 비교 + 캐시
// ============================================================
// ❌ 컴포넌트마다 useEffect 로 직접
function UserCountEffect({ fetchUsers }: { fetchUsers: () => Promise<User[]> }) {
    const [users, setUsers] = useState<User[] | null>(null);
    useEffect(() => {
        let ignore = false;
        fetchUsers().then(u => !ignore && setUsers(u));
        return () => {
            ignore = true;
        };
    }, [fetchUsers]);
    return <p className="box">{users ? `사용자 ${users.length} 명` : "⏳"}</p>;
}
// ✅ 같은 queryKey → 요청 한 번, 결과 공유. staleTime 동안은 다시 나타나도 요청 안 함
function UserCountQuery({ fetchUsers }: { fetchUsers: () => Promise<User[]> }) {
    const { data } = useQuery({ queryKey: ["users", "example2"], queryFn: fetchUsers, staleTime: 10_000 });
    return <p className="box">{data ? `사용자 ${data.length} 명` : "⏳"}</p>;
}

function SharedSide({ kind }: { kind: "effect" | "query" }) {
    const [show, setShow] = useState(false);
    const [requests, setRequests] = useState(0);
    // 이 쪽에서 보낸 요청만 세기 위한 함수 (컴포넌트 밖 값처럼 고정되게 state 초기값으로 한 번만 만듦)
    const [fetchUsers] = useState(() => () => {
        setRequests(n => n + 1);
        return api.getUsers();
    });
    const Child = kind === "effect" ? UserCountEffect : UserCountQuery;
    return (
        <div>
            <button onClick={() => setShow(v => !v)}>{show ? "숨기기" : "보이기"}</button>
            <span> 보낸 요청: {requests} 번</span>
            {show && (
                <>
                    <Child fetchUsers={fetchUsers} />
                    <Child fetchUsers={fetchUsers} />
                </>
            )}
        </div>
    );
}

// ============================================================
// 예제 3. queryKey 에 매개변수 - 한 번 본 건 바로
// ============================================================
function UserDetail({ id }: { id: number }) {
    const { data, isPending, isFetching } = useQuery({
        queryKey: ["user", id], // id 가 key 에 꼭 있어야 사용자마다 따로 캐시
        queryFn: () => api.getUser(id),
        staleTime: 30_000,
    });
    if (isPending) return <p className="box">⏳ {id}번 불러오는 중…</p>;
    return (
        <p className="box">
            👤 {data?.name} · {data?.city} {isFetching && "🔄"}
        </p>
    );
}
function UserSwitcher() {
    const [id, setId] = useState(1);
    return (
        <div>
            {[1, 2, 3].map(n => (
                <button key={n} onClick={() => setId(n)} style={{ fontWeight: n === id ? 700 : 400 }}>
                    {n}번
                </button>
            ))}
            <UserDetail id={id} />
        </div>
    );
}

// ============================================================
// 예제 4. 함정 - 저장한 뒤 캐시를 무효화하지 않으면
// ============================================================
function AddTodo({ side }: { side: "wrong" | "right" }) {
    const client = useQueryClient();
    const key = ["todos", side];
    const { data } = useQuery({ queryKey: key, queryFn: api.getTodos });
    const add = useMutation({
        mutationFn: api.addTodo,
        onSuccess: () => {
            // ✅ "이 목록은 이제 옛날 것" 표시 → 화면에 있으면 바로 다시 불러옴
            if (side === "right") client.invalidateQueries({ queryKey: key });
            // ❌ wrong 은 아무것도 안 함 → 서버에는 저장됐지만 화면 목록은 그대로
        },
    });
    return (
        <div>
            <button disabled={add.isPending} onClick={() => add.mutate(`새 할 일 (${side === "right" ? "오른쪽" : "왼쪽"})`)}>
                {add.isPending ? "저장 중…" : "할 일 추가"}
            </button>
            <p>목록 {data?.length ?? "-"} 개</p>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const { data } = useQuery({ queryKey: ["user", 1], queryFn: () => api.getUser(1) });
    // @ts-expect-error data 는 User | undefined → 아직 없을 수 있음 (data?.name)
    const name = data.name;
    // @ts-expect-error queryKey 는 배열이어야 함
    const wrongKey = useQuery({ queryKey: "user", queryFn: () => api.getUser(1) });
    return [name, wrongKey];
}

export default function Lesson() {
    return (
        <QueryClientProvider client={queryClient}>
            <Example n={1} title="useQuery 기본 - 로딩 · 에러 · 재시도" tryIt="'한 번 실패하게 하고 다시 불러오기' → 에러 화면 대신 잠시 뒤 성공 (자동 재시도). 요청 기록에 getTodos 가 2 번">
                <TodoList />
                <ApiLog />
            </Example>
            <Example n={2} title="같은 데이터를 두 곳에서 - 요청 횟수와 캐시" tryIt="양쪽 보이기 → 숨기기 → 보이기. 왼쪽은 보일 때마다 4 번씩 요청 (2 개 × 개발 모드 두 번 실행), 오른쪽은 처음 1 번뿐 (10 초 동안 캐시)">
                <Compare wrong={<SharedSide kind="effect" />} right={<SharedSide kind="query" />} wrongLabel="useEffect 로 각자" rightLabel='useQuery(["users"])' />
            </Example>
            <Example n={3} title="queryKey 에 매개변수 - 한 번 본 건 바로" tryIt="1 → 2 → 3 → 1. 처음 보는 번호만 ⏳, 다시 보면 바로">
                <UserSwitcher />
            </Example>
            <Example n={4} title="함정: 저장 뒤 캐시 무효화를 빼먹으면" tryIt="양쪽 할 일 추가. 왼쪽은 서버에 저장됐는데도 개수 그대로 (다른 창에 갔다 오면 그제야 갱신)">
                <Compare wrong={<AddTodo side="wrong" />} right={<AddTodo side="right" />} wrongLabel="onSuccess 비어 있음" rightLabel="invalidateQueries" />
            </Example>
        </QueryClientProvider>
    );
}
