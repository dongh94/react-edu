// 모든 테스트 파일보다 먼저 실행됨 (vite.config.ts 의 test.setupFiles)
import "@testing-library/jest-dom/vitest"; // expect(…).toBeInTheDocument() 같은 화면용 검사 추가
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup()); // 테스트마다 그린 화면 지우기
