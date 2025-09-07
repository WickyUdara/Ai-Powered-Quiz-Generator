import { useEffect, useContext, useState } from "react";
import useAuthRedirect from "../hooks/useAuthRedirect";
import { AuthContext } from "../context/authContext";
import { Alert, Container, Row, Col, Dropdown, Button, Form } from "react-bootstrap";
import { useParams } from "react-router";
import { getSharedQuiz } from "../services/quizzes";
import QuizRenderer from "../components/QuizRenderer";
import QuizRendererView from "../components/QuizRenderView";
import QuizRenderInteractive from "../components/QuizRenderInteractive";

function QuizViewShared() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const { share_id } = useParams();

  const [mode, setMode] = useState("answer");
  const [quizData, setQuizData] = useState(null);
  const [password, setPassword] = useState(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        if (user == null) {
          throw new Error("User not authenticated.");
        }
        const quiz = await getSharedQuiz(user.token, share_id);
        setQuizData(quiz.quiz);
        setPassword(quiz.password);
      } catch (err) {
        console.error("Error fetching quiz:", err);
        setError(err.response.data.detail || "Failed to load quiz. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [user, share_id]);

  if (user == null) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="danger" className="text-center">
          User not authenticated. Please login to view quizzes.
        </Alert>
      </Container>
    );
  }

  if (password) {
    return (
      <Container className="mt-5 pt-5">
        <h2 className="text-center mb-3">Shared Quiz</h2>
        <Alert variant="warning" className="text-center">
          This quiz is password protected. Please contact the quiz owner for the
          password.
        </Alert>
        <Form.Group className="mb-3" controlId="formBasicPassword">
          <Form.Label>Enter Password</Form.Label>
          <Form.Control
            type="password"
            placeholder="Password"
            value={passwordInput}
            onChange={(e) => {
              setPasswordInput(e.target.value);
              setPasswordError(null);
            }}
          />
          {passwordError && (
            <div>
            <small className="text-danger">
              {passwordError}
            </small>
            </div>
          )}

          <Button
            variant="primary"
            className="mt-3"
            onClick={() => {
              if (passwordInput === password) {
                setPassword(null);
                setPasswordInput("");
              } else {
                setPasswordError("Incorrect password. Please try again.");
              }
            }}
          >
            Unlock Quiz
          </Button>
        </Form.Group>
      </Container>
    );
  }

  return (
    <Container className="mt-5 pt-5">
      <h2 className="text-center mb-3">Shared Quiz</h2>
      {loading && (
        <Alert variant="info" className="text-center">
          Loading quiz...
        </Alert>
      )}
      {error && (
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      )}
      {quizData && (
        <>
          <div className="mb-4 d-flex justify-content-md-end justify-content-center">
            <Dropdown onSelect={(selectedMode) => setMode(selectedMode)}>
              <Dropdown.Toggle variant="primary" id="dropdown-basic">
                <i className="bi bi-check2-square"></i>{" "}
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Dropdown.Toggle>

              <Dropdown.Menu>
                {/* View Option */}
                <Dropdown.Item eventKey="view">
                  <i className="bi bi-eye"></i> View
                </Dropdown.Item>

                {/* Answer Option */}
                <Dropdown.Item eventKey="answer">
                  <i className="bi bi-chat-square-text"></i> Answer
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
          <Row>
            <Col xs={12}>
              {mode === "view" && <QuizRendererView quizData={quizData} />}
              {mode === "answer" && (
                <QuizRenderInteractive quizData={quizData} />
              )}
            </Col>
          </Row>
        </>
      )}

      {!quizData && !loading && (
        <Alert variant="warning" className="text-center">
          Quiz Unavailable.
        </Alert>
      )}
    </Container>
  );
}

export default QuizViewShared;
