import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Alert, Pagination } from "react-bootstrap";
import EventList from "../components/EventList.jsx";
import api from "../../axiosInstance.js";

const CategoryPage = () => {
  const { categoryId } = useParams();
  const [events, setEvents] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stanje za paginaciju
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const eventsPerPage = 10; // Fiksni broj događaja po stranici

  useEffect(() => {
    const fetchCategoryData = async () => {
      setLoading(true);
      setError(null);
      try {
        const eventsResponse = await api.get(`/event/category/${categoryId}`, {
          params: {
            page: currentPage,
            limit: eventsPerPage,
          },
        });
        const fetchedData = eventsResponse.data;

        setEvents(fetchedData.events);
        setTotalPages(fetchedData.totalPages);

        if (fetchedData.events.length > 0) {
          setCategoryName(fetchedData.events[0].category_name);
        } else {
          const categoryResponse = await api.get(`/category/${categoryId}`);
          setCategoryName(categoryResponse.data.name);
        }
      } catch (err) {
        setError("Nije moguće učitati podatke za ovu kategoriju.");
        console.error("Greška:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryData();
  }, [categoryId, currentPage]);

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
      <EventList
        title={`Događaji u kategoriji: ${categoryName}`}
        events={events}
      />
      {events.length === 0 && (
        <Alert variant="info" className="text-center mt-4">
          Nema događaja u ovoj kategoriji.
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
    </div>
  );
};

export default CategoryPage;
