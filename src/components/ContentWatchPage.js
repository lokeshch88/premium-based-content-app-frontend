import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";

const ContentWatchPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { fileUrl, fileType, title } = location.state || {};

  if (!fileUrl || !fileType) {
    return (
      <Box sx={{ p: 1 }}>
        <Typography color="error">Invalid content access.</Typography>
        <Button sx={{ mt: 1 }} onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      {/* Back Button */}
      <Button variant="outlined" onClick={() => navigate(-1)} sx={{ mb: 1 }}>
        ← Back
      </Button>

      <Typography variant="h6" sx={{ mb: 1 }}>
        {title || "Content Viewer"}
      </Typography>

      {/* VIDEO */}
      {fileType === "VIDEO" && (
        <video
          // src={fileUrl}
          src={`http://localhost:8090/${fileUrl}`}
          controls
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          autoPlay
          style={{
            width: "100%",
            maxHeight: "70vh",
            borderRadius: 8,
          }}
        />
      )}

      {/* PDF */}
      {fileType === "PDF" && (
        <iframe
          src={fileUrl}
          title="PDF Viewer"
          width="100%"
          height="600px"
          style={{ border: "none" }}
        />
      )}

      {/* OTHER FILE TYPES */}
      {fileType !== "VIDEO" && fileType !== "PDF" && (
        <Box>
          <Typography sx={{ mb: 1 }}>
            This file type cannot be previewed.
          </Typography>
          <Button
            variant="contained"
            onClick={() => (window.location.href = fileUrl)}
          >
            Download File
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default ContentWatchPage;
