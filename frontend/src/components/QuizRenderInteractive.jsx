import React, { useState, useEffect } from "react";
import {
  Card,
  ListGroup,
  Button,
  Row,
  Col,
  ButtonGroup,
  Badge,
} from "react-bootstrap";
import { CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

const InteractiveQuiz = ({ quizData }) => {
  const [shuffledQuizData, setShuffledQuizData] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Shuffle quiz data on mount
  useEffect(() => {
    if (quizData?.length > 0) {
      // Shuffle questions
      const shuffledQuestions = [...quizData].sort(() => Math.random() - 0.5);

      // Shuffle options for non True/False questions
      const processedQuestions = shuffledQuestions.map((question, idx) => {
        const newQuestion = { ...question };

        // Only shuffle options for MCQ and FillBlanks
        if (question.type !== "True/False") {
          const options = [...question.options];
          const shuffledOptions = [...options].sort(() => Math.random() - 0.5);

          // Find new correct answer index
          const originalCorrectOption = options[question.answer];
          const shuffledAnswer = shuffledOptions.findIndex(
            (opt) => opt === originalCorrectOption
          );

          newQuestion.options = shuffledOptions;
          newQuestion.shuffledAnswer = shuffledAnswer;
        }

        return newQuestion;
      });

      setShuffledQuizData(processedQuestions);
    }
  }, [quizData]);

  // If shuffled data isn't ready, show loading or return null
  if (!shuffledQuizData.length) return null;

  const currentQuestion = shuffledQuizData[currentQuestionIndex];

  // Handle user selection for non True/False questions
  const handleAnswer = (selectedOptionIndex) => {
    if (!showExplanation) {
      const isCorrect =
        currentQuestion.type === "True/False"
          ? selectedOptionIndex === (currentQuestion.answer === 1 ? 0 : 1)
          : selectedOptionIndex === currentQuestion.shuffledAnswer;

      const isAlreadyAnswered = userAnswers.some(
        (ua) => ua.question_id === currentQuestion.question_id
      );

      if (!isAlreadyAnswered) {
        setUserAnswers([
          ...userAnswers,
          {
            question_id: currentQuestion.question_id,
            selectedOption: selectedOptionIndex,
            isCorrect,
          },
        ]);
      }

      setShowExplanation(true);
    }
  };

  // Dedicated handler for True/False questions
  const handleAnswerForTrueFalse = (selectedOptionIndex) => {
    if (!showExplanation) {
      const correctIndex = currentQuestion.answer === 1 ? 0 : 1;
      const isCorrect = selectedOptionIndex === correctIndex;

      const isAlreadyAnswered = userAnswers.some(
        (ua) => ua.question_id === currentQuestion.question_id
      );

      if (!isAlreadyAnswered) {
        setUserAnswers([
          ...userAnswers,
          {
            question_id: currentQuestion.question_id,
            selectedOption: selectedOptionIndex,
            isCorrect,
          },
        ]);
      }

      setShowExplanation(true);
    }
  };

  // Navigate to next or previous question
  const navigateQuestion = (index) => {
    const questionId = shuffledQuizData[index].question_id;
    const isAlreadyAnswered = userAnswers.some(
      (ua) => ua.question_id === questionId
    );

    setShowExplanation(isAlreadyAnswered);
    setCurrentQuestionIndex(index);
  };

  // Check if all questions are answered
  const allQuestionsAnswered = () =>
    shuffledQuizData.every((q) =>
      userAnswers.some((ua) => ua.question_id === q.question_id)
    );

  // Render MCQ or FillBlanks options
  const renderOptions = () => {
    const isAnswered = userAnswers.some(
      (ua) => ua.question_id === currentQuestion.question_id
    );

    return currentQuestion.options.map((option, index) => {
      const isSelected =
        isAnswered &&
        index ===
          userAnswers.find(
            (ua) => ua.question_id === currentQuestion.question_id
          )?.selectedOption;

      const isCorrect = index === currentQuestion.shuffledAnswer;

      return (
        <ListGroup.Item
          key={index}
          onClick={() => !isAnswered && handleAnswer(index)}
          role="button"
          className={`mb-2 p-2 border rounded ${
            isAnswered
              ? isCorrect
                ? "bg-success text-white"
                : isSelected
                ? "bg-danger text-white"
                : ""
              : "text-start btn btn-secondary"
          }`}
          style={{ cursor: isAnswered ? "not-allowed" : "pointer" }}
        >
          {String.fromCharCode(65 + index)}. {option}
          {isSelected && (
            <Badge bg="light" text="dark" className="ms-2">
              Selected
            </Badge>
          )}
        </ListGroup.Item>
      );
    });
  };

  // Render True/False options
  const renderTrueFalseOptions = () => {
    const isAnswered = userAnswers.some(
      (ua) => ua.question_id === currentQuestion.question_id
    );

    return ["True", "False"].map((option, index) => {
      const isSelected =
        isAnswered &&
        index ===
          userAnswers.find(
            (ua) => ua.question_id === currentQuestion.question_id
          )?.selectedOption;

      const correctIndex = currentQuestion.answer === 1 ? 0 : 1;
      const isCorrect = index === correctIndex;

      return (
        <ListGroup.Item
          key={index}
          onClick={() => !isAnswered && handleAnswerForTrueFalse(index)}
          role="button"
          className={`mb-2 p-2 border rounded ${
            isAnswered
              ? isCorrect
                ? "bg-success text-white"
                : isSelected
                ? "bg-danger text-white"
                : ""
              : "text-start btn btn-secondary"
          }`}
          style={{ cursor: isAnswered ? "not-allowed" : "pointer" }}
        >
          {String.fromCharCode(65 + index)}. {option}
          {isSelected && (
            <Badge bg="light" text="dark" className="ms-2">
              Selected
            </Badge>
          )}
        </ListGroup.Item>
      );
    });
  };

  // Render current question
  const renderQuestion = () => {
    return (
      <Card className="mb-4 shadow-sm">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>Question {currentQuestionIndex + 1}</span>
          <span>
            {currentQuestionIndex + 1} out of {shuffledQuizData.length}
          </span>
        </Card.Header>
        <Card.Body>
          <Card.Title>{currentQuestion.question}</Card.Title>
          <Card.Text className="mt-4 mb-0 fw-bold">Options:</Card.Text>
          <ListGroup className="mt-3">
            {currentQuestion.type === "True/False"
              ? renderTrueFalseOptions()
              : renderOptions()}
          </ListGroup>
          {showExplanation && (
            <>
              <Card.Text className="mt-3 fw-bold">
                Correct Answer:{" "}
                {currentQuestion.type === "True/False"
                  ? currentQuestion.answer
                    ? "True"
                    : "False"
                  : currentQuestion.options[currentQuestion.shuffledAnswer]}
              </Card.Text>
              <Card.Text className="fw-light">
                Explanation: {currentQuestion.explanation}
              </Card.Text>
            </>
          )}
          {/* Navigation Buttons */}
          <Row className="mt-4">
            <Col xs="auto">
              <Button
                variant="secondary"
                onClick={() => navigateQuestion(currentQuestionIndex - 1)}
                disabled={currentQuestionIndex === 0}
              >
                Previous
              </Button>
            </Col>
            <Col xs="auto ms-auto">
              {currentQuestionIndex < shuffledQuizData.length - 1 ? (
                <Button
                  variant="primary"
                  onClick={() => navigateQuestion(currentQuestionIndex + 1)}
                >
                  Next
                </Button>
              ) : (
                <Button
                  variant="success"
                  onClick={() => setQuizCompleted(true)}
                  disabled={!allQuestionsAnswered()}
                >
                  Finish
                </Button>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>
    );
  };

  // Render question number indicators
  const renderQuestionNumbers = () => {
    return (
      <div className="text-center mb-5">
        <ButtonGroup size="sm" className="gap-1">
          {shuffledQuizData.map((q, index) => {
            const userAnswer = userAnswers.find(
              (ua) => ua.question_id === q.question_id
            );
            const isCorrect = userAnswer?.isCorrect;

            return (
              <Button
                key={q.question_id}
                variant={
                  userAnswer ? (isCorrect ? "success" : "danger") : "secondary"
                }
                onClick={() => navigateQuestion(index)}
                className="px-2"
              >
                {index + 1}
              </Button>
            );
          })}
        </ButtonGroup>
      </div>
    );
  };

  // Render quiz summary
  const renderSummary = () => {
    const total = shuffledQuizData.length;
    const correct = userAnswers.filter((ua) => ua.isCorrect).length;

    // Calculate the percentage of correct answers
    const correctPercentage = (correct / total) * 100;

    return (
      <Card className="shadow-sm mb-5">
        <Card.Body className="text-center">
          <h3 className="mb-4">Quiz Summary</h3>
          <div
            style={{ position: "relative", width: "170px", margin: "0 auto" }}
          >
            {/* Circular Progress Bar */}
            <CircularProgressbar
              value={correctPercentage}
              text={`${correctPercentage.toFixed(0)}%`}
              styles={{
                path: {
                  stroke: correctPercentage >= 35 ? "#2ecc71" : "#e74c3c",
                  transition:
                    "stroke-dashoffset 0.5s ease 0s, stroke 0.5s ease 0s",
                },
                trail: {
                  stroke: "#d6d6d6",
                },
                text: {
                  fill: correctPercentage >= 35 ? "#2ecc71" : "#e74c3c",
                  fontSize: "24px",
                  fontWeight: "bold",
                },
              }}
            />
          </div>
          <p className="fs-5 mt-3">
            Total Questions: <strong>{total}</strong> <br />
            Correct Answers: <strong className="text-success">
              {correct}
            </strong>{" "}
            <br />
            Incorrect Answers:{" "}
            <strong className="text-danger">{total - correct}</strong>
          </p>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Restart Quiz
          </Button>
        </Card.Body>
      </Card>
    );
  };

  return (
    <div>
      {!quizCompleted ? (
        <>
          {renderQuestion()}
          {renderQuestionNumbers()}
        </>
      ) : (
        renderSummary()
      )}
    </div>
  );
};

export default InteractiveQuiz;
