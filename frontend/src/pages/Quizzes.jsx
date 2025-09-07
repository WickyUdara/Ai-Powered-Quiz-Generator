import useAuthRedirect from "../hooks/useAuthRedirect";
import { useState, useEffect, useContext } from "react";
import { Container, Card, ListGroup, Button, Alert } from "react-bootstrap";
import { Link } from "react-router";
import { getQuizzes } from "../services/quizzes";
import { AuthContext } from "../context/authContext";

function Quizzes() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        if (user == null) {
          throw new Error("User not authenticated.");
        }
        const data = await getQuizzes(user.token);
        console.log("Fetched Quizzes Data:", data);
        setQuizzes(data); // Assuming the API returns an array of uploads
      } catch (error) {
        console.error("Error fetching quizzes:", error);
        setError("Failed to load quizzes. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [user]);

  if (user == null) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="danger" className="text-center">
          User not authenticated. Please login to view quizzes.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-5 pt-5">
      <h1 className="text-center mb-5">Your Quizzes</h1>

      {/* Loading State */}
      {loading && (
        <Alert variant="info" className="text-center">
          Loading quizzes...
        </Alert>
      )}

      {/* Error State */}
      {error && (
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      )}

      {/* Display Quizzes */}
      {!loading && !error && quizzes.length > 0 && (
        <Container>
          {quizzes.map((upload) => (
            <Card key={upload.upload_id} className="shadow-sm px-0 mb-4">
              <Card.Header as="h5" className="text-center">
                File: {upload.filename || "N/A"}
              </Card.Header>
              <Card.Body>
                <Card.Text className="ps-3">Topic: {upload.topic || "N/A"}</Card.Text>

                {/* Quiz IDs Section */}
                <Card.Subtitle className="mt-3 mb-2 ps-3">Quizzes:</Card.Subtitle>
                {upload.quiz_ids.length > 0 ? (
                  <ListGroup variant="flush">
                    {upload.quiz_ids.map((quiz_id, index) => (
                      <ListGroup.Item key={index}>
                        <Link
                          to={`/quiz/${quiz_id}`}
                          className="text-decoration-none"
                        >
                          <Alert className="text-center mb-0" variant="primary">
                            Quiz {index + 1}
                          </Alert>
                        </Link>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                ) : (
                  <Alert variant="secondary" className="text-center">
                    No quizzes available for this upload.
                  </Alert>
                )}
              </Card.Body>

              {/* Action Buttons */}
              <Card.Footer className="text-center px-4">
                <div className="px-2">
                <Link
                  to={`/generate-quiz/${upload.upload_id}`}
                  className="text-decoration-none"
                >
                  <Button variant="primary" className="w-100">
                    Generate a New Quiz
                  </Button>
                </Link>
                </div>
              </Card.Footer>
            </Card>
          ))}
        </Container>
      )}
      {!loading && !error && quizzes.length == 0 && (
        <Alert variant="warning" className="text-center">
          No uploads or quizzes found.
        </Alert>
      )}
    </Container>
  );
}

export default Quizzes;
