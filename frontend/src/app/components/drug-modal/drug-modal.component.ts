import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Drug } from '../../services/drug.service';

@Component({
  selector: 'app-drug-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './drug-modal.component.html',
  styleUrl: './drug-modal.component.css'
})
export class DrugModalComponent implements OnInit {
  @Input() drug: Drug | null = null;
  @Input() isVisible: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  drugForm!: FormGroup;

  categories = ['Antibiotic', 'Analgesic', 'Antiviral', 'Antifungal', 'Corticosteroid', 'Antihypertensive', 'Antidiabetic', 'Anticoagulant', 'Other'];
  routes = ['Oral', 'IV', 'Topical', 'Intramuscular', 'Subcutaneous', 'Inhalation', 'Rectal', 'Ophthalmic', 'Other'];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(): void {
    if (this.drugForm) {
      this.initForm();
    }
  }

  private initForm(): void {
    this.drugForm = this.fb.group({
      drugName: [this.drug?.drugName || '', [Validators.required, Validators.minLength(2)]],
      genericName: [this.drug?.genericName || '', [Validators.required, Validators.minLength(2)]],
      category: [this.drug?.category || '', Validators.required],
      routeOfAdministration: [this.drug?.routeOfAdministration || '', Validators.required]
    });
  }

  get isEditMode(): boolean {
    return !!this.drug;
  }

  onSubmit(): void {
    if (this.drugForm.valid) {
      this.save.emit(this.drugForm.value);
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.close.emit();
    }
  }

  onClose(): void {
    this.close.emit();
  }
}
