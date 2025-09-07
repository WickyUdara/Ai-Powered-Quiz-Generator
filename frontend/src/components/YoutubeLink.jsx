import  { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router";
import { sendYtLink } from "../services/upload";

const YouTubeLink = ({ user }) => {
  const [youtubeLink, setYoutubeLink] = useState("");
  const [youtubeError, setYoutubeError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // YouTube link validation
  const isValidYouTubeLink = (url) => {
    const youtubeRegex =
      /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[a-zA-Z0-9_-]{11}/;
    return youtubeRegex.test(url);
  };

  // Handle YouTube link submission
  const handleYoutubeSubmit = async () => {
    if (!user) {
      throw new Error("Authentication Failed! Please login again.");
    }
    if (!isValidYouTubeLink(youtubeLink)) {
      setYoutubeError("Please enter a valid YouTube link.");
      return;
    }

    setYoutubeError("");
    console.log("YouTube Link Submitted:", youtubeLink);

    try {
      setLoading(true);
      const result = await sendYtLink(youtubeLink, user.token);
      setMessage(`${result.message}`);
      console.log("Upload Response:", result);
      if (result.upload_data_id) {
        setTimeout(() => {
          navigate(`/generate-quiz/${result.upload_data_id}`);
        }, 3000);
      }
      return result;
    } catch (error) {
      if (error.response && error.response.data && error.response.data.detail) {
        const errorMessage = error.response.data.detail;

        if (errorMessage === "Transcript is not available for this video.") {
          setYoutubeError("Transcript is not available for this video. Please try another video.");
        } else {
          setYoutubeError(`An error occurred: ${errorMessage}`);
        }
      } else {
        setYoutubeError("An unexpected error occurred. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-grid mt-3">
      <Form.Control
        type="text"
        placeholder="Enter YouTube link"
        value={youtubeLink}
        onChange={(e) => {
          setYoutubeLink(e.target.value);
          setYoutubeError("");
        }}
      />
      {youtubeError && (
        <Form.Text className="text-danger">{youtubeError}</Form.Text>
      )}
      <Button variant="primary" size="lg" className="mt-2" onClick={handleYoutubeSubmit}
        disabled={!youtubeLink || loading}>
        {loading ? (
          <Spinner
            as="span"
            animation="border"
            size="sm"
            role="status"
            aria-hidden="true"
          />
        ) : (
          "Upload YouTube Link"
        )}
      </Button>
      {message && (
        <Alert
          variant={message.includes("successfully") ? "success" : "danger"}
          className="mt-3"
        >
          {message}
        </Alert>
      )}
    </div>
  );
};

export default YouTubeLink;