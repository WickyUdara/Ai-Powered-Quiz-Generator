import React, { useState, useEffect, useRef, useContext } from "react";
import { useParams, useNavigate } from "react-router";
import { getSession, QuizWebSocketService } from "../services/session";
import { QRCodeCanvas } from "qrcode.react";
import useAuthRedirect from "../hooks/useAuthRedirect";
import { AuthContext } from "../context/authContext";
import {
  Form,
  Button,
  Card,
  Container,
  Alert,
  ListGroup,
  ProgressBar,
  Spinner,
  Badge,
  Modal,
  OverlayTrigger,
  Popover,
} from "react-bootstrap";

const QuizHostDashboard = () => {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [quizState, setQuizState] = useState({
    status: "waiting", // waiting, in_progress, completed
    currentQuestion: null,
    currentQuestionIndex: 0,
    participants: [],
    leaderboard: [],
    timer: 30,
    timeLeft: 0,
    connectionStatus: "connecting", // connecting, connected, disconnected
    showTimerModal: false,
    customTimer: 30,
    endedEarly: false,
  });
  const [loading, setLoading] = useState(true);
  const [quizId, setQuizId] = useState(null);
  const [error, setError] = useState(null);
  const wsService = useRef(null);
  const timerRef = useRef(null);
  const questionEndRef = useRef(null);
  const [nextQuestionCountdown, setNextQuestionCountdown] = useState(10);
  const [nextQuestionAuto, setNextQuestionAuto] = useState(true);
  const nextQuestionTimerRef = useRef(null);

  // Initialize WebSocket connection
  useEffect(() => {
    const initializeWebSocket = async () => {
      try {
        wsService.current = new QuizWebSocketService(sessionId, "host", "Host");
        setQuizState((prev) => ({ ...prev, connectionStatus: "connecting" }));

        await wsService.current.connect();
        setQuizState((prev) => ({ ...prev, connectionStatus: "connected" }));

        // Set up message handlers
        wsService.current.on("participants_update", (message) => {
          setQuizState((prev) => ({
            ...prev,
            participants: message.participants.map((p) => ({
              id: p.user_id,
              nickname: p.nickname,
            })),
          }));
        });

        wsService.current.on("user_joined", (message) => {
          setQuizState((prev) => {
            // Check if participant already exists
            const exists = prev.participants.some(
              (p) => p.id === message.user_id
            );
            if (!exists) {
              return {
                ...prev,
                participants: [
                  ...prev.participants,
                  {
                    id: message.user_id,
                    nickname: message.nickname,
                  },
                ],
              };
            }
            return prev;
          });
        });

        wsService.current.on("user_left", (message) => {
          setQuizState((prev) => ({
            ...prev,
            participants: prev.participants.filter(
              (p) => p.id !== message.user_id
            ),
          }));
        });

        wsService.current.on("timer_updated", (message) => {
          setQuizState((prev) => ({
            ...prev,
            timer: message.duration,
            showTimerModal: false,
          }));
        });

        wsService.current.on("leaderboard", (message) => {
          setQuizState((prev) => ({
            ...prev,
            leaderboard: message.leaderboard,
          }));
        });

        wsService.current.on("quiz_completed", (message) => {
          clearInterval(timerRef.current);
          setQuizState((prev) => ({
            ...prev,
            status: "completed",
            leaderboard: message.leaderboard,
            timeLeft: 0,
            ...(message.ended_early && {
              endedEarly: true,
            }),
          }));
        });

        wsService.current.on("question", (message) => {
          setQuizState((prev) => ({
            ...prev,
            currentQuestion: message.question,
            currentQuestionIndex: message.question_index,
            timer: message.timer,
            timeLeft: message.timer,
            status: "in_progress",
          }));
          startTimer(message.timer);

          // Scroll to question when it changes
          if (questionEndRef.current) {
            questionEndRef.current.scrollIntoView({ behavior: "smooth" });
          }
        });
      } catch (err) {
        console.error("WebSocket connection failed:", err);
        setError(
          "Failed to connect to the quiz session. Please refresh the page."
        );
        setQuizState((prev) => ({ ...prev, connectionStatus: "disconnected" }));
      }
    };

    getSession(sessionId)
      .then((data) => {
        if (data) {
          setQuizId(data.quiz_id);
          if (data.status === "completed") {
            const leaderboard = data.participants
              .filter(
                (item) =>
                  typeof item === "object" &&
                  item !== null &&
                  "nickname" in item &&
                  "score" in item
              )
              .sort((a, b) => b.score - a.score);
            setQuizState((prev) => ({
              ...prev,
              status: "completed",
              leaderboard: leaderboard,
              endedEarly: data.ended_early,
              participants: data.participants,
            }));
          } else if (data.status === "in_progress") {
            endQuiz();
            // const leaderboard = data.participants
            //   .filter(
            //     (item) =>
            //       typeof item === "object" &&
            //       item !== null &&
            //       "nickname" in item &&
            //       "score" in item
            //   )
            //   .sort((a, b) => b.score - a.score);
            // const currentQuestion = data.quiz.quiz[data.current_question_index];
            // setQuizState((prev) => ({
            //   ...prev,
            //   status: "in_progress",
            //   currentQuestion: currentQuestion,
            //   currentQuestionIndex: data.current_question_index,
            //   timer: data.timer_per_question,
            //   timeLeft: data.timer_per_question,
            //   customTimer: data.timer_per_question,
            //   leaderboard: leaderboard,
            //   participants: data.participants,
            // }));
            // startTimer(data.time_left);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch session data:", err);
        setError("Failed to fetch session data. Please refresh the page.");
        setQuizState((prev) => ({ ...prev, connectionStatus: "disconnected" }));
        setLoading(false);
      });

    initializeWebSocket();

    return () => {
      if (wsService.current) {
        wsService.current.disconnect();
      }
      clearInterval(timerRef.current);
    };
  }, [sessionId]);

  useEffect(() => {
    if (
      quizState.status === "in_progress" &&
      quizState.timeLeft <= 0 &&
      nextQuestionAuto == true
    ) {
      // Start the 10-second countdown when time expires
      setNextQuestionCountdown(10);
      nextQuestionTimerRef.current = setInterval(() => {
        setNextQuestionCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(nextQuestionTimerRef.current);
            nextQuestion(); // Automatically go to next question
            return 10;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (nextQuestionTimerRef.current) {
        clearInterval(nextQuestionTimerRef.current);
      }
    };
  }, [quizState.timeLeft, quizState.status, nextQuestionAuto]);

  const startTimer = (duration) => {
    clearInterval(timerRef.current);
    let timeLeft = duration;

    setQuizState((prev) => ({
      ...prev,
      timeLeft,
    }));

    timerRef.current = setInterval(() => {
      timeLeft -= 1;
      setQuizState((prev) => ({
        ...prev,
        timeLeft,
      }));

      if (timeLeft <= 0) {
        clearInterval(timerRef.current);
      }
    }, 1000);
  };

  const startQuiz = () => {
    if (wsService.current) {
      wsService.current.startQuiz();
      setQuizState((prev) => ({
        ...prev,
        status: "in_progress",
      }));
    }
  };

  const nextQuestion = () => {
    if (nextQuestionTimerRef.current) {
      clearInterval(nextQuestionTimerRef.current);
    }

    if (wsService.current) {
      wsService.current.nextQuestion();
    }

    setNextQuestionCountdown(10);
  };

  const handleSetTimer = async () => {
    if (wsService.current) {
      try {
        // Send the timer update to the server
        wsService.current.setTimer(quizState.customTimer);

        // Update local state immediately for better UX
        setQuizState((prev) => ({
          ...prev,
          timer: quizState.customTimer,
          showTimerModal: false,
        }));

        // Add a success message
        setError(null);
      } catch (err) {
        console.error("Failed to set timer:", err);
        setError("Failed to update timer. Please try again.");
      }
    }
  };

  const endQuiz = () => {
    if (wsService.current) {
      wsService.current.endQuiz();
      setQuizState((prev) => ({
        ...prev,
        status: "completed",
        timeLeft: 0, // Immediately stop the timer
      }));
      clearInterval(timerRef.current);
    }
  };

  const popoverTop = (
    <Popover id="popover-positioned-top">
      <small className="px-2">Copied!</small>
    </Popover>
  );

  const QRCodeGenerator = ({ link }) => {
    return (
      <div
        style={{ textAlign: "center", marginTop: "2rem", marginBottom: "2rem" }}
      >
        <h2>Scan the QR Code to Join</h2>
        <QRCodeCanvas
          className="border border-2 rounded p-1"
          value={link} // The URL or string to encode
          size={256} // Size of the QR code
          bgColor={"#ffffff"} // Background color
          fgColor={"#000000"} // Foreground (code) color
          level={"H"} // Error correction level
          imageSettings={{
            src: "", // Optional icon inside QR code
            height: 40,
            width: 40,
            excavate: true, // Cut out space for the image
          }}
        />
      </div>
    );
  };

  const getLeaderboardWithRanks = () => {
    // First, sort by score descending
    const sorted = quizState.leaderboard;

    const ranked = [];
    let currentRank = 1;
    let currentScore = null;

    for (let i = 0; i < sorted.length; i++) {
      const player = sorted[i];

      if (i === 0 || player.score !== currentScore) {
        currentRank = i + 1; // Set new rank
      }

      ranked.push({
        ...player,
        rank: currentRank,
      });

      currentScore = player.score;
    }

    return ranked;
  };

  return (
    <Container className="mt-5 pt-5 mb-5">
      {loading ? (
        <Alert variant="info" className="text-center">
          Loading Quiz Competition...
        </Alert>
      ) : (
        <Card className="shadow">
          <Card.Header
            as="h4"
            className="d-flex justify-content-between align-items-center"
          >
            <div>
              Quiz Session Dashboard
              <Badge bg="secondary" className="ms-2">
                {sessionId.substring(0, 8)}...
              </Badge>
            </div>
            <div>
              {quizState.connectionStatus === "connecting" && (
                <Spinner animation="border" size="sm" className="me-2" />
              )}
              <Badge
                bg={
                  quizState.connectionStatus === "connected"
                    ? "success"
                    : quizState.connectionStatus === "disconnected"
                    ? "danger"
                    : "warning"
                }
              >
                {quizState.connectionStatus === "connected"
                  ? "Connected"
                  : quizState.connectionStatus === "disconnected"
                  ? "Disconnected"
                  : "Connecting"}
              </Badge>
            </div>
          </Card.Header>

          <Card.Body>
            {error && (
              <Alert
                variant="danger"
                className="d-flex justify-content-between align-items-center"
              >
                <span>{error}</span>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={() => window.location.reload()}
                >
                  Refresh Page
                </Button>
              </Alert>
            )}

            {quizState.connectionStatus === "disconnected" && (
              <Alert variant="danger">
                Connection lost. Please refresh the page to reconnect.
              </Alert>
            )}

            <div className="d-flex justify-content-between mb-4 flex-wrap">
              <div className="mb-2">
                <strong>Status:</strong>{" "}
                <Badge
                  bg={
                    quizState.status === "waiting"
                      ? "info"
                      : quizState.status === "in_progress"
                      ? "warning"
                      : "success"
                  }
                >
                  {quizState.status === "waiting"
                    ? "Waiting"
                    : quizState.status === "in_progress"
                    ? "In Progress"
                    : "Completed"}
                </Badge>
              </div>

              <div className="mb-2">
                <strong>Participants:</strong> {quizState.participants.length}
              </div>
            </div>

            {quizState.status === "waiting" && (
              <>
                <Alert variant="info" className="text-center">
                  <h5>Waiting for players to join...</h5>
                  <p className="mb-0">Share the join link with participants</p>
                </Alert>
                <Alert variant="warning" className="text-center">
                  <p className="mb-0">
                    Please do not close or refresh the window until the quiz
                    competition is finished.
                  </p>
                </Alert>
                <Button
                  variant="primary"
                  className="mb-3 w-100"
                  onClick={() =>
                    setQuizState((prev) => ({ ...prev, showTimerModal: true }))
                  }
                >
                  <i className="bi bi-clock"></i> Set Question Timer
                </Button>
                <div className="d-flex align-items-center border rounded text-start ps-3 py-2 mb-3">
                  <span
                    className="flex-grow-1 text-truncate"
                    title={`${window.location.origin}/quiz/join/${sessionId}`}
                    style={{ maxWidth: "calc(100% - 40px)" }}
                  >
                    {`${window.location.origin}/quiz/join/${sessionId}`}
                  </span>

                  <OverlayTrigger
                    trigger="click"
                    placement="top"
                    overlay={popoverTop}
                  >
                    <div
                      role="button"
                      className="ms-2"
                      onClick={() =>
                        navigator.clipboard.writeText(
                          `${window.location.origin}/quiz/join/${sessionId}`
                        )
                      }
                    >
                      <i className="bi bi-clipboard2"></i>
                    </div>
                  </OverlayTrigger>
                </div>

                {/* QR Code Generator for mobile users */}
                <QRCodeGenerator
                  link={`${window.location.origin}/quiz/join/${sessionId}`}
                />

                <ListGroup className="mb-4">
                  <ListGroup.Item
                    style={{ backgroundColor: "rgb(222 226 230 / 5%)" }}
                  >
                    <strong>
                      Participants ({quizState.participants.length})
                    </strong>
                  </ListGroup.Item>
                  {quizState.participants.length > 0 ? (
                    quizState.participants.map((p, i) => (
                      <ListGroup.Item key={i}>
                        <i className="bi bi-person-fill me-2"></i>
                        {p.nickname}
                      </ListGroup.Item>
                    ))
                  ) : (
                    <ListGroup.Item className="text-muted">
                      No participants yet
                    </ListGroup.Item>
                  )}
                </ListGroup>

                <div className="d-grid gap-2">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={startQuiz}
                    disabled={
                      quizState.participants.length === 0 ||
                      quizState.connectionStatus !== "connected"
                    }
                  >
                    {quizState.participants.length === 0
                      ? "Waiting for participants..."
                      : "Start Quiz"}
                  </Button>
                </div>
              </>
            )}

            {quizState.status === "in_progress" && (
              <>
                {quizState.currentQuestion && (
                  <div className="mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5>
                        Question {quizState.currentQuestionIndex + 1}
                        <Badge bg="secondary" className="ms-2">
                          {quizState.currentQuestion.type}
                        </Badge>
                      </h5>
                      <h4>
                        <Badge
                          bg={quizState.timeLeft <= 10 ? "danger" : "primary"}
                        >
                          {quizState.timeLeft}s
                        </Badge>
                      </h4>
                    </div>

                    <ProgressBar
                      now={(quizState.timeLeft / quizState.timer) * 100}
                      variant={quizState.timeLeft <= 10 ? "danger" : "primary"}
                      className="mb-3"
                    />

                    <Card className="mb-3">
                      <Card.Body>
                        <Card.Text as="h5" className="mb-4">
                          {quizState.currentQuestion.question}
                        </Card.Text>

                        {quizState.currentQuestion.type === "MCQ" && (
                          <ListGroup>
                            {quizState.currentQuestion.options.map(
                              (option, index) => (
                                <ListGroup.Item key={index}>
                                  <strong>
                                    {String.fromCharCode(65 + index)}.
                                  </strong>{" "}
                                  {option}
                                </ListGroup.Item>
                              )
                            )}
                          </ListGroup>
                        )}

                        {quizState.currentQuestion.type === "FillBlanks" && (
                          <ListGroup>
                            {quizState.currentQuestion.options.map(
                              (option, index) => (
                                <ListGroup.Item key={index}>
                                  <strong>
                                    {String.fromCharCode(65 + index)}.
                                  </strong>{" "}
                                  {option}
                                </ListGroup.Item>
                              )
                            )}
                          </ListGroup>
                        )}

                        {quizState.currentQuestion.type === "True/False" && (
                          <div className="d-flex gap-3">
                            <Button variant="outline-primary">True</Button>
                            <Button variant="outline-primary">False</Button>
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                    <div ref={questionEndRef} />
                  </div>
                )}

                <Card className="mb-4">
                  <Card.Header as="h5">Leaderboard</Card.Header>
                  <Card.Body className="p-0">
                    <ListGroup variant="flush">
                      {getLeaderboardWithRanks().map((player, index) => (
                        <ListGroup.Item
                          key={index}
                          className={player.rank <= 3 ? "fw-bold" : ""}
                        >
                          <div className="d-flex justify-content-between">
                            <span>
                              {player.rank}. {player.nickname}
                            </span>
                            <Badge bg="primary" pill className="fs-6">
                              {player.score} points
                            </Badge>
                          </div>
                        </ListGroup.Item>
                      ))}
                      {quizState.leaderboard.length === 0 && (
                        <ListGroup.Item className="text-muted">
                          No scores yet
                        </ListGroup.Item>
                      )}
                    </ListGroup>
                  </Card.Body>
                </Card>

                <div className="d-grid gap-2">
                  <div className="form-check form-switch ps-0 d-flex align-items-center justify-content-end">
                    <label
                      className="form-check-label pe-5"
                    >
                      Auto Next Question
                    </label>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="autoNextQuestionSwitch"
                      checked={nextQuestionAuto}
                      onChange={(e) => setNextQuestionAuto(e.target.checked)}
                    />
                  </div>
                  <Button
                    variant="primary"
                    onClick={nextQuestion}
                    disabled={
                      quizState.timeLeft > 0 || nextQuestionCountdown <= 1
                    }
                  >
                    {quizState.timeLeft > 0
                      ? "Waiting for time to expire..."
                      : nextQuestionAuto
                      ? `Next Question (${nextQuestionCountdown}s)`
                      : "Next Question"}
                  </Button>

                  <Button variant="danger" onClick={endQuiz}>
                    Quit Quiz Early
                  </Button>
                </div>
              </>
            )}

            {quizState.status === "completed" && (
              <>
                <Alert
                  variant={quizState.endedEarly ? "warning" : "success"}
                  className="text-center"
                >
                  <h5>
                    {quizState.endedEarly
                      ? "Quiz Ended Early"
                      : "Quiz Completed!"}
                    {quizState.endedEarly && <span className="ms-2">⏱️</span>}
                  </h5>
                  {quizState.endedEarly && (
                    <p className="mb-0 mt-2">
                      Not all questions were completed. Final scores based on
                      completed questions.
                    </p>
                  )}
                </Alert>

                <Card className="mb-4">
                  <Card.Header as="h5" className="bg-primary text-white">
                    Final Results
                  </Card.Header>
                  <Card.Body className="p-0">
                    <ListGroup variant="flush">
                      {getLeaderboardWithRanks().map((player, index) => (
                        <ListGroup.Item
                          key={index}
                          className={player.rank <= 3 ? "fw-bold" : ""}
                        >
                          <div className="d-flex justify-content-between align-items-center">
                            <span>
                              {player.rank}. {player.nickname}{" "}
                              {player.rank === 1
                                ? "🥇"
                                : player.rank === 2
                                ? "🥈"
                                : player.rank === 3
                                ? "🥉"
                                : ""}
                            </span>
                            <Badge bg="primary" pill className="fs-6">
                              {player.score} points
                            </Badge>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  </Card.Body>
                </Card>

                <div className="d-grid">
                  <Button
                    variant="secondary"
                    onClick={() => navigate(`/quiz/${quizId}`)}
                  >
                    Back to Quiz
                  </Button>
                </div>
              </>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Timer Settings Modal */}
      <Modal
        show={quizState.showTimerModal}
        onHide={() =>
          setQuizState((prev) => ({ ...prev, showTimerModal: false }))
        }
      >
        <Modal.Header closeButton>
          <Modal.Title>Set Question Timer</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>
              Seconds per question (current: {quizState.timer}s):
            </Form.Label>
            <Form.Control
              type="number"
              min="5"
              max="120"
              value={quizState.customTimer}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                setQuizState((prev) => ({
                  ...prev,
                  customTimer: isNaN(value)
                    ? 30
                    : Math.max(5, Math.min(120, value)),
                }));
              }}
            />
            <Form.Text className="text-muted">
              (Between 5 and 120 seconds)
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() =>
              setQuizState((prev) => ({ ...prev, showTimerModal: false }))
            }
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSetTimer}>
            Save Timer
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default QuizHostDashboard;
