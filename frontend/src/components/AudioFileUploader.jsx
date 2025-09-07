import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { uploadAudioFile } from "../services/upload";
import {
  Card,
  Form,
  Button,
  Alert,
  Spinner,
} from "react-bootstrap";

const AudioFileUploader = ({ user }) => {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Supported audio file types
  const supportedFileTypes = [
    "audio/flac",    // FLAC
    "audio/mp4",     // M4A (AAC in MP4 container)
    "audio/mpeg",    // MP3
    "audio/ogg",     // OGA (Ogg Audio)]
    "audio/wav",     // WAV
    "audio/webm",    // WEBM (WebM audio)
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
        setMessage("Unsupported file type. Please upload an audio file (MP3, M4A, WAV, OGG, AAC, FLAC).");
      } else if (!isValidFileSize(selectedFile)) {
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
        setMessage("Unsupported file type. Please upload an audio file (MP3, M4A, WAV, OGG, AAC, FLAC).");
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
      const result = await uploadAudioFile(file, user.token);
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
        <Card.Title className="text-center mb-4">Upload Audio File</Card.Title>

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
            <i className="bi bi-music-note-beamed text-primary fs-1"></i>
            <p className="mb-2">
              Browse Files to upload <br />
              (MP3, M4A, WAV, OGG, AAC, FLAC only)
            </p>
          </div>
          <Form.Control
            type="file"
            id="fileInput"
            style={{ display: "none" }}
            accept=".mp3,.m4a,.wav,.ogg,.aac,.flac" // Restrict file types in the file picker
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
              "Upload Audio"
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

export default AudioFileUploader;