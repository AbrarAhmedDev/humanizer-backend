/**
 * Returns all formatting runs (<w:r>) inside a paragraph.
 *
 * @param {Element} paragraph
 * @returns {NodeList}
 */
export const getRuns = (paragraph) => {

    return paragraph.getElementsByTagName("w:r");

};

/**
 * Returns every text node (<w:t>) inside a run.
 *
 * @param {Element} run
 * @returns {NodeList}
 */
export const getTextNodes = (run) => {

    return run.getElementsByTagName("w:t");

};

/**
 * Reads all text contained in one run.
 *
 * @param {Element} run
 * @returns {String}
 */
export const getRunText = (run) => {

    const textNodes = getTextNodes(run);

    let text = "";

    for (let i = 0; i < textNodes.length; i++) {

        text += textNodes[i].textContent || "";

    }

    return text;

};

/**
 * Replaces all text inside a run while preserving
 * the original formatting.
 *
 * @param {Element} run
 * @param {String} newText
 */
export const setRunText = (run, newText) => {

    const textNodes = getTextNodes(run);

    if (textNodes.length === 0) {
        return;
    }

    // Keep Word spaces exactly as written
    textNodes[0].setAttribute(
        "xml:space",
        "preserve"
    );

    textNodes[0].textContent = newText;

    // Clear any remaining text nodes
    for (let i = 1; i < textNodes.length; i++) {

        textNodes[i].textContent = "";

    }

};

/**
 * Returns every run in the document together
 * with its original text.
 *
 * @param {NodeList|Array} paragraphs
 * @returns {Array}
 */
export const extractRuns = (paragraphs) => {

    const runs = [];

    for (let i = 0; i < paragraphs.length; i++) {

        const paragraphRuns = getRuns(paragraphs[i]);

        for (let j = 0; j < paragraphRuns.length; j++) {

            runs.push({

                paragraphIndex: i,

                runIndex: j,

                run: paragraphRuns[j],

                originalText: getRunText(paragraphRuns[j])

            });

        }

    }

    return runs;

};