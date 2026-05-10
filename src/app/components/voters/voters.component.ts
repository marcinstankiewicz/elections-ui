import { Component, ChangeDetectionStrategy, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoterControllerService } from '../../api/api/voterController.service';

interface Voter {
  id: number;
  name: string;
  blocked?: boolean;
}

@Component({
  selector: 'app-voters',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  templateUrl: './voters.component.html',
  styleUrl: './voters.component.css'
})
export class VotersComponent implements OnInit {
  voterName = signal('');
  voters = signal<Voter[]>([]);
  loading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  constructor(private voterService: VoterControllerService) {}

  ngOnInit(): void {
    this.loadVoters();
  }

  loadVoters() {
    this.loading.set(true);
    this.voterService.getAll().subscribe({
        next: (response) => {
            const voters: Voter[] = response.map((v: any) => ({
            id: -1,
            name: v.name,
            blocked: v.blocked ?? false
        }));
        this.voters.set(voters);
        this.loading.set(false);
        },
        error: (error) => {
            this.errorMessage.set('Błąd przy pobieraniu listy: ' + error.message);
            this.loading.set(false);
        }
    });
  }

  addVoter() {
    const name = this.voterName().trim();
    if (!name) {
      this.errorMessage.set('Proszę wpisać imię i nazwisko');
      return;
    }

    this.loading.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    this.voterService.add(name).subscribe({
      next: (response) => {
        const newVoter: Voter = {
          id: response.id!,
          name: name,
          blocked: false
        };
        this.voters.update(current => [...current, newVoter]);
        this.voterName.set('');
        this.successMessage.set(`Wyborca "${name}" został dodany!`);
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Błąd przy dodawaniu wyborcy: ' + error.message);
        this.loading.set(false);
      }
    });
  }

  blockVoter(voterId: number) {
    this.loading.set(true);
    this.errorMessage.set('');

    this.voterService.block(voterId).subscribe({
      next: () => {
        this.voters.update(current =>
          current.map(v => v.id === voterId ? { ...v, blocked: true } : v)
        );
        this.successMessage.set('Wyborca został zablokowany');
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Błąd przy blokowaniu wyborcy: ' + error.message);
        this.loading.set(false);
      }
    });
  }

  unblockVoter(voterId: number) {
    this.loading.set(true);
    this.errorMessage.set('');

    this.voterService.unblock(voterId).subscribe({
      next: () => {
        this.voters.update(current =>
          current.map(v => v.id === voterId ? { ...v, blocked: false } : v)
        );
        this.successMessage.set('Wyborca został odblokowany');
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Błąd przy odblokowaniu wyborcy: ' + error.message);
        this.loading.set(false);
      }
    });
  }
}
