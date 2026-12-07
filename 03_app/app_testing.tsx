/**
 * 테스트 - Vitest + Testing Library
 * ------------------------------------------------------------
 * 한 줄 요약 : 사용자가 하는 대로(글자 · 버튼 이름으로 찾고, 클릭 · 입력하고) 화면이 기대대로인지 자동으로 확인
 * 모양       : render(<Counter />);
 *              await user.click(screen.getByRole("button", { name: "+1" }));
 *              expect(screen.getByText("count: 1")).toBeInTheDocument();
 * 실행       : npm test          (한 번 전부)
 *              npm run test:watch (파일을 저장할 때마다 다시)
 *
 * [파일 위치]
 *  - 03_app/testing/ 안에 컴포넌트(Counter.tsx)와 테스트(Counter.test.tsx)를 나란히
 *  - 설정: vite.config.ts 의 test (jsdom = 브라우저 흉내), src/test-setup.ts
 *
 * [찾는 방법 고르기] - 위에 있을수록 먼저 (사용자 · 스크린 리더가 보는 것과 가까움)
 *  | 방법                          | 예                                         |
 *  |-------------------------------|--------------------------------------------|
 *  | getByRole(역할, { name })     | 버튼 · 링크 · 제목 · alert                  |
 *  | getByLabelText                | <label> 이 붙은 입력칸                      |
 *  | getByText                     | 그냥 글자                                   |
 *  | getByTestId                   | 위 방법이 다 안 될 때만 (data-testid)       |
 *
 * [getBy · queryBy · findBy]
 *  | 접두사   | 없으면       | 언제                                   |
 *  |----------|--------------|----------------------------------------|
 *  | getBy    | 바로 실패    | 지금 화면에 있어야 하는 것             |
 *  | queryBy  | null         | "없음"을 확인할 때 (not.toBeInTheDocument) |
 *  | findBy   | 기다렸다 실패 | 나중에 나타나는 것 (요청 · 타이머 뒤) → await |
 *
 * [함정]
 *  - 비동기로 나타나는 것을 getBy 로 찾으면 "아직 없음"으로 실패 → await findBy (예제 4)
 *  - className · state 값 · 내부 함수 이름을 확인하지 않기 → 고치기만 해도 테스트가 깨짐. "화면에 보이는 결과"만
 *  - user.click / user.type 앞의 await 를 빼먹으면 다음 줄이 먼저 실행됨
 *  - 진짜 서버를 부르지 않기 → vi.spyOn(api, "getUser").mockResolvedValue(…) 로 응답을 정해 두기
 *
 * [타입]
 *  - vi.fn() 은 (…args: any[]) => any. 타입을 맞추려면 vi.fn<(email: string) => void>()
 *  - toBeInTheDocument 같은 검사는 src/test-setup.ts 의 import 덕분에 타입이 생김
 */
import { useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";
import { Counter } from "./testing/Counter";
import counterTest from "./testing/Counter.test.tsx?raw";
import { LoginForm } from "./testing/LoginForm";
import loginTest from "./testing/LoginForm.test.tsx?raw";
import { UserName } from "./testing/UserName";
import userNameTest from "./testing/UserName.test.tsx?raw";

export const meta: LessonMeta = {
    order: 7,
    title: "테스트 (Vitest)",
    summary: "사용자처럼 찾고 누르고 확인한다. getByRole 먼저, 나중에 나타나는 건 await findBy. 실행은 npm test.",
};

function Source({ code }: { code: string }) {
    return (
        <details>
            <summary>테스트 코드 보기</summary>
            <pre className="source">{code}</pre>
        </details>
    );
}

function LoginDemo() {
    const [last, setLast] = useState("-");
    return (
        <div>
            <LoginForm onLogin={setLast} />
            <p>onLogin 이 받은 값: {last}</p>
        </div>
    );
}

function UserNameDemo() {
    const [id, setId] = useState(1);
    return (
        <div>
            {[1, 2, 99].map(n => (
                <button key={n} onClick={() => setId(n)}>
                    {n}번
                </button>
            ))}
            <UserName key={id} id={id} />
        </div>
    );
}

const getByCode = `render(<UserName id={7} />);

// 응답은 0.6 초 뒤에 오는데
// 지금 바로 찾음 → "없음" 으로 실패
expect(screen.getByText("👤 테스트맨"))
    .toBeInTheDocument();`;
const findByCode = `render(<UserName id={7} />);

// 나타날 때까지 기다림 (기본 1 초)
expect(await screen.findByText("👤 테스트맨"))
    .toBeInTheDocument();`;

export default function Lesson() {
    return (
        <>
            <Example n={1} title="버튼 누르기 - Counter" tryIt="직접 눌러 보고, 아래 테스트가 같은 일을 자동으로 하는 것을 비교. 터미널에서 npm test">
                <Counter />
                <Source code={counterTest} />
            </Example>
            <Example n={2} title="입력 + 콜백 - LoginForm" tryIt="'minsu' 로 로그인 → 에러, 'minsu@example.com' + '1234' → onLogin 이 받은 값. 테스트도 똑같이 함">
                <LoginDemo />
                <Source code={loginTest} />
            </Example>
            <Example n={3} title="비동기 - UserName (서버는 가짜로)" tryIt="99번 → 에러. 테스트는 진짜 서버 대신 vi.spyOn 으로 정해 둔 응답을 씀">
                <UserNameDemo />
                <Source code={userNameTest} />
            </Example>
            <Example n={4} title="함정: 나중에 나타나는 것을 getBy 로">
                <Compare wrong={<pre className="source">{getByCode}</pre>} right={<pre className="source">{findByCode}</pre>} wrongLabel="getByText" rightLabel="await findByText" />
            </Example>
            <Example n={5} title="직접 해 보기">
                <ol>
                    <li>
                        터미널에서 <code>npm run test:watch</code> 실행
                    </li>
                    <li>
                        <code>03_app/testing/Counter.tsx</code> 의 <code>c + 1</code> 을 <code>c + 2</code> 로 바꾸고 저장 → 테스트가 빨갛게 실패하는 것 확인 → 되돌리기
                    </li>
                    <li>
                        <code>Counter.test.tsx</code> 에 "초기화 버튼은 0 일 때도 0" 테스트를 직접 추가
                    </li>
                </ol>
            </Example>
        </>
    );
}
