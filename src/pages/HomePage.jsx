import React, { useState, useEffect } from "react";
import { Alert, Pagination } from "react-bootstrap";
import EventList from "../components/EventList.jsx";
import api from "../../axiosInstance";

const HomePage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const eventsPerPage = 10; //fiksno

  useEffect(() => {
    const fetchLatestEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get("/event/latest", {
          params: {
            page: currentPage,
            limit: eventsPerPage,
          },
        });

        // setujem stanja na osnovu API odgovora
        setEvents(response.data.events);
        setTotalPages(response.data.totalPages);
      } catch (error) {
        console.error("Greška prilikom dohvatanja najnovijih događaja:", error);
        setError("Nije moguće učitati događaje.");
      } finally {
        setLoading(false);
      }
    };

    fetchLatestEvents();
  }, [currentPage]);

  // Funkcije za promenu stranice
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

  if (loading) return <p>Učitavanje...</p>;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <>
      <EventList title="Najnoviji Događaji" events={events} />

      {/* Kontrole za paginaciju */}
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
  );
};

export default HomePage;
