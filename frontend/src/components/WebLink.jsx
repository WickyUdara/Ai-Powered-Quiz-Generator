import React, { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router";
import { sendWebLink } from "../services/upload";

const WebLink = ({ user }) => {
  const [webLink, setWebLink] = useState("");
  const [webLinkError, setWebLinkError] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Web link validation
  const isValidWebLink = (url) => {
    const webLinkRegex =
      /^(https?:\/\/)?(www\.)?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/[^\s]*)?$/;
    return webLinkRegex.test(url);
  };

  // Handle web link submission
  const handleWebLinkSubmit = async () => {
    if (!user) {
      throw new Error("Authentication Failed! Please login again.");
    }
    if (!isValidWebLink(webLink)) {
      setWebLinkError("Please enter a valid web link.");
      return;
    }

    console.log("Web Link Submitted:", webLink);

    try {
      setLoading(true);
      const result = await sendWebLink(webLink, user.token);
      setMessage(`${result.message}`);
      console.log(result);
      if (result.upload_data_id) {
        setTimeout(() => {
          navigate(`/generate-quiz/${result.upload_data_id}`);
        }, 3000);
      }
      return result;
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-grid mt-3">
      <Form.Control
        type="text"
        placeholder="Enter web link"
        value={webLink}
        onChange={(e) => setWebLink(e.target.value)}
      />
      {webLinkError && (
        <Form.Text className="text-danger">{webLinkError}</Form.Text>
      )}
      <Button variant="primary" size="lg" className="mt-2" onClick={handleWebLinkSubmit}
        disabled={!webLink || loading}>
        {loading ? (
          <Spinner
            as="span"
            animation="border"
            size="sm"
            role="status"
            aria-hidden="true"
          />
        ) : (
          "Upload Web Link"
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

export default WebLink;