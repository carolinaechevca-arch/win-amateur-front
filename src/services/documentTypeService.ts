import { API_CONFIG } from '../config/constants'
import type { DocumentTypeResponse } from '../types/account'
import { requestJson } from './apiClient'

export function getDocumentTypes(signal?: AbortSignal) {
  return requestJson<DocumentTypeResponse[]>(API_CONFIG.endpoints.documentTypes, { signal })
}
