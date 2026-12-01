import { WilayasService } from './wilayas.service';
export declare class WilayasController {
    private readonly wilayasService;
    constructor(wilayasService: WilayasService);
    getAllWilayas(): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }[]>;
    getAllWilayasOrderedByName(): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }[]>;
    getAllRegions(): Promise<string[]>;
    getWilayasCount(): Promise<number>;
    searchWilayasByName(name: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }[]>;
    getCommunesByWilayaCode(code: string): Promise<string[]>;
    getWilayaByCode(code: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    getWilayaByName(name: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    existsByCode(code: string): Promise<boolean>;
    existsByName(name: string): Promise<boolean>;
    getWilayasByRegion(region: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }[]>;
    getWilayasCountByRegion(region: string): Promise<number>;
    getWilayaByCodeAndRegion(code: string, region: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    getWilayaByNameAndRegion(name: string, region: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    testWilayas(): Promise<{
        success: boolean;
        count: number;
        wilayasCount: number;
        regions: string[];
        message: string;
        firstWilaya: {
            id: number;
            code: any;
            name: any;
            region: any;
            communes: any;
        };
    }>;
    getWilayaById(id: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    createWilaya(data: any): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    updateWilaya(id: string, data: any): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    deleteWilaya(id: string): Promise<boolean>;
}
