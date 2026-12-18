import dbConn, { MOBILE, PUBLICO } from "../../database/connection/database-connection.ts";
import { ApiClient } from "../../services/api-client.ts";
import { VehicleRepository } from "./vehicle-vehicle.ts";
import { VehicleShippingService } from "./vehicle-shipping-service.ts";

export class VehicleShippingFactory {
  static create() {
    const vehicleRepository = new VehicleRepository(dbConn, String(MOBILE), String(PUBLICO));
    const apiClient = new ApiClient();
    return new VehicleShippingService(
      vehicleRepository,
      apiClient
    );
  }
}
