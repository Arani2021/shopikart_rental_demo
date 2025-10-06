import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get('/api/rentals/bookings/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="my-bookings">
      <h1>My Bookings</h1>
      {bookings.length === 0 ? (
        <p>No bookings yet</p>
      ) : (
        <div className="bookings-list">
          {bookings.map(booking => (
            <div key={booking._id} className="booking-card">
              <img src={booking.product.images[0]} alt={booking.product.title} />
              <div className="booking-info">
                <h3>{booking.product.title}</h3>
                <p>Start: {new Date(booking.startDate).toLocaleDateString()}</p>
                <p>End: {new Date(booking.endDate).toLocaleDateString()}</p>
                <p>Total: ₹{booking.totalPrice}</p>
                <p>Status: <span className={`status ${booking.status}`}>{booking.status}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;