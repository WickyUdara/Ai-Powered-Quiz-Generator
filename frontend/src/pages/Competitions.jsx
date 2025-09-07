import useAuthRedirect from "../hooks/useAuthRedirect";
import { useState, useEffect, useContext } from "react";
import { Container, Card, ListGroup, Button, Alert } from "react-bootstrap";
import { Link } from "react-router";
import { getSessions } from "../services/session";
import { AuthContext } from "../context/authContext";

function Competitions() {
  useAuthRedirect();
  const { user } = useContext(AuthContext);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        if (!user) throw new Error("User not authenticated.");
        const data = await getSessions(user.token);
        console.log("Fetched Sessions:", data);
        setSessions(data);
      } catch (err) {
        console.error("Error fetching sessions:", err);
        if (err.detail != "No sessions found for this user") {
          setError("Failed to load quiz sessions. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [user]);

  if (!user) {
    return (
      <Container className="mt-5 pt-5">
        <Alert variant="danger" className="text-center">
          User not authenticated. Please login to view competitions.
        </Alert>
      </Container>
    );
  }

  // Helper function to calculate leaderboard with ranks
  const getLeaderboardWithRanks = (participants) => {
    const sorted = [...participants]
      .filter(p => typeof p.score === 'number')
      .sort((a, b) => b.score - a.score);

    const ranked = [];
    let currentRank = 1;
    let currentScore = null;

    for (let i = 0; i < sorted.length; i++) {
      const player = sorted[i];

      if (i === 0 || player.score !== currentScore) {
        currentRank = i + 1;
      }

      ranked.push({
        ...player,
        rank: currentRank,
      });

      currentScore = player.score;
    }

    return ranked.slice(0, 3); // Only top 3
  };

  // Separate sessions by status
  const waitingSessions = sessions.filter(
    session => session.status === "waiting"
  );

  const completedSessions = sessions.filter(
    session => session.status === "completed"
  );

  return (
    <Container className="mt-5 pt-5">
      <h1 className="text-center mb-5">Your Hosted Quiz Competitions</h1>

      {/* Loading State */}
      {loading && (
        <Alert variant="info" className="text-center">
          Loading your competitions...
        </Alert>
      )}

      {/* Error State */}
      {error && (
        <Alert variant="danger" className="text-center">
          {error}
        </Alert>
      )}

      {/* Waiting Sessions Section */}
      {!loading && !error && waitingSessions.length > 0 && (
        <>
          <h2 className="mb-4">⏳ Waiting / In Progress</h2>
          <Container className="mb-5 pb-5 border-bottom">
            {waitingSessions.map((session) => {

              return (
                <Card key={session.session_id} className="shadow-sm px-0 mb-4">
                  <Card.Header as="h5" className="text-center">
                    
                      Session ID: {session.session_id.slice(0, 8)}...
                    
                  </Card.Header>
                  <Card.Body>
                    <Card.Text className="ps-3">
                      <Link
                        to={`/quiz/${session.quiz_id}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        View Quiz
                      </Link>
                    </Card.Text>
                    <Card.Text className="ps-3">
                      Participants: {session.participants.length}
                    </Card.Text>
                    
                  </Card.Body>
                  <Card.Footer className="text-center px-4">
                    <Link
                      to={`/quiz/host/dashboard/${session.session_id}`}
                      className="text-decoration-none"
                    >
                      <Button variant="primary" className="w-100">
                        Go to Dashboard
                      </Button>
                    </Link>
                  </Card.Footer>
                </Card>
              );
            })}
          </Container>
        </>
      )}

      {/* Completed Sessions Section */}
      {!loading && !error && completedSessions.length > 0 && (
        <>
          <h2 className="my-4">✅ Completed</h2>
          <Container>
            {completedSessions.map((session) => {
              const topPlayers = getLeaderboardWithRanks(session.participants);

              return (
                <Card key={session.session_id} className="shadow-sm px-0 mb-4">
                  <Card.Header as="h5" className="text-center">
                    
                      Session ID: {session.session_id.slice(0, 8)}...
                    
                  </Card.Header>
                  <Card.Body>
                    <Card.Text className="ps-3">
                      <Link
                        to={`/quiz/${session.quiz_id}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        View Quiz
                      </Link>
                    </Card.Text>
                    <Card.Text className="ps-3">
                      Participants: {session.participants.length}
                    </Card.Text>
                    <Card.Text className="ps-3 fw-bold">Top Players:</Card.Text>
                    <ListGroup variant="flush">
                      {topPlayers.length > 0 ? (
                        topPlayers.map((player, index) => (
                          <ListGroup.Item key={index} className="p-1 ps-3">
                            {player.rank}. {player.nickname}{" "}
                            {player.rank === 1
                              ? "🥇"
                              : player.rank === 2
                              ? "🥈"
                              : player.rank === 3
                              ? "🥉"
                              : ""}
                          </ListGroup.Item>
                        ))
                      ) : (
                        <ListGroup.Item className="p-1 ps-3 text-muted">
                          No scores recorded
                        </ListGroup.Item>
                      )}
                    </ListGroup>
                  </Card.Body>
                  <Card.Footer className="text-center px-4">
                    <Link
                      to={`/quiz/host/dashboard/${session.session_id}`}
                      className="text-decoration-none"
                    >
                      <Button variant="primary" className="w-100">
                        View Results
                      </Button>
                    </Link>
                  </Card.Footer>
                </Card>
              );
            })}
          </Container>
        </>
      )}

      {/* No Sessions Found */}
      {!loading &&
        !error &&
        waitingSessions.length === 0 &&
        completedSessions.length === 0 && (
          <Alert variant="warning" className="text-center">
            You have not hosted any Quiz Competition. Please host one to view your competitions.
          </Alert>
        )}
    </Container>
  );
}

export default Competitions;