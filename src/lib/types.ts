

import { z } from 'zod';

export const ConvertImagesToPdfInputSchema = z.object({
  imageUris: z
    .array(
      z
        .string()
        .describe(
          "An image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
        )
    )
    .describe('An array of image data URIs to convert to a PDF.'),
});
export type ConvertImagesToPdfInput = z.infer<
  typeof ConvertImagesToPdfInputSchema
>;

export const ConvertImagesToPdfOutputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "The resulting PDF file as a data URI with Base64 encoding. Format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ConvertImagesToPdfOutput = z.infer<
  typeof ConvertImagesToPdfOutputSchema
>;

export const CompressImageInputSchema = z.object({
  imageUri: z
    .string()
    .describe(
      "An image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type CompressImageInput = z.infer<typeof CompressImageInputSchema>;

export const CompressImageOutputSchema = z.object({
  compressedImageUri: z.string().describe('The compressed image as a data URI.'),
  originalSize: z.number().describe('The original image size in bytes.'),
  compressedSize: z.number().describe('The compressed image size in bytes.'),
});
export type CompressImageOutput = z.infer<typeof CompressImageOutputSchema>;

export const MaskAadharInPdfInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A PDF of an Aadhar card as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type MaskAadharInPdfInput = z.infer<typeof MaskAadharInPdfInputSchema>;

export const MaskAadharInPdfOutputSchema = z.object({
  maskedPdfUri: z.string().describe('The masked Aadhar PDF as a data URI.'),
});
export type MaskAadharInPdfOutput = z.infer<typeof MaskAadharInPdfOutputSchema>;


export const UnlockPdfInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A password-protected PDF as a data URI. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
  password: z.string().describe('The password to unlock the PDF.'),
});
export type UnlockPdfInput = z.infer<typeof UnlockPdfInputSchema>;

export const UnlockPdfOutputSchema = z.object({
  unlockedPdfUri: z
    .string()
    .describe(
      "The unlocked PDF file as a data URI. Format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type UnlockPdfOutput = z.infer<typeof UnlockPdfOutputSchema>;

export const MaskAadharInImageInputSchema = z.object({
  imageUri: z
    .string()
    .describe(
      "An image of an Aadhar card as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MaskAadharInImageInput = z.infer<
  typeof MaskAadharInImageInputSchema
>;

export const MaskAadharInImageOutputSchema = z.object({
  maskedImageUri: z.string().describe('The masked Aadhar image as a data URI.'),
});
export type MaskAadharInImageOutput = z.infer<
  typeof MaskAadharInImageOutputSchema
>;

export const ProtectPdfInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A PDF as a data URI. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
  password: z.string().describe('The password to apply to the PDF.'),
});
export type ProtectPdfInput = z.infer<typeof ProtectPdfInputSchema>;

export const ProtectPdfOutputSchema = z.object({
  protectedPdfUri: z
    .string()
    .describe(
      "The protected PDF file as a data URI. Format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ProtectPdfOutput = z.infer<typeof ProtectPdfOutputSchema>;


export const BlurFaceInImageInputSchema = z.object({
  imageUri: z
    .string()
    .describe(
      "An image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type BlurFaceInImageInput = z.infer<typeof BlurFaceInImageInputSchema>;

export const BlurFaceInImageOutputSchema = z.object({
  blurredImageUri: z.string().describe('The image with blurred faces as a data URI.'),
  faceCount: z.number().describe('The number of faces detected and blurred.'),
});
export type BlurFaceInImageOutput = z.infer<
  typeof BlurFaceInImageOutputSchema
>;

export const SwapFaceInputSchema = z.object({
  sourceImageUri: z
    .string()
    .describe(
      "The source image containing the face to use, as a data URI."
    ),
  targetImageUri: z
    .string()
    .describe(
      "The target image to swap the face into, as a data URI."
    ),
});
export type SwapFaceInput = z.infer<typeof SwapFaceInputSchema>;

export const SwapFaceOutputSchema = z.object({
  swappedImageUri: z.string().describe('The final swapped image as a data URI.'),
});
export type SwapFaceOutput = z.infer<
  typeof SwapFaceOutputSchema
>;

export const ImageToTextInputSchema = z.object({
  imageUri: z
    .string()
    .describe(
      "An image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImageToTextInput = z.infer<typeof ImageToTextInputSchema>;

export const ImageToTextOutputSchema = z.object({
  text: z.string().describe('The extracted text from the image.'),
});
export type ImageToTextOutput = z.infer<typeof ImageToTextOutputSchema>;


export const OrganiseWhatsappChatInputSchema = z.object({
  chatContent: z
    .string()
    .describe('The full text content of the exported WhatsApp chat file.'),
});
export type OrganiseWhatsappChatInput = z.infer<
  typeof OrganiseWhatsappChatInputSchema
>;

const ParticipantMessageCountSchema = z.object({
    participant: z.string().describe("The name of the participant."),
    messageCount: z.number().describe("The number of messages sent by the participant.")
});

export const OrganiseWhatsappChatOutputSchema = z.object({
  summary: z.string().describe('A brief summary of the conversation.'),
  participants: z
    .array(z.string())
    .describe('A list of all chat participant names.'),
  keyTopics: z
    .array(z.string())
    .describe('An array of the top 5 most discussed topics.'),
  statistics: z.object({
    totalMessages: z.number().describe('Total number of messages in the chat.'),
    messagesByParticipant: z
      .array(ParticipantMessageCountSchema)
      .describe('An array mapping participant names to their message count.'),
    mediaSharedCount: z
      .number()
      .describe('The total number of media items shared.'),
    mostActiveDay: z
      .string()
      .describe('The date with the most messages (YYYY-MM-DD).'),
  }),
});
export type OrganiseWhatsappChatOutput = z.infer<
  typeof OrganiseWhatsappChatOutputSchema
>;

const SignaturePlacementSchema = z.object({
  pageIndex: z.number().int().describe("The 0-based index of the page to place the signature on."),
  x: z.number().describe("The x-coordinate for the signature placement."),
  y: z.number().describe("The y-coordinate for the signature placement."),
  width: z.number().describe("The width of the signature."),
  height: z.number().describe("The height of the signature."),
});
export type SignaturePlacement = z.infer<typeof SignaturePlacementSchema>;

export const ESignPdfInputSchema = z.object({
  pdfUri: z.string().describe("The PDF file to be signed as a data URI."),
  signatureImageUri: z.string().describe("The signature image as a data URI."),
  placements: z.array(SignaturePlacementSchema).describe("An array of signature placements."),
});
export type ESignPdfInput = z.infer<typeof ESignPdfInputSchema>;

export const ESignPdfOutputSchema = z.object({
  signedPdfUri: z.string().describe("The signed PDF as a data URI."),
});
export type ESignPdfOutput = z.infer<typeof ESignPdfOutputSchema>;


const PageRangeSchema = z.object({
  from: z.number().int().min(1),
  to: z.number().int().min(1),
});
export type PageRange = z.infer<typeof PageRangeSchema>;

export const SplitPdfInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A PDF as a data URI. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
  ranges: z
    .array(PageRangeSchema)
    .describe(
      'An array of page ranges to extract. Each range is an object with "from" and "to" page numbers (1-indexed and inclusive).'
    ),
});
export type SplitPdfInput = z.infer<typeof SplitPdfInputSchema>;


const SplitPdfFileSchema = z.object({
    filename: z.string().describe('The suggested filename for the split PDF.'),
    pdfUri: z.string().describe('The data URI of the split PDF file.'),
});

export const SplitPdfOutputSchema = z.object({
  splitPdfs: z.array(SplitPdfFileSchema).describe('An array of the generated PDF files.'),
});
export type SplitPdfOutput = z.infer<typeof SplitPdfOutputSchema>;


export const MergePdfInputSchema = z.object({
  pdfUris: z
    .array(
      z
        .string()
        .describe(
          "A PDF as a data URI. Expected format: 'data:application/pdf;base64,<encoded_data>'."
        )
    )
    .describe('An array of PDF data URIs to merge.'),
});
export type MergePdfInput = z.infer<typeof MergePdfInputSchema>;

export const MergePdfOutputSchema = z.object({
  mergedPdfUri: z
    .string()
    .describe(
      "The resulting merged PDF file as a data URI. Format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type MergePdfOutput = z.infer<typeof MergePdfOutputSchema>;

const RotationSchema = z.object({
  pageIndex: z.number().int().min(0).describe("The 0-indexed page to rotate."),
  angle: z.number().refine(val => val % 90 === 0, {
    message: "Angle must be a multiple of 90",
  }).describe("The rotation angle in degrees (90, 180, 270)."),
});
export type Rotation = z.infer<typeof RotationSchema>;

export const RotatePdfInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A PDF as a data URI. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
  rotations: z.array(RotationSchema).describe("An array of rotation instructions."),
});
export type RotatePdfInput = z.infer<typeof RotatePdfInputSchema>;

export const RotatePdfOutputSchema = z.object({
  rotatedPdfUri: z
    .string()
    .describe(
      "The rotated PDF file as a data URI. Format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type RotatePdfOutput = z.infer<typeof RotatePdfOutputSchema>;

export const CompressPdfInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A PDF as a data URI. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type CompressPdfInput = z.infer<typeof CompressPdfInputSchema>;

export const CompressPdfOutputSchema = z.object({
  compressedPdfUri: z.string().describe('The compressed PDF as a data URI.'),
  originalSize: z.number().describe('The original PDF size in bytes.'),
  compressedSize: z.number().describe('The compressed PDF size in bytes.'),
});
export type CompressPdfOutput = z.infer<typeof CompressPdfOutputSchema>;

// PDF to Word
export const PdfToWordInputSchema = z.object({
  pdfUri: z.string().describe("A PDF as a data URI."),
});
export type PdfToWordInput = z.infer<typeof PdfToWordInputSchema>;

export const PdfToWordOutputSchema = z.object({
  docxUri: z.string().describe("The converted Word document as a data URI."),
});
export type PdfToWordOutput = z.infer<typeof PdfToWordOutputSchema>;

// PDF to PPT
export const PdfToPptInputSchema = z.object({
  pdfUri: z.string().describe("A PDF as a data URI."),
});
export type PdfToPptInput = z.infer<typeof PdfToPptInputSchema>;

export const PdfToPptOutputSchema = z.object({
  pptxUri: z.string().describe("The converted PowerPoint document as a data URI."),
});
export type PdfToPptOutput = z.infer<typeof PdfToPptOutputSchema>;

// PDF to Excel
export const PdfToExcelInputSchema = z.object({
  pdfUri: z.string().describe("A PDF as a data URI."),
});
export type PdfToExcelInput = z.infer<typeof PdfToExcelInputSchema>;

export const PdfToExcelOutputSchema = z.object({
  excelUri: z.string().describe("The converted Excel document as a data URI."),
});
export type PdfToExcelOutput = z.infer<typeof PdfToExcelOutputSchema>;

// Trim Video
export const TrimVideoInputSchema = z.object({
  videoUri: z.string().describe("A video file as a data URI."),
  startTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/, "Invalid time format. Use HH:MM:SS.").describe("The start time for the trim (HH:MM:SS)."),
  endTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/, "Invalid time format. Use HH:MM:SS.").describe("The end time for the trim (HH:MM:SS)."),
});
export type TrimVideoInput = z.infer<typeof TrimVideoInputSchema>;

export const TrimVideoOutputSchema = z.object({
  trimmedVideoUri: z.string().describe("The trimmed video file as a data URI."),
});
export type TrimVideoOutput = z.infer<typeof TrimVideoOutputSchema>;


// Crop Video
export const CropVideoInputSchema = z.object({
  videoUri: z.string().describe("A video file as a data URI."),
  width: z.number().int().positive("Width must be a positive integer."),
  height: z.number().int().positive("Height must be a positive integer."),
  x: z.number().int().min(0, "X offset cannot be negative."),
  y: z.number().int().min(0, "Y offset cannot be negative."),
});
export type CropVideoInput = z.infer<typeof CropVideoInputSchema>;

export const CropVideoOutputSchema = z.object({
  croppedVideoUri: z.string().describe("The cropped video file as a data URI."),
});
export type CropVideoOutput = z.infer<typeof CropVideoOutputSchema>;

// Remove Watermark in Video
export const RemoveWatermarkInputSchema = z.object({
  videoUri: z.string().describe("A video file as a data URI."),
});
export type RemoveWatermarkInput = z.infer<typeof RemoveWatermarkInputSchema>;

export const RemoveWatermarkOutputSchema = z.object({
  processedVideoUri: z.string().describe("The processed video file without a watermark as a data URI."),
});
export type RemoveWatermarkOutput = z.infer<typeof RemoveWatermarkOutputSchema>;

// Blur Face in Video
export const BlurFaceInVideoInputSchema = z.object({
  videoUri: z.string().describe("A video file as a data URI."),
});
export type BlurFaceInVideoInput = z.infer<typeof BlurFaceInVideoInputSchema>;

export const BlurFaceInVideoOutputSchema = z.object({
  processedVideoUri: z.string().describe("The processed video file with blurred faces as a data URI."),
  faceCount: z.number().describe('The number of faces detected and blurred.'),
});
export type BlurFaceInVideoOutput = z.infer<typeof BlurFaceInVideoOutputSchema>;


export const ConvertPdfToImagesInputSchema = z.object({
  pdfUri: z.string().describe("A PDF as a data URI."),
});
export type ConvertPdfToImagesInput = z.infer<typeof ConvertPdfToImagesInputSchema>;

export const ConvertPdfToImagesOutputSchema = z.object({
  imageUris: z.array(z.string()).describe("An array of data URIs for the converted images."),
});
export type ConvertPdfToImagesOutput = z.infer<typeof ConvertPdfToImagesOutputSchema>;

export const PdfOcrInputSchema = z.object({
  pdfUri: z
    .string()
    .describe(
      "A PDF as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type PdfOcrInput = z.infer<typeof PdfOcrInputSchema>;

export const PdfOcrOutputSchema = z.object({
  text: z.string().describe('The extracted text from the PDF.'),
});
export type PdfOcrOutput = z.infer<typeof PdfOcrOutputSchema>;

// Blog Post
export const BlogPostSchema = z.object({
    slug: z.string(),
    title: z.string(),
    content: z.string(),
    imageUrl: z.string(),
    author: z.string(),
    date: z.string().datetime(),
})
export type BlogPost = z.infer<typeof BlogPostSchema>;


// PDF Editor
export const PdfEditSchema = z.object({
    type: z.enum(['text', 'image']),
    pageIndex: z.number().int().min(0),
    content: z.string().describe('Text content or image data URI'),
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number(),
    fontSize: z.number().optional(),
    rotation: z.number().optional(),
});
export type PdfEdit = z.infer<typeof PdfEditSchema>;

export const EditPdfInputSchema = z.object({
  pdfUri: z.string().describe("The PDF to edit as a data URI."),
  edits: z.array(PdfEditSchema),
});
export type EditPdfInput = z.infer<typeof EditPdfInputSchema>;

export const EditPdfOutputSchema = z.object({
  editedPdfUri: z.string().describe("The edited PDF as a data URI."),
});
export type EditPdfOutput = z.infer<typeof EditPdfOutputSchema>;


// Photo Enhancer
export const EnhancePhotoInputSchema = z.object({
  photoUri: z
    .string()
    .describe(
      "An image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EnhancePhotoInput = z.infer<typeof EnhancePhotoInputSchema>;

export const EnhancePhotoOutputSchema = z.object({
  enhancedPhotoUri: z.string().describe('The enhanced photo as a data URI.'),
});
export type EnhancePhotoOutput = z.infer<typeof EnhancePhotoOutputSchema>;

// Background Blur
const BoundingBoxSchema = z.object({
  x: z.number().describe('The x-coordinate of the top-left corner.'),
  y: z.number().describe('The y-coordinate of the top-left corner.'),
  width: z.number().describe('The width of the bounding box.'),
  height: z.number().describe('The height of the bounding box.'),
});
const PersonLocationSchema = z.object({
  box: BoundingBoxSchema,
});
export const PeopleLocationsSchema = z.array(PersonLocationSchema);


export const BlurBackgroundInputSchema = z.object({
  imageUri: z
    .string()
    .describe(
      "An image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type BlurBackgroundInput = z.infer<typeof BlurBackgroundInputSchema>;

export const BlurBackgroundOutputSchema = z.object({
  processedImageUri: z.string().describe('The processed image with a blurred background as a data URI.'),
});
export type BlurBackgroundOutput = z.infer<typeof BlurBackgroundOutputSchema>;
