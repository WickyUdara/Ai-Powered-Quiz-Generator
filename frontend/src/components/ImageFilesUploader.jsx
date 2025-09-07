import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { uploadImageFiles } from "../services/upload"; // Assuming a service to handle multiple file uploads
import {
  Card,
  Form,
  Button,
  Alert,
  Spinner,
} from "react-bootstrap";

const ImageFilesUploader = ({ user }) => {
  const [files, setFiles] = useState([]); // Array to hold multiple selected files
  const [message, setMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Define the maximum number of allowed files
  const MAX_FILES = 20; // Set the maximum number of files here

  // Supported image file types
  const supportedFileTypes = [
    "image/jpeg", // JPEG
    "image/png",  // PNG
    "image/gif",  // GIF
    "image/webp", // WebP
    "image/svg+xml", // SVG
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
    const selectedFiles = Array.from(event.target.files || []);
    handleFileValidation(selectedFiles);
  };

  // Handle file drop
  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    const droppedFiles = Array.from(event.dataTransfer.files || []);
    handleFileValidation(droppedFiles);
  };

  // Validate and handle file addition
  const handleFileValidation = (newFiles) => {
    // Check if adding these files exceeds the maximum limit
    if (files.length + newFiles.length > MAX_FILES) {
      setMessage(`You can only upload up to ${MAX_FILES} files.`);
      return;
    }

    // Check for unsupported file types
    const unsupportedFiles = newFiles.filter((file) => !isFileTypeSupported(file));
    if (unsupportedFiles.length > 0) {
      setMessage(`Unsupported file type(s): ${unsupportedFiles.map((f) => f.name).join(", ")}`);
      return;
    }

    // Append valid files to the existing list
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  };

  // Check if the file type is supported
  const isFileTypeSupported = (file) => {
    return supportedFileTypes.includes(file.type);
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

  // Trigger file input on click
  const handleClick = () => {
    document.getElementById("fileInput").click();
  };

  // Remove a specific file from the list
  const removeFile = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (files.length === 0) {
      setMessage("Please select at least one image file to upload.");
      return;
    }
    try {
      setLoading(true);
      const result = await uploadImageFiles(files, user.token); // Assuming `uploadFiles` handles multiple files
      setMessage(`${result.message}`);
      console.log("Upload Response:", result);
      if (result.upload_data_id) {
        setTimeout(() => {
          navigate(`/generate-quiz/${result.upload_data_id}`);
        }, 3000);
      }
      return result;
    } catch (error) {
      setMessage(error.detail || "An error occurred while uploading the files.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-0">
      <Card.Body>
        <Card.Title className="text-center mb-4">Upload Image Files</Card.Title>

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
            <i className="bi bi-images text-primary fs-1"></i>
            <p className="mb-2">
              Browse Files to upload <br />
              (JPEG, PNG, GIF, WebP, SVG only)
            </p>
          </div>
          <Form.Control
            type="file"
            id="fileInput"
            style={{ display: "none" }}
            accept=".jpg,.jpeg,.png,.gif,.webp,.svg" // Restrict file types in the file picker
            onChange={handleFileChange}
            multiple // Allow multiple file selection
          />
        </div>

        {/* Selected Files Display */}
        {files.length > 0 && (
          <div className="mt-3">
            <p>Selected Files:</p>
            <ul className="list-group">
              {files.map((file, index) => (
                <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                  {file.name}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => removeFile(index)}
                  >
                    <i className="bi bi-trash-fill"></i>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Submit Button */}
        <div className="d-grid mt-3">
          <Button
            variant="primary"
            onClick={handleSubmit}
            size="lg"
            disabled={files.length === 0 || loading}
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
              "Upload Images"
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

export default ImageFilesUploader;