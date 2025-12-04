import React, { useState, useEffect } from "react";
import { Alert, Pagination } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";

import EventList from "../components/EventList.jsx";
import api from "../../axiosInstance";

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("term");
  const [searchEvents, setSearchEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const eventsPerPage = 10; //fiksno

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!searchTerm) {
        setLoading(false);
        setSearchEvents([]);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await api.get("/event/search", {
          params: {
            term: searchTerm,
            page: currentPage,
            limit: eventsPerPage,
          },
        });
        setSearchEvents(response.data);
        setTotalPages(response.data.totalPages);
      } catch (err) {
        setError("Nije moguće učitati događaje.");
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [searchTerm]);

  // Funkcije za promenu stranice
  const handleNextPage = () => {
    setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages)); //ne ide preko broja totalPage
  };

  const handlePrevPage = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1)); // ne ide ispod 1
  };

  const renderPaginationItems = () => {
    // predstavlja broj u paginaciji   1  2  3  4  5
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
      <EventList
        title={`Rezultati pretrage za: "${searchTerm}"`}
        events={searchEvents}
      />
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

export default SearchPage;
