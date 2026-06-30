import PizZip from 'pizzip';
import { DOMParser, XMLSerializer } from 'xmldom';

/**
 * Extracts raw text blocks from a Word file buffer while preserving the XML tree structure.
 * @param {Buffer} fileBuffer 
 * @returns {Object} { rawText: String, documentXml: Document, zip: PizZip }
 */
export const readDocxStructure = (fileBuffer) => {
    try {
        const zip = new PizZip(fileBuffer);
        const xmlContent = zip.file("word/document.xml").asText();
        
        // Parse the raw XML string into a manipulatable DOM tree structure
        const parser = new DOMParser();
        const doc = parser.parseFromString(xmlContent, "text/xml");
        
        // Grab all text elements safely
        const textNodes = doc.getElementsByTagName("w:t");
        let extractedText = "";
        
        for (let i = 0; i < textNodes.length; i++) {
            // Reconstruct text blocks line by line
            if (textNodes[i].childNodes[0]) {
                extractedText += textNodes[i].childNodes[0].nodeValue + "\n";
            }
        }
        
        return {
            rawText: extractedText.trim(),
            xmlDocument: doc,
            zipInstance: zip
        };
    } catch (error) {
        throw new Error(`Failed to parse Word Document XML layout: ${error.message}`);
    }
};

/**
 * Re-packs the updated XML tree structure back into a fully functioning .docx file buffer
 * @param {PizZip} zipInstance 
 * @param {Document} xmlDocument 
 * @returns {Buffer} The freshly compiled Word file ready to download
 */
export const saveDocxStructure = (zipInstance, xmlDocument) => {
    const serializer = new XMLSerializer();
    const updatedXmlString = serializer.serializeToString(xmlDocument);
    
    // Write the modified XML back into the zip structural layer
    zipInstance.file("word/document.xml", updatedXmlString);
    
    // Generate the final binary node buffer
    return zipInstance.generate({ type: "nodebuffer" });
};