// 과제 04 검사: npm run test:task -- task04
// 가짜 시계(vi.useFakeTimers)로 1 초를 기다리지 않고 바로 흘려보냄
// setInterval 만 가짜로 (클릭을 흉내 내는 userEvent 는 진짜 setTimeout 을 씀)
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Stopwatch } from "@target/task04_stopwatch";

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
});
afterEach(() => {
    vi.useRealTimers();
});

function setup() {
    const user = userEvent.setup();
    const view = render(<Stopwatch />);
    const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));
    const button = (name: string) => screen.getByRole("button", { name });
    return { user, view, tick, button };
}

describe("과제 04 랩 스톱워치", () => {
    it("처음에는 0.0초, 시작 버튼, 기록 버튼은 비활성", () => {
        const { button } = setup();
        expect(screen.getByText("0.0초")).toBeInTheDocument();
        expect(button("시작")).toBeInTheDocument();
        expect(button("기록")).toBeDisabled();
    });

    it("시작하고 1 초 지나면 1.0초, 버튼 글자는 '정지'", async () => {
        const { user, tick, button } = setup();
        await user.click(button("시작"));
        tick(1000);
        expect(screen.getByText("1.0초")).toBeInTheDocument();
        expect(button("정지")).toBeInTheDocument();
    });

    it("정지하면 멈추고, 다시 시작하면 이어서 센다", async () => {
        const { user, tick, button } = setup();
        await user.click(button("시작"));
        tick(500);
        await user.click(button("정지"));
        tick(2000);
        expect(screen.getByText("0.5초")).toBeInTheDocument();
        await user.click(button("시작"));
        tick(300);
        expect(screen.getByText("0.8초")).toBeInTheDocument();
    });

    it("기록을 누르면 '번호. 시간' 이 오래된 것부터 쌓인다", async () => {
        const { user, tick, button } = setup();
        await user.click(button("시작"));
        tick(1200);
        await user.click(button("기록"));
        tick(800);
        await user.click(button("기록"));
        const laps = screen.getAllByRole("listitem").map(li => li.textContent);
        expect(laps).toEqual(["1. 1.2초", "2. 2.0초"]);
    });

    it("초기화하면 멈추고 0.0초, 기록도 지워짐", async () => {
        const { user, tick, button } = setup();
        await user.click(button("시작"));
        tick(700);
        await user.click(button("기록"));
        await user.click(button("초기화"));
        tick(1000);
        expect(screen.getByText("0.0초")).toBeInTheDocument();
        expect(screen.queryAllByRole("listitem")).toHaveLength(0);
        expect(button("시작")).toBeInTheDocument();
    });

    it("화면에서 사라지면(언마운트) 타이머도 정리된다", async () => {
        const { user, view, button } = setup();
        await user.click(button("시작"));
        view.unmount();
        expect(vi.getTimerCount()).toBe(0);
    });
});
