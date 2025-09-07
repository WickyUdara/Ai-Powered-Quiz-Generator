import React from "react";
import { Container, Row, Col, Card, Button, Accordion } from "react-bootstrap";
import { Link } from "react-router";
import HomeBackround3 from "../assets/Backround4.jpg";
import ICON from "../assets/logo.png";

// Icons for features (you can use Font Awesome or other icon libraries)
import { FaFilePdf, FaLink, FaLanguage, FaShareAlt, FaUpload } from "react-icons/fa";

const Home = () => {
  return (
    <>
      {/* Hero Section */}
      <div
        style={{
          minHeight: "110vh",
          backgroundImage: `url(${HomeBackround3})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          color: "white",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          fontFamily: "Poppins, sans-serif",
        }}
      >
        <Container>
          <img
            src={ICON}
            alt="Logo"
            style={{ width: "150px", marginBottom: "1px" }}
          />
          <h1
            style={{
              fontSize: "3rem",
              fontWeight: "bold",
              background: "linear-gradient(90deg, #a855f7, #ec4899)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            AI Quiz Generator
          </h1>
          <h2
            style={{
              fontSize: "3.5rem",
              fontWeight: "bold",
              background: "linear-gradient(90deg, #f72585, #b5179e)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Make Learning Easy
          </h2>
          <p
            style={{ fontSize: "1.2rem", maxWidth: "600px", margin: "20px auto" }}
          >
            Create questions from any text, URL, PDF, or YouTube videos with the
            AI-powered online quiz builder.
          </p>
          <Link
            to="/register"
            className="btn btn-light"
            size="lg"
            style={{
              borderRadius: "25px",
              padding: "10px 25px",
              fontSize: "1.2rem",
              fontWeight: "bold",
              boxShadow: "0 4px 10px rgba(255, 255, 255, 0.3)",
            }}
          >
            Create Your First Quiz Now!
          </Link>
        </Container>
      </div>

      {/* Feature Cards */}
<Container className="my-5">
  <Row className="justify-content-center">
    <Col md={11}>
      <h2
        className="text-center mb-5"
        style={{
          fontSize: "2.5rem",
          fontWeight: "bold",
        }}
      >
        Key Features of QuizSpark
      </h2>
    </Col>
  </Row>

  {/* First Row of Cards */}
  <Row className="g-4 mb-5">
    {/* Card 1 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <FaFilePdf size={30} color="#8B0000" />
            <h5 className="ms-3">Generate Quizzes from PDFs and Texts</h5>
          </div>
          <Card.Text>
            Easily create quizzes from PDF documents and plain text.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

        {/* Card 10 */}
        <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-file-word" style={{ fontSize: "30px", color: "#17a2b8" }}></i>
            <h5 className="ms-3">Word & PowerPoint Files</h5>
          </div>
          <Card.Text>
            Create quizzes from Microsoft Word documents and PowerPoint presentations.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>
    
    {/* Card 8 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-image-fill" style={{ fontSize: "30px", color: "#28a745" }}></i>
            <h5 className="ms-3">Generate from Images</h5>
          </div>
          <Card.Text>
            Upload images or screenshots and generate quizzes using OCR technology.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 7 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-youtube" style={{ fontSize: "30px", color: "#ff0000" }}></i>
            <h5 className="ms-3">YouTube Video Support</h5>
          </div>
          <Card.Text>
            Generate quizzes from YouTube video transcripts automatically.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 9 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-mic-fill" style={{ fontSize: "30px", color: "#fd7e14" }}></i>
            <h5 className="ms-3">Audio File Support</h5>
          </div>
          <Card.Text>
            Upload audio files and convert spoken content into quiz questions.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 11 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-bar-chart-fill" style={{ fontSize: "30px", color: "#ffc107" }}></i>
            <h5 className="ms-3">Custom Difficulty Levels</h5>
          </div>
          <Card.Text>
            Choose question difficulty: Easy, Medium, or Hard based on your needs.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 2 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <FaLink size={30} color="#FF5733" />
            <h5 className="ms-3">Multiple Question Formats</h5>
          </div>
          <Card.Text>
            Generate questions in various formats: multiple-choice, true/false, fill-in-the-blanks.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 3 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <FaUpload size={30} color="#4CAF50" />
            <h5 className="ms-3">Answer Directly on Platform</h5>
          </div>
          <Card.Text>
            Users can answer generated questions directly within the QuizSpark platform.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 4 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <FaShareAlt size={30} color="#17a2b8" />
            <h5 className="ms-3">Share as a Link</h5>
          </div>
          <Card.Text>
            Effortlessly share your quizzes with a custom link, making them publicly available instantly.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 5 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <FaLanguage size={30} color="#673AB7" />
            <h5 className="ms-3">Multilingual Support</h5>
          </div>
          <Card.Text>
            Supports multiple languages for quiz generation and answering.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 6 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <FaFilePdf size={30} color="#3F51B5" />
            <h5 className="ms-3">Export Quizzes</h5>
          </div>
          <Card.Text>
            Export generated quizzes in DOCX, PDF, CSV, and Moodle XML formats.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>

    {/* Card 12 */}
    <Col md={4}>
      <Card className="shadow-lg p-3 h-100">
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <i className="bi bi-controller" style={{ fontSize: "30px", color: "#dc3545" }}></i>
            <h5 className="ms-3">Live Quiz Competitions</h5>
          </div>
          <Card.Text>
            Host real-time quiz battles where users compete against each other.
          </Card.Text>
        </Card.Body>
      </Card>
    </Col>
  </Row>
</Container>

      {/* FAQ Section */}
      <Container className="my-6" style={{ minHeight: "80vh" }}>
        <h2
          className="text-center mb-5"
          style={{
            fontSize: "3rem",
            fontWeight: "bold",
            background: "linear-gradient(90deg, #a855f7, rgb(232, 49, 141))",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Frequently Asked Questions
        </h2>
        <Accordion defaultActiveKey="0">
          <Accordion.Item eventKey="0">
            <Accordion.Header>How AI Quiz Generator Works?</Accordion.Header>
            <Accordion.Body>
              AI Quiz Generator operates by analyzing your content, extracting key facts, and then utilizing advanced AI to generate a variety of questions and answers.
              Whether you have text, a webpage, a YouTube video, or documents in PDF or Word format, AI Quiz Generator can effortlessly transform it into quizzes or assessments.
              Simply input your content or its URL, and AI Quiz Generator will swiftly generate relevant questions, making the process incredibly easy.
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="1">
            <Accordion.Header>What type of questions can I create?</Accordion.Header>
            <Accordion.Body>
              AI Quiz Generator supports multiple-choice, true/false, short answer, and fill-in-the-blank questions. You can customize quizzes to suit your learning needs.
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="2">
            <Accordion.Header>Is AI Quiz Generator free to use?</Accordion.Header>
            <Accordion.Body>
              AI Quiz Generator offers both free and premium plans. The free plan includes basic quiz generation, while the premium plan provides advanced AI features and customization options.
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="3">
            <Accordion.Header>Can I use content from PDFs documents to create quizzes in AI Quiz Generator?</Accordion.Header>
            <Accordion.Body>
              Yes, AI Quiz Generator allows you to use content from PDFs documents as a source to generate quizzes and assessments.
            </Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="4">
            <Accordion.Header>How can I input my content into AI Quiz Generator for question generation?</Accordion.Header>
            <Accordion.Body>
              You can input your content directly into AI Quiz Generator or provide a URL/link to the content you want to convert into a quiz.
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </Container>
    </>
  );
};

export default Home;