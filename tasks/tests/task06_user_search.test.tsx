// 과제 06 검사: npm run test:task -- task06
// 서버(api.searchUsers)는 vi.spyOn 으로 가짜 응답을 정해 둠
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { api, type User } from "../../03_app/fake_api";
import { useDebounce, UserSearch } from "@target/task06_user_search";

const minsu: User = { id: 1, name: "민수", city: "서울" };
const jiyoung: User = { id: 2, name: "지영", city: "부산" };
const sleep = (ms: number) => act(() => new Promise(r => setTimeout(r, ms)));
const later = <T,>(value: T, ms: number) => new Promise<T>(r => setTimeout(() => r(value), ms));

describe("과제 06 useDebounce", () => {
    it("값이 바뀌어도 delay 동안은 옛날 값, 그 뒤에 새 값", async () => {
        const { result, rerender } = renderHook(({ v }) => useDebounce(v, 100), { initialProps: { v: "a" } });
        rerender({ v: "b" });
        expect(result.current).toBe("a");
        await waitFor(() => expect(result.current).toBe("b"));
    });
});

describe("과제 06 사용자 검색", () => {
    it("입력하자마자는 요청하지 않고, 0.3 초 뒤 한 번 요청해서 결과를 '이름 · 도시' 로 보여 준다", async () => {
        const spy = vi.spyOn(api, "searchUsers").mockResolvedValue([minsu]);
        const user = userEvent.setup();
        render(<UserSearch />);
        await user.type(screen.getByPlaceholderText("이름 검색"), "민");
        expect(spy).not.toHaveBeenCalled();
        expect(await screen.findByText("민수 · 서울")).toBeInTheDocument();
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith("민");
    });

    it("빠르게 여러 글자를 치면 마지막 글자로 한 번만 요청 (앞뒤 공백은 빼고)", async () => {
        const spy = vi.spyOn(api, "searchUsers").mockResolvedValue([minsu]);
        const user = userEvent.setup();
        render(<UserSearch />);
        await user.type(screen.getByPlaceholderText("이름 검색"), " 민수 ");
        await screen.findByText("민수 · 서울");
        await sleep(400);
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith("민수");
    });

    it("응답을 기다리는 동안 '⏳ 검색 중', 결과가 없으면 '결과 없음'", async () => {
        vi.spyOn(api, "searchUsers").mockImplementation(() => later([], 300));
        const user = userEvent.setup();
        render(<UserSearch />);
        await user.type(screen.getByPlaceholderText("이름 검색"), "zz");
        expect(await screen.findByText("⏳ 검색 중")).toBeInTheDocument();
        expect(await screen.findByText("결과 없음")).toBeInTheDocument();
        expect(screen.queryByText("⏳ 검색 중")).not.toBeInTheDocument();
    });

    it("빈 칸이면 요청하지 않고 아무것도 안 보인다 (지우면 이전 결과도 사라짐)", async () => {
        const spy = vi.spyOn(api, "searchUsers").mockResolvedValue([minsu]);
        const user = userEvent.setup();
        render(<UserSearch />);
        const input = screen.getByPlaceholderText("이름 검색");
        await user.type(input, "민");
        await screen.findByText("민수 · 서울");
        await user.clear(input);
        await user.type(input, "   ");
        await sleep(400);
        expect(spy).toHaveBeenCalledTimes(1);
        expect(screen.queryByText("민수 · 서울")).not.toBeInTheDocument();
        expect(screen.queryByText("결과 없음")).not.toBeInTheDocument();
    });

    it("늦게 온 옛날 응답은 무시한다", async () => {
        vi.spyOn(api, "searchUsers").mockImplementation(q => (q === "민" ? later([minsu], 600) : later([jiyoung], 50)));
        const user = userEvent.setup();
        render(<UserSearch />);
        const input = screen.getByPlaceholderText("이름 검색");
        await user.type(input, "민");
        await sleep(350); // "민" 요청이 나감 (0.6 초 뒤 응답)
        await user.clear(input);
        await user.type(input, "지");
        expect(await screen.findByText("지영 · 부산")).toBeInTheDocument();
        await sleep(500); // "민" 응답이 늦게 도착
        expect(screen.queryByText("민수 · 서울")).not.toBeInTheDocument();
        expect(screen.getByText("지영 · 부산")).toBeInTheDocument();
    });
});
