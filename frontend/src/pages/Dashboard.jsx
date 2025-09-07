import useAuthRedirect from "../hooks/useAuthRedirect";

import { AuthContext } from "../context/authContext";
import { useContext, useState } from "react";
import "../css/dashboard.css";
import { Container, Row, Col, Button } from "react-bootstrap";
import FileUploader from "../components/FileUploader";
import TextUploader from "../components/TextUploader";
import AudioFileUploader from "../components/AudioFileUploader";
import ImageFilesUploader from "../components/ImageFilesUploader";
import YoutubeLinkUploader from "../components/YoutubeLink";
import WebLink from "../components/WebLink";
import ButtonGroup from "react-bootstrap/ButtonGroup";


function Dashboard() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);

  // State to track active button and input values
  const [activeButton, setActiveButton] = useState("document");

  return (
    <Container className="mt-5 pt-5">
      {/* Dashboard Title */}
      <Row className="justify-content-center">
        <Col xs={12} md={8}>
          <h1 className="text-center mb-4">Dashboard</h1>
        </Col>
      </Row>

      {/* Buttons for YouTube, Web Link, and Documents */}
      <Row className="justify-content-center mb-4">
        <Col sm={12} md={8}>
          {/* Use flex-wrap to allow wrapping on smaller screens */}
          <div className="d-flex flex-wrap justify-content-around">
            <ButtonGroup
              size="sm"
              aria-label="Responsive button group"
              className="flex-wrap"
            >
              <Button
                variant={
                  activeButton === "document" ? "primary" : "outline-primary"
                }
                style={{ width: "100px" }} // Add margin for spacing
                onClick={() => setActiveButton("document")}
              >
                Document
              </Button>
              <Button
                variant={
                  activeButton === "images" ? "primary" : "outline-primary"
                }
                style={{ width: "100px" }}
                onClick={() => setActiveButton("images")}
              >
                Images
              </Button>
              <Button
                variant={
                  activeButton === "text" ? "primary" : "outline-primary"
                }
                style={{ width: "100px" }}
                onClick={() => setActiveButton("text")}
              >
                Text
              </Button>
              <Button
                variant={
                  activeButton === "youtube" ? "primary" : "outline-primary"
                }
                style={{ width: "100px" }}
                onClick={() => setActiveButton("youtube")}
                className="text-nowrap"
              >
                YouTube Link
              </Button>
              <Button
                variant={
                  activeButton === "weblink" ? "primary" : "outline-primary"
                }
                style={{ width: "100px" }}
                onClick={() => setActiveButton("weblink")}
                className="text-nowrap"
              >
                Web Link
              </Button>
              <Button
                variant={
                  activeButton === "audio" ? "primary" : "outline-primary"
                }
                style={{ width: "100px" }}
                onClick={() => setActiveButton("audio")}
              >
                Audio
              </Button>
            </ButtonGroup>
          </div>
        </Col>
      </Row>

      {/* Conditional Rendering of Input Fields */}
      <Row className="justify-content-center">
        <Col xs={12} md={8}>
          {activeButton === "youtube" && <YoutubeLinkUploader user={user} />}

          {activeButton === "weblink" && <WebLink user={user} />}

          {activeButton === "document" && <FileUploader user={user} />}

          {activeButton === "images" && <ImageFilesUploader user={user} />}

          {activeButton === "audio" && <AudioFileUploader user={user} />}

          {activeButton === "text" && <TextUploader user={user} />}
        </Col>
      </Row>
    </Container>
  );
}

export default Dashboard;
