import mammoth from 'mammoth';

/**
 * Extracts plain text from a Word document (.docx)
 * @param {string} filePath - Path to the uploaded file
 * @returns {Promise<string>} The extracted text
 */
export const extractTextFromDocx = async (filePath) => {
    try {
        // mammoth.extractRawText extracts text without formatting anomalies
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value; 
    } catch (error) {
        throw new Error(`Failed to read Word file: ${error.message}`);
    }
};