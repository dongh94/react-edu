/**
 * 03_app 레슨들이 같이 쓰는 가짜 서버
 *  - 실제 네트워크 없이, 메모리에 있는 데이터를 delay 뒤에 돌려줌 (진짜 fetch 처럼 Promise)
 *  - apiSettings.failNext = true 로 두면 다음 요청 하나가 실패함 (에러 처리 연습용)
 *  - 요청할 때마다 기록이 남고, useApiLog() 로 화면에 "몇 번 요청했는지" 보여 줄 수 있음
 *
 * 레슨 파일이 아니라서 (.ts) 왼쪽 목록에는 안 나옴
 */
import { useSyncExternalStore } from "react";

export type User = { id: number; name: string; city: string };
export type Post = { id: number; userId: number; title: string; body: string };
export type Todo = { id: number; text: string; done: boolean };
export type Message = { id: number; text: string };

const users: User[] = [
    { id: 1, name: "민수", city: "서울" },
    { id: 2, name: "지영", city: "부산" },
    { id: 3, name: "준호", city: "제주" },
];
const posts: Post[] = [
    { id: 1, userId: 1, title: "React 시작하기", body: "컴포넌트는 함수다." },
    { id: 2, userId: 2, title: "useEffect 를 덜 쓰는 법", body: "계산으로 되는 건 계산으로." },
    { id: 3, userId: 1, title: "TanStack Query 첫걸음", body: "서버 데이터는 캐시로." },
];
let todos: Todo[] = [
    { id: 1, text: "03_app 레슨 보기", done: false },
    { id: 2, text: "가짜 서버 이해하기", done: true },
];
let messages: Message[] = [{ id: 1, text: "안녕하세요!" }];
let nextId = 100;

export const apiSettings = {
    delay: 600,       // 응답까지 걸리는 시간 (ms)
    failNext: false,  // true 면 다음 요청 하나가 실패하고 다시 false 로
};

// ---- 요청 기록 (화면에서 구독할 수 있게) ----
let log: string[] = [];
const listeners = new Set<() => void>();
function record(name: string) {
    log = [...log, name];
    listeners.forEach(l => l());
}
/** 지금까지 보낸 요청 이름 목록. 바뀌면 다시 그려짐 */
export function useApiLog(): string[] {
    return useSyncExternalStore(
        l => {
            listeners.add(l);
            return () => listeners.delete(l);
        },
        () => log,
    );
}
export function clearApiLog() {
    log = [];
    listeners.forEach(l => l());
}

// ---- 응답 흉내 ----
function respond<T>(name: string, make: () => T, delay = apiSettings.delay): Promise<T> {
    record(name);
    const fail = apiSettings.failNext;
    apiSettings.failNext = false;
    return new Promise((resolve, reject) =>
        setTimeout(() => {
            if (fail) reject(new Error(`${name} 실패 (서버 오류 500)`));
            else {
                try {
                    resolve(structuredClone(make())); // 서버에서 온 것처럼 매번 새 객체
                } catch (e) {
                    reject(e);
                }
            }
        }, delay),
    );
}

function notFound(what: string): never {
    throw new Error(`${what} 없음 (404)`);
}

export const api = {
    getUsers: () => respond("getUsers", () => users),
    getUser: (id: number) => respond(`getUser(${id})`, () => users.find(u => u.id === id) ?? notFound(`${id}번 사용자`)),
    /** 이름에 q 가 들어간 사용자 (과제 6 용) */
    searchUsers: (q: string) => respond(`searchUsers(${q})`, () => users.filter(u => u.name.includes(q))),
    getPosts: () => respond("getPosts", () => posts),
    getPost: (id: number) => respond(`getPost(${id})`, () => posts.find(p => p.id === id) ?? notFound(`${id}번 글`)),
    getTodos: () => respond("getTodos", () => todos),
    addTodo: (text: string) =>
        respond("addTodo", () => {
            const todo = { id: nextId++, text, done: false };
            todos = [...todos, todo];
            return todo;
        }),
    toggleTodo: (id: number) =>
        respond(`toggleTodo(${id})`, () => {
            todos = todos.map(t => (t.id === id ? { ...t, done: !t.done } : t));
            return todos.find(t => t.id === id) ?? notFound(`${id}번 할 일`);
        }),
    getMessages: () => respond("getMessages", () => messages),
    sendMessage: (text: string) =>
        respond(
            "sendMessage",
            () => {
                const msg = { id: nextId++, text };
                messages = [...messages, msg];
                return msg;
            },
            1200, // 보내기는 일부러 더 느리게 (낙관적 업데이트 연습용)
        ),
    /** 아이디 중복 확인 (폼 레슨용): "admin" 과 "react" 는 이미 있음 */
    checkUsername: (name: string) => respond(`checkUsername(${name})`, () => !["admin", "react"].includes(name.toLowerCase()), 400),
};
