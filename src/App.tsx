/**
 * 레슨 목록 앱
 *  - 01_basic/, 02_hooks/, 03_app/, tasks/, solutions/ 안의 .tsx 파일을 자동으로 찾아서 왼쪽 목록에 넣는다
 *    (새 레슨 파일을 만들면 여기는 고칠 필요 없음)
 *  - 레슨 파일 규칙: export const meta: LessonMeta  +  export default function 레슨컴포넌트
 *  - 주소 끝의 #/01_basic/basic_useState 로 지금 보고 있는 레슨을 기억 (새로고침해도 유지)
 */
import { useEffect, useState, type ComponentType } from "react";
import type { LessonMeta } from "./lesson-kit";

type LessonModule = { default: ComponentType; meta: LessonMeta };

// tasks/ 는 내가 푸는 과제 (저장하면 바로 화면에), solutions/ 는 풀이. 하위 폴더(tests/ 등)는 목록에 안 들어감
const modules = import.meta.glob<LessonModule>(["../0*_*/*.tsx", "../tasks/*.tsx", "../solutions/*.tsx"], { eager: true });
const sources = import.meta.glob<string>(["../0*_*/*.tsx", "../tasks/*.tsx", "../solutions/*.tsx"], { eager: true, query: "?raw", import: "default" });

const folderOrder = ["01_basic", "02_hooks", "03_app", "tasks", "solutions"];

type Lesson = { id: string; folder: string; file: string; meta: LessonMeta; Component: ComponentType; source: string };

const lessons: Lesson[] = Object.entries(modules)
    .map(([path, mod]) => {
        const [, folder, file] = path.match(/\.\.\/(.+?)\/(.+)\.tsx$/)!;
        return { id: `${folder}/${file}`, folder, file, meta: mod.meta, Component: mod.default, source: sources[path] };
    })
    .sort((a, b) => folderOrder.indexOf(a.folder) - folderOrder.indexOf(b.folder) || a.meta.order - b.meta.order);

const folders = [...new Set(lessons.map(l => l.folder))];

const currentId = () => decodeURIComponent(window.location.hash.replace(/^#\//, ""));

export default function App() {
    const [selectedId, setSelectedId] = useState(() => currentId() || lessons[0]?.id);
    const [showCode, setShowCode] = useState(false);

    // 브라우저 뒤로 가기 / 주소 직접 수정에도 따라가기
    useEffect(() => {
        const onHash = () => setSelectedId(currentId());
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, []);

    const lesson = lessons.find(l => l.id === selectedId) ?? lessons[0];

    const open = (id: string) => {
        window.location.hash = `/${id}`;
        setSelectedId(id);
        setShowCode(false);
    };

    return (
        <div className="layout">
            <nav className="sidebar">
                <h1>React 공부</h1>
                {folders.map(folder => (
                    <div key={folder}>
                        <h2>{folder}</h2>
                        <ul>
                            {lessons.filter(l => l.folder === folder).map(l => (
                                <li key={l.id}>
                                    <button className={l.id === lesson?.id ? "active" : ""} onClick={() => open(l.id)}>
                                        {l.meta.order}. {l.meta.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            <main className="content">
                {lesson ? (
                    <>
                        <header className="lesson-header">
                            <div className="lesson-path">{lesson.folder}/{lesson.file}.tsx</div>
                            <h2>{lesson.meta.title}</h2>
                            <p>{lesson.meta.summary}</p>
                            <button className="code-toggle" onClick={() => setShowCode(v => !v)}>
                                {showCode ? "실행 화면 보기" : "코드 보기"}
                            </button>
                        </header>
                        {/* key 를 바꾸면 레슨을 옮길 때 예제 state 가 처음부터 다시 시작됨 */}
                        {showCode ? <pre className="source">{lesson.source}</pre> : <lesson.Component key={lesson.id} />}
                    </>
                ) : (
                    <p>01_basic 폴더에 레슨 파일이 없어요.</p>
                )}
            </main>
        </div>
    );
}
