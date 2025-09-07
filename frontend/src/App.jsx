import { Routes, Route } from "react-router";
import { useContext } from "react";

import { AuthContext } from "./context/authContext";

import NavBarGuest from "./components/NavBarGuest";
import NavBarUser from "./components/NavBarUser";

import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import QuizGenerator from "./pages/QuizGenerator";
import QuizView from "./pages/QuizView";
import QuizShare from "./pages/QuizShare";
import QuizExport from "./pages/QuizExport";
import QuizViewShared from "./pages/QuizViewShared";
import Quizzes from "./pages/Quizzes";
import NotFound from "./pages/NotFound";
import Sources from "./pages/Sources";
import QuizHost from "./pages/QuizHost";
import QuizJoinCompetition from "./pages/QuizJoinCompetition";
import QuizHostDashboard from "./pages/QuizHostDashboard";
import QuizPlayCompetition from "./pages/QuizPlayCompetition";
import Competitions from "./pages/Competitions";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function App() {
  const { user } = useContext(AuthContext);

  return (
    <>
    {user ? <NavBarUser /> : <NavBarGuest />} 
    <Routes>        
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/quizzes" element={<Quizzes />} />
        <Route path="/uploads" element={<Sources />} />
        <Route path="/generate-quiz/:upload_data_id" element={<QuizGenerator />} />
        <Route path="/quiz/:quiz_id" element={<QuizView />} />
        <Route path="/quiz/share/:quiz_id" element={<QuizShare />} />
        <Route path="/quiz/export/:quiz_id" element={<QuizExport />} />
        <Route path="/shared/quiz/:share_id" element={<QuizViewShared />} />
        <Route path="/quiz/host/:quiz_id" element={<QuizHost />} />
        <Route path="/quiz/join/:sessionId" element={<QuizJoinCompetition />} />
        <Route path="/quiz/play/:sessionId" element={<QuizPlayCompetition />} />
        <Route path="/quiz/host/dashboard/:sessionId" element={<QuizHostDashboard />} />
        <Route path="/competition" element={<Competitions />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  )
}

export default App
