import useAuthRedirect from "../hooks/useAuthRedirect";
import { useState, useEffect, useContext } from "react";
import { Container, Card, Row, Col, Button, Alert } from "react-bootstrap";
import { Link } from "react-router";
import { getUploads } from "../services/upload";
import { AuthContext } from "../context/authContext";

function Sources() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSources = async () => {
      try {
        if (user == null) {
          throw new Error("User not authenticated.");
        }
        const data = await getUploads(user.token);
        console.log("Fetched Quizzes Data:", data);
        setSources(data); // Assuming the API returns an array of uploads
      } catch (error) {
        console.error("Error fetching sources:", error);
        setError("Failed to load sources. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchSources();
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
      <h1 className="text-center mb-5">Your Uploads</h1>

      {/* Loading State */}
      {loading && (
        <Alert variant="info" className="text-center">
          Loading Uploads...
        </Alert>
      )}

      {/* Error State */}
      {error && (
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      )}

      {/* Display Quizzes */}
      {!loading && !error && sources.length > 0 && (
        <Row>
          {sources.map((upload) => (
            <Col xs={12} md={6} lg={4} className="mb-4">
            <Card key={upload.upload_id} className="shadow-sm px-0 h-100">
              <Card.Header as="h5" className="text-center" style={{height: "70px"}}>
                File: {upload.filename || "N/A"}
              </Card.Header>
              <Card.Body>
                <Card.Text className="text-center">Topic: {upload.topic || "N/A"}</Card.Text>
                <Card.Text className="text-center small text-secondary">Uploaded at: {upload.created_at || "N/A"}</Card.Text>
              </Card.Body>

              {/* Action Buttons */}
              <Card.Footer className="text-center px-2">
                
                <Link
                  to={`/generate-quiz/${upload.upload_id}`}
                  className="text-decoration-none"
                >
                  <Button variant="primary" className="w-100">
                    Generate a New Quiz
                  </Button>
                </Link>
              </Card.Footer>
            </Card>
            </Col>
          ))}
        </Row>
      )}
      {!loading && !error && sources.length == 0 && (
        <Alert variant="warning" className="text-center">
          No uploaded sources found.
        </Alert>
      )}
    </Container>
  );
}

export default Sources;
