import { useContext, useState } from "react";
import useAuthRedirect from "../hooks/useAuthRedirect";
import { AuthContext } from "../context/authContext";
import { Form, Button, Container, Row, Col, Spinner } from "react-bootstrap";
import { useParams, useNavigate } from "react-router";
import { generateQuiz } from "../services/quizzes";

const QuizGenerator = () => {
  useAuthRedirect();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { upload_data_id } = useParams();
  const [formData, setFormData] = useState({
    numQuestions: 5,
    difficulty: "Moderate",
    questionTypes: ["MCQ", "True/False", "FillBlanks"],
  });
  const [quizData, setQuizData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      // Handle checkbox inputs for question types
      setFormData((prevData) => ({
        ...prevData,
        questionTypes: checked
          ? [...prevData.questionTypes, value]
          : prevData.questionTypes.filter((type) => type !== value),
      }));
    } else {
      // Handle other inputs
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await generateQuiz(
        user.token,
        upload_data_id,
        formData.numQuestions,
        formData.difficulty,
        formData.questionTypes
      ); // Pass upload_data_id
      setQuizData(response);
      navigate(`/quiz/${response.quiz_id}`); // Redirect to quiz page
    } catch (error) {
      alert("Failed to generate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5 pt-5">
      <h2 className="text-center mb-4">Generate Quiz</h2>
      <Form onSubmit={handleSubmit}>
        {/* Number of Questions */}
        <Form.Group as={Row} className="mb-3" controlId="numQuestions">
          <Form.Label column sm={4}>
            Number of Questions
          </Form.Label>
          <Col sm={8}>
            <Form.Control
              type="number"
              name="numQuestions"
              value={formData.numQuestions}
              onChange={handleChange}
              min="1"
              max="50"
            />
          </Col>
        </Form.Group>

        {/* Difficulty Level */}
        <Form.Group as={Row} className="mb-3" controlId="difficulty">
          <Form.Label column sm={4}>
            Difficulty Level
          </Form.Label>
          <Col sm={8}>
            <Form.Select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Moderate</option>
              <option value="Hard">Hard</option>
            </Form.Select>
          </Col>
        </Form.Group>

        {/* Question Types */}
        <Form.Group as={Row} className="mb-3" controlId="questionTypes">
          <Form.Label column sm={4}>
            Question Types
          </Form.Label>
          <Col sm={8}>
            <Form.Check
              type="checkbox"
              label="Multiple Choice Questions (MCQ)"
              name="questionTypes"
              value="MCQ"
              checked={formData.questionTypes.includes("MCQ")}
              onChange={handleChange}
            />
            <Form.Check
              type="checkbox"
              label="True/False"
              name="questionTypes"
              value="True/False"
              checked={formData.questionTypes.includes("True/False")}
              onChange={handleChange}
            />
            <Form.Check
              type="checkbox"
              label="Fill in the Blanks"
              name="questionTypes"
              value="FillBlanks"
              checked={formData.questionTypes.includes("FillBlanks")}
              onChange={handleChange}
            />
          </Col>
        </Form.Group>

        {/* Submit Button */}
        <Button
          variant="primary"
          type="submit"
          disabled={loading}
          className="w-100"
        >
          {loading ? (
            <Spinner
              as="span"
              animation="border"
              size="sm"
              role="status"
              aria-hidden="true"
            />
          ) : (
            "Generate Quiz"
          )}
        </Button>
      </Form>

      {/* Display Quiz Data */}
      {quizData && (
        <div className="mt-4">
          <h3>Generated Quiz</h3>
          <pre>{JSON.stringify(quizData, null, 2)}</pre>
        </div>
      )}
    </Container>
  );
};

export default QuizGenerator;
