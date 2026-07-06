import { readDocx } from "./docxReader.js";
import { getParagraphs } from "./paragraphService.js";
import { distributeDocument } from "./textDistributor.js";
import {
    updateDocumentXml,
    generateDocxBuffer
} from "./docxWriter.js";

/**
 * Reads a DOCX file and extracts paragraph information.
 *
 * @param {Buffer} fileBuffer
 * @returns {Object}
 */
export const readDocxStructure = (fileBuffer) => {

    // Open the DOCX
    const { zip, xmlDocument } = readDocx(fileBuffer);

    // Get all paragraphs
    const paragraphs = getParagraphs(xmlDocument);

    // Store each paragraph separately
    const paragraphTexts = [];

    for (let i = 0; i < paragraphs.length; i++) {

        paragraphTexts.push(
            (paragraphs[i].textContent || "").trim()
        );

    }

    return {

        // Needed later for saving
        zipInstance: zip,

        // XML document
        xmlDocument,

        // Original paragraph nodes
        paragraphs,

        // Individual paragraph texts
        paragraphTexts,

        // Complete text (used for word counting etc.)
        rawText: paragraphTexts.join("\n\n")

    };

};

/**
 * Replaces the document paragraphs while
 * preserving formatting.
 *
 * @param {Object} docxData
 * @param {Array<String>} paragraphTexts
 * @returns {Buffer}
 */
export const replaceDocumentText = (
    docxData,
    paragraphTexts
) => {

    // Update every paragraph
    distributeDocument(
        docxData.paragraphs,
        paragraphTexts
    );

    // Save updated XML into the DOCX
    updateDocumentXml(
        docxData.zipInstance,
        docxData.xmlDocument
    );

    // Generate the final DOCX file
    return generateDocxBuffer(
        docxData.zipInstance
    );

};