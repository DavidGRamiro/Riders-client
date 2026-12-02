import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBatteryCharging, lucideCamera, lucideCircleDot, lucideCloudUpload, lucideFuel, lucideGauge, lucideSlidersHorizontal } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { Bike } from '../../services';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { toast } from '@spartan-ng/brain/sonner';
import { UserBike } from '../../interfaces';

const imageUrl = (id: string, width = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

@Component({
  selector: 'app-user-bikes',
  imports: [
    NgOptimizedImage,
    NgIcon,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmProgressImports,
  ],
  templateUrl: './user-bikes.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      lucideCamera,
      lucideSlidersHorizontal,
      lucideCloudUpload,
      lucideCircleDot,
      lucideGauge,
      lucideBatteryCharging,
      lucideFuel,
    }),
  ]
})
export class UserBikes implements OnInit{

  /** Servicio de consulta de monturas disponibles. */
  private _bikes = inject(Bike)

  /** Monturas del usuario. */
  protected userBikes = signal<UserBike[]>([])

  protected readonly activeBikeId = signal<number | null>(null);
  protected readonly activeBike = computed(
    () => this.userBikes().find((bike) => bike.id === this.activeBikeId()) ?? this.userBikes()[0],
  );

  protected selectBike(bikeId: number): void {
    this.activeBikeId.set(bikeId);
  }
  protected readonly gallery = [
    {
      src: imageUrl('1547549082-6bc09f2049ae', 700),
      alt: 'Detalle del escape y la parte trasera de una motocicleta',
      label: 'ESCAPE TERMIGNONI',
    },
    {
      src: imageUrl('1609630875171-b1321377ee65', 700),
      alt: 'Cuadro de instrumentos y carenado de una motocicleta deportiva',
      label: 'TFT COCKPIT',
    },
    {
      src: imageUrl('1558981403-c5f9899a28bc', 700),
      alt: 'Detalle de la rueda y la horquilla de una motocicleta',
      label: 'KAYABA 250MM',
    },
    {
      src: imageUrl('1544147145-73305fa184be', 700),
      alt: 'Motocicleta con maletas laterales en una pista de montaña',
      label: 'ALU PANNIERS',
    },
  ];

  ngOnInit(): void {
    this.getUserBikes()
  }

  private async getUserBikes(){
    try {
      const results = await firstValueFrom(this._bikes.getListBikes())
      console.log(results);
      this.userBikes.set(results)
    } catch (error) {
      const err = error as HttpErrorResponse;
      const payload = err?.error as { detail?: string; error?: string } | string | null;
      const message =
        typeof payload === 'string'
          ? payload
          : payload?.detail ??
            payload?.error ??
            'No hemos podido obtener la lista de monturas asociadas al usuario. Inténtelo de nuevo más tarde.';
      toast.error(message);
    }
  }



}
