export const UPLOADED_IMAGE_PATTERN = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;
export const UPLOADED_VIDEO_PATTERN = /^\/uploads\/[0-9a-f-]{36}\.(mp4|webm)$/;

export const isUploadedImagePath = (value) => typeof value === "string" && UPLOADED_IMAGE_PATTERN.test(value);
export const isUploadedVideoPath = (value) => typeof value === "string" && UPLOADED_VIDEO_PATTERN.test(value);
