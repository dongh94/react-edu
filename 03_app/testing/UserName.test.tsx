// 비동기: 나중에 나타나는 것은 findBy (기다려 줌). 서버는 vi.spyOn 으로 가짜 응답을 정해 둠
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { api } from "../fake_api";
import { UserName } from "./UserName";

describe("UserName", () => {
    it("불러오는 동안 ⏳, 오면 이름", async () => {
        vi.spyOn(api, "getUser").mockResolvedValue({ id: 7, name: "테스트맨", city: "어딘가" });
        render(<UserName id={7} />);

        expect(screen.getByText("⏳ 불러오는 중")).toBeInTheDocument(); // 바로 보이는 것: getBy
        expect(await screen.findByText("👤 테스트맨")).toBeInTheDocument(); // 나중에 보이는 것: findBy
        expect(api.getUser).toHaveBeenCalledWith(7);
    });

    it("실패하면 에러 메시지", async () => {
        vi.spyOn(api, "getUser").mockRejectedValue(new Error("서버 오류"));
        render(<UserName id={1} />);

        expect(await screen.findByRole("alert")).toHaveTextContent("서버 오류");
    });
});
