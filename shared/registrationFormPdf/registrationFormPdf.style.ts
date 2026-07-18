export const registrationFormPdfCss = `
@page {
  size: A4 portrait;
  margin: 7mm 12mm 8mm 10mm;
}

* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0 2mm;
  direction: rtl;
  color: #000;
  font-size: 7pt;
  line-height: 1.12;
  overflow-x: hidden;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

.pdf-page {
  width: 100%;
  max-width: 186mm;
  margin: 0 auto;
  overflow: hidden;
}

.pdf-logo {
  display: block;
  margin: 0 auto 3px;
  height: 17px;
  width: auto;
}

.form-table {
  width: 100%;
  max-width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.form-table td {
  border: 1px solid #000;
  padding: 1px 3px;
  vertical-align: middle;
  word-break: break-word;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.form-table .label {
  background: #d9d9d9;
  font-weight: 600;
  white-space: normal;
  word-break: break-word;
  line-height: 1.1;
}

.form-table .value {
  background: #fff;
}

.form-table .value--short {
  white-space: nowrap;
}

.form-table .value--wrap {
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.form-table .value--short .selected {
  white-space: nowrap;
}

.form-table .title-main {
  background: #d9d9d9;
  font-weight: 700;
  font-size: 8pt;
  text-align: center;
  padding: 2px 4px;
}

.form-table tr.section-heading td.section-title {
  background: transparent;
  border: none;
  font-weight: 700;
  font-size: 7.5pt;
  text-align: right;
  padding: 10px 2px 4px;
  line-height: 1.35;
  overflow: visible;
}

.form-table tr.title-main + tr.section-heading td.section-title {
  padding-top: 6px;
}

.selected .box {
  font-family: "Segoe UI Symbol", "Arial Unicode MS", sans-serif;
  font-size: 7.5pt;
}

.pdf-footer {
  margin-top: 2px;
  font-size: 6pt;
  color: #444;
  text-align: left;
  direction: ltr;
}
`;
