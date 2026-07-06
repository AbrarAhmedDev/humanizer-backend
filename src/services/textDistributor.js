import { getRuns, setRunText } from "./runService.js";

/**
 * Replaces the text inside one paragraph while
 * preserving the original formatting runs.
 *
 * @param {Element} paragraph
 * @param {String} newText
 */
export const distributeParagraphText = (paragraph, newText) => {

    const runs = getRuns(paragraph);

    // Nothing to update
    if (runs.length === 0) {
        return;
    }

    // Empty paragraph
    if (!newText || !newText.trim()) {

        // xmldom NodeList is NOT iterable
        for (let i = 0; i < runs.length; i++) {
            setRunText(runs[i], "");
        }

        return;
    }

    const words = newText.trim().split(/\s+/);

    let wordIndex = 0;

    for (let i = 0; i < runs.length; i++) {

        const run = runs[i];

        const originalText = run.textContent || "";

        // Use original run length as a guide
        const targetLength = Math.max(originalText.length, 20);

        let currentLength = 0;

        let output = "";

        while (
            wordIndex < words.length &&
            currentLength < targetLength
        ) {

            if (output.length > 0) {
                output += " ";
                currentLength++;
            }

            output += words[wordIndex];

            currentLength += words[wordIndex].length;

            wordIndex++;
        }

        setRunText(run, output);
    }

    // Put any remaining words into the final run
    if (wordIndex < words.length) {

        let remaining = "";

        while (wordIndex < words.length) {

            remaining +=
                (remaining ? " " : "") +
                words[wordIndex];

            wordIndex++;
        }

        const lastRun = runs[runs.length - 1];

        const existing = lastRun.textContent || "";

        setRunText(
            lastRun,
            existing
                ? existing + " " + remaining
                : remaining
        );
    }
};

/**
 * Updates every paragraph in the document.
 *
 * @param {NodeList|Array} paragraphs
 * @param {Array<String>} paragraphTexts
 */
export const distributeDocument = (
    paragraphs,
    paragraphTexts
) => {

    const total = Math.min(
        paragraphs.length,
        paragraphTexts.length
    );

    // Update existing paragraphs
    for (let i = 0; i < total; i++) {

        distributeParagraphText(
            paragraphs[i],
            paragraphTexts[i]
        );
    }

    // Clear remaining paragraphs if AI returned fewer paragraphs
    for (let i = total; i < paragraphs.length; i++) {

        distributeParagraphText(
            paragraphs[i],
            ""
        );
    }
};