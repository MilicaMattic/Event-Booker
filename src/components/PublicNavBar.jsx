import {
  Navbar,
  Nav,
  Container,
  Button,
  NavDropdown,
  Form,
  FormControl,
} from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { isAuthenticated, logout } from "../auth.js";
import { useState, useEffect } from "react";
import api from "../../axiosInstance";

const PublicNavBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/category");
        console.log("fetchovane kategorije:", response.data);

        setCategories(response.data);
      } catch (error) {
        console.error("Greška pri dohvatanju kategorija za meni:", error);
      }
    };

    const fetchTags = async () => {
      try {
        const response = await api.get("/event/tag");
        console.log("fetchovani tagovi:", response.data);

        setTags(response.data);
      } catch (error) {
        console.error("Greška pri dohvatanju TAGOVA za meni:", error);
      }
    };

    fetchCategories();
    fetchTags();
  }, []); //prazan niz - poziva se samo jednom

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?term=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <Navbar bg="primary" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">
          RAF Event Booker
        </Navbar.Brand>

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link
              as={Link}
              to="/"
              className={location.pathname === "/" ? "active" : ""}
            >
              Početna
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/mostVisited"
              className={location.pathname === "/mostVisited" ? "active" : ""}
            >
              Najposećeniji
            </Nav.Link>

            <NavDropdown title="Kategorije" id="basic-nav-dropdown">
              {categories.length > 0 ? (
                categories.map((category) => (
                  <NavDropdown.Item
                    key={category.category_id}
                    as={Link}
                    to={`/category/${category.category_id}`}
                    className="dropdown-item-spacing"
                  >
                    {category.name}
                  </NavDropdown.Item>
                ))
              ) : (
                <NavDropdown.Item disabled>Učitavanje...</NavDropdown.Item>
              )}
            </NavDropdown>

            <NavDropdown title="Tagovi" id="basic-nav-dropdown">
              {tags.length > 0 ? (
                tags.map((tag) => (
                  <NavDropdown.Item
                    key={tag.tag_id}
                    as={Link}
                    to={`/event/tag/${tag.tag_id}`}
                    className="dropdown-item-spacing"
                  >
                    {tag.name}
                  </NavDropdown.Item>
                ))
              ) : (
                <NavDropdown.Item disabled>Učitavanje...</NavDropdown.Item>
              )}
            </NavDropdown>
          </Nav>

          <Form className="d-flex" onSubmit={handleSearch}>
            <FormControl
              type="search"
              placeholder="Pretraga događaja"
              className="me-2"
              aria-label="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button variant="outline-light" type="submit">
              Pretraži
            </Button>
          </Form>

          <div className="ms-3">
            {isAuthenticated() ? (
              <Button variant="danger" onClick={() => logout(navigate)}>
                Logout
              </Button>
            ) : (
              <Button variant="success" as={Link} to="/login">
                Login
              </Button>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default PublicNavBar;
