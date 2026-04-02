import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Typography,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  IconButton,
  Box,
  TableContainer,
  Paper,
} from "@mui/material";
import { ArrowBack, Add, Search } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

const API = "http://localhost:8090/memberships";

const MembershipManagement = () => {
  const [memberships, setMemberships] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mode, setMode] = useState("create");

  const navigate = useNavigate();
  const [selectedMembership, setSelectedMembership] = useState({
    name: "",
    level: "",
    price: "",
    durationDays: "",
    description: "",
    active: true,
  });

  const token = localStorage.getItem("authToken");

  // Fetch memberships
  const fetchMemberships = async () => {
    try {
      const res = await axios.get(API + "/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMemberships(res.data);
    } catch (err) {
      console.error("Failed to load memberships", err);
    }
  };

  useEffect(() => {
    fetchMemberships();
  }, []);

  // Open create dialog
  const handleCreate = () => {
    setMode("create");
    setSelectedMembership({
      name: "",
      level: "",
      price: "",
      durationDays: "",
      description: "",
      active: true,
    });
    setDialogOpen(true);
  };

  // Open edit dialog
  const handleEdit = (membership) => {
    setMode("update");
    setSelectedMembership(membership);
    setDialogOpen(true);
  };

  // Save membership
  const handleSave = async () => {
    try {
      if (mode === "create") {
        const res = await axios.post(API + "/create", selectedMembership, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 200) {
          alert("Membership created successfully");
        } else {
          alert("Failed to create membership");
        }
      } else {
        const updateRes = await axios.put(
          `${API}/${selectedMembership.id}`,
          selectedMembership,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (updateRes.status === 200) {
          alert("Membership updated successfully");
        } else {
          alert("Failed to update membership");
        }
      }

      setDialogOpen(false);
      fetchMemberships();
    } catch (err) {
      console.error("Failed to save membership", err);
    }
  };

  // Delete membership
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this membership?")) return;

    try {
      await axios.delete(`${API}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      fetchMemberships();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  return (
    <Container>
      <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
        <IconButton onClick={() => navigate("/admin-dashboard")} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" component="h1">
          Membership Management
        </Typography>
      </Box>
      <Button variant="contained" onClick={handleCreate}>
        Add Membership
      </Button>

      <TableContainer sx={{ mt: 2 }} component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
              <TableCell>Name</TableCell>
              <TableCell>Level</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Duration</TableCell>
              <TableCell>Active</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {memberships.map((m) => (
              <TableRow key={m.id}>
                <TableCell>{m.name}</TableCell>
                <TableCell>{m.level}</TableCell>
                <TableCell>₹{m.price}</TableCell>
                <TableCell>{m.durationDays} days</TableCell>
                <TableCell>{m.active ? "Yes" : "No"}</TableCell>

                <TableCell>
                  <IconButton onClick={() => handleEdit(m)}>
                    <EditIcon />
                  </IconButton>

                  <IconButton onClick={() => handleDelete(m.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog */}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>
          {mode === "create" ? "Create Membership" : "Update Membership"}
        </DialogTitle>

        <DialogContent>
          <TextField
            label="Name"
            fullWidth
            margin="dense"
            value={selectedMembership.name}
            onChange={(e) =>
              setSelectedMembership({
                ...selectedMembership,
                name: e.target.value,
              })
            }
          />

          <TextField
            label="Level"
            type="number"
            fullWidth
            margin="dense"
            value={selectedMembership.level}
            onChange={(e) =>
              setSelectedMembership({
                ...selectedMembership,
                level: e.target.value,
              })
            }
          />

          <TextField
            label="Price"
            type="number"
            fullWidth
            margin="dense"
            value={selectedMembership.price}
            onChange={(e) =>
              setSelectedMembership({
                ...selectedMembership,
                price: e.target.value,
              })
            }
          />

          <TextField
            label="Duration (Days)"
            type="number"
            fullWidth
            margin="dense"
            value={selectedMembership.durationDays}
            onChange={(e) =>
              setSelectedMembership({
                ...selectedMembership,
                durationDays: e.target.value,
              })
            }
          />

          <TextField
            label="Description"
            fullWidth
            margin="dense"
            value={selectedMembership.description}
            onChange={(e) =>
              setSelectedMembership({
                ...selectedMembership,
                description: e.target.value,
              })
            }
          />

          <FormControlLabel
            control={
              <Switch
                checked={selectedMembership.active}
                onChange={(e) =>
                  setSelectedMembership({
                    ...selectedMembership,
                    active: e.target.checked,
                  })
                }
              />
            }
            label="Active"
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>

          <Button variant="contained" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MembershipManagement;
