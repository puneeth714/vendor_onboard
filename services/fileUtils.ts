// services/fileUtils.ts
import { PortfolioData } from '../types';

/**
 * Converts the portfolio data object into a CSV formatted string.
 * @param data The portfolio data to convert.
 * @returns A string in CSV format.
 */
export const convertToCSV = (data: PortfolioData): string => {
    const headers = ['Field', 'Value'];
    const rows = [
        ['Full Name', data.fullName],
        ['Primary Role / Specialization', data.role],
        ['Portfolio Title', data.title],
        ['Description / Experience', `"${data.description.replace(/"/g, '""')}"`], // Handle quotes in description
    ];

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    return csvContent;
};

/**
 * Triggers a browser download for the given content.
 * @param content The string content to be downloaded.
 * @param fileName The name of the file to be saved.
 * @param mimeType The MIME type of the file.
 */
export const downloadFile = (content: string, fileName: string, mimeType: string = 'text/csv;charset=utf-8;'): void => {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    
    link.href = URL.createObjectURL(blob);
    link.style.display = 'none';
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
};
