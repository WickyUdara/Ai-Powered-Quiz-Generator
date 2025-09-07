import { Card, ListGroup, Form, Button, Spinner } from "react-bootstrap";
import { useState, useEffect } from "react";

const QuizRendererEdit = ({ quizData, onSave, updating }) => {
  const [editableQuestions, setEditableQuestions] = useState(
    JSON.parse(JSON.stringify(quizData))
  );
  const [selectedQuestionType, setSelectedQuestionType] = useState("");
  const [isUpdatable, setIsUpdatable] = useState(true);

  // Inside your component
  useEffect(() => {
    checkQuiz();
  }, [editableQuestions]);

  const checkQuiz = () => {
    console.log(isQuizNull());
    setIsUpdatable(isQuizNull());
  };

  const isQuizNull = () => {
    return editableQuestions.some((q) => {
      // Check if question text is empty or too short
      if (!q.question || q.question.trim().length < 3) {
        return true;
      }

      // For MCQ or FillBlanks, check options and answer index
      if (q.type !== "True/False") {
        // Check if any option is empty or too short
        const hasInvalidOption = q.options.some(
          (option) => !option || option.trim().length < 1
        );

        if (hasInvalidOption) {
          return true;
        }

        // Optional: Validate that answer index is within range
        if (q.answer < 0 || q.answer >= q.options.length) {
          return true;
        }
      }

      // For True/False, we assume no options are needed
      return false;
    });
  };

  // Helper function to handle question changes
  const handleQuestionChange = (index, value) => {
    const updatedQuestions = [...editableQuestions];
    updatedQuestions[index].question = value;
    setEditableQuestions(updatedQuestions);
  };

  // Helper function to handle option changes
  const handleOptionChange = (index, optionIndex, value) => {
    const updatedQuestions = [...editableQuestions];
    updatedQuestions[index].options[optionIndex] = value;
    setEditableQuestions(updatedQuestions);
  };

  // Helper function to handle answer changes
  const handleAnswerChange = (index, value) => {
    const updatedQuestions = [...editableQuestions];
    updatedQuestions[index].answer = parseInt(value, 10); // Convert to number
    setEditableQuestions(updatedQuestions);
  };

  const addOption = (index) => {
    const updatedQuestions = [...editableQuestions];
    if (updatedQuestions[index].options.length < 5) {
      updatedQuestions[index].options.push("");
      setEditableQuestions(updatedQuestions);
    }
  };

  const deleteOption = (index, optionIndex) => {
    const updatedQuestions = [...editableQuestions];
    if (updatedQuestions[index].options.length > 3) {
      updatedQuestions[index].options.splice(optionIndex, 1);
      // Adjust answer index if necessary
      if (updatedQuestions[index].answer >= optionIndex) {
        updatedQuestions[index].answer -= 1;
      }
      setEditableQuestions(updatedQuestions);
    }
  };

  const deleteQuestion = (index) => {
    const updatedQuestions = editableQuestions.filter((_, i) => i !== index);
    setEditableQuestions(updatedQuestions);
  };

  const addNewQuestion = (type) => {
    if (editableQuestions.length >= 50)
      return;

    const newId =
      editableQuestions.length > 0
        ? Math.max(...editableQuestions.map((q) => q.question_id)) + 1
        : 1;

    let newQuestion = {
      question_id: newId,
      question: "",
      options: ["", "", ""],
      answer: 0,
      type: type,
    };

    if (type == "True/False") {
      newQuestion.options = [];
    }

    if (type == "FillBlanks") {
      newQuestion.question = "Fill in the blank:  ____";
    }

    const updatedQuestions = [...editableQuestions, newQuestion];
    setEditableQuestions(updatedQuestions);
  };

  // Generate dropdown options for MCQ/FillBlanks
  const renderAnswerOptions = (options, currentAnswerIndex) => {
    return options.map((option, optionIndex) => {
      const letter = String.fromCharCode(65 + optionIndex); // A, B, C, D...
      return (
        <option key={optionIndex} value={optionIndex}>
          Option {letter}: {option}
        </option>
      );
    });
  };

  // Render editable question based on type
  const renderEditableQuestion = (question, index) => {
    switch (question.type) {
      case "MCQ":
        return (
          <Card className="mb-4">
            <Card.Header
              as="h5"
              className="d-flex justify-content-between align-items-center"
            >
              Question {question.question_id}
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => deleteQuestion(index)}
              >
                <i className="bi bi-trash"></i>
              </Button>
            </Card.Header>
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
                  <ListGroup.Item
                    key={optionIndex}
                    className="d-flex align-items-center"
                  >
                    <span className="me-2">
                      {String.fromCharCode(65 + optionIndex)}.
                    </span>
                    <Form.Control
                      type="text"
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(index, optionIndex, e.target.value)
                      }
                      className="me-2"
                    />
                    {question.options.length > 3 && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => deleteOption(index, optionIndex)}
                      >
                        <i className="bi bi-trash"></i>
                      </Button>
                    )}
                  </ListGroup.Item>
                ))}
              </ListGroup>

              <Button
                variant="outline-secondary"
                className="mb-3 w-100"
                onClick={() => addOption(index)}
                disabled={question.options.length >= 5}
              >
                <i className="bi bi-plus-circle"></i> Add Option
              </Button>

              <Form.Group className="mb-3">
                <Form.Label>Correct Answer</Form.Label>
                <Form.Select
                  value={question.answer}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                >
                  {renderAnswerOptions(question.options, question.answer)}
                </Form.Select>
              </Form.Group>
            </Card.Body>
          </Card>
        );

      case "True/False":
        return (
          <Card className="mb-4">
            <Card.Header
              as="h5"
              className="d-flex justify-content-between align-items-center"
            >
              Question {question.question_id}
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => deleteQuestion(index)}
              >
                <i className="bi bi-trash"></i>
              </Button>
            </Card.Header>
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
                  value={question.answer ? 1 : 0}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                >
                  <option value="1">True</option>
                  <option value="0">False</option>
                </Form.Select>
              </Form.Group>
            </Card.Body>
          </Card>
        );

      case "FillBlanks":
        return (
          <Card className="mb-4">
            <Card.Header
              as="h5"
              className="d-flex justify-content-between align-items-center"
            >
              Question {question.question_id}
              <Button
                variant="outline-danger"
                size="sm"
                onClick={() => deleteQuestion(index)}
              >
                <i className="bi bi-trash"></i>
              </Button>
            </Card.Header>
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
                  <ListGroup.Item
                    key={optionIndex}
                    className="d-flex align-items-center"
                  >
                    <span className="me-2">
                      {String.fromCharCode(65 + optionIndex)}.
                    </span>
                    <Form.Control
                      type="text"
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(index, optionIndex, e.target.value)
                      }
                      className="me-2"
                    />
                    {question.options.length > 3 && (
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => deleteOption(index, optionIndex)}
                      >
                        <i className="bi bi-trash"></i>
                      </Button>
                    )}
                  </ListGroup.Item>
                ))}
              </ListGroup>

              <Button
                variant="outline-secondary"
                className="mb-3 w-100"
                onClick={() => addOption(index)}
                disabled={question.options.length >= 5}
              >
                <i className="bi bi-plus-circle"></i> Add Option
              </Button>

              <Form.Group className="mb-3">
                <Form.Label>Correct Answer</Form.Label>
                <Form.Select
                  value={question.answer}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                >
                  {renderAnswerOptions(question.options, question.answer)}
                </Form.Select>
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
      {editableQuestions.map((question, index) => (
        <div key={question.question_id}>
          {renderEditableQuestion(question, index)}
        </div>
      ))}

<Card className="mt-4 mb-5">
  <Card.Body>
    <Form.Group className="mb-3">
      <Form.Label>Add New Question</Form.Label>
      <div>
        <Form.Select
          value={selectedQuestionType || ""}
          onChange={(e) => setSelectedQuestionType(e.target.value)}
          className="mb-3"
        >
          <option value="">-- Select Type --</option>
          <option value="MCQ">Multiple Choice Question (MCQ)</option>
          <option value="FillBlanks">Fill in the Blanks</option>
          <option value="True/False">True or False</option>
        </Form.Select>
        <Button
          variant="outline-secondary"
          className="w-100"
          onClick={() => {
            if (selectedQuestionType) {
              addNewQuestion(selectedQuestionType);
              setSelectedQuestionType("");
            }
          }}
          disabled={!selectedQuestionType}
        >
          <i className="bi bi-plus-circle"></i> Add Question
        </Button>
      </div>
    </Form.Group>
  </Card.Body>
</Card>

      <div className="mb-5 text-center">
        <Button
          variant="primary"
          className="w-100"
          disabled={isUpdatable}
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
    </>
  );
};

export default QuizRendererEdit;
