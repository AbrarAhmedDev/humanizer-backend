import PizZip from "pizzip";
import { parseXml } from "./xmlHelper.js";

/**
 * Opens a .docx file from a Buffer.
 *
 * @param {Buffer} fileBuffer
 * @returns {PizZip}
 */
export const openDocx = (fileBuffer) => {

    return new PizZip(fileBuffer);

};

/**
 * Reads document.xml from the DOCX zip.
 *
 * @param {PizZip} zip
 * @returns {String}
 */
export const getDocumentXml = (zip) => {

    const file = zip.file("word/document.xml");

    if (!file) {
        throw new Error("document.xml not found.");
    }

    return file.asText();

};

/**
 * Converts document.xml into a DOM Document.
 *
 * @param {PizZip} zip
 * @returns {Document}
 */
export const getDocumentDom = (zip) => {

    const xmlString = getDocumentXml(zip);

    return parseXml(xmlString);

};

/**
 * Main reader function.
 *
 * @param {Buffer} fileBuffer
 * @returns {Object}
 */
export const readDocx = (fileBuffer) => {

    const zip = openDocx(fileBuffer);

    const xmlDocument = getDocumentDom(zip);

    return {

        zip,

        xmlDocument

    };

};