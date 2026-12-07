/**
 * 조건부 렌더링
 * ------------------------------------------------------------
 * 한 줄 요약 : 조건에 따라 다른 JSX 를 보여 주기. JSX 안에는 if 문을 못 쓰니 "표현식"으로 고른다
 * 모양       : if (!user) return <Login />;          ← 컴포넌트 맨 앞에서 일찍 return
 *              {isOpen ? <A /> : <B />}              ← 둘 중 하나
 *              {count > 0 && <Badge />}              ← 보여 주거나 / 안 보여 주거나
 *              return null;                         ← 아무것도 안 그리기
 *
 * [어떤 걸 쓰나]
 *  | 상황                                  | 쓸 것                                   | 예제 |
 *  |---------------------------------------|-----------------------------------------|------|
 *  | 조건이 안 맞으면 컴포넌트 전체가 다름 | if + 일찍 return                        | 1    |
 *  | 둘 중 하나                            | 삼항 연산자 ? :                          | 2    |
 *  | 보여 주거나 / 안 보여 주거나           | &&  (앞이 boolean 인지 꼭 확인)          | 3    |
 *  | 상태가 3 개 이상                      | 객체로 매핑 (삼항 중첩 대신)             | 4    |
 *  | 클래스 · 스타일만 바뀜                | className={active ? "on" : ""}          | 5    |
 *
 * [함정]
 *  - {count && …} 에서 count 가 0 이면 "0" 이 찍힘 → {count > 0 && …} (basic_jsx_component 예제 5)
 *  - 삼항을 3 단 이상 중첩하면 읽기 힘듦 → 객체 매핑이나 일찍 return 으로
 *  - 같은 자리에 같은 컴포넌트가 오면, 조건이 바뀌어도 React 는 "같은 것"으로 보고 state 를 유지함 (예제 6)
 *    → 다른 것으로 보이게 하려면 key 를 다르게
 *  - Hook(useState 등)을 if 안에서 부르면 안 됨. 조건은 Hook 을 다 부른 "뒤"에
 *
 * [타입]
 *  - 상태 종류는 유니온 타입으로: type Status = "loading" | "error" | "success"
 *  - Record<Status, string> 으로 매핑하면 하나라도 빠뜨렸을 때 TS 가 알려 줌
 */
import { useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 5,
    title: "조건부 렌더링",
    summary: "if 일찍 return · 삼항 · && · 객체 매핑. 같은 자리의 같은 컴포넌트는 state 가 유지된다.",
};

// ============================================================
// 예제 1. if + 일찍 return
// ============================================================
function Greeting({ isLoggedIn }: { isLoggedIn: boolean }) {
    if (!isLoggedIn) {
        return <p>🔒 로그인해 주세요</p>; // 여기서 끝. 아래는 실행 안 됨
    }
    return <p>👋 다시 오신 걸 환영해요</p>;
}
function LoginDemo() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    return (
        <div>
            <Greeting isLoggedIn={isLoggedIn} />
            <button onClick={() => setIsLoggedIn(!isLoggedIn)}>{isLoggedIn ? "로그아웃" : "로그인"}</button>
        </div>
    );
}

// ============================================================
// 예제 2. 삼항 연산자 - 둘 중 하나
// ============================================================
function LikeButton() {
    const [liked, setLiked] = useState(false);
    return <button onClick={() => setLiked(!liked)}>{liked ? "❤️ 좋아요 취소" : "🤍 좋아요"}</button>;
}

// ============================================================
// 예제 3. && - 보여 주거나 / 안 보여 주거나
// ============================================================
function Inbox() {
    const [unread, setUnread] = useState(2);
    return (
        <div>
            <span>📬 받은 편지함 </span>
            {unread > 0 && <strong style={{ color: "crimson" }}>({unread})</strong>}
            {unread === 0 && <span>· 새 메일 없음</span>}
            <div>
                <button onClick={() => setUnread(unread + 1)}>메일 도착</button>
                <button onClick={() => setUnread(0)}>모두 읽음</button>
            </div>
        </div>
    );
}

// ============================================================
// 예제 4. 상태가 여러 개 - 객체로 매핑
// ============================================================
type Status = "loading" | "error" | "success";
const statusView: Record<Status, string> = {
    loading: "⏳ 불러오는 중…",
    error: "⚠️ 실패했어요. 다시 시도해 주세요",
    success: "✅ 완료!",
};
// 삼항으로 쓰면: status === "loading" ? … : status === "error" ? … : …  ← 늘어날수록 읽기 어려움
function StatusDemo() {
    const [status, setStatus] = useState<Status>("loading");
    return (
        <div>
            <p>{statusView[status]}</p>
            {(Object.keys(statusView) as Status[]).map(s => (
                <button key={s} onClick={() => setStatus(s)} disabled={s === status}>
                    {s}
                </button>
            ))}
        </div>
    );
}

// ============================================================
// 예제 5. 조건부 className · style - 탭 메뉴
// ============================================================
const tabs = ["홈", "검색", "설정"];
function Tabs() {
    const [active, setActive] = useState("홈");
    return (
        <div>
            {tabs.map(tab => (
                <button
                    key={tab}
                    onClick={() => setActive(tab)}
                    style={{
                        fontWeight: tab === active ? 700 : 400,
                        borderBottom: tab === active ? "3px solid #0969da" : "3px solid transparent",
                    }}
                >
                    {tab}
                </button>
            ))}
            <p>지금 탭: {active}</p>
        </div>
    );
}

// ============================================================
// 예제 6. 함정 - 같은 자리 · 같은 컴포넌트면 state 가 유지됨
// ============================================================
// 선수 A 와 B 의 점수판인데, 같은 자리에 <Score> 가 오니까 React 는 "이름만 바뀐 같은 점수판"으로 봄
function Score({ name }: { name: string }) {
    const [score, setScore] = useState(0);
    return (
        <div>
            <p>
                선수 {name}: {score}점
            </p>
            <button onClick={() => setScore(score + 1)}>+1</button>
        </div>
    );
}
function ScoreboardWrong() {
    const [isA, setIsA] = useState(true);
    return (
        <div>
            {isA ? <Score name="A" /> : <Score name="B" />}
            <button onClick={() => setIsA(!isA)}>선수 바꾸기</button>
        </div>
    );
}
function ScoreboardRight() {
    const [isA, setIsA] = useState(true);
    return (
        <div>
            {/* key 가 다르면 "다른 컴포넌트" → 바뀔 때마다 새로 시작 */}
            {isA ? <Score key="A" name="A" /> : <Score key="B" name="B" />}
            <button onClick={() => setIsA(!isA)}>선수 바꾸기</button>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것
// ============================================================
export function typeErrorExamples() {
    // @ts-expect-error Record<Status, …> 인데 "error" 를 빠뜨림 → 상태를 추가했을 때 화면 처리를 잊지 않게 해 줌
    const missing: Record<Status, string> = { loading: "…", success: "완료" };
    // @ts-expect-error 오타: "succes" 는 Status 에 없음
    const typo: Status = "succes";
    return [missing, typo];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="if + 일찍 return">
                <LoginDemo />
            </Example>
            <Example n={2} title="삼항 연산자">
                <LikeButton />
            </Example>
            <Example n={3} title="&& - 보여 주거나 / 안 보여 주거나" tryIt="'모두 읽음'을 누르면 숫자가 사라지고 '새 메일 없음'이 나옴 (0 이 찍히지 않음)">
                <Inbox />
            </Example>
            <Example n={4} title="상태가 여러 개 → 객체 매핑">
                <StatusDemo />
            </Example>
            <Example n={5} title="조건부 스타일 - 탭">
                <Tabs />
            </Example>
            <Example n={6} title="함정: 같은 자리의 같은 컴포넌트는 state 유지" tryIt="A 를 +1 세 번 → 선수 바꾸기. 왼쪽은 B 도 3점으로 시작, 오른쪽은 0점">
                <Compare wrong={<ScoreboardWrong />} right={<ScoreboardRight />} wrongLabel="key 없음" rightLabel="key 로 구분" />
            </Example>
        </>
    );
}
