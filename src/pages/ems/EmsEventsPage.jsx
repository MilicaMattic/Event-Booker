import api from "../../../axiosInstance";
import { useSearchParams } from "react-router-dom";
import React, { useState, useEffect, useMemo } from "react";
import { getCurrentUser } from "../../auth";
import {
  Table,
  Button,
  Row,
  Col,
  Modal,
  Form,
  FormControl,
  Alert,
  Pagination,
} from "react-bootstrap";

const EmsEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [categories, setCategories] = useState([]);
  const [originalEvent, setOriginalEvent] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  let [searchParams, setSearchParams] = useSearchParams();

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const eventsPerPage = 10; //fiksno

  const currentUser = getCurrentUser();

  // Funkcija prihvata pojam za pretragu
  const fetchEvents = async (searchTerm) => {
    setLoading(true);
    setError(null);
    try {
      let response;
      // Ako postoji pojam za pretragu, šalje se API poziv na /event/search
      if (searchTerm) {
        response = await api.get("/event/search", {
          params: { term: searchTerm },
        });
        // S obzirom na to da search API sada vraća objekat sa svojstvom "events",
        // moramo pravilno pristupiti podacima
        /* const sorted = response.data.events.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        ); */
        setEvents(response.data);
      } else {
        // Inace se dohv svi događaji
        response = await api.get("/event/all", {
          params: {
            page: currentPage,
            limit: eventsPerPage,
          },
        });
        const sorted = response.data.events.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setEvents(sorted);
        setTotalPages(response.data.totalPages);
      }
    } catch (err) {
      console.error("Greška pri dohvatanju događaja:", err);
      setError("Greška pri dohvatanju događaja.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    const response = await api.get("/category");
    setCategories(response.data);
  };

  useEffect(() => {
    const searchTerm = searchParams.get("search");
    fetchEvents(searchTerm);
  }, [searchParams, currentPage]);

  useEffect(() => {
    fetchCategories(); // Dohvati kategorije samo jednom
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const term = searchInput.trim(); // trim uklanja ' ' sa pocetka i kraja stringa
    if (term) {
      setSearchParams({ search: term });
    } else {
      setSearchParams({});
    }
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setOriginalEvent(null);
    setFormData({
      title: "",
      description: "",
      location: "",
      date_and_time: "",
      autor_id: "",
      tags: "",
      category_id: "",
      max_capacity: "",
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (event) => {
    setIsEditing(true);
    setOriginalEvent(event);
    setFormData(event);
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    //prvo provera da li je edit
    if (isEditing) {
      // polja koja su se promenila
      const changedFields = {};
      for (const key in formData) {
        if (formData[key] !== originalEvent[key]) {
          changedFields[key] = formData[key];
        }
      }
      if (Object.keys(changedFields).length === 0) {
        //  zatvori modal ako nema promena
        setShowModal(false);
        return;
      }

      // konvertujem brojeve pre slanja, ako su se promenili
      if (changedFields.category_id) {
        changedFields.category_id = parseInt(changedFields.category_id, 10);
      }
      if (changedFields.max_capacity) {
        changedFields.max_capacity =
          parseInt(changedFields.max_capacity, 10) || 0;
      }

      console.log("Šaljem samo izmenjena polja (PATCH):", changedFields);

      try {
        await api.patch(`/event/${formData.event_id}`, changedFields);

        setShowModal(false);
        fetchEvents(searchParams.get("search")); // Osveži listu događaja
      } catch (err) {
        console.error("Greška prilikom ažuriranja događaja:", err);
        setError(
          err.response?.data?.message || "Došlo je do greške pri ažuriranju."
        );
      }

      //ako nije edit onda je add: logika za create event
    } else {
      const payload = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        date_and_time: formData.date_and_time,
        autor_id: currentUser.id,
        tags: formData.tags,
        category_id: formData.category_id,
        max_capacity: formData.max_capacity,
      };

      // Frontend validacija za kreiranje
      if (
        !payload.title ||
        !payload.description ||
        !payload.location ||
        !payload.date_and_time ||
        !payload.category_id
      ) {
        setError(
          "Naziv, opis, lokacija , mesto i vreme, kategorija su obavezna polja."
        );
        return;
      }

      console.log("Šaljem novi događaj (POST):", payload);

      try {
        await api.post("/event", payload);
        setShowModal(false);
        fetchEvents(searchParams.get("search")); // proveri da li ima nesto za pretrazivanje ili je prazno
      } catch (err) {
        console.error("Greška prilikom kreiranja događaja:", err);
        setError(
          err.response?.data?.message || "Došlo je do greške pri kreiranju."
        );
      }
    }
  };

  const handleDelete = async (eventId) => {
    if (
      window.confirm("Da li ste sigurni da želite da obrišete ovaj događaj?")
    ) {
      await api.delete(`/event/${eventId}`);
      console.log("Brisanje događaja sa ID:", eventId);
      fetchEvents(searchParams.get("search"));
    }
  };

  if (loading) return <p>Učitavanje...</p>;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Upravljanje Događajima</h2>
        <Button variant="primary" onClick={handleOpenAddModal}>
          Dodaj novi događaj
        </Button>
      </div>

      <Form className="mb-4" onSubmit={handleSearchSubmit}>
        <Row>
          <Col md={10}>
            <FormControl
              type="search"
              placeholder="Pretraži po naslovu/opisu"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </Col>
          <Col md={2}>
            <Button variant="primary" type="submit" className="w-100">
              Pretraži
            </Button>
          </Col>
        </Row>
      </Form>

      {searchParams.get("search") && (
        <Alert variant="info">
          Prikazani su rezultati pretrage za:{" "}
          <strong>"{searchParams.get("search")}"</strong>
        </Alert>
      )}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Naslov događaja</th>
            <th>Ime autora</th>
            <th>Datum kreiranja</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {events.length > 0 ? (
            events.map((event) => (
              <tr key={event.event_id}>
                <td>{event.title}</td>
                <td>{event.authorName}</td>
                <td>{new Date(event.created_at).toLocaleDateString()}</td>
                <td>
                  <Button
                    variant="warning"
                    size="sm"
                    className="me-2"
                    onClick={() => handleOpenEditModal(event)}
                  >
                    Izmeni
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(event.event_id)}
                  >
                    Obriši
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="text-center">
                Nema događaja za prikaz.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {totalPages > 1 && !searchParams.get("search") && (
        <Pagination className="justify-content-center mt-4">
          <Pagination.Prev
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          />
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Pagination.Item
              key={page}
              active={page === currentPage}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Pagination.Item>
          ))}
          <Pagination.Next
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          />
        </Pagination>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {isEditing ? "Izmeni Događaj" : "Dodaj Novi Događaj"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleFormSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Naziv događaja</Form.Label>
              <Form.Control
                type="text"
                required
                value={formData.title || ""}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Opis</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                required
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Mesto održavanja</Form.Label>
                  <Form.Control
                    type="text"
                    required
                    value={formData.location || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Datum i vreme</Form.Label>
                  <Form.Control
                    type="text"
                    required
                    value={formData.date_and_time || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        date_and_time: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Kategorija</Form.Label>
                  <Form.Select
                    required
                    value={formData.category_id || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: e.target.value })
                    }
                  >
                    <option value="">Izaberi kategoriju</option>
                    {categories.map((cat) => (
                      <option key={cat.category_id} value={cat.category_id}>
                        {cat.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Tagovi (razdvojeni zapetom)</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.tags || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, tags: e.target.value })
                    }
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3" style={{ width: "200px" }}>
              <Form.Label>Max. kapacitet</Form.Label>
              <Form.Control
                type="number"
                min="0"
                value={formData.max_capacity ?? ""}
                onChange={(e) =>
                  setFormData({ ...formData, max_capacity: e.target.value })
                }
              />
            </Form.Group>
            <div className="text-end">
              <Button
                variant="secondary"
                onClick={() => setShowModal(false)}
                className="me-2"
              >
                Odustani
              </Button>
              <Button variant="primary" type="submit">
                Dodaj
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default EmsEventsPage;
