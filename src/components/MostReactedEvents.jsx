import { useEffect, useState } from "react";
import api from "../../axiosInstance";
import EventList from "./EventList";
import EventCard from "./EventCard";

const MostReactedEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMostReacted = async () => {
      try {
        const response = await api.get("/event/most-reacted"); // 👈 endpoint na backendu
        console.log("most reacted events fetched ", response.data);

        setEvents(response.data);
      } catch (err) {
        console.error(
          "Greška prilikom dohvatanja najviše reagovanih događaja:",
          err
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMostReacted();
  }, []);

  if (loading) {
    return <p>Učitavanje...</p>;
  }

  /*  return (
    <div>
      <EventList
        title="Najviše reakcija"
        events={events}
        cardVariant="most-visited"
      />
    </div>
  ); */

  return (
    <div>
      <h5 className="mb-3">Najviše reakcija</h5> {/* Naslov za sekciju */}
      <div className="d-flex flex-column gap-3">
        {" "}
        {/* Koristimo flexbox za vertikalno slaganje sa razmakom */}
        {events.map((event) => (
          <EventCard
            key={event.event_id}
            event={event}
            variant="most-visited"
          />
        ))}
      </div>
    </div>
  );
};

export default MostReactedEvents;
