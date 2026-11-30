"use strict";
/**
 * Excel Utility
 * Helpers for Excel/CSV import and export operations
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.readSpreadsheet = readSpreadsheet;
exports.createExcelFile = createExcelFile;
exports.isValidSpreadsheet = isValidSpreadsheet;
const XLSX = __importStar(require("xlsx"));
const path_1 = __importDefault(require("path"));
/**
 * Read an Excel or CSV file and return parsed rows
 */
function readSpreadsheet(filePath) {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    return XLSX.utils.sheet_to_json(worksheet);
}
/**
 * Create an Excel file from data
 */
function createExcelFile(data, sheetName, outputPath) {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    // Auto-fit column widths
    if (data.length > 0) {
        const maxWidth = 40;
        const colWidths = Object.keys(data[0]).map((key) => ({
            wch: Math.min(maxWidth, Math.max(key.length + 2, ...data.map((row) => String(row[key] || '').length))),
        }));
        ws['!cols'] = colWidths;
    }
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, outputPath);
    return outputPath;
}
/**
 * Validate that a file is a valid spreadsheet
 */
function isValidSpreadsheet(filePath) {
    try {
        const ext = path_1.default.extname(filePath).toLowerCase();
        if (!['.csv', '.xlsx', '.xls'].includes(ext))
            return false;
        XLSX.readFile(filePath);
        return true;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=excel.js.map