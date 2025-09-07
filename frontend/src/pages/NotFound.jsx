import { Container } from "react-bootstrap";

function NotFound() {
    return (
        <Container className="d-flex flex-column justify-content-center align-items-center vh-100 text-center">
            <h1 className="display-3 fw-bold text-danger">404</h1>
            <h2 className="text-muted">Page Not Found</h2>
            <p className="text-secondary">The page you are looking for doesn't exist.</p>
        </Container>
    );
}

export default NotFound;
