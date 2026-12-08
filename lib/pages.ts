export const SITE_URL = "https://metadatawiper.com";

export interface Faq {
  q: string;
  a: string;
}

export interface Card {
  title: string;
  body: string;
}

export interface Related {
  href: string;
  label: string;
  blurb: string;
}

export interface FormatRow {
  format: string;
  strips: string;
  quality: string;
}

export interface ToolPage {
  slug: string;
  navLabel: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  intro: string[];
  cardsTitle: string;
  cards: Card[];
  faq: Faq[];
  related: Related[];
  heroImage?: { alt: string };
}

export interface SitePage {
  slug: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  body: string[];
  faq?: Faq[];
}

export const FORMAT_ROWS: FormatRow[] = [
  {
    format: "JPG / JPEG",
    strips: "EXIF (camera, lens, GPS, timestamps), XMP, IPTC/Photoshop block, JPEG comments, C2PA manifest",
    quality: "lossless",
  },
  {
    format: "PNG",
    strips: "eXIf chunk, tEXt / iTXt / zTXt text, generation parameters, tIME, C2PA caBX chunk",
    quality: "lossless",
  },
  {
    format: "WebP",
    strips: "EXIF chunk, XMP chunk, C2PA chunk, WebP feature flags",
    quality: "lossless",
  },
  {
    format: "MP4 / MOV",
    strips: "udta atom (GPS string, device, creation date, encoder, iTunes tags), C2PA uuid box",
    quality: "lossless, in-place",
  },
  {
    format: "PDF",
    strips: "Info dictionary (Author, Creator, Producer, dates) and the XMP metadata stream",
    quality: "lossless",
  },
];

export const ACCEPT_NOTE = "JPG, PNG, WebP, MP4, MOV and PDF · up to your device memory";

export const HOME = {
  title: "Remove Metadata from Image — Free, No Upload",
  description:
    "Browser-local metadata remover that strips EXIF, GPS coordinates, camera serial numbers, timestamps, XMP, IPTC and C2PA content credentials from JPG, PNG, WebP, MP4, MOV and PDF — without uploading a single byte.",
  h1: "Remove metadata from image",
  lede:
    "See the GPS coordinates, camera serial number and AI provenance hidden inside your files — then erase them. Everything runs on your device; no file ever touches a server.",
  intro: [
    "Nearly every photo you send carries a passenger list you never wrote: the latitude and longitude where it was taken, the phone model, the second it was captured, and — for images made with generative tools — a signed C2PA manifest that names the model and sometimes the prompt. MetadataWiper reads those blocks in your browser, translates them into plain English, and writes a new file with the metadata segments removed.",
    "The pixels are never re-encoded. We splice the file container itself, which means zero quality loss, unchanged dimensions and an intact colour profile. Batch a folder, inspect every field, download a ZIP — no account, no upload, no size cap.",
    "Here is the catch: most of your favourite platforms do strip metadata automatically — but only for files that pass through their servers. Everything else still carries it. Understanding where metadata gets stripped, and where it does not, is what makes the scan-first design worth the time.",
  ],
  steps: [
    {
      title: "Drop, paste, or pick your file",
      body:
        "Click the drop zone, drag files in, or press Ctrl+V. Any JPG, PNG, WebP, MP4, MOV or PDF works. The tool reads the file through the browser File API — no upload, no queue, no waiting on a server.",
    },
    {
      title: "Review every field before it goes",
      body:
        "Every group is expanded automatically: GPS coordinates, camera and lens model, body serial number, exact capture time, editing software, AI generation flags and any C2PA manifest. The report is shown in a human-readable form, not as hex. This is the moment you realise what the file has been saying about you.",
    },
    {
      title: "Remove and download — one file or one ZIP",
      body:
        "Press Remove metadata. The cleaned file is written in memory, with metadata segments spliced out. Download individually or as a single archive. The original on disk stays untouched — delete it yourself if the metadata was sensitive.",
    },
  ] as Card[],
  platformsIntro:
    "Chat apps and social platforms have learned that leaking your GPS is bad for business, so they re-encode uploaded media and strip most metadata on the way in. Other tools do not. Which means the same photo can be safe on Instagram and still carry your serial number when attached to an email.",
  platforms: [
    {
      title: "Chat apps — Telegram, Signal, iMessage, WhatsApp",
      body:
        "Most do a server-side re-encode, which strips EXIF and GPS. But the exact behaviour varies by platform, by media type and by whether you use 'send as document' instead of 'send as photo'. When in doubt, clean first.",
    },
    {
      title: "Social platforms — Instagram, X, Bluesky, TikTok",
      body:
        "All of them strip EXIF and GPS on upload. That is why your phone's 'location' toggle matters less than you think — the platform will remove it anyway. AI provenance manifests are a newer edge case that is still being fought over.",
    },
    {
      title: "Email and cloud storage — Gmail, Outlook, Drive, Dropbox",
      body:
        "None of these strip metadata. They carry the file verbatim. This is the single most common leak: a résumé PDF with Author set to your full name, or a contract whose Producer tag names your company. Clean it before attaching.",
    },
    {
      title: "Marketplaces and forums",
      body:
        "Marketplaces vary — some strip, some do not. Forums usually attach files as-is. If you are posting photographs with people in them, the GPS block is usually worth removing even if you trust the platform.",
    },
    {
      title: "Video conferencing — Zoom, Teams, Meet",
      body:
        "Screen recordings you share from your own device are rarely re-encoded by the conferencing app. If you record a clip and send it, that MP4 can still contain your device model and recording date.",
    },
  ] as Card[],
  cards: [
    {
      title: "GPS position",
      body:
        "Latitude and longitude down to a few metres, plus altitude and direction. The single most revealing field a camera writes.",
    },
    {
      title: "Camera & lens",
      body:
        "Make, model, body serial number, lens model and serial, aperture, shutter, ISO and focal length.",
    },
    {
      title: "Timestamps",
      body:
        "Date taken, date digitised, sub-second time, time zone offsets and GPS date stamps.",
    },
    {
      title: "Software fingerprints",
      body:
        "Which editor touched the file, which version, and — in XMP — the document ID and edit history.",
    },
    {
      title: "AI generation data",
      body:
        "DigitalSourceType flags, Stable Diffusion parameter strings, ComfyUI workflows and prompt text stored in text chunks.",
    },
    {
      title: "C2PA credentials",
      body:
        "Signed Content Credentials manifests in JPEG APP11, PNG caBX, WebP and MP4 uuid boxes.",
    },
  ] as Card[],
  faq: [
    {
      q: "Is my file uploaded anywhere?",
      a: "No. The tool reads your file with the browser File API and writes the cleaned version in memory. There is no server-side processing, no queue and no storage bucket. You can confirm it yourself: open DevTools, switch to the Network tab, drop a file and watch — no request is made.",
    },
    {
      q: "Does removing metadata change image quality?",
      a: "No. We delete metadata segments from the file container and copy the compressed image data unchanged. The result has the same resolution, the same pixels and the same ICC colour profile as the original. Nothing is decoded or re-encoded.",
    },
    {
      q: "Can the metadata be recovered after removal?",
      a: "Not from the file you download — those bytes are gone. Treat the original as the only copy that still contains them: if you kept it, the data still exists there, so delete the original too if the metadata was sensitive.",
    },
    {
      q: "Which formats are supported?",
      a: "JPG, PNG, WebP, MP4, MOV and PDF. HEIC/HEIF is not supported yet because it needs item-level ISO-BMFF editing; convert to JPEG first if you can accept a lossy intermediate.",
    },
    {
      q: "Why do AI-generated images need C2PA removed?",
      a: "Generators attach a manifest that can name the model, the app and the prompt. That is useful provenance, but it also means a file you post publicly can be traced back to a specific tool and session. Removing it strips the embedded record — it does not change the picture, and it does not remove any legal duty to disclose AI-generated content.",
    },
  ] as Faq[],
};

export const TOOL_PAGES: ToolPage[] = [
  {
    slug: "metadata-remover",
    navLabel: "Batch",
    title: "Metadata Remover — EXIF, GPS & C2PA Strip, No Upload",
    description:
      "Batch metadata remover that strips EXIF, GPS coordinates, camera serial numbers, document Author/Producer, XMP and C2PA content credentials from photos, PDFs and videos — in your browser, without re-encoding.",
    h1: "Metadata Remover",
    lede:
      "One workflow for every file you actually send: photos, documents, screen recordings.",
    intro: [
      "A metadata remover is only as useful as the formats it understands. Photos bury data in EXIF and XMP blocks, PDFs keep an Author and Producer field that never appears on the page, and MP4 files store a udta atom with the recording device, the date and often a GPS string. MetadataWiper detects all of them, lists the values it found, and removes them in a single pass.",
      "Drop a whole folder in. Every file is scanned first, so you see exactly what would disappear before the cleaning button runs. Because nothing is queued to a server, the limits are your own device memory rather than an upload quota.",
    ],
    cardsTitle: "What a batch run gives you",
    cards: [
      {
        title: "Five formats, one queue",
        body:
          "JPEG, PNG, WebP, MP4/MOV and PDF are handled by dedicated strippers, not a generic re-encoder.",
      },
      {
        title: "Scan before you commit",
        body:
          "Each file reports the fields it found, grouped by location, camera, time, software and AI provenance.",
      },
      {
        title: "Verifiable result",
        body:
          "The report shows the field count before and after, so you can prove the metadata is gone rather than trusting a button.",
      },
      {
        title: "Clean names and a ZIP",
        body:
          "Download files individually or as one archive with -clean appended, ready to send.",
      },
    ],
    faq: [
      {
        q: "What counts as metadata?",
        a: "Anything stored in the file that is not the visible content: EXIF and XMP blocks in images, the udta atom in video, the Info dictionary and XMP stream in PDFs. Text on the page, image pixels, audio samples and video frames are content, not metadata, and are never modified.",
      },
      {
        q: "How many files can I process at once?",
        a: "There is no fixed cap. The practical limit is the memory your browser gives the tab — a few hundred photos or a handful of large videos is a comfortable range. Files are processed one at a time so the tab stays responsive.",
      },
      {
        q: "Does the tool alter my files?",
        a: "It creates a new file and leaves your original untouched on disk. For images and PDFs the metadata segments are removed; for video the atom is neutralised in place so that every frame stays byte-identical.",
      },
      {
        q: "Can I remove only GPS and keep the rest?",
        a: "Not yet — the current build removes all metadata groups together. Field-level selection is the next feature on the list, because keeping capture settings while dropping location is a common request.",
      },
      {
        q: "Do you keep a copy of my files?",
        a: "No copy exists outside your browser. There is no backend, no upload endpoint and no analytics on file contents.",
      },
    ],
    related: [
      {
        href: "/ai-metadata-remover/",
        label: "AI Metadata Remover",
        blurb: "C2PA manifests, DigitalSourceType flags and generator parameters.",
      },
      {
        href: "/remove-metadata-from-pdf/",
        label: "Remove Metadata from PDF",
        blurb: "Author, company and producer fields that never print.",
      },
      {
        href: "/remove-metadata-from-video/",
        label: "Remove Metadata from Video",
        blurb: "Strip the udta atom from MP4 and MOV without re-encoding.",
      },
      {
        href: "/remove-exif-data/",
        label: "Remove EXIF Data",
        blurb: "Camera, lens, timestamps and GPS from photos.",
      },
    ],
  },
  {
    slug: "ai-metadata-remover",
    navLabel: "AI & C2PA",
    title: "AI Metadata Remover — Strip C2PA & AI Tags Free",
    description:
      "AI metadata remover that strips C2PA manifests, DigitalSourceType flags and generator parameters — locally, without re-encoding. Removes Content Credentials from JPEG APP11, PNG caBX, WebP and MP4 uuid boxes.",
    h1: "AI Metadata Remover",
    lede:
      "Delete the provenance layer that generative tools attach to your files — manifest, flags and prompt text.",
    intro: [
      "Files produced by generative tools rarely arrive bare. A C2PA manifest can record the model, the app and the exact prompt; an XMP Iptc4xmpExt:DigitalSourceType field can label the asset as trainedAlgorithmicMedia; a PNG text chunk can hold the full Stable Diffusion parameter string, sampler and seed included. This tool locates those fields and deletes them at the container level.",
      "Be clear about the boundary. This removes embedded metadata. It does not change how an image looks, and it cannot make a detector classify a picture differently. If a platform or a law requires you to disclose that content is AI-generated, deleting a manifest does not delete that obligation.",
    ],
    cardsTitle: "The four AI signals we remove",
    cards: [
      {
        title: "C2PA manifests",
        body:
          "JPEG APP11 JUMBF, PNG caBX, WebP and MP4 uuid boxes. The signed claim about who made the file and how.",
      },
      {
        title: "DigitalSourceType",
        body:
          "The IPTC XMP field that marks an asset as trainedAlgorithmicMedia or compositeWithTrainedAlgorithmicMedia.",
      },
      {
        title: "Generator parameters",
        body:
          "Stable Diffusion parameter strings, ComfyUI workflow JSON and raw prompt text stored in PNG or XMP chunks.",
      },
      {
        title: "Edit history",
        body:
          "XMP history and document IDs that reveal which application and which session produced the file.",
      },
    ],
    faq: [
      {
        q: "What is C2PA?",
        a: "The Coalition for Content Provenance and Authenticity defines a signed manifest — Content Credentials — that is embedded in the file and records the tool, the model, sometimes the prompt and a hash of the asset. Cameras and AI generators both write it. It lives in a JUMBF box: APP11 in JPEG, caBX in PNG, a chunk in WebP, a uuid box inside MP4.",
      },
      {
        q: "Will removing C2PA stop AI detectors?",
        a: "No, and any site that claims otherwise is overselling. Detectors look at pixel statistics, frequency artefacts and trained classifiers, not at the manifest. Removing metadata only removes the embedded declaration.",
      },
      {
        q: "Does this remove visible watermarks?",
        a: "No. A visible watermark is drawn into the pixels, and we never touch pixels. Removing it would mean editing the image, which is a different task and outside this tool.",
      },
      {
        q: "What about invisible watermarks such as SynthID?",
        a: "Those are woven into the pixel data itself, so container-level metadata removal cannot touch them. We do not claim to.",
      },
      {
        q: "Is removing this metadata legal?",
        a: "In most jurisdictions you may edit metadata in your own files. Removing provenance from someone else’s work, or doing it to misrepresent authorship, can breach platform rules or local law. You are responsible for how the cleaned file is used.",
      },
    ],
    related: [
      {
        href: "/",
        label: "Metadata remover for images",
        blurb: "The full tool: every format, every metadata group.",
      },
      {
        href: "/remove-exif-data/",
        label: "Remove EXIF Data",
        blurb: "Camera, lens and GPS fields from photos.",
      },
      {
        href: "/metadata-remover/",
        label: "Batch metadata remover",
        blurb: "Clean a whole folder in one run.",
      },
      {
        href: "/remove-metadata-from-video/",
        label: "Remove Metadata from Video",
        blurb: "C2PA uuid boxes and device tags in MP4 and MOV.",
      },
    ],
  },
  {
    slug: "remove-exif-data",
    navLabel: "EXIF",
    title: "Remove EXIF Data — GPS, Camera & Timestamps, Lossless",
    description:
      "Remove EXIF data from JPG, PNG and WebP: GPS coordinates down to metres, camera model and serial number, exact capture timestamps, aperture/shutter/ISO, software and artist tags. Lossless, browser-local, no upload.",
    h1: "Remove EXIF Data",
    lede: "The coordinates, the camera, the serial number and the exact second — gone.",
    intro: [
      "EXIF is the block a camera writes after every shot: aperture, shutter speed, ISO, lens, body serial number, and usually the GPS position with metre-level accuracy. It follows the file everywhere — into chat apps, marketplaces, dating profiles and job applications. A photo taken at home can point at your front door.",
      "MetadataWiper reads the EXIF directory, prints each field with its human value, then removes the whole APP1 segment from the JPEG — or the eXIf chunk from PNG and WebP. The orientation flag is preserved in a minimal rebuilt block so the picture does not flip sideways, and the compressed image data is copied byte for byte.",
    ],
    cardsTitle: "Fields that leave with the EXIF block",
    cards: [
      {
        title: "GPS position",
        body:
          "Latitude, longitude, altitude and direction, plus the GPS date stamp and the processing method string.",
      },
      {
        title: "Camera and lens",
        body:
          "Make, model, body serial number, lens model and lens serial — enough to match two photos to the same device.",
      },
      {
        title: "Timestamps",
        body:
          "Date taken, date digitised, sub-second time and the time zone offset the camera stored.",
      },
      {
        title: "Software and artist",
        body:
          "The editor that last saved the file, the Artist tag, the Copyright tag and any user comment.",
      },
      {
        title: "Maker notes",
        body:
          "Private manufacturer blocks that often contain shooting mode, focus distance and internal counters.",
      },
      {
        title: "Thumbnail preview",
        body:
          "The embedded preview JPEG, which can still show the original framing after a crop.",
      },
    ],
    faq: [
      {
        q: "Does removing EXIF change the picture?",
        a: "No. EXIF is stored in a separate segment; the compressed pixel data is copied across untouched. Dimensions, colour profile and visible content stay exactly the same.",
      },
      {
        q: "Why does my photo sometimes rotate after cleaning?",
        a: "Because some tools drop the orientation tag along with everything else. We rebuild a minimal EXIF block that keeps only the orientation value, so portrait photos stay upright without keeping any identifying data.",
      },
      {
        q: "Is the EXIF data recoverable?",
        a: "Not from the cleaned copy. The original file still contains it, so delete the original as well if the coordinates were sensitive.",
      },
      {
        q: "Does it work on HEIC from an iPhone?",
        a: "Not yet. HEIC needs item-level ISO-BMFF editing, which is a different code path. Convert to JPEG first, keeping in mind that the conversion itself is lossy.",
      },
      {
        q: "Can I see the EXIF before deleting it?",
        a: "Yes — that is the point of the scan step. Every field is shown with a readable value, including the decimal coordinates, before you press the cleaning button.",
      },
    ],
    related: [
      {
        href: "/exif-remover/",
        label: "EXIF Remover",
        blurb: "The lossless, no-re-encoding variant of this tool.",
      },
      {
        href: "/ai-metadata-remover/",
        label: "AI Metadata Remover",
        blurb: "C2PA and generator tags in the same files.",
      },
      {
        href: "/",
        label: "Remove metadata from image",
        blurb: "All formats in one workspace.",
      },
      {
        href: "/remove-metadata-from-video/",
        label: "Video metadata",
        blurb: "The same GPS problem, inside MP4 and MOV files.",
      },
    ],
  },
  {
    slug: "exif-remover",
    navLabel: "Lossless",
    title: "EXIF Remover — Lossless Strip, No Re-encoding",
    description:
      "Lossless EXIF remover for JPEG, PNG and WebP. Segment-level stripping of EXIF, XMP and C2PA without re-encoding: identical pixels, identical ICC profile, smaller size, no canvas round-trip.",
    h1: "EXIF Remover",
    lede: "Bit-level removal. Your photo is never decoded, never recompressed.",
    intro: [
      "Most EXIF removers quietly redraw your image on a canvas and export a fresh JPEG. That is re-encoding: quality drops, file size changes, colour profiles get dropped and the result is a different picture from the one you uploaded. This tool works one level lower — it walks the file container, deletes the metadata segments, and copies every remaining byte untouched.",
      "The practical result is a file with identical resolution, identical pixels, an identical ICC profile and a smaller size. You can check it yourself by opening the original and the cleaned copy side by side at 100% zoom, or by comparing their image data.",
    ],
    cardsTitle: "What lossless actually means here",
    cards: [
      {
        title: "No decode, no encode",
        body:
          "The JPEG scan data, PNG IDAT stream and WebP bitstream are copied as-is. No quantisation table is rewritten.",
      },
      {
        title: "Colour profile kept",
        body:
          "The ICC profile in APP2 or iCCP stays in place, so wide-gamut photos keep their colour rendering.",
      },
      {
        title: "Dimensions unchanged",
        body:
          "Width, height and aspect ratio are properties of the untouched image data, not of the metadata.",
      },
      {
        title: "Only the metadata shrinks",
        body:
          "File size drops by exactly the size of the removed segments — typically 2–40 KB for a phone photo.",
      },
    ],
    faq: [
      {
        q: "How is this different from other EXIF removers?",
        a: "Many of them use a canvas round-trip: decode the JPEG, paint it, re-encode it at quality 0.9. That loses detail and changes the file. We never invoke an image decoder — the metadata is removed at the container level.",
      },
      {
        q: "Will the file size change?",
        a: "Yes, downward, by roughly the byte size of the removed metadata. The image data itself is not recompressed, so the difference is small and predictable.",
      },
      {
        q: "Does it keep the ICC colour profile?",
        a: "Yes. The ICC profile is not personal data, and dropping it would change how colours render on wide-gamut displays. It is explicitly preserved.",
      },
      {
        q: "Can the removed data be restored?",
        a: "No. The segments are deleted from the output file, not just hidden. The only remaining copy is your original.",
      },
      {
        q: "What about HEIC or AVIF?",
        a: "Not supported yet. Both are ISO-BMFF containers that need item-level editing, which is a larger piece of work than segment splicing. Convert to JPEG or PNG first if you need a clean file today.",
      },
    ],
    related: [
      {
        href: "/remove-exif-data/",
        label: "Remove EXIF Data",
        blurb: "See exactly which fields disappear before you commit.",
      },
      {
        href: "/",
        label: "Remove metadata from image",
        blurb: "The same engine, covering XMP, IPTC and C2PA too.",
      },
      {
        href: "/metadata-remover/",
        label: "Batch metadata remover",
        blurb: "Run the lossless stripper across dozens of files.",
      },
      {
        href: "/remove-metadata-from-video/",
        label: "Remove metadata from video",
        blurb: "The video equivalent: in-place atom neutralisation.",
      },
    ],
  },
  {
    slug: "remove-metadata-from-pdf",
    navLabel: "PDF",
    title: "Remove Metadata from PDF — Author, Producer & XMP",
    description:
      "Remove metadata from PDF: Info dictionary (Author, full name, Producer/Creator software, company, dates, Subject, Keywords) and the XMP metadata stream that carries edit history. Browser-local, no upload, page content untouched.",
    h1: "Remove Metadata from PDF",
    lede: "Your name, your company and the tool that made the document — off the record.",
    intro: [
      "A PDF carries two metadata layers. The Info dictionary is the old one: Title, Author, Subject, Keywords, Creator, Producer and the two dates. The XMP stream is the new one — an XML packet that can also hold the originating application, the licence and, in edited documents, a revision history. Neither is visible when the PDF is opened, and both travel with the file.",
      "This page deletes the Info entries, removes the XMP stream object from the document, and saves a new copy. Page content, annotations and form fields are untouched — only the metadata layer changes.",
    ],
    cardsTitle: "What gets deleted from the document",
    cards: [
      {
        title: "Author and company",
        body:
          "The Author field is often a full name or a work account, especially in documents exported from Office.",
      },
      {
        title: "Producer and creator",
        body:
          "Which application and version produced the file — a fingerprint of your workflow and OS.",
      },
      {
        title: "Creation and modification dates",
        body:
          "Exact timestamps for when the document was first made and last edited, down to the time zone.",
      },
      {
        title: "XMP stream",
        body:
          "The XML packet that can include document IDs, edit history, rights statements and AI provenance flags.",
      },
    ],
    faq: [
      {
        q: "Will removing metadata break the PDF?",
        a: "No. The metadata objects are separate from the page tree, fonts and images. We delete the Info entries and remove the XMP stream reference, then save — the pages render exactly as before.",
      },
      {
        q: "What about digital signatures?",
        a: "If a PDF is digitally signed, changing any byte invalidates the signature. Clean the file before signing, not after. Encrypted PDFs are rejected with a message rather than silently damaged.",
      },
      {
        q: "Can I keep the document title?",
        a: "Not with this build — every Info entry is cleared, including the title. Field-level selection is on the roadmap, since a title is often worth keeping while the author is not.",
      },
      {
        q: "Does it work offline?",
        a: "Yes. The PDF is parsed and rebuilt in your browser by a bundled library. There is no upload step, which also means confidential contracts never leave your machine.",
      },
      {
        q: "Are scanned PDFs different?",
        a: "The metadata layer behaves the same. The OCR text layer, if present, is content and is preserved — only the Info dictionary and XMP packet are removed.",
      },
    ],
    related: [
      {
        href: "/",
        label: "Remove metadata from image",
        blurb: "Photos and PDFs in the same workspace.",
      },
      {
        href: "/metadata-remover/",
        label: "Batch metadata remover",
        blurb: "Clean a folder of contracts and reports in one run.",
      },
      {
        href: "/remove-metadata-from-video/",
        label: "Remove metadata from video",
        blurb: "The same author-leak problem in screen recordings.",
      },
      {
        href: "/ai-metadata-remover/",
        label: "AI Metadata Remover",
        blurb: "Provenance flags attached by generative tools.",
      },
    ],
  },
  {
    slug: "remove-metadata-from-video",
    navLabel: "Video",
    title: "Remove Metadata from Video — MP4/MOV, No Re-encoding",
    description:
      "Remove metadata from MP4 and MOV by neutralising the udta atom: GPS coordinates, device make and model, exact recording date, encoder, iTunes tags and C2PA uuid boxes. No re-encoding, instant, frames byte-identical.",
    h1: "Remove Metadata from Video",
    lede: "Neutralise the udta atom in seconds — the video stream is never touched.",
    intro: [
      "MP4 and MOV files keep their metadata in a udta (user data) atom: the recording device, a creation timestamp, the encoder, and on phones a ©xyz string with GPS coordinates. Re-encoding an entire video just to drop a few hundred bytes is absurd, yet that is what most online converters do — and it costs both quality and time.",
      "MetadataWiper rewrites the atom in place. It becomes a free box of identical size with a zeroed payload, so no byte ever moves: the stco chunk offsets stay valid, video and audio frames remain bit-identical, and even a multi-gigabyte file is processed in a moment.",
    ],
    cardsTitle: "Inside the udta atom",
    cards: [
      {
        title: "GPS string",
        body:
          "The ©xyz atom stores an ISO 6709 coordinate pair — the same leak as photo EXIF, usually with the recording location.",
      },
      {
        title: "Device and model",
        body:
          "©mak and ©mod atoms name the phone or camera body that recorded the file.",
      },
      {
        title: "Creation date",
        body:
          "A ©day timestamp with the exact recording time, often in UTC and often wrong about the time zone.",
      },
      {
        title: "Encoder and tags",
        body:
          "©too names the app and version, and the iTunes meta block may add title, artist, comment and cover art.",
      },
      {
        title: "C2PA uuid box",
        body:
          "AI-generated video can carry a Content Credentials manifest in a top-level uuid box, also neutralised.",
      },
    ],
    faq: [
      {
        q: "Which containers are supported?",
        a: "MP4 and MOV — anything with an ftyp box, which covers iPhone recordings, screen captures and most exports. MKV and WebM are not supported yet because their metadata lives in EBML elements rather than ISO-BMFF boxes.",
      },
      {
        q: "Will my player still open the file?",
        a: "Yes. A free box is defined by the format as ignorable padding, so every player and editor skips it. The moov, mdat and track structures are untouched.",
      },
      {
        q: "Why is the file size the same?",
        a: "Because the metadata is neutralised in place rather than cut out. Removing bytes ahead of the media data would shift every sample offset and corrupt the file. Keeping the size identical is what makes the operation safe and instant.",
      },
      {
        q: "Does it touch the audio or the frames?",
        a: "No. Only the contents of the udta atom and any C2PA uuid box are overwritten with zeros. Every encoded frame stays byte-identical.",
      },
      {
        q: "Does it work with 4K and HEVC files?",
        a: "Yes. Since no decoding happens, codec and resolution are irrelevant — a 4 GB HEVC file takes the same time as a small one, limited only by reading the file into memory.",
      },
    ],
    related: [
      {
        href: "/",
        label: "Remove metadata from image",
        blurb: "Photos, PDFs and video in one workspace.",
      },
      {
        href: "/metadata-remover/",
        label: "Batch metadata remover",
        blurb: "Clean a whole folder of clips at once.",
      },
      {
        href: "/ai-metadata-remover/",
        label: "AI Metadata Remover",
        blurb: "C2PA manifests on generated video.",
      },
      {
        href: "/remove-exif-data/",
        label: "Remove EXIF Data",
        blurb: "The photo version of the same location leak.",
      },
    ],
  },
];

export const NAV_LINKS = TOOL_PAGES.map((page) => ({
  href: `/${page.slug}/`,
  label: page.navLabel,
}));

export function getToolPage(slug: string): ToolPage | undefined {
  return TOOL_PAGES.find((page) => page.slug === slug);
}
