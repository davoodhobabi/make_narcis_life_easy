export const KEEPA_POSTAL_CODE_PATTERN = /^\b(?!(\d)\1{3})[13-9]{4}[1346-9][013-9]{5}\b$/;
export const KEEPA_LANDLINE_PATTERN = /^(0\d{10}|\d{3,9})$/;
export const KEEPA_MOBILE_PATTERN = /^09\d{9}$/;
export const KEEPA_EMAIL_ASCII_PATTERN = /^[A-Za-z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]*$/;
export const KEEPA_NO_DIGITS_PATTERN = /^[^0-9]*$/;
