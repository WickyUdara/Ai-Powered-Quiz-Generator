import { Card, ListGroup, Form, Button, Spinner } from "react-bootstrap";
import { useState } from "react";

const QuizRenderer = ({ quizData, mode, onSave, updating }) => {
  const [editableQuestions, setEditableQuestions] = useState(
    JSON.parse(JSON.stringify(quizData))
  );
  const [isSame, setIsSame] = useState(true);

  const checkQuizSame = () => {
    const isUnchanged = JSON.stringify(quizData) === JSON.stringify(editableQuestions);
    setIsSame(isUnchanged);
  };

  // Helper function to handle question changes
  const handleQuestionChange = (index, value) => {
    const updatedQuestions = [...editableQuestions];
    updatedQuestions[index].question = value;
    setEditableQuestions(updatedQuestions);
    checkQuizSame();
  };

  // Helper function to handle option changes
  const handleOptionChange = (index, optionIndex, value) => {
    const updatedQuestions = [...editableQuestions];
    updatedQuestions[index].options[optionIndex] = value;
    setEditableQuestions(updatedQuestions);
    checkQuizSame();
  };

  // Helper function to handle answer changes
  const handleAnswerChange = (index, value) => {
    const updatedQuestions = [...editableQuestions];
    updatedQuestions[index].answer = parseInt(value, 10); // Convert to number
    setEditableQuestions(updatedQuestions);
    checkQuizSame();
  };

  // Helper function to render questions in "view" mode
  const renderViewQuestion = (question) => {
    switch (question.type) {
      case "MCQ":
        return (
          <Card className="mb-4">
            <Card.Header as="h5">Question {question.question_id}</Card.Header>
            <Card.Body>
              <Card.Title>{question.question}</Card.Title>
              <Card.Text className="mt-4 mb-0">
                <strong>Options:</strong>
              </Card.Text>
              <ListGroup className="mt-3">
                {question.options.map((option, index) => (
                  <ListGroup.Item key={index}>
                    {String.fromCharCode(65 + index)}. {option}
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <Card.Text className="mt-3">
                <strong>Answer:</strong> {question.options[question.answer]}
              </Card.Text>
              <Card.Text>
                <strong>Explanation:</strong> {question.explanation}
              </Card.Text>
            </Card.Body>
          </Card>
        );

      case "True/False":
        return (
          <Card className="mb-4">
            <Card.Header as="h5">Question {question.question_id}</Card.Header>
            <Card.Body>
              <Card.Title>{question.question}</Card.Title>
              <Card.Text className="mt-3">
                <strong>Answer:</strong> {question.answer ? "True" : "False"}
              </Card.Text>
              <Card.Text>
                <strong>Explanation:</strong> {question.explanation}
              </Card.Text>
            </Card.Body>
          </Card>
        );

      case "FillBlanks":
        return (
          <Card className="mb-4">
            <Card.Header as="h5">Question {question.question_id}</Card.Header>
            <Card.Body>
              <Card.Title>{question.question}</Card.Title>
              <Card.Text className="mt-4 mb-0">
                <strong>Options:</strong>
              </Card.Text>
              <ListGroup className="mt-3">
                {question.options.map((option, index) => (
                  <ListGroup.Item key={index}>
                    {String.fromCharCode(65 + index)}. {option}
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <Card.Text className="mt-3">
                <strong>Answer:</strong> {question.options[question.answer]}
              </Card.Text>
              <Card.Text>
                <strong>Explanation:</strong> {question.explanation}
              </Card.Text>
            </Card.Body>
          </Card>
        );

      default:
        return null;
    }
  };

  // Helper function to render questions in "edit" mode
  const renderEditableQuestion = (question, index) => {
    switch (question.type) {
      case "MCQ":
        return (
          <Card className="mb-4">
            <Card.Header as="h5">Question {question.question_id}</Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Question</Form.Label>
                <Form.Control
                  type="text"
                  value={question.question}
                  onChange={(e) => handleQuestionChange(index, e.target.value)}
                />
              </Form.Group>
              <Form.Label>Options:</Form.Label>
              <ListGroup className="mt-2 mb-3">
                {question.options.map((option, optionIndex) => (
                  <ListGroup.Item key={optionIndex}>
                    <div className="d-flex align-items-center">
                      <span className="me-2">{optionIndex}.</span>
                      <Form.Control
                        type="text"
                        value={option}
                        onChange={(e) =>
                          handleOptionChange(index, optionIndex, e.target.value)
                        }
                      />
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <Form.Group className="mb-3">
                <Form.Label>Correct Answer (Index)</Form.Label>
                <Form.Control
                  type="number"
                  value={question.answer}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                />
              </Form.Group>
            </Card.Body>
          </Card>
        );

      case "True/False":
        return (
          <Card className="mb-4">
            <Card.Header as="h5">Question {question.question_id}</Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Question</Form.Label>
                <Form.Control
                  type="text"
                  value={question.question}
                  onChange={(e) => handleQuestionChange(index, e.target.value)}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Correct Answer (True/False)</Form.Label>
                <Form.Select
                  value={question.answer ? 1 : 0} // Set the value based on the current answer
                  onChange={(e) => handleAnswerChange(index, e.target.value)} // Pass the selected value
                >
                  <option value="1">True</option>{" "}
                  {/* Display "True" but pass 1 */}
                  <option value="0">False</option>{" "}
                  {/* Display "False" but pass 0 */}
                </Form.Select>
              </Form.Group>
            </Card.Body>
          </Card>
        );

      case "FillBlanks":
        return (
          <Card className="mb-4">
            <Card.Header as="h5">Question {question.question_id}</Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Question</Form.Label>
                <Form.Control
                  type="text"
                  value={question.question}
                  onChange={(e) => handleQuestionChange(index, e.target.value)}
                />
              </Form.Group>
              <Form.Label>Options:</Form.Label>
              <ListGroup className="mt-2 mb-3">
                {question.options.map((option, optionIndex) => (
                  <ListGroup.Item key={optionIndex}>
                    <div className="d-flex align-items-center">
                      <span className="me-2">{optionIndex}.</span>
                      <Form.Control
                        type="text"
                        value={option}
                        onChange={(e) =>
                          handleOptionChange(index, optionIndex, e.target.value)
                        }
                      />
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
              <Form.Group className="mb-3">
                <Form.Label>Correct Answer (Index)</Form.Label>
                <Form.Control
                  type="number"
                  value={question.answer}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                />
              </Form.Group>
            </Card.Body>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {mode === "view" &&
        quizData.map((question) => (
          <div key={question.question_id}>{renderViewQuestion(question)}</div>
        ))}
      {mode === "edit" &&
        editableQuestions.map((question, index) => (
          <div key={question.question_id}>
            {renderEditableQuestion(question, index)}
          </div>
        ))}
      {mode === "edit" && (
        <div className="mb-5 text-center">
          <Button
            variant="primary"
            className="w-100"
            disabled={isSame}
            onClick={() => onSave(editableQuestions)}
          >
            {updating ? (
              <Spinner
                as="span"
                animation="border"
                size="sm"
                role="status"
                aria-hidden="true"
              />
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      )}
    </>
  );
};

export default QuizRenderer;
