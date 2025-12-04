import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../axiosInstance";
import { Container, Button, Form } from "react-bootstrap";
import EventList from "../components/EventList.jsx";

const EventDetailsPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [comments, setComments] = useState([]);
  const [commentInteractions, setCommentInteractions] = useState({});
  const [newCommentText, setNewCommentText] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");
  const [loading, setLoading] = useState(true);
  const [similarEvents, setSimilarEvents] = useState([]);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        // session storage
        let viewedEvents =
          JSON.parse(sessionStorage.getItem("viewedEvents")) || [];
        console.log("Trenutni viewedEvents iz sessionStorage:", viewedEvents);

        // da li je event vec nije posecen
        if (!viewedEvents.includes(id)) {
          console.log("Ovaj event jos nije posecen, povecavam broj pregleda");

          const patchRes = await api.patch(`/event/${id}/view`);
          console.log("PATCH odgovor sa servera:", patchRes.data);

          // dodajem u storage da se ne broji opet
          viewedEvents.push(id);
          sessionStorage.setItem("viewedEvents", JSON.stringify(viewedEvents));
          console.log(
            "Novi viewedEvents upisan u sessionStorage:",
            viewedEvents
          );
        } else {
          console.log(
            "Event je već pogledan ranije, ne povecavam broj pregleda"
          );
        }

        const response = await api.get(`/event/${id}`);
        setEvent(response.data);
        setLikes(response.data.likes);
        setDislikes(response.data.dislikes);
        console.log("likes and dislikes ", likes, dislikes);

        console.log("FEtchovan dogadjaj:", response.data);
      } catch (err) {
        console.error("greška prilikom dohvatanja događaja:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchComments = async () => {
      try {
        const response = await api.get(`/comment/${id}`);
        console.log("komentari: ", response);

        setComments(response.data);

        const storedInteractions = JSON.parse(
          sessionStorage.getItem("commentInteractions")
        );
        //  ako sessionStorage vrati null
        setCommentInteractions(storedInteractions || {});
      } catch (error) {
        console.error("Greška prilikom dohvatanja komentara:", error);
      }
    };
    const fetchSimilarEvents = async () => {
      try {
        const response = await api.get(`/event/${id}/similar`);
        setSimilarEvents(response.data || []);
        console.log("SIMILAR RESPONSE: ", response.data);
      } catch (error) {
        console.error("Greška prilikom dohvatanja sličnih događaja:", error);
      }
    };

    fetchSimilarEvents();
    fetchEvent();
    fetchComments();
  }, [id]);

  const handleLike = async () => {
    let likedEvents = JSON.parse(sessionStorage.getItem("likedEvents")) || [];
    let dislikedEvents =
      JSON.parse(sessionStorage.getItem("dislikedEvents")) || [];

    if (!likedEvents.includes(id) && !dislikedEvents.includes(id)) {
      try {
        await api.patch(`/event/${id}`, { likes: likes + 1 });
        setLikes(likes + 1);
        likedEvents.push(id);
        sessionStorage.setItem("likedEvents", JSON.stringify(likedEvents));
      } catch (error) {
        console.error("Greška prilikom lajkovanja:", error);
      }
    }
  };

  const handleDislike = async () => {
    let likedEvents = JSON.parse(sessionStorage.getItem("likedEvents")) || [];
    let dislikedEvents =
      JSON.parse(sessionStorage.getItem("dislikedEvents")) || [];

    if (!likedEvents.includes(id) && !dislikedEvents.includes(id)) {
      try {
        await api.patch(`/event/${id}`, { dislikes: dislikes + 1 });
        setDislikes(dislikes + 1);
        dislikedEvents.push(id);
        sessionStorage.setItem(
          "dislikedEvents",
          JSON.stringify(dislikedEvents)
        );
      } catch (error) {
        console.error("Greška prilikom dislajkovanja:", error);
      }
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    console.log(
      "handle submitcoment parametri: ",
      id,
      commentAuthor,
      newCommentText
    );

    try {
      const response = await api.post(`/comment`, {
        event_id: id,
        author_name: commentAuthor,
        comment_text: newCommentText,
      });
      console.log("response.data ", response, response.data);

      setComments((prevComments) => [...prevComments, response.data]);

      setNewCommentText("");
      setCommentAuthor("");
    } catch (error) {
      console.error("Greška prilikom dodavanja komentara:", error);
    } finally {
    }
  };

  const handleCommentLike = async (commentId) => {
    // ucitavam interakcije sa komentarima iz sessionStorage
    const commentInteractions =
      JSON.parse(sessionStorage.getItem("commentInteractions")) || {};

    // proveravamo da li je kom vec lajkovan ili dislajkovan
    if (!commentInteractions[commentId]) {
      try {
        const commentToUpdate = comments.find(
          (comment) => comment.comment_id === commentId
        );

        await api.patch(`/comment/${commentId}`, {
          likes: commentToUpdate.likes + 1,
        });

        setComments((prevComments) =>
          prevComments.map((comment) =>
            comment.comment_id === commentId
              ? { ...comment, likes: comment.likes + 1 }
              : comment
          )
        );

        // pravim interakciju za trenutni komentar u sessionStorage
        const newInteractions = {
          ...commentInteractions,
          [commentId]: "liked",
        };

        setCommentInteractions(newInteractions);

        // cuvam interakciju u sessionStorage
        sessionStorage.setItem(
          "commentInteractions",
          JSON.stringify(newInteractions)
        );
      } catch (error) {
        console.error("Greška prilikom lajkovanja komentara:", error);
      }
    }
  };

  const handleCommentDislike = async (commentId) => {
    const commentInteractions =
      JSON.parse(sessionStorage.getItem("commentInteractions")) || {};

    if (!commentInteractions[commentId]) {
      try {
        const commentToUpdate = comments.find(
          (comment) => comment.comment_id === commentId
        );

        if (!commentToUpdate) {
          console.error("Komentar nije pronađen u lokalnom stanju.");
          return;
        }

        await api.patch(`/comment/${commentId}`, {
          dislikes: commentToUpdate.dislikes + 1,
        });

        setComments((prevComments) =>
          prevComments.map((comment) =>
            comment.comment_id === commentId
              ? { ...comment, dislikes: comment.dislikes + 1 }
              : comment
          )
        );

        const newInteractions = {
          ...commentInteractions,
          [commentId]: "disliked",
        };

        setCommentInteractions(newInteractions);

        sessionStorage.setItem(
          "commentInteractions",
          JSON.stringify(newInteractions)
        );
      } catch (error) {
        console.error("Greška prilikom dislajkovanja komentara:", error);
      }
    }
  };

  if (loading) {
    return <p>Učitavanje...</p>;
  }
  if (!event) return <p>Događaj nije pronađen.</p>;

  return (
    <Container className="py-4">
      <h1>{event.title}</h1>
      <p>
        <strong>Datum i vreme:</strong> {event.date_and_time}
      </p>
      <p>
        <strong>Lokacija:</strong> {event.location}
      </p>
      <p>
        <strong>Ime autora:</strong> {event.authorName}
      </p>
      <p>
        <strong>Kategorija:</strong> {event.categoryName}
      </p>
      <p>{event.description}</p>
      <p>
        <strong>Objavljeno:</strong>{" "}
        {new Date(event.created_at).toLocaleString()}
      </p>

      <p>
        <strong>Broj poseta:</strong> {event.number_of_visits}
      </p>
      <div className="d-flex align-items-center mt-4">
        <div className="me-3 text-center">
          <strong>Lajkovi:</strong> {likes}
          <Button
            variant="outline-primary"
            onClick={handleLike}
            className="d-block mt-2"
          >
            👍
          </Button>
        </div>
        <div className="text-center">
          <strong>Dislajkovi:</strong> {dislikes}
          <Button
            variant="outline-danger"
            onClick={handleDislike}
            className="d-block mt-2"
          >
            👎
          </Button>
        </div>
      </div>
      <div className="mt-5">
        <h2>Komentari</h2>
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.comment_id} className="border p-3 mb-3">
              <p>
                <strong>Autor:</strong> {comment.author_name}
              </p>
              <p>{comment.comment_text}</p>
              <p className="text-muted">
                Datum: {new Date(comment.created_at).toLocaleString()}
              </p>
              <div className="d-flex align-items-center">
                <Button
                  variant="outline-primary"
                  onClick={() => handleCommentLike(comment.comment_id)}
                  className="me-2"
                  disabled={!!commentInteractions[comment.comment_id]}
                >
                  👍 {comment.likes}
                </Button>
                <Button
                  variant="outline-danger"
                  onClick={() => handleCommentDislike(comment.comment_id)}
                  className="me-2"
                  disabled={!!commentInteractions[comment.comment_id]}
                >
                  👎 {comment.dislikes}
                </Button>
              </div>
            </div>
          ))
        ) : (
          <p>Još nema komentara.</p>
        )}
        <div className="mt-5">
          <h2>Dodaj komentar</h2>
          <Form onSubmit={handleSubmitComment}>
            <Form.Group className="mb-3" controlId="commentText">
              <Form.Label>Tekst komentara</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="commentAuthor">
              <Form.Label>Ime autora</Form.Label>
              <Form.Control
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
              />
            </Form.Group>
            <Button variant="primary" type="submit">
              Pošalji komentar
            </Button>
          </Form>
        </div>
      </div>

      <div className="mt-5">
        {" "}
        <EventList
          title="Slični dogadjaji"
          events={similarEvents}
          cardVariant="similar"
        />
      </div>
    </Container>
  );
};

export default EventDetailsPage;
