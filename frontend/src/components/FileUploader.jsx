import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { uploadFile } from "../services/upload";
import {
  Card,
  Form,
  Button,
  Alert,
  Spinner,
} from "react-bootstrap";

const FileUploader = ({ user }) => {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Supported file types
  const supportedFileTypes = [
    "application/pdf", // PDF
    "application/msword", // Word (.doc)
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // Word (.docx)
    "application/vnd.ms-powerpoint", // PowerPoint (.ppt)
    "application/vnd.openxmlformats-officedocument.presentationml.presentation", // PowerPoint (.pptx)
  ];

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Handle file selection (via input or drag-and-drop)
  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (!isFileTypeSupported(selectedFile)) {
        setMessage("Unsupported file type. Please upload a PDF, Word, or Presentation file.");        
      } else if(!isValidFileSize(selectedFile)) {
        setMessage("File size exceeds 25MB. Please upload a smaller file.");
      } else {
        setFile(selectedFile);
      }
    }
  };

  // Check if the file type is supported
  const isFileTypeSupported = (file) => {
    return supportedFileTypes.includes(file.type);
  };

  const isValidFileSize = (file) => {
    const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB in bytes
    return file.size <= MAX_FILE_SIZE;
  };

  // Handle drag events
  const handleDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === "dragenter" || event.type === "dragover") {
      setDragActive(true);
    } else if (event.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle file drop
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      if (!isFileTypeSupported(droppedFile)) {
        setMessage("Unsupported file type. Please upload a PDF, Word, or Presentation file.");        
      } else if (!isValidFileSize(droppedFile)) {
        setMessage("File size exceeds 25MB. Please upload a smaller file.");
      } else {
        setFile(droppedFile);
      }
    }
  };

  // Trigger file input on click
  const handleClick = () => {
    document.getElementById("fileInput").click();
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setMessage("Please select a file to upload.");
      return;
    }
    try {
      setLoading(true);
      const result = await uploadFile(file, user.token);
      setMessage(`${result.message}`);
      console.log("Upload Response:", result);
      if (result.upload_data_id) {
        setTimeout(() => {
          navigate(`/generate-quiz/${result.upload_data_id}`);
        }, 3000);
      }
      return result;
    } catch (error) {
      setMessage(error.detail || "An error occurred while uploading the file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-0">
      <Card.Body>
        <Card.Title className="text-center mb-4">Upload PDF, Word, or Presentation File</Card.Title>

        {/* Drag-and-Drop Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
          className={`upload-area p-4 text-center rounded ${
            dragActive ? "drag-active" : ""
          }`}
        >
          <div className="d-flex flex-column align-items-center">
            <i className="bi bi-cloud-upload-fill text-primary fs-1"></i>
            <p className="mb-2">
              Browse Files to upload <br />
              (PDF, Word, or Presentation files only)
            </p>
          </div>
          <Form.Control
            type="file"
            id="fileInput"
            style={{ display: "none" }}
            accept=".pdf,.doc,.docx,.ppt,.pptx" // Restrict file types in the file picker
            onChange={handleFileChange}
          />
        </div>

        {/* Selected File Display */}
        {file && (
          <div className="d-flex justify-content-between mt-3">
            <span>{file.name}</span>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setFile(null)}
            >
              <i className="bi bi-trash-fill"></i>
            </Button>
          </div>
        )}

        {/* Submit Button */}
        <div className="d-grid mt-3">
          <Button
            variant="primary"
            onClick={handleSubmit}
            size="lg"
            disabled={!file || loading}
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
              "Upload Document"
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

export default FileUploader;