import React, { useState } from "react";
import api from "../../axiosInstance";
import { Form, Button, Container, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { login } from "../auth";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      console.log("Slanje login requesta:", { email, password });

      // saljem podatke na back
      const response = await api.post("/auth/login", { email, password });

      console.log("Odgovor sa servera:", response.data);

      // podaci sa back-a , iz authController
      const { token } = response.data;
      const { user } = response.data;

      //zapisujem ih u localStorage
      login(token, user);

      console.log("pozivam login i prosledjujem mu:", token, user);

      navigate("/ems");
    } catch (error) {
      console.error("Login failed:", error);
      setError(
        error?.response?.data?.message || "Neuspešna prijava. Pokušajte ponovo."
      );
    } finally {
      console.log("handleLoginSubmit završena");
    }
  };

  return (
    <Container className="mt-5" style={{ maxWidth: "500px" }}>
      <h2>Prijava na sistem</h2>
      <Form onSubmit={handleLoginSubmit}>
        {error && <Alert variant="danger">{error}</Alert>}

        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Lozinka</Form.Label>
          <Form.Control
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Form.Group>

        <Button variant="primary" type="submit">
          Prijavi se
        </Button>
      </Form>
    </Container>
  );
};

export default LoginPage;
