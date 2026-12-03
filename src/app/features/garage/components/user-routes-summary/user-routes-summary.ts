import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowRight, lucideBike, lucideCalendarDays, lucideClock, lucideDownload, lucideHeart, lucideMountain } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { RouteService } from '../../../routes/services/route-service';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { LatLngTuple, TapHoldHandler } from 'leaflet';
import { toast } from '@spartan-ng/brain/sonner';
import { RouteMap, RouteMapMarker } from '../../../routes/components/ai-route-details/route-map/route-map';
import { RouteAiResponse } from '../../../routes/interfaces/route-ai.interface';


const imageUrl = (id: string, width = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

@Component({
  selector: 'app-user-routes-summary',
  imports: [
    NgIcon,
    NgOptimizedImage,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    RouteMap
],
  templateUrl: './user-routes-summary.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      lucideArrowRight,
      lucideDownload,
      lucideBike,
      lucideCalendarDays,
      lucideClock,
      lucideHeart,
      lucideMountain
    })
  ]
})
export class UserRoutesSummary implements OnInit {
  
  private _routeService = inject(RouteService)

  public totalRoutes = signal<number>(0)
  public routes = signal<any[]>([])

  ngOnInit(): void {
    this.loadRoutes()
  }

  private async loadRoutes(){
    try {
      const { count, results } = await firstValueFrom(this._routeService.getRoutesAiUser())
      console.log(results);
      this.totalRoutes.set(count)
      this.routes.set(results)
    } catch (error) {
      const err = error as HttpErrorResponse
      toast.error(err?.error.detail ?? 'No se han podido cargar las rutas del usuario')      
    }
  }

  protected readonly savedRoute = {
    badge: 'EXPEDICIÓN ALPINA',
    author: 'Marc RiderPro',
    difficulty: 'EXPERTO',
    title: 'Passo dello Stelvio & Gavia Integral Loop',
    description:
      '48 tornanti históricos, cotas por encima de 2.700 metros sobre el nivel del mar y clima cambiante. Recomendable entre junio y septiembre.',
    distance: '410 km',
    duration: '8h 40m aprox',
    elevation: '+8.450m acumulado',
    image: imageUrl('1580640391708-4571b3f366ad'),
    imageAlt: 'Motociclistas en una carretera de montaña junto a los Alpes',
  };

  protected readonly syncEnabled = signal(false);

  protected toggleSync(): void {
    this.syncEnabled.update((enabled) => !enabled);
  }

  /** Formatea una duración en segundos a un texto legible (p. ej. `2h 15m`). */
  formatDuration(duration: number | null | undefined): string {
    if (duration == null || Number.isNaN(duration)) {
      return '—';
    }

    const totalSeconds = Math.max(0, Math.floor(duration));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
    }
    return `${seconds}s`;
  }

  /** Formatea una fecha ISO mostrando día, hora, minutos y segundos. */
  formatCreatedAt(value: string | null | undefined): string {
    if (!value) {
      return '—';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '—';
    }

    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(date);
  }

  /** Formatea las coordenadas para el componente de mapa */
  public formatCoords(coords: RouteAiResponse['coords']): LatLngTuple[] {
    return coords.map(({ lat, lon }) => [lat, lon]);
  }

  /** Construye los marcadores del mapa a partir de las coordenadas. */
  public formatMarkers(coords: RouteAiResponse['way_points_coords']): RouteMapMarker[] {
    if (!Array.isArray(coords)) {
      return []
    }
    return coords.map((coord) => ({
      position: [coord.lat, coord.lon],
      label: coord.name
    }))
  }

    /** Devuelve un título basado en el primer y último waypoint. */
  public getTitle(waypoints : string[]){
    if(waypoints.length > 0){
      return waypoints[0] + ' - ' + waypoints[waypoints.length - 1]
    }
    return 'Ruta generada por Inteligencia Artifical'
  }



}
