import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Alert, Pagination } from "react-bootstrap";
import EventList from "../components/EventList";
import api from "../../axiosInstance";

const TagPage = () => {
  const { tagId } = useParams();

  const [events, setEvents] = useState([]);
  const [tagName, setTagName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stanje za paginaciju
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const eventsPerPage = 10; // Fiksni broj događaja po stranici

  useEffect(() => {
    const fetchTagData = async () => {
      setLoading(true);
      setError(null);
      try {
        const eventsResponse = await api.get(`/event/tag/${tagId}`, {
          params: {
            page: currentPage,
            limit: eventsPerPage,
          },
        });
        const fetchedEvents = eventsResponse.data;

        console.log("dobijeni eventoviii za tag ", fetchedEvents);

        if (fetchedEvents.length > 0) {
          setTagName(fetchedEvents[0].tagName);
        }

        setEvents(fetchedEvents);
        setTotalPages(fetchedEvents.totalPages);
      } catch (err) {
        setError("Nema eventova sa ovim tagom");
        console.error("Greška:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTagData();
  }, [tagId, currentPage]);

  const handleNextPage = () => {
    setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages));
  };

  const handlePrevPage = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
  };

  const renderPaginationItems = () => {
    let items = [];
    for (let i = 1; i <= totalPages; i++) {
      items.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </Pagination.Item>
      );
    }
    return items;
  };

  if (loading) {
    return <p>Učitavanje događaja...</p>;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <div>
      <>
        <EventList title={`Događaji sa tagom: ${tagName}`} events={events} />
        {events.length === 0 && (
          <Alert variant="info" className="text-center mt-4">
            Nema događaja sa ovim tagom.
          </Alert>
        )}

        <div className="d-flex justify-content-center my-4">
          <Pagination>
            <Pagination.Prev
              onClick={handlePrevPage}
              disabled={currentPage === 1}
            />
            {renderPaginationItems()}
            <Pagination.Next
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
            />
          </Pagination>
        </div>
      </>
    </div>
  );
};

export default TagPage;
