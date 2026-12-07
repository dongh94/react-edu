/**
 * 라우터 - React Router (주소에 따라 다른 화면)
 * ------------------------------------------------------------
 * 한 줄 요약 : 주소(/posts/3) 를 보고 어떤 컴포넌트를 그릴지 정하고, 페이지 새로고침 없이 주소만 바꾸며 이동
 * 모양       : <BrowserRouter>                                   ← 실제 앱 (main.tsx). 레슨에서는 <MemoryRouter>
 *                <Routes>
 *                  <Route path="/" element={<Home />} />
 *                  <Route path="/posts" element={<PostsLayout />}>   ← 겹친 라우트: 안쪽은 <Outlet /> 자리에
 *                    <Route path=":id" element={<PostDetail />} />  ← /posts/3 → useParams().id === "3"
 *                  </Route>
 *                  <Route path="*" element={<NotFound />} />
 *                </Routes>
 *              </BrowserRouter>
 *              <Link to="/posts/3">  ·  const navigate = useNavigate(); navigate("/login")
 *
 * [자주 쓰는 것]
 *  | 하고 싶은 것                    | 쓸 것                                       |
 *  |---------------------------------|---------------------------------------------|
 *  | 다른 화면으로 가는 링크         | <Link to> · 지금 위치 표시는 <NavLink>      |
 *  | 코드에서 이동 (저장 후 등)      | useNavigate()                               |
 *  | 주소의 :id 꺼내기               | useParams()                                 |
 *  | ?sort=price 같은 검색 조건      | useSearchParams() (새로고침 · 공유해도 유지) |
 *  | 공통 틀(메뉴) + 안쪽만 바꾸기   | 겹친 Route + <Outlet />                     |
 *  | 로그인 안 했으면 다른 곳으로    | <Navigate to="/login" replace />            |
 *
 * [함정]
 *  - <a href="/about"> 를 쓰면 페이지 전체가 새로고침 → state 가 전부 사라짐. 앱 안 이동은 <Link>
 *  - useParams 의 값은 항상 문자열 (또는 undefined) → id + 1 은 "11" (예제 3)
 *  - 필터 · 정렬 · 페이지처럼 "공유하고 싶은 화면 상태"는 useState 대신 주소(검색 파라미터)에
 *  - 로그인 후 navigate("/mypage") 만 하면 뒤로 가기 때 로그인 화면이 다시 나옴 → { replace: true }
 *
 * [타입]
 *  - useParams() 의 결과는 { [key: string]: string | undefined } → 숫자가 필요하면 Number(id)
 *  - useSearchParams 의 get("sort") 는 string | null
 */
import { useState, type ReactNode } from "react";
import { Link, MemoryRouter, Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 3,
    title: "라우터 (React Router)",
    summary: "주소에 따라 다른 화면. Link · useParams · 겹친 라우트와 Outlet · useNavigate · 검색 파라미터.",
};

// 레슨 안에서는 브라우저 주소창 대신 이 막대에 "지금 주소"를 보여 줌
function AddressBar() {
    const location = useLocation();
    const navigate = useNavigate();
    return (
        <div style={{ display: "flex", gap: 6, alignItems: "center", background: "#f6f8fa", border: "1px solid #d0d7de", borderRadius: 6, padding: "2px 6px", marginBottom: 6 }}>
            <button onClick={() => navigate(-1)} title="뒤로">
                ←
            </button>
            <code className="address">
                {location.pathname}
                {location.search}
            </code>
        </div>
    );
}

const posts = [
    { id: 1, title: "React 시작하기" },
    { id: 2, title: "useEffect 를 덜 쓰는 법" },
    { id: 3, title: "TanStack Query 첫걸음" },
];

// ============================================================
// 예제 1. 기본 - Routes · Route · Link · 없는 주소
// ============================================================
function Home() {
    return <p className="box">🏠 홈</p>;
}
function About() {
    return <p className="box">ℹ️ 소개 페이지</p>;
}
function NotFound() {
    return <p className="box">🤷 없는 페이지 (404)</p>;
}
function BasicRoutes() {
    return (
        <MemoryRouter>
            <AddressBar />
            <nav>
                <Link to="/">홈</Link> · <Link to="/about">소개</Link> · <Link to="/nope">없는 주소</Link>
            </nav>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </MemoryRouter>
    );
}

// ============================================================
// 예제 2. 겹친 라우트 - 공통 틀 + <Outlet />
// ============================================================
function PostsLayout() {
    const [likes, setLikes] = useState(0); // 틀은 그대로라서 안쪽 글을 바꿔도 이 state 는 유지
    return (
        <div style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 8 }}>
            <div className="box">
                {posts.map(p => (
                    <div key={p.id}>
                        <NavLink to={`/posts/${p.id}`} style={({ isActive }) => ({ fontWeight: isActive ? 700 : 400 })}>
                            {p.title}
                        </NavLink>
                    </div>
                ))}
                <button onClick={() => setLikes(n => n + 1)}>틀 👍 {likes}</button>
            </div>
            <div>
                <Outlet /> {/* /posts/:id 가 여기에 */}
            </div>
        </div>
    );
}
function PostDetail() {
    const { id } = useParams();
    const post = posts.find(p => p.id === Number(id));
    if (!post) return <NotFound />;
    return <p className="box">📄 {post.id}번 글: {post.title}</p>;
}
function NestedRoutes() {
    return (
        <MemoryRouter initialEntries={["/posts"]}>
            <AddressBar />
            <Routes>
                <Route path="/posts" element={<PostsLayout />}>
                    <Route index element={<p className="box">← 글을 고르세요</p>} /> {/* /posts 그 자체 */}
                    <Route path=":id" element={<PostDetail />} />
                </Route>
            </Routes>
        </MemoryRouter>
    );
}

// ============================================================
// 예제 3. 함정 - useParams 의 값은 문자열
// ============================================================
function NextLinkWrong() {
    const { id = "1" } = useParams();
    return <Link to={`/posts/${id + 1}`}>다음 글 →</Link>; // "1" + 1 = "11"
}
function NextLinkRight() {
    const id = Number(useParams().id ?? 1);
    return <Link to={`/posts/${id + 1}`}>다음 글 →</Link>; // 1 + 1 = 2
}
function ParamsTrap({ next }: { next: ReactNode }) {
    return (
        <MemoryRouter initialEntries={["/posts/1"]}>
            <AddressBar />
            <Routes>
                <Route
                    path="/posts/:id"
                    element={
                        <>
                            <PostDetail />
                            {next}
                        </>
                    }
                />
            </Routes>
        </MemoryRouter>
    );
}

// ============================================================
// 예제 4. useNavigate · 보호된 페이지 · 검색 파라미터
// ============================================================
function Login({ onLogin }: { onLogin: () => void }) {
    const navigate = useNavigate();
    return (
        <div className="box">
            🔐 로그인 화면
            <button
                onClick={() => {
                    onLogin();
                    navigate("/mypage", { replace: true }); // 뒤로 가기 해도 로그인 화면이 다시 안 나오게
                }}
            >
                로그인
            </button>
        </div>
    );
}
function Products() {
    const [searchParams, setSearchParams] = useSearchParams();
    const sort = searchParams.get("sort") ?? "name"; // string | null → 기본값
    const items = [
        { name: "사과", price: 3000 },
        { name: "바나나", price: 1500 },
        { name: "체리", price: 9000 },
    ].sort((a, b) => (sort === "price" ? a.price - b.price : a.name.localeCompare(b.name)));
    return (
        <div className="box">
            정렬:
            <button onClick={() => setSearchParams({ sort: "name" })}>이름순</button>
            <button onClick={() => setSearchParams({ sort: "price" })}>가격순</button>
            <div>{items.map(i => `${i.name}(${i.price})`).join(" · ")}</div>
        </div>
    );
}
function AppRoutes() {
    const [loggedIn, setLoggedIn] = useState(false);
    return (
        <MemoryRouter>
            <AddressBar />
            <nav>
                <Link to="/">홈</Link> · <Link to="/products">상품</Link> · <Link to="/mypage">마이페이지 (로그인 필요)</Link>
                {loggedIn && <button onClick={() => setLoggedIn(false)}>로그아웃</button>}
            </nav>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/login" element={<Login onLogin={() => setLoggedIn(true)} />} />
                <Route path="/mypage" element={loggedIn ? <p className="box">😀 마이페이지</p> : <Navigate to="/login" replace />} />
            </Routes>
        </MemoryRouter>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const { id } = useParams();
    // @ts-expect-error id 는 string | undefined → 숫자와 비교하려면 Number(id)
    const found = posts.find(p => p.id === id);
    const [searchParams] = useSearchParams();
    // @ts-expect-error get 은 string | null → 기본값을 주거나 null 확인
    const sort: string = searchParams.get("sort");
    return [found, sort];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="기본 - Routes · Route · Link" tryIt="링크를 누르면 주소 막대만 바뀌고 페이지는 새로고침 안 됨. 없는 주소 → 404, ← 로 뒤로">
                <BasicRoutes />
            </Example>
            <Example n={2} title="겹친 라우트 - 공통 틀 + Outlet" tryIt="틀 👍 를 몇 번 누르고 글을 바꿔 보기. 오른쪽만 바뀌고 👍 숫자는 유지">
                <NestedRoutes />
            </Example>
            <Example n={3} title="함정: useParams 는 문자열" tryIt="양쪽 다음 글 →. 왼쪽은 /posts/11 로 가서 404">
                <Compare wrong={<ParamsTrap next={<NextLinkWrong />} />} right={<ParamsTrap next={<NextLinkRight />} />} wrongLabel="id + 1" rightLabel="Number(id) + 1" />
            </Example>
            <Example n={4} title="useNavigate · 보호된 페이지 · 검색 파라미터" tryIt="마이페이지 → 로그인 화면으로 보내짐 → 로그인 → 마이페이지. 상품에서 가격순 → 주소에 ?sort=price">
                <AppRoutes />
            </Example>
        </>
    );
}
