import { Outlet, Link, useNavigate } from "react-router-dom";
import { Container, Navbar, Nav, Button } from "react-bootstrap";
import { getCurrentUser, logout } from "../auth";

const EmsLayout = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout(navigate);
  };

  return (
    <div>
      <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
        <Container>
          <Navbar.Brand as={Link} to="/ems">
            EMS
          </Navbar.Brand>
          <Navbar.Collapse id="ems-navbar-nav">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/ems/categories">
                Kategorije
              </Nav.Link>
              <Nav.Link as={Link} to="/ems/events">
                Događaji
              </Nav.Link>
              {user && user.role === "admin" && (
                <Nav.Link as={Link} to="/ems/users">
                  Korisnici
                </Nav.Link>
              )}
            </Nav>

            <Button
              variant="outline-light"
              onClick={handleLogout}
              className="ms-3"
            >
              Logout
            </Button>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container>
        <Outlet />
      </Container>
    </div>
  );
};

export default EmsLayout;
