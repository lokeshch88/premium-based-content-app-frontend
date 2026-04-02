import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Avatar,
  Box,
  Grid,
  Button,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "../utils/AxiosInstance";

const ProfilePage = () => {
  const [membership, setMembership] = useState(null);
  const [plans, setPlans] = useState([]);

  const username = localStorage.getItem("username");
  const email = localStorage.getItem("email");
  const token = localStorage.getItem("authToken");
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const fetchProfile = async () => {
    try {
      const membershipRes = await axios.get(
        "http://localhost:8090/user-membership/my",
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const plansRes = await axios.get(
        "http://localhost:8090/memberships/all",
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setMembership(membershipRes.data || null);
      setPlans(plansRes.data || []);
    } catch (err) {
      console.error("Failed loading profile", err);
      setMembership(null); // important fallback
    }
  };

  const handleUpgrade = async (membershipId) => {
    setSelectedPlan(plans.find((p) => p.id === membershipId));
    setPaymentMethod("");
    setPaymentOpen(true);
    // try {
    //   await axios.post(
    //     `http://localhost:8090/user-membership/create?userId=${userId}&membershipId=${membershipId}`,
    //     {},
    //     { headers: { Authorization: `Bearer ${token}` } },
    //   );

    //   fetchProfile();
    // } catch (err) {
    //   console.error("Upgrade failed", err);
    // }
  };

  if (!username || !email) {
    return (
      <Container>
        <Typography color="error">
          Please log in to access your profile.
        </Typography>
      </Container>
    );
  }

  const currentLevel = membership?.membership?.level || 0;
  const maxLevel =
    plans.length > 0 ? Math.max(...plans.map((p) => p.level)) : 0;

  const handlePayment = async () => {
    try {
      setLoadingPayment(true);

      // all payment API
      await new Promise((res) => setTimeout(res, 1500));

      // to create membership
      await axios.post(
        `http://localhost:8090/user-membership/create?userId=${userId}&membershipId=${selectedPlan.id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setPaymentOpen(false);
      setPaymentMethod("");
      setSelectedPlan(null);

      fetchProfile();

      // show success
      setSuccessOpen(true);
    } catch (err) {
      console.error("Payment failed", err);
    } finally {
      setLoadingPayment(false);
    }
  };

  return (
    <Container maxWidth="sm">
      {/* USER CARD */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box textAlign="center">
            <Avatar sx={{ width: 80, height: 80, mx: "auto", mb: 2 }}>
              {username.charAt(0).toUpperCase()}
            </Avatar>

            <Typography variant="h5">{username}</Typography>
            <Typography color="text.secondary">{email}</Typography>

            <Button
              variant="outlined"
              color="error"
              onClick={handleLogout}
              sx={{ mt: 2 }}
            >
              Logout
            </Button>
          </Box>
        </CardContent>
      </Card>
      {/* MEMBERSHIP CARD */}
      <Card>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Membership
          </Typography>

          <Divider sx={{ mb: 3 }} />

          {/* CURRENT PLAN */}
          {membership && membership.membership ? (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6">Current Plan</Typography>

              <Chip
                label={membership.membership.name}
                sx={{
                  mt: 1,
                  fontWeight: "bold",
                  fontSize: "0.9rem",
                  px: 1,
                  background: membership?.membership
                    ? "linear-gradient(45deg, #cfd219, #edee7c)"
                    : "#9e9e9e",
                  color: "#fff",
                  boxShadow: 2,
                }}
              />

              <Typography sx={{ mt: 1 }}>
                Expiry: {membership.expiryDate || "N/A"}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ mb: 3 }}>
              <Typography color="error" fontWeight="bold">
                No active membership
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Choose a plan below to unlock premium content.
              </Typography>
            </Box>
          )}

          <Divider sx={{ my: 3 }} />

          {/* PLANS */}
          <Typography variant="h6" gutterBottom>
            Available Plans
          </Typography>

          <Grid container spacing={2}>
            {plans.map((plan) => {
              const isCurrent = plan.level === currentLevel;
              const isUpgrade = plan.level > currentLevel;

              return (
                <Grid item xs={12} key={plan.id}>
                  <Card
                    sx={{
                      p: 2,
                      border: isCurrent
                        ? "2px solid #1976d2"
                        : "1px solid #ddd",
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="h6">{plan.name}</Typography>

                    <Typography>₹{plan.price}</Typography>
                    <Typography>{plan.durationDays} days</Typography>

                    <Box sx={{ mt: 2 }}>
                      {isCurrent && (
                        <Chip label="Current Plan" color="success" />
                      )}

                      {!membership && (
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleUpgrade(plan.id)}
                        >
                          Choose Plan
                        </Button>
                      )}

                      {membership && isUpgrade && currentLevel < maxLevel && (
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleUpgrade(plan.id)}
                        >
                          Upgrade
                        </Button>
                      )}
                    </Box>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </CardContent>
      </Card>
      <Dialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Complete Payment</DialogTitle>

        <DialogContent>
          {selectedPlan && (
            <>
              <Typography variant="h6">{selectedPlan.name}</Typography>
              <Typography sx={{ mb: 2 }}>₹{selectedPlan.price}</Typography>

              <Typography variant="subtitle2">Select Payment Method</Typography>

              <RadioGroup
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <FormControlLabel value="UPI" control={<Radio />} label="UPI" />
                <FormControlLabel
                  value="CARD"
                  control={<Radio />}
                  label="Credit/Debit Card"
                />
                <FormControlLabel
                  value="NETBANKING"
                  control={<Radio />}
                  label="Net Banking"
                />
              </RadioGroup>
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setPaymentOpen(false)}>Cancel</Button>

          <Button
            variant="contained"
            disabled={!paymentMethod || loadingPayment}
            onClick={handlePayment}
          >
            {loadingPayment ? "Processing..." : `Pay ₹${selectedPlan?.price}`}
          </Button>
        </DialogActions>
      </Dialog>
      {/* \* SUCCESS DIALOG *\ */}
      <Dialog open={successOpen} onClose={() => setSuccessOpen(false)}>
        <DialogTitle>🎉 Success</DialogTitle>

        <DialogContent>
          <Typography>
            Your membership has been successfully{" "}
            {membership ? "renewed" : "purchased"}!
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSuccessOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProfilePage;
