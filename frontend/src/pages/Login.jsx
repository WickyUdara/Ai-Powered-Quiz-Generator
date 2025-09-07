import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router";
import { AuthContext } from "../context/authContext";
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

import loginImage from "../assets/login.svg";

// Email validation regex
const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;

// Password validation (minimum 8 characters, at least 1 number, 1 uppercase letter)
const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(""); 
    setEmailError(""); 
    setPasswordError(""); 

    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address.");
      setLoading(false);
      return;
    }

    if (!passwordRegex.test(password)) {
      setPasswordError(
        "Password must be at least 8 characters long, with at least one uppercase letter and one number."
      );
      setLoading(false);
      return;
    }

    login(email, password)
      .then(() => {
        navigate("/dashboard");
      })
      .catch((error) => {
        setError(error || "Login failed. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (emailError) setEmailError("");
    if (error) setError(""); 
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (passwordError) setPasswordError(""); 
    if (error) setError(""); 
  };

  return (
    <Container
      className="d-flex align-items-center justify-content-center"
      style={{ minHeight: "100vh" }}
    >
      <Row className="w-100 mt-5">
        {/* Left Section for Image */}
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

        {/* Right Section for Login Form */}
        <Col
          md={6}
          className="d-flex justify-content-center align-items-center p-4"
        >
          <div className="w-100" style={{ maxWidth: "400px" }}>
            <h2 className="text-center mb-4">Login</h2>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handleLogin}>
              <Form.Group controlId="email" className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter your email"
                  value={email}
                  onChange={handleEmailChange}
                />
                {emailError && (
                  <Form.Text className="text-danger">{emailError}</Form.Text>
                )}
              </Form.Group>

              <Form.Group controlId="password" className="mb-4">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={handlePasswordChange}
                />
                {passwordError && (
                  <Form.Text className="text-danger">{passwordError}</Form.Text>
                )}
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100"
                disabled={loading}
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
                  "Login"
                )}
              </Button>
            </Form>

            {/* Forgot password link */}
            <div className="mt-3">
            <Link to="/register" className="text-decoration-none text-center text-md-start d-block d-md-inline-block">
                Don't have an account?
              </Link>
              <Link to="/forgot-password" className="text-decoration-none text-center text-md-start d-block d-md-inline-block float-md-end">
                Forgot your password?
              </Link>
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;
