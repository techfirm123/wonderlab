
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "../components/layout/AppShell";
import DiscoverPage from "../features/discover/DiscoverPage";
import ExperiencePage from "../features/experience/ExperiencePage";
import SpacePage from "../features/spaces/SpacePage";
import { SpacesProvider } from "../features/spaces/SpacesContext";

export default function App() {
  return (
    <SpacesProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/discover" replace />} />

          <Route path="/discover" element={<DiscoverPage />} />
          <Route
            path="/explore"
            element={<ExperiencePage experience="explore" />}
          />
          <Route
            path="/create"
            element={<ExperiencePage experience="create" />}
          />
          <Route
            path="/accomplish"
            element={<ExperiencePage experience="accomplish" />}
          />

          <Route path="/spaces/:spaceId" element={<SpacePage />} />
          <Route
            path="*"
            element={<ExperiencePage experience="not-found" />}
          />
        </Route>
      </Routes>
    </SpacesProvider>
  );
}
