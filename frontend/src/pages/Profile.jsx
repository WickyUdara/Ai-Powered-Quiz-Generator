import { userProfile } from "../services/auth";
import useAuthRedirect from "../hooks/useAuthRedirect";
import { changePassword, uploadProfilePic } from "../services/auth";

import { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/authContext";
import {
  Container,
  Card,
  Button,
  Alert,
  Form,
  ListGroup,
  Spinner,
} from "react-bootstrap";

function Profile() {
  useAuthRedirect();

  const passwordRegex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;

  const [profile, setProfile] = useState(null);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(profile?.profilePicUrl || null);
  const [picMessage, setPicMessage] = useState({ message: "", success: null });
  const { user, logout } = useContext(AuthContext);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!user) throw new Error("User not authenticated.");
        const data = await userProfile(user.token);
        setProfile(data);

        if (data.profile_pic) {
          setPreview(data.profile_pic);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching profile:", error);
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  useEffect(() => {
    if (passwordError) {
      const timer = setTimeout(() => {
        setPasswordError("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [passwordError]);

  useEffect(() => {
    if (picMessage.message) {
      const timer = setTimeout(() => {
        setPicMessage({ message: "", success: null });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [picMessage]);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (!passwordRegex.test(newPassword)) {
      setPasswordError(
        "Password must be at least 8 characters long, with at least one uppercase letter and one number."
      );
      return;
    }

    if (!passwordRegex.test(oldPassword)) {
      setPasswordError(
        "Password must be at least 8 characters long, with at least one uppercase letter and one number."
      );
      return;
    }

    try {
      setPasswordLoading(true);
      await changePassword(user.token, oldPassword, newPassword);
      setPasswordSuccess("Password changed successfully!");
      setPasswordError("");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err.detail || "Failed to change password.");
      setPasswordSuccess("");
    }
    setPasswordLoading(false);
  };

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const MAX_SIZE = 1 * 1024 * 1024; // 1MB

    if (file.size > MAX_SIZE) {
      setPicMessage({
        message: "Image size must be less than 1MB.",
        success: false,
      });
      e.target.value = null; // Clear input
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      const base64Image = e.target.result; // This is the base64 data
      setPreview(base64Image);

      // Optionally send to backend immediately
      uploadProfilePic(user.token, base64Image)
        .then((response) => {
          setPicMessage({
            message: "Profile picture updated successfully!",
            success: true,
          })
        }
        )
        .catch((err) => {
          setPicMessage({
            message: "Failed to upload profile picture",
            success: false,
          });
        });
    };

    reader.readAsDataURL(file);
  };

  if (!user) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="danger" className="text-center">
          User not authenticated. Please login to view quizzes.
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="info" className="text-center">
          Loading Profile...
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-5 pt-5">
      <h1 className="text-center mb-4">Your Profile</h1>

      {profile && (
        <Card className="shadow-sm mb-5 p-4">
          <Card.Body>
            <h3 className="mb-4">Personal Info</h3>

            <div className="mb-4">
  {/* Responsive Flexbox Layout */}
  <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between">
    {/* Profile Picture - Full width on small screens */}
    <div className="text-center text-md-start mb-3 mb-md-0">
      <div className="position-relative d-inline-block">
        <img
          src={
            preview ||
            `https://ui-avatars.com/api/?name= ${encodeURIComponent(profile.name)}&size=150`
          }
          alt="Profile"
          className="rounded-circle border"
          style={{
            width: "120px",
            height: "120px",
            objectFit: "cover",
            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          }}
        />
        <label
          htmlFor="profilePictureInput"
          className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-1"
          style={{ cursor: "pointer" }}
        >
          <i className="bi bi-camera text-white px-1"></i>
        </label>
        <input
          id="profilePictureInput"
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleProfilePicChange(e)}
        />
      </div>
    </div>

    {/* User Info - Name & Email */}
    <div className="text-start ps-md-5" style={{width: "100%"}}>
      <h3>{profile.name}</h3>
      <p className="text-muted mb-1">
        <strong>Email:</strong> {profile.email}
      </p>
    </div>
  </div>


{picMessage.message && (
  <Container>
    <Alert variant={picMessage.success ? "success" : "danger"} className="mt-3 text-center">  
      {picMessage.message}
    </Alert>
  </Container>
)}
</div>
            <hr className="my-4" />

            <h3 className="mb-4">Change Password</h3>
            {passwordSuccess && (
              <Alert variant="success">{passwordSuccess}</Alert>
            )}
            {passwordError && <Alert variant="danger">{passwordError}</Alert>}

            <Form onSubmit={handlePasswordSubmit}>
              <Form.Group className="mb-3" controlId="oldPassword">
                <Form.Label>Current Password</Form.Label>
                <Form.Control
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="newPassword">
                <Form.Label>New Password</Form.Label>
                <Form.Control
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="confirmPassword">
                <Form.Label>Confirm New Password</Form.Label>
                <Form.Control
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                />
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="me-2"
                style={{ minWidth: "150px" }}
                disabled={passwordLoading}
              >
                {passwordLoading ? (
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                  />
                ) : (
                  "Change Password"
                )}
              </Button>
            </Form>
            <hr className="my-4" />
            <Button variant="danger" onClick={logout}>
              Log Out
            </Button>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}

export default Profile;
