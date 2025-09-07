import React, { useEffect, useContext } from "react";
import { Button, Card } from "react-bootstrap";
import { getQuiz, exportQuiz } from "../services/quizzes";
import { useParams, Link } from "react-router";
import { AuthContext } from "../context/authContext";
import useAuthRedirect from "../hooks/useAuthRedirect";

const QuizExport = () => {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const { quiz_id } = useParams();

  const handleExport = async (fileType) => {
    try {
      await exportQuiz(user.token, quiz_id, fileType);
    } catch (error) {
      console.error("Error exporting quiz:", error);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100 px-3">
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
            Export Quiz
          </Card.Title>

          <div style={{visibility: "hidden"}}>
            <div className="d-flex align-items-center gap-2 px-2">
              <i className="bi bi-arrow-left"></i> Back
            </div>
          </div>
          
        </div>

        {/* Buttons displayed vertically */}
        <Card.Body>
          <div className="d-flex flex-column gap-3">
            {/* PDF Button */}
            <Button
              variant="outline-primary"
              size="lg"
              className="w-100 py-2"
              onClick={() => handleExport("pdf")}
            >
              <i className="bi bi-filetype-pdf me-2"></i> Export as PDF
            </Button>

            {/* DOCX Button */}
            <Button
              variant="outline-primary"
              size="lg"
              className="w-100 py-2"
              onClick={() => handleExport("docx")}
            >
              <i className="bi bi-file-word me-2"></i> Export as DOCX
            </Button>

            {/* CSV Button */}
            <Button
              variant="outline-primary"
              size="lg"
              className="w-100 py-2"
              onClick={() => handleExport("csv")}
            >
              <i className="bi bi-filetype-csv me-2"></i> Export as CSV
            </Button>

            {/* JSON Button */}
            <Button
              variant="outline-primary"
              size="lg"
              className="w-100 py-2"
              onClick={() => handleExport("json")}
            >
              <i className="bi bi-filetype-json me-2"></i> Export as JSON
            </Button>

            {/* Moodle XML Button */}
            <Button
              variant="outline-primary"
              size="lg"
              className="w-100 py-2"
              onClick={() => handleExport("moodle_xml")}
            >
              <i className="bi bi-filetype-xml me-2"></i> Export as Moodle XML
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default QuizExport;