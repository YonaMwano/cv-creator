declare module "pdf-parse" {
  interface PDFData {
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: Record<string, unknown> | null;
    text: string;
    version: string;
  }
  function pdfParse(dataBuffer: Buffer, options?: object): Promise<PDFData>;
  export default pdfParse;
}
