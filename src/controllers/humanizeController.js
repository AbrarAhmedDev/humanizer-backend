import { readDocxStructure, replaceDocumentText } from '../services/docxProcessor.js';
import { extractTextFromPptx } from '../services/powerpointService.js';
import { humanizeTextService } from '../services/groqService.js';
import fs from 'fs';

export const handleHumanize = async (req, res) => {

    let rawText = '';
    let docxLayoutData = null;

    const file = req.file;
    const { textInput } = req.body;

    try {

        // =====================================================
        // STEP 1 : GET INPUT
        // =====================================================

        if (file) {

            const filePath = file.path;

            if (file.originalname.endsWith(".docx")) {

                const fileBuffer = fs.readFileSync(filePath);

                docxLayoutData = readDocxStructure(fileBuffer);

                rawText = docxLayoutData.rawText;

            }
            else if (file.originalname.endsWith(".pptx")) {

                rawText = await extractTextFromPptx(filePath);

            }
            else {

                fs.unlinkSync(filePath);

                return res.status(400).json({
                    success: false,
                    error: "Unsupported file format. Please upload .docx or .pptx"
                });

            }

            fs.unlinkSync(filePath);

        }
        else if (textInput) {

            rawText = textInput;

        }
        else {

            return res.status(400).json({
                success: false,
                error: "No text or file provided."
            });

        }

        if (!rawText.trim()) {

            return res.status(400).json({
                success: false,
                error: "The provided document or text is empty."
            });

        }

        // =====================================================
        // STEP 2 : FREE LIMIT
        // =====================================================

        const totalWordsCount = rawText.trim().split(/\s+/).length;

        const FREE_WORD_LIMIT = 20000;

        if (totalWordsCount > FREE_WORD_LIMIT) {

            return res.status(400).json({

                success: false,

                error:
                    `Free tier limit exceeded! This document contains ${totalWordsCount} words. The free limit is ${FREE_WORD_LIMIT} words. Upgrade to Premium ($1) to humanize unlimited text!`

            });

        }

        // =====================================================
        // STEP 3 : DOCX MODE
        // =====================================================

        if (file &&
            file.originalname.endsWith(".docx") &&
            docxLayoutData) {

            console.log("[DOCX] Humanizing paragraph by paragraph...");

            const humanizedParagraphs = new Array(docxLayoutData.paragraphTexts.length).fill("");
            const items=[];
            docxLayoutData.paragraphTexts.forEach((p,i)=>{ if(p.trim()) items.push([i,p]); });
            const BATCH=25;
            for(let b=0;b<items.length;b+=BATCH){
              const batch=items.slice(b,b+BATCH);
              const joined=batch.map((x,j)=>`[[[${j}]]] ${x[1]}`).join("\n");
              let out=await humanizeTextService(joined+"\nIMPORTANT: Keep the [[[n]]] markers exactly, one per paragraph, in order.");
              const parts=out.split(/\[\[\[(\d+)\]\]\]/);
              for(let k=1;k<parts.length;k+=2){ const idx=parseInt(parts[k]); if(batch[idx]) humanizedParagraphs[batch[idx][0]]=(parts[k+1]||"").trim(); }
              batch.forEach(x=>{ if(!humanizedParagraphs[x[0]]) humanizedParagraphs[x[0]]=x[1]; });
              await new Promise(r=>setTimeout(r,1000));
            }
            const outputBuffer = replaceDocumentText(

                docxLayoutData,

                humanizedParagraphs

            );

            const base64File = outputBuffer.toString("base64");

            return res.json({

                success: true,

                isFile: true,

                result: base64File

            });

        }

        // =====================================================
        // STEP 4 : TEXT / PPTX MODE (YOUR ORIGINAL LOGIC)
        // =====================================================

        const words = rawText.split(/\s+/);

        const chunkSize = 200;

        const textChunks = [];

        for (let i = 0; i < words.length; i += chunkSize) {

            textChunks.push(

                words.slice(i, i + chunkSize).join(" ")

            );

        }

        console.log(

            `[Engine] Starting processing pipeline for ${textChunks.length} chunks...`

        );

        let processedChunks = [];

        for (let i = 0; i < textChunks.length; i++) {

            console.log(

                `[Engine] Humanizing chunk ${i + 1}/${textChunks.length}...`

            );

            const humanizedChunk = await humanizeTextService(textChunks[i]);

            processedChunks.push(humanizedChunk);

            if (textChunks.length > 1) {

                await new Promise(resolve => setTimeout(resolve, 1000));

            }

        }

        processedChunks = processedChunks.map(chunk => {

            return chunk

                .replace(/(here is|here's|this is|rewritten|humanized style|humanized version|sure, here|according to your request|passthrough|passive string)/gi, "")

                .replace(/^[:\-\s\n]+/, "")

                .trim();

        });

        const finalHumanizedText = processedChunks.join("\n\n");

        return res.json({

            success: true,

            isFile: false,

            result: finalHumanizedText

        });

    }
    catch (error) {

        if (file && fs.existsSync(file.path)) {

            fs.unlinkSync(file.path);

        }

        console.error("[Fatal Error]", error);

        return res.status(500).json({

            success: false,

            error: error.message

        });

    }

};
