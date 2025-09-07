import axios from "axios";

//const API_URL = import.meta.env.VITE_API_URL;
import { API_URL } from '../config';

export const generateQuiz = async (
  token,
  upload_data_id,
  no_of_questions,
  difficulty,
  quiz_type
) => {
  console.log(
    "generateQuiz",
    token,
    upload_data_id,
    no_of_questions,
    difficulty,
    quiz_type
  );
  try {
    const response = await axios.post(
      `${API_URL}/quiz/generate_quiz`,
      {
        upload_data_id,
        no_of_questions,
        difficulty,
        quiz_type,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw error;
  }
};

export const getQuizzes = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/quiz/get_quizzes`, {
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

export const getQuiz = async (token, quiz_id) => {
  console.log("getQuiz", quiz_id);
  try {
    const response = await axios.get(`${API_URL}/quiz/get_quiz/${quiz_id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error getting quiz:", error);
    throw error;
  }
};

export const shareQuiz = async (token, quiz_id, shareData) => {
  console.log("shareQuiz", quiz_id, shareData);
  try {
    const response = await axios.post(
      `${API_URL}/quiz/share_quiz`,
      {
        quiz_id: quiz_id,
        expires_at: shareData.expires_at || null,
        password: shareData.password || null,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error sharing quiz:", error);
    throw error;
  }
}

export const getSharedQuiz = async (token, share_id) => {

  try {
    const response = await axios.get(`${API_URL}/quiz/get_shared_quiz/${share_id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error getting quiz:", error);
    throw error;
  }
};

export const updateQuiz = async (token, quiz_id, updatedData) => {
  try {
    const response = await axios.put(
      `${API_URL}/quiz/update_quiz/${quiz_id}`,
      updatedData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    console.log(response.data);
    return response.data;
  } catch (error) {
    console.error("Error updating quiz:", error);
    throw error;
  }
};

// Export quiz in a specific format
export const exportQuiz = async (token, quiz_id, file_type) => {
  try {
    const response = await axios.post(
      `${API_URL}/quiz/export/${quiz_id}/${file_type}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob", // Important for handling binary data (e.g., PDF, DOCX)
      }
    );

    // Create a temporary link to download the file
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;

    // Set the filename based on the file type
    let filename = `quiz.${file_type}`;
    if (file_type === "moodle_xml") filename = "quiz.xml";
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error(`Error exporting quiz as ${file_type}:`, error);
    throw error;
  }
};