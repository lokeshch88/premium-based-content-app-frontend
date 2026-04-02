import React, { useEffect, useState } from "react";
import {
  Container,
  Grid,
  Typography,
  Button,
  Snackbar,
  Alert,
  CircularProgress,
  Box,
  Divider,
  Rating,
  Card,
  CardContent,
  CardMedia,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [recommended, setRecommended] = useState([]);
  const [membership, setMembership] = useState(null);
  const token = localStorage.getItem("authToken");

  // Fetch product and recommended products
  useEffect(() => {
    fetchMembership();
    axios
      .get(`http://localhost:8090/products/${id}`)
      .then((response) => {
        setProduct(response.data);

        // Fetch recommended products from same category
        axios
          .get(
            `http://localhost:8090/products/category/${response.data.categoryId}`,
          )
          .then((res) => {
            const filtered = res.data.filter((p) => p.id !== response.data.id);
            setRecommended(filtered.slice(0, 6)); // limit to 6
          })
          .catch((err) =>
            console.error("Error fetching recommended products:", err),
          );
      })
      .catch((error) => {
        console.error("Failed to fetch product", error);
        setSnackbar({
          open: true,
          message: "Failed to load product details.",
          severity: "error",
        });
      });
  }, [id]);

  //membership check

  const fetchMembership = async () => {
    try {
      const membershipRes = await axios.get(
        "http://localhost:8090/user-membership/my",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      console.log("Membership response:", membershipRes.data.active);
      if (membershipRes.data.active === true) {
        {
          localStorage.setItem("isPremiumUser", "true");
        }
      }
      setMembership(membershipRes.data || null);
    } catch (err) {
      console.error("Failed loading profile", err);
      setMembership(null); // imp
    }
  };

  const handleCloseSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  if (!product) {
    return (
      <Container sx={{ py: 5, textAlign: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  const comparePrice =
    product.comparePrice && product.comparePrice > 0
      ? product.comparePrice
      : product.price + 100;

  const contents =
    product.content
      ?.filter((c) => c.active === true)
      .sort((a, b) => a.sequenceOrder - b.sequenceOrder) || [];

  const isPremiumUser = localStorage.getItem("isPremiumUser") === "true";

  return (
    <Container sx={{ py: 5 }}>
      {/* Product Info */}
      <Grid container spacing={4}>
        {/* <Grid item xs={12} md={6}>
          <img
            // src={product.imageUrl || "https://via.placeholder.com/500"}
            src={`data:image/jpeg;base64,${product.imageBase64}`}
            alt={product.name}
            style={{ width: "100%", borderRadius: 8 }}
          />
        </Grid> */}
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                width: "100%",
                height: { xs: 200, sm: 300, md: 350 }, // responsive height
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#fafafa",
                borderRadius: 2,
                border: "1px solid #eeeeee",
              }}
            >
              <img
                src={
                  product.imageBase64
                    ? `data:image/jpeg;base64,${product.imageBase64}`
                    : "https://via.placeholder.com/500"
                }
                alt={product.name}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain", // no crop
                }}
              />
            </Box>
          </Grid>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="h4" gutterBottom>
            {product.name}
          </Typography>

          {/* <Box display="flex" alignItems="center" gap={2}>
            <Typography
              variant="body1"
              sx={{ textDecoration: "line-through", color: "text.secondary" }}
            >
              ₹{comparePrice.toFixed(2)}
            </Typography>
            <Typography variant="h6" color="primary">
              ₹{Number(product.price || 0).toFixed(2)}
            </Typography>
          </Box> */}

          <Typography
            variant="body1"
            color="text.secondary"
            paragraph
            sx={{ mt: 2 }}
          >
            {product.description}
          </Typography>

          {/* <Box mt={3} display="flex" gap={2}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddToCart}
            >
              Add to Cart
            </Button>
            <Button variant="outlined" onClick={() => navigate("/cart")}>
              Go to Cart
            </Button>
          </Box> */}
        </Grid>
      </Grid>
      {/* Product Details */}
      <Divider sx={{ my: 5 }} />

      <Typography variant="h5" gutterBottom>
        Product Details
      </Typography>

      {product.content && product.content.length > 0 ? (
        <>
          {/* Total Content */}
          <Typography variant="body2">
            <strong>Total Content:</strong> {product.content.length}
          </Typography>

          {/* Content Types */}
          <Typography variant="body2">
            <strong>Content Types:</strong>{" "}
            {[...new Set(product.content.map((c) => c.fileType))].join(", ")}
          </Typography>

          {/* Premium Required */}
          <Typography variant="body2">
            <strong>Premium Required:</strong>{" "}
            {product.content.some((c) => c.premium) ? "Yes 🔒" : "No"}
          </Typography>

          {/* Last Updated */}
          <Typography variant="body2">
            <strong>Last Updated:</strong>{" "}
            {(() => {
              const created = product.createdAt
                ? new Date(product.createdAt)
                : null;
              const updated = product.updatedAt
                ? new Date(product.updatedAt)
                : null;

              const latest =
                created && updated
                  ? new Date(Math.max(created.getTime(), updated.getTime()))
                  : created || updated;

              return latest
                ? latest.toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A";
            })()}
          </Typography>
        </>
      ) : (
        <Typography variant="body2" color="text.secondary">
          No details available
        </Typography>
      )}
      {/*  Product Contents */}
      <Divider sx={{ my: 5 }} />
      <Typography variant="h5" gutterBottom>
        Course Content
      </Typography>
      {contents.length === 0 ? (
        <Typography color="text.secondary">No content available.</Typography>
      ) : (
        contents.map((c, index) => {
          const locked = c.premium && !isPremiumUser;

          return (
            <Card
              key={c.id || index}
              sx={{
                mb: 2,
                opacity: locked ? 0.6 : 1,
                borderLeft: "4px solid",
                borderColor: locked ? "warning.main" : "success.main",
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="subtitle1" fontWeight="bold">
                    {c.sequenceOrder}. {c.title}
                  </Typography>

                  {locked && (
                    <Typography color="warning.main" fontSize={14}>
                      🔒 Premium
                    </Typography>
                  )}
                </Box>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  {c.description || "No description"}
                </Typography>

                <Box sx={{ mt: 2, display: "flex", gap: 2 }}>
                  {!locked && c.fileType === "VIDEO" && (
                    // <Button
                    //   size="small"
                    //   variant="contained"
                    //   onClick={() => (window.location.href = c.fileUrl)}
                    // >
                    //   Watch
                    // </Button>

                    <Button
                      size="small"
                      variant="contained"
                      onClick={() =>
                        navigate("/content/watch", {
                          state: {
                            fileUrl: c.fileUrl,
                            fileType: c.fileType,
                            title: c.title,
                          },
                        })
                      }
                    >
                      Watch
                    </Button>
                  )}

                  {!locked && c.fileType === "PDF" && (
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => window.open(c.fileUrl, "_blank")}
                    >
                      View PDF
                    </Button>
                  )}

                  {!locked && c.downloadable && (
                    <Button
                      size="small"
                      variant="text"
                      onClick={() => window.open(c.fileUrl, "_blank")}
                    >
                      Download
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          );
        })
      )}
      {/* Ratings & Reviews */}
      <Divider sx={{ my: 5 }} />
      <Typography variant="h5" gutterBottom>
        Ratings & Reviews
      </Typography>
      <Box display="flex" alignItems="center" gap={1}>
        <Rating value={4.3} precision={0.1} readOnly />
        <Typography variant="body2">(22 reviews)</Typography>
      </Box>
      <Typography variant="body2" sx={{ mt: 1 }}>
        ⭐ "Fantastic quality!" — User1
      </Typography>
      <Typography variant="body2">
        ⭐ "Fast delivery and good fit." — User2
      </Typography>
      {/* Recommended Products */}
      <Divider sx={{ my: 5 }} />
      {/* <Typography variant="h5" gutterBottom>
        Recommended Products
      </Typography>
      <Grid container spacing={2}>
        {recommended.length > 0 ? (
          recommended.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <Card
                sx={{
                  cursor: "pointer",
                  transition: "transform 0.3s, box-shadow 0.3s",
                  "&:hover": { transform: "scale(1.02)", boxShadow: 6 },
                }}
                onClick={() => navigate(`/product/${item.id}`)}
              >
                <CardMedia
                  component="img"
                  height="140"
                  image={item.imageUrl || "https://via.placeholder.com/200"}
                  alt={item.name}
                />
                <CardContent>
                  <Typography variant="subtitle1" fontWeight="bold" noWrap>
                    {item.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ textDecoration: "line-through" }}
                  >
                    ₹{(item.comparePrice || item.price + 100).toFixed(2)}
                  </Typography>
                  <Typography variant="body1" color="primary">
                    ₹{item.price.toFixed(2)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
            No recommended products found.
          </Typography>
        )}
      </Grid> */}
      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ProductPage;
