import type { IRepository } from "../../contracts/IRepository.ts";
import { BaseSyncDriver } from "../../drivers/base-sync-driver.ts";
import { ApiClient } from "../../services/api-client.ts";
import type {   DataVehicleCreated } from "./interfaces/data-vehicle-created.ts";
import type {   DataVehicleErpForShipping } from "./interfaces/data-vehicle-erp-for-shipping.ts";


type VehicleShippingPayload = {
   codigo: number;
    id: string;
    cliente: number;
    placa: string;
    marca: string;
    modelo: string;
    ano: string;
    cor: string;
    combustivel: string;
    ativo: string;
}
export class VehicleShippingService extends BaseSyncDriver<DataVehicleErpForShipping> {
  private api: ApiClient;
   
  constructor(
    repository: IRepository<DataVehicleErpForShipping>,
    api: ApiClient
  ) {
    super(repository);
    this.api = api;
  }

    mappingToShipping(data: DataVehicleErpForShipping)   {
      return {
        codigo: Number(data.CODIGO),
        id: "",
        cliente: Number(data.CLIENTE ?? 0),
        placa: String(data.PLACA ?? ""),
        marca: String(data.MARCA ?? 0),
        modelo: String(data.MODELO ?? 0),
        ano: String(data.ANO ?? ""),
        cor: String(data.COR ?? 0),
        combustivel: String(data.COMBUSTIVEL ?? ""),
        ativo: "S",
      };
    }

  async deleteByCodeRequest(code: number): Promise<{ success: boolean; message: string }> {
    const response = await this.api.delete<{ success: boolean; message: string }>(`/veiculos/${code}`);
    return response.data;
  }

  async submitRequest(data: DataVehicleErpForShipping) {
    const payload = this.mappingToShipping(data);
    const response = await this.api.post<DataVehicleCreated>("/veiculos", payload);
    return response.data;
  }

  async updateRequest(data: DataVehicleErpForShipping) {
    const payload = this.mappingToShipping(data);
    const response = await this.api.put<DataVehicleCreated>("/veiculos", payload);
    return response.data;
  }

  async bulkSubmitRequest(data: VehicleShippingPayload[]): Promise<any[]> {
    const response = await this.api.post<any[]>("/bulk/veiculos", data);
    return response.data;
  }
}
