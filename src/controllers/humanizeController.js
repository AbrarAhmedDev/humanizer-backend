import { readDocxStructure, saveDocxStructure } from '../services/docxProcessor.js'; 
import { extractTextFromPptx } from '../services/powerpointService.js';
import { humanizeTextService } from '../services/groqService.js';
import fs from 'fs';

export const handleHumanize = async (req, res) => {
    let rawText = '';
    let docxLayoutData = null; 
    const file = req.file; 
    const { textInput } = req.body; 

    try {
        // ==========================================
        // 📥 STEP 1: INBOUND DATA ROUTING
        // ==========================================
        if (file) {
            const filePath = file.path;

            if (file.originalname.endsWith('.docx')) {
                const fileBuffer = fs.readFileSync(filePath);
                docxLayoutData = readDocxStructure(fileBuffer);
                rawText = docxLayoutData.rawText;
            } else if (file.originalname.endsWith('.pptx')) {
                rawText = await extractTextFromPptx(filePath);
            } else {
                fs.unlinkSync(filePath); 
                return res.status(400).json({ success: false, error: 'Unsupported file format. Please upload .docx or .pptx' });
            }

            // Clean up disk memory safely
            fs.unlinkSync(filePath); 

        // Case 2: User just pasted text directly into the text field
        } else if (textInput) {
            rawText = textInput;
        } else {
            return res.status(400).json({ success: false, error: 'No text or file provided.' });
        }

        if (!rawText.trim()) {
            return res.status(400).json({ success: false, error: 'The provided document or text is empty.' });
        }

        // ========================================================
        // 🛑 STEP 2: FREE TIER STRICTION (WORD COUNT GUARDRAIL)
        // ========================================================
        const totalWordsCount = rawText.trim().split(/\s+/).length;
        const FREE_WORD_LIMIT = 1500; 

        if (totalWordsCount > FREE_WORD_LIMIT) {
            return res.status(400).json({ 
                success: false, 
                error: `Free tier limit exceeded! This document contains ${totalWordsCount} words. The free limit is ${FREE_WORD_LIMIT} words. Upgrade to Premium ($1) to humanize unlimited text!` 
            });
        }

        // ==========================================
        // 🧩 STEP 3: THE CHUNKING & EXECUTION ENGINE
        // ==========================================
        const words = rawText.split(/\s+/);
        const chunkSize = 200; 
        const textChunks = [];

        for (let i = 0; i < words.length; i += chunkSize) {
            textChunks.push(words.slice(i, i + chunkSize).join(' '));
        }

        console.log(`[Engine] Starting processing pipeline for ${textChunks.length} chunks...`);
        let processedChunks = [];

        for (let i = 0; i < textChunks.length; i++) {
            console.log(`[Engine] Humanizing chunk ${i + 1}/${textChunks.length}...`);
            
            const humanizedChunk = await humanizeTextService(textChunks[i]);
            processedChunks.push(humanizedChunk);

            // Guardrail: Pause for 1000ms on free tiers to prevent rate limits given more chunks
            if (textChunks.length > 1) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        // 🔥 Step 3.5: Clean up sneaky conversational fluff blocks before compiling text
        processedChunks = processedChunks.map(chunk => {
            return chunk
                .replace(/(here is|here's|this is|rewritten|humanized style|humanized version|sure, here|according to your request|passthrough|passive string)/gi, '')
                .replace(/^[:\-\s\n]+/, '') // Clean up stray colons or dashes left at the start
                .trim();
        });

        // Combined once safely here
        const finalHumanizedText = processedChunks.join('\n\n');

        // ========================================================
        // 📤 STEP 4: COMPATIBLE OUTPUT ROUTING (MATCHES FLUTTER)
        // ========================================================
        
        // IF USER UPLOADED A WORD FILE: Surgically substitute text inside XML string
        if (file && file.originalname.endsWith('.docx') && docxLayoutData) {
            console.log('[Outbound] Rebuilding Word Document via Direct XML Injection...');
            
            // 1. Pull the raw, structural text string from the active zip folder instance
            let xmlString = docxLayoutData.zipInstance.file("word/document.xml").asText();

            // 2. Escape special characters to prevent document XML parsing corruption
            const escapedHumanizedText = finalHumanizedText
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\n/g, '<w:br/>'); // Map newlines to real Word breaks

            // 3. Regex replacement: Target text fields inside structural tags
            let textTagFound = false;
            xmlString = xmlString.replace(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g, (match, content) => {
                if (!textTagFound) {
                    textTagFound = true;
                    // Put the entire newly humanized text into the first block element
                    return match.replace(content, escapedHumanizedText);
                }
                // Clear subsequent blocks so the original text is fully wiped out
                return match.replace(content, '');
            });

            // 4. Overwrite the file inside the zip instance with our new modified XML
            docxLayoutData.zipInstance.file("word/document.xml", xmlString);

            // 5. Build the node buffer from pizzip and send it out as base64 string bytes
            const outputBuffer = docxLayoutData.zipInstance.generate({ type: "nodebuffer" });
            const base64File = outputBuffer.toString('base64');

            console.log('[Outbound] Base64 packing completed successfully.');
            return res.json({ 
                success: true, 
                isFile: true, 
                result: base64File 
            });
        }

        // IF USER PASTED PLAINTEXT: Return the clean text string normally
        return res.json({ 
            success: true, 
            isFile: false, 
            result: finalHumanizedText 
        });

    } catch (error) {
        if (file && fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
        console.error("[Fatal Error] Pipeline broke down:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
};