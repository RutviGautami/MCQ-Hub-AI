import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';

// Configure pdfjs worker locally via Vite asset bundling so PDF parsing works offline and in production
try {
  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
  }
} catch (e) {
  console.warn('PDF.js worker setup warning:', e);
}

/**
 * Parses a PDF file and extracts text page by page.
 */
export async function parsePdfFile(file, onProgress) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    
    if (onProgress) onProgress(20, 'Loading PDF document...');
    const pdfDoc = await loadingTask.promise;
    const totalPages = pdfDoc.numPages;
    let fullText = '';

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      if (onProgress) {
        const percent = 20 + Math.round((pageNum / totalPages) * 70);
        onProgress(percent, `Extracting text from page ${pageNum} of ${totalPages}...`);
      }
      
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();

      // Reconstruct lines using Y-coordinate changes and hasEOL flags
      const lines = [];
      let currentLine = '';
      let lastY = null;

      for (const item of textContent.items) {
        const str = item.str || '';
        const y = item.transform ? item.transform[5] : null;
        const yChanged = lastY !== null && y !== null && Math.abs(y - lastY) > 4;

        if (yChanged && currentLine.trim()) {
          lines.push(currentLine.trim());
          currentLine = '';
        }

        currentLine += (currentLine && str && !currentLine.endsWith(' ') && !str.startsWith(' ') ? ' ' : '') + str;
        if (item.hasEOL && currentLine.trim()) {
          lines.push(currentLine.trim());
          currentLine = '';
        }
        if (y !== null) lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());

      const pageText = lines.join('\n');
      fullText += `\n[Page ${pageNum}]\n${pageText}\n`;
    }

    if (onProgress) onProgress(100, 'Parsing complete!');

    return {
      title: file.name.replace(/\.[^/.]+$/, ''),
      fileType: 'pdf',
      slidesCount: totalPages,
      wordCount: countWords(fullText),
      content: fullText.trim()
    };
  } catch (error) {
    console.error('Error parsing PDF file:', error);
    throw new Error(`Failed to parse PDF: ${error.message || 'Invalid or corrupted PDF file.'}`);
  }
}

/**
 * Parses a PPTX (PowerPoint) file using JSZip to read slide XML files.
 */
export async function parsePptxFile(file, onProgress) {
  try {
    if (onProgress) onProgress(20, 'Unzipping PPTX archive...');
    const zip = await JSZip.loadAsync(file);
    
    // Find all slide XML files in ppt/slides/
    const slideFiles = [];
    zip.forEach((relativePath, zipEntry) => {
      if (relativePath.match(/^ppt\/slides\/slide\d+\.xml$/i)) {
        slideFiles.push({ path: relativePath, entry: zipEntry });
      }
    });

    if (slideFiles.length === 0) {
      throw new Error('No slide XML files found inside PPTX presentation.');
    }

    // Sort slides numerically slide1.xml, slide2.xml, etc.
    slideFiles.sort((a, b) => {
      const numA = parseInt(a.path.match(/slide(\d+)\.xml/i)[1], 10);
      const numB = parseInt(b.path.match(/slide(\d+)\.xml/i)[1], 10);
      return numA - numB;
    });

    let fullText = '';
    const totalSlides = slideFiles.length;

    for (let i = 0; i < totalSlides; i++) {
      if (onProgress) {
        const percent = 20 + Math.round(((i + 1) / totalSlides) * 70);
        onProgress(percent, `Extracting slide ${i + 1} of ${totalSlides}...`);
      }

      const xmlText = await slideFiles[i].entry.async('string');
      const extractedSlideText = extractTextFromSlideXml(xmlText);

      if (extractedSlideText.trim()) {
        fullText += `\n[Slide ${i + 1}]\n${extractedSlideText}\n`;
      }
    }

    if (onProgress) onProgress(100, 'Parsing complete!');

    return {
      title: file.name.replace(/\.[^/.]+$/, ''),
      fileType: 'pptx',
      slidesCount: totalSlides,
      wordCount: countWords(fullText),
      content: fullText.trim()
    };
  } catch (error) {
    console.error('Error parsing PPTX file:', error);
    throw new Error(`Failed to parse PPTX: ${error.message || 'Invalid or corrupted PowerPoint file.'}`);
  }
}

/**
 * Extracts structured paragraph lines <a:p> -> <a:t> from a PowerPoint slide XML string.
 */
function extractTextFromSlideXml(xmlText) {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

    // Group text by paragraph (<a:p>) so titles and bullet points stay on separate lines
    const paragraphs = xmlDoc.getElementsByTagName('a:p');
    const lines = [];

    for (let i = 0; i < paragraphs.length; i++) {
      const tNodes = paragraphs[i].getElementsByTagName('a:t');
      const parts = [];
      for (let j = 0; j < tNodes.length; j++) {
        const val = tNodes[j].textContent;
        if (val) parts.push(val);
      }
      const lineText = parts.join('').replace(/\s+/g, ' ').trim();
      if (lineText) {
        lines.push(lineText);
      }
    }

    if (lines.length > 0) {
      return lines.join('\n');
    }

    // Fallback to flat <a:t> if no <a:p> found
    const textNodes = xmlDoc.getElementsByTagName('a:t');
    const textArray = [];
    for (let i = 0; i < textNodes.length; i++) {
      const val = textNodes[i].textContent;
      if (val && val.trim()) textArray.push(val.trim());
    }
    return textArray.join('\n');
  } catch {
    const matches = xmlText.match(/<a:t[^>]*>(.*?)<\/a:t>/gi) || [];
    return matches.map(m => m.replace(/<\/?[^>]+(>|$)/g, '')).join('\n');
  }
}

/**
 * Parses raw text or .txt file.
 */
export async function parseTxtFile(file, onProgress) {
  if (onProgress) onProgress(50, 'Reading text file...');
  const text = await file.text();
  if (onProgress) onProgress(100, 'Parsing complete!');
  
  return {
    title: file.name ? file.name.replace(/\.[^/.]+$/, '') : 'Pasted Document',
    fileType: 'txt',
    slidesCount: Math.ceil(text.length / 1000) || 1,
    wordCount: countWords(text),
    content: text.trim()
  };
}

/**
 * Universal document loader router.
 */
export async function parseUploadedDocument(file, onProgress) {
  const fileName = file.name.toLowerCase();
  if (fileName.endsWith('.pdf')) {
    return parsePdfFile(file, onProgress);
  } else if (fileName.endsWith('.pptx') || fileName.endsWith('.ppt')) {
    return parsePptxFile(file, onProgress);
  } else {
    return parseTxtFile(file, onProgress);
  }
}

/**
 * Extracts key topic tags from parsed document text.
 */
export function extractTopicsFromText(text) {
  if (!text) return [];
  
  // Find capitalized terms, headings, or recurring keywords
  const lines = text.split('\n');
  const topicsSet = new Set();
  
  lines.forEach(line => {
    const cleanLine = line.trim();
    if (cleanLine.startsWith('[') && cleanLine.endsWith(']')) return;
    
    // Check for heading-like lines
    if (cleanLine.length > 3 && cleanLine.length < 50 && (cleanLine.endsWith(':') || /^[A-Z0-9\s-]+$/.test(cleanLine))) {
      const heading = cleanLine.replace(/:$/, '').trim();
      if (heading && !heading.toLowerCase().includes('slide') && !heading.toLowerCase().includes('page')) {
        topicsSet.add(heading);
      }
    }
  });

  // Also extract prominent tech / academic multi-word phrases
  const conceptMatches = text.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})\b/g) || [];
  conceptMatches.slice(0, 15).forEach(concept => {
    if (concept.length > 5 && !concept.includes('Slide') && !concept.includes('Page') && !concept.includes('Unit')) {
      topicsSet.add(concept);
    }
  });

  const topicsArray = Array.from(topicsSet).slice(0, 8);
  if (topicsArray.length === 0) {
    return ["Core Concepts", "Theoretical Principles", "Practical Applications", "Key Terminology"];
  }
  return topicsArray;
}

function countWords(str) {
  if (!str) return 0;
  return str.trim().split(/\s+/).length;
}
