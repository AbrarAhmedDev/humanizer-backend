import { DOMParser, XMLSerializer } from "xmldom";

/**
 * Converts an XML string into a DOM Document.
 *
 * @param {String} xmlString
 * @returns {Document}
 */
export const parseXml = (xmlString) => {
    const parser = new DOMParser();

    return parser.parseFromString(
        xmlString,
        "text/xml"
    );
};

/**
 * Converts a DOM Document back into XML text.
 *
 * @param {Document} xmlDocument
 * @returns {String}
 */
export const serializeXml = (xmlDocument) => {
    const serializer = new XMLSerializer();

    return serializer.serializeToString(
        xmlDocument
    );
};

/**
 * Escapes special XML characters.
 *
 * Example:
 * &  -> &amp;
 * <  -> &lt;
 * >  -> &gt;
 * "  -> &quot;
 * '  -> &apos;
 *
 * @param {String} text
 * @returns {String}
 */
export const escapeXml = (text) => {

    if (text === null || text === undefined) {
        return "";
    }

    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
};

/**
 * Converts escaped XML back into normal text.
 *
 * @param {String} text
 * @returns {String}
 */
export const unescapeXml = (text)=> {

    if (text === null || text === undefined) {
        return "";
    }

    return text
        .replace(/&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&gt;/g, ">")
        .replace(/&lt;/g, "<")
        .replace(/&amp;/g, "&");
}