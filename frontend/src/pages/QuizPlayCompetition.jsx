import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import { getSession, QuizWebSocketService } from "../services/session";
import {
  Button,
  Card,
  Container,
  Alert,
  ProgressBar,
  ListGroup,
  Form,
  Spinner,
  Badge,
} from "react-bootstrap";

const QuizPlayCompetition = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState(
    localStorage.getItem(`quiz_nickname_${sessionId}`) || ""
  );
  const [playerId, setPlayerId] = useState(
    localStorage.getItem(`quiz_player_id_${sessionId}`) ||
      `player_${Date.now()}`
  );
  const [quizState, setQuizState] = useState({
    status: "connecting",
    currentQuestion: null,
    currentQuestionIndex: 0,
    leaderboard: [],
    timer: 30,
    timeLeft: 0,
    selectedAnswer: null,
    answerSubmitted: false,
    answerResult: null,
    connectionStatus: "connecting",
    showResult: false,
    waitingForResults: false,
    endedEarly: false,
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const wsService = useRef(null);
  const timerRef = useRef(null);

  // Store the player ID when first connecting
  useEffect(() => {
    if (!localStorage.getItem(`quiz_player_id_${sessionId}`)) {
      localStorage.setItem(`quiz_player_id_${sessionId}`, playerId);
    }
  }, [sessionId, playerId]);

  useEffect(() => {
    if (!nickname) {
      navigate(`/quiz/join/${sessionId}`);
      return;
    }

    const initializeWebSocket = async () => {
      try {
        wsService.current = new QuizWebSocketService(
          sessionId,
          playerId,
          nickname
        );
        setQuizState((prev) => ({ ...prev, connectionStatus: "connecting" }));

        await wsService.current.connect();
        setQuizState((prev) => ({
          ...prev,
          connectionStatus: "connected",
          status: "waiting",
        }));

        // Message handlers
        wsService.current.on("quiz_started", () => {
          setQuizState((prev) => ({
            ...prev,
            status: "in_progress",
          }));
        });

        wsService.current.on("question", (message) => {
          setQuizState((prev) => ({
            ...prev,
            currentQuestion: message.question,
            currentQuestionIndex: message.question_index,
            timer: message.timer,
            timeLeft: message.timer,
            selectedAnswer: null,
            answerSubmitted: false,
            answerResult: null,
            showResult: false,
            showTimeExpired: false,
            waitingForResults: false,
            status: "in_progress",
          }));
          startTimer(message.timer);
        });

        wsService.current.on("answer_result", (message) => {
          console.log("Received answer result:", message);
          setQuizState((prev) => ({
            ...prev,
            answerResult: {
              status: message.status || "unanswered",
              explanation: message.explanation || "",
              questionIndex: message.questionIndex || 0,
              timestamp: message.timestamp || new Date().toISOString(),
              points: message.points || 0,
            },
            answerSubmitted: true,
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
            currentQuestion: null,
            answerSubmitted: true,
            endedEarly: message.ended_early || false,
          }));
        });
      } catch (err) {
        console.error("WebSocket connection failed:", err);
        setError(
          "Failed to connect to the quiz session. Please refresh the page."
        );
        setQuizState((prev) => ({
          ...prev,
          connectionStatus: "disconnected",
          status: "error",
        }));
      }
    };

    initializeWebSocket();

    getSession(sessionId)
      .then((session) => {
        setLoading(false);
        const leaderboard = session.participants
          .filter(
            (item) =>
              typeof item === "object" &&
              item !== null &&
              "nickname" in item &&
              "score" in item
          )
          .sort((a, b) => b.score - a.score);
        if (session.status === "completed") {
          setQuizState((prev) => ({
            ...prev,
            status: "completed",
            leaderboard: leaderboard,
            participants: leaderboard,
            currentQuestion: null,
            answerSubmitted: true,
            endedEarly: session.ended_early,
          }));
          return;
        }
      })
      .catch((err) => {
        console.error("Failed to fetch session data:", err);
        setError("Failed to fetch session data. Please refresh the page.");
        setQuizState((prev) => ({ ...prev, connectionStatus: "disconnected" }));
        setLoading(false);
      });

    return () => {
      if (wsService.current) {
        wsService.current.disconnect();
      }
      clearInterval(timerRef.current);
    };
  }, [sessionId, nickname, navigate]);

  useEffect(() => {
    console.log("Quiz state changed:", quizState);
  }, [quizState]);

  const startTimer = (duration) => {
    clearInterval(timerRef.current);
    let timeLeft = duration;

    setQuizState((prev) => ({
      ...prev,
      timeLeft,
      showResult: false,
      waitingForResults: false,
    }));

    timerRef.current = setInterval(() => {
      setQuizState((prev) => {
        const newTimeLeft = prev.timeLeft - 1;

        if (newTimeLeft <= 0 && !prev.answerSubmitted) {
          clearInterval(timerRef.current);
          handleTimeExpired();
        }

        if (newTimeLeft <= 0 && prev.answerSubmitted) {
          setQuizState((prev) => ({
            ...prev,
            showResult: true,
            waitingForResults: false,
          }));
        }

        return {
          ...prev,
          timeLeft: newTimeLeft > 0 ? newTimeLeft : 0,
        };
      });
    }, 1000);
  };

  const handleTimeExpired = async () => {
    try {
      if (wsService.current && !quizState.answerSubmitted) {
        await wsService.current.sendAnswer(
          quizState.currentQuestionIndex,
          null
        );

        setQuizState((prev) => ({
          ...prev,
          answerSubmitted: true,
          waitingForResults: false,
          showTimeExpired: true,
          showResult: true,
        }));
      }
    } catch (error) {
      console.error("Error handling expired time:", error);
      setError("Failed to submit answer after time expired");
    }
  };
  const handleAnswerSelect = (answer) => {
    if (!quizState.answerSubmitted) {
      setQuizState((prev) => ({
        ...prev,
        selectedAnswer: answer,
      }));
    }
  };

  const submitAnswer = async () => {
    if (quizState.selectedAnswer === null || quizState.answerSubmitted) return;

    try {
      setQuizState((prev) => ({
        ...prev,
        answerSubmitted: true,
        waitingForResults: true,
        showTimeExpired: false,
      }));

      await wsService.current.sendAnswer(
        quizState.currentQuestionIndex,
        quizState.selectedAnswer
      );
    } catch (error) {
      console.error("Error submitting answer:", error);
      setError("Failed to submit answer. Please try again.");
      setQuizState((prev) => ({
        ...prev,
        answerSubmitted: false,
        waitingForResults: false,
      }));
    }
  };

  const reconnect = () => {
    window.location.reload();
  };

  const renderAnswerFeedback = () => {
    if (quizState.waitingForResults) {
      return (
        <Alert variant="info" className="mb-3">
          <Spinner animation="border" size="sm" className="me-2" />
          Waiting for results...
        </Alert>
      );
    }

    if (quizState.showTimeExpired) {
      return (
        <Alert variant="warning" className="mb-3">
          <strong>Time expired!</strong> No answer submitted
          {quizState.answerResult && quizState.answerResult.explanation && (
            <div className="mt-2">
              <strong>Explanation:</strong> {quizState.answerResult.explanation}
            </div>
          )}
        </Alert>
      );
    }

    if (quizState.answerResult && quizState.showResult) {
      switch (quizState.answerResult.status) {
        case "correct":
          return (
            <Alert variant="success" className="mb-3">
              <strong>Correct!</strong> +1 point
              {quizState.answerResult.explanation && (
                <div className="mt-2">
                  <strong>Explanation:</strong>{" "}
                  {quizState.answerResult.explanation}
                </div>
              )}
            </Alert>
          );
        case "incorrect":
          return (
            <Alert variant="danger" className="mb-3">
              <strong>Incorrect!</strong> No points awarded
              {quizState.answerResult.explanation && (
                <div className="mt-2">
                  <strong>Explanation:</strong>{" "}
                  {quizState.answerResult.explanation}
                </div>
              )}
            </Alert>
          );
        default:
          return null;
      }
    }

    return null;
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
    <Container className="mt-5 pt-5">
      <Card>
        <Card.Header
          as="h4"
          className="d-flex justify-content-between align-items-center"
        >
          Quiz Competition
          {quizState.connectionStatus === "connecting" && (
            <Spinner animation="border" size="sm" />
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
        </Card.Header>

        <Card.Body>
          {error && (
            <Alert
              variant="danger"
              className="d-flex justify-content-between align-items-center"
            >
              <span>{error}</span>
              <Button variant="outline-danger" size="sm" onClick={reconnect}>
                Reconnect
              </Button>
            </Alert>
          )}

          {quizState.connectionStatus === "connecting" && (
            <div className="text-center py-4">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Connecting to quiz...</span>
              </Spinner>
              <p className="mt-2">Connecting to quiz session...</p>
            </div>
          )}

          {quizState.connectionStatus === "connected" && (
            <>
              <div className="d-flex justify-content-between mb-3">
                <div>
                  <strong>Player:</strong> {nickname}
                </div>
                <div>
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
              </div>

              {loading && (
                <Alert variant="info">Loading Quiz Competition...</Alert>
              )}

              {(!loading && quizState.status === "waiting") && (
                <Alert variant="info">
                  Waiting for the host to start the quiz. The competition will
                  begin shortly.
                </Alert>
              )}

              {quizState.status === "in_progress" &&
                quizState.currentQuestion && (
                  <>
                    <div className="mb-4">
                      <h5>Question {quizState.currentQuestionIndex + 1}</h5>
                      <p>{quizState.currentQuestion.question}</p>

                      <ProgressBar
                        now={(quizState.timeLeft / quizState.timer) * 100}
                        variant={
                          quizState.timeLeft <= 10 ? "danger" : "primary"
                        }
                      />
                    </div>

                    {quizState.currentQuestion.type === "MCQ" && (
                      <Form className="mb-3">
                        {quizState.currentQuestion.options.map(
                          (option, index) => (
                            <Form.Check
                              key={index}
                              type="radio"
                              id={`option-${index}`}
                              label={option}
                              name="quiz-answer"
                              checked={quizState.selectedAnswer === index}
                              onChange={() => handleAnswerSelect(index)}
                              disabled={quizState.answerSubmitted}
                            />
                          )
                        )}
                      </Form>
                    )}

                    {quizState.currentQuestion.type === "True/False" && (
                      <Form className="mb-3">
                        <Form.Check
                          type="radio"
                          id="true-option"
                          label="True"
                          name="quiz-answer"
                          checked={quizState.selectedAnswer === 1}
                          onChange={() => handleAnswerSelect(1)}
                          disabled={quizState.answerSubmitted}
                        />
                        <Form.Check
                          type="radio"
                          id="false-option"
                          label="False"
                          name="quiz-answer"
                          checked={quizState.selectedAnswer === 0}
                          onChange={() => handleAnswerSelect(0)}
                          disabled={quizState.answerSubmitted}
                        />
                      </Form>
                    )}

                    {quizState.currentQuestion.type === "FillBlanks" && (
                      <Form className="mb-3">
                      {quizState.currentQuestion.options.map(
                        (option, index) => (
                          <Form.Check
                            key={index}
                            type="radio"
                            id={`option-${index}`}
                            label={option}
                            name="quiz-answer"
                            checked={quizState.selectedAnswer === index}
                            onChange={() => handleAnswerSelect(index)}
                            disabled={quizState.answerSubmitted}
                          />
                        )
                      )}
                    </Form>
                    )}

                    <div className="mb-3">
                      <Badge
                        bg={quizState.timeLeft <= 10 ? "danger" : "primary"}
                      >
                        Time: {quizState.timeLeft}s
                      </Badge>
                    </div>

                    {renderAnswerFeedback()}

                    {!quizState.answerSubmitted && (
                      <Button
                        variant="primary"
                        onClick={submitAnswer}
                        disabled={quizState.selectedAnswer === null}
                      >
                        Submit Answer
                      </Button>
                    )}

                    {quizState.leaderboard.length > 0 &&
                      quizState.showResult && (
                        <div className="mt-4">
                          <h5>Current Leaderboard</h5>
                          <ListGroup>
                            {getLeaderboardWithRanks().map((player, index) => (
                              <ListGroup.Item key={index}>
                                <div className="d-flex justify-content-between align-items-center">
                                  <span>
                                    {player.rank}. {player.nickname}
                                    {quizState.answerResult?.status ===
                                      "unanswered" &&
                                      quizState.answerResult?.questionIndex ===
                                        quizState.currentQuestionIndex &&
                                      player.nickname === nickname && (
                                        <small className="text-muted ms-2">
                                          (Unanswered)
                                        </small>
                                      )}
                                  </span>
                                  <Badge bg="primary" pill>
                                    {player.score} pts
                                  </Badge>
                                </div>
                              </ListGroup.Item>
                            ))}
                          </ListGroup>
                        </div>
                      )}
                  </>
                )}

              {quizState.status === "completed" && (
                <>
                  <Alert
                    variant={quizState.endedEarly ? "warning" : "success"}
                    className="text-center"
                  >
                    <h4>
                      {quizState.endedEarly
                        ? "Quiz Ended Early"
                        : "Quiz Completed!"}
                      {quizState.endedEarly && <span className="ms-2">⏱️</span>}
                    </h4>
                    {quizState.endedEarly && (
                      <p className="mb-0 mt-2">
                        The host ended the quiz before all questions were
                        completed.
                      </p>
                    )}
                  </Alert>

                  <Card className="mt-4">
                    <Card.Header as="h5" className="bg-primary text-white">
                      {quizState.endedEarly
                        ? "Final Scores (Partial)"
                        : "Final Leaderboard"}
                    </Card.Header>
                    <Card.Body className="p-0">
                      <ListGroup variant="flush">
                        {getLeaderboardWithRanks().map((player, index) => (
                          <ListGroup.Item
                            key={index}
                            className={`${
                              player.rank <= 3 ? "fw-bold" : ""
                            } ${
                              player.user_id === playerId ? "bg-warning bg-opacity-25" : ""
                            }`}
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

                  <div className="d-grid mt-4">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={() => navigate("/")}
                    >
                      Return to Home
                    </Button>
                  </div>
                </>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default QuizPlayCompetition;
