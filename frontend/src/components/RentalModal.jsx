import React, { useState } from 'react';
import { createRental } from '../services/api';
import './RentalModal.css';

const RentalModal = ({ product, onClose, onSuccess }) => {
  const [rentalDuration, setRentalDuration] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Calculate total price
  const totalPrice = product.rentalPrice * rentalDuration;

  // Calculate end date
  const calculateEndDate = () => {
    if (!startDate) return '';
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + rentalDuration);
    return end.toLocaleDateString('en-IN');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const rentalData = {
        productId: product._id,
        rentalDuration: Number(rentalDuration),
        startDate,
        deliveryAddress: address
      };

      const response = await createRental(rentalData);
      
      alert('Rental order created successfully!');
      onSuccess(response.rental || response);
      onClose();
    } catch (err) {
      console.error('Rental creation error:', err);
      setError(err.message || 'Failed to create rental order');
    } finally {
      setLoading(false);
    }
  };

  const handleAddressChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        <h2>Rent: {product.name}</h2>
        
        <div className="product-info">
          <img src={product.image || '/placeholder-image.jpg'} alt={product.name} />
          <p><strong>Rental Price:</strong> ₹{product.rentalPrice}/day</p>
          {product.description && (
            <p className="product-description">{product.description}</p>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Duration */}
          <div className="form-group">
            <label>Rental Duration (Days)</label>
            <input
              type="number"
              min="1"
              max="30"
              value={rentalDuration}
              onChange={(e) => setRentalDuration(e.target.value)}
              required
            />
          </div>

          {/* Start Date */}
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          {/* End Date Display */}
          {startDate && (
            <div className="info-display">
              <strong>End Date:</strong> {calculateEndDate()}
            </div>
          )}

          {/* Delivery Address Section */}
          <div className="address-section">
            <h3>Delivery Address</h3>
            
            <div className="form-group">
              <label>Street Address</label>
              <input
                type="text"
                name="street"
                value={address.street}
                onChange={handleAddressChange}
                placeholder="Enter full street address"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={address.city}
                  onChange={handleAddressChange}
                  placeholder="City"
                  required
                />
              </div>

              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  value={address.state}
                  onChange={handleAddressChange}
                  placeholder="State"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={address.pincode}
                  onChange={handleAddressChange}
                  placeholder="Pincode"
                  pattern="[0-9]{6}"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={address.phone}
                  onChange={handleAddressChange}
                  placeholder="Phone number"
                  pattern="[0-9]{10}"
                  required
                />
              </div>
            </div>
          </div>

          {/* Price Summary */}
          <div className="price-summary">
            <div className="price-row">
              <span>Rental Price per day:</span>
              <span>₹{product.rentalPrice}</span>
            </div>
            <div className="price-row">
              <span>Duration:</span>
              <span>{rentalDuration} days</span>
            </div>
            <div className="price-row total">
              <span><strong>Total Amount:</strong></span>
              <span><strong>₹{totalPrice}</strong></span>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Processing...' : `Confirm Rental - ₹${totalPrice}`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RentalModal;