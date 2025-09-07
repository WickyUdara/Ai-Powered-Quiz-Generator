import React, { useContext } from "react";
import { Navbar, Nav, Button, Container } from "react-bootstrap";
import { NavLink } from "react-router"; // Use react-router-dom instead of react-router
import { ThemeContext } from "../context/themeContext";
import { AuthContext } from "../context/authContext";
import ICON from "../assets/logo.png";

const NavBarUser = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  return (
    <Navbar bg="primary" expand="md" className="fixed-top px-md-5 px-2 py-2">
      {/* Container for layout */}
      <Container>
        {/* Brand/Logo */}
        <Navbar.Brand>
          <NavLink
            to="/dashboard"
            className="text-decoration-none text-white"
            end
          >
            <img
              src={ICON}
              alt="Logo"
              style={{ width: "30px", marginBottom: "1px" }}
            />
            QuizSpark
          </NavLink>
        </Navbar.Brand>

        {/* Toggle Button for Mobile */}
        <Navbar.Toggle aria-controls="basic-navbar-nav" className="border-0" />

        {/* Collapsible Navigation Menu */}
        <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
          {/* Centered Links */}
          <Nav className="mx-auto flex-column flex-md-row">
            <NavLink
              to="/dashboard"
              className="text-decoration-none text-white text-center text-md-start mx-2 px-3 py-2"
              end
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/quizzes"
              className="text-decoration-none text-white text-center text-md-start mx-2 px-3 py-2"
              end
            >
              Quizzes
            </NavLink>
            <NavLink
              to="/uploads"
              className="text-decoration-none text-white text-center text-md-start mx-2 px-3 py-2"
              end
            >
              Uploads
            </NavLink>
            <NavLink
              to="/competition"
              className="text-decoration-none text-white text-center text-md-start mx-2 px-3 py-2"
              end
            >
              Competitions
            </NavLink>
          </Nav>
          <Nav className="ms-auto flex-column flex-md-row">
            <Button variant={theme} className="w-100 w-md-auto">
              <NavLink
                to="/profile"
                className={
                  "text-decoration-none text-nowrap d-block px-3 " +
                  (theme === "light" ? "text-dark" : "text-white")
                }
                end
              >
                <i className="bi bi-person-circle"></i> {user.name}
              </NavLink>
            </Button>
          </Nav>

          <Button
            onClick={toggleTheme}
            variant={theme === "light" ? "outline-light" : "outline-dark"}
            className="ms-md-3 mt-3 mt-md-0"
          >
            {theme === "light" ? (
              <i className="bi bi-sun-fill"></i>
            ) : (
              <i className="bi bi-moon-stars-fill"></i>
            )}
          </Button>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavBarUser;
