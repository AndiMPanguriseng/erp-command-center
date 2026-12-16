import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/query-keys'
import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { MapFilters, MapProject } from '@/types/map'

function toQueryParams(filters: MapFilters): Record<string, string> {
  return Object.fromEntries(
    Object.entries(filters).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === 'string' && entry[1].length > 0,
    ),
  )
}

async function fetchMapProjects(filters: MapFilters): Promise<MapProject[]> {
  const response = await api.get<ApiResponse<MapProject[]>>('/dashboard/map', {
    params: toQueryParams(filters),
  })
  return response.data.data
}

export function useMapProjects(filters: MapFilters = {}) {
  return useQuery({
    queryKey: queryKeys.dashboardMap(filters),
    queryFn: () => fetchMapProjects(filters),
  })
}

export function useMapProjectOptions() {
  return useQuery({
    queryKey: queryKeys.dashboardMap({ scope: 'options' }),
    queryFn: () => fetchMapProjects({}),
    staleTime: 5 * 60 * 1000,
  })
}
