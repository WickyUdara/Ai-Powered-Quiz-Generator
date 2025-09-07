import { useEffect, useContext, useState } from "react";
import useAuthRedirect from "../hooks/useAuthRedirect";
import { AuthContext } from "../context/authContext";
import { Alert, Container, Row, Col, Dropdown } from "react-bootstrap";
import { useParams, Link } from "react-router";
import { getQuiz, updateQuiz } from "../services/quizzes"; // Ensure `updateQuiz` is imported
import QuizRenderer from "../components/QuizRenderer";
import QuizRendererEdit from "../components/QuizRenderEdit";
import QuizRendererView from "../components/QuizRenderView";
import QuizRenderInteractive from "../components/QuizRenderInteractive";

function QuizView() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const { quiz_id } = useParams();

  const [mode, setMode] = useState("answer");
  const [quizData, setQuizData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        if (user == null) {
          throw new Error("User not authenticated.");
        }
        const quiz = await getQuiz(user.token, quiz_id);
        setQuizData(quiz);
      } catch (err) {
        console.error("Error fetching quiz:", err);
        setError("Failed to load quiz. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [user, quiz_id]);

  if (user == null) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="danger" className="text-center">
          User not authenticated. Please login to view quizzes.
        </Alert>
      </Container>
    );
  }

  // Handle saving updated quiz data
  const handleSave = async (updatedQuizData) => {
    try {
      // Call the API to update quiz data
      console.log(updatedQuizData);
      setUpdating(true);
      await updateQuiz(user.token, quiz_id, updatedQuizData);
  
      // Update local state with the new quiz data
      setQuizData(updatedQuizData);
  
      // Redirect to "answer" mode after saving
      setMode("answer");

      // Scroll to the top of the page
      window.scrollTo({ top: 0, behavior: "smooth" });
  
      // Set success message
      setSuccess("Changes saved successfully!");
      setQuizData(updatedQuizData);
      setUpdating(false);
  
      // Clear the success message after 5 seconds
      setTimeout(() => {
        setSuccess(null);
      }, 5000);
    } catch (err) {
      console.error("Error saving quiz:", err);
  
      // Scroll to the top of the page
      window.scrollTo({ top: 0, behavior: "smooth" });
  
      // Set error message
      setError("Failed to save changes. Please try again.");
      setUpdating(false);
  
      // Clear the error message after 5 seconds
      setTimeout(() => {
        setError(null);
      }, 5000);
    }
  };


  return (
    <Container className="mt-5 pt-5">
      <h2 className="text-center mb-3">Generated Quiz</h2>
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
      {success && (
        <Alert variant="success" className="text-center">
          {success}
        </Alert>
      )}
      {quizData && (
        <>
          <div className="mb-4 d-flex justify-content-md-end justify-content-center">
            <Dropdown onSelect={(selectedMode) => setMode(selectedMode)}>
              <Dropdown.Toggle className="px-2 px-md-3" variant="primary" id="dropdown-basic">
                <i className="bi bi-check2-square"></i>{" "}
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </Dropdown.Toggle>

              <Dropdown.Menu>
                {/* View Option */}
                <Dropdown.Item eventKey="view">
                  <i className="bi bi-eye"></i> View
                </Dropdown.Item>

                {/* Edit Option */}
                <Dropdown.Item eventKey="edit">
                  <i className="bi bi-pencil"></i> Edit
                </Dropdown.Item>

                {/* Answer Option */}
                <Dropdown.Item eventKey="answer">
                  <i className="bi bi-chat-square-text"></i> Answer
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <Link
              to={`/quiz/host/${quiz_id}`}
              className="btn btn-primary text-nowrap ms-2 px-2 px-md-3"
            >
              <i className="bi bi-trophy"></i> Host
            </Link>
            <Link
              to={`/quiz/share/${quiz_id}`}
              className="btn btn-primary text-nowrap mx-2 px-2 px-md-3"
            >
              <i className="bi bi-share"></i> Share
            </Link>
            <Link to={`/quiz/export/${quiz_id}`} className="btn btn-primary text-nowrap px-2 px-md-3">
              <i className="bi bi-box-arrow-right"></i> Export
            </Link>
          </div>
          <Row>
            <Col xs={12}>
              {mode === "view" && (
                <QuizRendererView quizData={quizData} />
              )}
              {mode === "edit" && (
                <QuizRendererEdit
                  quizData={quizData}
                  onSave={handleSave}
                  updating={updating}
                />
              )}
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

export default QuizView;