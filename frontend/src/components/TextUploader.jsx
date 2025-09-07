import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { uploadText } from "../services/upload"; 
import {
  Card,
  Form,
  Button,
  Alert,
  Spinner,
} from "react-bootstrap";

const TextUploader = ({ user }) => {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!text.trim()) {
      setMessage("Please enter some text to upload.");
      return;
    }
    try {
      setLoading(true);
      const result = await uploadText(text, user.token); // Call the API to upload text
      setMessage(`${result.message}`);
      console.log("Upload Response:", result);
      if (result.upload_data_id) {
        setTimeout(() => {
          navigate(`/generate-quiz/${result.upload_data_id}`);
        }, 3000);
      }
      return result;
    } catch (error) {
      setMessage(error.detail || "An error occurred while uploading the text.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-0">
      <Card.Body>
        <Card.Title className="text-center mb-4">Enter Text</Card.Title>

        {/* Textarea for entering text */}
        <Form.Control
          as="textarea"
          rows={6}
          placeholder="Enter your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="mb-3"
        />

        {/* Submit Button */}
        <div className="d-grid mt-3">
          <Button
            variant="primary"
            onClick={handleSubmit}
            size="lg"
            disabled={!text.trim() || loading}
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
              "Upload Text"
            )}
          </Button>
        </div>

        {/* Message Display */}
        {message && (
          <Alert
            variant={message.includes("successfully") ? "success" : "danger"}
            className="mt-3"
          >
            {message}
          </Alert>
        )}
      </Card.Body>
    </Card>
  );
};

export default TextUploader;