import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import {
  AuthUser, HistoryEntry, Layout, Lead, LeadRequest, LeadStatus, ParkingSpot, ProgressEntry, Status, Unit,
} from './models';

export const API = `${environment.apiUrl}/api`;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  // public
  units() { return this.http.get<Unit[]>(`${API}/units`); }
  layouts() { return this.http.get<Layout[]>(`${API}/layouts`); }
  parking() { return this.http.get<ParkingSpot[]>(`${API}/parking`); }
  progress() { return this.http.get<ProgressEntry[]>(`${API}/progress`); }
  createLead(body: LeadRequest) { return this.http.post<{ ok: boolean }>(`${API}/leads`, body); }
  readonly eventsUrl = `${API}/events`;

  // auth
  login(email: string, password: string) {
    return this.http.post<{ token: string; user: AuthUser }>(`${API}/auth/login`, { email, password });
  }

  // admin
  updateUnit(code: string, body: { status?: Status; price?: number }) { return this.http.patch<Unit>(`${API}/units/${code}`, body); }
  bulkPrice(body: { fromFloor: number; toFloor: number; percent: number; includeCommercial: boolean }) {
    return this.http.post<{ updated: number }>(`${API}/units/bulk-price`, body);
  }
  uploadViewPhoto(code: string, file: File) { return this.http.post<Unit>(`${API}/units/${code}/view-photo`, this.form(file)); }
  removeViewPhoto(code: string) { return this.http.delete<Unit>(`${API}/units/${code}/view-photo`); }
  updateParking(code: string, body: { status?: Status; price?: number }) {
    return this.http.patch<ParkingSpot>(`${API}/parking/${code}`, body);
  }
  leads(status?: LeadStatus) { return this.http.get<Lead[]>(`${API}/leads`, { params: status ? { status } : {} }); }
  updateLead(id: number, body: { status?: LeadStatus; notes?: string }) { return this.http.patch<Lead>(`${API}/leads/${id}`, body); }
  leadsCsv() { return this.http.get(`${API}/leads/export.csv`, { responseType: 'blob' }); }
  uploadModel(code: string, file: File) { return this.http.post<Layout>(`${API}/layouts/${code}/model`, this.form(file)); }
  removeModel(code: string) { return this.http.delete<Layout>(`${API}/layouts/${code}/model`); }
  uploadImage(file: File) { return this.http.post<{ url: string }>(`${API}/uploads/image`, this.form(file)); }
  addProgress(body: Omit<ProgressEntry, 'id'>) { return this.http.post<ProgressEntry>(`${API}/progress`, body); }
  deleteProgress(id: number) { return this.http.delete<{ ok: boolean }>(`${API}/progress/${id}`); }
  history(limit = 300) { return this.http.get<HistoryEntry[]>(`${API}/history`, { params: { limit } }); }

  private form(file: File) {
    const f = new FormData();
    f.append('file', file);
    return f;
  }
}
