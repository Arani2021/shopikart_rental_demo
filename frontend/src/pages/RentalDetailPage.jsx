import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRentalProductById, createRentalBooking } from '../services/api';
import {
  Container,
  Grid,
  Typography,
  Button,
  TextField,
  Box,
  Card,
  CardMedia,
  CircularProgress,
  Paper
} from '@mui/material';

const RentalDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    startDate: '',
    endDate: '',
    customerDetails: {
      name: '',
      email: '',
      phone: '',
      address: ''
    }
  });

  const fetchProduct = useCallback(async () => {
    try {
      const data = await getRentalProductById(id);
      setProduct(data);
    } catch (err) {
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const calculateTotal = () => {
    if (!bookingData.startDate || !bookingData.endDate || !product) return 0;
    const days = Math.ceil(
      (new Date(bookingData.endDate) - new Date(bookingData.startDate)) / (1000 * 60 * 60 * 24)
    );
    return days > 0 ? days * product.pricePerDay : 0;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    try {
      await createRentalBooking({
        productId: id,
        ...bookingData
      });
      
      alert('Booking successful!');
      navigate('/my-bookings');
    } catch (err) {
      alert(err.message || 'Booking failed. Please login first.');
      console.error('Booking error:', err);
    }
  };

  if (loading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
      <CircularProgress />
    </Box>
  );

  if (!product) return (
    <Container>
      <Typography variant="h6" color="error" textAlign="center" mt={5}>
        Product not found
      </Typography>
    </Container>
  );

  const totalDays = calculateTotal() / product.pricePerDay || 0;
  const totalPrice = calculateTotal();

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={4}>
        {/* Product Info */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardMedia
              component="img"
              height="400"
              image={product.images[0] || 'https://via.placeholder.com/600x400'}
              alt={product.title}
            />
          </Card>
          
          <Box mt={3}>
            <Typography variant="h4" gutterBottom>
              {product.title}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              📍 {product.location}
            </Typography>
            <Typography variant="h5" color="primary" gutterBottom>
              ₹{product.pricePerDay} per day
            </Typography>
            <Typography variant="body1" paragraph>
              {product.description}
            </Typography>

            {product.specifications && (
              <Paper sx={{ p: 2, mt: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Specifications
                </Typography>
                {product.specifications.bedrooms && (
                  <Typography>🛏️ {product.specifications.bedrooms} Bedrooms</Typography>
                )}
                {product.specifications.bathrooms && (
                  <Typography>🚿 {product.specifications.bathrooms} Bathrooms</Typography>
                )}
                {product.specifications.area && (
                  <Typography>📐 {product.specifications.area}</Typography>
                )}
                {product.specifications.features && product.specifications.features.length > 0 && (
                  <Box mt={1}>
                    {product.specifications.features.map((feature, idx) => (
                      <Typography key={idx}>✓ {feature}</Typography>
                    ))}
                  </Box>
                )}
              </Paper>
            )}
          </Box>
        </Grid>

        {/* Booking Form */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, position: 'sticky', top: 20 }}>
            <Typography variant="h5" gutterBottom>
              Book Now
            </Typography>
            <Box component="form" onSubmit={handleBooking}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                required
                margin="normal"
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: new Date().toISOString().split('T')[0] }}
                value={bookingData.startDate}
                onChange={(e) => setBookingData({ ...bookingData, startDate: e.target.value })}
              />

              <TextField
                fullWidth
                label="End Date"
                type="date"
                required
                margin="normal"
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: bookingData.startDate || new Date().toISOString().split('T')[0] }}
                value={bookingData.endDate}
                onChange={(e) => setBookingData({ ...bookingData, endDate: e.target.value })}
              />

              <TextField
                fullWidth
                label="Name"
                required
                margin="normal"
                value={bookingData.customerDetails.name}
                onChange={(e) => setBookingData({
                  ...bookingData,
                  customerDetails: { ...bookingData.customerDetails, name: e.target.value }
                })}
              />

              <TextField
                fullWidth
                label="Email"
                type="email"
                required
                margin="normal"
                value={bookingData.customerDetails.email}
                onChange={(e) => setBookingData({
                  ...bookingData,
                  customerDetails: { ...bookingData.customerDetails, email: e.target.value }
                })}
              />

              <TextField
                fullWidth
                label="Phone"
                type="tel"
                required
                margin="normal"
                value={bookingData.customerDetails.phone}
                onChange={(e) => setBookingData({
                  ...bookingData,
                  customerDetails: { ...bookingData.customerDetails, phone: e.target.value }
                })}
              />

              <TextField
                fullWidth
                label="Address"
                multiline
                rows={2}
                required
                margin="normal"
                value={bookingData.customerDetails.address}
                onChange={(e) => setBookingData({
                  ...bookingData,
                  customerDetails: { ...bookingData.customerDetails, address: e.target.value }
                })}
              />

              {totalDays > 0 && (
                <Paper sx={{ p: 2, mt: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                  <Typography>Total Days: {totalDays}</Typography>
                  <Typography variant="h6">Total Price: ₹{totalPrice}</Typography>
                </Paper>
              )}

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                sx={{ mt: 2 }}
              >
                Confirm Booking
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default RentalDetailPage;