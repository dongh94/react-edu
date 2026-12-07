/**
 * 데이터 불러오기 1 - Suspense · use · ErrorBoundary (React 19 기본 기능)
 * ------------------------------------------------------------
 * 한 줄 요약 : "기다리는 중" · "실패" 화면을 컴포넌트 밖(경계)에서 정하고, 컴포넌트는 데이터가 있다고 보고 그리기
 * 모양       : const user = use(userPromise);                 ← 아직이면 가장 가까운 <Suspense> 의 fallback 이 보임
 *              <ErrorBoundary fallback={…}>                   ← 실패하면 가장 가까운 에러 경계가 대신 그림
 *                <Suspense fallback={<p>⏳</p>}><UserCard userPromise={p} /></Suspense>
 *              </ErrorBoundary>
 *
 * [useEffect 로 불러오기 vs use + Suspense]
 *  |                    | useEffect + state (hooks_effect_deps 예제 4) | use + Suspense                    |
 *  |--------------------|----------------------------------------------|-----------------------------------|
 *  | 로딩 처리          | 컴포넌트마다 if (loading) …                  | 바깥 <Suspense fallback> 한 곳     |
 *  | 에러 처리          | 컴포넌트마다 if (error) …                    | 바깥 ErrorBoundary 한 곳           |
 *  | 늦게 온 응답 무시  | ignore 플래그 직접                           | React 가 알아서                    |
 *  | 요청 시작          | 화면에 그린 "뒤"                             | promise 를 만든 때 (더 빨리 시작 가능) |
 *  | 캐시 · 다시 불러오기 | 없음                                       | 없음 → 실무에서는 TanStack Query (다음 레슨) |
 *
 * [함정]
 *  - promise 를 렌더 중에 만들지 않기: use(api.getUser(1)) → 다시 그릴 때마다 새 요청 → 끝없이 기다림
 *    → 이벤트 핸들러 · state 초기값 · 라이브러리 캐시에서 만든 promise 를 넘겨받기 (예제 1)
 *  - Suspense 경계 하나에 다 넣으면 가장 느린 것을 기다리느라 전부 늦게 보임 (예제 2)
 *  - ErrorBoundary 는 아직 class 로만 만들 수 있음 (react-error-boundary 라이브러리를 많이 씀)
 *    이벤트 핸들러 안의 에러 · setTimeout 안의 에러는 못 잡음 → try/catch
 *    개발 모드에서는 경계가 잡은 에러도 콘솔에 빨갛게 찍힘 (예제 3) → 정상. 화면이 fallback 으로 바뀌었는지가 중요
 *  - use 는 if 안에서도 호출 가능한 유일한 훅 (다른 훅 규칙은 그대로)
 *
 * [타입]
 *  - use(Promise<User>) → User. promise 를 props 로 받을 때 타입은 Promise<User>
 *  - catch 의 에러는 unknown → instanceof Error 로 좁히기
 */
import { Component, Suspense, use, useState, type ReactNode } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";
import { api, apiSettings, type Post, type User } from "./fake_api";

export const meta: LessonMeta = {
    order: 1,
    title: "Suspense · use · ErrorBoundary",
    summary: "로딩과 에러 화면을 바깥 경계에서. 컴포넌트는 데이터가 있다고 보고 그린다. promise 는 렌더 밖에서 만들기.",
};

// ============================================================
// 에러 경계 (class 로만 만들 수 있음)
// ============================================================
type ErrorBoundaryProps = { fallback: (error: Error, reset: () => void) => ReactNode; children: ReactNode };
class ErrorBoundary extends Component<ErrorBoundaryProps, { error: Error | null }> {
    state = { error: null as Error | null };
    static getDerivedStateFromError(error: unknown) {
        return { error: error instanceof Error ? error : new Error(String(error)) };
    }
    reset = () => this.setState({ error: null }); // 같은 경계를 다시 쓰고 싶을 때 (여기서는 key 로 새로 만듦)
    render() {
        if (this.state.error) return this.props.fallback(this.state.error, this.reset);
        return this.props.children;
    }
}

// ============================================================
// 예제 1. use(promise) + Suspense
// ============================================================
function UserCard({ userPromise }: { userPromise: Promise<User> }) {
    const user = use(userPromise); // 아직이면 여기서 멈추고 fallback, 오면 다시 그림
    return (
        <p className="box">
            👤 {user.name} · {user.city}
        </p>
    );
}

function UseDemo() {
    // promise 는 렌더 밖에서: state 초기값(처음 한 번) · 버튼 클릭 때 만듦
    const [userPromise, setUserPromise] = useState(() => api.getUser(1));
    return (
        <div>
            {[1, 2, 3].map(id => (
                <button key={id} onClick={() => setUserPromise(api.getUser(id))}>
                    {id}번 불러오기
                </button>
            ))}
            <Suspense fallback={<p className="box">⏳ 불러오는 중…</p>}>
                <UserCard userPromise={userPromise} />
            </Suspense>
        </div>
    );
}

// ============================================================
// 예제 2. 함정 - Suspense 경계 하나에 다 넣기
// ============================================================
function delayed<T>(promise: Promise<T>, extraMs: number): Promise<T> {
    return promise.then(value => new Promise<T>(resolve => setTimeout(() => resolve(value), extraMs)));
}
function PostList({ postsPromise }: { postsPromise: Promise<Post[]> }) {
    const posts = use(postsPromise);
    return (
        <ul className="box" style={{ margin: "4px 0" }}>
            {posts.map(p => (
                <li key={p.id}>{p.title}</li>
            ))}
        </ul>
    );
}

type Loaded = { user: Promise<User>; posts: Promise<Post[]> } | null;
function useLoadBoth() {
    const [loaded, setLoaded] = useState<Loaded>(null);
    // 사용자는 빠르게 (0.6 초), 글 목록은 느리게 (2 초)
    const load = () => setLoaded({ user: api.getUser(1), posts: delayed(api.getPosts(), 1400) });
    return [loaded, load] as const;
}

function OneBoundary() {
    const [loaded, load] = useLoadBoth();
    return (
        <div>
            <button onClick={load}>불러오기</button>
            {loaded && (
                <Suspense fallback={<p>⏳ 전부 기다리는 중…</p>}>
                    <UserCard userPromise={loaded.user} />
                    <PostList postsPromise={loaded.posts} />
                </Suspense>
            )}
        </div>
    );
}
function TwoBoundaries() {
    const [loaded, load] = useLoadBoth();
    return (
        <div>
            <button onClick={load}>불러오기</button>
            {loaded && (
                <>
                    <Suspense fallback={<p>⏳ 사용자…</p>}>
                        <UserCard userPromise={loaded.user} />
                    </Suspense>
                    <Suspense fallback={<p>⏳ 글 목록…</p>}>
                        <PostList postsPromise={loaded.posts} />
                    </Suspense>
                </>
            )}
        </div>
    );
}

// ============================================================
// 예제 3. ErrorBoundary - 실패 화면과 다시 시도
// ============================================================
function ErrorDemo() {
    // n: 요청 번호. ErrorBoundary 의 key 로 써서, 새 요청을 보내면 에러 화면이 저절로 풀리게
    const [request, setRequest] = useState<{ n: number; promise: Promise<User> } | null>(null);
    const send = (makePromise: () => Promise<User>) => {
        const promise = makePromise(); // updater 함수 밖에서 (updater 는 순수해야 함 → 개발 모드에선 두 번 호출됨)
        setRequest(r => ({ n: (r?.n ?? 0) + 1, promise }));
    };
    const load = (fail: boolean) =>
        send(() => {
            apiSettings.failNext = fail;
            return api.getUser(2);
        });
    return (
        <div>
            <button onClick={() => load(false)}>성공하는 요청</button>
            <button onClick={() => load(true)}>실패하는 요청</button>
            <button onClick={() => send(() => api.getUser(99))}>없는 사용자 (404)</button>
            {request && (
                <ErrorBoundary
                    key={request.n}
                    fallback={error => (
                        <p className="box" style={{ color: "crimson" }}>
                            ⚠️ {error.message} <button onClick={() => load(false)}>다시 시도</button>
                        </p>
                    )}
                >
                    <Suspense fallback={<p className="box">⏳ 불러오는 중…</p>}>
                        <UserCard userPromise={request.promise} />
                    </Suspense>
                </ErrorBoundary>
            )}
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function TypeErrorExamples() {
    const p = api.getUser(1);
    // @ts-expect-error promise 는 User 가 아님 → use(p) 로 꺼내야 함
    const name: string = p.name;
    // @ts-expect-error UserCard 는 User 가 아니라 Promise<User> 를 받음
    const wrongProp = <UserCard userPromise={{ id: 1, name: "민수", city: "서울" }} />;
    return [name, wrongProp];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="use(promise) + Suspense" tryIt="2번 · 3번 불러오기. 기다리는 동안 fallback, 오면 카드. UserCard 안에는 로딩 코드가 없음">
                <UseDemo />
            </Example>
            <Example n={2} title="함정: Suspense 경계 하나에 다 넣기" tryIt="양쪽 불러오기. 왼쪽은 2 초 동안 아무것도 안 보임, 오른쪽은 사용자가 먼저 보임">
                <Compare wrong={<OneBoundary />} right={<TwoBoundaries />} wrongLabel="<Suspense> 하나" rightLabel="따로따로 <Suspense>" />
            </Example>
            <Example n={3} title="ErrorBoundary - 실패 화면과 다시 시도" tryIt="실패하는 요청 → 에러 화면 → 다시 시도. 없는 사용자도 눌러 보기">
                <ErrorDemo />
            </Example>
        </>
    );
}
