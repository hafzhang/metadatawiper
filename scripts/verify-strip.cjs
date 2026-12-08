/* eslint-disable no-console */
const fs = require("fs");
const path = require("path");
const { PDFDocument } = require("pdf-lib");
const { crc32 } = require("../.tmp/zip.js");
const strip = require("../.tmp/strip/index.js");

const results = [];
function check(name, condition, detail = "") {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

/* ---------------- TIFF / EXIF builder ---------------- */

function buildTiff() {
  const buf = new Uint8Array(768);
  const dv = new DataView(buf.buffer);
  let c = 0;
  const w8 = (v) => {
    buf[c++] = v;
  };
  const w16 = (v) => {
    dv.setUint16(c, v, true);
    c += 2;
  };
  const w32 = (v) => {
    dv.setUint32(c, v, true);
    c += 4;
  };
  const ascii = (s) => `${s}\0`;

  const make = ascii("Canon");
  const model = ascii("Canon EOS R6");
  const software = ascii("Adobe Lightroom 14.0");
  const dto = ascii("2026:11:02 18:42:11");

  const ifd0Off = 8;
  const ifd0Size = 2 + 5 * 12 + 4;
  const exifOff = ifd0Off + ifd0Size;
  const exifSize = 2 + 1 * 12 + 4;
  const gpsOff = exifOff + exifSize;
  const gpsSize = 2 + 5 * 12 + 4;
  let dataOff = gpsOff + gpsSize;

  const makeOff = dataOff;
  dataOff += make.length;
  const modelOff = dataOff;
  dataOff += model.length;
  const softOff = dataOff;
  dataOff += software.length;
  const dtoOff = dataOff;
  dataOff += dto.length;
  const latOff = dataOff;
  dataOff += 24;
  const lonOff = dataOff;
  dataOff += 24;

  // header
  w8(0x49);
  w8(0x49);
  w16(42);
  w32(8);

  // IFD0
  w16(5);
  w16(0x010f);
  w16(2);
  w32(make.length);
  w32(makeOff);
  w16(0x0110);
  w16(2);
  w32(model.length);
  w32(modelOff);
  w16(0x0131);
  w16(2);
  w32(software.length);
  w32(softOff);
  w16(0x8769);
  w16(4);
  w32(1);
  w32(exifOff);
  w16(0x8825);
  w16(4);
  w32(1);
  w32(gpsOff);
  w32(0);

  // Exif IFD
  w16(1);
  w16(0x9003);
  w16(2);
  w32(dto.length);
  w32(dtoOff);
  w32(0);

  // GPS IFD
  w16(5);
  w16(0x0001);
  w16(2);
  w32(2);
  buf[c++] = 0x4e; // N
  buf[c++] = 0;
  buf[c++] = 0;
  buf[c++] = 0;
  w16(0x0002);
  w16(5);
  w32(3);
  w32(latOff);
  w16(0x0003);
  w16(2);
  w32(2);
  buf[c++] = 0x45; // E
  buf[c++] = 0;
  buf[c++] = 0;
  buf[c++] = 0;
  w16(0x0004);
  w16(5);
  w32(3);
  w32(lonOff);
  w16(0x0005);
  w16(1);
  w32(1);
  buf[c++] = 0;
  buf[c++] = 0;
  buf[c++] = 0;
  buf[c++] = 0;
  w32(0);

  // data area
  c = makeOff;
  for (const ch of make) buf[c++] = ch.charCodeAt(0);
  for (const ch of model) buf[c++] = ch.charCodeAt(0);
  for (const ch of software) buf[c++] = ch.charCodeAt(0);
  for (const ch of dto) buf[c++] = ch.charCodeAt(0);

  c = latOff;
  dv.setUint32(c, 31, true);
  dv.setUint32(c + 4, 1, true);
  dv.setUint32(c + 8, 13, true);
  dv.setUint32(c + 12, 1, true);
  dv.setUint32(c + 16, 49, true);
  dv.setUint32(c + 20, 1, true);

  c = lonOff;
  dv.setUint32(c, 121, true);
  dv.setUint32(c + 4, 1, true);
  dv.setUint32(c + 8, 28, true);
  dv.setUint32(c + 12, 1, true);
  dv.setUint32(c + 16, 25, true);
  dv.setUint32(c + 20, 1, true);

  return buf.subarray(0, Math.max(dataOff, c));
}

function exifApp1(tiff) {
  const payload = new Uint8Array(6 + tiff.length);
  payload.set([0x45, 0x78, 0x69, 0x66, 0, 0]); // "Exif\0\0"
  payload.set(tiff, 6);
  const seg = new Uint8Array(4 + payload.length);
  seg[0] = 0xff;
  seg[1] = 0xe1;
  const len = payload.length + 2;
  seg[2] = (len >> 8) & 0xff;
  seg[3] = len & 0xff;
  seg.set(payload, 4);
  return seg;
}

function readJpegBase() {
  const candidates = [
    "C:\\Windows\\Web\\Wallpaper\\Windows\\img0.jpg",
    "C:\\Windows\\Web\\4K\\Wallpaper\\Windows\\img0.jpg",
    "C:\\Windows\\Web\\Screen\\img100.jpg",
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) return new Uint8Array(fs.readFileSync(file));
  }
  // fallback: 1x1 jpeg
  return new Uint8Array(
    Buffer.from(
      "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPDs0NDP/wAALCAABAAEBAREA/8QAFAABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AmAA=",
      "base64",
    ),
  );
}

function jpegWithExif(tiff) {
  const base = readJpegBase();
  const app1 = exifApp1(tiff);
  const out = new Uint8Array(base.length + app1.length);
  out.set(base.subarray(0, 2), 0);
  out.set(app1, 2);
  out.set(base.subarray(2), 2 + app1.length);
  return out;
}

/* ---------------- PNG ---------------- */

const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, "ascii");
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  typeBytes.copy(out, 4);
  Buffer.from(data).copy(out, 8);
  const crcInput = Buffer.concat([typeBytes, Buffer.from(data)]);
  out.writeUInt32BE(crc32(new Uint8Array(crcInput)), 8 + data.length);
  return out;
}

function pngWithMetadata(tiff) {
  const signature = PNG_1X1.subarray(0, 8);
  const ihdr = PNG_1X1.subarray(8, 33);
  const rest = PNG_1X1.subarray(33);
  const text = pngChunk("tEXt", Buffer.from("parameters\0steps: 30, sampler: Euler a, prompt: a cat", "latin1"));
  const exif = pngChunk("eXIf", Buffer.from(tiff));
  return Buffer.concat([signature, ihdr, text, exif, rest]);
}

function parsePngChunks(bytes) {
  const chunks = [];
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = Buffer.from(bytes).readUInt32BE(offset);
    const type = Buffer.from(bytes).subarray(offset + 4, offset + 8).toString("ascii");
    chunks.push({ type, length, start: offset });
    offset += 12 + length;
  }
  return chunks;
}

/* ---------------- WebP ---------------- */

const WEBP_1X1 = Buffer.from(
  "UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=",
  "base64",
);

function webpChunk(fourcc, data) {
  const padded = data.length % 2 === 0 ? data.length : data.length + 1;
  const out = Buffer.alloc(8 + padded);
  out.write(fourcc, 0, 4, "ascii");
  out.writeUInt32LE(data.length, 4);
  Buffer.from(data).copy(out, 8);
  return out;
}

function webpWithExif(tiff) {
  const header = WEBP_1X1.subarray(0, 12);
  const body = Buffer.concat([
    WEBP_1X1.subarray(12),
    webpChunk("EXIF", Buffer.from(tiff)),
    webpChunk("XMP ", Buffer.from('<x:xmpmeta><xmp:CreatorTool>Photoshop</xmp:CreatorTool></x:xmpmeta>')),
  ]);
  const out = Buffer.concat([header, body]);
  out.writeUInt32LE(out.length - 8, 4);
  return out;
}

/* ---------------- MP4 ---------------- */

function box(type, payload) {
  const size = 8 + payload.length;
  const out = Buffer.alloc(size);
  out.writeUInt32BE(size, 0);
  out.write(type, 4, 4, "ascii");
  Buffer.from(payload).copy(out, 8);
  return out;
}

function mp4WithUdta() {
  const ftyp = box("ftyp", Buffer.from("isom\0\0\x02\0isomiso2mp41", "latin1"));
  const gpsAtom = box("\u00a9xyz", Buffer.from([0, 12, 0, 0, ...Buffer.from("+31.2304+121.4737/", "ascii")]));
  const dayAtom = box("\u00a9day", Buffer.from([0, 20, 0, 0, ...Buffer.from("2026-11-02T18:42:11Z", "ascii")]));
  const tooAtom = box("\u00a9too", Buffer.from([0, 10, 0, 0, ...Buffer.from("iPhone 15 Pro", "ascii")]));
  const udta = box("udta", Buffer.concat([gpsAtom, dayAtom, tooAtom]));
  const mvhd = box("mvhd", Buffer.alloc(100));
  const moov = box("moov", Buffer.concat([mvhd, udta]));
  const mdat = box("mdat", Buffer.alloc(64, 7));
  return Buffer.concat([ftyp, moov, mdat]);
}

/* ---------------- tests ---------------- */

async function main() {
  const tiff = buildTiff();

  // --- JPEG ---
  const jpegBytes = jpegWithExif(tiff);
  const jpegFile = new File([jpegBytes], "photo.jpg", { type: "image/jpeg" });
  const jpegScan = await strip.scanFile(jpegFile);
  const jpegLabels = jpegScan.fields.map((f) => f.label).join(", ");
  check("JPEG detected", jpegScan.format === "jpeg");
  check("JPEG reads camera make", jpegScan.fields.some((f) => f.value === "Canon"), jpegLabels);
  check("JPEG reads camera model", jpegScan.fields.some((f) => f.value === "Canon EOS R6"));
  check("JPEG reads capture date", jpegScan.fields.some((f) => f.group === "time"));
  check("JPEG reads GPS", jpegScan.fields.some((f) => f.group === "gps" && /31\.23/.test(f.value) && /121\.47/.test(f.value)), jpegScan.fields.filter((f) => f.group === "gps").map((f) => f.value).join(" | "));

  const jpegOut = await strip.stripFile(jpegFile);
  const outHasApp1 = (() => {
    let offset = 2;
    while (offset + 4 < jpegOut.bytes.length) {
      if (jpegOut.bytes[offset] !== 0xff) return false;
      const marker = jpegOut.bytes[offset + 1];
      if (marker === 0xda) return false;
      const length = (jpegOut.bytes[offset + 2] << 8) | jpegOut.bytes[offset + 3];
      if (marker === 0xe1) return true;
      offset += 2 + length;
    }
    return false;
  })();
  check("JPEG strip removes APP1", !outHasApp1);
  check("JPEG keeps SOI", jpegOut.bytes[0] === 0xff && jpegOut.bytes[1] === 0xd8);
  const tail = (buf) => buf.subarray(buf.length - 512).join(",");
  check("JPEG image tail is byte-identical", tail(jpegOut.bytes) === tail(jpegBytes));
  check("JPEG output is smaller", jpegOut.bytes.length < jpegBytes.length, `${jpegBytes.length} → ${jpegOut.bytes.length}`);
  const jpegRescan = await strip.scanFile(new File([jpegOut.bytes], "clean.jpg", { type: "image/jpeg" }));
  check("JPEG rescan finds nothing", jpegRescan.fields.length === 0, JSON.stringify(jpegRescan.fields));

  // --- PNG ---
  const pngBytes = pngWithMetadata(tiff);
  const pngFile = new File([pngBytes], "shot.png", { type: "image/png" });
  const pngScan = await strip.scanFile(pngFile);
  check("PNG detected", pngScan.format === "png");
  check("PNG reads text chunk", pngScan.fields.some((f) => f.group === "ai"), pngScan.fields.map((f) => f.label).join(","));
  check("PNG reads eXIf", pngScan.fields.some((f) => f.value === "Canon"));
  const pngOut = await strip.stripFile(pngFile);
  const remaining = parsePngChunks(pngOut.bytes).map((c) => c.type);
  check("PNG strip removes tEXt/eXIf", !remaining.includes("tEXt") && !remaining.includes("eXIf"), remaining.join(","));
  check("PNG keeps IHDR/IDAT/IEND", ["IHDR", "IDAT", "IEND"].every((t) => remaining.includes(t)), remaining.join(","));
  const pngRescan = await strip.scanFile(new File([pngOut.bytes], "clean.png", { type: "image/png" }));
  check("PNG rescan finds nothing", pngRescan.fields.length === 0);
  const crcOk = (() => {
    const bytes = pngOut.bytes;
    let offset = 8;
    while (offset + 12 <= bytes.length) {
      const length = Buffer.from(bytes).readUInt32BE(offset);
      const typeBytes = Buffer.from(bytes).subarray(offset + 4, offset + 8);
      const data = Buffer.from(bytes).subarray(offset + 8, offset + 8 + length);
      const stored = Buffer.from(bytes).readUInt32BE(offset + 8 + length);
      const computed = crc32(new Uint8Array(Buffer.concat([typeBytes, data])));
      if (stored !== computed) return false;
      offset += 12 + length;
    }
    return true;
  })();
  check("PNG chunk CRCs still valid", crcOk);

  // --- WebP ---
  const webpBytes = webpWithExif(tiff);
  const webpFile = new File([webpBytes], "img.webp", { type: "image/webp" });
  const webpScan = await strip.scanFile(webpFile);
  check("WebP detected", webpScan.format === "webp");
  check("WebP reads EXIF", webpScan.fields.some((f) => f.value === "Canon"), webpScan.fields.map((f) => f.label).join(","));
  check("WebP reads XMP", webpScan.fields.some((f) => f.source.includes("XMP")));
  const webpOut = await strip.stripFile(webpFile);
  const riffSizeOk = Buffer.from(webpOut.bytes).readUInt32LE(4) === webpOut.bytes.length - 8;
  check("WebP RIFF size correct", riffSizeOk);
  check("WebP EXIF removed", !Buffer.from(webpOut.bytes).includes(Buffer.from("EXIF")));
  const webpRescan = await strip.scanFile(new File([webpOut.bytes], "clean.webp", { type: "image/webp" }));
  check("WebP rescan finds nothing", webpRescan.fields.length === 0);

  // --- MP4 ---
  const mp4Bytes = mp4WithUdta();
  const mp4File = new File([mp4Bytes], "clip.mp4", { type: "video/mp4" });
  const mp4Scan = await strip.scanFile(mp4File);
  check("MP4 detected", mp4Scan.format === "mp4");
  check("MP4 reads GPS atom", mp4Scan.fields.some((f) => f.group === "gps" && f.value.includes("31.2304")), mp4Scan.fields.map((f) => `${f.label}:${f.value}`).join(" | "));
  check("MP4 reads creation date", mp4Scan.fields.some((f) => f.label === "Creation date"));
  const mp4Out = await strip.stripFile(mp4File);
  check("MP4 size unchanged", mp4Out.bytes.length === mp4Bytes.length);
  check("MP4 udta neutralised", Buffer.from(mp4Out.bytes).includes(Buffer.from("free")) && !Buffer.from(mp4Out.bytes).includes(Buffer.from("31.2304")));
  const mp4Rescan = await strip.scanFile(new File([mp4Out.bytes], "clean.mp4", { type: "video/mp4" }));
  check("MP4 rescan finds nothing", mp4Rescan.fields.length === 0);

  // --- PDF ---
  const pdf = await PDFDocument.create();
  pdf.setTitle("Q4 Salary Review");
  pdf.setAuthor("Li Wei");
  pdf.setSubject("Confidential");
  pdf.setCreator("Microsoft Word");
  pdf.setProducer("Adobe Acrobat 24.1");
  pdf.addPage();
  const pdfBytes = await pdf.save();
  const pdfFile = new File([pdfBytes], "doc.pdf", { type: "application/pdf" });
  const pdfScan = await strip.scanFile(pdfFile);
  check("PDF detected", pdfScan.format === "pdf");
  check("PDF reads author", pdfScan.fields.some((f) => f.value === "Li Wei"), pdfScan.fields.map((f) => f.label).join(","));
  const pdfOut = await strip.stripFile(pdfFile);
  const reloaded = await PDFDocument.load(pdfOut.bytes, { updateMetadata: false });
  check("PDF author cleared", !reloaded.getAuthor(), JSON.stringify(reloaded.getAuthor()));
  check("PDF title cleared", !reloaded.getTitle());
  check("PDF producer cleared", !reloaded.getProducer());
  check("PDF still has its page", reloaded.getPageCount() === 1);
  const pdfRescan = await strip.scanFile(new File([pdfOut.bytes], "clean.pdf", { type: "application/pdf" }));
  check("PDF rescan finds nothing", pdfRescan.fields.length === 0, JSON.stringify(pdfRescan.fields));

  // --- unsupported ---
  const txt = new File([Buffer.from("hello")], "a.txt", { type: "text/plain" });
  let threw = false;
  try {
    await strip.scanFile(txt);
  } catch {
    threw = true;
  }
  check("Unsupported file rejected", threw);

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.log("FAILED:", failed.map((r) => r.name).join(" | "));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
