export const UPLOADED_IMAGE_PATTERN = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;

export const isUploadedImagePath = (value) => typeof value === "string" && UPLOADED_IMAGE_PATTERN.test(value);
