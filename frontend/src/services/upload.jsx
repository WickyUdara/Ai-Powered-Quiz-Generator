import axios from "axios";

// Base URL from environment variables
//const API_URL = import.meta.env.VITE_API_URL;
import { API_URL } from '../config';

// Function to upload a file
export const uploadFile = async (file, token) => {
  try {
    // Create FormData object
    const formData = new FormData();
    formData.append("file", file);

    // Make the POST request with headers
    const response = await axios.post(`${API_URL}/source/upload`, formData, {
      headers: {
        Authorization: `Bearer ${token}`, // Add the authentication token
        "Content-Type": "multipart/form-data", // Required for file uploads
      },
    });

    return response.data; // Return the response data
  } catch (error) {
    // Handle errors
    if (error.response) {
      console.error(error.response.data); // Log backend error details
      throw error.response.data; // Throw backend error details
    } else {
      throw new Error("An error occurred while uploading the file.");
    }
  }
};

export const uploadText = async (text, token) => {
  try {
    // Make the POST request with JSON payload
    const response = await axios.post(
      `${API_URL}/source/upload_text`,
      { text }, // Send the text as a JSON object
      {
        headers: {
          Authorization: `Bearer ${token}`, // Add the authentication token
          "Content-Type": "application/json", // Required for JSON payloads
        },
      }
    );

    return response.data; // Return the response data
  } catch (error) {
    // Handle errors
    if (error.response) {
      console.error(error.response.data); // Log backend error details
      throw error.response.data; // Throw backend error details
    } else {
      throw new Error("An error occurred while uploading the text.");
    }
  }
};

export const uploadImageFiles = async (files, token) => {
  try {
    // Create FormData object
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file); // Append each file to the "files" key
    });

    // Make the POST request with headers
    const response = await axios.post(`${API_URL}/source/upload_images`, formData, {
      headers: {
        Authorization: `Bearer ${token}`, // Add the authentication token
        "Content-Type": "multipart/form-data", // Required for file uploads
      },
    });

    return response.data; // Return the response data
  } catch (error) {
    // Handle errors
    if (error.response) {
      console.error(error.response.data); // Log backend error details
      throw error.response.data; // Throw backend error details
    } else {
      throw new Error("An error occurred while uploading the file.");
    }
  }
};

export const uploadAudioFile = async (file, token) => {
  try {
    // Create FormData object
    const formData = new FormData();
    formData.append("file", file);

    // Make the POST request with headers
    const response = await axios.post(`${API_URL}/source/upload_audio`, formData, {
      headers: {
        Authorization: `Bearer ${token}`, // Add the authentication token
        "Content-Type": "multipart/form-data", // Required for file uploads
      },
    });

    return response.data; // Return the response data
  } catch (error) {
    // Handle errors
    if (error.response) {
      console.error(error.response.data); // Log backend error details
      throw error.response.data; // Throw backend error details
    } else {
      throw new Error("An error occurred while uploading the file.");
    }
  }
};


export const getUploads = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/source/get_sources`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error getting quizzes:", error);
    throw error;
  }
};


export const sendYtLink = async(youtubeLink,token) => {
  try {
    const response = await axios.post(`${API_URL}/source/uploadYtTranscript`, 
      { youtube_link: youtubeLink }, 
      {
      headers: {
        Authorization: `Bearer ${token}`, 
        "Content-Type": "application/json", 
      },
    }
  );
  return response.data;
  } catch (error) {
    console.error("Error sending YouTube link:", error);
    throw error; 
  }
}

export const sendWebLink = async(webLink, token) => {
  try {
    const response = await axios.post(`${API_URL}/source/uploadWebData`, 
      { web_link: webLink }, 
      {
      headers: {
        Authorization: `Bearer ${token}`, 
        "Content-Type": "application/json", 
      },
    }
  );
  return response.data;
  } catch (error) {
    console.error("Error sending Web link:", error);
    throw error; 
  }
}
