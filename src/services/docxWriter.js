import { serializeXml } from "./xmlHelper.js";

/**
 * Saves the modified XML back into the DOCX zip.
 *
 * @param {PizZip} zip
 * @param {Document} xmlDocument
 */
export const updateDocumentXml = (zip, xmlDocument) => {

    const xmlString = serializeXml(xmlDocument);

    zip.file(
        "word/document.xml",
        xmlString
    );

};

/**
 * Generates the final DOCX buffer.
 *
 * @param {PizZip} zip
 * @returns {Buffer}
 */
export const generateDocxBuffer = (zip) => {

    return zip.generate({

        type: "nodebuffer"

    });

};