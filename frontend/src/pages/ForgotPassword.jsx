import React, { useState } from "react";
import {
    Container,
    Row,
    Col,
    Form,
    Button,
    Alert,
    Spinner,
    Image,
  } from "react-bootstrap";
import axios from "axios";
import { API_URL } from "../config";
import loginImage from "../assets/login.svg";


const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/forgot-password`, {
        email,
      });
      setLoading(false);

      setMessage(response.data.message || "Reset link sent to your email.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset email.");
    }
  };

  return (
<Container
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: "100vh" }}
    >      
    <Row className="w-100 mt-5">
        <Col md={6} className="d-none d-md-block h-100">
              <div className="d-flex align-items-center justify-content-center h-100 p-4">
                <Image
                  src={loginImage} // Replace with the correct image path
                  alt="Login Image"
                  className="rounded"
                  style={{ objectFit: "cover", width: "100%", maxWidth: "400px" }}
                />
              </div>
            </Col>    
        <Col md={6}
            className="d-flex justify-content-center align-items-center p-4"
        >
        <div className="w-100" style={{ maxWidth: "400px" }}>
          <h3>Forgot Password</h3>
          {message && <Alert variant="success">{message}</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group controlId="formEmail">
              <Form.Label>Email address</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>
            <Button className="mt-3 w-100" variant="primary" type="submit">
              {loading ? (
                <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                />
                ) : (
                    "Send Reset Link"
                )}
            </Button>
          </Form>
            </div>
        </Col>
      </Row>
    </Container>
  );
};

export default ForgotPassword;