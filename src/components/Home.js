import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActionArea,
  Typography,
  CardActions,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
  Checkbox,
  ListItemText,
  OutlinedInput,
} from "@mui/material";
import axios from "axios";

const HomeCheck = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState("");

  const [categories, setCategories] = useState([]);

  const navigate = useNavigate();
  const theme = useTheme();

  // Fetch products
  useEffect(() => {
    axios
      .get("http://localhost:8090/products/all")
      .then((response) => {
        const prods = response.data;
        setProducts(prods);
      })
      .catch((error) => console.error("Error loading products:", error));
  }, []);

  // Fetch categories
  useEffect(() => {
    axios
      .get("http://localhost:8090/category/get-all")
      .then((res) => {
        if (Array.isArray(res.data)) setCategories(res.data);
      })
      .catch((err) => console.error("Error fetching categories:", err));
  }, []);

  // Combined Filter + Sort
  useEffect(() => {
    let filtered = [...products];

    //Filter by selected categories
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(
        (product) =>
          product.categoryId !== null &&
          selectedCategories.includes(product.categoryId),
      );
    }

    // Apply sorting
    if (sortBy === "priceLowToHigh") filtered.sort((a, b) => a.price - b.price);
    else if (sortBy === "priceHighToLow")
      filtered.sort((a, b) => b.price - a.price);
    else if (sortBy === "nameAZ")
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "nameZA")
      filtered.sort((a, b) => b.name.localeCompare(a.name));

    setFilteredProducts(filtered);
  }, [products, selectedCategories, sortBy]);

  const handleSortChange = (event) => setSortBy(event.target.value);

  const truncateText = (text, maxLength) => {
    if (!text) return "";
    return text.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;
  };

  // Category filter change
  const handleCategoryChange = (event) => {
    const {
      target: { value },
    } = event;
    setSelectedCategories(typeof value === "string" ? value.split(",") : value);
  };

  return (
    <div>
      <Typography
        variant="h3"
        fontWeight="bold"
        gutterBottom
        textAlign="center"
        sx={{
          color: theme.palette.primary.main,
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        Discover Best Courses & Contents
      </Typography>
      <Typography
        variant="subtitle1"
        textAlign="center"
        gutterBottom
        sx={{ color: "text.secondary", mb: 1 }}
      >
        Browse the best courses and contents for you!
      </Typography>

      {/* Filters */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          gap: 4,
          flexWrap: "wrap",
          mb: 2,
        }}
      >
        {/* Category Filter */}
        <Box
          sx={{
            width: 260,
            p: 1,
            borderRadius: 1,
            boxShadow: 1,
            backgroundColor: "background.paper",
          }}
        >
          <FormControl fullWidth size="small">
            <InputLabel id="category-filter-label">Categories</InputLabel>
            <Select
              labelId="category-filter-label"
              multiple
              value={selectedCategories}
              onChange={handleCategoryChange}
              input={<OutlinedInput label="Categories" />}
              renderValue={(selected) =>
                categories
                  .filter((cat) => selected.includes(cat.id))
                  .map((cat) => cat.name)
                  .join(", ")
              }
            >
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  <Checkbox
                    checked={selectedCategories.includes(category.id)}
                  />
                  <ListItemText primary={category.name} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Sort */}
        <Box
          sx={{
            width: 260,
            p: 1,
            borderRadius: 1,
            boxShadow: 1,
            backgroundColor: "background.paper",
          }}
        >
          <FormControl fullWidth size="small">
            <InputLabel id="sort-by-label">Sort</InputLabel>
            <Select
              label="Sort"
              labelId="sort-by-label"
              value={sortBy}
              onChange={handleSortChange}
            >
              <MenuItem value="">None</MenuItem>

              <MenuItem value="nameAZ">Name: A to Z</MenuItem>
              <MenuItem value="nameZA">Name: Z to A</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {/* Product Grid */}
      <Box sx={{ flexGrow: 1, maxWidth: "1500px", p: 1 }}>
        <Grid container spacing={4} justifyContent="center">
          {filteredProducts.length > 0 ? (
            filteredProducts
              .filter((product) => product.isActive === true)
              .map((product) => {
                return (
                  <Grid item key={product.id} xs={12} sm={6}>
                    <Card
                      sx={{
                        height: 270,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        transition: "transform 0.3s, box-shadow 0.3s",
                        "&:hover": { transform: "scale(1.02)", boxShadow: 6 },
                        overflow: "hidden", // ensures image touches card border cleanly
                        minWidth: 250, // width
                        maxWidth: 500,
                      }}
                    >
                      <CardActionArea
                        onClick={() => navigate(`/product/${product.id}`)}
                        sx={{
                          flexGrow: 1,
                          p: 0, // remove default padding
                          m: 0, // remove default margin
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "flex-start",
                        }}
                      >
                        {/* 
                       //for images with url<CardMedia
                        component="img"
                        image={
                          product.imageUrl || "https://via.placeholder.com/300"
                        }
                        alt={product.name}
                        height="180" // slightly taller image for better proportion
                        sx={{
                          objectFit: "cover",
                          borderBottom: "1px solid #eee", // light separation line
                          display: "block",
                        }}
                      /> */}
                        <CardMedia
                          component="img"
                          image={
                            product.imageBase64
                              ? `data:image/jpeg;base64,${product.imageBase64}`
                              : product.imageUrl ||
                                "https://via.placeholder.com/300"
                          }
                          alt={product.name}
                          sx={{
                            height: 180, // fixed height
                            // width: "100%", // full width
                            width: 300,
                            // objectFit: "cover", // crop nicely
                            objectFit: "contain",
                            backgroundColor: "#ffffffff",
                            borderBottom: "1px solid #eee",
                            display: "block",
                          }}
                        />
                        <CardContent sx={{ flexGrow: 1, px: 2, py: 1 }}>
                          <Typography
                            variant="h6"
                            fontWeight="bold"
                            gutterBottom
                            noWrap
                          >
                            {product.name}
                          </Typography>
                          <Typography
                            color="text.secondary"
                            variant="body2"
                            sx={{ mb: 1 }}
                          >
                            {truncateText(product.description, 25)}
                          </Typography>

                          {/* <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              textDecoration: "line-through",
                              color: "grey.600",
                            }}
                          >
                            ₹{comparePrice}
                          </Typography>
                          <Typography
                            variant="subtitle1"
                            color="primary"
                            fontWeight="bold"
                          >
                            ₹{product.price}
                          </Typography>
                        </Box> */}
                        </CardContent>
                      </CardActionArea>

                      <CardActions
                        sx={{
                          justifyContent: "space-between",
                          px: 2,
                          pb: 2,
                          pt: 0,
                        }}
                      >
                        {/* <Button
                        size="small"
                        variant="contained"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to Cart
                      </Button> */}
                        {/* <Button
                        size="small"
                        variant="outlined"
                        onClick={() => navigate(`/product/${product.id}`)}
                      >
                        Details
                      </Button> */}
                      </CardActions>
                    </Card>
                  </Grid>
                );
              })
          ) : (
            <Typography textAlign="center" sx={{ width: "100%", mt: 5 }}>
              No products found.
            </Typography>
          )}
        </Grid>
      </Box>
    </div>
  );
};

export default HomeCheck;
