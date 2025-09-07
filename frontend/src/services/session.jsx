import axios from "axios";

//const API_URL = import.meta.env.VITE_API_URL;
import { API_URL } from '../config';

export const startSession = async (token, quiz_id) => {
  try {
    const res = await axios.post(
      `${API_URL}/sessions/start/${quiz_id}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data;
  } catch (error) {
    console.error("Error starting session:", error);
    throw error;
  }
};

export const joinSession = async (sessionId, nickname) => {
  const res = await axios.post(`${API_URL}/sessions/join`, {
    session_id: sessionId,
    nickname,
  });
  return res.data;
};

export const getSession = async (sessionId) => {
  try {
    const res = await axios.get(`${API_URL}/sessions/${sessionId}`);
    console.log("Session data:", res.data); // Log the session data
    return res.data;
  } catch (error) {
    console.error("Error fetching session:", error);
    throw error;
  }
};

export const getSessions = async (token) => {
  try {
    const res = await axios.get(`${API_URL}/sessions/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log("Sessions data:", res.data); // Log the sessions data
    return res.data;
  } catch (error) {
    console.error("Error fetching sessions:", error);
    throw error.response.data;
  }
}


export class QuizWebSocketService {
  constructor(sessionId, userId, nickname = "Host") {
    this.sessionId = sessionId;
    this.userId = userId;
    this.nickname = nickname;
    this.socket = null;
    this.messageHandlers = {};
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
    this.reconnectDelay = 1000;
  }

  async connect() {
    return new Promise((resolve, reject) => {
      try {
        this.socket = new WebSocket(
          `wss://${API_URL.replace('https://', '')}/sessions/ws/${this.sessionId}/${this.userId}?nickname=${this.nickname}`
        );

        this.socket.onopen = () => {
          console.log("WebSocket connected");
          this.reconnectAttempts = 0;
          resolve();
        };

        this.socket.onmessage = (event) => {
          const message = JSON.parse(event.data);
          if (this.messageHandlers[message.type]) {
            this.messageHandlers[message.type](message);
          }
        };

        this.socket.onclose = (event) => {
          console.log("WebSocket disconnected", event);
          if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
            setTimeout(() => {
              this.reconnectAttempts++;
              console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
              this.connect();
            }, this.reconnectDelay);
          }
        };

        this.socket.onerror = (error) => {
          console.error("WebSocket error:", error);
          reject(error);
        };
      } catch (error) {
        console.error("WebSocket initialization error:", error);
        reject(error);
      }
    });
  }

  on(eventType, handler) {
    this.messageHandlers[eventType] = handler;
  }

  setTimer(duration) {
    this.send({ 
      type: "set_timer", 
      duration: duration 
    });
  }

  startQuiz() {
    this.send({ type: "start_quiz" });
  }

  sendAnswer(questionIndex, answer) {
    try {
      this.send({
        type: "answer",
        questionIndex,
        answer,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error sending answer:", error);
      throw error;
    }
  }

  nextQuestion() {
    this.send({ type: "next_question" });
  }

  endQuiz() {
    this.send({ type: "end_quiz" });
  }

  send(message) {
    if (this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
    }
  }
}