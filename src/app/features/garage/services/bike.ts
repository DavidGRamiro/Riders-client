import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BikeForm } from '../interfaces';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Bike {

  private _http = inject(HttpClient)

  /** Alta de una nueva motocicleta */
  public createBike( body : BikeForm ){
    return this._http.post('motorcycle/', body)
  }

  /** Actualiza datos de la motocicleta */
  public updateBike(idBike: number, body: BikeForm): Observable<any>{
    return this._http.put(`motorcycle/${idBike}/}`, body)
  }

  /** Elimina una motocicleta */
  public deleteBike(idBike:number): Observable<any>{
    return this._http.delete(`motorcycle/${idBike}/`)
  }

  /** Obtener la lista de todas las motocicletas del usuario */
  public getListBikes() : Observable<any>{
    return this._http.get(`motorcycle/}`)
  }

  /** Obtener el detalle de una motocicleta del usuario. */
  public getBike(bikeId: number) : Observable<any>{
    return this._http.get(`motorcycle/${bikeId}/`)
  }

  /** Marca como montura principal la motocicleta seleccionada. */
  public setPrimaryBike(bikeId : number) : Observable<any>{
    return this._http.patch(`motorcycle/${bikeId}/set-primary`, {})
  }
}
