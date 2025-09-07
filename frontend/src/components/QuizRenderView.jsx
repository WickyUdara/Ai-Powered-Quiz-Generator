import { Card, ListGroup } from "react-bootstrap";

const QuizRendererView = ({ quizData }) => {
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
                <strong>Answer:</strong> {(question.answer == 1) ? "True" : "False"}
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

  return (
    <>
      {quizData.map((question) => (
        <div key={question.question_id}>{renderViewQuestion(question)}</div>
      ))}
    </>
  );
};

export default QuizRendererView;