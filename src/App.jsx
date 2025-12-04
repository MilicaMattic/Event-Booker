import { lazy, Suspense } from "react";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import PrivateRoute from "./components/PrivateRoute";
import PublicLayout from "./layouts/PublicLayout";
import EmsLayout from "./layouts/EmsLayout";

const HomePage = lazy(() => import("./pages/HomePage"));
const MostVisitedPage = lazy(() => import("./pages/MostVisitedPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const EmsHomePage = lazy(() => import("./pages/ems/EmsHomePage"));
const EmsCategoriesPage = lazy(() => import("./pages/ems/EmsCategoriesPage"));
const EmsEventsPage = lazy(() => import("./pages/ems/EmsEventsPage"));
const UserManagementPage = lazy(() => import("./pages/ems/UserManagementPage"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const EventDetailsPage = lazy(() => import("./pages/EventDetailsPage"));
const TagPage = lazy(() => import("./pages/TagPage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));

function App() {
  return (
    <>
      <div className="app">
        <Router>
          <div className="app-container">
            <main className="main-content">
              <Routes>
                {/* Javna platforma */}
                <Route path="/" element={<PublicLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="mostVisited" element={<MostVisitedPage />} />
                  <Route
                    path="category/:categoryId"
                    element={<CategoryPage />}
                  />
                  <Route>
                    <Route path="/event/tag/:tagId" element={<TagPage />} />
                    <Route></Route>
                    <Route path="/event/:id" element={<EventDetailsPage />} />
                    <Route path="search" element={<SearchPage />} />
                  </Route>
                </Route>

                <Route path="/login" element={<LoginPage />} />

                {/* EMS (zasticene rute) */}
                <Route
                  path="/ems"
                  element={
                    <PrivateRoute>
                      <EmsLayout /> {/* roditelj, samo to je priv */}
                    </PrivateRoute>
                  }
                >
                  <Route index element={<EmsHomePage />} />
                  <Route path="categories" element={<EmsCategoriesPage />} />
                  <Route path="events" element={<EmsEventsPage />} />
                  <Route path="users" element={<UserManagementPage />} />
                </Route>
              </Routes>
            </main>
          </div>
        </Router>
      </div>
    </>
  );
}

export default App;
