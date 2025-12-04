import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Alert,
  Modal,
  Form,
  Row,
  Col,
  Pagination,
} from "react-bootstrap";
import api from "../../../axiosInstance";

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({});

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const eventsPerPage = 10; //fiksno

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/user", {
        params: {
          page: currentPage,
          limit: eventsPerPage,
        },
      });

      if (response.data && Array.isArray(response.data.users)) {
        setUsers(response.data.users);
        setTotalPages(response.data.totalCount);
      } else {
        console.error(
          "Odgovor sa servera nije u očekivanom formatu (očekivan je niz):",
          response.data
        );
        alert("Došlo je do greške pri obradi podataka.");
      }
    } catch (err) {
      console.error("Greška pri dohvatanju korisnika:", err);
      alert(
        "Došlo je do greške prilikom učitavanja korisnika. Molimo pokušajte ponovo."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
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
    for (let i = 1; i <= 2; i++) {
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

  const handleToggleActive = async (userId, currentStatus) => {
    const action = currentStatus ? "deaktivirati" : "aktivirati";
    if (
      window.confirm(`Da li ste sigurni da želite da ${action} ovog korisnika?`)
    ) {
      try {
        await api.patch(`/user/${userId}`, { isActive: !currentStatus });
        fetchUsers();
      } catch (err) {
        setError("Došlo je do greške prilikom promene statusa.");
      }
    }
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setEditingUser(null);
    setFormData({
      // Resetuj formu za novog korisnika
      fullName: "",
      email: "",
      role: "eventCreator",
      password: "",
      confirmPassword: "",
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (user) => {
    setIsEditing(true);
    setEditingUser(user);
    setFormData(user);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (isEditing) {
      const changedFields = {};
      for (const key in formData) {
        if (key === "password" || key === "user_id") continue; // ova polja se ne menjaju
        // uporedi polja iz forme sa originalom
        if (formData[key] !== editingUser[key]) {
          changedFields[key] = formData[key];
        }
      }

      if (Object.keys(changedFields).length === 0) {
        return handleCloseModal();
      }

      try {
        await api.patch(`/user/${editingUser.user_id}`, changedFields);
        handleCloseModal();
        fetchUsers();
      } catch (err) {
        setError(
          err.response?.data?.message || "Došlo je do greške pri izmeni."
        );
      }
    } else {
      if (formData.password !== formData.confirmPassword) {
        return setError("Lozinke se ne poklapaju.");
      }

      try {
        const payload = {
          fullName: formData.fullName,
          email: formData.email,
          role: formData.role,
          password: formData.password,
        };
        await api.post("/user", payload);
        handleCloseModal();
        fetchUsers();
      } catch (err) {
        setError(
          err.response?.data?.message || "Došlo je do greške pri dodavanju."
        );
      }
    }
  };

  if (loading) {
    return <p>Učitavanje korisnika...</p>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Upravljanje Korisnicima</h2>
        <Button variant="primary" onClick={handleOpenAddModal}>
          Dodaj novog korisnika
        </Button>
      </div>

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Ime i prezime</th>
            <th>Email</th>
            <th>Tip korisnika</th>
            <th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            // Ako ima korisnika, mapiramo ih i prikazujemo red po red
            users.map((user) => (
              <tr key={user.user_id}>
                <td>{user.fullName}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <Button
                    variant="warning"
                    size="sm"
                    className="me-2"
                    onClick={() => handleOpenEditModal(user)}
                  >
                    Izmeni
                  </Button>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleToggleActive(user.user_id, user.isActive)
                    }
                  >
                    {user.isActive === 1 ? "Deaktiviraj" : "Aktiviraj"}
                  </Button>
                </td>
              </tr>
            ))
          ) : (
            //  ako nema korisnika
            <tr>
              <td colSpan="4" className="text-center">
                Nema korisnika za prikaz.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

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

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {isEditing ? "Izmeni Korisnika" : "Dodaj Novog Korisnika"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleFormSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Ime i prezime</Form.Label>
              <Form.Control
                type="text"
                name="fullName"
                required
                value={formData.fullName || ""}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                required
                value={formData.email || ""}
                onChange={handleInputChange}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Tip korisnika</Form.Label>
              <Form.Select
                name="role"
                value={formData.role || ""}
                onChange={handleInputChange}
              >
                <option value="event_creator">Event Creator</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>

            {!isEditing && (
              <Row>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>Lozinka</Form.Label>
                    <Form.Control
                      type="password"
                      name="password"
                      required
                      value={formData.password || ""}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                </Col>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>Potvrdi lozinku</Form.Label>
                    <Form.Control
                      type="password"
                      name="confirmPassword"
                      required
                      value={formData.confirmPassword || ""}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                </Col>
              </Row>
            )}

            <div className="d-flex justify-content-end mt-3">
              <Button
                variant="secondary"
                onClick={handleCloseModal}
                className="me-2"
              >
                Odustani
              </Button>
              <Button variant="primary" type="submit">
                Sačuvaj
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default UserManagementPage;
