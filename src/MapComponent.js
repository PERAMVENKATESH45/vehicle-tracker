import React, { useState, useEffect, useRef } from "react";
import { GoogleMap, Marker, Polyline, useLoadScript } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "100vh",
};

const center = {
  lat: 17.385044,
  lng: 78.486671,
};

const libraries = ["places"];

const MapComponent = () => {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: "AIzaSyA9XhNXWuEKFOzyt6me4KX_tL4XpL88NHA", // Replace with your key
    libraries,
  });

  const [route, setRoute] = useState([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const mapRef = useRef(null);
  const intervalRef = useRef(null);

  // ✅ Load dummy route
  useEffect(() => {
    fetch("/dummy-route.json")
      .then((res) => res.json())
      .then((data) => setRoute(data))
      .catch((err) => console.error("Failed to load route:", err));
  }, []);

  // ✅ Simulate vehicle movement
  useEffect(() => {
    if (isPlaying && route.length > 0) {
      intervalRef.current = setInterval(() => {
        setIndex((prev) => {
          if (prev < route.length - 1) return prev + 1;
          clearInterval(intervalRef.current);
          return prev;
        });
        setElapsed((prev) => prev + 5);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isPlaying, route]);

  // ✅ Calculate current position (fallback to center)
  const position =
    route.length > 0
      ? { lat: route[index].latitude, lng: route[index].longitude }
      : center;

  const path = route.map((p) => ({ lat: p.latitude, lng: p.longitude }));

  // ✅ Follow vehicle on map
  useEffect(() => {
    if (mapRef.current && route.length > 0) {
      mapRef.current.panTo(position);
    }
  }, [index]); // always run, no early return

  // ✅ Calculate Speed
  const calcSpeed = () => {
    if (index < 1 || route.length < 2) return 0;
    const prev = route[index - 1];
    const curr = route[index];
    const dist = getDistanceFromLatLon(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
    return (dist / 5) * 3.6; // km/h
  };

  // ✅ Hide info when clicking elsewhere
  const handleMapClick = () => setShowInfo(false);

  // ✅ Loading state (AFTER hooks)
  if (!isLoaded || route.length === 0) {
    return <p style={{ textAlign: "center", marginTop: "40px" }}>Loading map...</p>;
  }

  return (
    <div style={{ position: "relative" }}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={17}
        onLoad={(map) => (mapRef.current = map)}
        onClick={handleMapClick}
      >
        <Polyline path={path} options={{ strokeColor: "#1976d2", strokeWeight: 4 }} />

        <Marker
          key={index}
          position={position}
          onClick={() => setShowInfo(true)}
          icon={{
            url: "https://cdn-icons-png.flaticon.com/512/744/744465.png",
            scaledSize: new window.google.maps.Size(45, 45),
          }}
        />
      </GoogleMap>

      {showInfo && (
        <div
          style={{
            position: "absolute",
            top: 20,
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "white",
            borderRadius: "10px",
            padding: "16px",
            width: "340px",
            boxShadow: "0px 4px 12px rgba(0,0,0,0.2)",
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <img src="https://cdn-icons-png.flaticon.com/512/744/744465.png" alt="vehicle" width="32" />
              <div>
                <h3 style={{ margin: 0, fontSize: "16px" }}>WIRELESS</h3>
                <p style={{ fontSize: "12px", color: "gray", margin: 0 }}>
                  Vijay Nagar Rd, Hyderabad
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowInfo(false)}
              style={{
                background: "transparent",
                border: "none",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              ❌
            </button>
          </div>

          <div style={{ marginTop: "12px", fontSize: "13px" }}>
            <p><b>Speed:</b> {calcSpeed().toFixed(2)} km/h</p>
            <p><b>Elapsed:</b> {elapsed}s</p>
            <p><b>Lat:</b> {route[index].latitude.toFixed(6)}</p>
            <p><b>Lng:</b> {route[index].longitude.toFixed(6)}</p>
            <p><b>Status:</b> Running</p>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
            <button
              onClick={() => setIsPlaying((p) => !p)}
              style={{
                flex: 1,
                background: isPlaying ? "#e53935" : "#43a047",
                color: "white",
                border: "none",
                padding: "6px",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ✅ Distance helper function
function getDistanceFromLatLon(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default MapComponent;
