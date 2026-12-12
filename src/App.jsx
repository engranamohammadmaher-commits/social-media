import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import AuthPage from "./pages/AuthPage";
import ChangePassword from "./pages/ChangePassword";
import Feed from "./pages/Feed";
import PostDetails from "./pages/PostDetails";
import Profile from "./pages/Profile";

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5]">
      <p className="text-sm font-bold text-slate-500">Loading Route Posts...</p>
    </div>
  );
}

function Protected({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <Loading />;
  if (!token) return <Navigate to="/auth" replace />;
  return children;
}

function GuestOnly({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <Loading />;
  if (token) return <Navigate to="/feed" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/auth"
        element={
          <GuestOnly>
            <AuthPage />
          </GuestOnly>
        }
      />
      <Route
        path="/feed"
        element={
          <Protected>
            <Feed />
          </Protected>
        }
      />
      <Route
        path="/posts/:postId"
        element={
          <Protected>
            <PostDetails />
          </Protected>
        }
      />
      <Route
        path="/profile"
        element={
          <Protected>
            <Profile />
          </Protected>
        }
      />
      <Route
        path="/settings/password"
        element={
          <Protected>
            <ChangePassword />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/feed" replace />} />
    </Routes>
  );
}
