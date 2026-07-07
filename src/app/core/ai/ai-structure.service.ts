import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AiGeneratedSection } from './ai-mock';

export interface DetectStructureRequest {
  lyrics: string;
  title?: string;
  artist?: string;
  suggestedKey?: string;
}

export interface DetectStructureResponse {
  title: string;
  artist: string;
  key: string;
  tempo: number;
  sections: AiGeneratedSection[];
  source: 'openai' | 'manual';
}

@Injectable({ providedIn: 'root' })
export class AiStructureService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/songs';

  detectStructure(req: DetectStructureRequest): Promise<DetectStructureResponse> {
    return firstValueFrom(
      this.http.post<DetectStructureResponse>(`${this.baseUrl}/detect-structure`, req)
    );
  }
}
