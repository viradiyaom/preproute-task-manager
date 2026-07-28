import { Provider } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProtectedRoute from "components/auth/ProtectedRoute";
import AppShell from "components/layout/AppShell";
import Login from "screen/auth/Login";
import Dashboard from "screen/dashboard/Dashboard";
import CreateEditTest from "screen/test/CreateEditTest";
import AddQuestions from "screen/test/AddQuestions";
import PreviewPublish from "screen/test/PreviewPublish";
import { store } from "store";
import { ROUTES } from "utils/routes";

const App = () => (
  <Provider store={store}>
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
            <Route path={ROUTES.TEST_CREATE} element={<CreateEditTest />} />
            <Route path={ROUTES.TEST_EDIT} element={<CreateEditTest />} />
            <Route path={ROUTES.TEST_QUESTIONS} element={<AddQuestions />} />
            <Route path={ROUTES.TEST_PREVIEW} element={<PreviewPublish />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={4000} theme="light" />
    </BrowserRouter>
  </Provider>
);

export default App;
