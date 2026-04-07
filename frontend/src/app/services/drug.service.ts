import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Drug {
  id: number;
  drugName: string;
  genericName: string;
  category: string;
  routeOfAdministration: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface DrugPageResponse {
  data: Drug[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateDrugRequest {
  drugName: string;
  genericName: string;
  category: string;
  routeOfAdministration: string;
}

export interface UpdateDrugRequest {
  drugName: string;
  genericName: string;
  category: string;
  routeOfAdministration: string;
}

@Injectable({
  providedIn: 'root'
})
export class DrugService {
  private apiUrl = 'http://localhost:5067/api/drugs';

  constructor(private http: HttpClient) {}

  getDrugs(search: string = '', page: number = 1, pageSize: number = 10): Observable<DrugPageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<DrugPageResponse>(this.apiUrl, { params });
  }

  getDrugById(id: number): Observable<Drug> {
    return this.http.get<Drug>(`${this.apiUrl}/${id}`);
  }

  addDrug(drug: CreateDrugRequest): Observable<Drug> {
    return this.http.post<Drug>(this.apiUrl, drug);
  }

  updateDrug(id: number, drug: UpdateDrugRequest): Observable<Drug> {
    return this.http.put<Drug>(`${this.apiUrl}/${id}`, drug);
  }

  toggleDrugStatus(id: number): Observable<{ id: number; isActive: boolean }> {
    return this.http.patch<{ id: number; isActive: boolean }>(`${this.apiUrl}/${id}/status`, {});
  }
}
