import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import { ReactiveFormsModule} from "@angular/forms";
import { NgIcon, provideIcons } from "@ng-icons/core";
import { lucideShieldCheck } from "@ng-icons/lucide";
import { HlmBadgeImports } from "@spartan-ng/helm/badge";
import { HlmButtonImports } from "@spartan-ng/helm/button";
import { HlmCardImports } from "@spartan-ng/helm/card";
import { HlmCheckboxImports } from "@spartan-ng/helm/checkbox";
import { HlmFieldImports } from "@spartan-ng/helm/field";
import { HlmInputImports } from "@spartan-ng/helm/input";
import { HlmLabelImports } from "@spartan-ng/helm/label";
import { HlmRadioGroupImports } from "@spartan-ng/helm/radio-group";
import { HlmToggleGroupImports } from "@spartan-ng/helm/toggle-group";
import { BikeForm } from "../../interfaces";
import { form, required, FormRoot, FormField } from "@angular/forms/signals";
import { toast } from "@spartan-ng/brain/sonner";
import { Bike } from "../../services";
import { firstValueFrom } from "rxjs";
import { HlmTextarea } from "@spartan-ng/helm/textarea";
import { HttpErrorResponse } from "@angular/common/http";

@Component({
  selector: "app-user-bike-form",
  imports: [
    NgIcon,
    ReactiveFormsModule,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmFieldImports,
    HlmInputImports,
    HlmLabelImports,
    HlmRadioGroupImports,
    HlmToggleGroupImports,
    HlmTextarea,
    FormRoot,
    FormField
],
  templateUrl: "./user-bike-form.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideIcons({ lucideShieldCheck })],
})
export class UserBikeForm {

  /** Categorias de motos */
  protected readonly categories = [
    { id: "trail", label: "Trail / Adv" },
    { id: "naked", label: "Naked" },
    { id: "sport", label: "Sport / R" },
    { id: "custom", label: "Custom" },
    { id: "touring", label: "Touring" },
    { id: "scooter", label: "Scooter" },
    { id: "scrambler", label: "Scrambler" },
    { id: "cafe_racer", label: "Cafe Racer" },
  ];

  /** Servicio */
  private _bikeService = inject(Bike);
  /**Control de tipo de moto seleccionada */
  private typeSelected = signal<string>("");
  /** Modelo de formulario */
  private initialModel = {
    brand: "",
    model: "",
    type: "",
    engine_cc: "",
    engine_power: "",
    year: "",
    kilometers: 0,
    color: "",
    alternative_text: "",
  }
  private registerModel = signal<BikeForm>(this.initialModel);

  /** Configuracion de formulario */
  public registerForm = form(
    this.registerModel,
    (schema) => {
      (required(schema.brand),
        required(schema.model),
        required(schema.engine_cc),
        required(schema.engine_power));
    },
    {
      submission: {
        action: async (field) => {
          try {
            if(this.typeSelected() === ''){
              toast.warning("Debes seleccionar la categoría de la moto.")
              return;
            }
            const body = field().value() as unknown as BikeForm; 
            body.type = this.typeSelected();
            
            await firstValueFrom(this._bikeService.registerBike(body));
            toast.success("Montura creada correctamente");
            this._resetForm();
            // Limpia los inputs del formulario, es decir, los marca como unttoched/dirty
            field().reset();
          } catch (error) {
            const err = error as HttpErrorResponse
            toast.error(
              err.error?.error ??
              "Error en el servidor, inténtelo de nuevo más tarde",
            );
          }
        },
      },
    },
  );

  /** Evento de seleccion de diferentes tipos de moto */
  public onTypeChange(category : {id: string, label: string}){
    this.typeSelected.set(category.id)
  }

  /** Limpia el formulario */
  private _resetForm(){
    this.registerModel.set({...this.initialModel})
    this.typeSelected.set('')
  }
}
