const fs = require("fs");
const { PDFParse } = require("pdf-parse");
const { createWorker } = require("tesseract.js");

// Extract text from PDF
async function extractPDF(filePath) {
    const buffer = fs.readFileSync(filePath);

    const parser = new PDFParse({ data: buffer });

    try {
        const result = await parser.getText();
        return result.text;
    } finally {
        await parser.destroy();
    }
}

// Extract text from JPG or PNG using OCR
async function extractImage(filePath) {
    const worker = await createWorker("eng");

    try {
        const result = await worker.recognize(filePath);
        return result.data.text;
    } finally {
        await worker.terminate();
    }
}

// Extract useful information from medical report
function extractDetails(text) {

    const cleanText = text.replace(/\s+/g, " ").trim();

    function findValue(pattern) {
        const match = cleanText.match(pattern);
        return match ? match[1].trim() : "";
    }

    return {
        patientName: findValue(
            /Patient Name\s+(.+?)\s+Patient ID/i
        ),

        hospital: findValue(
            /Hospital\s*\/\s*Clinic\s+(.+?)\s+Department/i
        ),

        doctorName: findValue(
            /Referred By\s+(.+?)\s+Hospital\s*\/\s*Clinic/i
        ),

        department: findValue(
            /Department\s+(.+?)\s+Collected On/i
        ),

        recordDate: findValue(
            /Reported On\s+(\d{1,2}-[A-Za-z]{3}-\d{4})/i
        ),

        recordType: findValue(
            /Report Type\s+(.+?)\s+HAEMATOLOGY/i
        )
    };
}

// Main document extraction function
async function extractDocument(filePath, mimeType) {

    let text = "";

    if (mimeType === "application/pdf") {
        text = await extractPDF(filePath);
    }

    else if (
        mimeType === "image/jpeg" ||
        mimeType === "image/png"
    ) {
        text = await extractImage(filePath);
    }

    else {
        throw new Error("Unsupported document format");
    }

    return {
        extractedText: text,
        details: extractDetails(text)
    };
}

module.exports = { extractDocument };