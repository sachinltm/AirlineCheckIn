import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
export interface Flight {
  id: number;
  code: string;
  origin: string;
  destination: string;
  departure: string;
}
export interface Passenger {
  id?: number;
  flightId?: number;
  name: string;
  seat: string;
  checkedIn: boolean;
  wheelchair: boolean;
  infant: boolean;
  passport: string | null;
  address: string | null;
  dob: string | null;
  meal: string;
  ancillary: string;
  shopping: string;
}
export interface CatalogItem {
  id?: number;
  flightId?: number;
  type: string;
  name: string;
}
@Injectable({ providedIn: "root" })
export class ApiService {
  private base = "http://localhost:8080/api";
  constructor(private http: HttpClient) {}
  flights() {
    return this.http.get<Flight[]>(this.base + "/flights");
  }
  passengers(id: number) {
    return this.http.get<Passenger[]>(`${this.base}/flights/${id}/passengers`);
  }
  savePassenger(flight: number, p: Passenger) {
    return p.id
      ? this.http.put<Passenger>(`${this.base}/passengers/${p.id}`, p)
      : this.http.post<Passenger>(
          `${this.base}/flights/${flight}/passengers`,
          p,
        );
  }
  deletePassenger(id: number) {
    return this.http.delete<void>(`${this.base}/passengers/${id}`);
  }
  catalog(id: number) {
    return this.http.get<CatalogItem[]>(`${this.base}/flights/${id}/catalog`);
  }
  saveItem(flight: number, i: CatalogItem) {
    return i.id
      ? this.http.put<CatalogItem>(`${this.base}/catalog/${i.id}`, i)
      : this.http.post<CatalogItem>(
          `${this.base}/flights/${flight}/catalog`,
          i,
        );
  }
  deleteItem(id: number) {
    return this.http.delete<void>(`${this.base}/catalog/${id}`);
  }
}
