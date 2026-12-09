import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingLayout from "./components/layout/LandingLayout";
import WorkSpaceLayout from "./components/layout/WorkSpaceLayout";

const Home = lazy(() => import("./pages/Home"));
const Chat = lazy(() => import("./pages/Chat"));
const Upload = lazy(() => import("./pages/Upload"));

function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="grid min-h-screen place-items-center bg-[#050507] text-sm text-zinc-400">
            Loading Lumora...
          </div>
        }
      >
        <Routes>
          <Route element={<LandingLayout />}>
            <Route path="/" element={<Home />} />
          </Route>

          <Route element={<WorkSpaceLayout />}>
            <Route path="/chat" element={<Chat />} />
            <Route path="/upload" element={<Upload />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
