import { Outlet } from "react-router-dom";
import PublicNavBar from "../components/PublicNavBar";
import { Container } from "react-bootstrap";
import MostReactedEvents from "../components/MostReactedEvents";

const Footer = () => (
  <footer className="bg-light text-center p-3 mt-auto">
    <Container>
      <p className="mb-0">
        &copy; {new Date().getFullYear()} RAF Event Booker.
      </p>
    </Container>
  </footer>
);

const PublicLayout = () => {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      <PublicNavBar />
      <main className="py-4">
        <Container>
          <div className="row">
            {/* Glavni sadržaj */}
            <div className="col-md-9">
              {/* 
            OUTLET !!!
            React Router ce na ovom mestu automatski ubaciti komponentu 
            za odg putanju 
          */}

              <Outlet />
            </div>

            {/* Sidebar */}
            <div className="col-md-3">
              <MostReactedEvents />
            </div>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
};

export default PublicLayout;
