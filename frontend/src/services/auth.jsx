import axios from "axios";

//const API_URL = import.meta.env.VITE_API_URL;
import { API_URL } from '../config';

// Register new user
export const registerUser = async (name, email, password) => {
  try {
    const response = await axios.post(`${API_URL}/auth/register`, {
      name,
      email,
      password,
    });
    return response.data; // { message, user_id }
  } catch (error) {
    throw error.response.data;
  }
};

// Log in and get JWT token
export const loginUser = async (email, password) => {
  console.log("API_URL", API_URL);
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email,
      password,
    });
    return response.data; // { token, user_id, name }
  } catch (error) {
    console.error("Error logging in:", error.response.data);
    throw error.response.data;
  }
};

// Validate user by token
export const validateUser = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/auth/validate`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data; // { message, success }
  } catch (error) {
    throw error.response.data;
  }
};

// Get user profile
export const userProfile = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/auth/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data; // { user_id, email, name }
  } catch (error) {
    throw error.response.data;
  }
}

export const changePassword = async (token, oldPassword, newPassword) => {
  try {
    const response = await axios.post(`${API_URL}/auth/change-password`, {
      new_password: newPassword,
      old_password: oldPassword,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data; 
  } catch (error) {
    console.error("Error changing password:", error.response.data);
    throw error.response.data;
  }
}

export const resetPassword = async (token, newPassword) => {
  try {
    const response = await axios.post(
      `${API_URL}/auth/reset-password`,
      {
        token: token,
        new_password: newPassword,
      }
    );
    return response.data; 
  } catch (error) {
    console.error("Error resetting password:", error.response?.data || error.message);
    throw error.response?.data || { message: "Password reset failed" };
  }
};

export const uploadProfilePic = async (token, base64Image) => {
  console.log(base64Image);
  try {
    const res = await axios.post(`${API_URL}/auth/change-profile-pic`, {
      profile_pic: base64Image
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log(res.data.message);
    return res.data.message; // { message, profile_pic }
  } catch (err) {
    console.error("Failed to upload profile picture:", err.response?.data);
    throw { message: "Failed to upload profile picture", success: false }
  }
};