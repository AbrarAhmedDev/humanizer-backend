import officeParser from 'officeparser';

/**
 * Extracts plain text from a PowerPoint file (.pptx)
 * @param {string} filePath - Path to the uploaded file
 * @returns {Promise<string>} The extracted text
 */
export const extractTextFromPptx = async (filePath) => {
    return new Promise((resolve, reject) => {
        officeParser.parseOffice(filePath, (data, err) => {
            if (err) {
                return reject(new Error(`Failed to read PowerPoint file: ${err}`));
            }
            resolve(data);
        });
    });
};