import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Box,
  IconButton,
  Chip,
  Checkbox,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  InputAdornment,
  Tooltip,
} from "@mui/material";
import { ArrowBack, Add, Search } from "@mui/icons-material";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Radio, RadioGroup, FormControlLabel } from "@mui/material";

import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import Avatar from "@mui/material/Avatar";
// import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import DeleteIcon from "@mui/icons-material/Delete";

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchProduct, setSearchProduct] = useState("");
  const [selectedProduct, setSelectedProduct] = useState({
    name: "",
    price: "",
    description: "",
    quantityInStock: "",
    brand: "",
    categoryId: "",
    comparePrice: "",
    sku: "",
    mrp: "",
    isActive: "",
    variants: [],
    variantColors: [],
    variantSizes: [],
    imageBase64: null,
    imageFile: null,
  });
  const [isProductDialogOpen, setProductDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState("view");

  const token = localStorage.getItem("authToken");
  const navigate = useNavigate();
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:8090/memberships/all", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setMemberships(res.data))
      .catch((err) => console.error("Failed to fetch memberships", err));
  }, []);

  const fetchProducts = () => {
    setLoading(true);
    axios
      .get("http://localhost:8090/products/all", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setProducts(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        console.error("Product fetch error:", err);
        setProducts([]); // ke it array
      })
      .finally(() => {
        setLoading(false); // stop loader always
      });
  };

  const fetchCategories = () => {
    axios
      .get("http://localhost:8090/category/get-all", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        setCategories(response.data);
      })
      .catch((err) => {
        console.error("Failed to fetch categories", err);
      });
  };

  const handleDeleteProduct = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );
    if (confirmed) {
      axios
        .delete(`http://localhost:8090/products/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then(() => {
          alert("Product deleted successfully");
          fetchProducts();
        })
        .catch((err) => {
          alert("Failed to delete product");
          console.error(err);
        });
    }
  };

  const handleProductSubmit = () => {
    if (
      !selectedProduct.name ||
      !selectedProduct.categoryId ||
      selectedProduct.isActive === undefined ||
      selectedProduct.isActive === null ||
      !selectedProduct.description
    ) {
      alert("Please fill valid data in required fields");
      return;
    }

    if (dialogMode === "add") {
      // if (!selectedProduct.comparePrice) {
      //   setSnackbar({
      //     open: true,
      //     message: "Compare Price is required.",
      //     severity: "error",
      //   });
      //   return;
      // }
      const formData = new FormData();
      formData.append(
        "product",
        new Blob([JSON.stringify(selectedProduct)], {
          type: "application/json",
        }),
      );
      if (selectedProduct.imageFile) {
        formData.append("image", selectedProduct.imageFile);
      }

      selectedProduct.content.forEach((c, index) => {
        if (c.file) {
          formData.append(`files_${index}`, c.file);
        }
      });

      axios
        .post("http://localhost:8090/products/create", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        })

        .then((res) => {
          if (res.data.responseCode === "409") {
            alert(res.data.message || "Duplicate data already exists");
          }
          alert("Product added successfully");
          setProductDialogOpen(false);
          fetchProducts();
        })
        .catch((err) => {
          alert(err.response?.data?.error || "Failed to add product");
          console.error(err);
        });
    }
    // else if (dialogMode === "update") {
    //   axios
    //     .put(
    //       `http://localhost:8090/products/${selectedProduct.id}`,
    //       selectedProduct,
    //       {
    //         headers: {
    //           Authorization: `Bearer ${token}`,
    //           "Content-Type": "multipart/form-data",
    //         },
    //       }
    //     )
    //     .then(() => {
    //       alert("Product updated successfully");
    //       setProductDialogOpen(false);
    //       fetchProducts();
    //     })
    //     .catch((err) => {
    //       alert("Failed to update product");
    //       console.error(err);
    //     });
    // }
    else if (dialogMode === "update") {
      const formData = new FormData();

      formData.append(
        "product",
        new Blob([JSON.stringify(selectedProduct)], {
          type: "application/json",
        }),
      );

      if (selectedProduct.imageFile) {
        formData.append("image", selectedProduct.imageFile);
      }
      console.log("Updating product with data:", selectedProduct);
      axios
        .put(`http://localhost:8090/products/${selectedProduct.id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        })
        .then(() => {
          alert("Product updated successfully");
          setProductDialogOpen(false);
          fetchProducts();
        })
        .catch((err) => {
          alert(err.response?.data?.error || "Failed to update product");
          console.error(err);
        });
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(searchProduct.toLowerCase()),
  );

  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category ? category.name : "Unknown";
  };

  const [variantOptions, setVariantOptions] = useState({
    colors: [],
    sizes: [],
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    // fetch("http://localhost:8090/products/productvariant")
    //   .then((res) => res.json())
    //   .then((data) => {
    //     setVariantOptions({
    //       colors: data.colors || [],
    //       sizes: data.sizes || [],
    //     });
    //   })
    //   .catch((err) => {
    //     console.error("Failed to fetch variant options", err);
    //   });
  }, []);

  //   const sortedOrders = [...filtered].sort((a, b) => {
  //     const dateA = new Date(a.createdAt);
  //     const dateB = new Date(b.createdAt);
  //     return dateB - dateA; // Descending order: newest first
  //   });

  //   // Paginate
  //   const paginatedOrders = sortedOrders.slice(
  //     page * rowsPerPage,
  //     page * rowsPerPage + rowsPerPage
  //   );
  const getProductImageSrc = () => {
    if (selectedProduct?.imageFile) {
      return URL.createObjectURL(selectedProduct.imageFile);
    }

    if (selectedProduct?.imageBase64) {
      return `data:image/jpeg;base64,${selectedProduct.imageBase64}`;
    }

    return null;
  };

  //content functions
  const addContent = () => {
    const existingContent = selectedProduct.content || [];

    setSelectedProduct({
      ...selectedProduct,
      content: [
        ...existingContent,
        {
          title: "",
          description: "",
          fileUrl: "",
          fileType: "VIDEO",
          sequenceOrder: existingContent.length + 1,
          premium: false,
          downloadable: false,
          active: true,
          file: null,
        },
      ],
    });
  };

  const updateContent = (index, field, value) => {
    const updated = [...selectedProduct.content];
    updated[index][field] = value;
    setSelectedProduct({ ...selectedProduct, content: updated });
  };

  const removeContent = (index) => {
    const updated = selectedProduct.content.filter((_, i) => i !== index);
    setSelectedProduct({ ...selectedProduct, content: updated });
  };

  return (
    <Container
    // maxWidth="xl" sx={{ mt: 0, mb: 4 }}
    >
      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
        <IconButton onClick={() => navigate("/admin-dashboard")} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" component="h1">
          Product Management
        </Typography>
      </Box>

      {/* Controls */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <TextField
            label="Search Products"
            variant="outlined"
            value={searchProduct}
            onChange={(e) => setSearchProduct(e.target.value)}
            InputProps={{
              startAdornment: (
                <Search sx={{ mr: 1, color: "text.secondary" }} />
              ),
            }}
            size="small" // minimize height
            sx={{ flexGrow: 1, minWidth: 250 }}
          />
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              setDialogMode("add");
              setSelectedProduct({
                name: "",
                price: "",
                description: "",
                quantityInStock: "",
                brand: "",
                categoryId: "",
                sku: "",
                mrp: "",
                isActive: "",
              });
              setProductDialogOpen(true);
            }}
            size="small" // minimize height
          >
            Add Product
          </Button>
        </Box>
      </Paper>

      {/* Products Table */}
      {loading ? (
        <Typography>Loading...</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell>
                  <strong>ID</strong>
                </TableCell>
                <TableCell>
                  <strong>Name</strong>
                </TableCell>
                {/* <TableCell>
                <strong>Price</strong>
              </TableCell> */}

                {/* <TableCell>
                <strong>Category</strong>
              </TableCell> */}

                <TableCell>
                  <strong>Status</strong>
                </TableCell>
                <TableCell>
                  <strong>Created Date</strong>
                </TableCell>
                <TableCell>
                  <strong>Actions</strong>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <TableRow key={product.id} hover>
                    <TableCell>{product.id}</TableCell>
                    <TableCell>{product.name}</TableCell>
                    {/* <TableCell>₹{product.price}</TableCell> */}

                    {/* <TableCell>{getCategoryName(product.categoryId)}</TableCell> */}

                    <TableCell>
                      <Chip
                        label={product.isActive == true ? "Active" : "Inactive"}
                        color={product.isActive == true ? "success" : "default"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(product.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="outlined"
                        color="info"
                        onClick={() => {
                          setDialogMode("view");
                          setSelectedProduct(product);
                          setProductDialogOpen(true);
                        }}
                        sx={{ mr: 1, mb: { xs: 1, sm: 0 } }}
                      >
                        View
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="primary"
                        onClick={() => {
                          setDialogMode("update");
                          setSelectedProduct({
                            ...product,
                            // isActive:
                            //   product.isActive === true ||
                            //   product.isActive === "Y"
                            //     ? "Y"
                            //     : "N",
                          });
                          setProductDialogOpen(true);
                        }}
                        sx={{ mr: 1, mb: { xs: 1, sm: 0 } }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body1" color="text.secondary">
                      No products found
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Product Dialog */}
      <Dialog
        open={isProductDialogOpen}
        onClose={() => setProductDialogOpen(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {dialogMode === "add"
            ? "Add New Product"
            : dialogMode === "update"
              ? "Update Product"
              : "Product Details"}
        </DialogTitle>
        <DialogContent dividers>
          {/* --- Main Product Fields --- */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 2,
            }}
          >
            <TextField
              label="Product Name *"
              fullWidth
              variant="outlined"
              value={selectedProduct?.name || ""}
              disabled={dialogMode === "view"}
              onChange={(e) =>
                setSelectedProduct({ ...selectedProduct, name: e.target.value })
              }
              size="small"
            />
            {/*  */}

            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel id="category-label">Category </InputLabel>
              <Select
                labelId="category-label"
                id="category-select"
                label="Category"
                value={selectedProduct?.categoryId || ""}
                onChange={(e) =>
                  setSelectedProduct({
                    ...selectedProduct,
                    categoryId: e.target.value,
                  })
                }
                disabled={dialogMode === "view"}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth variant="outlined" size="small">
              <InputLabel id="status-label">Status *</InputLabel>

              <Select
                labelId="status-label"
                id="status-select"
                label="Status"
                value={selectedProduct.isActive}
                onChange={(e) =>
                  setSelectedProduct({
                    ...selectedProduct,
                    isActive: e.target.value,
                  })
                }
                disabled={dialogMode === "view"}
              >
                <MenuItem value={true}>Active</MenuItem>
                <MenuItem value={false}>Inactive</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <TextField
            label="Description *"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={selectedProduct?.description || ""}
            disabled={dialogMode === "view"}
            onChange={(e) =>
              setSelectedProduct({
                ...selectedProduct,
                description: e.target.value,
              })
            }
            sx={{ mt: 3 }}
            size="small"
          />

          {/* <Button
            variant="outlined"
            component="label"
            fullWidth
            size="small"
            sx={{ mt: 2 }}
            disabled={dialogMode === "view"}
          >
            Upload Product Image
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setSelectedProduct({ ...selectedProduct, imageFile: file });
                }
              }}
            />
          </Button> */}
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
            {getProductImageSrc() ? (
              <>
                <Avatar
                  variant="rounded"
                  src={getProductImageSrc()}
                  sx={{ width: 56, height: 56 }}
                />

                <IconButton
                  color="error"
                  disabled={dialogMode === "view"}
                  onClick={() =>
                    setSelectedProduct({
                      ...selectedProduct,
                      imageBase64: null,
                      imageFile: null,
                    })
                  }
                >
                  <DeleteIcon />
                </IconButton>
              </>
            ) : (
              <Button
                variant="outlined"
                component="label"
                size="small"
                disabled={dialogMode === "view"}
              >
                Add Product Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedProduct({
                        ...selectedProduct,
                        imageFile: file,
                      });
                    }
                  }}
                />
              </Button>
            )}
          </Stack>

          {selectedProduct.imageFile && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              {selectedProduct.imageFile.name}
            </Typography>
          )}

          {/* content accordian */}
          <Accordion sx={{ mt: 3 }}>
            <AccordionSummary expandIcon={<Add />}>
              <Typography variant="h6">Product Content</Typography>
            </AccordionSummary>

            <AccordionDetails>
              {selectedProduct.content?.map((c, index) => (
                <Paper key={index} sx={{ p: 2, mb: 2 }} variant="outlined">
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Title"
                      value={c.title}
                      disabled={dialogMode === "view"}
                      onChange={(e) =>
                        updateContent(index, "title", e.target.value)
                      }
                      size="small"
                    />

                    <TextField
                      label="File URL"
                      value={c.fileUrl}
                      disabled // disable if file is uploaded
                      onChange={(e) =>
                        updateContent(index, "fileUrl", e.target.value)
                      }
                      size="small"
                    />

                    <FormControl size="small">
                      <InputLabel>File Type</InputLabel>
                      <Select
                        value={c.fileType}
                        label="File Type"
                        disabled={dialogMode === "view"}
                        onChange={(e) =>
                          updateContent(index, "fileType", e.target.value)
                        }
                      >
                        <MenuItem value="VIDEO">Video</MenuItem>
                        <MenuItem value="PDF">PDF</MenuItem>
                      </Select>
                    </FormControl>

                    <TextField
                      label="Sequence Order"
                      type="number"
                      value={c.sequenceOrder}
                      disabled
                      onChange={(e) =>
                        updateContent(index, "sequenceOrder", e.target.value)
                      }
                      size="small"
                    />

                    {/* <input
                      type="file"
                      accept="video/*,application/pdf"
                      disabled={dialogMode === "view"}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (!file) return;

                        console.log("Selected:", file.name);
                        updateContent(index, "file", file);
                      }}
                    /> */}

                    <Box sx={{ mt: 2 }}>
                      {/* Existing File Preview */}
                      {c.fileUrl && (
                        <Box sx={{ mb: 1 }}>
                          {c.fileType === "VIDEO" ? (
                            <video
                              src={`http://localhost:8090/${c.fileUrl}`}
                              controls
                              style={{
                                width: "100%",
                                maxHeight: 200,
                                borderRadius: 8,
                              }}
                            />
                          ) : (
                            <a
                              href={`http://localhost:8090/${c.fileUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View PDF
                            </a>
                          )}
                        </Box>
                      )}

                      {/* Upload / Replace */}
                      <Button
                        variant="outlined"
                        component="label"
                        disabled={dialogMode === "view"}
                        size="small"
                      >
                        {c.fileUrl ? "Update File" : "Upload File"}
                        <input
                          type="file"
                          hidden
                          accept="video/*,application/pdf"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (!file) return;

                            console.log("Selected:", file.name);

                            updateContent(index, "file", file); //  store new file
                          }}
                        />
                      </Button>

                      {/*Delete */}
                      {c.fileUrl && (
                        <Button
                          color="error"
                          variant="outlined"
                          size="small"
                          sx={{ ml: 1 }}
                          disabled={dialogMode === "view"}
                          onClick={() => {
                            if (window.confirm("Delete this file?")) {
                              updateContent(index, "fileUrl", ""); // remove existing
                              updateContent(index, "file", null); // remove new file
                            }
                          }}
                        >
                          Delete
                        </Button>
                      )}

                      {/* Show selected new file */}
                      {c.file && (
                        <Typography
                          variant="caption"
                          sx={{ display: "block", mt: 1 }}
                        >
                          New file: {c.file.name}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  {/* Access level and options */}

                  <Box
                    sx={{
                      mt: 2,
                      display: "flex",
                      gap: 1,
                      alignItems: "center",
                    }}
                  >
                    <Checkbox
                      checked={c.premium}
                      disabled={dialogMode === "view"}
                      onChange={(e) =>
                        updateContent(index, "premium", e.target.checked)
                      }
                    />
                    <Typography>Membership Required</Typography>

                    <Checkbox
                      checked={c.downloadable}
                      disabled={dialogMode === "view"}
                      onChange={(e) =>
                        updateContent(index, "downloadable", e.target.checked)
                      }
                    />
                    <Typography>Downloadable</Typography>

                    <Button
                      color="error"
                      border="solid"
                      variant="outlined"
                      disabled={dialogMode === "view"}
                      onClick={() =>
                        window.confirm("Remove this content?") &&
                        removeContent(index)
                      }
                      size="small"
                    >
                      Remove Content
                    </Button>
                  </Box>
                </Paper>
              ))}

              <Button
                variant="outlined"
                startIcon={<Add />}
                onClick={addContent}
                disabled={dialogMode === "view"}
                size="small"
              >
                Add Content
              </Button>
            </AccordionDetails>
          </Accordion>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setProductDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          {(dialogMode === "add" || dialogMode === "update") && (
            <Button onClick={handleProductSubmit} variant="contained">
              {dialogMode === "add" ? "Add Product" : "Update Product"}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProductManagement;
