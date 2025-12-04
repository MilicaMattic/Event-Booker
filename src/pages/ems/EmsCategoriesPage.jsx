import api from "../../../axiosInstance";
import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Alert } from "react-bootstrap";

const EmsCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/category");
      //console.log("fetched categories: ", response.data);

      setCategories(response.data);
    } catch (err) {
      setError("Greška pri dohvatanju kategorija.");
    } finally {
      setLoading(false);
    }
  };

  // useEffect se poziva samo jednom, kada se komponenta prvi put učita
  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/category", newCategory);
      console.log("Slanje nove kategorije:", newCategory);
      setShowAddModal(false);
      fetchCategories();
    } catch (err) {
      if (err.response) {
        if (err.response.status === 409) {
          alert("Kategorija sa ovim imenom već postoji.");
        }
      }
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(
        `/category/${editingCategory.category_id}`,
        editingCategory
      );
      console.log("Slanje izmenjene kategorije:", editingCategory);
      setShowEditModal(false);
      fetchCategories();
    } catch (err) {
      setError("Greška pri izmeni kategorije.");
    }
  };

  const handleDelete = async (categoryId) => {
    if (
      window.confirm("Da li ste sigurni da želite da obrišete ovu kategoriju?")
    ) {
      try {
        await api.delete(`/category/${categoryId}`);
        console.log("Brisanje kategorije sa ID:", categoryId);
        fetchCategories();
      } catch (err) {
        alert("Nije moguće obrisati kategoriju jer u njoj postoje događaji.");
      }
    }
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setShowEditModal(true);
  };

  if (loading) return <p>Učitavanje...</p>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Kategorije</h2>
        <Button variant="primary" onClick={() => setShowAddModal(true)}>
          Dodaj novu kategoriju
        </Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Naziv</th>
            <th>Opis</th>
            <th style={{ width: "150px" }}>Akcije</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category.category_id}>
              <td>{category.name}</td>
              <td>{category.description}</td>
              <td>
                <Button
                  variant="warning"
                  size="sm"
                  className="me-2"
                  onClick={() => openEditModal(category)}
                >
                  Izmeni
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(category.category_id)}
                >
                  Obriši
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Dodaj Novu Kategoriju</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Naziv</Form.Label>
              <Form.Control
                type="text"
                required
                onChange={(e) =>
                  setNewCategory({ ...newCategory, name: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Opis</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                required
                onChange={(e) =>
                  setNewCategory({
                    ...newCategory,
                    description: e.target.value,
                  })
                }
              />
            </Form.Group>
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Odustani
            </Button>
            <Button variant="primary" type="submit" className="ms-2">
              Sačuvaj
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {editingCategory && (
        <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Izmeni Kategoriju</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form onSubmit={handleEditSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Naziv</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={editingCategory.name}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      name: e.target.value,
                    })
                  }
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Opis</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  required
                  value={editingCategory.description}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      description: e.target.value,
                    })
                  }
                />
              </Form.Group>
              <Button
                variant="secondary"
                onClick={() => setShowEditModal(false)}
              >
                Odustani
              </Button>
              <Button variant="primary" type="submit" className="ms-2">
                Sačuvaj Izmene
              </Button>
            </Form>
          </Modal.Body>
        </Modal>
      )}
    </div>
  );
};

export default EmsCategoriesPage;
