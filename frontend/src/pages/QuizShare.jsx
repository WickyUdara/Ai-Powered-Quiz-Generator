import React, { useState, useContext } from "react";
import { useParams, Link } from "react-router";
import { AuthContext } from "../context/authContext";
import useAuthRedirect from "../hooks/useAuthRedirect";
import {
  Form,
  Button,
  Alert,
  Container,
  Card,
  Row,
  Col,
  OverlayTrigger,
  Popover,
} from "react-bootstrap";
import { shareQuiz } from "../services/quizzes";

function QuizShare() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const { quiz_id } = useParams();
  const [formData, setFormData] = useState({
    expires_at: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [shareableLink, setShareableLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user types
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null,
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    // Validate password if provided
    if (
      formData.password &&
      (formData.password.length < 4 || formData.password.length > 8)
    ) {
      newErrors.password = "Password must be between 4 and 8 characters";
    }

    // Validate expiration date if provided
    if (formData.expires_at) {
      const selectedDate = new Date(formData.expires_at);
      const today = new Date();

      if (selectedDate < today) {
        newErrors.expires_at = "Expiration date must be in the future";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validate()) {
      return;
    }

    try {
      setLoading(true);

      // Prepare the data to send
      const shareData = {
        expires_at: formData.expires_at || null,
        password: formData.password || null,
      };

      // Call API to share the quiz
      const response = await shareQuiz(user.token, quiz_id, shareData);

      setSuccess(true);
      setShareableLink(
        `${window.location.origin}/shared/quiz/${response.share_id}`
      );
    } catch (err) {
      console.error("Error sharing quiz:", err);
      setApiError(err.message || "Failed to share quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const popoverTop = (
    <Popover id="popover-positioned-top">
      <small className="px-2">Copied!</small>
    </Popover>
  );

  if (!user) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="danger">
          You need to be logged in to share quizzes.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100">
      {/* Centered Card */}
      <Card className="shadow-sm p-4 w-100 mx-auto text-center" style={{ maxWidth: "600px" }}>
        {/* Header with Back Button and Title */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          {/* Back Button */}
          <Link to={`/quiz/${quiz_id}`} className="text-decoration-none">
            <Button
              variant="outline-danger"
              size="sm"
              className="d-flex align-items-center gap-2"
            >
              <i className="bi bi-arrow-left"></i> Back
            </Button>
          </Link>

          {/* Title */}
          <Card.Title as="h3" className="mb-0 flex-grow-1 text-center">
            Share Your Quiz
          </Card.Title>

          <div style={{visibility: "hidden"}}>
            <div className="d-flex align-items-center gap-2 px-2">
              <i className="bi bi-arrow-left"></i> <span>Back</span>
            </div>
          </div>

        </div>



        <Card.Body>
          {success ? (
            <div className="text-center">
              <Alert variant="success">Quiz shared successfully!</Alert>
              <p className="mb-3">
                You can now share this quiz with others.
              </p>
              <div className="d-flex align-items-center border rounded text-start ps-3 py-2">
                {/* Display the shareable link */}
                <span
                  className="flex-grow-1 text-truncate"
                  title={shareableLink} // Tooltip for truncated text
                  style={{ maxWidth: "calc(100% - 40px)" }} // Leave space for the button
                >
                  {shareableLink}
                </span>

                {/* Copy button with popover */}
                <OverlayTrigger
                  trigger="click"
                  placement="top"
                  overlay={popoverTop}
                >
                  <div
                    role="button"
                    className="ms-2"
                    onClick={() => {
                      navigator.clipboard
                        .writeText(shareableLink)
                        .then(() => {
                          console.log("Link copied to clipboard!");
                        });
                    }}
                  >
                    <i className="bi bi-clipboard2"></i>{" "}
                    {/* Bootstrap Icons */}
                  </div>
                </OverlayTrigger>
              </div>
            </div>
          ) : (
            <Form onSubmit={handleSubmit}>
              {apiError && <Alert variant="danger">{apiError}</Alert>}

              <Form.Group className="mb-3">
                <Form.Label>Expiration Date (optional)</Form.Label>
                <Form.Control
                  type="date"
                  name="expires_at"
                  value={formData.expires_at}
                  onChange={handleChange}
                  isInvalid={!!errors.expires_at}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.expires_at}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Leave empty if the quiz should never expire.
                </Form.Text>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Password Protection (optional)</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  placeholder="Enter 4-8 character password"
                  value={formData.password}
                  onChange={handleChange}
                  isInvalid={!!errors.password}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.password}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Leave empty if no password is needed.
                </Form.Text>
              </Form.Group>

              <div className="d-grid gap-2">
                <Button variant="primary" type="submit" disabled={loading}>
                  {loading ? "Sharing..." : "Share Quiz"}
                </Button>
              </div>
            </Form>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default QuizShare;