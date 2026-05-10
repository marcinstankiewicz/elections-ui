import { Component, ChangeDetectionStrategy, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ElectionControllerService } from '../../api/api/electionController.service';

interface Election {
  id: number;
  name: string;
}

@Component({
  selector: 'app-elections',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  templateUrl: './elections.component.html',
  styleUrl: './elections.component.css'
})
export class ElectionsComponent implements OnInit {
  electionName = signal('');
  private optionNamesData = signal<Record<number, string>>({});
  elections = signal<Election[]>([]);
  loading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  constructor(private electionService: ElectionControllerService) {}

  ngOnInit(): void {
    this.loadElections();
  }

  loadElections() {
    this.loading.set(true);
    this.electionService.getAll1().subscribe({
        next: (response) => {
            const elections: Election[] = response.map((v: any) => ({
            id: -1,
            name: v.name
        }));
        this.elections.set(elections);
        this.loading.set(false);
        },
        error: (error) => {
            this.errorMessage.set('Błąd przy pobieraniu listy: ' + error.message);
            this.loading.set(false);
        }
    });
  }

  getOptionName(electionId: number): string {
    return this.optionNamesData()[electionId] || '';
  }

  setOptionName(electionId: number, value: string) {
    this.optionNamesData.update(current => ({
      ...current,
      [electionId]: value
    }));
  }

  createElection() {
    const name = this.electionName().trim();
    if (!name) {
      this.errorMessage.set('Proszę wpisać nazwę wyborów');
      return;
    }

    this.loading.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    this.electionService.createElection(name).subscribe({
      next: (response) => {
        const newElection: Election = {
          id: response.id!,
          name: name
        };
        this.elections.update(current => [...current, newElection]);
        this.electionName.set('');
        this.successMessage.set(`Wybory "${name}" zostały utworzone!`);
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Błąd przy tworzeniu wyborów: ' + error.message);
        this.loading.set(false);
      }
    });
  }

  addOption(electionId: number) {
    const optionName = this.getOptionName(electionId).trim();
    if (!optionName) {
      this.errorMessage.set('Proszę wpisać nazwę opcji');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.electionService.addOption(electionId, optionName).subscribe({
      next: () => {
        this.setOptionName(electionId, '');
        this.successMessage.set(`Opcja "${optionName}" została dodana!`);
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Błąd przy dodawaniu opcji: ' + error.message);
        this.loading.set(false);
      }
    });
  }
}
