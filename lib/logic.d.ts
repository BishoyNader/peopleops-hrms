export declare const money: (n: number, currency?: string) => string;
export declare function payrollLine(employee: Record<string, unknown>, config?: { taxRate?: number; socialRate?: number }): Record<string, number>;
export declare function leaveDays(start: string, end: string): number;
export declare function attendanceHours(checkIn: string, checkOut: string): number;
export declare const completion: (items: { done: boolean }[]) => number;
export declare const slugId: (prefix: string) => string;
export declare function toCsv(rows: Record<string, unknown>[]): string;
