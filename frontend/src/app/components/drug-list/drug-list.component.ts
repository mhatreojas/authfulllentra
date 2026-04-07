import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Drug, DrugService } from '../../services/drug.service';
import { AuthService } from '../../services/auth.service';
import { DrugModalComponent } from '../drug-modal/drug-modal.component';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-drug-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DrugModalComponent, ConfirmDialogComponent],
  templateUrl: './drug-list.component.html',
  styleUrl: './drug-list.component.css'
})
export class DrugListComponent implements OnInit {
  drugs: Drug[] = [];
  searchTerm: string = '';
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  totalPages: number = 0;
  isLoading: boolean = false;

  // Sorting
  sortColumn: string = 'drugName';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Modal state
  showDrugModal: boolean = false;
  selectedDrug: Drug | null = null;

  // Confirm dialog state
  showConfirmDialog: boolean = false;
  confirmTitle: string = '';
  confirmMessage: string = '';
  confirmAction: (() => void) | null = null;
  confirmDanger: boolean = false;
  confirmButtonText: string = 'Confirm';

  private searchTimeout: any;

  constructor(
    private drugService: DrugService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadDrugs();
  }

  loadDrugs(): void {
    this.isLoading = true;
    this.drugService.getDrugs(this.searchTerm, this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.drugs = response.data;
        this.totalCount = response.totalCount;
        this.totalPages = response.totalPages;
        this.currentPage = response.page;
        this.sortLocally();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage = 1;
      this.loadDrugs();
    }, 300);
  }

  // Sorting
  sortBy(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortLocally();
  }

  private sortLocally(): void {
    this.drugs.sort((a: any, b: any) => {
      let valA = a[this.sortColumn];
      let valB = b[this.sortColumn];

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      if (typeof valA === 'boolean') { valA = valA ? 1 : 0; valB = valB ? 1 : 0; }

      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getSortIcon(column: string): string {
    if (this.sortColumn !== column) return '↕';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  // Pagination
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadDrugs();
    }
  }

  get pages(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, start + 4);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Drug Modal
  openAddModal(): void {
    this.selectedDrug = null;
    this.showDrugModal = true;
  }

  openEditModal(drug: Drug): void {
    this.selectedDrug = { ...drug };
    this.showDrugModal = true;
  }

  closeDrugModal(): void {
    this.showDrugModal = false;
    this.selectedDrug = null;
  }

  onDrugSave(formData: any): void {
    if (this.selectedDrug) {
      // Update
      this.drugService.updateDrug(this.selectedDrug.id, formData).subscribe({
        next: () => {
          this.closeDrugModal();
          this.loadDrugs();
        },
        error: (err) => console.error('Update failed', err)
      });
    } else {
      // Add
      this.drugService.addDrug(formData).subscribe({
        next: () => {
          this.closeDrugModal();
          this.loadDrugs();
        },
        error: (err) => console.error('Add failed', err)
      });
    }
  }

  // Status Toggle with Confirm Dialog
  confirmToggleStatus(drug: Drug): void {
    const action = drug.isActive ? 'Deactivate' : 'Activate';
    this.confirmTitle = `${action} Drug`;
    this.confirmMessage = `Are you sure you want to ${action.toLowerCase()} "${drug.drugName}"?`;
    this.confirmDanger = drug.isActive;
    this.confirmButtonText = action;
    this.confirmAction = () => {
      this.drugService.toggleDrugStatus(drug.id).subscribe({
        next: () => {
          this.loadDrugs();
        },
        error: (err) => console.error('Toggle failed', err)
      });
    };
    this.showConfirmDialog = true;
  }

  onConfirmAction(): void {
    if (this.confirmAction) {
      this.confirmAction();
    }
    this.showConfirmDialog = false;
  }

  onCancelConfirm(): void {
    this.showConfirmDialog = false;
    this.confirmAction = null;
  }
}
