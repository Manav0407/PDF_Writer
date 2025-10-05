const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");

const app = express();
const PORT = 3000;

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// Multer setup
const upload = multer({ dest: "uploads/" });

app.post("/upload", upload.single("pdfFile"), async (req, res) => {
  try {
    const { renderName, saveName } = req.body;
    const filePath = req.file.path;
    const originalName = req.file.originalname;

    // Load the PDF
    const existingPdfBytes = fs.readFileSync(filePath);
    const pdfDoc = await PDFDocument.load(existingPdfBytes);

    const pages = pdfDoc.getPages();
    const firstPage = pages[0];

    const { width, height } = firstPage.getSize();
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Draw the entered name on first page (top-center)
    firstPage.drawText(`${renderName}`, {
      x: width / 2 - (renderName.length * 3),
      y: height - 995,
      size: 28,
      font,
      color: rgb(0.627, 0.322, 0.176),
    });

    // Save the new PDF
    const outputFileName = `${saveName || "output"}.pdf`;
    const outputPath = path.join("output", outputFileName);
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(outputPath, pdfBytes);

    // Send the PDF to browser for download
    res.download(outputPath, outputFileName, (err) => {
      if (err) console.error(err);
      fs.unlinkSync(filePath); // clean up uploaded file
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error processing PDF");
  }
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
