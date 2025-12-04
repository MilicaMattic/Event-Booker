import { Container, Row, Col } from "react-bootstrap";
import EventCard from "./EventCard";

const EventList = ({ title, events, cardVariant = "default" }) => {
  if (!events || events.length === 0) {
    return <p>Trenutno nema događaja za prikaz.</p>;
  }

  return (
    <Container fluid className="p-0">
      <h1 className="mb-4">{title}</h1>
      <Row xs={1} md={2} lg={3} className="g-4">
        {events.map((event) => (
          <Col key={event.event_id}>
            <EventCard event={event} variant={cardVariant} />
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default EventList;
