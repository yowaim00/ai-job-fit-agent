// Pure browser-native resume text extractor (.txt, .md, .docx, uncompressed/FlateDecode .pdf)

const MAX_FILE_BYTES = 3 * 1024 * 1024;

function readUint16LE(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUint32LE(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser DecompressionStream API is unavailable.');
  }
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer])
    .stream()
    .pipeThrough(ds);
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function inflateZlib(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser DecompressionStream API is unavailable.');
  }
  const ds = new DecompressionStream('deflate');
  const stream = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer])
    .stream()
    .pipeThrough(ds);
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let offset = 0;

  while (offset + 30 < bytes.length) {
    if (readUint32LE(view, offset) !== 0x04034b50) {
      break;
    }
    const method = readUint16LE(view, offset + 8);
    const compSize = readUint32LE(view, offset + 18);
    const nameLen = readUint16LE(view, offset + 26);
    const extraLen = readUint16LE(view, offset + 28);
    const nameBytes = bytes.slice(offset + 30, offset + 30 + nameLen);
    const fileName = new TextDecoder().decode(nameBytes);
    const dataStart = offset + 30 + nameLen + extraLen;
    const dataEnd = dataStart + compSize;

    if (fileName === 'word/document.xml' && compSize > 0 && dataEnd <= bytes.length) {
      const payload = bytes.slice(dataStart, dataEnd);
      const xmlBytes = method === 8 ? await inflateRaw(payload) : payload;
      const xmlText = new TextDecoder().decode(xmlBytes);
      return xmlText
        .replace(/<\/w:p>/g, '\n')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n\s+/g, '\n')
        .trim();
    }

    if (compSize === 0) break;
    offset = dataEnd;
  }

  throw new Error('Could not parse word/document.xml inside DOCX archive.');
}

function decodePdfLiteralStrings(content: string): string {
  const chunks: string[] = [];
  let i = 0;
  while (i < content.length) {
    if (content[i] === '(') {
      i += 1;
      let current = '';
      let depth = 1;
      while (i < content.length && depth > 0) {
        const ch = content[i];
        if (ch === '\\' && i + 1 < content.length) {
          const next = content[i + 1];
          if (next === 'n') current += '\n';
          else if (next === 'r') current += ' ';
          else if (next === 't') current += ' ';
          else current += next;
          i += 2;
          continue;
        }
        if (ch === '(') depth += 1;
        else if (ch === ')') {
          depth -= 1;
          if (depth === 0) {
            i += 1;
            break;
          }
        }
        current += ch;
        i += 1;
      }
      if (current.trim()) chunks.push(current);
    } else {
      i += 1;
    }
  }
  return chunks.join(' ');
}

async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const latin = new TextDecoder('latin1').decode(bytes);
  const extractedParts: string[] = [];

  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  while ((match = streamRegex.exec(latin)) !== null) {
    const rawStream = match[1];
    let decoded = rawStream;
    const isLikelyCompressed = !rawStream.includes('BT') && rawStream.length > 8;
    if (isLikelyCompressed) {
      try {
        const startOffset = match.index + match[0].indexOf(rawStream);
        const compressedSlice = bytes.slice(startOffset, startOffset + rawStream.length);
        const inflated = await inflateZlib(compressedSlice);
        decoded = new TextDecoder('latin1').decode(inflated);
      } catch {
        // Fallback silently on non-zlib streams (fonts, images, metadata)
        continue;
      }
    }
    if (decoded.includes('Tj') || decoded.includes('TJ')) {
      const text = decodePdfLiteralStrings(decoded);
      if (text.trim().length > 2) extractedParts.push(text.trim());
    }
  }

  const combined = extractedParts
    .join('\n')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (combined.length >= 40) {
    return combined;
  }

  throw new Error(
    'This PDF appears image-based or uses custom font encoding. Please paste your resume text or upload a .txt / .docx file.',
  );
}

export async function extractResumeFromFile(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('File exceeds 3 MB limit.');
  }

  const lower = file.name.toLowerCase();
  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    return (await file.text()).trim();
  }
  if (lower.endsWith('.docx')) {
    return extractDocxText(await file.arrayBuffer());
  }
  if (lower.endsWith('.pdf')) {
    return extractPdfText(await file.arrayBuffer());
  }

  throw new Error('Unsupported format. Please upload .txt, .md, .docx, or text-based .pdf — or paste text below.');
}
