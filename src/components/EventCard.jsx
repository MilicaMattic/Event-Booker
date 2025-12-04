import React from "react";
import { Card } from "react-bootstrap";
import { Link } from "react-router-dom";

const getShortDescription = (text, length = 100) => {
  if (!text) return "";
  return text.length > length ? text.slice(0, length) + "..." : text;
};

const EventCard = ({ event, variant = "default" }) => {
  const categoryNameToDisplay = event.categoryName || event.category;

  return (
    <Card className="h-100 shadow-sm">
      <Card.Body className="d-flex flex-column">
        {/* Naslov je uvek vidljiv */}
        <Card.Title>
          <Link
            to={`/event/${event.event_id}`}
            style={{ textDecoration: "none" }}
          >
            {event.title}
          </Link>
        </Card.Title>

        {/* samo kratak opis */}
        {variant === "most-visited" && (
          <Card.Text>{getShortDescription(event.description, 80)}</Card.Text>
        )}

        {/* 'default' prikazuje kategoriju i opis */}
        {variant === "default" && (
          <>
            <Card.Subtitle className="mb-2 text-muted">
              {categoryNameToDisplay}
            </Card.Subtitle>
            <Card.Text>{getShortDescription(event.description, 120)}</Card.Text>
          </>
        )}

        {/* 'similar'  prikazuje naslov, kratak opis, kategoriju, datum */}
        {variant === "similar" && (
          <>
            <Card.Subtitle className="mb-2 text-muted">
              {categoryNameToDisplay}
            </Card.Subtitle>
            <Card.Text>{getShortDescription(event.description, 80)}</Card.Text>
            <small className="text-muted">
              Objavljeno: {new Date(event.created_at).toLocaleDateString()}
            </small>
          </>
        )}

        <div className="mt-auto pt-2">
          {/* datum samo ako varijanta NIJE 'most-visited' i 'similar' */}
          {variant !== "most-visited" && variant !== "similar" && (
            <small className="text-muted">
              Objavljeno: {new Date(event.created_at).toLocaleDateString()}
            </small>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default EventCard;
