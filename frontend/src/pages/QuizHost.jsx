import React, { useState, useContext, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { AuthContext } from "../context/authContext";
import useAuthRedirect from "../hooks/useAuthRedirect";
import {
  Button,
  Alert,
  Container,
  Card,
  Popover,
} from "react-bootstrap";
import { startSession } from "../services/session"; 

function QuizHost() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const { quiz_id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const handleStartSession = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await startSession(user.token, quiz_id); 
      const session = data.session;
      console.log("Session Data:", session); // Log the session data for debugging

     
      navigate(`/quiz/host/dashboard/${session}`); 

    } catch (err) {
      setError("Failed to start session. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const popoverTop = (
    <Popover id="popover-positioned-top">
      <small className="px-2">Copied!</small>
    </Popover>
  );

  if (!user) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="danger">
          You need to be logged in to host a quiz.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100">
      <Card className="shadow-sm p-4 w-100 mx-auto text-center" style={{ maxWidth: "600px" }}>
        {/* Header with Back Button and Title */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Back Button */}
          <Link to={`/quiz/${quiz_id}`} className="text-decoration-none">
            <Button
              variant="outline-danger"
              size="sm"
              className="d-flex align-items-center gap-2"
            >
              <i className="bi bi-arrow-left"></i> Back
            </Button>
          </Link>

          <Card.Title as="h3" className="mb-0 flex-grow-1 text-center">
            Host Your Quiz
          </Card.Title>

          <div style={{ visibility: "hidden" }}>
            <span>Placeholder</span>
          </div>
        </div>

        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          
              <p>Click the button below to start a new quiz session.</p>
              <div className="d-grid">
                <Button
                  variant="success"
                  size="lg"
                  onClick={handleStartSession}
                  disabled={loading}
                >
                  {loading ? "Starting Session..." : "Start Session"}
                </Button>
              </div>
          
          
        </Card.Body>
      </Card>
    </Container>
  );
}

export default QuizHost;