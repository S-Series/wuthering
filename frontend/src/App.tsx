import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/_Layout/Layout";
import Home from "@/pages/Home";
import Card from "@/pages/Card/index";
import Characters from "@/pages/Characters";
import Profile from "./pages/Profile";
import Board from "@/pages/Board";
import BoardDetail from "@/pages/BoardDetail";
import BoardEditor from "@/pages/BoardEditor";

import DragDebugPage from "./pages/Debug";
import OcrServerWatcher from "@/components/features/OcrServerWatcher";
import OcrCropTest from "@/pages/OcrCropTest";
import LiveOcr from "@/pages/LiveOcr";
import Dev from "@/pages/Dev";
import DevAnalystic from "@/pages/DevAnalystic";
import SiteTooltipLayer from "@/components/common/SiteTooltipLayer";

export default function App() {
  return (
    <>
      <OcrServerWatcher />
      <SiteTooltipLayer />
      <Routes>
        <Route path="/test" element={<Navigate to="/dev/ocr" replace />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/characters" element={<Characters />} />
          <Route path="/card" element={<Card />} />
          <Route path="/card/:characterId" element={<Card />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/board" element={<Board />} />
          <Route path="/board/write" element={<BoardEditor />} />
          <Route path="/board/:postId/edit" element={<BoardEditor />} />
          <Route path="/board/:postId" element={<BoardDetail />} />

          {import.meta.env.DEV && <Route path="/debug" element={<DragDebugPage />} />}
          <Route path="/dev" element={<Dev />}>
            <Route path="test" element={<Navigate to="/dev/ocr" replace />} />
            <Route path="ocr" element={<OcrCropTest />} />
            <Route path="live-ocr" element={<LiveOcr />} />
            <Route path="analystic" element={<DevAnalystic />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
