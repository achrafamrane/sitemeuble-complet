import { PrismaService } from '../../prisma/prisma.service';
export declare class WilayasService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    toWilayaDTO(w: any): {
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    };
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
    getWilayaById(id: string | number | bigint): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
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
    searchWilayasByName(name: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }[]>;
    getCommunesByWilayaCode(code: string): Promise<string[]>;
    createWilaya(data: any): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    updateWilaya(id: string | number | bigint, data: any): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }>;
    deleteWilaya(id: string | number | bigint): Promise<boolean>;
    existsByCode(code: string): Promise<boolean>;
    existsByName(name: string): Promise<boolean>;
    getWilayasCount(): Promise<number>;
    getWilayasByRegion(region: string): Promise<{
        id: number;
        code: any;
        name: any;
        region: any;
        communes: any;
    }[]>;
    getAllRegions(): Promise<string[]>;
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
}
