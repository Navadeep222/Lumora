import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingLayout from "./components/layout/LandingLayout";
import WorkSpaceLayout from "./components/layout/WorkSpaceLayout";

import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Upload from "./pages/Upload";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LandingLayout />}>
          <Route path="/" element={<Home />} />
        </Route>

        <Route element={<WorkSpaceLayout />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/upload" element={<Upload />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
