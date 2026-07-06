/**
 * Returns all paragraph (<w:p>) nodes.
 *
 * @param {Document} xmlDocument
 * @returns {NodeList}
 */
export const getParagraphs = (xmlDocument) => {

    return xmlDocument.getElementsByTagName("w:p");

};

/**
 * Returns total paragraph count.
 *
 * @param {Document} xmlDocument
 * @returns {Number}
 */
export const getParagraphCount = (xmlDocument) => {

    return getParagraphs(xmlDocument).length;

};

/**
 * Returns a paragraph by index.
 *
 * @param {Document} xmlDocument
 * @param {Number} index
 * @returns {Element|null}
 */
export const getParagraph = (xmlDocument, index) => {

    const paragraphs = getParagraphs(xmlDocument);

    if (index < 0 || index >= paragraphs.length) {
        return null;
    }

    return paragraphs[index];

};

/**
 * Returns detailed information about every paragraph.
 * This will be used by the AI humanizer.
 *
 * @param {Document} xmlDocument
 * @returns {Array}
 */
export const getParagraphDetails = (xmlDocument) => {

    const paragraphs = getParagraphs(xmlDocument);

    const details = [];

    for (let i = 0; i < paragraphs.length; i++) {

        const paragraph = paragraphs[i];

        const text = (paragraph.textContent || "").trim();

        // Detect numbering / bullets
        const numberingNode =
            paragraph.getElementsByTagName("w:numPr")[0];

        // Detect heading style
        const styleNode =
            paragraph.getElementsByTagName("w:pStyle")[0];

        let style = "Normal";

        if (styleNode) {
            style =
                styleNode.getAttribute("w:val") ||
                styleNode.getAttribute("val") ||
                "Normal";
        }

        // Detect whether paragraph is inside a table
        let parent = paragraph.parentNode;

        let inTable = false;

        while (parent) {

            if (parent.nodeName === "w:tc") {

                inTable = true;

                break;

            }

            parent = parent.parentNode;

        }

        details.push({

            index: i,

            node: paragraph,

            text,

            style,

            isHeading: style.toLowerCase().startsWith("heading"),

            isList: !!numberingNode,

            isTableCell: inTable,

            isEmpty: text.length === 0

        });

    }

    return details;

};