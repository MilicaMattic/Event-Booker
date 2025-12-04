import React, { useState, useEffect } from "react";
import { Alert } from "react-bootstrap";
import EventList from "../components/EventList.jsx";
import api from "../../axiosInstance";

const MostVisitedPage = () => {
  const [topEvents, setTopEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTopEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get("/event/most-visited");

        setTopEvents(response.data);
      } catch (err) {
        setError("Nije moguće učitati događaje.");
      } finally {
        setLoading(false);
      }
    };

    fetchTopEvents();
  }, []);

  if (loading) return <p>Učitavanje...</p>;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <EventList
      title="10 Najposećenijih Događaja"
      events={topEvents}
      cardVariant="most-visited"
    />
  );
};

export default MostVisitedPage;
