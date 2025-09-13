import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import Header from "../components/layout/Header";

const UserDashboard = () => {
  const { api } = useAuth();

  const [storeList, setStoreList] = useState([]);
  const [filterValue, setFilterValue] = useState("");
  const [filterType, setFilterType] = useState("name"); // can be 'name' or 'address'
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // fetch stores whenever search changes
  const fetchStores = useMemo(() => {
    return async () => {
      setIsLoading(true);
      setFetchError("");
      try {
        const query = new URLSearchParams();
        if (filterValue) {
          query.append(filterType, filterValue);
        }
        const { data } = await api.get(`/api/stores?${query.toString()}`);
        setStoreList(data);
      } catch (err) {
        setFetchError("Unable to load stores, please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
  }, [api, filterValue, filterType]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  // handle rating submission
  const submitRating = async (storeId, ratingValue) => {
    try {
      await api.post(`/api/stores/${storeId}/ratings`, { rating: ratingValue });
      await fetchStores(); // reload stores to reflect updated rating
    } catch (err) {
      alert("Error: Could not save your rating.");
    }
  };

  return (
    <div className="dashboard-wrapper">
      <Header />
      <main className="dashboard-main">
        <h2>Browse Stores</h2>

        {/* Search */}
        <div className="search-section">
          <input
            type="text"
            placeholder={`Search by ${filterType}...`}
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="name">Name</option>
            <option value="address">Address</option>
          </select>
        </div>

        {/* Status messages */}
        {isLoading && <p>Loading stores...</p>}
        {fetchError && <p className="error-text">{fetchError}</p>}

        {/* Store list */}
        <div className="store-list">
          {!isLoading &&
            storeList.map((storeItem) => (
              <StoreCard
                key={storeItem.id}
                store={storeItem}
                onSubmitRating={submitRating}
              />
            ))}
        </div>
      </main>
    </div>
  );
};

// StoreCard component
const StoreCard = ({ store, onSubmitRating }) => {
  const [userRating, setUserRating] = useState(store.userSubmittedRating || 0);

  const handleRatingClick = () => {
    if (userRating > 0 && userRating <= 5) {
      onSubmitRating(store.id, userRating);
    } else {
      alert("Select a rating between 1 and 5.");
    }
  };

  return (
    <div className="store-card">
      <h3>{store.name}</h3>
      <p className="store-address">{store.address}</p>

      <div className="store-rating-info">
        <span>
          Overall Rating: <strong>{store.overallRating}</strong>
        </span>
        <span>
          Your Rating:{" "}
          <strong>{store.userSubmittedRating || "Not Rated Yet"}</strong>
        </span>
      </div>

      <div className="rating-controls">
        <select
          value={userRating}
          onChange={(e) => setUserRating(Number(e.target.value))}
        >
          <option value="0" disabled>
            Rate this store...
          </option>
          <option value="1">1 - Poor</option>
          <option value="2">2 - Fair</option>
          <option value="3">3 - Good</option>
          <option value="4">4 - Very Good</option>
          <option value="5">5 - Excellent</option>
        </select>
        <button onClick={handleRatingClick} className="btn-primary">
          {store.userSubmittedRating ? "Update" : "Submit"}
        </button>
      </div>
    </div>
  );
};

export default UserDashboard;
