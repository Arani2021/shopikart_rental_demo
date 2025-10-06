import React, { useState, useEffect, useCallback } from 'react';
import { getRentalProducts } from '../services/api'; // Existing API use koro
import { Link } from 'react-router-dom';
import { 
  Container, 
  Grid, 
  Card, 
  CardMedia, 
  CardContent, 
  Typography, 
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  CircularProgress
} from '@mui/material';

const RentalPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    minPrice: '',
    maxPrice: ''
  });

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getRentalProducts(filters);
      setProducts(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load rental products');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  if (loading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Container>
      <Box textAlign="center" mt={5}>
        <Typography color="error" variant="h6">{error}</Typography>
        <Button variant="contained" onClick={fetchProducts} sx={{ mt: 2 }}>
          Retry
        </Button>
      </Box>
    </Container>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Rental Properties
      </Typography>

      {/* Filters */}
      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Category</InputLabel>
          <Select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            label="Category"
          >
            <MenuItem value="">All Categories</MenuItem>
            <MenuItem value="car">Cars</MenuItem>
            <MenuItem value="bike">Bikes</MenuItem>
            <MenuItem value="house">Houses</MenuItem>
            <MenuItem value="bungalow">Bungalows</MenuItem>
            <MenuItem value="apartment">Apartments</MenuItem>
          </Select>
        </FormControl>

        <TextField
          name="location"
          label="Location"
          value={filters.location}
          onChange={handleFilterChange}
          sx={{ minWidth: 200 }}
        />

        <TextField
          name="minPrice"
          label="Min Price/Day"
          type="number"
          value={filters.minPrice}
          onChange={handleFilterChange}
          sx={{ minWidth: 150 }}
        />

        <TextField
          name="maxPrice"
          label="Max Price/Day"
          type="number"
          value={filters.maxPrice}
          onChange={handleFilterChange}
          sx={{ minWidth: 150 }}
        />
      </Box>

      {/* Products Grid */}
      <Grid container spacing={3}>
        {products.map((product) => (
          <Grid item xs={12} sm={6} md={4} key={product._id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardMedia
                component="img"
                height="200"
                image={product.images[0] || 'https://via.placeholder.com/300x200'}
                alt={product.title}
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography gutterBottom variant="h6" component="h2">
                  {product.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  📍 {product.location}
                </Typography>
                <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                  ₹{product.pricePerDay}/day
                </Typography>
              </CardContent>
              <Box sx={{ p: 2 }}>
                <Button
                  component={Link}
                  to={`/rental/${product._id}`}
                  variant="contained"
                  fullWidth
                >
                  View Details
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {products.length === 0 && (
        <Box textAlign="center" mt={5}>
          <Typography variant="h6" color="text.secondary">
            No rental properties found
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default RentalPage;