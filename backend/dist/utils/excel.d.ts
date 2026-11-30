/**
 * Excel Utility
 * Helpers for Excel/CSV import and export operations
 */
/**
 * Read an Excel or CSV file and return parsed rows
 */
export declare function readSpreadsheet(filePath: string): Record<string, any>[];
/**
 * Create an Excel file from data
 */
export declare function createExcelFile(data: Record<string, any>[], sheetName: string, outputPath: string): string;
/**
 * Validate that a file is a valid spreadsheet
 */
export declare function isValidSpreadsheet(filePath: string): boolean;
//# sourceMappingURL=excel.d.ts.map