import React, { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { joinSession } from "../services/session";
import { Card, Form, Button, Container, Alert, Spinner } from "react-bootstrap";

const QuizJoinCompetition = () => {
  const { sessionId } = useParams(); // Get session ID from route
  const navigate = useNavigate();
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleJoinSession = async (e) => {
    e.preventDefault();

    if (!nickname.trim()) {
      setError("Please enter a valid nickname");
      return;
    }

    if (nickname.length < 3 || nickname.length > 15) {
      setError("Nickname must be between 3 and 15 characters");
      return;
    }

    if (!/^[a-zA-Z0-9]+$/.test(nickname)) {
      setError("Nickname can only contain letters and numbers");
      return;
    }

    try {
      // Send join request to backend
      setLoading(true);
      setError(""); // Clear any previous error
      const res = await joinSession(sessionId, nickname);

      // Navigate to live quiz screen or waiting room
      localStorage.setItem(`quiz_nickname_${sessionId}`, nickname); // Store nickname in local storage
      setLoading(false);
      navigate(`/quiz/play/${sessionId}`);
    } catch (err) {
      setLoading(false);
      console.error("Error joining session:", err);
      setError(err.response.data.detail || "Failed to join session. Please try again.");
      setTimeout(() => {
        setError(null);
      }, 5000);
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100">
      <Card className="shadow-sm mx-auto" style={{ maxWidth: "500px", width: "100%" }}>
        <Card.Header as="h5" className="text-center">
          Join Live Quiz
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleJoinSession}>
            <Form.Group className="mb-3">
              <Form.Label>Enter Nickname</Form.Label>
              <Form.Control
                type="text"
                placeholder="Your nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                isInvalid={!!error}
              />
              <Form.Control.Feedback type="invalid">
                {error}
              </Form.Control.Feedback>
              {error && (
                <Alert variant="danger" className="mt-3">
                  {error}
                </Alert>
              )}
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100">
              {loading ? (
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                />
              ) : (
                "Join Quiz Competition"
              )}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default QuizJoinCompetition;
