// 과제 07 검사: npm run test:task -- task07
// 서버는 테스트 안의 배열로 흉내 (api 함수들을 vi.spyOn 으로 바꿔 끼움)
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api, type Todo } from "../../03_app/fake_api";
import { TodoBoard } from "@target/task07_query_todos";

let db: Todo[];
const later = <T,>(make: () => T, ms = 50) => new Promise<T>(r => setTimeout(() => r(make()), ms));

beforeEach(() => {
    db = [
        { id: 1, text: "우유 사기", done: false },
        { id: 2, text: "운동", done: true },
    ];
    vi.spyOn(api, "getTodos").mockImplementation(() => later(() => structuredClone(db)));
    vi.spyOn(api, "addTodo").mockImplementation(text =>
        later(() => {
            const todo = { id: db.length + 1, text, done: false };
            db = [...db, todo];
            return todo;
        }, 200),
    );
    vi.spyOn(api, "toggleTodo").mockImplementation(id =>
        later(() => {
            db = db.map(t => (t.id === id ? { ...t, done: !t.done } : t));
            return db.find(t => t.id === id)!;
        }),
    );
});

function renderBoard() {
    // 테스트마다 새 캐시. 실패해도 다시 시도하지 않게
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={client}>
            <TodoBoard />
        </QueryClientProvider>,
    );
}

describe("과제 07 서버 할 일 목록", () => {
    it("불러오는 동안 '⏳ 불러오는 중', 오면 목록과 '완료 1 / 전체 2'", async () => {
        renderBoard();
        expect(screen.getByText("⏳ 불러오는 중")).toBeInTheDocument();
        expect(await screen.findByLabelText("우유 사기")).not.toBeChecked();
        expect(screen.getByLabelText("운동")).toBeChecked();
        expect(screen.getByText("완료 1 / 전체 2")).toBeInTheDocument();
    });

    it("불러오기가 실패하면 '⚠️ 불러오기 실패'", async () => {
        vi.spyOn(api, "getTodos").mockRejectedValue(new Error("500"));
        renderBoard();
        expect(await screen.findByText("⚠️ 불러오기 실패")).toBeInTheDocument();
    });

    it("추가: 저장하는 동안 버튼은 '추가 중…'(비활성), 끝나면 목록에 생기고 입력칸이 비워짐", async () => {
        const user = userEvent.setup();
        renderBoard();
        await screen.findByLabelText("우유 사기");
        await user.type(screen.getByPlaceholderText("새 할 일"), "빵 사기");
        await user.click(screen.getByRole("button", { name: "추가" }));
        expect(screen.getByRole("button", { name: "추가 중…" })).toBeDisabled();
        expect(await screen.findByLabelText("빵 사기")).toBeInTheDocument();
        expect(vi.mocked(api.addTodo).mock.calls[0]?.[0]).toBe("빵 사기"); // 첫 번째 인자만 확인 (mutationFn 은 두 번째 인자도 받음)
        expect(screen.getByPlaceholderText("새 할 일")).toHaveValue("");
        expect(screen.getByText("완료 1 / 전체 3")).toBeInTheDocument();
    });

    it("빈 칸은 추가하지 않는다", async () => {
        const user = userEvent.setup();
        renderBoard();
        await screen.findByLabelText("우유 사기");
        await user.type(screen.getByPlaceholderText("새 할 일"), "   {Enter}");
        expect(api.addTodo).not.toHaveBeenCalled();
    });

    it("체크하면 서버에 toggleTodo 를 보내고, 다시 불러온 목록이 보인다", async () => {
        const user = userEvent.setup();
        renderBoard();
        await user.click(await screen.findByLabelText("우유 사기"));
        expect(vi.mocked(api.toggleTodo).mock.calls[0]?.[0]).toBe(1);
        await waitFor(() => expect(screen.getByLabelText("우유 사기")).toBeChecked());
        expect(screen.getByText("완료 2 / 전체 2")).toBeInTheDocument();
    });
});
